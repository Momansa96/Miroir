# Miroir — Ton profil, en trois regards

Document de présentation du projet. Il fixe ce qu'est Miroir, pour qui, et selon
quels principes. Il ne décrit ni l'architecture ni le plan de développement :
ceux-ci vivent dans leurs propres documents (voir la dernière section).

---

## 1. En une phrase

Miroir est un test de personnalité en trois axes — rapport à l'argent, rapport
aux autres, rapport à soi — qui ne rend pas une étiquette à afficher mais un
diagnostic à utiliser.

## 2. Le principe non négociable

> La plupart des tests de personnalité te donnent une étiquette à afficher.
> Miroir te donne un diagnostic à utiliser.

**Chaque résultat se termine par quelque chose de concret à faire.** Pas une
description à lire, pas une case à partager : une action précise, applicable
immédiatement.

Ce principe tranche toutes les décisions de conception qui suivront. Une
fonctionnalité qui améliore le partage mais dilue le conseil final est écartée.
Le partage reste un moteur de croissance, mais il est une **conséquence** de la
valeur perçue, jamais l'objectif.

## 3. Pour qui

Grand public béninois et francophone, sans niche. Homme ou femme, tout âge
adulte. Le seul prérequis est d'avoir un rapport à l'argent, des relations
sociales et une vie intérieure.

Conséquence directe sur la rédaction : les questions s'appuient sur des
**situations concrètes de la vie béninoise** — une dépense de cérémonie, un prêt
à un proche, une dispute familiale — et non sur des formulations abstraites de
psychologie occidentale traduite. C'est le principal facteur de différenciation
du produit, et il relève de la connaissance du terrain, pas d'un framework.

## 4. Les trois axes

Chaque axe est un mini-diagnostic autonome de 10 à 15 questions. Les trois se
combinent en une seule synthèse finale. L'utilisateur peut enchaîner les trois
(environ 10 à 12 minutes) ou n'en faire qu'un seul si le format complet
l'intimide.

### Axe 1 — Rapport à l'argent

Mesure le schéma comportemental réel face à l'argent, pas l'opposition binaire
« radin / dépensier ». Schémas visés : évitement (ne pas regarder ses comptes),
dépense émotionnelle (acheter pour compenser un état), épargne anxieuse
(thésauriser par peur plutôt que par stratégie), prise de risque mal calculée
(investir ou prêter sans évaluer), ou rapport sain et structuré.

Force de l'axe : universel, jamais discuté ouvertement, forte charge émotionnelle
(honte, culpabilité, fierté).

Ces schémas sont désormais mesurés par deux dimensions croisées, `anxiety` et
`impulse`, qui les rendent toutes les quatre — la grille est à `BACK.md` §4.0.

### Axe 2 — Rapport aux autres

Mesure le comportement dans les relations proches : schéma d'attachement (besoin
de contrôle, peur de l'abandon, évitement de l'intimité, sécurité), gestion du
conflit (fuite, affrontement, évitement, dialogue), posture sociale (leader,
médiateur, retrait).

