import { TOUS_LES_AXES } from './axes.ts';
import { cleDeTitre } from './content-check.ts';
import type { Axe, ContenuConseils, ContenuProfils, Tension } from './types.ts';

/*
  Troisième étage du scoring (FRONT.md §7) : les postures des trois axes
  deviennent les cinq blocs de la page de synthèse, en piochant dans les fichiers
  de contenu. Aucun calcul ici, aucun texte dans scoring.ts.
*/

export type Facette = { readonly axe: Axe; readonly posture: string; readonly texte: string };

export type Conseil = {
  readonly texte: string;
  /** D'où vient le conseil : une tension nommée, ou le repli par posture d'argent. */
  readonly origine: 'tension' | 'repli';
  readonly cle: string;
};

/** Les cinq blocs de `PROJET.md` §6, dans l'ordre. */
export type Synthese = {
  readonly titre: string;
  readonly facettes: readonly Facette[];
  readonly liaison: string;
  readonly conseil: Conseil;
  readonly suivi: string;
};

export function construireSynthese(
  postures: Readonly<Record<Axe, string>>,
  profils: ContenuProfils,
  conseils: ContenuConseils,
  obtenuLe: Date,
): Synthese {
  const couple = cleDeTitre(postures);
  const entree = profils.titles[couple];

  if (!entree) {
    // Le contrôle de cohérence garantit les seize couples au build ; si on
    // arrive ici, le contenu ne correspond pas au code et mieux vaut le dire que
    // rendre une page à trou.
    throw new Error(`Synthèse : aucun titre pour le couple ${couple}`);
  }

  const facettes = TOUS_LES_AXES.map((axe) => {
    const posture = postures[axe];
    const texte = profils.facets[axe]?.[posture];

    if (!texte) throw new Error(`Synthèse : aucune facette pour ${axe} / ${posture}`);

    return { axe, posture, texte };
  });

  return {
    titre: entree.title,
    facettes,
    liaison: entree.link,
    conseil: conseilPour(postures, conseils),
    suivi: profils.followUp.replaceAll('{date}', dansUnMois(obtenuLe)),
  };
}

/**
 * La première tension qui s'applique donne le conseil ; à défaut, le repli par
 * posture d'argent. Aucun chemin ne peut aboutir à une page sans conseil — c'est
 * le seul principe non négociable du produit (BACK.md §4.3).
 */
export function conseilPour(
  postures: Readonly<Record<Axe, string>>,
  conseils: ContenuConseils,
): Conseil {
  const tension = conseils.tensions.find((candidate) => sApplique(candidate, postures));

  if (tension) {
    return { texte: tension.advice, origine: 'tension', cle: tension.id };
  }

  const repli = conseils.fallback[postures.money];

  if (!repli) {
    throw new Error(`Synthèse : aucun conseil de repli pour la posture d'argent ${postures.money}`);
  }

  return { texte: repli, origine: 'repli', cle: postures.money };
}

function sApplique(tension: Tension, postures: Readonly<Record<Axe, string>>): boolean {
  return Object.entries(tension.when).every(([axe, posture]) => postures[axe as Axe] === posture);
}

/**
 * Le même quantième le mois suivant. Un 31 tombant sur un mois plus court est
 * ramené à la fin de ce mois, sinon la date proposée sauterait un mois entier.
 */
export function dansUnMois(depuis: Date): string {
  const cible = new Date(depuis.getTime());
  const quantieme = cible.getDate();

  cible.setDate(1);
  cible.setMonth(cible.getMonth() + 1);

  const dernierJour = new Date(cible.getFullYear(), cible.getMonth() + 1, 0).getDate();
  cible.setDate(Math.min(quantieme, dernierJour));

  return cible.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
}
