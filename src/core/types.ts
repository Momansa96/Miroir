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
