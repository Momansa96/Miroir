import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { AXES, QUESTIONS_PAR_DIMENSION } from '../axes.ts';
import type { Axe, ContenuAxe, Reponses } from '../types.ts';

/** Les fichiers de contenu se lisent sur le disque : les tests ne passent pas par le bundler. */
export function lireContenuLivre(axe: Axe): ContenuAxe {
  const chemin = fileURLToPath(new URL(`../../content/questions.${axe}.json`, import.meta.url));
  return JSON.parse(readFileSync(chemin, 'utf-8')) as ContenuAxe;
}

/** Construit un contenu de test : autant de questions que demandé par dimension. */
export function contenuSynthetique(
  axe: Axe,
  questionsParDimension: Readonly<Record<string, number>>,
): ContenuAxe {
  const questions = [];

  for (const [dimension, nombre] of Object.entries(questionsParDimension)) {
    for (let i = 1; i <= nombre; i += 1) {
      const id = `${axe}-${dimension}-${i}`;
      questions.push({
        id,
        a: { text: `${id} haut`, weights: { [dimension]: 1 } },
        b: { text: `${id} bas`, weights: { [dimension]: 0 } },
      });
    }
  }

  return {
    schemaVersion: 1,
    axis: axe,
    dimensions: Object.keys(questionsParDimension),
    questions,
  };
}

/**
 * Répond à toutes les questions d'un axe en poussant chaque dimension citée au
 * pôle haut, et les autres au pôle bas.
 */
export function reponsesVers(contenu: ContenuAxe, dimensionsHautes: readonly string[]): Reponses {
  const reponses: Record<string, 'a' | 'b'> = {};

  for (const question of contenu.questions) {
    const dimension = Object.keys(question.a.weights)[0] as string;
    const poidsHaut = (question.a.weights[dimension] ?? 0) >= (question.b.weights[dimension] ?? 0);
    const viseLeHaut = dimensionsHautes.includes(dimension);

    reponses[question.id] = viseLeHaut === poidsHaut ? 'a' : 'b';
  }

  return reponses;
}

/** Les quatre combinaisons de pôles d'un axe, dans l'ordre des dimensions. */
export function combinaisonsDePoles(axe: Axe): { hautes: string[]; cle: string }[] {
  const [premiere, seconde] = AXES[axe].dimensions;

  return [
    { hautes: [], cle: 'bas-bas' },
    { hautes: [premiere], cle: 'haut-bas' },
    { hautes: [seconde], cle: 'bas-haut' },
    { hautes: [premiere, seconde], cle: 'haut-haut' },
  ];
}

export { QUESTIONS_PAR_DIMENSION };
