import { QUESTIONS_PAR_AXE } from '../core/axes.ts';
import { QUESTIONS_DU_PARCOURS } from '../core/state.ts';

/*
  Blocs d'interface partagés par plusieurs écrans. Un bloc qui ne sert qu'à un
  écran reste dans cet écran ; il ne monte ici que le jour où un deuxième s'en
  sert.
*/

export function bouton(texte: string, options: { principal?: boolean } = {}): HTMLButtonElement {
  const element = document.createElement('button');
  element.type = 'button';
  element.className = options.principal ? 'bouton bouton--principal' : 'bouton';
  element.textContent = texte;
  return element;
}

export function paragraphe(texte: string, classe?: string): HTMLParagraphElement {
  const element = document.createElement('p');
  if (classe) element.className = classe;
  element.textContent = texte;
  return element;
}

/**
 * Progression sur l'axe en cours et sur le parcours entier (FRONT.md §3.3).
 * Les deux comptent : sans la seconde, l'utilisateur au début du deuxième axe
 * croit avoir tout à refaire.
 */
export function progression(options: {
  rangDansAxe: number;
  nomDeLAxe: string;
  reponduesAuTotal: number;
}): HTMLElement {
  const bloc = document.createElement('div');
  bloc.className = 'progression';

  const jauge = document.createElement('div');
  jauge.className = 'progression__jauge';
  jauge.setAttribute('role', 'progressbar');
  jauge.setAttribute('aria-valuemin', '0');
  jauge.setAttribute('aria-valuemax', String(QUESTIONS_DU_PARCOURS));
  jauge.setAttribute('aria-valuenow', String(options.reponduesAuTotal));
  jauge.setAttribute('aria-label', 'Progression du test');

  const remplissage = document.createElement('div');
  remplissage.className = 'progression__remplissage';
  remplissage.style.width = `${(100 * options.reponduesAuTotal) / QUESTIONS_DU_PARCOURS}%`;
  jauge.append(remplissage);

  const legende = paragraphe(
    `${options.nomDeLAxe} — question ${options.rangDansAxe} sur ${QUESTIONS_PAR_AXE}`,
    'note progression__legende',
  );

  bloc.append(jauge, legende);
  return bloc;
}

/**
 * Avertissement honnête, affiché quand quelque chose ne marchera pas — pas une
 * décoration. Il vaut mieux dire à l'utilisateur qu'il perdra ses réponses que
 * de le lui laisser découvrir à la trentième question.
 */
export function avertissement(texte: string): HTMLElement {
  const bloc = document.createElement('p');
  bloc.className = 'avertissement';
  bloc.setAttribute('role', 'status');
  bloc.textContent = texte;
  return bloc;
}

export const SANS_STOCKAGE =
  'Ton navigateur n’enregistre rien ici — navigation privée, sans doute. Tu peux passer le test, mais tes réponses seront perdues si tu fermes l’onglet.';
