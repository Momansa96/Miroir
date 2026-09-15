import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { AXES, TOUS_LES_AXES, posturesDe } from '../axes.ts';
import { calculerDimensions, posturePourReponses, posturePourScores } from '../scoring.ts';
import { combinaisonsDePoles, contenuSynthetique, lireContenuLivre, reponsesVers } from './aides.ts';

describe('calculerDimensions', () => {
  it('rend les valeurs exactes attendues pour un jeu de réponses connu', () => {
    const contenu = contenuSynthetique('money', { anxiety: 5, impulse: 5 });
    const reponses = {
      'money-anxiety-1': 'a', // pôle haut
      'money-anxiety-2': 'a',
      'money-anxiety-3': 'a',
      'money-anxiety-4': 'b',
      'money-anxiety-5': 'b',
      'money-impulse-1': 'b',
      'money-impulse-2': 'b',
      'money-impulse-3': 'b',
      'money-impulse-4': 'b',
      'money-impulse-5': 'a',
    } as const;

    assert.deepEqual(calculerDimensions(contenu, reponses), { anxiety: 60, impulse: 20 });
  });

  it('normalise : deux dimensions portées par un nombre différent de questions rendent le même score', () => {
    const contenu = contenuSynthetique('money', { anxiety: 3, impulse: 6 });

    const toutesFavorables = calculerDimensions(contenu, reponsesVers(contenu, ['anxiety', 'impulse']));
    assert.deepEqual(toutesFavorables, { anxiety: 100, impulse: 100 });

    // Deux tiers des questions favorables de chaque côté : même score des deux côtés.
    const deuxTiers = calculerDimensions(contenu, {
      'money-anxiety-1': 'a',
      'money-anxiety-2': 'a',
      'money-anxiety-3': 'b',
      'money-impulse-1': 'a',
      'money-impulse-2': 'a',
      'money-impulse-3': 'a',
      'money-impulse-4': 'a',
      'money-impulse-5': 'b',
      'money-impulse-6': 'b',
    });
    assert.deepEqual(deuxTiers, { anxiety: 67, impulse: 67 });
  });

  it('refuse bruyamment un axe dont une réponse manque', () => {
    const contenu = contenuSynthetique('money', { anxiety: 1, impulse: 1 });

    assert.throws(
      () => calculerDimensions(contenu, { 'money-anxiety-1': 'a' }),
      /réponse absente ou invalide pour money-impulse-1/,
    );
  });
});

describe('posturePourScores', () => {
  it('range un score exactement au seuil du côté du pôle bas', () => {
    // Deux questions par dimension, une seule favorable : 50 pile des deux côtés.
    const contenu = contenuSynthetique('money', { anxiety: 2, impulse: 2 });
    const scores = calculerDimensions(contenu, {
      'money-anxiety-1': 'a',
      'money-anxiety-2': 'b',
      'money-impulse-1': 'a',
      'money-impulse-2': 'b',
    });

    assert.deepEqual(scores, { anxiety: 50, impulse: 50 });
    assert.equal(posturePourScores('money', scores), AXES.money.postures['bas-bas']);
  });

  it('refuse un jeu de scores auquel il manque une dimension', () => {
    assert.throws(() => posturePourScores('self', { agency: 80 }), /score manquant.*selfCriticism/);
  });
});

describe('contenu livré', () => {
  for (const axe of TOUS_LES_AXES) {
    it(`rend les quatre postures de l'axe ${axe}, aucune n'est inatteignable`, () => {
      const contenu = lireContenuLivre(axe);
      const obtenues = combinaisonsDePoles(axe).map(({ hautes }) =>
        posturePourReponses(axe, contenu, reponsesVers(contenu, hautes)),
      );

      // Quatre postures distinctes, sinon un quadrant est inatteignable — soit
      // parce que deux entrées de la grille portent le même nom, soit parce
      // qu'une question oppose deux dimensions, ce qui les anti-corrèle.
      assert.equal(new Set(obtenues).size, 4, `postures obtenues : ${obtenues.join(', ')}`);
      assert.deepEqual([...obtenues].sort(), [...posturesDe(axe)].sort());
    });

    it(`place chaque combinaison de pôles de l'axe ${axe} sur la posture prévue par la grille`, () => {
      const contenu = lireContenuLivre(axe);

      for (const { hautes, cle } of combinaisonsDePoles(axe)) {
        const attendue = AXES[axe].postures[cle as keyof (typeof AXES)[typeof axe]['postures']];
        assert.equal(posturePourReponses(axe, contenu, reponsesVers(contenu, hautes)), attendue);
      }
    });
  }
});
