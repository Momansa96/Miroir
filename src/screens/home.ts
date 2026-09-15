import { chargerAxe } from '../core/content.ts';
import { TOUS_LES_AXES } from '../core/axes.ts';
import {
  demarrerSession,
  nombreDeReponsesTotal,
  positionCourante,
  sessionCompatible,
  QUESTIONS_DU_PARCOURS,
} from '../core/state.ts';
import { stockage } from '../core/storage.ts';
import type { Axe, ContenuAxe } from '../core/types.ts';
import { naviguer, type Ecran } from '../router.ts';
import { SANS_STOCKAGE, avertissement, bouton, paragraphe, traitsDesAxes } from '../ui/components.ts';

/*
  L'accueil porte la promesse, pas le produit (FRONT.md §3.1) : ce que
  l'utilisateur en retire et le temps que ça lui prend. Le choix du parcours est
  reporté avec le lot L6 (parcours à un seul axe, hors sprint) : il n'y a qu'un
  chemin, et un écran de choix à une seule entrée serait un écran de trop.
*/
export const ecranAccueil: Ecran = (conteneur) => {
  // Servi depuis public/ plutôt qu'importé : le logo ne change pas avec le code,
  // il n'a pas besoin d'une empreinte de build, et le navigateur le garde en
  // cache d'une version à l'autre.
  const logo = document.createElement('img');
  logo.className = 'logo';
  logo.src = '/logo-miroir.jpg';
  logo.width = 108;
  logo.height = 108;
  logo.alt = '';

  const titre = document.createElement('h1');
  titre.textContent = 'Ton profil, en trois regards';

  const promesse = paragraphe(
    'Argent, relations, rapport à toi-même. Dix minutes, trente choix, et un conseil concret à appliquer — pas une étiquette à afficher.',
    'accroche',
  );

  conteneur.append(logo, titre, promesse, traitsDesAxes());

  // Dit avant de commencer, pas découvert à la trentième question.
  if (!stockage().disponible()) conteneur.append(avertissement(SANS_STOCKAGE));

  const session = stockage().lireSession();
  const repondues = session ? nombreDeReponsesTotal(session) : 0;

  if (session && repondues > 0) {
    const reprendre = bouton(`Reprendre où tu t’es arrêté (${repondues} sur ${QUESTIONS_DU_PARCOURS})`, {
      principal: true,
    });
    reprendre.addEventListener('click', () => {
      reprendre.disabled = true;
      void reprendreLeTest();
    });

    const recommencer = bouton('Recommencer de zéro');
    recommencer.addEventListener('click', () => {
      stockage().effacerSession();
      commencer();
    });

    conteneur.append(reprendre, recommencer);
  } else {
    const commencerBouton = bouton('Commencer', { principal: true });
    commencerBouton.addEventListener('click', commencer);
    conteneur.append(commencerBouton);
  }

  conteneur.append(
    paragraphe(
      'Rien ne sort de ton téléphone. Aucune inscription, aucun serveur. Revers de la médaille, tu perds ton résultat si tu changes d’appareil.',
      'note',
    ),
  );
};

function commencer(): void {
  stockage().ecrireSession(demarrerSession());
  naviguer(`axe/${TOUS_LES_AXES[0] as Axe}/0`);
}

/**
 * La reprise charge les trois axes : c'est le seul moment où il faut les
 * connaître tous, pour situer la position et pour vérifier que la session vient
 * bien de ce questionnaire.
 */
async function reprendreLeTest(): Promise<void> {
  const session = stockage().lireSession();

  if (!session) {
    commencer();
    return;
  }

  const contenus = Object.fromEntries(
    await Promise.all(TOUS_LES_AXES.map(async (axe) => [axe, await chargerAxe(axe)] as const)),
  ) as Record<Axe, ContenuAxe>;

  if (!sessionCompatible(session, contenus)) {
    // Session écrite par une autre version du questionnaire : on la jette sans
    // rattrapage. La reprendre produirait un résultat faux et silencieux.
    stockage().effacerSession();
    commencer();
    return;
  }

  const position = positionCourante(session, contenus);
  naviguer(position ? `axe/${position.axe}/${position.index}` : 'resultat');
}
