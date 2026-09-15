# Miroir — Back

Miroir n'a **pas de serveur applicatif**. Ce document décrit ce qui en tient
lieu : le modèle de données, le format des contenus, l'algorithme de scoring, le
stockage local et son versionnement, la publication — et, explicitement, ce qui
est absent et à quelles conditions cela changerait.

Il découle de `PROJET.md` et de `FRONT.md` §1 et §6.

---

## 1. Ce qui tourne où

| Traitement | Où | Pourquoi |
|---|---|---|
| Questions et contenus | Fichiers statiques livrés avec l'application | Le contenu ne dépend d'aucun utilisateur |
| Scoring, profil, conseil | Navigateur | Aucune donnée n'a besoin de sortir de l'appareil |
| Carte de partage | Navigateur, Canvas | `PROJET.md` §7 |
| Historique des résultats | `localStorage` | Pas de compte, pas de base |
| Serveur | **Rien** | Voir §8 |

Le seul rôle de l'hébergement est de servir des fichiers.

## 2. Modèle de données

Trois familles distinctes, à ne jamais mélanger : le **contenu** (livré,
identique pour tous), la **session** (en cours, jetable), le **résultat**
(archivé, doit survivre aux mises à jour).

### 2.1 Contenu — questions d'un axe

Un fichier par axe, `src/content/questions.<axe>.json` :

```json
{
  "schemaVersion": 1,
  "axis": "money",
  "dimensions": ["anxiety", "impulse"],
  "questions": [
    {
      "id": "money-01",
      "a": { "text": "...", "weights": { "anxiety": 1 } },
      "b": { "text": "...", "weights": { "anxiety": 0 } }
    }
  ]
}
```

Règles :

- **Les identifiants de question sont définitifs.** Un identifiant réutilisé pour
  une autre question rend faux tout résultat archivé qui le référence. Une
  question retirée voit son identifiant mis à la retraite, jamais recyclé.
- **Les deux propositions portent sur la même dimension**, l'une à son pôle haut
  (poids 1), l'autre à son pôle bas (poids 0). Opposer deux dimensions
  différentes les rendrait anti-corrélées par construction, et la posture « les
  deux hautes » deviendrait inatteignable (§4.0).
- **Le poids 0 s'écrit explicitement.** Un `weights` vide serait indiscernable
  d'un oubli de rédaction ; écrit, son absence se voit au contrôle.
- Deux dimensions par axe, cinq questions chacune (§4.0), dans la borne de
  `PROJET.md` §5.

### 2.2 Contenu — profils, facettes, conseils

Ces deux fichiers sont le cœur rédactionnel du produit.

`profiles.json` :

```json
{
  "schemaVersion": 1,
  "facets": { "money": { "steady": "..." } },
  "titles": { "judge+guardian": { "title": "...", "link": "..." } },
  "followUp": "Refais le test le {date} …"
}
```

- `facets[axe][posture]` : douze paragraphes, un par posture.
- `titles` : seize entrées, indexées par le couple `posture d'introspection +
  posture d'argent` (§4.3).
- `followUp` : la phrase de suivi à un mois. Le jeton `{date}` y est remplacé au
  rendu ; sans lui, l'option de suivi ne dit plus quand revenir, et le contrôle
  de cohérence le refuse.

`advice.json` :

```json
{
  "schemaVersion": 1,
  "tensions": [
    {
      "id": "depense-emotionnelle-sous-critique",
      "mechanism": "la dépense qui fait taire une voix intérieure qui juge",
      "when": { "money": "dodger", "self": "judge" },
      "advice": "..."
    }
  ],
  "fallback": { "steady": "...", "guardian": "...", "spender": "...", "dodger": "..." }
}
```

- **La règle et son texte vivent dans le même objet.** `when` porte la règle,
  `advice` le texte : une tension ne peut pas exister sans son conseil, ni un
  conseil pendre dans le vide. Les règles sont donc du contenu, pas du code —
  les ajuster ne demande pas de toucher à une ligne de TypeScript (`FRONT.md` §4).
- **L'ordre du tableau est la règle d'évaluation** : la première tension qui
  s'applique donne le conseil. Déplacer une entrée change ce que des gens lisent.
- Une tension sans condition s'appliquerait à tout le monde et masquerait toutes
  les suivantes : le contrôle de cohérence la refuse.
- `fallback` couvre les quatre postures d'argent. C'est la garantie qu'aucun
  chemin n'aboutit à une page sans conseil (§4.3).

