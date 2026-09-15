# Miroir — Front

Ce document décrit l'interface, le parcours, et tout ce qui tourne dans le
navigateur. Il découle de `PROJET.md` et en applique le principe non négociable :
le parcours n'existe que pour amener l'utilisateur au conseil concret.

---

## 1. Cadre technique

Décisions arrêtées :

| Point | Choix | Raison |
|---|---|---|
| Build | **Vite** | Démarrage immédiat, build statique, aucune configuration à écrire |
| Langage | **TypeScript, sans framework** | Le produit est un enchaînement d'écrans avec un état local minimal. Pas d'état partagé complexe à justifier une couche de plus |
| Rendu | DOM manipulé à la main, un module par écran | Voir §5 |
| Persistance | **`localStorage` seul** | Aucun compte, aucun serveur, aucune donnée personnelle qui sort de l'appareil |
| Hébergement | **Vercel**, fichiers statiques depuis le dépôt GitHub | Coût nul, HTTPS et publication à chaque push, et cohérent avec « le serveur ne fait rien » |

**Conséquence assumée du `localStorage` seul** : le résultat est perdu si
l'utilisateur change de téléphone, vide son navigateur, ou passe en navigation
privée. Ce n'est pas un défaut à cacher : l'interface le dit explicitement sur la
page de résultat, au moment où l'utilisateur a quelque chose à perdre.

## 2. Principes d'interface

1. **Une seule chose à l'écran.** Une question, deux réponses, rien d'autre. Ni
   barre de navigation, ni menu, ni contenu annexe pendant le test.
2. **Aucun temps mort.** Le clic sur une réponse enchaîne directement sur la
   question suivante, sans bouton « Valider ». C'est ce qui rend 15 questions
   supportables sur mobile.
3. **La progression est visible en permanence.** L'abandon vient d'abord de
   l'incertitude sur ce qui reste à faire.
4. **Mobile d'abord, réellement.** La cible passe par un téléphone sur un réseau
   lent. Tout se juge sur un écran de 360 px de large et une connexion 3G.
5. **Le conseil n'est jamais tronqué ni masqué.** Pas de « débloque la suite en
   partageant ». Le partage se mérite par la valeur, pas par la rétention.

## 3. Parcours et écrans

```
Accueil
  └─ Choix du parcours
       ├─ Les trois axes d'affilée  ──┐
       └─ Un seul axe                 │
                                      v
                        Écran de question (x10-15 par axe)
                                      │
                        Transition entre axes (si parcours complet)
                                      v
                                  Synthèse
                                      ├─ Carte de partage
                                      ├─ Bouton Installer
                                      └─ Suivi à un mois
```

### 3.1 Accueil

Porte la promesse, pas le produit : ce que l'utilisateur en retire, et le temps
que ça lui prend (« 10 minutes, trois regards sur toi, une action concrète à la
fin »). Un bouton principal. **Pas de bouton Installer ici** — décision de
`PROJET.md` §8.

Si un résultat existe déjà en mémoire, l'accueil propose d'abord de le rouvrir,
et seulement ensuite d'en refaire un.

### 3.2 Choix du parcours

**Reporté avec le lot L6** (parcours à un seul axe, hors sprint) : le mode
complet étant le seul livré, un écran de choix à une seule entrée serait un écran
de trop entre la promesse et la première question. L'accueil mène directement au
premier axe. Ce qui suit décrit l'écran le jour où le mode « axe seul » existe.

Deux entrées : les trois axes d'affilée, ou un axe seul. Le mode « axe seul »
existe pour l'utilisateur que le format complet intimide ; sa page de résultat
est une version réduite de la synthèse (§3.6) et se termine quand même par un
conseil concret, propre à cet axe.

### 3.3 Écran de question

- L'énoncé n'est pas une question mais **deux affirmations en choix forcé**,
  présentées comme deux blocs cliquables de même poids visuel. Aucun des deux
  n'est la « bonne » réponse, et rien dans la mise en forme ne doit le suggérer.
- Situations concrètes de la vie béninoise (`PROJET.md` §3).
- **Retour arrière possible** sur la question précédente. Sans lui, une erreur de
  clic fausse le résultat, et l'utilisateur qui s'en aperçoit abandonne.
- Pas de bouton « passer » : une question sans réponse casse le scoring.
- Indicateur de progression sur l'axe en cours, et sur les trois si le parcours
  est complet.

