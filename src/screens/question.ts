import { NOM_DE_LAXE } from '../content/libelles.ts';
import { chargerAxe } from '../core/content.ts';
import {
  avecReponse,
  axePrecedent,
  axeSuivant,
  estUnAxe,
  nombreDeReponses,
  positionDansAxe,
} from '../core/state.ts';
import { stockage } from '../core/storage.ts';
import type { Axe, Choix, ContenuAxe, Question } from '../core/types.ts';
import { naviguer, type Ecran } from '../router.ts';
import {
  SANS_STOCKAGE,
  attente,
  avertissement,
  bouton,
  paragraphe,
  progression,
} from '../ui/components.ts';
import { QUESTIONS_PAR_AXE, TOUS_LES_AXES } from '../core/axes.ts';

/*
  Écran de question (FRONT.md §3.3) : deux affirmations de même poids visuel,
  aucune n'étant la bonne réponse. Pas de bouton « passer » — une question sans
  réponse casse le scoring.
*/
export const ecranQuestion: Ecran = (conteneur, segments) => {
  const [axeBrut, indexBrut] = segments;
  let abandonne = false;

  if (!estUnAxe(axeBrut)) {
    naviguer('');
    return;
  }

  const axe = axeBrut;
  const index = Number.parseInt(indexBrut ?? '', 10);

  conteneur.append(attente('Chargement des questions'));

  void (async () => {
    let contenu: ContenuAxe;

    try {
      contenu = await chargerAxe(axe);
    } catch (erreur) {
      if (abandonne) return;

      // Réseau coupé au moment de charger l'axe, ou contenu incohérent : on le
      // dit et on propose de réessayer. Un « Chargement… » qui ne finit jamais
      // est la pire des réponses.
      console.error('[miroir] chargement de l’axe impossible', erreur);
      afficherLEchecDeChargement(conteneur, index);
      return;
    }

    if (abandonne) return;

    const session = stockage().lireSession();

    if (!session) {
      // Plus de session : on ne fabrique pas un parcours à partir d'une URL.
      naviguer('');
      return;
    }

    const attendu = positionDansAxe(session, contenu);

    if (attendu === null) {
      naviguer(suiteApres(axe));
      return;
    }

    // Une URL saisie à la main ne doit pas permettre de sauter des questions.
    if (!Number.isInteger(index) || index < 0 || index > attendu) {
      naviguer(`axe/${axe}/${attendu}`);
      return;
    }

    const question = contenu.questions[index] as Question;
    const dejaRepondue = question.id in session.answers;

    conteneur.replaceChildren();
    conteneur.append(
      progression({
        axe,
        rangDansAxe: index + 1,
        nomDeLAxe: NOM_DE_LAXE[axe],
        reponduesParAxe: Object.fromEntries(
          TOUS_LES_AXES.map((autre) => [autre, nombreDeReponses(session, autre)]),
        ) as Record<Axe, number>,
      }),
    );

    const consigne = paragraphe('Celle des deux qui te ressemble le plus.', 'accroche');
    conteneur.append(consigne);

    if (!stockage().disponible()) conteneur.append(avertissement(SANS_STOCKAGE));

    for (const choix of ['a', 'b'] as const) {
      const proposition = bouton(question[choix].text);
      proposition.classList.add('proposition');

      if (session.answers[question.id] === choix) {
        proposition.classList.add('proposition--retenue');
        proposition.setAttribute('aria-pressed', 'true');
      }

      proposition.addEventListener('click', () => repondre(choix));
      conteneur.append(proposition);
    }

    if (index > 0 || axePrecedent(axe)) {
      const retour = bouton('Revenir à la question précédente');
      retour.classList.add('bouton--discret');
      retour.addEventListener('click', () => {
        if (index > 0) {
          naviguer(`axe/${axe}/${index - 1}`);
          return;
        }

        // Premier écran d'un axe : on remonte à la dernière question du
        // précédent. Une erreur de clic ne doit pas être enfermée dans son axe.
        const precedent = axePrecedent(axe);
        naviguer(precedent ? `axe/${precedent}/${QUESTIONS_PAR_AXE - 1}` : '');
      });
      conteneur.append(retour);
    }

    function repondre(choix: Choix): void {
      const misAJour = avecReponse(session as NonNullable<typeof session>, question.id, choix);

      // L'écriture peut échouer (navigation privée, quota) : le parcours
      // continue sans persistance, dégradé mais jamais bloqué (FRONT.md §6).
      stockage().ecrireSession(misAJour);

      // Après une correction, on repart où l'utilisateur en était, au lieu de
      // lui refaire parcourir les questions déjà répondues.
      const suite = dejaRepondue ? positionDansAxe(misAJour, contenu) : index + 1;

      if (suite === null || suite >= contenu.questions.length) {
        naviguer(suiteApres(axe));
        return;
      }

      naviguer(`axe/${axe}/${suite}`);
    }
  })();

  return () => {
    abandonne = true;
  };
};

function suiteApres(axe: Parameters<typeof axeSuivant>[0]): string {
  const suivant = axeSuivant(axe);
  return suivant ? `transition/${suivant}` : 'resultat';
}

function afficherLEchecDeChargement(conteneur: HTMLElement, index: number): void {
  conteneur.replaceChildren();

  const titre = document.createElement('h1');
  titre.textContent = 'Les questions n’ont pas pu être chargées';

  const reessayer = bouton('Réessayer', { principal: true });
  reessayer.addEventListener('click', () => location.reload());

  const accueil = bouton('Revenir à l’accueil');
  accueil.classList.add('bouton--discret');
  accueil.addEventListener('click', () => naviguer(''));

  conteneur.append(
    titre,
    paragraphe(
      `Tes réponses précédentes sont gardées, tu reprendras à la question ${index + 1}. Vérifie ta connexion, puis réessaie.`,
      'accroche',
    ),
    reessayer,
    accueil,
  );
}
