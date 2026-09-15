/*
  Carte de partage (FRONT.md §8) : rendue en Canvas côté client, au format story.
  Elle porte le titre du profil et une phrase-clé, jamais le conseil — le conseil
  reste privé, c'est ce qui ancre le sentiment que l'outil est pour soi et pas
  pour l'affichage (PROJET.md §7).
*/

export const LARGEUR = 1080;
export const HAUTEUR = 1920;

const MARGE = 96;
const FOND = '#faf8f5';
const ENCRE = '#1b1a19';
const ENCRE_DOUCE = '#5c574f';
const POLICE = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

export type DonneesCarte = {
  readonly titre: string;
  readonly phraseCle: string;
  /** Adresse écrite en bas de carte, pour que celui qui la reçoit sache où aller. */
  readonly adresse: string;
};

export async function dessinerCarte(donnees: DonneesCarte): Promise<Blob> {
  // Un Canvas qui dessine avec une police pas encore chargée rend un texte au
  // mauvais gabarit, sans erreur visible. On attend, toujours.
  await document.fonts.ready;

  const canvas = document.createElement('canvas');
  canvas.width = LARGEUR;
  canvas.height = HAUTEUR;

  const contexte = canvas.getContext('2d');

  if (!contexte) throw new Error('Carte : le contexte 2d du Canvas est indisponible');

  contexte.fillStyle = FOND;
  contexte.fillRect(0, 0, LARGEUR, HAUTEUR);

  const logo = await chargerLogo();
  if (logo) contexte.drawImage(logo, MARGE, MARGE, 200, 200);

  contexte.textBaseline = 'top';

  // Le titre doit rester déchiffrable une fois l'image réduite en vignette dans
  // une liste de discussion : il est dimensionné pour ça, et rien d'autre ne lui
  // dispute la place.
  contexte.fillStyle = ENCRE;
  contexte.font = `700 96px ${POLICE}`;
  const lignesDuTitre = decouperEnLignes(donnees.titre, LARGEUR - 2 * MARGE, (texte) =>
    contexte.measureText(texte).width,
  );

  let y = 520;
  for (const ligne of lignesDuTitre) {
    contexte.fillText(ligne, MARGE, y);
    y += 116;
  }

  contexte.fillStyle = ENCRE_DOUCE;
  contexte.font = `400 52px ${POLICE}`;
  const lignesDeLaPhrase = decouperEnLignes(donnees.phraseCle, LARGEUR - 2 * MARGE, (texte) =>
    contexte.measureText(texte).width,
  );

  y += 48;
  for (const ligne of lignesDeLaPhrase) {
    contexte.fillText(ligne, MARGE, y);
    y += 70;
  }

  contexte.fillStyle = ENCRE;
  contexte.font = `600 44px ${POLICE}`;
  contexte.fillText(donnees.adresse, MARGE, HAUTEUR - MARGE - 44);

  return versBlob(canvas);
}

/**
 * Découpe un texte en lignes qui tiennent dans la largeur donnée. La mesure est
 * injectée pour que le découpage se teste sans Canvas.
 *
 * Un mot plus long que la largeur reste seul sur sa ligne et déborde : mieux
 * vaut un débordement visible qu'un mot coupé en deux au milieu d'une syllabe.
 */
export function decouperEnLignes(
  texte: string,
  largeur: number,
  mesurer: (texte: string) => number,
): string[] {
  const lignes: string[] = [];
  let courante = '';

  for (const mot of texte.split(/\s+/).filter(Boolean)) {
    const candidate = courante ? `${courante} ${mot}` : mot;

    if (courante && mesurer(candidate) > largeur) {
      lignes.push(courante);
      courante = mot;
    } else {
      courante = candidate;
    }
  }

  if (courante) lignes.push(courante);

  return lignes;
}

async function chargerLogo(): Promise<HTMLImageElement | null> {
  try {
    const image = new Image();
    image.src = '/logo-miroir.jpg';
    await image.decode();
    return image;
  } catch (erreur) {
    // La carte sans logo reste une carte lisible : on continue, en le disant.
    console.warn('[miroir] carte : logo non dessiné', erreur);
    return null;
  }
}

function versBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resoudre, rejeter) => {
    canvas.toBlob((blob) => {
      if (blob) resoudre(blob);
      else rejeter(new Error('Carte : le Canvas n’a pas produit d’image'));
    }, 'image/png');
  });
}

/**
 * La phrase-clé de la carte est la **première phrase** de la liaison, pas la
 * liaison entière. `FRONT.md` §8 demande une carte lisible en vignette dans une
 * liste de discussion ; les phrases de liaison font toutes autour de 180 signes,
 * soit six lignes à ce corps — illisible une fois l'image réduite.
 */
export function phraseDeCarte(liaison: string): string {
  const fin = liaison.indexOf('. ');
  return fin === -1 ? liaison.trim() : liaison.slice(0, fin + 1).trim();
}