### 3.4 Transition entre axes

Un écran court entre deux axes : ce qui vient d'être mesuré, ce qui vient
ensuite. Il sert de respiration et coupe l'effet « questionnaire interminable ».
C'est aussi le point de sauvegarde naturel (§6).

### 3.5 Calcul

Instantané, en local. Pas d'écran de chargement artificiel simulant une analyse :
c'est un procédé de test de personnalité de divertissement, et le produit se
définit contre ça.

### 3.6 Synthèse

Applique exactement la structure de `PROJET.md` §6, dans cet ordre :

1. Titre du profil global
2. Les trois facettes, un paragraphe chacune
3. La phrase de liaison entre les axes
4. **Le conseil concret** — visuellement dominant, c'est le bloc le plus mis en
   avant de la page, pas une note de bas de page
5. Le suivi à un mois

Puis, après le conseil et pas avant : la carte de partage, le bouton Installer,
et l'avertissement sur la fragilité du stockage local.

## 4. Arborescence

```
public/
  manifest.webmanifest
  logo-miroir.jpg
  icons/              icone-192.png, icone-512.png
  (sw.js est écrit au build par vite.config.ts, jamais à la main)
index.html
src/
  main.ts              point d'entrée, routage
  router.ts            navigation entre écrans
  screens/
    home.ts
    pick-axis.ts
    question.ts
    axis-break.ts
    result.ts
  core/
    types.ts           contenu, session, résultat
    axes.ts            la grille : dimensions et postures des trois axes
    state.ts           état de la session en cours
    storage.ts         lecture/écriture localStorage, versionnement
    scoring.ts         réponses -> dimensions -> posture
    content.ts         chargement d'un axe, version du questionnaire
    content-check.ts   contrôle de cohérence, joué au build et par les tests
    profile.ts         combinaison des trois axes -> titre + conseil
    __tests__/         tests de scoring, de contenu et de stockage
  pwa/
    installation.ts    capture de l'invite d'installation
  share/
    card.ts            rendu Canvas de la carte
    partager.ts        partage natif et repli téléchargement
  content/
    questions.money.json
    questions.social.json
    questions.self.json
    profiles.json      titres, facettes, liaisons
    advice.json        bibliothèque de conseils
  ui/
    components.ts      blocs d'interface réutilisés
    styles.css
```

Le contenu rédactionnel est en **JSON séparé du code**, sans exception. Le gros
du travail du projet est de l'écriture (`PROJET.md` §6) : elle doit pouvoir être
relue, corrigée et étendue sans toucher une ligne de TypeScript.

## 5. Rendu et navigation

Pas de framework, donc une règle simple à tenir : **un écran est une fonction qui
reçoit l'état et rend du DOM dans un conteneur unique**, plus une fonction de
nettoyage qui retire ses écouteurs. Le routeur ne fait que remplacer l'écran
courant.

Navigation par fragment d'URL (`#/axe/money/3`), pas par History API : cela
fonctionne sur un hébergement statique sans règle de réécriture, et le bouton
retour du téléphone se comporte correctement — ce qui n'est pas un détail sur
Android, où c'est le geste réflexe.

## 6. État et stockage

Deux choses distinctes, à ne pas confondre :

- **La session en cours** (réponses données, axe courant, index de question) —
  sauvegardée à chaque réponse, pour qu'un onglet fermé ou un téléphone qui
  s'éteint ne perde pas 8 minutes de test.
- **Le résultat archivé** (profil calculé, date) — conservé en liste, pour que la
  reprise du test à un mois puisse montrer une évolution plutôt que d'écraser
  l'ancien.

Chaque enregistrement porte un **numéro de version de schéma**. Sans lui, une
évolution du questionnaire rend illisibles les résultats déjà stockés sur les
appareils, et le code de lecture ne peut pas savoir ce qu'il lit. À la lecture :
version connue, on charge ; version inconnue ou supérieure, on ignore
l'enregistrement proprement au lieu de planter le démarrage.

Toute lecture et toute écriture passent par `storage.ts`, dans un `try/catch` :
en navigation privée ou avec le stockage désactivé, l'accès lève une exception.
Le test doit continuer à fonctionner sans persistance — dégradé, jamais cassé.

## 7. Scoring

`scoring.ts` ne connaît que des nombres : il transforme une liste de réponses en
2 à 3 dimensions par axe. Il ne connaît aucun texte.

