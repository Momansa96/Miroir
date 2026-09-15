# Miroir — Journal de bord

Ce que j'ai fait, ce que j'ai tranché, et **pourquoi**. Le dépôt garde le code,
git garde les diffs ; ce fichier garde les raisons, qui ne sont nulle part
ailleurs.

## Comment on l'écrit

- Une entrée par séance de travail, **ajoutée à la fin** : le fichier se lit dans
  l'ordre du temps.
- Titre d'entrée : `## AAAA-MM-JJ — sujet de la séance`.
- Trois rubriques, et seulement celles qui ont du contenu : **Fait**, **Tranché**,
  **Ouvert**.
- Une décision se note avec sa raison et **ce qu'on a écarté**. « Choisi Vite »
  ne sert à rien dans trois semaines ; « choisi Vite plutôt que Next, parce que le
  serveur ne doit rien faire » se relit.
- Une erreur se note comme le reste. Un incident tu est un incident qui se
  reproduit.
- Les mesures se notent avec leur chiffre et leurs conditions : « 2,4 s en 3G
  simulée, Chrome, cache vide » — pas « c'est rapide ».

---

## Index des décisions actées

| Date | Décision | Détail |
|---|---|---|
| 2026-09-14 | Projet hors périmètre Sprintalys | `PROJET.md` §9 |
| 2026-09-14 | Nom retenu : Miroir | `PROJET.md` §10 |
| 2026-09-14 | Vite + TypeScript sans framework | `FRONT.md` §1 |
| 2026-09-14 | `localStorage` seul, aucun serveur | `FRONT.md` §1, `BACK.md` §8 |
| 2026-09-14 | Postures bornées à 4 par axe | `BACK.md` §4.2 |
| 2026-09-14 | Conseil indexé sur des tensions, pas sur les 64 combinaisons | `BACK.md` §4.3 |
| 2026-09-14 | « Compare-toi » et mesure d'audience hors sprint par défaut | `PLAN_DE_DEVELOPPEMENT.md` §2 |
| 2026-09-14 | Livraison fixée au vendredi 18 septembre 2026, 13h | `PLAN_DE_DEVELOPPEMENT.md` §5 |
| 2026-09-14 | Trois axes et synthèse complète acquis ; L6 coupé, 10 questions par axe | `PLAN_DE_DEVELOPPEMENT.md` §2 et §7 |
| 2026-09-14 | Dépôt GitHub `Momansa96/Miroir`, hébergement Vercel | `BACK.md` §7.1 |
| 2026-09-15 | URL de production `miroir-brown.vercel.app`, L0 fini | `BACK.md` §7.1 |
| 2026-09-15 | Grille des trois axes : 2 dimensions croisées en 4 postures | `BACK.md` §4.0 |
| 2026-09-15 | 5 questions par dimension, choix forcé sur une seule dimension | `BACK.md` §2.1 et §4.0 |
| 2026-09-15 | Pas de `profileKey` archivé : il se recalcule | `BACK.md` §2.4 |
| 2026-09-15 | Position déduite des réponses, jamais stockée à côté | `FRONT.md` §6 |
| 2026-09-15 | Écran de choix du parcours reporté avec L6 | `FRONT.md` §3.2 |
| 2026-09-15 | Logo : goutte à trois facettes, servie depuis `public/` | Commit `fc55b11` |
| 2026-09-15 | Règle de tension et texte du conseil dans le même objet JSON | `BACK.md` §2.2 |
| 2026-09-15 | Carte de partage : titre + phrase de liaison, pas de texte dédié | `FRONT.md` §8 |
| 2026-09-15 | Service worker écrit au build, version calculée sur le contenu | `BACK.md` §7.2 |
| 2026-09-15 | Budget de performance tenu par le build, pas par la relecture | `FRONT.md` §10 |
| 2026-09-15 | 30 questions rédigées, `contentVersion` passée à 2 | `BACK.md` §2.3 |
| 2026-09-15 | Le pôle haut alterne entre les propositions A et B | `BACK.md` §2.1 |
| 2026-09-15 | Palette tirée du logo, une couleur par axe | `FRONT.md` §2 |
| 2026-09-15 | Budget 3G relevé à 250 ko, animations prioritaires | `FRONT.md` §10 |
| 2026-09-15 | Plus de deux-points dans les textes lus par l'utilisateur | — |
| 2026-09-15 | Les 77 textes sont écrits ; le style est tenu par le build | `BACK.md` §6 |
| 2026-09-15 | Retour arrière autorisé dans un axe déjà bouclé | `FRONT.md` §3.3 |
| 2026-09-15 | La carte ne porte que la première phrase de la liaison | `FRONT.md` §8 |
| 2026-09-15 | Trois tensions de plus, `guardian` ne tombe plus au repli | `BACK.md` §4.3 |

---

## 2026-09-14 — Cadrage et documentation

### Fait

- Nettoyage du dépôt : squelette WebStorm par défaut retiré (`src/index.ts`, un
  `console.log` ; `tsconfig.json` visant Node et CommonJS, inadapté à une PWA
  client). `.gitignore` réécrit — il ne couvrait ni `dist/` ni `.idea/`, et la
  configuration de l'IDE était déjà à moitié indexée. `package.json` remis à zéro.
- Dossier et dépôt renommés `Miror` vers `Miroir`.
- Rédaction de `PROJET.md`, `FRONT.md`, `BACK.md`, `PLAN_DE_DEVELOPPEMENT.md`.
- Aucun commit à ce stade : le dépôt n'a toujours pas d'historique.

### Tranché

- **Hors périmètre Sprintalys.** Pas de ticket GitLab, pas de circuit de merge
  request, pas d'agent d'infrastructure. Les décisions se prennent dans la
  conversation et se consignent ici. Projet personnel, sprint d'une semaine : le
  coût du processus dépasserait le bénéfice.
- **Vite + TypeScript sans framework**, contre React, Svelte et Next. Le produit
  est un enchaînement d'écrans avec un état local minimal ; il n'y a pas d'état
  partagé qui justifie une couche de plus. Argument décisif : la cible passe par
  un téléphone d'entrée de gamme sur réseau lent, et chaque kilooctet compte.
  Next était écarté d'office — il impose un hébergement Node, contre le principe
  « le serveur ne fait rien ».
- **`localStorage` seul**, contre un lien encodant le profil et contre des
  comptes. Aucune donnée ne sort de l'appareil, aucun coût, aucune donnée
  personnelle à protéger. Coût accepté : le résultat est perdu au changement de
  téléphone — l'interface doit le dire, elle ne doit pas le cacher.
- **On archive les scores et les postures, pas les textes rendus.** Une
  correction de formulation profite alors aussi aux résultats déjà obtenus, au
  lieu de figer une phrase mal écrite sur l'appareil de l'utilisateur.
