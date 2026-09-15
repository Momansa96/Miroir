import { NOM_DE_LAXE } from '../content/libelles.ts';
import { TOUS_LES_AXES } from '../core/axes.ts';
import { CONTENT_VERSION, chargerAxe, chargerSynthese } from '../core/content.ts';
import { SCHEMA_VERSION } from '../core/content-check.ts';
import { construireSynthese, type Synthese } from '../core/profile.ts';
import { calculerDimensions, posturePourScores } from '../core/scoring.ts';
import { positionCourante, sessionCompatible } from '../core/state.ts';
import { stockage } from '../core/storage.ts';
import type { Axe, ContenuAxe, Resultat, ScoresAxe } from '../core/types.ts';
import { naviguer, type Ecran } from '../router.ts';
import { installation } from '../pwa/installation.ts';
import { dessinerCarte, phraseDeCarte } from '../share/card.ts';
import { nomDeFichier, partagerLaCarte } from '../share/partager.ts';
import { attente, bouton, paragraphe, pastille } from '../ui/components.ts';

/*
  La page de synthèse (PROJET.md §6) : titre, trois facettes, phrase de liaison,
  conseil, suivi — dans cet ordre, et le conseil visuellement dominant. C'est la
  pièce qui porte toute la valeur du produit ; le reste de l'application ne sert
  qu'à y arriver.
*/
export const ecranResultat: Ecran = (conteneur) => {
  let abandonne = false;

  conteneur.append(attente('On assemble tes trois regards'));

  void (async () => {
    try {
      const [contenus, textes] = await Promise.all([chargerLesTroisAxes(), chargerSynthese()]);
      if (abandonne) return;

      const resultat = resultatCourant(contenus);
      if (!resultat) return;

      const synthese = construireSynthese(
        resultat.postures,
        textes.profils,
        textes.conseils,
        new Date(resultat.completedAt),
      );

      // Afficher d'abord, enregistrer ensuite : une écriture refusée par le
      // quota ne doit pas faire perdre son résultat à l'utilisateur (BACK.md §3).
      afficher(conteneur, synthese);

      if (!resultat.dejaArchive && stockage().ajouterResultat(resultat.resultat)) {
        stockage().effacerSession();
      }
    } catch (erreur) {
      if (abandonne) return;

      // Un contenu incohérent ou un calcul impossible : on le dit, on ne
      // fabrique pas une page de synthèse à trous.
      console.error('[miroir] synthèse impossible', erreur);
      afficherLEchec(conteneur);
    }
  })();

  return () => {
    abandonne = true;
  };
};

async function chargerLesTroisAxes(): Promise<Record<Axe, ContenuAxe>> {
  const charges = await Promise.all(TOUS_LES_AXES.map(async (axe) => [axe, await chargerAxe(axe)] as const));
  return Object.fromEntries(charges) as Record<Axe, ContenuAxe>;
}

/**
 * Le résultat à afficher : celui de la session qui vient de se terminer, ou le
 * dernier archivé si la page est simplement rechargée — la session est effacée
 * dès qu'un résultat est produit (BACK.md §2.3). Rend `null` quand l'écran a
 * redirigé ailleurs.
 */
function resultatCourant(
  contenus: Record<Axe, ContenuAxe>,
): { resultat: Resultat; postures: Record<Axe, string>; completedAt: string; dejaArchive: boolean } | null {
  const session = stockage().lireSession();

  if (!session) {
    const dernier = stockage().lireResultats().at(-1);

    if (!dernier) {
      naviguer('');
      return null;
    }

    return {
      resultat: dernier,
      postures: dernier.postures as Record<Axe, string>,
      completedAt: dernier.completedAt,
      dejaArchive: true,
    };
  }

  if (!sessionCompatible(session, contenus)) {
    // Session écrite par un autre questionnaire : on l'abandonne sans
    // rattrapage plutôt que de calculer un profil faux (BACK.md §2.3).
    stockage().effacerSession();
    naviguer('');
    return null;
  }

  const restante = positionCourante(session, contenus);

  if (restante) {
    naviguer(`axe/${restante.axe}/${restante.index}`);
    return null;
  }

  const scores = {} as Record<Axe, ScoresAxe>;
  const postures = {} as Record<Axe, string>;

  for (const axe of TOUS_LES_AXES) {
    scores[axe] = calculerDimensions(contenus[axe], session.answers);
    postures[axe] = posturePourScores(axe, scores[axe]);
  }

  const completedAt = new Date().toISOString();

  return {
    resultat: {
      schemaVersion: SCHEMA_VERSION,
      completedAt,
      mode: 'full',
      contentVersion: CONTENT_VERSION,
      scores,
      postures,
    },
    postures,
    completedAt,
    dejaArchive: false,
  };
}

