import { AXES, QUESTIONS_PAR_DIMENSION, TOUS_LES_AXES, posturesDe } from './axes.ts';
import type { Axe, ContenuAxe, ContenuConseils, ContenuProfils, Tension } from './types.ts';

/*
  Contrôle de cohérence des fichiers de questions (BACK.md §6), exécuté au build
  par le greffon de vite.config.ts et rejoué par les tests.

  Une faute de frappe dans une clé de contenu ne lève aucune erreur à
  l'exécution : elle produit une page de résultat incomplète, en production, chez
  un utilisateur. C'est ce contrôle qui la rattrape.
*/

/** Version du code pour les fichiers de contenu. Toute lecture d'un autre numéro est refusée. */
export const SCHEMA_VERSION = 1;

/**
 * Version du questionnaire, inscrite dans chaque session et dans chaque résultat
 * archivé (BACK.md §2.3 et §2.4). **À incrémenter à la main** dès qu'une question
 * change de texte, de poids ou de dimension.
 *
 * Sans incrément, deux choses fausses passent inaperçues : une comparaison à un
 * mois opposerait deux mesures qui n'ont pas mesuré la même chose, et une session
 * en cours reprendrait avec des réponses données à d'autres questions.
 *
 * 1, questionnaire bouchon. 2, les 30 questions rédigées. 3, leur relecture
 * sans deux-points. 4, la relecture de bout en bout du 2026-09-15.
 */
export const CONTENT_VERSION = 4;

/**
 * Deux règles qui valent pour tout texte lu par l'utilisateur.
 *
 * Le deux-points est proscrit depuis la relecture du 2026-09-15 au soir. Il
 * annonce une liste ou une explication, et fait lire une interface comme une
 * notice ; la règle est tenue par le build parce qu'une règle de style qu'on se
 * rappelle ne survit pas à la troisième relecture.
 *
 * Le mot « bouchon » signale un texte de remplissage oublié. Tous les textes
 * sont écrits depuis le 2026-09-15, donc un bouchon qui revient est une
 * régression, pas un travail en cours.
 */
function verifierTexte(situe: string, texte: string | undefined): string[] {
  if (!texte?.trim()) return [`${situe} est vide`];

  const anomalies: string[] = [];

  if (texte.includes(':')) anomalies.push(`${situe} contient un deux-points`);
  if (/bouchon/i.test(texte)) anomalies.push(`${situe} est resté un texte bouchon`);

  return anomalies;
}

