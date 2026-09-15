import { AXES, QUESTIONS_PAR_DIMENSION } from './axes.ts';
import type { Axe, ContenuAxe } from './types.ts';

/*
  Contrôle de cohérence des fichiers de questions (BACK.md §6), exécuté au build
  par le greffon de vite.config.ts et rejoué par les tests.

  Une faute de frappe dans une clé de contenu ne lève aucune erreur à
  l'exécution : elle produit une page de résultat incomplète, en production, chez
  un utilisateur. C'est ce contrôle qui la rattrape.
*/

/** Version du code pour les fichiers de contenu. Toute lecture d'un autre numéro est refusée. */
export const SCHEMA_VERSION = 1;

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

    if (!question?.a?.text?.trim() || !question?.b?.text?.trim()) {
      anomalies.push(`${axe} : ${situe} a une proposition sans texte`);
    }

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
