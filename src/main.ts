import './ui/styles.css';
import { demarrerRouteur } from './router';
import { ecranAccueil } from './screens/home';

const conteneur = document.querySelector<HTMLElement>('#app');

if (!conteneur) {
  throw new Error('Démarrage : le conteneur #app est absent de index.html');
}

demarrerRouteur(conteneur, {
  '': ecranAccueil,
});
