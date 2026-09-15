import './ui/styles.css';
import { demarrerRouteur } from './router.ts';
import { ecranAccueil } from './screens/home.ts';
import { ecranQuestion } from './screens/question.ts';
import { ecranResultat } from './screens/result.ts';
import { ecranTransition } from './screens/axis-break.ts';

const conteneur = document.querySelector<HTMLElement>('#app');

if (!conteneur) {
  throw new Error('Démarrage : le conteneur #app est absent de index.html');
}

demarrerRouteur(conteneur, {
  '': ecranAccueil,
  'axe/:axe/:index': ecranQuestion,
  'transition/:axe': ecranTransition,
  resultat: ecranResultat,
});
