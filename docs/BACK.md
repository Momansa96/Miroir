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
  "dimensions": ["evitement", "impulsivite", "controle"],
  "questions": [
    {
      "id": "money-01",
      "a": { "text": "...", "weights": { "evitement": 1 } },
      "b": { "text": "...", "weights": { "controle": 1 } }
    }
  ]
}
```

Règles :

- **Les identifiants de question sont définitifs.** Un identifiant réutilisé pour
  une autre question rend faux tout résultat archivé qui le référence. Une
  question retirée voit son identifiant mis à la retraite, jamais recyclé.
- Les deux propositions portent des poids sur des dimensions **différentes** : un
  choix forcé qui n'oppose rien ne mesure rien.
- Deux à trois dimensions par axe, pas plus (`PROJET.md` §5).

### 2.2 Contenu — profils, facettes, conseils

- `profiles.json` : pour chaque posture d'axe, le paragraphe de facette ; pour
  chaque combinaison retenue, le titre global et la phrase de liaison.
- `advice.json` : la bibliothèque de conseils, indexée par tension (§4.3).

Ces deux fichiers sont le cœur rédactionnel du produit. Leur structure précise se
fige avec le document de contenu, pas ici.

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
    "money": { "evitement": 62, "impulsivite": 18, "controle": 40 },
    "social": { "...": 0 },
    "self": { "...": 0 }
  },
  "postures": { "money": "evitant", "social": "mediateur", "self": "critique" },
  "profileKey": "batisseur-prudent"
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

### 4.1 Réponses vers dimensions

Somme des poids de chaque réponse, par dimension, puis normalisation sur 0-100
par rapport au maximum atteignable pour cette dimension dans ce questionnaire.

La normalisation compte : sans elle, une dimension portée par 6 questions écrase
mécaniquement une dimension portée par 3, et le profil ne mesure plus que la
répartition des questions.

### 4.2 Dimensions vers posture d'axe

Chaque axe rend **une posture**, choisie dans une liste courte et fermée (4 par
axe). C'est ce qui borne le problème : sans cette étape, on combine des nombres
continus et le nombre de résultats possibles est infini.

Le cas d'égalité entre deux dimensions doit être tranché par une règle écrite —
ordre de priorité fixe — et non laissé au hasard de l'ordre des clés d'un objet.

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

- Un jeu de réponses connu donne des dimensions attendues, valeurs exactes.
- La normalisation : deux dimensions portées par un nombre différent de questions,
  réponses toutes favorables, doivent rendre le même score.
- Le cas d'égalité entre dimensions rend la posture prévue par la règle.
- **Le repli du conseil** : une combinaison ne déclenchant aucune tension rend
  quand même un conseil non vide.
- La lecture d'un enregistrement de version inconnue ne jette pas et ne rend rien.

## 6. Contenu et cohérence

Un contrôle exécutable sur les fichiers de contenu, lancé au build :

- Tout identifiant de question est unique dans son axe.
- Toute dimension citée dans un poids est déclarée dans `dimensions`.
- Toute posture atteignable par le scoring a une facette rédigée.
- Toute tension référencée dans `advice.json` existe dans les règles.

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
- Rien à déployer côté serveur, donc aucun ordre de déploiement à respecter.

### 7.1 Vercel — configuration et pièges

L'hébergement est **Vercel**, branché sur le dépôt GitHub : chaque push sur `main`
publie. `vercel.json` fige `buildCommand` et `outputDirectory` plutôt que de s'en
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
