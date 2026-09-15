import { readFile } from 'node:fs/promises';
import { defineConfig, type Plugin } from 'vite';
import { TOUS_LES_AXES } from './src/core/axes.ts';
import { verifierContenuAxe } from './src/core/content-check.ts';

/*
  Le contrôle de cohérence des contenus tourne au build et au démarrage du
  serveur de développement (BACK.md §6). Une faute de frappe dans une clé de
  contenu ne lève rien à l'exécution : elle produit une page de résultat
  incomplète, en production, chez un utilisateur. Le build doit tomber avant.

  Il est branché ici plutôt que dans un script npm parce que Vite compile
  lui-même ce fichier TypeScript : aucune dépendance de plus, et aucun pari sur
  la version de Node de l'hébergeur.
*/
function controleDesContenus(): Plugin {
  return {
    name: 'miroir-controle-contenus',
    async buildStart() {
      const anomalies: string[] = [];

      for (const axe of TOUS_LES_AXES) {
        const chemin = new URL(`./src/content/questions.${axe}.json`, import.meta.url);

        try {
          anomalies.push(...verifierContenuAxe(axe, JSON.parse(await readFile(chemin, 'utf-8'))));
        } catch (erreur) {
          anomalies.push(`${axe} : fichier illisible (${String(erreur)})`);
        }
      }

      if (anomalies.length > 0) {
        this.error(`Contenus incohérents :\n  - ${anomalies.join('\n  - ')}`);
      }
    },
  };
}

export default defineConfig({
  plugins: [controleDesContenus()],
});
