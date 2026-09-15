import type { Axe } from '../core/types.ts';

/*
  Libellés d'axe utilisés par le parcours. Ils sont ici et pas dans un JSON
  parce que le parcours en a besoin avant tout chargement de contenu ; les
  textes de la synthèse, eux, vivent en JSON (FRONT.md §4).
*/

export const NOM_DE_LAXE: Readonly<Record<Axe, string>> = {
  money: 'Argent',
  social: 'Relations',
  self: 'Toi-même',
};

/** Ce que l'axe vient mesurer, dit à l'utilisateur au moment d'y entrer. */
export const PROMESSE_DE_LAXE: Readonly<Record<Axe, string>> = {
  money: 'Dix choix sur ce que tu fais de ton argent — pas sur ce que tu voudrais en faire.',
  social: 'Dix choix sur ta façon d’être avec les gens que tu aimes, surtout quand ça frotte.',
  self: 'Dix choix sur la façon dont tu te parles à toi-même, surtout quand tu rates.',
};
