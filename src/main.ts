import './ui/styles.css';
import { installation } from './pwa/installation.ts';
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

// Capté dès le démarrage : l'événement d'installation arrive avant que
// l'utilisateur n'atteigne la page de résultat, et il ne se rejoue pas.
installation();

/*
  Le service worker n'est enregistré qu'en production : en développement, il
  servirait des fichiers en cache là où Vite recharge à chaud, et on passerait la
  journée à corriger des bugs déjà corrigés.
*/
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch((erreur) => {
      // Sans service worker, l'application reste une page web qui marche.
      console.warn('[miroir] service worker non enregistré', erreur);
    });
  });
}
