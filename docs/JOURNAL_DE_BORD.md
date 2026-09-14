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
