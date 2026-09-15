import { QUESTIONS_PAR_AXE, TOUS_LES_AXES } from '../core/axes.ts';
import { QUESTIONS_DU_PARCOURS } from '../core/state.ts';
import type { Axe } from '../core/types.ts';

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

/** Pastille de la couleur de l'axe — une des trois facettes du logo. */
export function pastille(axe: Axe): HTMLElement {
  const point = document.createElement('span');
  point.className = `pastille pastille--${axe}`;
  return point;
}

/**
 * Progression sur l'axe en cours et sur le parcours entier (FRONT.md §3.3) :
 * un segment par axe. Une seule barre pour trente questions donnerait
 * l'impression de n'avancer jamais ; trois segments montrent qu'un axe se
 * termine, ce qui est le vrai repère.
 */
export function progression(options: {
  axe: Axe;
  rangDansAxe: number;
  nomDeLAxe: string;
  reponduesParAxe: Readonly<Record<Axe, number>>;
}): HTMLElement {
  const bloc = document.createElement('div');
  bloc.className = 'progression';

  const segments = document.createElement('div');
  segments.className = 'progression__segments';
  segments.setAttribute('role', 'progressbar');
  segments.setAttribute('aria-valuemin', '0');
  segments.setAttribute('aria-valuemax', String(QUESTIONS_DU_PARCOURS));
  segments.setAttribute(
    'aria-valuenow',
    String(TOUS_LES_AXES.reduce((total, axe) => total + options.reponduesParAxe[axe], 0)),
  );
  segments.setAttribute('aria-label', 'Progression du test');

  for (const axe of TOUS_LES_AXES) {
    const segment = document.createElement('div');
    segment.className = 'progression__segment';

    const remplissage = document.createElement('span');
    remplissage.className = 'progression__remplissage';
    remplissage.style.width = `${(100 * options.reponduesParAxe[axe]) / QUESTIONS_PAR_AXE}%`;

    segment.append(remplissage);
    segments.append(segment);
  }

  const legende = document.createElement('p');
  legende.className = 'progression__legende';
  legende.append(
    pastille(options.axe),
    document.createTextNode(`${options.nomDeLAxe} · ${options.rangDansAxe} sur ${QUESTIONS_PAR_AXE}`),
  );

  bloc.append(segments, legende);
  return bloc;
}

export function avertissement(texte: string): HTMLElement {
  const bloc = document.createElement('p');
  bloc.className = 'avertissement';
  bloc.setAttribute('role', 'status');
  bloc.textContent = texte;
  return bloc;
}

export const SANS_STOCKAGE =
  'Ton navigateur n’enregistre rien ici — navigation privée, sans doute. Tu peux passer le test, mais tes réponses seront perdues si tu fermes l’onglet.';

/** Une attente qui tourne, plutôt qu'un mot immobile qu'on croit figé. */
export function attente(texte: string): HTMLElement {
  const bloc = document.createElement('p');
  bloc.className = 'attente';

  const arc = document.createElement('span');
  arc.className = 'attente__arc';
  arc.setAttribute('aria-hidden', 'true');

  bloc.append(arc, document.createTextNode(texte));
  return bloc;
}

/** Les trois axes, dans leurs couleurs, annoncés avant même la première question. */
export function traitsDesAxes(): HTMLElement {
  const bloc = document.createElement('div');
  bloc.className = 'axes';
  bloc.setAttribute('aria-hidden', 'true');

  for (const axe of TOUS_LES_AXES) {
    const trait = document.createElement('span');
    trait.className = `axes__trait axes__trait--${axe}`;
    bloc.append(trait);
  }

  return bloc;
}
