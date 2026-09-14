/*
  Navigation par fragment d'URL (FRONT.md §5) : pas de règle de réécriture à
  demander à l'hébergeur, et le bouton retour d'Android se comporte comme
  l'utilisateur l'attend.

  Un écran est une fonction qui rend son DOM dans le conteneur et retourne, s'il
  le faut, sa fonction de nettoyage. Le routeur ne fait rien d'autre que
  démonter l'écran courant avant de monter le suivant : sans ce démontage, les
  écouteurs de chaque question posée resteraient attachés pour toute la session.
*/

export type Nettoyage = () => void;
export type Ecran = (conteneur: HTMLElement, segments: string[]) => Nettoyage | void;

export type Routes = {
  /** Motif de route, segments littéraux ou `:parametre` — par exemple `axe/:axe/:index`. */
  [motif: string]: Ecran;
};

const ROUTE_DEFAUT = '';

export function demarrerRouteur(conteneur: HTMLElement, routes: Routes): void {
  let nettoyer: Nettoyage | void;

  const rendre = () => {
    if (nettoyer) nettoyer();
    conteneur.replaceChildren();

    const chemin = location.hash.replace(/^#\/?/, '');
    const correspondance = trouverRoute(routes, chemin) ?? trouverRoute(routes, ROUTE_DEFAUT);

    if (!correspondance) {
      // Aucune route par défaut déclarée : c'est une erreur de programmation,
      // elle doit se voir au premier chargement et pas rendre une page blanche.
      throw new Error('Routeur : aucune route ne correspond et aucune route par défaut');
    }

    nettoyer = correspondance.ecran(conteneur, correspondance.segments);
    conteneur.scrollIntoView({ block: 'start' });
  };

  addEventListener('hashchange', rendre);
  rendre();
}

export function naviguer(chemin: string): void {
  location.hash = `#/${chemin}`;
}

function trouverRoute(
  routes: Routes,
  chemin: string,
): { ecran: Ecran; segments: string[] } | undefined {
  const segments = chemin.split('/').filter(Boolean);

  for (const [motif, ecran] of Object.entries(routes)) {
    const attendus = motif.split('/').filter(Boolean);
    if (attendus.length !== segments.length) continue;

    const parametres: string[] = [];
    const compatible = attendus.every((attendu, i) => {
      const recu = segments[i] as string;
      if (attendu.startsWith(':')) {
        parametres.push(recu);
        return true;
      }
      return attendu === recu;
    });

    if (compatible) return { ecran, segments: parametres };
  }

  return undefined;
}
