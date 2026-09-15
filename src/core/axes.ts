import type { Axe } from './types.ts';

/*
  La grille des trois axes : deux dimensions par axe, croisées en quatre
  postures (BACK.md §4.0). Elle est ici et pas dans les fichiers de contenu
  parce qu'elle est structurelle — le scoring en dépend, la rédaction non. Les
  noms lisibles des postures sont du contenu et vivent dans profiles.json.

  Une dimension ne se renomme pas à la légère : tout résultat archivé cite ses
  dimensions par ces identifiants (BACK.md §2.4).
*/

/** Au-dessus du seuil, la dimension est au pôle haut. À 50 pile, elle est basse (BACK.md §4.2). */
export const SEUIL_POSTURE = 50;

/** Cinq questions par dimension : nombre impair, donc aucun score ne tombe sur le seuil. */
export const QUESTIONS_PAR_DIMENSION = 5;

export type Pole = 'bas' | 'haut';
/** Clé de quadrant : pôle de la première dimension, puis de la seconde. */
export type CleQuadrant = `${Pole}-${Pole}`;

export type DefinitionAxe = {
  /** Les deux dimensions, dans leur ordre de priorité (BACK.md §4.2). */
  readonly dimensions: readonly [string, string];
  readonly postures: Readonly<Record<CleQuadrant, string>>;
};

export const AXES: Readonly<Record<Axe, DefinitionAxe>> = {
  // Quatre money scripts (Klontz) repliés sur charge d'angoisse x impulsion de dépense.
  money: {
    dimensions: ['anxiety', 'impulse'],
    postures: {
      'bas-bas': 'steady',
      'haut-bas': 'guardian',
      'bas-haut': 'spender',
      'haut-haut': 'dodger',
    },
  },
  // Les quatre styles d'attachement adulte (Bartholomew) sur les deux dimensions
  // de l'ECR : peur de perdre l'autre x mise à distance. La gestion du conflit
  // n'est pas une dimension, c'est le matériau des questions.
  social: {
    dimensions: ['anxiety', 'avoidance'],
    postures: {
      'bas-bas': 'secure',
      'haut-bas': 'clingy',
      'bas-haut': 'distant',
      'haut-haut': 'torn',
    },
  },
  // Dureté intérieure (FSCRS) x prise sur sa vie (auto-efficacité, rapport à l'échec).
  self: {
    dimensions: ['selfCriticism', 'agency'],
    postures: {
      'bas-haut': 'anchored',
      'haut-haut': 'driver',
      'bas-bas': 'drifter',
      'haut-bas': 'judge',
    },
  },
};

/** Dix questions par axe : deux dimensions, cinq questions chacune. */
export const QUESTIONS_PAR_AXE = QUESTIONS_PAR_DIMENSION * 2;

/** Ordre du parcours complet. L'introspection vient en dernier : c'est le liant (PROJET.md §4). */
export const TOUS_LES_AXES: readonly Axe[] = ['money', 'social', 'self'];

/** Les quatre postures d'un axe, pour parcourir l'ensemble des cas possibles. */
export function posturesDe(axe: Axe): readonly string[] {
  return Object.values(AXES[axe].postures);
}