- **Les identifiants de question sont définitifs**, jamais recyclés : un
  identifiant réutilisé pour une autre question rendrait faux tout résultat
  archivé qui le référence, sans que rien ne le signale.
- **Conseil indexé sur une quinzaine de tensions nommées**, pas sur les 64
  combinaisons de postures. Rédiger 64 textes est hors sprint, et une quinzaine
  de tensions bien écrites décrit mieux un mécanisme réel que 64 textes tièdes.
  Repli obligatoire sur la posture d'argent : aucun chemin ne peut aboutir à une
  page sans conseil.
- **Retour arrière autorisé sur la question précédente**, absent du concept
  d'origine. Sans lui, une erreur de clic fausse le résultat, et l'utilisateur qui
  s'en aperçoit abandonne.
- **L0 publie dès J1.** Une application mise en ligne seulement à J7 découvre à
  J7 ses problèmes d'hébergement, de HTTPS et de service worker.

### Ouvert

- **« Compare-toi » contredit le `localStorage` seul.** Comparer deux profils
  suppose que celui de l'expéditeur voyage jusqu'à l'appareil du destinataire.
  Sans serveur, la seule voie est d'encoder les postures dans le fragment du lien
  partagé — gratuit, mais le profil devient lisible par quiconque détient le lien.
  Échéance J2, défaut : hors sprint.
- **Mesure d'audience.** Savoir à quelle question les gens abandonnent vaut cher
  pour un produit dont le risque principal est l'abandon en cours de test, mais
  toute solution fait sortir une donnée de l'appareil. Échéance J2, défaut : rien.
- **Dimensions et postures des trois axes.** Bloquant, échéance J1 : aucune
  question ne peut être écrite avant, puisqu'elle porterait un poids sur une
  dimension inexistante.
- **Axe social : « fuite » et « évitement »** figurent tous deux dans la gestion
  du conflit du concept d'origine, et se recouvrent. À trancher en même temps que
  les dimensions.
- **Charte visuelle et ton** des noms de profils et des conseils.
- Dossier vide `WebstormProjects/Miror` recréé par WebStorm après le renommage,
  contenant un `workspace.xml` résiduel. À supprimer une fois le projet rouvert
  depuis le nouveau chemin.

## 2026-09-14 (soir) — Échéance de livraison et replanification

### Fait

- Replanification de `PLAN_DE_DEVELOPPEMENT.md` sur des jours datés (§5) au lieu
  de J1-J7 non datés.

### Tranché

- **La livraison est fixée au vendredi 18 septembre 2026 à 13h.** Le plan tenait
  en sept jours de travail ; il en reste quatre — lundi soir, mardi, mercredi,
  jeudi, plus le vendredi matin.
- **Trois axes, et la page de synthèse complète.** C'est ce qui ne se coupe pas.
  L'alternative examinée — un seul axe très bien écrit, ce que le §7 désignait
  jusqu'ici comme la coupe à privilégier — est écartée : elle protégeait la
  qualité du conseil au prix du produit annoncé, et le produit annoncé est celui
  qui se livre vendredi.
- **Ce qui finance les trois jours manquants**, dans l'ordre où ça a été coupé :
  le lot L6 en entier (historique, rappel du profil précédent, parcours à un seul
  axe), et le passage de 12 à 10 questions par axe — le minimum de `PROJET.md`
  §5, soit six blocs de texte de moins à écrire. Aucune des deux coupes ne touche
  ce que l'utilisateur lit à la fin de son test.
- **L'archivage du résultat est maintenu malgré la coupe de L6.** Écrire le
  résultat coûte quelques lignes dans `storage.ts` ; ne pas l'écrire coûterait le
  passage des premiers utilisateurs, définitivement perdu le jour où l'historique
  sera ajouté. On coupe l'écran, pas la donnée.
- **Nouvel ordre de sacrifice si jeudi déborde** : L4 (carte de partage) d'abord,
  L5 (PWA) ensuite, et rien au-delà. Avec une réserve notée au §7 : L5 se livre
  entier ou pas du tout — un service worker publié sans purge de cache versionnée
  rendrait toute correction publiée après vendredi invisible aux utilisateurs
  déjà venus.
- **Point de contrôle mercredi soir** : 30 questions et 12 facettes écrites, ou
  la parade s'applique.

### Ouvert

- **Dimensions et postures des 3 axes** — bloquant, à figer ce soir. Rien ne peut
  être écrit ni scoré avant : une question ne peut pas porter de poids sur une
  dimension qui n'existe pas.
- **URL et hébergeur** — à trancher ce soir aussi, puisque L0 publie dès le
  premier jour. Défaut : Cloudflare Pages.

## 2026-09-14 (soir) — Dépôt distant et hébergement

### Fait

- Premier commit du dépôt (`c37e2e2`) : documentation, socle L0, contenus
  bouchons. Branche renommée `master` en `main`, pour coller à la branche par
  défaut de GitHub et éviter deux branches dès le premier push.
- Dépôt distant créé et poussé : `https://github.com/Momansa96/Miroir`.
- Contrôle de constructibilité sur un **clone neuf** : `npm ci` puis
  `npm run build` passent. Sortie : 1,9 ko de JS et 0,9 ko de CSS, non gzippés.

### Tranché

- **Hébergement : Vercel**, branché sur le dépôt GitHub, contre le défaut
  Cloudflare Pages inscrit au plan. Les deux répondaient au besoin — servir des
  fichiers statiques en HTTPS à coût nul ; le choix revient à Ednord.
- **`vercel.json` fige `buildCommand` et `outputDirectory`** au lieu de compter
  sur la détection automatique de framework, et pose déjà les en-têtes de non
  mise en cache de `sw.js` et du manifest, avant même que L5 existe (`BACK.md`
  §7.1).

### Ouvert

- **Dimensions et postures des 3 axes** — toujours bloquant, toujours rien
  d'écrit avant.
- La connexion du dépôt à Vercel et le premier déploiement passent par le compte
  d'Ednord ; l'URL de production n'est pas encore connue.

## 2026-09-15 — Premier déploiement en ligne, L0 fini

### Fait

- Le dépôt est branché à Vercel et le premier déploiement est en ligne :
  **https://miroir-brown.vercel.app/**. URL consignée dans `BACK.md` §7.1.
