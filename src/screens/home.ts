import type { Ecran } from '../router.ts';

/*
  L'accueil porte la promesse, pas le produit (FRONT.md §3.1) : ce que
  l'utilisateur en retire et le temps que ça lui prend. Le choix du parcours
  arrive à l'écran suivant (L2) ; ici, un seul chemin.
*/
export const ecranAccueil: Ecran = (conteneur) => {
  const titre = document.createElement('h1');
  titre.textContent = 'Ton profil, en trois regards';

  const promesse = document.createElement('p');
  promesse.className = 'accroche';
  promesse.textContent =
    'Argent, relations, rapport à toi-même. Dix minutes, trente choix, et un conseil concret à appliquer — pas une étiquette à afficher.';

  const socle = document.createElement('p');
  socle.className = 'note';
  socle.textContent =
    'Socle publié. Le parcours de test arrive — lot L2 du plan de développement.';

  conteneur.append(titre, promesse, socle);
};