### 2.3 Session en cours

```json
{
  "schemaVersion": 1,
  "startedAt": "2026-09-14T15:00:00.000Z",
  "mode": "full",
  "answers": { "money-01": "a", "money-02": "b" }
}
```

Écrite à chaque réponse. Effacée dès qu'un résultat est produit. Une session dont
le `schemaVersion` ou le jeu de questions ne correspond plus à la version livrée
est **abandonnée sans tentative de rattrapage** : reprendre un test à moitié posé
avec un autre questionnaire produirait un résultat faux et silencieux.

### 2.4 Résultat archivé

```json
{
  "schemaVersion": 1,
  "completedAt": "2026-09-14T15:12:00.000Z",
  "mode": "full",
  "contentVersion": 3,
  "scores": {
    "money": { "anxiety": 60, "impulse": 20 },
    "social": { "anxiety": 40, "avoidance": 80 },
    "self": { "selfCriticism": 80, "agency": 20 }
  },
  "postures": { "money": "guardian", "social": "distant", "self": "judge" }
}
```

On archive **les scores et les postures, pas les textes**. Les textes sont
regénérés à l'affichage depuis les contenus livrés : une correction de formulation
profite alors aux anciens résultats, au lieu de figer à jamais une phrase mal
écrite sur l'appareil de l'utilisateur.

`contentVersion` dit avec quelle version du questionnaire le résultat a été
obtenu. Sans lui, la comparaison à un mois peut opposer deux mesures qui n'ont pas
mesuré la même chose — et personne ne le verrait.

## 3. Stockage local

| Clé | Contenu |
|---|---|
| `miroir.session` | La session en cours (§2.3), ou absente |
| `miroir.results` | Liste de résultats archivés (§2.4), du plus ancien au plus récent |

Règles de lecture, toutes tenues dans `core/storage.ts` :

1. **Tout accès est encapsulé dans un `try/catch`.** En navigation privée ou
   stockage désactivé, l'accès lève. L'application continue sans persistance —
   dégradée, jamais cassée (`FRONT.md` §6).
2. **Un enregistrement illisible est ignoré, jamais deviné.** JSON invalide,
   `schemaVersion` inconnu ou supérieur à celui du code : on écarte
   l'enregistrement et on démarre proprement. Un repli qui « reconstruit au mieux »
   fabrique des résultats faux.
3. **Les migrations sont explicites.** Passer de la version 1 à la version 2, c'est
   une fonction nommée qui transforme les données, pas un champ optionnel ajouté
   en espérant que ça tienne.
4. **Le quota est fini.** La liste de résultats est bornée (12 derniers, soit un
   an de suivi mensuel) ; au-delà, on retire le plus ancien. Une écriture qui
   échoue pour dépassement de quota ne doit pas faire perdre son résultat à
   l'utilisateur : on l'affiche d'abord, on l'enregistre ensuite.

## 4. Scoring

Trois étages, strictement séparés (`FRONT.md` §7).

### 4.0 La grille des trois axes

Chaque axe mesure **deux dimensions indépendantes**, croisées en **quatre
quadrants qui sont les quatre postures**. C'est la structure que la littérature
sur l'attachement adulte utilise telle quelle (deux dimensions continues, quatre
catégories nommées aux quatre coins). Elle donne une seule règle de décision pour
les trois axes, donc un seul calcul et un seul jeu de tests.

Les identifiants de dimension et de posture sont **en anglais et définitifs** :
tout résultat archivé les cite (§2.4). Leurs noms lisibles sont du contenu et
vivent dans `profiles.json` ; la grille, elle, est structurelle et vit dans
`core/axes.ts`.