- Vérification du déploiement, faite depuis le poste et non déduite du tableau de
  bord Vercel :
  - `GET /` répond `HTTP/2 200`, `content-type: text/html`, en-tête
    `strict-transport-security` présent — HTTPS effectif.
  - La page servie est bien **issue du build**, pas la source : elle référence
    `/assets/index-ktecIn5f.js` et `/assets/index-CzIcYwQN.css`, alors que
    l'`index.html` du dépôt référence `/src/main.ts`.
  - Les deux fichiers répondent 200, pour 1 908 et 925 octets.
  - `npm run build` rejoué localement sur le commit courant produit **exactement
    les mêmes empreintes** (`index-ktecIn5f.js`, `index-CzIcYwQN.css`) : ce qui
    est en ligne est ce qui est dans `main`.
  - `GET /sw.js` répond 404, ce qui est attendu : L5 n'existe pas encore, seules
    les en-têtes de non mise en cache sont posées d'avance.

### Tranché

- **On garde le nom de projet attribué par Vercel pour le sprint.** Un nom de
  domaine propre coûterait un achat et une configuration DNS, sans rien changer
  au produit livré vendredi. L'URL reste partageable telle quelle ; le jour où un
  domaine est branché, rien du build ne bouge.

### Ouvert

- **Dimensions et postures des 3 axes** — toujours bloquant. Leur échéance
  (lundi soir) est dépassée : rien ne peut être écrit ni scoré avant, et le point
  de contrôle de mercredi soir suppose 20 questions écrites.

## 2026-09-15 — Grille des trois axes, et lot L1

### Fait

- Grille des trois axes figée dans `BACK.md` §4.0, et reportée dans `PROJET.md`
  §4 et `FRONT.md` §4. La décision bloquante depuis lundi soir est levée :
  l'écriture des questions peut démarrer.
- L1 livré : `core/types.ts`, `core/axes.ts`, `core/scoring.ts`,
  `core/content.ts`, `core/content-check.ts`, `core/storage.ts`, et trente tests
  dans `core/__tests__/`.
- Contrôle de cohérence branché en greffon de `vite.config.ts` : il tourne au
  build et au démarrage du serveur de développement.
- Les trois fichiers de questions bouchons ont été regénérés sur les nouvelles
  dimensions. Les identifiants `money-01`… sont conservés : aucune vraie question
  n'avait encore été écrite sous eux, donc aucun résultat archivé ne les cite.
- Vérifié dans le même tour : `npm test` rend 30 tests passants, `npm run build`
  passe (`tsc --noEmit` puis `vite build`, 1,91 ko de JS).

### Tranché

- **Deux dimensions par axe, croisées en quatre quadrants qui sont les quatre
  postures**, contre trois dimensions comme le laissaient entendre les bouchons.
  Raison décisive, et elle est technique : en choix forcé, si une question oppose
  une branche qui pousse une dimension à une branche qui en pousse une autre, les
  deux dimensions deviennent **anti-corrélées par construction** — monter l'une
  fait baisser l'autre. La posture « les deux hautes » (l'esquiveur sur l'argent,
  le tiraillé sur le social) serait alors **inatteignable**, le code tournerait,
  les tests passeraient, et une posture sur quatre ne sortirait jamais.
- **Conséquence : une question oppose les deux pôles d'une seule dimension**, 1
  d'un côté et 0 de l'autre, cinq questions par dimension. Le zéro s'écrit
  explicitement — un `weights` vide serait indiscernable d'un oubli.
- **Cinq est impair à dessein** : les scores possibles sont 0, 20, 40, 60, 80,
  100, et aucun ne tombe sur le seuil de 50. La règle d'égalité (50 compte comme
  pôle bas) est quand même écrite et testée, pour le jour où quelqu'un ajoutera
  une sixième question.
- **La normalisation est écrite alors que la grille la rend inutile** (cinq
  questions partout). Elle coûte trois lignes et c'est la seule protection si ce
  nombre bouge un jour.
- **Appuis retenus, plutôt que des axes inventés** : les quatre *money scripts*
  de Klontz pour l'argent, les deux dimensions de l'ECR et les quatre styles de
  Bartholomew pour le social, la FSCRS de Gilbert croisée avec l'auto-efficacité
  pour l'introspection. Les cinq schémas d'argent de `PROJET.md` §4 se replient
  sans perte sur quatre postures.
- **« Fuite » et « évitement » étaient le même mécanisme** : `avoidance` absorbe
  les deux. Le point resté ouvert depuis le 14 est clos. La gestion du conflit
  devient le matériau des questions, pas une dimension.
- **La conscience des émotions n'est pas une dimension** : en choix forcé,
  personne ne coche « je ne comprends pas ce que je ressens ». Elle reste un
  thème d'écriture.
- **`profileKey` disparaît du résultat archivé.** Il se recalcule depuis les
  postures, qui sont archivées ; le garder aurait figé sur l'appareil une valeur
  dérivée, qu'une correction du moteur de titres ne pourrait plus rattraper.
- **Le stockage s'injecte, il ne se lit pas depuis l'objet global.**
  `creerStockage(brut)` prend son entrepôt en paramètre et `stockage()` construit
  l'instance du navigateur au premier appel. Sans ça, les tests auraient exigé un
  faux `localStorage` global, et importer le module aurait réveillé un objet
  global hors navigateur.
- **`node --test` plutôt que Vitest.** Node 26 exécute le TypeScript tel quel :
  zéro dépendance de test, et rien à maintenir. Coût accepté : les tests ne
  tournent pas dans un navigateur — ce qui est sans effet ici, `scoring.ts` ne
  connaît que des nombres.
- **Le contrôle de cohérence est un greffon Vite, pas un script npm.** Vite
  compile lui-même sa configuration TypeScript ; un script `node scripts/*.ts`
  aurait parié sur la version de Node de Vercel, où le dépouillement des types
  n'est pas garanti.
- **Imports locaux avec l'extension `.ts`** (`allowImportingTsExtensions`), y
  compris dans le code déjà écrit. Node en ESM n'accepte pas les imports sans
  extension ; c'était ça ou un chargeur de résolution rien que pour les tests.

### Erreur relevée

- Le test « les quatre postures sont atteignables » ne pouvait pas échouer dans
  sa première version : il comparait les postures obtenues à `Object.values` de
  la **même** grille, donc une grille où deux quadrants portent le même nom
  passait. Vérifié en cassant la grille exprès, corrigé par un contrôle de
  cardinalité (quatre postures **distinctes**), puis vérifié de nouveau en échec.

### Ouvert

- **Charte visuelle et ton** — échéance dépassée (mardi 15) ; défaut du plan :
  typographie système, palette sobre.
- **Noms lisibles des postures** — les identifiants sont figés, les noms affichés
  à l'utilisateur restent à arrêter avec les facettes.
- **Liste des tensions** — échéance mercredi 16 au soir, bloque le conseil.
- **L'écriture des 30 questions n'a pas commencé.** Plus rien ne la bloque, et le
  point de contrôle est demain soir.

## 2026-09-15 (suite) — Lot L2, le parcours de test

