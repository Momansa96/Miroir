import { QUESTIONS_PAR_AXE, TOUS_LES_AXES } from './axes.ts';
import { CONTENT_VERSION, SCHEMA_VERSION } from './content-check.ts';
import type { Axe, Choix, ContenuAxe, Session } from './types.ts';

/*
  L'état de la session en cours (FRONT.md §6). Une seule source de vérité : les
  réponses. La position dans le parcours s'en déduit au lieu d'être stockée à
  côté — deux compteurs qui décrivent la même chose finissent toujours par se
  contredire, et c'est l'utilisateur qui perd ses réponses.
*/

export type Position = { readonly axe: Axe; readonly index: number };

export function demarrerSession(maintenant: Date = new Date()): Session {
  return {
    schemaVersion: SCHEMA_VERSION,
    contentVersion: CONTENT_VERSION,
    startedAt: maintenant.toISOString(),
    mode: 'full',
    answers: {},
  };
}

/** Rend une nouvelle session : répondre deux fois à la même question écrase la première réponse. */
export function avecReponse(session: Session, identifiant: string, choix: Choix): Session {
  return { ...session, answers: { ...session.answers, [identifiant]: choix } };
}

export function nombreDeReponses(session: Session, axe: Axe): number {
  return Object.keys(session.answers).filter((identifiant) => identifiant.startsWith(`${axe}-`)).length;
}

export function nombreDeReponsesTotal(session: Session): number {
  return TOUS_LES_AXES.reduce((total, axe) => total + nombreDeReponses(session, axe), 0);
}

export const QUESTIONS_DU_PARCOURS = QUESTIONS_PAR_AXE * TOUS_LES_AXES.length;

/**
 * Première question sans réponse de cet axe, ou `null` si l'axe est bouclé.
 * Sert de garde-fou : une URL saisie à la main ne doit pas permettre de sauter
 * des questions, puisqu'une question sans réponse casse le scoring.
 */
export function positionDansAxe(session: Session, contenu: ContenuAxe): number | null {
  const index = contenu.questions.findIndex((question) => !(question.id in session.answers));
  return index === -1 ? null : index;
}

/** Ce que l'écran de question doit faire d'un index reçu dans l'URL. */
export type Affichage =
  | { readonly quoi: 'afficher'; readonly index: number }
  | { readonly quoi: 'rediriger'; readonly index: number }
  | { readonly quoi: 'suite' };

/**
 * Décide quoi montrer pour un index demandé. Trois cas, et le deuxième est celui
 * qu'on oublie.
 *
 * 1. L'axe a encore des questions sans réponse : on affiche l'index demandé s'il
 *    ne saute rien, sinon on redirige sur la première question sans réponse. Une
 *    question sautée casserait le scoring à la fin du parcours.
 * 2. L'axe est bouclé mais l'index désigne une vraie question : c'est une
 *    **correction**, arrivée par le retour arrière depuis l'axe suivant. On
 *    affiche. Renvoyer vers la suite ici enfermerait l'erreur de clic dans son
 *    axe, ce que le retour arrière est précisément censé éviter.
 * 3. L'axe est bouclé et l'index ne désigne rien : on passe à la suite.
 */
export function positionAAfficher(
  session: Session,
  contenu: ContenuAxe,
  indexDemande: number,
): Affichage {
  const valide =
    Number.isInteger(indexDemande) && indexDemande >= 0 && indexDemande < contenu.questions.length;
  const attendu = positionDansAxe(session, contenu);

  if (attendu === null) return valide ? { quoi: 'afficher', index: indexDemande } : { quoi: 'suite' };

  if (!valide || indexDemande > attendu) return { quoi: 'rediriger', index: attendu };

  return { quoi: 'afficher', index: indexDemande };
}

/**
 * Première question sans réponse du parcours entier, ou `null` si tout est
 * répondu. Demande les trois axes chargés : c'est le chemin de la reprise, pas
 * celui du premier affichage.
 */
export function positionCourante(
  session: Session,
  contenus: Readonly<Record<Axe, ContenuAxe>>,
): Position | null {
  for (const axe of TOUS_LES_AXES) {
    const index = positionDansAxe(session, contenus[axe]);
    if (index !== null) return { axe, index };
  }

  return null;
}

/**
 * Une session dont les réponses citent une question inconnue vient d'un autre
 * questionnaire : on l'abandonne sans rattrapage (BACK.md §2.3). La reprendre
 * produirait un résultat faux, et rien ne le signalerait.
 */
export function sessionCompatible(session: Session, contenus: Readonly<Record<Axe, ContenuAxe>>): boolean {
  const connues = new Set(
    TOUS_LES_AXES.flatMap((axe) => contenus[axe].questions.map((question) => question.id)),
  );

  return Object.keys(session.answers).every((identifiant) => connues.has(identifiant));
}

/** L'axe qui suit dans le parcours complet, ou `null` si c'était le dernier. */
export function axeSuivant(axe: Axe): Axe | null {
  const rang = TOUS_LES_AXES.indexOf(axe);
  return TOUS_LES_AXES[rang + 1] ?? null;
}

export function axePrecedent(axe: Axe): Axe | null {
  const rang = TOUS_LES_AXES.indexOf(axe);
  return rang <= 0 ? null : (TOUS_LES_AXES[rang - 1] as Axe);
}

export function estUnAxe(valeur: string | undefined): valeur is Axe {
  return TOUS_LES_AXES.includes(valeur as Axe);
}
