import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { readFile } from 'node:fs/promises';
import { defineConfig, type Plugin } from 'vite';
import { TOUS_LES_AXES } from './src/core/axes.ts';
import { verifierConseils, verifierContenuAxe, verifierProfils } from './src/core/content-check.ts';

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

      const fichiers: [string, (donnees: unknown) => string[]][] = [
        ...TOUS_LES_AXES.map(
          (axe) =>
            [`questions.${axe}`, (donnees: unknown) => verifierContenuAxe(axe, donnees)] as [
              string,
              (donnees: unknown) => string[],
            ],
        ),
        ['profiles', verifierProfils],
        ['advice', verifierConseils],
      ];

      for (const [nom, verifier] of fichiers) {
        const chemin = new URL(`./src/content/${nom}.json`, import.meta.url);

        try {
          anomalies.push(...verifier(JSON.parse(await readFile(chemin, 'utf-8'))));
        } catch (erreur) {
          anomalies.push(`${nom} : fichier illisible (${String(erreur)})`);
        }
      }

      if (anomalies.length > 0) {
        this.error(`Contenus incohérents :\n  - ${anomalies.join('\n  - ')}`);
      }
    },
  };
}

/*
  Le service worker est écrit au build, pas à la main : il doit connaître le nom
  exact des fichiers produits, qui portent une empreinte différente à chaque
  livraison. Sa version est calculée sur cette liste — deux builds identiques
  donnent le même service worker, un fichier qui change en donne un nouveau, que
  le navigateur voit et installe.

  La purge des anciens caches à l'activation n'est pas une option : un service
  worker qui sert indéfiniment l'ancienne version rend invisible toute correction
  publiée ensuite, et on ne peut plus rien réparer (BACK.md §7).
*/
function serviceWorker(): Plugin {
  const HORS_BUILD = ['/', '/index.html', '/logo-miroir.jpg', '/manifest.webmanifest', '/icons/icone-192.png', '/icons/icone-512.png'];

  return {
    name: 'miroir-service-worker',
    apply: 'build',
    async generateBundle(_options, bundle) {
      const produits = Object.keys(bundle)
        .filter((nom) => nom.endsWith('.js') || nom.endsWith('.css'))
        .map((nom) => `/${nom}`);

      const fichiers = [...HORS_BUILD, ...produits].sort();

      // Les fichiers produits portent une empreinte dans leur nom, index.html
      // non : sans son contenu dans le calcul, une modification de la page
      // elle-même laisserait la version inchangée, et l'ancienne coquille
      // resterait servie hors connexion. Le fichier est lu sur le disque et non
      // pris dans le bundle : à ce moment-là, Vite ne l'y a pas encore émis, et
      // un `bundle['index.html']` absent se lirait comme une chaîne vide sans
      // que rien ne le signale.
      const coquille = await readFile(new URL('./index.html', import.meta.url), 'utf-8');

      const version = createHash('sha256')
        .update([...fichiers, coquille].join('\n'))
        .digest('hex')
        .slice(0, 12);

      this.emitFile({ type: 'asset', fileName: 'sw.js', source: sourceDuServiceWorker(version, fichiers) });
    },
  };
}

function sourceDuServiceWorker(version: string, fichiers: string[]): string {
  return `/* Écrit au build par vite.config.ts — ne pas modifier à la main. */
const CACHE = 'miroir-${version}';
const FICHIERS = ${JSON.stringify(fichiers, null, 2)};

self.addEventListener('install', (evenement) => {
  evenement.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (evenement) => {
  // Purge : tout cache d'une autre version disparaît ici. Sans elle, une
  // correction publiée n'atteindrait jamais qui est déjà venu.
  evenement.waitUntil(
    caches
      .keys()
      .then((noms) => Promise.all(noms.filter((nom) => nom !== CACHE).map((nom) => caches.delete(nom))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (evenement) => {
  const requete = evenement.request;

  if (requete.method !== 'GET' || new URL(requete.url).origin !== self.location.origin) return;

  // Navigation : le réseau d'abord, pour qu'une nouvelle version arrive dès
  // qu'elle existe ; la coquille en cache seulement si le réseau manque.
  if (requete.mode === 'navigate') {
    evenement.respondWith(fetch(requete).catch(() => caches.match('/index.html').then((r) => r || Response.error())));
    return;
  }

  // Le reste porte une empreinte de contenu dans son nom : le cache d'abord,
  // et ce qui manque y entre au passage.
  evenement.respondWith(
    caches.match(requete).then(
      (enCache) =>
        enCache ||
        fetch(requete).then((reponse) => {
          if (reponse.ok && reponse.type === 'basic') {
            const copie = reponse.clone();
            caches.open(CACHE).then((cache) => cache.put(requete, copie));
          }
          return reponse;
        }),
    ),
  );
});
`;
}

/*
  Le budget de performance de FRONT.md §10 devient une règle que le build fait
  respecter, au lieu d'une intention qu'on relit. La cible est un téléphone
  d'entrée de gamme sur réseau lent : un dépassement doit arrêter la livraison,
  pas se découvrir sur place.
*/
function budgetDePerformance(): Plugin {
  /*
    Relevé à 250 ko par décision d'Ednord du 2026-09-15 au soir : le produit doit
    être attrayant avant d'être frugal, et les 100 ko de FRONT.md §10 ne sont plus
    l'arbitre. Le garde-fou reste, plus haut — il n'est plus là pour tenir la 3G,
    mais pour qu'un poids qui triple ne passe pas inaperçu. La mesure s'affiche à
    chaque build, pour que le coût reste sous les yeux.
  */
  const BUDGET_PREMIER_ECRAN = 250 * 1024;

  return {
    name: 'miroir-budget-performance',
    apply: 'build',
    generateBundle(_options, bundle) {
      let comprime = 0;

      for (const [nom, sortie] of Object.entries(bundle)) {
        // Le premier écran, c'est l'entrée et la feuille de style : les
        // fragments de contenu ne se chargent qu'au démarrage de leur axe.
        const premierEcran =
          (sortie.type === 'chunk' && sortie.isEntry) || (sortie.type === 'asset' && nom.endsWith('.css'));

        if (!premierEcran) continue;

        const source = sortie.type === 'chunk' ? sortie.code : sortie.source;
        comprime += gzipSync(typeof source === 'string' ? Buffer.from(source) : Buffer.from(source)).byteLength;
      }

      if (comprime > BUDGET_PREMIER_ECRAN) {
        this.error(
          `Budget dépassé : ${Math.round(comprime / 1024)} ko compressés pour le premier écran, ` +
            `limite ${BUDGET_PREMIER_ECRAN / 1024} ko (FRONT.md §10)`,
        );
      }

      this.info(`Premier écran : ${(comprime / 1024).toFixed(1)} ko compressés sur ${BUDGET_PREMIER_ECRAN / 1024} ko`);
    },
  };
}

export default defineConfig({
  plugins: [controleDesContenus(), serviceWorker(), budgetDePerformance()],
});