Force de l'axe : il s'appuie sur un cadre reconnu (théories de l'attachement),
donc crédible et non gadget.

Des trois grilles citées ci-dessus, seule l'attachement est **mesurée** : ses
deux dimensions, `anxiety` et `avoidance`, rendent les quatre styles. La gestion
du conflit est le matériau des questions et la posture sociale colore les
facettes — ni l'une ni l'autre ne pèse dans le score (`BACK.md` §4.0).

### Axe 3 — Introspection personnelle

Mesure le rapport à soi : estime de soi, dialogue intérieur (bienveillant ou
critique), rapport à l'échec, capacité à se fixer des objectifs et à les tenir,
conscience de ses propres émotions.

Deux dimensions le mesurent : `selfCriticism` et `agency` (`BACK.md` §4.0). La
conscience des émotions reste un thème d'écriture, pas une dimension : en choix
forcé, elle ne se mesure pas.

Force de l'axe : c'est le liant. Il explique souvent **pourquoi** les deux
premiers axes fonctionnent comme ils fonctionnent — une dépense émotionnelle
vient souvent d'un dialogue intérieur critique. C'est ce qui transforme trois
résultats séparés en un profil cohérent.

## 5. Mécanique du test

- **Choix forcé entre deux affirmations courtes** (« Je préfère X » / « Je
  préfère Y ») plutôt qu'une échelle de notation : plus rapide, plus engageant
  sur mobile, moins de biais de complaisance.
- **10 à 15 questions par axe, jamais plus.** Au-delà, l'abandon sur mobile
  devient massif.
- Chaque axe produit un score sur **2 à 3 dimensions internes, pas plus**.
  Au-delà, le résultat devient illisible et perd sa valeur de diagnostic.

## 6. La page de synthèse

Pièce centrale du produit : c'est elle qui porte toute la valeur ajoutée.

1. **En-tête** — titre du profil global (par exemple « Le Bâtisseur prudent »),
   généré à partir de la **combinaison** des trois axes, jamais d'un axe isolé.
2. **Les trois facettes** — un court paragraphe par axe, formulé comme un constat
   concret et personnel : « Tu as tendance à... ce qui explique que... ».
3. **Le lien entre les trois** — une phrase de synthèse qui relie les axes entre
   eux. C'est ce qui distingue Miroir d'un assemblage de trois quiz séparés.
4. **Le conseil concret** — la partie la plus importante. Pas un conseil
   générique (« apprends à mieux gérer ton stress ») mais une action précise et
   immédiatement applicable, propre à la combinaison de résultats de
   l'utilisateur.
5. **Option de suivi** — refaire le test dans un mois pour voir l'évolution.
   Transforme un outil one-shot en outil de suivi, et donne une raison de
   revenir.

Le point 4 est le principal poste de travail du projet, et c'est un travail
**d'écriture** — une bibliothèque de conseils croisant les combinaisons de
résultats — pas un travail technique.

## 7. Boucle de partage

- **Carte de résultat générée côté client**, en Canvas HTML5, au format story
  WhatsApp / Instagram. Aucun coût serveur.
- Le partage porte sur **le titre du profil global et une phrase-clé**, jamais
  sur le conseil personnel. Le conseil reste privé : c'est ce qui ancre le
  sentiment que l'outil est pour soi et pas pour l'affichage.
- **« Compare-toi »** (optionnel) : un lien permet à un proche de passer le test
  et de voir en quoi les deux profils se complètent ou s'opposent, sur l'axe
  social en particulier.

## 8. Accès et installation

Miroir est une PWA, avec un comportement de navigateur standard assumé :

- Manifest correctement configuré, pour que l'installation soit proposée
  nativement par le navigateur quand c'est pertinent.
- **Aucune invitation forcée à l'ajout sur l'écran d'accueil au premier
  chargement** — écarté délibérément.
- Un bouton « Installer » discret, présent **sur la page de résultat seulement**,
  pour les navigateurs qui le permettent (Chrome Android notamment). La logique
  est de proposer l'installation une fois la valeur perçue, pas avant.

## 9. Contexte et cadre de travail

Projet personnel, sprint MVP sur une semaine. **Hors périmètre Sprintalys** : ni
ticket GitLab, ni procédure d'infrastructure, ni circuit de merge request. Les
décisions se prennent dans la conversation et se consignent dans les documents de
`docs/`.

## 10. Points encore ouverts

- **Nom définitif.** « Miroir » est retenu pour la suite du document. Il porte
  l'idée que le produit ne juge pas mais renvoie une image, se prononce de la
  même façon partout en francophonie, et laisse la place à des déclinaisons
  futures (« Miroir Argent », « Miroir Couple ») sans renommage. Alternatives
  encore sur la table : *Reflets* (insiste sur les facettes), *Essence* (plus
  introspectif), *Trio* (plus direct, moins élégant).
- **Architecture technique** : stockage des résultats, découpage du sprint.
- **Ton et style** : noms des profils, charte graphique, ton des conseils.
- **Bibliothèque de contenus** : nombre de combinaisons de profils, rédaction des
  conseils personnalisés.

## 11. Les autres documents

À produire dans les prochaines étapes :

| Document | Contenu |
|---|---|
| `docs/FRONT.md` | Interface, parcours d'écrans, PWA, génération de la carte |
| `docs/BACK.md` | Données, stockage, scoring, ce qui tourne côté serveur (si serveur il y a) |
| `docs/PLAN_DE_DEVELOPPEMENT.md` | Découpage du sprint et ordre des travaux |
| `docs/JOURNAL_DE_BORD.md` | Ce qui a été fait, ce qui a été tranché, et pourquoi |
| `docs/CONCEPTS.md` | Pédagogie sur les notions touchées, techniques comme psychologiques |