/** Rend la liste des anomalies ; vide veut dire contenu conforme. */
export function verifierContenuAxe(axe: Axe, donnees: unknown): string[] {
  const anomalies: string[] = [];
  const attendues = AXES[axe].dimensions;

  if (typeof donnees !== 'object' || donnees === null) {
    return [`${axe} : le fichier ne contient pas un objet`];
  }

  const contenu = donnees as Partial<ContenuAxe>;

  if (contenu.schemaVersion !== SCHEMA_VERSION) {
    anomalies.push(`${axe} : schemaVersion ${String(contenu.schemaVersion)}, attendu ${SCHEMA_VERSION}`);
  }

  if (contenu.axis !== axe) {
    anomalies.push(`${axe} : le champ axis vaut ${String(contenu.axis)}`);
  }

  const declarees = contenu.dimensions ?? [];

  if (declarees.length !== attendues.length || declarees.some((d, i) => d !== attendues[i])) {
    anomalies.push(
      `${axe} : dimensions [${declarees.join(', ')}], attendu [${attendues.join(', ')}] dans cet ordre`,
    );
    // Sans les bonnes dimensions, le détail question par question n'apprend rien.
    return anomalies;
  }

  const questions = contenu.questions ?? [];
  const identifiants = new Set<string>();
  const comptes = new Map<string, number>(attendues.map((d) => [d, 0]));

  for (const [index, question] of questions.entries()) {
    const situe = question?.id ?? `question n°${index + 1}`;

    if (!question?.id || !question.id.startsWith(`${axe}-`)) {
      anomalies.push(`${axe} : identifiant absent ou hors préfixe pour ${situe}`);
    } else if (identifiants.has(question.id)) {
      // Un identifiant en double rend faux tout résultat archivé qui le cite.
      anomalies.push(`${axe} : identifiant ${question.id} en double`);
    } else {
      identifiants.add(question.id);
    }

    const cles = [...Object.keys(question?.a?.weights ?? {}), ...Object.keys(question?.b?.weights ?? {})];
    const inconnues = cles.filter((cle) => !attendues.includes(cle));

    if (inconnues.length > 0) {
      anomalies.push(`${axe} : ${situe} pèse sur une dimension non déclarée (${inconnues.join(', ')})`);
      continue;
    }

    anomalies.push(
      ...verifierTexte(`${axe} / ${situe} proposition A`, question?.a?.text),
      ...verifierTexte(`${axe} / ${situe} proposition B`, question?.b?.text),
    );

    const dimensionsA = Object.keys(question?.a?.weights ?? {});
    const dimensionsB = Object.keys(question?.b?.weights ?? {});

    // Les deux propositions portent sur la MÊME dimension, l'une au pôle haut et
    // l'autre au pôle bas. Opposer deux dimensions différentes les rendrait
    // anti-corrélées par construction : la posture « les deux hautes »
    // deviendrait inatteignable sans que rien ne le signale.
    if (dimensionsA.length !== 1 || dimensionsB.length !== 1 || dimensionsA[0] !== dimensionsB[0]) {
      anomalies.push(
        `${axe} : ${situe} doit opposer les deux pôles d'une seule dimension, ` +
          `trouvé a=[${dimensionsA.join(', ')}] b=[${dimensionsB.join(', ')}]`,
      );
      continue;
    }

    const dimension = dimensionsA[0] as string;
    const poids = [question.a.weights[dimension], question.b.weights[dimension]].sort();

    if (poids[0] !== 0 || poids[1] !== 1) {
      anomalies.push(`${axe} : ${situe} doit peser 1 d'un côté et 0 de l'autre, trouvé ${poids.join(' et ')}`);
      continue;
    }

    comptes.set(dimension, (comptes.get(dimension) ?? 0) + 1);
  }

  for (const [dimension, compte] of comptes) {
    if (compte !== QUESTIONS_PAR_DIMENSION) {
      // Le seuil de posture suppose ce nombre : un axe à 4/6 passerait
      // silencieusement et déplacerait la frontière entre deux postures.
      anomalies.push(`${axe} : ${compte} question(s) sur ${dimension}, attendu ${QUESTIONS_PAR_DIMENSION}`);
    }
  }

  return anomalies;
}

/** Clé d'un titre global : posture d'introspection puis posture d'argent (BACK.md §4.3). */
export function cleDeTitre(postures: Readonly<Record<Axe, string>>): string {
  return `${postures.self}+${postures.money}`;
}

/** Les seize couples attendus dans `profiles.json`. */
export function couplesDeTitres(): string[] {
  return posturesDe('self').flatMap((self) => posturesDe('money').map((money) => `${self}+${money}`));
}