### Fait

- L2 livré : `core/state.ts`, les écrans `question`, `axis-break`, `result`,
  l'accueil réécrit avec la reprise de session, `ui/components.ts` et
  `content/libelles.ts`. Les routes `axe/:axe/:index`, `transition/:axe` et
  `resultat` sont branchées dans `main.ts`.
- Douze tests de plus, dont un parcours complet de bout en bout qui relit le
  stockage **à chaque question**, comme si l'onglet était fermé et rouvert entre
  chacune. `npm test` : 42 tests passants. `npm run build` : passe, 13,9 ko de JS
  pour l'application et trois fragments de 1,85 ko, un par axe — le contenu des
  trois axes n'est plus chargé d'un bloc.

### Tranché

- **La position dans le parcours se déduit des réponses, elle n'est pas
  stockée.** `FRONT.md` §6 prévoyait de garder l'axe courant et l'index à côté
  des réponses ; deux compteurs qui décrivent la même chose finissent par se
  contredire, et c'est l'utilisateur qui perd ses réponses. La position est la
  première question sans réponse — ce qui rend la reprise et le retour arrière
  gratuits, et gère le trou laissé par une correction abandonnée.
- **L'écran de choix du parcours est reporté avec L6.** Le mode « axe seul » est
  hors sprint ; un écran de choix à une seule entrée serait un écran de plus
  entre la promesse et la première question. `FRONT.md` §3.2 le dit désormais.
- **Le retour arrière remonte à l'axe précédent** depuis la première question
  d'un axe, au lieu de s'arrêter au début de l'axe courant. Une erreur de clic ne
  doit pas être enfermée dans son axe.
- **Après une correction, on repart où l'utilisateur en était**, pas à la
  question suivante : corriger la deuxième question ne doit pas obliger à
  re-parcourir les cinq suivantes.
- **Une URL saisie à la main ne permet pas de sauter des questions** : un index
  supérieur à la première question sans réponse renvoie sur celle-ci. Sans ce
  garde-fou, le calcul lèverait à la fin du parcours (`scoring.ts` refuse un axe
  incomplet) et l'utilisateur perdrait tout.
- **La page de résultat affiche une sortie brute et le dit.** Les textes sont le
  lot L3 ; afficher des postures nues en l'annonçant vaut mieux que de promettre
  un diagnostic qu'on n'a pas encore écrit.
- **Le résultat s'affiche avant d'être enregistré**, et la session n'est effacée
  que si l'archivage a réussi. Un quota plein ne doit pas faire perdre son
  résultat à l'utilisateur.

### Ouvert

- **Le parcours n'a pas été vérifié dans un vrai navigateur.** L'extension Chrome
  n'a pas répondu à deux tentatives ; ce qui est prouvé aujourd'hui l'est par les
  tests, donc l'enchaînement des écrans et le câblage du DOM restent à voir de
  ses yeux. Le contrôle sur téléphone réel reste de toute façon prévu au lot L7.
- **Les textes des questions sont toujours des bouchons** — l'écriture n'a pas
  commencé, et le point de contrôle du plan est ce soir.
- **Charte visuelle et ton** : échéance dépassée, la valeur par défaut du plan
  s'applique (typographie système, palette sobre).

## 2026-09-15 (suite) — Logo, puis lot L3

### Fait

- Logo posé sur l'accueil et en favicon, à partir de l'image fournie dans le
  dépôt — une goutte à trois facettes, qui dit le produit mieux qu'un titre seul.
  Réduite à 256 px (7,4 ko au lieu de 24 ko) et servie depuis `public/` : elle ne
  change pas avec les livraisons, n'a donc pas besoin d'une empreinte de build,
  et le navigateur la garde d'une version à l'autre. L'original 1024 px reste
  dans `src/assets/`, c'est la source des icônes de la PWA au lot L5.
- L3 livré : `core/profile.ts`, les contenus `profiles.json` (12 facettes, 16
  couples de titres et de phrases de liaison) et `advice.json` (15 tensions
  nommées, 4 conseils de repli), la page de synthèse complète dans l'ordre de
  `PROJET.md` §6, et le contrôle de cohérence étendu aux deux nouveaux fichiers.
- Seize tests de plus : 58 au total, tous passants. `npm run build` passe ; la
  synthèse est chargée en deux fragments séparés (4,8 ko chacun), donc un
  utilisateur qui abandonne à la troisième question ne les télécharge jamais.

### Tranché

- **Les tensions sont du contenu, pas du code.** La règle (`when`) et son texte
  (`advice`) vivent dans le même objet JSON : une tension ne peut pas exister
  sans son conseil, ni un conseil pendre dans le vide, et ajuster les règles ne
  demande pas de toucher une ligne de TypeScript. `BACK.md` §6 prévoyait
  l'inverse — des règles en code et des textes en JSON — et se contentait de
  vérifier que les deux se correspondaient ; c'était une occasion de décalage
  pour rien.
- **L'ordre du tableau de tensions est la règle d'évaluation** : la première qui
  s'applique gagne. Déplacer une entrée change ce que des gens lisent, et c'est
  dit dans le document.
- **Les quinze tensions sont nommées par leur mécanisme**, pas par les postures
  qu'elles croisent : `depense-emotionnelle-sous-critique` se relit,
  `dodger-judge` non. Chaque entrée porte en clair le mécanisme qu'elle décrit,
  pour que la rédaction du conseil parte de quelque chose.
- **La phrase de suivi porte un jeton `{date}`** remplacé au rendu, et le
  contrôle de cohérence refuse une phrase qui ne le contient pas : une option de
  suivi qui ne dit pas quand revenir ne sert à rien.
- **Un 31 ne saute pas un mois** : le suivi d'un 31 janvier propose le 28
  février, pas le 3 mars. Testé.
- **Une synthèse impossible affiche un écran d'échec honnête**, pas une page à
  trous et pas une page blanche : les réponses sont annoncées comme conservées,
  parce qu'elles le sont.

### Erreur relevée

- `npm run build` échouait depuis l'écriture des tests de synthèse, sur une
  conversion de type dans le fichier de tests — invisible tant que je ne lançais
  que `npm test`. Repérée en vérifiant qu'un contenu cassé fait bien tomber le
  build : le build tombait, mais pour une autre raison que celle attendue.
  Corrigée, puis l'échec volontaire revérifié pour la bonne raison.

### Ouvert

- **Tous les textes sont des bouchons** : 12 facettes, 16 titres et phrases de
  liaison, 15 conseils et 4 replis attendent d'être écrits, en plus des 30
  questions. Le moteur est prêt et le contrôle de cohérence tient la liste de ce
  qui manque : un texte oublié fait tomber le build, pas la page d'un
  utilisateur.
