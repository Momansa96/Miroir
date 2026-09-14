# Miroir — Plan de développement

Découpage du sprint MVP. Il applique `PROJET.md`, `FRONT.md` et `BACK.md` et ne
réouvre aucune de leurs décisions.

**Échéance : vendredi 18 septembre 2026 à 13h.** Le plan était initialement en
sept jours de travail non datés ; il est replanifié sur les jours réellement
disponibles — le lundi 14 au soir, puis mardi, mercredi, jeudi, et le vendredi
matin. Quatre journées, pas sept.

Ce que la compression **ne touche pas** : la page de synthèse reste complète —
titre global, trois facettes, phrase de liaison, conseil concret, repli inclus —
et les trois axes sont livrés. C'est la décision du 2026-09-14, et elle prime sur
les parades du §7.

---

## 1. Ce qu'on livre à la fin

Une PWA publique où un utilisateur passe les trois axes sur son téléphone, obtient
une synthèse complète terminée par un conseil concret, et peut partager une carte
d'image. La relecture d'un résultat passé est hors sprint (§2) ; le résultat est
tout de même archivé, pour que la fonction s'ajoute après vendredi sans que les
premiers utilisateurs aient perdu leur passage.

**Fini veut dire :** publié sur une URL accessible, testé sur un vrai téléphone
Android en 3G, avec les trois axes entièrement rédigés. Pas « ça tourne en
local ».

## 2. Hors sprint, explicitement

Ces points sont écartés pour tenir la semaine, pas oubliés :

- **« Compare-toi »** — tranché hors sprint, sans réexamen : l'échéance ne laisse
  pas la place.
- **Mesure d'audience** — tranché hors sprint : rien ne sort de l'appareil.
- **Le lot L6 en entier** — historique des résultats, rappel du profil précédent,
  parcours à un seul axe. C'est la coupe qui finance les quatre jours. Elle est
  sans effet sur le résultat rendu au premier passage, qui est le seul que verra
  un utilisateur avant vendredi. Les résultats restent **archivés** dès L1
  (`BACK.md` §2.4) : seule leur relecture dans l'interface est reportée, la donnée
  n'est pas perdue.
- **10 questions par axe**, le minimum de `PROJET.md` §5, au lieu de 12. Trente
  choix forcés à écrire au lieu de trente-six. Le résultat rendu n'y perd rien ;
  le test y gagne six minutes d'écriture par axe et un abandon moindre.
- Toute forme de compte, de serveur, de base.

## 3. Le chemin critique n'est pas le code

Le poste de travail le plus lourd est **l'écriture** (`PROJET.md` §6) :

| Contenu | Volume | Qui |
|---|---|---|
| Questions | 3 axes x 10 = **30 choix forcés** | Toi |
| Facettes | 4 postures x 3 axes = **12 paragraphes** | Toi |
| Titres et phrases de liaison | **16 couples** (`BACK.md` §4.3) | Toi |
| Conseils | **~15 tensions** + 4 replis | Toi |

Soit environ 75 blocs de texte, tous dépendants de la connaissance du terrain.
Aucune ligne de code ne peut les remplacer.

**Conséquence sur l'ordre des travaux :** l'écriture démarre à J1 et ne s'arrête
jamais. Le code avance en parallèle sur des **contenus bouchons** — 30 questions
factices mais structurellement valides — pour que rien n'attende rien. Les vrais
textes remplacent les bouchons fichier par fichier, sans toucher au code.

Le seul enchaînement vraiment bloquant est : **définir les dimensions et les
postures de chaque axe** (J1) avant d'écrire quoi que ce soit, questions
comprises. Une question ne peut pas porter de poids sur une dimension qui n'existe
pas encore.

## 4. Lots

| Lot | Contenu | Dépend de |
|---|---|---|
| **L0** Socle | Vite + TS, structure de `FRONT.md` §4, publication sur Vercel depuis le dépôt GitHub | — |
| **L1** Modèle et scoring | Types, `scoring.ts`, `storage.ts`, contrôle de cohérence des contenus, tests de `BACK.md` §5 | Dimensions et postures figées |
| **L2** Parcours de test | Accueil, choix, écran de question, retour arrière, transition, progression, reprise de session | L0, L1 |
| **L3** Synthèse | Page de résultat complète dans l'ordre de `PROJET.md` §6, `profile.ts`, moteur de tensions et repli | L1, contenus rédigés |
| **L4** Partage | Carte Canvas, `navigator.share` et son repli téléchargement | L3 |
| **L5** PWA | Manifest, service worker versionné, bouton Installer sur la page de résultat | L0 |
| ~~**L6**~~ Suivi et axe seul | Historique local, rappel du profil précédent, parcours à un axe — **hors sprint (§2)** | L3 |
| **L7** Finition | Budget performance, test sur téléphone réel, textes d'erreur et d'avertissement stockage | tous |

**L0 publie dès le premier jour.** Une application qui n'est mise en ligne qu'à
J7 découvre à J7 les problèmes d'hébergement, de chemins, de service worker et de
HTTPS — et il est trop tard.

## 5. Déroulé daté

