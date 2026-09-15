import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { TOUS_LES_AXES } from '../axes.ts';
import { calculerDimensions, posturePourScores } from '../scoring.ts';
import {
  QUESTIONS_DU_PARCOURS,
  avecReponse,
  demarrerSession,
  positionCourante,
  sessionCompatible,
} from '../state.ts';
import { creerStockage, type StockageBrut } from '../storage.ts';
import type { Axe, ContenuAxe } from '../types.ts';
import { lireContenuLivre } from './aides.ts';

/*
  Le parcours de bout en bout, sans DOM : chaque réponse est écrite comme l'écran
  de question l'écrit, et le stockage est relu comme au retour de l'utilisateur.
  C'est ce qui prouve qu'un onglet fermé ne perd pas huit minutes de test.
*/

const CONTENUS = Object.fromEntries(
  TOUS_LES_AXES.map((axe) => [axe, lireContenuLivre(axe)]),
) as Record<Axe, ContenuAxe>;

function entrepotFactice(): StockageBrut {
  const donnees = new Map<string, string>();

  return {
    getItem: (cle) => donnees.get(cle) ?? null,
    setItem: (cle, valeur) => void donnees.set(cle, valeur),
    removeItem: (cle) => void donnees.delete(cle),
  };
}

describe('parcours complet', () => {
  it('enchaîne les trente questions, survit à une fermeture d’onglet, et archive un résultat', () => {
    const entrepot = entrepotFactice();
    let stockage = creerStockage(entrepot);

    stockage.ecrireSession(demarrerSession(new Date('2026-09-15T10:00:00.000Z')));

    for (let pose = 0; pose < QUESTIONS_DU_PARCOURS; pose += 1) {
      // Onglet fermé et rouvert à chaque question : tout se relit du stockage,
      // rien ne survit en mémoire.
      stockage = creerStockage(entrepot);
      const session = stockage.lireSession();
      assert.ok(session, `session perdue après ${pose} réponse(s)`);

      const position = positionCourante(session, CONTENUS);
      assert.ok(position, 'le parcours s’est arrêté avant la trentième question');

      const question = CONTENUS[position.axe].questions[position.index];
      assert.ok(question);

      stockage.ecrireSession(avecReponse(session, question.id, pose % 2 === 0 ? 'a' : 'b'));
    }

    const session = creerStockage(entrepot).lireSession();
    assert.ok(session);
    assert.equal(Object.keys(session.answers).length, QUESTIONS_DU_PARCOURS);
    assert.equal(positionCourante(session, CONTENUS), null);
    assert.equal(sessionCompatible(session, CONTENUS), true);

    // Ce que fait l'écran de résultat : calculer, archiver, effacer la session.
    const scores = Object.fromEntries(
      TOUS_LES_AXES.map((axe) => [axe, calculerDimensions(CONTENUS[axe], session.answers)]),
    ) as Record<Axe, Record<string, number>>;

    const resultat = {
      schemaVersion: 1,
      completedAt: '2026-09-15T10:10:00.000Z',
      mode: 'full' as const,
      contentVersion: 1,
      scores,
      postures: Object.fromEntries(
        TOUS_LES_AXES.map((axe) => [axe, posturePourScores(axe, scores[axe])]),
      ) as Record<Axe, string>,
    };

    stockage = creerStockage(entrepot);
    assert.equal(stockage.ajouterResultat(resultat), true);
    stockage.effacerSession();

    const relu = creerStockage(entrepot);
    assert.equal(relu.lireSession(), null);
    assert.deepEqual(relu.lireResultats(), [resultat]);
  });

  it('abandonne une session écrite par un autre questionnaire au lieu de la reprendre', () => {
    const entrepot = entrepotFactice();
    const stockage = creerStockage(entrepot);

    stockage.ecrireSession(avecReponse(demarrerSession(), 'money-42', 'a'));

    const session = stockage.lireSession();
    assert.ok(session);
    assert.equal(sessionCompatible(session, CONTENUS), false);
  });
});
