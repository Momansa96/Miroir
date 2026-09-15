import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { TOUS_LES_AXES } from '../axes.ts';
import { verifierContenuAxe } from '../content-check.ts';
import { adopterContenu } from '../content.ts';
import { lireContenuLivre } from './aides.ts';

describe('contrôle de cohérence', () => {
  for (const axe of TOUS_LES_AXES) {
    it(`accepte le fichier de questions livré pour l'axe ${axe}`, () => {
      assert.deepEqual(verifierContenuAxe(axe, lireContenuLivre(axe)), []);
    });
  }

  it('refuse une question qui oppose deux dimensions différentes', () => {
    const contenu = structuredClone(lireContenuLivre('money'));
    const premiere = contenu.questions[0] as { b: { weights: Record<string, number> } };
    premiere.b = { ...premiere.b, weights: { impulse: 1 } };

    const anomalies = verifierContenuAxe('money', contenu);
    assert.equal(anomalies.length, 2, anomalies.join(' | '));
    assert.match(anomalies[0] as string, /doit opposer les deux pôles d'une seule dimension/);
    assert.match(anomalies[1] as string, /question\(s\) sur anxiety, attendu 5/);
  });

  it('refuse un identifiant de question en double', () => {
    const contenu = structuredClone(lireContenuLivre('social'));
    (contenu.questions[1] as { id: string }).id = contenu.questions[0]?.id as string;

    assert.match(verifierContenuAxe('social', contenu).join(' | '), /en double/);
  });

  it('refuse une répartition qui ne fait plus cinq questions par dimension', () => {
    const contenu = structuredClone(lireContenuLivre('self'));
    (contenu as unknown as { questions: unknown[] }).questions = contenu.questions.slice(0, 9);

    assert.match(verifierContenuAxe('self', contenu).join(' | '), /question\(s\) sur agency, attendu 5/);
  });

  it('refuse une dimension inconnue de la grille', () => {
    const contenu = structuredClone(lireContenuLivre('money'));
    (contenu as unknown as { dimensions: string[] }).dimensions = ['anxiety', 'controle'];

    assert.match(verifierContenuAxe('money', contenu).join(' | '), /attendu \[anxiety, impulse\]/);
  });

  it('refuse un schemaVersion venu du futur', () => {
    const contenu = { ...lireContenuLivre('money'), schemaVersion: 2 };

    assert.match(verifierContenuAxe('money', contenu).join(' | '), /schemaVersion 2, attendu 1/);
  });
});

describe('adopterContenu', () => {
  it('lève sur un contenu invalide plutôt que de rendre un profil faux', () => {
    assert.throws(() => adopterContenu('money', { schemaVersion: 1, axis: 'money' }), /Contenu money invalide/);
  });

  it('rend le contenu livré tel quel', () => {
    const contenu = lireContenuLivre('self');
    assert.equal(adopterContenu('self', contenu), contenu);
  });
});