- **Toujours aucune vérification dans un vrai navigateur** — l'extension Chrome
  n'a pas répondu de la journée.
- **L4 (carte de partage) et L5 (PWA)** restent à faire, dans cet ordre de
  sacrifice si jeudi déborde.

## 2026-09-15 (suite) — Lot L4, la carte de partage

### Fait

- `share/card.ts` (rendu Canvas 1080 x 1920) et `share/partager.ts` (partage
  natif, repli téléchargement), branchés sur la page de résultat **après** le
  conseil, comme le veut `FRONT.md` §3.6.
- Douze tests de plus, 70 au total. Vérifiés en échec : découpage des lignes
  cassé exprès, distinction de l'abandon de partage retirée exprès.

### Tranché

- **La carte porte le titre et la phrase de liaison**, pas une phrase-clé écrite
  pour elle. Une entrée `share` par couple aurait ajouté seize textes à écrire
  dans une semaine où l'écriture est déjà le chemin critique, et la phrase de
  liaison est précisément la phrase de synthèse évocatrice qu'il fallait. Le jour
  où elle se révèle trop longue en vignette, on ajoute le champ — le moteur ne
  changera pas.
- **Jamais le conseil sur la carte** (`PROJET.md` §7) : c'est ce qui garde le
  sentiment que l'outil est pour soi et pas pour l'affichage.
- **Le dessin n'est lancé qu'au clic.** Préparer un Canvas de 1080 x 1920 pour
  tout le monde ferait payer à chacun ce dont peu se servent, sur des téléphones
  d'entrée de gamme.
- **`canShare({ files })` tranche, pas la présence de `navigator.share`.**
  Plusieurs navigateurs exposent `share` sans savoir joindre un fichier :
  s'arrêter à l'existence de la fonction produirait un partage qui échoue au
  moment où l'utilisateur y croit.
- **Fermer la feuille de partage n'est pas une panne** : un `AbortError` ne
  déclenche pas de téléchargement que l'utilisateur n'a pas demandé. Testé — et
  le test tombe si la distinction disparaît.
- **La fonction de téléchargement est injectable**, pour que le repli se teste
  comme le chemin nominal. C'est ce que verront tous les navigateurs de bureau ;
  ce n'est pas un cas rare.
- **Un mot plus long que la ligne déborde plutôt que d'être coupé** : un mot
  coupé au milieu d'une syllabe est illisible en vignette, un débordement se voit
  et se corrige à la rédaction.
- **`document.fonts.ready` est attendu avant de dessiner.** Un Canvas qui dessine
  avec une police pas encore chargée rend un texte au mauvais gabarit, sans
  aucune erreur visible.
- **L'adresse écrite en bas de carte vient de `location.host`**, pas d'une
  constante : le jour où un nom de domaine remplace l'URL Vercel, la carte suit
  sans qu'on y pense.

### Ouvert

- **La carte n'a jamais été regardée.** Ni rendu, ni vignette, ni arrivée dans
  une vraie discussion WhatsApp — le critère « fini » de L4 dans le plan. C'est
  précisément le lot où le contrôle à l'œil est irremplaçable : un Canvas peut
  être juste en logique et illisible à l'écran. À faire dès que l'extension du
  navigateur répond, et de toute façon sur téléphone réel au lot L7.
- **Les textes sont toujours des bouchons**, carte comprise : elle affiche
  aujourd'hui « Bouchon — titre du profil… ».
- **L5 (PWA)** reste le dernier lot avant la finition.

## 2026-09-15 (suite) — Lot L5, la PWA

### Fait

- `manifest.webmanifest` complet, icônes 192 et 512 (la 512 déclarée aussi
  `maskable`) tirées du logo, service worker versionné écrit au build, bouton
  Installer sur la seule page de résultat.
- Cinq tests de plus, 75 au total. `npm run build` passe.
- Vérifié par des builds successifs : deux builds identiques donnent la même
  version de service worker (`miroir-e358d01992ff`), une vraie modification en
  donne une autre, et le retour en arrière rend la version d'origine.

### Tranché

- **Le service worker est écrit par un greffon de `vite.config.ts`**, jamais à la
  main : il doit citer le nom exact des fichiers livrés, qui changent d'empreinte
  à chaque livraison. Un fichier statique dans `public/` aurait listé des noms
  périmés dès la livraison suivante.
- **La version du cache est calculée sur la liste des fichiers *et* sur le
  contenu d'`index.html`.** Seul de tous les fichiers, `index.html` ne porte pas
  d'empreinte dans son nom : sans lui dans le calcul, une modification de la page
  laisserait la version inchangée et l'ancienne coquille continuerait d'être
  servie hors connexion.
- **Navigation : le réseau d'abord, le cache en repli.** Une correction publiée
  arrive dès qu'elle existe ; le hors connexion marche quand même. Le reste des
  fichiers porte une empreinte dans son nom, donc cache d'abord.
- **Le service worker n'est enregistré qu'en production.** En développement, il
  servirait du cache là où Vite recharge à chaud — une journée à corriger des
  bugs déjà corrigés.
- **Le bouton Installer n'existe que si le navigateur a proposé l'installation**,
  et il disparaît après usage : l'événement ne se rejoue pas. Sur iOS ou pour une
  application déjà installée, aucun bouton n'apparaît.
- **Icône maskable : la 512 telle quelle.** L'image d'origine porte déjà une
  marge suffisante autour de la goutte pour survivre au rognage circulaire ;
  fabriquer une variante rembourrée aurait ajouté un fichier à maintenir pour le
  même rendu.

### Erreur relevée

- Première version du calcul de version : `index.html` était lu **dans le
  bundle**, où Vite ne l'a pas encore émis au moment où le greffon tourne. Le
  code lisait donc une chaîne vide, sans rien signaler, et la version ne bougeait
  pas quand la page changeait. Repéré en modifiant `index.html` exprès pour voir
  la version changer — elle n'a pas changé. Corrigé en lisant le fichier sur le
  disque, puis revérifié : la version change, et revient à l'identique quand on
  annule la modification.
- Deuxième piège du même genre, évité de justesse : ma première vérification
  ajoutait un **commentaire** à la CSS, que le minificateur retire — la version
  ne bougeait pas, et c'était correct. Une vérification qui ne prouve rien
  ressemble beaucoup à une vérification qui échoue.

### Ouvert

- **Rien de L5 n'a été vérifié dans un navigateur** : ni l'installation
  effective, ni l'ouverture hors connexion, ni la purge du cache sur un téléphone
  ayant déjà visité. C'est le critère « fini » du lot, et il demande un vrai
  appareil. L'extension Chrome répond désormais « non connectée ».
