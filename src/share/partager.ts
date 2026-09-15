/*
  Deux chemins pour sortir la carte de l'appareil : le partage natif quand le
  navigateur sait joindre un fichier, le téléchargement sinon. Le repli n'est pas
  un cas rare — c'est ce que verra tout navigateur de bureau et une partie des
  téléphones (FRONT.md §8).
*/

export type MoyenDePartage = 'natif' | 'telechargement';

/** Ce que le navigateur sait faire, réduit à ce qui nous intéresse. */
export type CapacitesDePartage = {
  readonly share?: (donnees: { files?: File[]; title?: string; text?: string }) => Promise<void>;
  readonly canShare?: (donnees: { files?: File[] }) => boolean;
};

/**
 * `navigator.share` existe sans savoir joindre un fichier sur plusieurs
 * navigateurs : c'est `canShare` avec le fichier qui tranche, pas la seule
 * présence de `share`.
 */
export function moyenDePartage(capacites: CapacitesDePartage, fichier: File): MoyenDePartage {
  if (typeof capacites.share === 'function' && capacites.canShare?.({ files: [fichier] })) {
    return 'natif';
  }

  return 'telechargement';
}

export type ResultatDePartage = 'partage' | 'telecharge' | 'annule';

export async function partagerLaCarte(
  fichier: File,
  titre: string,
  capacites: CapacitesDePartage = navigator,
  // Injecté pour que le repli se teste comme le chemin nominal : c'est lui que
  // verront tous les navigateurs de bureau, pas un cas rare (FRONT.md §8).
  telechargeur: (fichier: File) => void = telecharger,
): Promise<ResultatDePartage> {
  if (moyenDePartage(capacites, fichier) === 'natif') {
    try {
      await capacites.share?.({ files: [fichier], title: titre });
      return 'partage';
    } catch (erreur) {
      // Fermer la feuille de partage n'est pas une panne : on ne bascule pas sur
      // un téléchargement que l'utilisateur n'a pas demandé.
      if (erreur instanceof Error && erreur.name === 'AbortError') return 'annule';

      console.warn('[miroir] partage natif refusé, repli sur le téléchargement', erreur);
    }
  }

  telechargeur(fichier);
  return 'telecharge';
}

function telecharger(fichier: File): void {
  const url = URL.createObjectURL(fichier);
  const lien = document.createElement('a');

  lien.href = url;
  lien.download = fichier.name;
  document.body.append(lien);
  lien.click();
  lien.remove();

  // Libérer tout de suite couperait le téléchargement sur certains navigateurs.
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/**
 * Nom de fichier tiré du titre du profil : dans une liste de téléchargements,
 * « miroir-le-batisseur-prudent.png » se retrouve, « image.png » non.
 */
export function nomDeFichier(titre: string): string {
  const simplifie = titre
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

  return `miroir-${simplifie || 'profil'}.png`;
}
