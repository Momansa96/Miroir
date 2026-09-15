import { CONTENT_VERSION, SCHEMA_VERSION } from './content-check.ts';
import { TOUS_LES_AXES } from './axes.ts';
import type { Choix, Resultat, Session } from './types.ts';

/*
  Tout accès au stockage local passe par ici (BACK.md §3). Deux principes :
  en navigation privée ou stockage refusé, l'application continue sans
  persistance — dégradée, jamais cassée ; et un enregistrement illisible est
  écarté, jamais deviné. Un repli qui « reconstruit au mieux » fabrique des
  résultats faux que personne ne voit passer.
*/

const CLE_SESSION = 'miroir.session';
/** Clé d'écriture d'essai, jamais conservée. */
const CLE_EPREUVE = 'miroir.epreuve';
const CLE_RESULTATS = 'miroir.results';

/** Douze résultats, soit un an de suivi mensuel (BACK.md §3, règle 4). */
export const MAX_RESULTATS = 12;

/** Motif stable et greppable : tout incident de stockage se retrouve avec ce préfixe. */
const MOTIF_JOURNAL = '[miroir] stockage';

export type StockageBrut = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export type Stockage = {
  /** Faux en navigation privée ou stockage refusé : rien ne sera conservé. */
  disponible(): boolean;
  lireSession(): Session | null;
  ecrireSession(session: Session): boolean;
  effacerSession(): void;
  lireResultats(): Resultat[];
  /** Rend false si rien n'a pu être écrit : l'appelant a déjà affiché le résultat. */
  ajouterResultat(resultat: Resultat): boolean;
};

export function creerStockage(brut: StockageBrut | null): Stockage {
  const lire = (cle: string): unknown => {
    if (!brut) return null;

    try {
      const brutTexte = brut.getItem(cle);
      return brutTexte === null ? null : JSON.parse(brutTexte);
    } catch (erreur) {
      // JSON invalide ou accès refusé : on écarte, on ne devine pas.
      console.warn(`${MOTIF_JOURNAL} : lecture de ${cle} abandonnée`, erreur);
      return null;
    }
  };

  const ecrire = (cle: string, valeur: unknown): boolean => {
    if (!brut) return false;

    try {
      brut.setItem(cle, JSON.stringify(valeur));
      return true;
    } catch (erreur) {
      // Quota dépassé ou stockage refusé. L'appelant continue sans persistance.
      console.warn(`${MOTIF_JOURNAL} : écriture de ${cle} refusée`, erreur);
      return false;
    }
  };

  let epreuve: boolean | null = null;

  return {
    disponible() {
      if (epreuve !== null) return epreuve;

      if (!brut) {
        epreuve = false;
        return epreuve;
      }

      // Une écriture d'essai, et rien d'autre : Safari en navigation privée
      // expose bien `localStorage` mais lève à la première écriture. Tester la
      // seule présence de l'objet mentirait à l'utilisateur.
      try {
        brut.setItem(CLE_EPREUVE, '1');
        brut.removeItem(CLE_EPREUVE);
        epreuve = true;
      } catch (erreur) {
        console.warn(`${MOTIF_JOURNAL} : indisponible, le parcours ne sera pas conservé`, erreur);
        epreuve = false;
      }

      return epreuve;
    },

    lireSession: () => adopterSession(lire(CLE_SESSION)),

    ecrireSession: (session) => ecrire(CLE_SESSION, session),

    effacerSession: () => {
      if (!brut) return;

      try {
        brut.removeItem(CLE_SESSION);
      } catch (erreur) {
        console.warn(`${MOTIF_JOURNAL} : effacement de ${CLE_SESSION} refusé`, erreur);
      }
    },

    lireResultats: () => {
      const donnees = lire(CLE_RESULTATS);
      if (!Array.isArray(donnees)) return [];

      // Un enregistrement illisible est retiré, les autres restent lisibles :
      // un seul résultat corrompu ne doit pas effacer l'historique entier.
      return donnees.map(adopterResultat).filter((r): r is Resultat => r !== null);
    },

    ajouterResultat(resultat) {
      const donnees = lire(CLE_RESULTATS);
      const existants = Array.isArray(donnees)
        ? donnees.map(adopterResultat).filter((r): r is Resultat => r !== null)
        : [];

      // Du plus ancien au plus récent ; au-delà de la borne, le plus ancien part.
      const liste = [...existants, resultat].slice(-MAX_RESULTATS);

      return ecrire(CLE_RESULTATS, liste);
    },
  };
}

/** Rend null si l'enregistrement n'est pas exactement ce que ce code sait lire. */
export function adopterSession(donnees: unknown): Session | null {
  if (!estObjet(donnees)) return null;
  if (donnees['schemaVersion'] !== SCHEMA_VERSION) return null;

  // Session commencée sur un autre questionnaire : ses réponses portent des
  // identifiants qui existent toujours, mais qui ne désignent plus les mêmes
  // questions. La reprendre rendrait un profil faux que rien ne signalerait.
  if (donnees['contentVersion'] !== CONTENT_VERSION) return null;

  if (donnees['mode'] !== 'full') return null;
  if (typeof donnees['startedAt'] !== 'string') return null;

  const reponses = donnees['answers'];
  if (!estObjet(reponses)) return null;

  const propres: Record<string, Choix> = {};

  for (const [identifiant, choix] of Object.entries(reponses)) {
    // Une réponse hors 'a'/'b' signale une session écrite par un autre code :
    // on abandonne la session entière plutôt que d'en garder la moitié.
    if (choix !== 'a' && choix !== 'b') return null;
    propres[identifiant] = choix;
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    contentVersion: CONTENT_VERSION,
    startedAt: donnees['startedAt'],
    mode: 'full',
    answers: propres,
  };
}

export function adopterResultat(donnees: unknown): Resultat | null {
  if (!estObjet(donnees)) return null;
  if (donnees['schemaVersion'] !== SCHEMA_VERSION) return null;
  if (donnees['mode'] !== 'full') return null;
  if (typeof donnees['completedAt'] !== 'string') return null;
  if (typeof donnees['contentVersion'] !== 'number') return null;

  const scores = donnees['scores'];
  const postures = donnees['postures'];
  if (!estObjet(scores) || !estObjet(postures)) return null;

  for (const axe of TOUS_LES_AXES) {
    if (!estObjet(scores[axe])) return null;
    if (typeof postures[axe] !== 'string') return null;
  }

  return donnees as unknown as Resultat;
}

function estObjet(valeur: unknown): valeur is Record<string, unknown> {
  return typeof valeur === 'object' && valeur !== null && !Array.isArray(valeur);
}

/** Le seul accès à l'objet global : ailleurs, le stockage s'injecte. */
export function stockageDuNavigateur(): StockageBrut | null {
  try {
    return globalThis.localStorage ?? null;
  } catch (erreur) {
    // Certains navigateurs lèvent à la simple lecture de la propriété.
    console.warn(`${MOTIF_JOURNAL} : localStorage inaccessible`, erreur);
    return null;
  }
}

let instance: Stockage | null = null;

/**
 * Le stockage de l'application, construit au premier appel. Paresseux à dessein :
 * importer ce module ne doit toucher à aucun objet global — les tests injectent
 * leur propre entrepôt, et un rendu hors navigateur ne réveille rien.
 */
export function stockage(): Stockage {
  instance ??= creerStockage(stockageDuNavigateur());
  return instance;
}