export function verifierProfils(donnees: unknown): string[] {
  const anomalies: string[] = [];

  if (typeof donnees !== 'object' || donnees === null) {
    return ['profiles : le fichier ne contient pas un objet'];
  }

  const contenu = donnees as Partial<ContenuProfils>;

  if (contenu.schemaVersion !== SCHEMA_VERSION) {
    anomalies.push(`profiles : schemaVersion ${String(contenu.schemaVersion)}, attendu ${SCHEMA_VERSION}`);
  }

  for (const axe of TOUS_LES_AXES) {
    for (const posture of posturesDe(axe)) {
      // Toute posture atteignable par le scoring doit avoir sa facette rédigée,
      // sinon un utilisateur tombe sur un trou dans sa propre page.
      const facette = contenu.facets?.[axe]?.[posture];

      if (!facette?.trim()) anomalies.push(`profiles : facette manquante pour ${axe} / ${posture}`);
      else anomalies.push(...verifierTexte(`profiles / facette ${axe} ${posture}`, facette));
    }
  }

  for (const couple of couplesDeTitres()) {
    const entree = contenu.titles?.[couple];

    if (!entree?.title?.trim()) anomalies.push(`profiles : titre manquant pour ${couple}`);
    else anomalies.push(...verifierTexte(`profiles / titre ${couple}`, entree.title));

    if (!entree?.link?.trim()) anomalies.push(`profiles : phrase de liaison manquante pour ${couple}`);
    else anomalies.push(...verifierTexte(`profiles / liaison ${couple}`, entree.link));
  }

  for (const couple of Object.keys(contenu.titles ?? {})) {
    if (!couplesDeTitres().includes(couple)) {
      anomalies.push(`profiles : couple ${couple} inconnu de la grille`);
    }
  }

  if (!contenu.followUp?.trim()) {
    anomalies.push('profiles : phrase de suivi à un mois manquante');
  } else {
    anomalies.push(...verifierTexte('profiles / suivi', contenu.followUp));

    // Sans le jeton, la phrase de suivi ne porte aucune date et l'option de
    // suivi (PROJET.md §6) ne dit plus quand revenir.
    if (!contenu.followUp.includes('{date}')) {
      anomalies.push('profiles : la phrase de suivi ne contient pas le jeton {date}');
    }
  }

  return anomalies;
}

export function verifierConseils(donnees: unknown): string[] {
  const anomalies: string[] = [];

  if (typeof donnees !== 'object' || donnees === null) {
    return ['advice : le fichier ne contient pas un objet'];
  }

  const contenu = donnees as Partial<ContenuConseils>;

  if (contenu.schemaVersion !== SCHEMA_VERSION) {
    anomalies.push(`advice : schemaVersion ${String(contenu.schemaVersion)}, attendu ${SCHEMA_VERSION}`);
  }

  const identifiants = new Set<string>();

  for (const [index, tension] of (contenu.tensions ?? []).entries()) {
    const situe = tension?.id ?? `tension n°${index + 1}`;

    if (!tension?.id?.trim()) anomalies.push(`advice : identifiant manquant pour ${situe}`);
    else if (identifiants.has(tension.id)) anomalies.push(`advice : tension ${tension.id} en double`);
    else identifiants.add(tension.id);

    if (!tension?.mechanism?.trim()) anomalies.push(`advice : ${situe} ne nomme pas son mécanisme`);
    if (!tension?.advice?.trim()) anomalies.push(`advice : ${situe} n'a pas de conseil`);
    else anomalies.push(...verifierTexte(`advice / conseil ${situe}`, tension.advice));

    const conditions = Object.entries(tension?.when ?? {}) as [string, string][];

    if (conditions.length === 0) {
      // Une tension sans condition s'appliquerait à tout le monde et masquerait
      // toutes les suivantes.
      anomalies.push(`advice : ${situe} n'a aucune condition`);
    }

    for (const [axe, posture] of conditions) {
      if (!TOUS_LES_AXES.includes(axe as Axe)) {
        anomalies.push(`advice : ${situe} cite un axe inconnu (${axe})`);
      } else if (!posturesDe(axe as Axe).includes(posture)) {
        anomalies.push(`advice : ${situe} cite une posture inconnue de ${axe} (${posture})`);
      }
    }
  }

  for (const posture of posturesDe('money')) {
    // Le repli est la garantie qu'aucun chemin n'aboutit à une page sans
    // conseil : c'est le seul principe non négociable du produit.
    const repli = contenu.fallback?.[posture];

    if (!repli?.trim()) anomalies.push(`advice : conseil de repli manquant pour la posture d'argent ${posture}`);
    else anomalies.push(...verifierTexte(`advice / repli ${posture}`, repli));
  }

  return anomalies;
}

export type { Tension };
