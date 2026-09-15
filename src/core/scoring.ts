import { AXES, SEUIL_POSTURE, type CleQuadrant, type Pole } from './axes.ts';
import type { Axe, ContenuAxe, Reponses, ScoresAxe } from './types.ts';

/*
  Premier étage du scoring (BACK.md §4.1 et §4.2) : ce fichier ne connaît que des
  nombres, aucun texte (FRONT.md §7). Une erreur ici est invisible — l'écran
  affiche un résultat plausible et faux —, d'où les tests de __tests__/scoring.
*/

/**
 * Somme des poids de la proposition retenue, par dimension, normalisée sur 0-100
 * par rapport au maximum atteignable dans ce questionnaire.
 *
 * Sans la normalisation, une dimension portée par 6 questions écraserait une
 * dimension portée par 3, et le profil ne mesurerait plus que la répartition des
 * questions.
 */
export function calculerDimensions(contenu: ContenuAxe, reponses: Reponses): ScoresAxe {
  const sommes = new Map<string, number>();
  const maxima = new Map<string, number>();

  for (const dimension of contenu.dimensions) {
    sommes.set(dimension, 0);
    maxima.set(dimension, 0);
  }

  for (const question of contenu.questions) {
    const choix = reponses[question.id];

    if (choix !== 'a' && choix !== 'b') {
      // Scorer un axe incomplet rendrait un profil faux sans que rien ne le
      // signale : on refuse bruyamment plutôt que de compter la question à zéro.
      throw new Error(`Scoring ${contenu.axis} : réponse absente ou invalide pour ${question.id}`);
    }

    const retenue = question[choix];

    for (const dimension of contenu.dimensions) {
      const poidsA = question.a.weights[dimension] ?? 0;
      const poidsB = question.b.weights[dimension] ?? 0;

      sommes.set(dimension, (sommes.get(dimension) ?? 0) + (retenue.weights[dimension] ?? 0));
      maxima.set(dimension, (maxima.get(dimension) ?? 0) + Math.max(poidsA, poidsB));
    }
  }

  const scores: Record<string, number> = {};

  for (const dimension of contenu.dimensions) {
    const maximum = maxima.get(dimension) ?? 0;

    if (maximum <= 0) {
      // Dimension déclarée qu'aucune question ne pousse : le contrôle de
      // cohérence l'attrape au build, mais un contenu chargé à chaud passerait.
      throw new Error(`Scoring ${contenu.axis} : la dimension ${dimension} n'est portée par aucune question`);
    }

    scores[dimension] = Math.round((100 * (sommes.get(dimension) ?? 0)) / maximum);
  }

  return scores;
}

/**
 * Deuxième étage : les deux dimensions croisées donnent la posture de l'axe,
 * choisie dans la liste fermée de quatre (BACK.md §4.2).
 *
 * Un score exactement égal au seuil compte comme pôle bas. Avec cinq questions
 * par dimension le cas ne peut pas se produire ; la règle est écrite pour le jour
 * où quelqu'un ajoutera une sixième question sans relire cette ligne.
 */
export function posturePourScores(axe: Axe, scores: ScoresAxe): string {
  const [premiere, seconde] = AXES[axe].dimensions;
  const cle: CleQuadrant = `${pole(scores, axe, premiere)}-${pole(scores, axe, seconde)}`;

  return AXES[axe].postures[cle];
}

export function posturePourReponses(axe: Axe, contenu: ContenuAxe, reponses: Reponses): string {
  return posturePourScores(axe, calculerDimensions(contenu, reponses));
}

function pole(scores: ScoresAxe, axe: Axe, dimension: string): Pole {
  const score = scores[dimension];

  if (typeof score !== 'number' || Number.isNaN(score)) {
    throw new Error(`Scoring ${axe} : score manquant pour la dimension ${dimension}`);
  }

  return score > SEUIL_POSTURE ? 'haut' : 'bas';
}
