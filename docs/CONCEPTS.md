# Miroir — Concepts

Document pédagogique. Il explique les notions que le projet mobilise, techniques
puis psychologiques, et surtout **ce qu'elles impliquent concrètement pour
Miroir**. Il ne remplace ni `FRONT.md` ni `BACK.md` : ceux-ci disent quoi faire,
celui-ci dit pourquoi ça marche comme ça.

---

# Partie I — Technique

## 1. PWA : ce que c'est vraiment

Une PWA n'est pas une technologie, c'est un **site web qui remplit trois
conditions** et que le navigateur accepte alors de traiter comme une application :

1. Servi en **HTTPS** (sinon rien de ce qui suit n'est disponible).
2. Un **manifest** qui déclare nom, icônes, couleur de thème et mode d'affichage.
3. Un **service worker** enregistré.

Il n'y a pas de magasin d'applications, pas de validation, pas de délai de
publication. C'est l'argument central pour Miroir : on publie en quelques
secondes, sans dépendre d'Apple ni de Google.

Contrepartie honnête : **iOS bride les PWA**. Pas d'invite d'installation
automatique (l'utilisateur doit passer par « Ajouter à l'écran d'accueil »),
stockage local qui peut être purgé après quelques semaines sans visite. C'est la
raison directe pour laquelle `FRONT.md` §9 exige que le bouton Installer
n'apparaisse **pas du tout** quand le navigateur ne le permet pas.

## 2. Service worker : un proxy que tu écris toi-même

Un service worker est un script qui tourne **à côté** de la page, sans DOM, et qui
intercepte les requêtes réseau de son site. C'est lui qui permet le fonctionnement
hors connexion : il répond depuis un cache au lieu du réseau.

Son cycle de vie est la source de presque tous les pièges :

- **Installation** : le nouveau service worker se télécharge et remplit son cache.
- **Attente** : il ne prend pas la main tant qu'un ancien contrôle encore un
  onglet ouvert.
- **Activation** : il prend la main. C'est **là** qu'on supprime les anciens
  caches.

Le piège classique, cité dans `BACK.md` §7 : un cache non versionné sert
indéfiniment l'ancienne version. Tu publies une correction, tu la vois en
navigation privée, et les utilisateurs déjà venus ne la voient jamais. La parade
est un nom de cache contenant la version (`miroir-v3`), et une purge de tout ce
qui ne porte pas la version courante à l'activation.

Deuxième piège : le service worker se met en cache lui-même si on n'y prend pas
garde, et l'application ne peut plus jamais se mettre à jour. Les navigateurs s'en
prémunissent aujourd'hui, mais la règle reste : **le fichier du service worker ne
se met jamais en cache.**

## 3. `localStorage` : ce qu'il est, ce qu'il n'est pas

Une table clé-valeur, **chaînes de caractères uniquement**, propre à une origine
(protocole + domaine + port), d'environ 5 Mo, **synchrone**.

Ce que ça implique :

- **Synchrone** signifie que chaque lecture et chaque écriture bloque le fil
  principal, donc l'affichage. Sauvegarder à chaque réponse est acceptable parce
  que la session pèse quelques kilooctets. Y écrire un objet volumineux à chaque
  frappe ne le serait pas.
- **Chaînes uniquement** : tout passe par `JSON.stringify` et `JSON.parse`. Un
  `JSON.parse` sur une donnée corrompue **lève une exception** — d'où la règle 2
  de `BACK.md` §3.
- **Propre à une origine** : changer de domaine, c'est perdre les résultats. Le
  choix de l'URL définitive est donc une décision à ne pas prendre à la légère
  (`PLAN_DE_DEVELOPPEMENT.md` §6).
- **L'accès peut lever à la simple lecture**, en navigation privée ou stockage
  désactivé. Ce n'est pas un cas théorique : c'est fréquent sur un téléphone
  partagé.

Alternatives écartées : les **cookies** (envoyés à chaque requête, 4 Ko, inutiles
sans serveur) et **IndexedDB** (asynchrone, sans limite pratique, mais une API
verbeuse pour quelques kilooctets de JSON). `localStorage` est le bon outil ici,
à condition de connaître ses trois failles.

## 4. Versionnement de schéma : pourquoi c'est non négociable

Les données stockées survivent au code qui les a écrites. Un utilisateur qui
revient au bout d'un mois exécute **le code d'aujourd'hui sur les données d'il y a
un mois**.

Sans numéro de version, le code de lecture ne peut pas savoir ce qu'il lit. Il
trouve un champ absent, suppose une valeur par défaut, et produit un résultat
plausible et faux — le pire type de bug, parce que rien ne le signale.

Avec un numéro de version, trois cas clairs : version connue, on lit ; version
plus ancienne, on applique une migration nommée ; version inconnue ou plus
récente, on écarte l'enregistrement. On perd un résultat, on ne fabrique pas un
mensonge.

C'est le même raisonnement que `contentVersion` sur le résultat archivé : comparer
deux passages du test à un mois d'écart n'a de sens que si les deux passages ont
mesuré la même chose.

## 5. Canvas : dessiner une image côté client

Le Canvas est une surface de pixels sur laquelle on dessine en JavaScript, puis
qu'on exporte en image. Aucun serveur, aucun coût.

Trois choses à savoir avant d'écrire la carte de partage :

- **Les polices.** Le Canvas dessine avec la police si elle est chargée, et
  silencieusement avec une police de repli sinon — texte au mauvais gabarit, qui
  déborde ou flotte, sans aucune erreur. D'où `document.fonts.ready` avant de
  dessiner (`FRONT.md` §8).
- **La densité de pixels.** Un Canvas de 1080 de large sur un téléphone à trois
  pixels physiques par pixel logique rend une image floue si on ne multiplie pas
  les dimensions internes par `devicePixelRatio`. Pour une carte exportée en
  1080x1920 fixes, on dessine directement à cette taille et on laisse le CSS la
  réduire à l'écran.
- **L'export est asynchrone** (`toBlob`), et une image de 1080x1920 prend un temps
  perceptible sur un téléphone d'entrée de gamme. Le bouton de partage doit donc
  avoir un état d'attente, sinon l'utilisateur appuie trois fois.

## 6. Partage natif

`navigator.share` ouvre la feuille de partage du système. Sa version qui accepte
des **fichiers** (donc une image) n'est pas disponible partout, et sa disponibilité
se teste avec `navigator.canShare({ files })` — pas avec la seule présence de
`navigator.share`.

Deux contraintes qui surprennent : l'appel doit partir d'un **geste utilisateur**
direct, et il échoue si on l'appelle après un `await` trop long. D'où la
recommandation de générer l'image **avant** d'afficher le bouton, pas au moment du
clic.

Le repli téléchargement n'est donc pas un cas rare mais un chemin normal, à tester
autant que l'autre.

## 7. Normaliser un score

Si la dimension A est portée par 6 questions et la dimension B par 3, additionner
les poids bruts rend A mécaniquement deux fois plus forte. Le profil ne mesure
alors plus la personne, mais **la répartition des questions**.

La parade est de ramener chaque dimension à son maximum atteignable :
`score = points obtenus / points maximaux possibles`. C'est une ligne de code, et
c'est la différence entre un diagnostic et un artefact de construction du
questionnaire.

## 8. Routage par fragment

Le fragment d'URL (ce qui suit `#`) n'est jamais envoyé au serveur. Un site
statique peut donc gérer `#/axe/money/3` sans aucune règle de réécriture
d'hébergement, et le bouton retour du téléphone fonctionne naturellement.

C'est aussi ce qui rend l'option « compare-toi » réalisable sans serveur : un
profil encodé dans le fragment ne transite par aucun journal de serveur. Il reste
visible dans l'historique du navigateur et dans le lien lui-même — ce n'est pas
un secret, c'est seulement un peu moins exposé.

---

# Partie II — Psychologie

Avertissement de cadrage, valable pour toute cette partie : les cadres décrits
ci-dessous sont des **grilles de lecture reconnues**, pas des vérités mesurables
au millimètre. Miroir s'en inspire pour formuler des constats utiles ; il ne pose
aucun diagnostic.

## 9. Les schémas de rapport à l'argent

Le cadre le plus proche de l'axe 1 est celui des **croyances monétaires**
(*money scripts*, travaux de Brad Klontz et collègues, années 2010) : des
convictions sur l'argent, souvent héritées de l'enfance, largement inconscientes,
qui prédisent mieux les comportements financiers que le niveau de revenu. Quatre
grandes familles y sont décrites :

- **L'évitement** — l'argent est sale ou source d'angoisse ; on ne regarde pas ses
  comptes.
- **L'adoration** — plus d'argent réglera les problèmes ; dépense et poursuite
  sans fin.
- **Le statut** — la valeur d'une personne est ce qu'elle possède ; dépense
  tournée vers le regard des autres.
- **La vigilance** — discrétion, épargne, méfiance. Protectrice, mais anxieuse
  quand elle est extrême.

Le rapprochement avec les schémas listés dans `PROJET.md` §3 est direct : évitement
correspond à l'évitement, dépense émotionnelle et dépense de statut relèvent de
l'adoration et du statut, épargne anxieuse est une vigilance poussée trop loin.

**Ce que ça change pour l'écriture** : ce ne sont pas des degrés sur un axe
radin-dépensier, ce sont des **motifs différents**. Deux personnes peuvent dépenser
la même somme pour des raisons opposées, et c'est le motif qui rend le conseil
actionnable. Une question qui demande « combien tu dépenses » ne mesure rien ;
une question qui oppose deux raisons de dépenser mesure quelque chose.

Un point de vigilance culturelle important ici : la **dépense de cérémonie** dans
un contexte béninois n'est pas nécessairement une dépense de statut au sens
nord-américain. Elle peut relever d'une obligation sociale réelle, dont le refus a
un coût social réel. Un questionnaire qui la code automatiquement comme
irrationnelle se trompe de sujet, et le lecteur le sentira immédiatement.

## 10. L'attachement

L'axe 2 s'appuie sur la **théorie de l'attachement**, née des travaux de John
Bowlby puis des observations de Mary Ainsworth sur les jeunes enfants, et étendue
aux relations adultes à partir de la fin des années 1980 (Hazan et Shaver, puis le
modèle à quatre catégories de Bartholomew et Horowitz).

L'idée centrale : chacun construit un **modèle interne** de ce qu'on peut attendre
des autres, et ce modèle oriente ensuite les relations proches. Quatre postures
adultes sont décrites :

- **Sécure** — à l'aise avec la proximité comme avec l'autonomie.
- **Anxieuse** — besoin fort de réassurance, peur de l'abandon, hypervigilance aux
  signes de retrait.
- **Évitante** — valorisation de l'indépendance, mise à distance de l'intimité,
  minimisation des besoins affectifs.
- **Craintive** — désir de proximité et peur de la proximité en même temps ; c'est
  la posture la plus inconfortable et la plus difficile à formuler sans blesser.

Deux précisions qui comptent pour la rédaction. D'abord, ces postures sont des
**tendances, pas des types** : la plupart des gens se situent entre plusieurs, et
varient selon la relation. Ensuite, elles ne sont **pas figées** — c'est ce qui
autorise Miroir à proposer une action plutôt qu'un constat.

Ce cadre éclaire aussi la gestion du conflit. Le point relevé dans
`JOURNAL_DE_BORD.md` — « fuite » et « évitement » se recouvrent — se tranche ici :
une posture anxieuse produit souvent un affrontement qui cherche du lien, une
posture évitante produit un retrait qui cherche de la distance. Ce sont deux
mécanismes distincts, et c'est cette distinction-là qui mérite d'être mesurée,
pas deux mots pour la même chose.

## 11. Le dialogue intérieur

L'axe 3 touche à ce que la recherche appelle l'**autocritique** et son inverse, la
**bienveillance envers soi** (travaux de Kristin Neff, années 2000). Le constat
robuste : la sévérité envers soi ne produit pas la performance qu'on lui prête ;
elle produit surtout l'évitement de ce qui pourrait échouer.

C'est précisément le mécanisme qui relie les trois axes de Miroir, et qui justifie
la phrase de liaison de `PROJET.md` §6 : un dialogue intérieur critique alimente
la dépense de compensation (axe 1) et rend le conflit plus menaçant (axe 2). Sans
l'axe 3, Miroir décrirait trois comportements ; avec lui, il décrit un mécanisme.

S'y rattachent deux autres notions utiles :

- Le **rapport à l'échec** : voir une difficulté comme une information ou comme un
  verdict sur soi. Les travaux de Carol Dweck sur les états d'esprit sont ici la
  référence populaire, avec une réserve honnête — l'ampleur des effets annoncés
  est discutée dans la littérature récente. À utiliser comme grille de lecture,
  pas comme promesse de transformation.
- La **granularité émotionnelle** : la capacité à nommer finement ce qu'on
  ressent. Elle se travaille, et elle conditionne la plupart des conseils de
  régulation — on ne régule pas ce qu'on ne sait pas nommer.

## 12. Choix forcé : ce que ça coûte

`PROJET.md` §5 retient le choix forcé entre deux affirmations plutôt qu'une échelle
de notation. C'est le bon choix pour le mobile et contre la complaisance. Il faut
en connaître le prix.

Un questionnaire en choix forcé produit des scores dits **ipsatifs** : ils disent
comment les dimensions se classent **à l'intérieur d'une personne**, pas où cette
personne se situe par rapport aux autres. Choisir A plutôt que B ne dit pas que A
est fort, seulement que A l'emporte sur B chez elle.

Trois conséquences très concrètes :

1. **Les textes doivent être écrits en relatif.** « Chez toi, l'évitement prend le
   pas sur le contrôle » est juste. « Tu es quelqu'un de très évitant » ne l'est
   pas, et « tu es plus évitant que la moyenne » encore moins.
2. **Aucun classement, aucun pourcentage de population.** Les données ne le
   permettent pas. Afficher « tu fais partie des 20 % les plus prudents » serait
   une invention.
3. **« Compare-toi » demande de la prudence.** Comparer deux profils ipsatifs est
   discutable sur le plan méthodologique. Formulé comme « voici en quoi vos
   fonctionnements diffèrent », c'est honnête ; formulé comme « vous êtes
   compatibles à 78 % », c'est du divertissement déguisé en mesure.

## 13. Fidélité : ce que 12 questions peuvent dire

Douze questions réparties sur trois dimensions font quatre questions par
dimension. En psychométrie, c'est peu : la **fidélité** d'une mesure — sa
stabilité si la personne repasse le test — croît avec le nombre d'items.

Ce n'est pas une raison d'allonger le test : `PROJET.md` §5 a raison, au-delà de
15 questions l'abandon sur mobile emporte tout. C'est une raison de **calibrer le
ton du résultat**. Un résultat honnête sur quatre items se formule comme une piste
de réflexion, pas comme un verdict.

Cela a aussi une conséquence directe sur l'option de suivi à un mois : une partie
de l'écart observé entre deux passages sera du bruit de mesure, pas une évolution
réelle. Annoncer « tu as progressé de 12 points » serait faux. Montrer les deux
profils et laisser la personne les regarder est juste.

## 14. L'effet Barnum, et pourquoi Miroir se définit contre lui

En 1948, le psychologue Bertram Forer distribue à ses étudiants ce qu'il présente
comme un profil personnalisé. Tous reçoivent le **même texte**, compilé à partir
d'un horoscope. Note moyenne d'exactitude attribuée par les étudiants : environ
4,3 sur 5.

C'est le moteur de tous les tests de personnalité de divertissement : un texte
assez vague pour que chacun s'y reconnaisse, assez flatteur pour qu'on ait envie
de le partager.

**Miroir se définit contre ce mécanisme**, et le principe non négociable de
`PROJET.md` §2 est exactement la parade : une action concrète et spécifique ne
peut pas être vague. « Apprends à mieux gérer ton stress » passerait le test de
Forer. « Avant ta prochaine dépense de cérémonie, attends 24 h et pose-toi cette
question précise » ne le passe pas — elle ne peut pas s'appliquer à tout le monde.

Test pratique à appliquer à chaque texte écrit pour le produit : **si la phrase
pourrait être envoyée à n'importe quel utilisateur sans que personne ne s'étonne,
elle est à réécrire.**

## 15. Précautions éthiques

Elles ne sont pas décoratives : le produit interroge des gens sur leur honte
financière, leurs peurs relationnelles et leur estime d'eux-mêmes.

- **Ne pas pathologiser.** Aucun vocabulaire clinique dans les résultats : ni
  « trouble », ni « dysfonctionnement », ni « anxieux » employé comme étiquette de
  personne. On décrit des tendances, pas des diagnostics.
- **Aucune promesse thérapeutique.** Miroir n'est pas un accompagnement et ne doit
  pas se présenter comme tel.
- **Prévoir la personne qui ne va pas bien.** Un test d'introspection touchera des
  gens en détresse réelle. Le résultat le plus sombre que le produit peut rendre
  doit rester utilisable par quelqu'un de fragile, et ne jamais enfoncer.
- **Les données restent sur l'appareil**, et c'est un argument à assumer
  ouvertement dans l'interface. C'est ce qui permet de poser des questions
  intimes.
- **Les cadres cités sont majoritairement issus de recherches occidentales.** Leur
  validité dans un contexte béninois n'est pas établie par transposition. C'est à
  la fois la principale limite du produit et sa principale occasion : les
  situations concrètes de `PROJET.md` §3 sont ce qui rapproche la mesure du réel,
  là où une traduction littérale s'en éloignerait.

---

## Pour aller plus loin

- Service workers et cycle de vie : documentation MDN sur `ServiceWorker` et
  `Cache`.
- Web Share avec fichiers : MDN, `navigator.canShare`.
- Théorie de l'attachement chez l'adulte : modèle à quatre catégories de
  Bartholomew et Horowitz (1991).
- Croyances monétaires : travaux de Klontz sur les *money scripts*.
- Bienveillance envers soi : travaux de Neff.
- Effet Barnum : Forer (1948), *The fallacy of personal validation*.