- **Conséquence à assumer** : un service worker est ce qui rend une correction
  invisible quand il est mal fait. Celui-ci purge à l'activation et sert la
  navigation par le réseau d'abord, donc le risque est couvert par construction —
  mais il n'est pas *constaté*. Si le contrôle sur téléphone ne peut pas avoir
  lieu avant vendredi, la bonne décision est de retirer l'enregistrement du
  service worker, pas de le garder sans l'avoir vu tourner.
- **L'écriture des textes n'a toujours pas commencé.**

## 2026-09-15 (suite) — Lot L7, finition et mesures

### Fait

- Trois trous de finition bouchés, tous du même genre : l'application savait
  qu'elle ne pourrait pas tenir sa promesse et ne le disait pas.
  - **Stockage indisponible** : détecté par une écriture d'essai, annoncé sur
    l'accueil avant de commencer et rappelé sur l'écran de question.
  - **Axe qui ne se charge pas** : affichait « Chargement… » indéfiniment ;
    affiche maintenant ce qui est conservé, à quelle question on reprendra, et
    propose de réessayer.
  - **Budget de performance** : pesé à chaque build, un dépassement arrête la
    livraison.
- 78 tests passants. Vérifiés en échec : l'écriture d'essai du stockage retirée,
  le budget abaissé à 5 ko.

### Tranché

- **Le stockage se teste par une écriture d'essai, pas par la présence de
  l'objet.** Safari en navigation privée expose `localStorage`, laisse lire, et
  ne lève qu'à la première écriture : tester `'localStorage' in window` aurait
  promis une conservation qui n'existe pas.
- **Le budget de `FRONT.md` §10 devient une règle du build.** Une intention
  qu'on relit ne tient pas une semaine ; une limite qui casse la livraison, si.

### Mesures

Relevées le 2026-09-15 sur la production (`miroir-brown.vercel.app`), livraison
`da68bd7`, depuis un poste fixe en fibre — **conditions à lire avant les
chiffres**.

| Mesure | Valeur | Conditions |
|---|---|---|
| Premier écran, compressé | **9,6 ko** | Calculé au build (gzip), entrée + CSS |
| Premier écran, transféré | **17,9 ko** | HTML 800 o, CSS 1,0 ko, JS 9,1 ko (brotli servi par Vercel), logo 7,4 ko |
| Transfert, débit bridé à 50 ko/s | **0,52 s** | `curl --limit-rate 50k`, HTML puis CSS et JS en parallèle, cache vide |
| Budget JS du premier écran | 9,6 ko sur **100 ko** | `FRONT.md` §10 |

**Ce que ces chiffres ne disent pas**, et il faut le dire : ce sont des mesures
de **transfert**, pas un premier affichage. Le débit est bridé mais la latence
reste celle d'une fibre (environ 200 ms aller-retour, contre 400 ms et plus sur
une 3G réelle), et rien ici ne mesure le temps de rendu du téléphone. En
reprenant les mêmes poids avec une latence de 400 ms et trois allers-retours
d'établissement de connexion, l'ordre de grandeur attendu est **1,8 à 2,2 s** —
sous les 3 s visées, mais c'est une estimation, pas un relevé.

**La mesure exigée par le plan — premier affichage en 3G simulée, Chrome, cache
vide — n'est donc pas faite.** Le critère « fini » de L7 n'est pas atteint.

### Ouvert

- **Rien n'a été ouvert dans un navigateur de toute la journée** : ni le
  parcours, ni la carte de partage, ni l'installation, ni le hors connexion, ni
  la mesure 3G. L'extension Chrome répond « non connectée ». C'est le seul poste
  qui bloque la vérification de quatre lots sur cinq.
- **Les 77 textes ne sont pas écrits** : 30 questions, 12 facettes, 16 titres et
  phrases de liaison, 15 conseils de tension, 4 conseils de repli. Le code est
  fini ; le produit ne l'est pas.

## 2026-09-15 (suite) — Les 30 questions

### Fait

- Les 30 questions sont écrites : 10 par axe, 5 par dimension, chacune opposant
  les deux pôles d'une seule dimension. Les bouchons ont disparu des trois
  fichiers de questions, et un test le vérifie désormais.
- `contentVersion` passée de 1 à 2, et la **session porte maintenant cette
  version**. 85 tests passants.

### Tranché

- **Le pôle haut n'est plus toujours la proposition A.** Il est en A pour cinq
  questions sur dix, en B pour les cinq autres, et le découpage ne suit pas celui
  des dimensions. Sans cette alternance, quelqu'un qui clique systématiquement la
  première proposition — ce qui arrive, sur mobile, quand le test lasse —
  obtiendrait mécaniquement le même profil : la position mesurerait autant que la
  question. Un test en garde la trace.
- **La session porte la version du questionnaire, et une session d'une autre
  version est abandonnée.** C'est ce changement de contenu qui l'a rendu visible :
  `money-01` existait déjà hier et existe toujours, mais ne désigne plus la même
  question. `sessionCompatible` ne regardait que l'existence des identifiants ;
  quelqu'un en cours de test aurait repris avec des réponses données à d'autres
  questions, et obtenu un profil faux que rien n'aurait signalé. La vérification
  d'existence reste — les deux ne protègent pas du même accident.
- **`CONTENT_VERSION` déménage dans `content-check.ts`**, pour que le stockage
  puisse la lire sans importer le chargement des contenus.
- **Situations concrètes, jamais de vocabulaire de psychologie.** On parle
  d'application de mobile money, de cérémonie de famille, de proche qui demande,
  de dispute à la maison, de ce qu'on gagne et dont on ne parle pas. Le jargon
  aurait fait fuir, et surtout il aurait fait répondre ce qu'il faut répondre.
- **Aucune proposition n'est la bonne réponse.** Chaque paire oppose deux
  attitudes défendables ; c'est la condition pour que le choix forcé mesure
  quelque chose plutôt que la conformité.

### Ouvert

- **Ces questions demandent ta relecture, et pas pour la forme.** Je les ai
  écrites à partir du cadrage — grand public béninois, situations concrètes — mais
  la connaissance du terrain est la tienne : la justesse d'une formulation, ce
  qu'on dit et ce qu'on ne dit pas sur l'argent, le poids exact d'une cérémonie
  ou d'un prêt à un proche. Une question qui sonne faux fait abandonner.
- **47 textes restent à écrire** : 12 facettes, 16 titres et phrases de liaison,
  15 conseils de tension, 4 conseils de repli.
- **Toujours aucune vérification dans un navigateur.**

## 2026-09-15 (soir) — Première vue réelle, et reprise de la charte

### Fait

