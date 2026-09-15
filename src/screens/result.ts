import { NOM_DE_LAXE } from '../content/libelles.ts';
import { TOUS_LES_AXES } from '../core/axes.ts';
import { CONTENT_VERSION, chargerAxe } from '../core/content.ts';
import { calculerDimensions, posturePourScores } from '../core/scoring.ts';
import { positionCourante, sessionCompatible } from '../core/state.ts';
import { SCHEMA_VERSION } from '../core/content-check.ts';
import { stockage } from '../core/storage.ts';
import type { Axe, ContenuAxe, Resultat, ScoresAxe } from '../core/types.ts';
import { naviguer, type Ecran } from '../router.ts';
import { bouton, paragraphe } from '../ui/components.ts';

/*
  Page de résultat. Le calcul et l'archivage sont livrés ; les textes — titre,
  facettes, phrase de liaison, conseil — sont le lot L3. Ce qui s'affiche ici
  aujourd'hui est donc une sortie brute, assumée comme telle et dite à
  l'utilisateur : mieux vaut une page qui avoue son état qu'une page qui promet
  un diagnostic qu'elle n'a pas.
*/
export const ecranResultat: Ecran = (conteneur) => {
  let abandonne = false;

  conteneur.append(paragraphe('Calcul…', 'note'));

  void (async () => {
    const contenus = Object.fromEntries(
      await Promise.all(TOUS_LES_AXES.map(async (axe) => [axe, await chargerAxe(axe)] as const)),
    ) as Record<Axe, ContenuAxe>;

    if (abandonne) return;

    const session = stockage().lireSession();

    if (!session) {
      // La session est effacée dès qu'un résultat est produit : au rechargement
      // de la page, on réaffiche le dernier résultat archivé plutôt qu'un vide.
      const dernier = stockage().lireResultats().at(-1);

      if (!dernier) {
        naviguer('');
        return;
      }

      afficher(conteneur, dernier);
      return;
    }

    if (!sessionCompatible(session, contenus)) {
      // Session écrite par un autre questionnaire : on l'abandonne sans
      // rattrapage plutôt que de calculer un profil faux (BACK.md §2.3).
      stockage().effacerSession();
      naviguer('');
      return;
    }

    const restante = positionCourante(session, contenus);

    if (restante) {
      naviguer(`axe/${restante.axe}/${restante.index}`);
      return;
    }

    const scores = {} as Record<Axe, ScoresAxe>;
    const postures = {} as Record<Axe, string>;

    for (const axe of TOUS_LES_AXES) {
      scores[axe] = calculerDimensions(contenus[axe], session.answers);
      postures[axe] = posturePourScores(axe, scores[axe]);
    }

    const resultat: Resultat = {
      schemaVersion: SCHEMA_VERSION,
      completedAt: new Date().toISOString(),
      mode: 'full',
      contentVersion: CONTENT_VERSION,
      scores,
      postures,
    };

    // Afficher d'abord, enregistrer ensuite : une écriture refusée par le quota
    // ne doit pas faire perdre son résultat à l'utilisateur (BACK.md §3).
    afficher(conteneur, resultat);

    if (stockage().ajouterResultat(resultat)) {
      stockage().effacerSession();
    }
  })();

  return () => {
    abandonne = true;
  };
};

function afficher(conteneur: HTMLElement, resultat: Resultat): void {
  conteneur.replaceChildren();

  const titre = document.createElement('h1');
  titre.textContent = 'Ton profil, en trois regards';

  conteneur.append(
    titre,
    paragraphe(
      'Les trois axes sont mesurés. La synthèse rédigée — le titre, les trois facettes et le conseil — arrive avec le lot L3 ; en attendant, voici ce que le calcul a retenu.',
      'accroche',
    ),
  );

  for (const axe of TOUS_LES_AXES) {
    const bloc = document.createElement('section');
    bloc.className = 'facette';

    const nom = document.createElement('h2');
    nom.textContent = NOM_DE_LAXE[axe];

    const detail = Object.entries(resultat.scores[axe])
      .map(([dimension, score]) => `${dimension} ${score}`)
      .join(' · ');

    bloc.append(nom, paragraphe(resultat.postures[axe], 'facette__posture'), paragraphe(detail, 'note'));
    conteneur.append(bloc);
  }

  const recommencer = bouton('Refaire le test', { principal: true });
  recommencer.addEventListener('click', () => {
    stockage().effacerSession();
    naviguer('');
  });

  conteneur.append(
    recommencer,
    paragraphe(
      'Ce résultat est gardé sur ce téléphone seulement : il ne part sur aucun serveur, et il sera perdu si tu changes d’appareil.',
      'note',
    ),
  );
}
