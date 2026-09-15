import { NOM_DE_LAXE, PROMESSE_DE_LAXE } from '../content/libelles.ts';
import { axePrecedent, estUnAxe } from '../core/state.ts';
import { stockage } from '../core/storage.ts';
import { naviguer, type Ecran } from '../router.ts';
import { bouton, paragraphe, pastille } from '../ui/components.ts';

/*
  Respiration entre deux axes (FRONT.md §3.4) : ce qui vient d'être mesuré, ce
  qui vient ensuite. C'est aussi le point où la session est déjà enregistrée —
  l'écran le dit, parce qu'un utilisateur qui sait pouvoir s'arrêter s'arrête
  moins.
*/
export const ecranTransition: Ecran = (conteneur, segments) => {
  const [axeBrut] = segments;

  if (!estUnAxe(axeBrut) || !stockage().lireSession()) {
    naviguer('');
    return;
  }

  const axe = axeBrut;
  const precedent = axePrecedent(axe);

  const titre = document.createElement('h1');
  titre.textContent = precedent ? `${NOM_DE_LAXE[precedent]}, c’est fait.` : NOM_DE_LAXE[axe];

  const suite = document.createElement('h2');
  suite.className = 'transition__suite';
  suite.append(pastille(axe), document.createTextNode(`Maintenant : ${NOM_DE_LAXE[axe].toLowerCase()}`));

  const continuer = bouton('Continuer', { principal: true });
  continuer.addEventListener('click', () => naviguer(`axe/${axe}/0`));

  conteneur.append(
    titre,
    suite,
    paragraphe(PROMESSE_DE_LAXE[axe], 'accroche'),
    continuer,
    paragraphe(
      'Tes réponses sont enregistrées sur ce téléphone : tu peux fermer et revenir plus tard.',
      'note',
    ),
  );
};