- **Le parcours a enfin été vu tourner sur un vrai téléphone** : captures de
  l'accueil et de l'écran de transition entre l'argent et les relations, sur
  iPhone en 4G, depuis l'URL de production. L'enchaînement des écrans, la reprise
  de session et le rendu du logo sont donc constatés, plus seulement testés.
- Charte visuelle reprise en entier à partir de ce constat.

### Tranché

- **La palette vient du logo, plus du vert d'origine.** Le vert `#2f5d50` n'avait
  aucun rapport avec la goutte brique, ocre et prune : le bouton principal jurait
  avec la seule image de la page. Le fond de page reprend **exactement** le crème
  du fichier (`#f5eedd`, relevé dans l'image), ce qui supprime le carré visible
  autour du logo ; le bouton principal et le bloc de conseil passent en prune.
- **Une couleur par axe, et ce sont les trois facettes du logo** : brique pour
  l'argent, ocre pour les relations, prune pour l'introspection. Une pastille les
  rappelle sur la progression, la transition et chaque facette de la synthèse. La
  marque et la structure du produit disent alors la même chose.
- **La progression passe à trois segments, un par axe.** Une seule barre pour
  trente questions donne l'impression de n'avancer jamais ; voir un segment se
  terminer est le vrai repère, et l'abandon vient d'abord de l'incertitude sur ce
  qui reste (`FRONT.md` §2).
- **Le contenu est centré verticalement**, au lieu de flotter en haut d'une page
  vide : sur un téléphone, ça rapproche aussi les boutons du pouce. Avec
  `justify-content: safe center` et non `center` — sur la synthèse, plus haute que
  l'écran, un centrage ordinaire déborde des deux côtés et coupe le titre du
  profil.
- **Cibles tactiles portées à 56 px**, propositions à 5,5 rem de hauteur
  minimale, et `prefers-reduced-motion` respecté.
- **La barre d'adresse prend la couleur du fond** (`theme-color` et manifeste) :
  sur iOS, un bandeau sombre au-dessus d'une page crème coupait la page en deux.

Coût : le premier écran passe de 9,6 à 10,0 ko compressés, sur 100 ko de budget.

### Ouvert

- **Ce qui n'a toujours pas été vu** : l'écran de question lui-même, la synthèse,
  la carte de partage, l'installation et le hors connexion. Les deux captures ne
  couvrent que l'accueil et une transition.
- **47 textes restent à écrire** : 12 facettes, 16 titres et phrases de liaison,
  15 conseils, 4 replis.

## 2026-09-15 (soir) — Animations, et le deux-points chassé des textes

### Fait

- Couche d'animation complète, en CSS seul : entrée des écrans bloc par bloc,
  éclosion du logo, surgissement du bloc de conseil, battement de la réponse
  retenue, remplissage animé de la progression, arc d'attente à la place des
  « Chargement… » immobiles, trois traits aux couleurs des axes sur l'accueil, et
  deux disques pâles qui dérivent derrière le contenu.
- Tous les deux-points retirés des textes lus par l'utilisateur, questions
  comprises. `contentVersion` passe à 3.
- 85 tests passants. Premier écran : 10,9 ko compressés.

### Tranché

- **Le budget 3G de `FRONT.md` §10 cesse d'être l'arbitre** — décision d'Ednord.
  La limite du build passe de 100 à 250 ko. Le garde-fou reste, plus haut, non
  plus pour tenir la 3G mais pour qu'un poids qui triple ne passe pas inaperçu, et
  la mesure continue de s'afficher à chaque build. **Ce qu'on perd est écrit dans
  `FRONT.md` §10** : l'utilisateur d'entrée de gamme sur réseau lent attendra plus
  longtemps, et c'est la cible de `PROJET.md` §3. En l'état, le coût réel est de
  1,3 ko — les animations sont du CSS, pas une bibliothèque.
- **Aucune bibliothèque d'animation.** Tout est en CSS et s'éteint sous
  `prefers-reduced-motion`. Une bibliothèque aurait coûté cent fois le poids pour
  le même rendu, et la décision d'Ednord portait sur l'attrait, pas sur le gâchis.
- **Aucun dégradé, aucune icône chargée** : la charte Sprintalys l'interdit, et
  ce n'est pas ce qui a été rouvert. La profondeur vient de deux aplats très
  pâles qui dérivent, pas d'un dégradé.
- **Plus de deux-points dans les textes lus.** Le deux-points annonce une liste
  ou une explication, et fait lire une interface comme une notice. « On passe aux
  relations » remplace « Maintenant : relations ». Quatre questions étaient
  concernées, elles ont été reformulées — d'où l'incrément de `contentVersion`,
  puisque le texte d'une question a changé.

### Ouvert

- **À regarder sur ton téléphone** : l'écran de question et la synthèse, les deux
  seuls que tu n'aies pas encore vus, et ceux où les animations comptent le plus.
- **47 textes restent à écrire.**

## 2026-09-15 (nuit) — Les 47 derniers textes

### Fait

- Les 47 textes restants sont écrits : 12 facettes, 16 titres et phrases de
  liaison, 15 conseils de tension, 4 conseils de repli. Avec les 30 questions,
  les **77 blocs du plan sont rédigés** et il ne reste plus un seul bouchon dans
  le dépôt.
- Deux règles de style passent du souvenir au build : **aucun deux-points** et
  **aucun texte bouchon** dans ce que lit l'utilisateur, questions comprises.
  Vérifiées en échec, un deux-points glissé dans une facette et un bouchon remis
  dans un repli font tomber la livraison.
- 88 tests passants. Premier écran à 11,0 ko compressés.

### Tranché

- **Les titres nomment un mécanisme, pas une qualité.** « L'esquiveur épuisé »,
  « Le gardien qui se juge », « Le pilote sans cap ». Un titre flatteur se
  partage mieux et ne sert à rien ; le produit se définit contre l'étiquette qui
  fait plaisir (`PROJET.md` §2).
- **Chaque facette dit le coût et la ressource**, dans cet ordre ou dans l'autre,
  jamais seulement le défaut. Une facette qui n'accuse que ferait fermer la page
  avant le conseil, qui est le seul bloc qui compte.
- **Chaque conseil tient en une action de cette semaine, avec sa durée ou son
  montant**, et dit pourquoi cette action-là. « Ouvre ton application cinq
  minutes par jour, sans rien décider » plutôt que « surveille tes dépenses ».
  C'est la promesse du produit, et c'est le seul endroit où elle se tient.
- **Les phrases de liaison ne nomment jamais l'axe social**, puisqu'elles sont
  indexées sur le couple introspection et argent (`BACK.md` §4.3). Elles disent
  le mécanisme commun, et la facette sociale, elle, colore le reste.
- **Le suivi dit aussi ce qui n'a pas bougé.** Un outil de suivi qui ne promet
  que du progrès ment une fois sur deux.

### Ouvert

- **Relecture terrain, la tienne.** J'ai écrit à partir du cadrage — grand
  public béninois, situations concrètes, mobile money, cérémonie, prêt à un
  proche. La justesse du mot et ce qui se dit ou ne se dit pas sur l'argent
  relèvent de ta connaissance, pas de la mienne. Les conseils sont le bloc à
  relire en premier, c'est celui qui engage le produit.
- **Ni la synthèse ni l'écran de question n'ont été vus sur un téléphone.**
- Restent au plan : la relecture de bout en bout du vendredi matin, et la mesure
  d'un premier affichage réel.

## 2026-09-15 (nuit) — Relecture de bout en bout

Relecture du parcours complet, code et textes. Verdict et défauts ci-dessous ;
les quatre premiers sont corrigés dans la foulée.

### Défauts trouvés et corrigés

- **Le retour arrière ne marchait pas entre deux axes**, alors qu'un commentaire
  affirmait le contraire. Depuis la première question d'un axe, le bouton menait
  à la dernière question de l'axe précédent, qui renvoyait aussitôt vers l'écran
  de transition, lequel ramenait en avant. Une erreur de clic sur la dernière
  question d'un axe était donc définitive — exactement ce que le retour arrière
  devait empêcher (`FRONT.md` §3.3), et exactement ce que le commentaire de
  `question.ts` promettait. **Un commentaire faux est pire que pas de
  commentaire.** La décision est maintenant dans une fonction à part,
  `positionAAfficher`, avec ses quatre tests ; l'affichage d'une question d'un
  axe bouclé est un cas nommé, celui de la correction.
- **L'écran d'échec de chargement promettait « la question NaN »** quand l'index
  venait d'une URL invalide. Il ne promet plus un numéro que lorsqu'il en a un.
- **La carte de partage portait la phrase de liaison entière**, environ 180
  signes, soit six lignes à ce corps — illisible une fois l'image réduite en
  vignette dans une discussion, ce que `FRONT.md` §8 demande explicitement. Elle
  ne porte plus que la première phrase.
- **Une espace ordinaire avant le point-virgule de `social-07`** laisse, sur 360
  px, le point-virgule partir seul à la ligne. Remplacée par une espace fine
  insécable. `contentVersion` passe à 4.

### Vérifié, et sans reproche

- **Les 30 questions sont correctement câblées** : pour chacune, la proposition
  qui pèse 1 est bien celle du pôle haut de sa dimension. Un pôle inversé aurait
  retourné un profil sans que rien ne le signale ; c'est le seul contrôle qui ne
  pouvait se faire qu'à l'œil, question par question.
- **Les quinze tensions sont toutes atteignables.** Vérifié en parcourant les 64
  combinaisons et en comptant qui déclenche quoi — aucune tension écrite n'est
  masquée par une règle placée plus haut, ce qui aurait été du texte écrit et
  jamais lu.
- Typographie des 77 textes : aucune apostrophe droite, aucune double espace,
  aucun deux-points, aucun texte de plus de 320 signes.
- Trois synthèses complètes rendues et lues de bout en bout. Facettes, liaison et
  conseil ne se contredisent pas.

### Reste ouvert, et c'est à toi de trancher

- **22 combinaisons sur 64 tombent sur le conseil de repli**, dont 8 sur la seule
  posture d'argent `guardian`. Le repli n'est pas mauvais, mais il est générique
  là où une tension nomme un mécanisme. Deux ou trois tensions de plus, ciblées
  sur `guardian` accompagné d'un axe social et d'une introspection sains,
  ramèneraient cette proportion sous le quart. C'est de l'écriture, pas du code.
- **Le champ `mechanism` d'`advice.json` n'est affiché nulle part.** Il documente
  la tension pour qui écrit le conseil. À garder comme tel, ou à faire remonter
  dans la page — la question mérite d'être posée une fois.
- **Une adresse inconnue (`#/nawak`) affiche l'accueil mais garde le fragment.**
  Sans conséquence, jamais rencontré en usage normal.

### Verdict

**Livrable, sous réserve de la relecture terrain.** Le code tient, les textes
sont complets et cohérents, et les quatre défauts trouvés sont corrigés avec
leurs tests. Ce qui manque n'est plus technique : la justesse béninoise des
questions et des conseils, et un passage sur un vrai téléphone — la synthèse et
l'écran de question n'ont toujours été vus par personne.

## 2026-09-15 (nuit) — Trois tensions pour la posture `guardian`

### Fait

- Trois tensions écrites, la bibliothèque passe de quinze à dix-huit.
  `garder-alors-que-le-lien-tient` (guardian et secure),
  `ceder-sur-tout-sauf-sur-largent` (guardian et clingy),
  `largent-et-les-gens-a-la-meme-distance` (guardian et torn).
- **La posture d'argent `guardian` ne tombe plus jamais sur le repli**, de huit
  combinaisons sur seize à zéro. Le repli global passe de 22 sur 64 à 14 sur 64,
  de 34 % à 22 %.
- 96 tests passants.

### Tranché

- **Ajoutées à la fin du fichier, pas au milieu.** L'ordre est la règle
  d'évaluation (`BACK.md` §2.2) ; les insérer plus haut aurait volé des
  combinaisons à des tensions déjà écrites, qui seraient devenues du texte que
  personne ne lit. Placées en queue, elles ne prennent que ce qui tombait au
  repli, et le décompte des quinze premières est inchangé.
- **Un test garde désormais l'ordre** : chaque tension doit être atteinte au
  moins une fois sur les 64 combinaisons. Vérifié en échec avec une tension trop
  générale placée en tête, qui masque trois des suivantes. C'est le défaut que
  la relecture cherchait et qu'aucun autre contrôle n'attrape.
- **Les trois mécanismes décrivent la même racine sous trois formes** — garder
  contre un danger qui n'est plus là. Avec un entourage sûr, la peur ne se
  vérifie jamais ; avec un entourage qu'on craint de perdre, on cède sur tout
  sauf sur l'argent, seul endroit où l'on sait dire non ; avec un lien qu'on fuit,
  l'argent et les gens sont tenus à la même distance, pour la même raison.
- **Le conseil de repli `guardian` reste écrit**, bien qu'il ne soit plus
  atteignable aujourd'hui. Il redeviendra le chemin nominal au premier ajout de
  posture ou de règle, et le principe du §4.3 est qu'aucun chemin ne peut aboutir
  sans conseil.

### Ouvert

- Il reste 14 combinaisons sur 64 au repli, réparties entre `steady` (6),
  `spender` (4) et `dodger` (4). C'est tenable — le repli de `steady` est le
  moins gênant, puisqu'il s'adresse à ceux qui vont déjà bien.