function afficher(conteneur: HTMLElement, synthese: Synthese): void {
  conteneur.replaceChildren();

  // 1. Titre du profil global.
  const titre = document.createElement('h1');
  titre.textContent = synthese.titre;
  conteneur.append(titre);

  // 2. Les trois facettes.
  for (const facette of synthese.facettes) {
    const bloc = document.createElement('section');
    bloc.className = 'facette';

    const nom = document.createElement('h2');
    nom.append(pastille(facette.axe), document.createTextNode(NOM_DE_LAXE[facette.axe]));

    bloc.append(nom, paragraphe(facette.texte));
    conteneur.append(bloc);
  }

  // 3. Ce qui relie les trois axes.
  conteneur.append(paragraphe(synthese.liaison, 'liaison'));

  // 4. Le conseil, bloc dominant de la page (FRONT.md §3.6).
  const conseil = document.createElement('section');
  conseil.className = 'conseil';

  const intitule = document.createElement('h2');
  intitule.textContent = 'Ce que tu peux faire cette semaine';

  conseil.append(intitule, paragraphe(synthese.conseil.texte, 'conseil__texte'));
  conteneur.append(conseil);

  // 5. Option de suivi.
  conteneur.append(paragraphe(synthese.suivi, 'suivi'));

  // Après le conseil et pas avant (FRONT.md §3.6) : le partage est une
  // conséquence de la valeur, pas l'objectif.
  conteneur.append(blocDePartage(synthese));

  // Le bouton n'existe que si le navigateur a proposé l'installation : un bouton
  // Installer qui ne fait rien est pire que pas de bouton (FRONT.md §9).
  if (installation().disponible()) conteneur.append(blocDInstallation());

  const recommencer = bouton('Refaire le test', { principal: true });
  recommencer.addEventListener('click', () => {
    stockage().effacerSession();
    naviguer('');
  });

  conteneur.append(
    recommencer,
    paragraphe(
      'Ce résultat reste sur ce téléphone. Il ne part sur aucun serveur, et tu le perdras si tu changes d’appareil.',
      'note',
    ),
  );
}

function afficherLEchec(conteneur: HTMLElement): void {
  conteneur.replaceChildren();

  const titre = document.createElement('h1');
  titre.textContent = 'Ton résultat n’a pas pu être rendu';

  const reprendre = bouton('Revenir à l’accueil', { principal: true });
  reprendre.addEventListener('click', () => naviguer(''));

  conteneur.append(
    titre,
    paragraphe(
      'Tes réponses sont toujours là. C’est l’affichage de la synthèse qui a échoué, réessaie dans un moment.',
      'accroche',
    ),
    reprendre,
  );
}

/**
 * La carte porte le titre et la phrase de liaison, jamais le conseil
 * (PROJET.md §7). Le dessin n'est lancé qu'au clic : un Canvas de 1080 x 1920
 * préparé pour tout le monde ferait payer à chacun ce que peu utilisent.
 */
function blocDePartage(synthese: Synthese): HTMLElement {
  const bloc = document.createElement('section');
  bloc.className = 'partage';

  const partager = bouton('Partager ma carte');
  const etat = paragraphe('', 'note');

  partager.addEventListener('click', () => {
    partager.disabled = true;
    etat.textContent = 'Préparation de la carte…';

    void (async () => {
      try {
        const image = await dessinerCarte({
          titre: synthese.titre,
          phraseCle: phraseDeCarte(synthese.liaison),
          adresse: location.host,
        });

        const fichier = new File([image], nomDeFichier(synthese.titre), { type: 'image/png' });
        const issue = await partagerLaCarte(fichier, synthese.titre);

        etat.textContent =
          issue === 'telecharge' ? 'Carte enregistrée dans tes téléchargements.' : '';
      } catch (erreur) {
        // Rien n'est confirmé à l'utilisateur tant que rien n'est produit.
        console.error('[miroir] carte de partage impossible', erreur);
        etat.textContent = 'La carte n’a pas pu être produite. Le reste de ton résultat est intact.';
      } finally {
        partager.disabled = false;
      }
    })();
  });

  bloc.append(partager, etat);
  return bloc;
}

function blocDInstallation(): HTMLElement {
  const bloc = document.createElement('section');
  bloc.className = 'installation';

  const installer = bouton('Installer Miroir sur mon téléphone');

  installer.addEventListener('click', () => {
    installer.disabled = true;

    void (async () => {
      const issue = await installation().proposer();

      if (issue === 'installee') {
        bloc.replaceChildren(paragraphe('Miroir est installé. Tu le retrouveras avec tes applications.', 'note'));
        return;
      }

      // L'événement ne se rejoue pas : le bouton ne sert plus à rien, il part.
      bloc.replaceChildren(
        paragraphe('Tu peux toujours revenir par ton navigateur, rien n’est perdu.', 'note'),
      );
    })();
  });

  bloc.append(installer);
  return bloc;
}
