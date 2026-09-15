/*
  Trois familles de données, à ne jamais mélanger (BACK.md §2) : le contenu,
  livré et identique pour tous ; la session, en cours et jetable ; le résultat,
  archivé et qui doit survivre aux mises à jour.
*/

export type Axe = 'money' | 'social' | 'self';

/** Une réponse désigne la proposition retenue, jamais la dimension qu'elle pousse. */
export type Choix = 'a' | 'b';

export type Proposition = {
  readonly text: string;
  readonly weights: Readonly<Record<string, number>>;
};

export type Question = {
  readonly id: string;
  readonly a: Proposition;
  readonly b: Proposition;
};

export type ContenuAxe = {
  readonly schemaVersion: number;
  readonly axis: Axe;
  readonly dimensions: readonly string[];
  readonly questions: readonly Question[];
};

/** Scores normalisés sur 0-100, une entrée par dimension déclarée de l'axe. */
export type ScoresAxe = Readonly<Record<string, number>>;

export type Reponses = Readonly<Record<string, Choix>>;

export type Session = {
  readonly schemaVersion: number;
  /** Version du questionnaire au moment où la session a commencé (BACK.md §2.3). */
  readonly contentVersion: number;
  readonly startedAt: string;
  readonly mode: 'full';
  readonly answers: Reponses;
};

export type Resultat = {
  readonly schemaVersion: number;
  readonly completedAt: string;
  readonly mode: 'full';
  readonly contentVersion: number;
  readonly scores: Readonly<Record<Axe, ScoresAxe>>;
  readonly postures: Readonly<Record<Axe, string>>;
};

/** Contenu rédactionnel de la synthèse : facettes, titres et phrases de liaison. */
export type ContenuProfils = {
  readonly schemaVersion: number;
  /** `facets[axe][posture]` : un paragraphe par posture, soit douze textes. */
  readonly facets: Readonly<Record<Axe, Readonly<Record<string, string>>>>;
  /** Indexé par le couple `posture d'introspection + posture d'argent`, soit seize entrées. */
  readonly titles: Readonly<Record<string, { readonly title: string; readonly link: string }>>;
  /** Phrase de suivi à un mois ; `{date}` y est remplacé par la date calculée. */
  readonly followUp: string;
};

/**
 * Une tension est une règle nommée qui décrit un mécanisme concret. `when` porte
 * la règle, `advice` le texte : les deux vivent ensemble pour qu'une tension ne
 * puisse pas exister sans son conseil, ni l'inverse.
 */
export type Tension = {
  readonly id: string;
  readonly mechanism: string;
  readonly when: Readonly<Partial<Record<Axe, string>>>;
  readonly advice: string;
};

export type ContenuConseils = {
  readonly schemaVersion: number;
  /** Évaluées dans l'ordre du fichier : la première qui s'applique donne le conseil. */
  readonly tensions: readonly Tension[];
  /** Repli par posture d'argent. Aucun chemin ne peut aboutir à une page sans conseil. */
  readonly fallback: Readonly<Record<string, string>>;
};
