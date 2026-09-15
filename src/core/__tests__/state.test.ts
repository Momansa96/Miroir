import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { TOUS_LES_AXES } from '../axes.ts';
import {
  QUESTIONS_DU_PARCOURS,
  avecReponse,
  axePrecedent,
  axeSuivant,
  demarrerSession,
  estUnAxe,
  nombreDeReponses,
  nombreDeReponsesTotal,
  positionCourante,
  positionDansAxe,
  sessionCompatible,
} from '../state.ts';
import type { Axe, ContenuAxe, Session } from '../types.ts';
import { lireContenuLivre, reponsesVers } from './aides.ts';

const CONTENUS = Object.fromEntries(
  TOUS_LES_AXES.map((axe) => [axe, lireContenuLivre(axe)]),
) as Record<Axe, ContenuAxe>;

function sessionAvec(reponses: Record<string, 'a' | 'b'>): Session {
  return Object.entries(reponses).reduce(
    (session, [identifiant, choix]) => avecReponse(session, identifiant, choix),
    demarrerSession(new Date('2026-09-15T10:00:00.000Z')),
  );
}

describe('parcours', () => {
  it('démarre sur la première question du premier axe', () => {
    const session = demarrerSession();

    assert.deepEqual(positionCourante(session, CONTENUS), { axe: TOUS_LES_AXES[0], index: 0 });
    assert.equal(nombreDeReponsesTotal(session), 0);
  });

  it('avance sur la première question sans réponse, jamais plus loin', () => {
    const session = sessionAvec({ 'money-01': 'a', 'money-02': 'b' });

    assert.deepEqual(positionCourante(session, CONTENUS), { axe: 'money', index: 2 });
    assert.equal(positionDansAxe(session, CONTENUS.money), 2);
    assert.equal(nombreDeReponses(session, 'money'), 2);
  });

  it('repère un trou laissé par un retour arrière plutôt que de compter les réponses', () => {
    // L'utilisateur est revenu en arrière et a laissé money-02 sans réponse :
    // compter les réponses donnerait 3 et sauterait la question manquante.
    const session = sessionAvec({ 'money-01': 'a', 'money-03': 'a', 'money-04': 'b' });

    assert.deepEqual(positionCourante(session, CONTENUS), { axe: 'money', index: 1 });
  });

  it('passe à l’axe suivant une fois le précédent bouclé', () => {
    const session = sessionAvec(reponsesVers(CONTENUS.money, ['anxiety']) as Record<string, 'a' | 'b'>);

    assert.equal(positionDansAxe(session, CONTENUS.money), null);
    assert.deepEqual(positionCourante(session, CONTENUS), { axe: 'social', index: 0 });
  });

  it('rend null quand les trente questions sont répondues', () => {
    const session = sessionAvec({
      ...(reponsesVers(CONTENUS.money, []) as Record<string, 'a' | 'b'>),
      ...(reponsesVers(CONTENUS.social, []) as Record<string, 'a' | 'b'>),
      ...(reponsesVers(CONTENUS.self, []) as Record<string, 'a' | 'b'>),
    });

    assert.equal(nombreDeReponsesTotal(session), QUESTIONS_DU_PARCOURS);
    assert.equal(positionCourante(session, CONTENUS), null);
  });

  it('écrase la réponse quand on répond deux fois à la même question', () => {
    const session = avecReponse(sessionAvec({ 'money-01': 'a' }), 'money-01', 'b');

    assert.deepEqual(session.answers, { 'money-01': 'b' });
  });
});

describe('compatibilité de la session', () => {
  it('accepte une session dont toutes les réponses existent dans le questionnaire', () => {
    assert.equal(sessionCompatible(sessionAvec({ 'money-01': 'a' }), CONTENUS), true);
  });

  it('refuse une session citant une question qui n’existe plus', () => {
    // Le cas réel : une question retirée entre deux livraisons. Reprendre la
    // session produirait un résultat faux que rien ne signalerait.
    assert.equal(sessionCompatible(sessionAvec({ 'money-99': 'a' }), CONTENUS), false);
  });
});

describe('ordre des axes', () => {
  it('enchaîne les trois axes puis s’arrête', () => {
    assert.equal(axeSuivant('money'), 'social');
    assert.equal(axeSuivant('social'), 'self');
    assert.equal(axeSuivant('self'), null);
    assert.equal(axePrecedent('money'), null);
    assert.equal(axePrecedent('self'), 'social');
  });

  it('ne reconnaît pas un axe inventé dans une URL', () => {
    assert.equal(estUnAxe('money'), true);
    assert.equal(estUnAxe('argent'), false);
    assert.equal(estUnAxe(undefined), false);
  });
});