| Axe | Dimensions (ordre de priorité) | Appui |
|---|---|---|
| `money` | `anxiety` (charge d'angoisse), `impulse` (impulsion de dépense) | Les quatre *money scripts* de Klontz |
| `social` | `anxiety` (peur de perdre l'autre), `avoidance` (mise à distance) | Les deux dimensions de l'ECR, quatre styles de Bartholomew |
| `self` | `selfCriticism` (dureté intérieure), `agency` (prise sur sa vie) | FSCRS de Gilbert, auto-efficacité et rapport à l'échec |

| Axe | bas-bas | haut-bas | bas-haut | haut-haut |
|---|---|---|---|---|
| `money` | `steady` | `guardian` | `spender` | `dodger` |
| `social` | `secure` | `clingy` | `distant` | `torn` |
| `self` | `drifter` | `judge` | `anchored` | `driver` |

**Cinq questions par dimension**, soit dix par axe. Le nombre est impair à
dessein : les scores possibles sont 0, 20, 40, 60, 80, 100, et aucun ne tombe sur
le seuil de 50.

Deux points que cette grille tranche définitivement :

- **« Fuite » et « évitement » de l'axe social étaient le même mécanisme**, vu
  sous deux angles. `avoidance` absorbe les deux. La gestion du conflit ne devient
  pas une dimension : elle devient le **matériau des questions**, parce que c'est
  en situation de dispute que l'anxiété et l'évitement se lisent le mieux. La
  posture sociale (leader, médiateur, retrait) colore les facettes sans peser dans
  le score.
- **La conscience des émotions n'est pas une dimension** : en choix forcé elle se
  mesure très mal — personne ne coche « je ne comprends pas ce que je ressens ».
  Elle reste un thème d'écriture dans les facettes de l'axe `self`.

### 4.1 Réponses vers dimensions

Somme des poids de la proposition retenue, par dimension, puis normalisation sur
0-100 par rapport au maximum atteignable pour cette dimension dans ce
questionnaire.

La normalisation compte : sans elle, une dimension portée par 6 questions écrase
mécaniquement une dimension portée par 3, et le profil ne mesure plus que la
répartition des questions. Elle est écrite dès maintenant, alors que la grille
impose 5 questions partout : c'est la seule protection si ce nombre bouge un jour.

**Une réponse manquante fait échouer le calcul**, elle ne compte pas pour zéro.
Scorer un axe à moitié posé rendrait un profil plausible et faux, que personne ne
verrait passer.

### 4.2 Dimensions vers posture d'axe

Chaque axe rend **une posture**, choisie dans la liste fermée de quatre de la
grille (§4.0). C'est ce qui borne le problème : sans cette étape, on combine des
nombres continus et le nombre de résultats possibles est infini.

Règles écrites, appliquées par `core/scoring.ts` :

1. **Seuil** : une dimension est au pôle haut si son score est **strictement
   supérieur à 50**.
2. **Égalité** : un score exactement égal à 50 compte comme pôle **bas**. Avec
   cinq questions par dimension le cas ne peut pas se produire ; la règle existe
   pour le jour où quelqu'un ajoutera une sixième question sans relire cette
   ligne.
3. **Ordre de priorité des dimensions**, pour tout départage ou affichage
   ultérieur : celui de la première colonne du tableau du §4.0 — jamais l'ordre
   des clés d'un objet.

### 4.3 Postures vers profil global et conseil

Avec 4 postures par axe, 64 combinaisons existent. Les rédiger toutes est hors
sprint. Proposition à valider dans le document de contenu :

- **Facettes** : un texte par posture et par axe, soit 12 textes. Chaque facette
  est autonome.
- **Titre global et phrase de liaison** : indexés sur le **couple** (posture de
  l'axe introspection, posture de l'axe argent), soit 16 entrées. L'introspection
  est le liant (`PROJET.md` §4) et l'argent porte la charge émotionnelle : c'est
  le couple qui porte le plus de sens. La posture sociale colore le texte des
  facettes sans multiplier les combinaisons.
- **Conseil** : indexé sur une **tension** détectée, pas sur la combinaison
  complète. Une tension est une règle nommée qui décrit un mécanisme concret —
  par exemple « dépense émotionnelle alimentée par un dialogue intérieur
  critique ». Les règles sont évaluées dans un ordre fixe, la première qui
  s'applique donne le conseil. Une quinzaine de tensions bien écrites couvre le
  réel mieux que 64 textes tièdes.
- **Repli obligatoire** : une combinaison qui ne déclenche aucune tension reçoit
  le conseil rattaché à sa posture d'argent. **Aucun chemin ne peut aboutir à une
  page de résultat sans conseil** — ce serait la rupture du seul principe non
  négociable du produit.

Ce point est le principal risque de conception du projet, et il est rédactionnel
avant d'être technique.

## 5. Tests

Le scoring est la seule partie du produit où une erreur est **invisible** :
l'application affiche un résultat plausible, et personne ne voit qu'il est faux.
C'est donc là que les tests vont, et nulle part ailleurs à ce stade.

Écrits, lancés par `npm test` (`node --test`, sans dépendance de test) :

- Un jeu de réponses connu donne des dimensions attendues, valeurs exactes.
- La normalisation : deux dimensions portées par un nombre différent de questions,
  réponses toutes favorables, rendent le même score.
- Un score exactement au seuil rend la posture du pôle bas, comme la règle du §4.2.
- Une réponse manquante fait lever le calcul au lieu de compter zéro.
- **Les quatre postures de chaque axe sont atteignables**, vérifié sur le contenu
  livré en parcourant les quatre combinaisons de pôles. C'est ce test qui
  attraperait une question opposant deux dimensions, ou deux quadrants de la
  grille portant le même nom de posture.
- Le contrôle de cohérence accepte les trois fichiers livrés, **et refuse** un
  contenu cassé de chaque façon prévue au §6.
- La lecture d'un enregistrement de version inconnue ne jette pas et ne rend rien ;
  l'écriture refusée par le quota rend `false` sans lever ; sans stockage du tout,
  tout continue en dégradé.

Reste à écrire avec L3 : **le repli du conseil** — une combinaison ne déclenchant
aucune tension rend quand même un conseil non vide.

Chaque test a été vérifié **en échec** avant d'être gardé : contenu cassé
volontairement, grille cassée volontairement. Un test qui ne peut pas échouer ne
sert à rien.

## 6. Contenu et cohérence

Un contrôle exécutable sur les fichiers de contenu, dans
`core/content-check.ts`. Il est **branché en greffon de `vite.config.ts`**, donc
il tourne au build et au démarrage du serveur de développement ; Vite compile
lui-même sa configuration, ce qui évite d'ajouter une dépendance et de parier sur
la version de Node de l'hébergeur. Les mêmes fonctions sont rejouées par les
tests, et par `core/content.ts` au chargement — un fichier peut arriver d'un cache
de service worker plus vieux que le code.

Ce qui est vérifié aujourd'hui :

- `schemaVersion` et `axis` conformes.
- Les dimensions déclarées sont exactement celles de la grille (§4.0), dans le
  même ordre.
- Tout identifiant de question est unique dans son axe et porte le préfixe de
  l'axe.
- Toute dimension citée dans un poids est déclarée.
- Les deux propositions d'une question portent sur la **même** dimension, l'une à
  1 et l'autre à 0, et aucune n'a de texte vide.
- **Exactement cinq questions par dimension** : un axe à 4/6 passerait
  silencieusement et déplacerait la frontière entre deux postures.

Sur `profiles.json` et `advice.json` :

- Toute posture atteignable par le scoring a sa facette rédigée — douze.
- Les seize couples de titres existent, titre **et** phrase de liaison non vides,
  et aucun couple étranger à la grille ne traîne dans le fichier.
- La phrase de suivi contient le jeton `{date}`.
- Les identifiants de tension sont uniques, chaque tension nomme son mécanisme,
  porte au moins une condition, et ne cite que des axes et des postures qui
  existent.
- Les quatre conseils de repli sont présents.

Une faute de frappe dans une clé de contenu ne produit aucune erreur à
l'exécution : elle produit une page de résultat incomplète, en production, chez un
utilisateur. Le contrôle au build est ce qui la rattrape.

## 7. Publication

Build Vite vers des fichiers statiques, publiés sur un hébergement de fichiers.

- **`contentVersion` est incrémentée à chaque modification du questionnaire**, et
  c'est manuel. Une modification livrée sans incrément rend les comparaisons à un
  mois fausses et muettes.
- Le service worker doit livrer la nouvelle version : stratégie de cache
  versionnée, et purge des anciens caches à l'activation. Un service worker qui
  sert indéfiniment l'ancienne version est le piège classique de la PWA — une
  correction publiée n'atteint jamais les utilisateurs déjà venus.

### 7.2 Le service worker est écrit au build

`dist/sw.js` est **produit par un greffon de `vite.config.ts`**, jamais écrit à
la main : il doit connaître le nom exact des fichiers livrés, qui portent une
empreinte de contenu différente à chaque livraison.

- **Sa version est calculée sur la liste des fichiers et sur le contenu
  d'`index.html`.** Deux builds identiques donnent le même service worker ; le
  moindre changement en donne un nouveau, que le navigateur voit et installe.
  `index.html` compte dans le calcul parce que, seul de tous les fichiers, son
  nom ne porte pas d'empreinte : sans lui, une modification de la page laisserait
  la version inchangée et l'ancienne coquille continuerait d'être servie hors
  connexion.
- **Purge à l'activation** : tout cache d'une autre version est supprimé.
- **Navigation : le réseau d'abord**, la coquille en cache seulement s'il manque.
  Une nouvelle version arrive donc dès qu'elle existe, et le hors connexion
  fonctionne quand même.
- **Le reste : le cache d'abord**, puisque ces fichiers portent une empreinte de
  contenu dans leur nom ; ce qui manque y entre au passage, ce qui couvre les
  fragments de contenu chargés en cours de parcours.
- **Il n'est enregistré qu'en production** : en développement il servirait du
  cache là où Vite recharge à chaud.
- Rien à déployer côté serveur, donc aucun ordre de déploiement à respecter.

### 7.1 Vercel — configuration et pièges

L'hébergement est **Vercel**, branché sur le dépôt GitHub : chaque push sur `main`
publie. L'URL de production est **https://miroir-brown.vercel.app/** — nom de
projet attribué par Vercel, conservé tel quel pour le sprint ; un nom de domaine
propre changerait l'URL sans rien changer au build. `vercel.json` fige `buildCommand` et `outputDirectory` plutôt que de s'en
remettre à la détection automatique de framework — une détection qui change
d'avis un jeudi soir est une panne qu'on ne comprend pas.

Vérifié le 2026-09-14 sur un clone neuf : `npm ci` puis `npm run build` passent.
Deux pièges écartés, à ne pas réintroduire :

- **Les binaires de plateforme sont dans le lockfile.** `esbuild` et `rollup`
  livrent leur binaire par dépendance optionnelle ; un lockfile qui ne contient
  que les entrées `darwin-arm64` fait échouer le build sur le Linux de Vercel.
  Régénérer le lockfile ne se fait donc jamais avec `--no-optional`.
- **Le `postinstall` d'esbuild n'est pas nécessaire au build.** npm 11.19 le
  bloque désormais par défaut (`allowScripts`), et l'approbation locale n'est
  écrite nulle part dans le dépôt : si un jour le build dépend réellement d'un
  script d'installation, il cassera chez Vercel sans prévenir en local.

**Aucun `rewrite` n'est déclaré, et c'est voulu** : la navigation se fait par
fragment d'URL (`FRONT.md` §5), donc une seule page est servie et aucune route
profonde n'a besoin d'être réécrite. Le jour où la navigation passerait à
l'History API, il faudrait une règle de repli vers `index.html` — sans elle,
toute URL partagée rendrait un 404.

**Les en-têtes de `vercel.json` anticipent L5.** `sw.js` et le manifest sont
servis sans cache. Le service worker n'existe pas encore ; la règle est posée
maintenant parce que le piège se referme après coup — un service worker mis en
cache par l'hébergeur sert indéfiniment l'ancienne version, et la correction
publiée n'atteint jamais les utilisateurs déjà venus. Le reste du build porte des
noms de fichiers hachés par Vite et se met en cache sans risque.

## 8. Ce qui n'existe pas, et à quelle condition cela changerait

| Absent | Ce qui obligerait à l'ajouter |
|---|---|
| Base de données | Suivi d'un même utilisateur sur plusieurs appareils |
| Comptes | Idem, et rien d'autre ne le justifie |
| API | Mise à jour des contenus sans republier l'application |
| Statistiques d'usage | Mesurer l'abandon question par question (§9) |
| Modération, e-mails, notifications | Aucun besoin identifié |

Tant qu'aucune de ces lignes ne se déclenche, ajouter un serveur ajoute un coût,
une surface de panne et des données personnelles à protéger, sans contrepartie.

## 9. Points ouverts

- **Mesure d'audience.** Savoir à quelle question les gens abandonnent vaut cher
  pour un produit dont le risque principal est l'abandon en cours de test. Mais
  toute solution suppose un tiers ou un point de collecte, donc une donnée qui
  sort de l'appareil. Trois voies : rien du tout, un compteur d'événements
  anonyme et agrégé, ou un outil tiers respectueux. À trancher — et si quelque
  chose sort de l'appareil, cela doit être dit dans l'interface.
- **« Compare-toi »** : voir `FRONT.md` §11. Techniquement, l'option sans serveur
  consiste à encoder les postures dans le fragment du lien ; le profil devient
  alors lisible par qui détient le lien.
- **Structure exacte de `profiles.json` et `advice.json`** : se fige avec le
  document de contenu.
- **Nombre de postures par axe** : 4 est une hypothèse de travail retenue pour
  borner les combinaisons, pas une décision de contenu.
