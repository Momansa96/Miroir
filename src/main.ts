import './ui/styles.css';
import { demarrerRouteur } from './router.ts';
import { ecranAccueil } from './screens/home.ts';

const conteneur = document.querySelector<HTMLElement>('#app');

if (!conteneur) {
  throw new Error('Démarrage : le conteneur #app est absent de index.html');
}

demarrerRouteur(conteneur, {
  '': ecranAccueil,
});