`profile.ts` prend les dimensions des trois axes et en déduit le titre du profil,
les trois facettes, la phrase de liaison et le conseil, en piochant dans les
fichiers de contenu.

Cette séparation compte : **tout le contenu rédactionnel doit pouvoir être
retouché sans risque de casser un calcul**, et le calcul doit pouvoir être testé
sans lire une seule phrase.

Point de vigilance à traiter à la conception du contenu : la combinaison des
trois axes peut produire un grand nombre de cas. Il faudra soit une règle de
repli explicite pour les combinaisons non rédigées, soit un découpage qui borne
le nombre de combinaisons possibles. Une combinaison sans texte ne doit jamais
aboutir à une page de résultat vide — le sujet est ouvert et se tranche dans le
document de contenu.

## 8. Carte de partage

Rendue en **Canvas HTML5**, côté client, exportée en image.

- Contient le **titre du profil et une phrase-clé**. Jamais le conseil
  (`PROJET.md` §7).
- Format story (1080 x 1920), lisible en vignette : le titre doit rester
  déchiffrable une fois l'image réduite dans une liste de discussion WhatsApp.
- Partage via `navigator.share` avec l'image en pièce jointe quand le navigateur
  le permet ; repli sur un téléchargement de l'image sinon. Le repli n'est pas un
  cas rare, il doit être testé autant que le chemin nominal.
- Polices : celles chargées par la page, et rien d'autre. Un Canvas qui dessine
  avec une police pas encore chargée rend un texte au mauvais gabarit, sans
  erreur visible — attendre `document.fonts.ready` avant de dessiner.

## 9. PWA

- `manifest.webmanifest` complet : nom, nom court, icônes (192 et 512, dont une
  maskable), couleur de thème, `display: standalone`, `start_url`.
- Service worker minimal : mise en cache de la coquille applicative et des
  fichiers de contenu, pour que le test soit utilisable hors connexion une fois
  chargé. Aucune synchronisation, aucune notification.
- **Bouton Installer sur la page de résultat uniquement.** L'événement
  `beforeinstallprompt` est capté au chargement, conservé, et déclenché seulement
  si l'utilisateur appuie sur ce bouton. Le bouton n'apparaît pas du tout quand
  l'événement n'a pas été reçu (iOS, application déjà installée) — un bouton
  Installer qui ne fait rien est pire que pas de bouton.

## 10. Budget performance

**Révisé le 2026-09-15 au soir, par décision d'Ednord.** Le produit doit être
attrayant avant d'être frugal : les animations et la charte priment désormais sur
la limite ci-dessous, qui cesse d'être l'arbitre. Le garde-fou du build reste,
relevé à 250 Ko — non plus pour tenir la 3G, mais pour qu'un poids qui triple ne
passe pas inaperçu. La mesure s'affiche à chaque build, pour que le coût reste
sous les yeux. Ce qui est perdu, et qu'il faut savoir : un utilisateur d'entrée de
gamme sur réseau lent attendra plus longtemps, et c'est exactement la cible du
§3 de `PROJET.md`.

La cible est un téléphone d'entrée de gamme sur réseau lent. Objectifs d'origine :

- Moins de 100 Ko de JavaScript compressé pour le premier écran.
- Aucune police ni bibliothèque chargée depuis un domaine tiers : tout est servi
  avec la page.
- Les fichiers de contenu d'un axe ne se chargent qu'au démarrage de cet axe.
- Premier affichage utile en moins de 3 secondes en 3G simulée. C'est une mesure
  à faire, pas une intention à déclarer.

## 11. Points ouverts

- **« Compare-toi » est incompatible avec le `localStorage` seul.** Comparer deux
  profils suppose que celui de l'expéditeur voyage jusqu'à l'appareil du
  destinataire. Sans serveur, la seule voie est d'encoder un résumé compact du
  profil dans le fragment du lien partagé. C'est faisable et gratuit, mais cela
  rend le profil lisible par quiconque détient le lien. La fonctionnalité est
  notée optionnelle dans `PROJET.md` : soit on accepte ce compromis, soit on la
  sort du sprint. À trancher.
- **Ton visuel** : charte, typographie, couleurs — non tranché (`PROJET.md` §10).
- **Nombre de combinaisons de profils** et règle de repli (§7).
- **Affichage de l'évolution** au second passage : simple rappel du profil
  précédent, ou véritable comparaison dimension par dimension.
