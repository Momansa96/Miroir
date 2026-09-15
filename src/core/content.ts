import { verifierConseils, verifierContenuAxe, verifierProfils } from './content-check.ts';
import type { Axe, ContenuAxe, ContenuConseils, ContenuProfils } from './types.ts';

/*
  Chargement des questions, un axe à la fois (FRONT.md §10) : l'utilisateur qui
  ne fait qu'un axe ne télécharge pas les trois.
*/

/**
 * Version du questionnaire, inscrite dans chaque résultat archivé (BACK.md §2.4).
 * À incrémenter à la main dès qu'une question change de texte, de poids ou de
 * dimension. Sans incrément, une comparaison à un mois peut opposer deux mesures
 * qui n'ont pas mesuré la même chose, et personne ne le verrait.
 */
export const CONTENT_VERSION = 1;

const CHARGEURS: Readonly<Record<Axe, () => Promise<{ default: unknown }>>> = {
  money: () => import('../content/questions.money.json'),
  social: () => import('../content/questions.social.json'),
  self: () => import('../content/questions.self.json'),
};

const CACHE = new Map<Axe, ContenuAxe>();

export async function chargerAxe(axe: Axe): Promise<ContenuAxe> {
  const dejaLu = CACHE.get(axe);
  if (dejaLu) return dejaLu;

  const module = await CHARGEURS[axe]();
  const contenu = adopterContenu(axe, module.default);

  CACHE.set(axe, contenu);
  return contenu;
}

/**
 * Le contrôle de cohérence tourne déjà au build ; on le rejoue ici parce qu'un
 * fichier peut arriver d'un cache de service worker plus vieux que le code.
 * Un contenu douteux échoue bruyamment plutôt que de rendre un profil faux.
 */
export function adopterContenu(axe: Axe, donnees: unknown): ContenuAxe {
  const anomalies = verifierContenuAxe(axe, donnees);

  if (anomalies.length > 0) {
    throw new Error(`Contenu ${axe} invalide : ${anomalies.join(' | ')}`);
  }

  return donnees as ContenuAxe;
}

let synthese: Promise<{ profils: ContenuProfils; conseils: ContenuConseils }> | null = null;

/**
 * Les textes de la synthèse, chargés d'un bloc et seulement à la fin du
 * parcours : un utilisateur qui abandonne à la troisième question ne les
 * télécharge jamais.
 */
export function chargerSynthese(): Promise<{ profils: ContenuProfils; conseils: ContenuConseils }> {
  synthese ??= (async () => {
    const [profils, conseils] = await Promise.all([
      import('../content/profiles.json'),
      import('../content/advice.json'),
    ]);

    return {
      profils: adopter('profiles', profils.default, verifierProfils) as ContenuProfils,
      conseils: adopter('advice', conseils.default, verifierConseils) as ContenuConseils,
    };
  })();

  return synthese;
}

function adopter(nom: string, donnees: unknown, verifier: (donnees: unknown) => string[]): unknown {
  const anomalies = verifier(donnees);

  if (anomalies.length > 0) {
    throw new Error(`Contenu ${nom} invalide : ${anomalies.join(' | ')}`);
  }

  return donnees;
}