| Jour | Code | Écriture |
|---|---|---|
| **Lundi 14, soir** | L0 : socle publié sur l'URL finale, contenus bouchons | Dimensions et postures des 3 axes, **figées le soir même** |
| **Mardi 15** | L1 : scoring, stockage, contrôle de cohérence, tests | Questions argent (10) et social (10) |
| **Mercredi 16** | L2 : parcours complet, reprise de session | Questions introspection (10), puis les 12 facettes |
| **Jeudi 17** | L3 : synthèse et moteur de tensions, puis L4 et L5 | 16 titres et phrases de liaison, ~15 conseils et les replis |
| **Vendredi 18, matin** | L7 : finition, mesure 3G, téléphone réel | Relecture de bout en bout |
| **Vendredi 18, 13h** | **Livraison** | |

Le décalage assumé par rapport au plan initial : le code d'un lot démarre sur des
bouchons et les vrais textes le rattrapent, fichier par fichier, sans jamais
toucher au code (§3). Le seul enchaînement qui ne se contourne pas reste les
dimensions et postures, figées lundi soir.

**Le point de contrôle est mercredi soir** : si les 30 questions et les 12
facettes ne sont pas écrites à ce moment-là, jeudi ne tient plus. La règle de
conduite est alors celle du §7 — et elle ne touche pas au résultat rendu.

## 6. Décisions et leur échéance

| Décision | Échéance | Défaut si non tranché |
|---|---|---|
| Dimensions et postures des 3 axes | **Lundi 14 au soir, bloquant** | Aucun — rien ne peut avancer sans |
| URL et hébergeur | Tranché | Vercel, depuis le dépôt GitHub |
| Nom définitif du produit | Tranché | Miroir |
| « Compare-toi » et mesure d'audience | Tranchés | Hors sprint (§2) |
| Charte visuelle et ton | Mardi 15 | Typographie système, palette sobre |
| Liste des tensions | Mercredi 16 au soir | Aucun — bloque le conseil |

Une décision non prise à son échéance prend sa valeur par défaut et n'est plus
rouverte pendant le sprint.

## 7. Risques et parades

| Risque | Signal | Parade |
|---|---|---|
| **L'écriture prend tout le temps** | Mercredi soir, moins de 20 questions écrites | Couper L4 puis L5 (§7, ordre de sacrifice), jamais un axe ni un bloc de la synthèse |
| **Les 16 titres ne sont pas écrits** | Jeudi midi dépassé | Réduire à 8 titres sur la seule posture d'introspection, la posture d'argent colorant la facette |
| **Combinaison sans conseil** | Un chemin rend une page sans bloc 4 | Le repli du §4.3 de `BACK.md` est développé **dans L3**, pas ajouté après |
| **Le service worker sert une vieille version** | Une correction publiée n'apparaît pas | Cache versionné et purge à l'activation dès L5, vérifié sur un téléphone ayant déjà visité |
| **Le Canvas rend un texte au mauvais gabarit** | Carte correcte en local, cassée ailleurs | Attendre `document.fonts.ready` (`FRONT.md` §8) |
| **Le test est trop lourd en 3G** | Premier affichage au-delà de 3 s | Chargement des contenus par axe, déjà prévu (`FRONT.md` §10) |

La parade générale, si la semaine déborde : **on coupe des fonctionnalités, jamais
la qualité du conseil.** Trois axes et une synthèse complète sont acquis
(décision du 2026-09-14) ; ce qui se sacrifie, dans cet ordre :

1. **L4, la carte de partage.** Le partage est une conséquence de la valeur, pas
   l'objectif (`PROJET.md` §2) : sans carte, le produit rend encore son
   diagnostic. On garde alors le partage du seul titre, en texte.
2. **L5, l'installation PWA.** Le site reste une page web qui fonctionne ; seul
   le hors connexion et le bouton Installer disparaissent. Attention : le service
   worker versionné (`BACK.md` §7) ne se coupe pas à moitié — soit L5 est livré
   entier, soit aucun service worker n'est enregistré. Un service worker publié
   sans purge de cache sert indéfiniment l'ancienne version, et on ne peut plus
   corriger après vendredi.
3. Rien d'autre. Les cinq blocs de la page de synthèse et les trois axes ne sont
   pas négociables.

## 8. Fini, lot par lot

- **L0** — l'URL publique affiche la page, en HTTPS, depuis le build.
- **L1** — les tests de `BACK.md` §5 passent, contrôle de cohérence inclus, et ils
  échouent si on casse volontairement la normalisation.
- **L2** — un parcours de 36 questions se termine sans perte de réponse, y compris
  après fermeture et réouverture de l'onglet en cours de test.
- **L3** — les combinaisons possibles rendent toutes les 5 blocs, repli compris.
  Vérifié par un parcours automatique de toutes les postures, pas à l'œil.
- **L4** — une carte partagée arrive lisible dans une discussion WhatsApp réelle,
  et le chemin de repli téléchargement est testé lui aussi.
- **L5** — installation effective depuis un téléphone Android, et l'application
  installée s'ouvre hors connexion.
- **L7** — mesure du premier affichage en 3G simulée relevée et notée dans le
  journal de bord.

## 9. Après le sprint

Ce qui se juge une fois en ligne, et qui décidera de la suite : le taux d'abandon
par question, si la mesure est en place ; ce que les gens partagent
spontanément ; et surtout si quelqu'un revient au bout d'un mois. Ce dernier point
est le seul vrai test du positionnement : un outil qu'on rouvre est un outil qui
sert, pas un test qu'on affiche.
