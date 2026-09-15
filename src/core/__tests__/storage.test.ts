import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { CONTENT_VERSION } from '../content-check.ts';
import { MAX_RESULTATS, creerStockage, type StockageBrut } from '../storage.ts';
import type { Resultat, Session } from '../types.ts';

function stockageFactice(initial: Record<string, string> = {}): StockageBrut & { donnees: Map<string, string> } {
  const donnees = new Map(Object.entries(initial));

  return {
    donnees,
    getItem: (cle) => donnees.get(cle) ?? null,
    setItem: (cle, valeur) => void donnees.set(cle, valeur),
    removeItem: (cle) => void donnees.delete(cle),
  };
}

const SESSION: Session = {
  schemaVersion: 1,
  contentVersion: CONTENT_VERSION,
  startedAt: '2026-09-15T10:00:00.000Z',
  mode: 'full',
  answers: { 'money-01': 'a', 'money-02': 'b' },
};

function resultat(completedAt: string): Resultat {
  return {
    schemaVersion: 1,
    completedAt,
    mode: 'full',
    contentVersion: 1,
    scores: {
      money: { anxiety: 60, impulse: 20 },
      social: { anxiety: 40, avoidance: 80 },
      self: { selfCriticism: 80, agency: 20 },
    },
    postures: { money: 'guardian', social: 'distant', self: 'judge' },
  };
}

describe('session', () => {
  it('relit la session qu’elle vient d’écrire', () => {
    const stockage = creerStockage(stockageFactice());

    assert.equal(stockage.ecrireSession(SESSION), true);
    assert.deepEqual(stockage.lireSession(), SESSION);
  });

  it('abandonne une session dont le schemaVersion est inconnu, sans lever', () => {
    const brut = stockageFactice({ 'miroir.session': JSON.stringify({ ...SESSION, schemaVersion: 2 }) });

    assert.equal(creerStockage(brut).lireSession(), null);
  });

  it('abandonne une session entière plutôt que d’en garder la moitié', () => {
    const brut = stockageFactice({
      'miroir.session': JSON.stringify({ ...SESSION, answers: { 'money-01': 'a', 'money-02': 'c' } }),
    });

    assert.equal(creerStockage(brut).lireSession(), null);
  });

  it('abandonne une session commencée sur une autre version du questionnaire', () => {
    // Les identifiants existent toujours, mais ne désignent plus les mêmes
    // questions : reprendre rendrait un profil faux et silencieux.
    const brut = stockageFactice({
      'miroir.session': JSON.stringify({ ...SESSION, contentVersion: CONTENT_VERSION - 1 }),
    });

    assert.equal(creerStockage(brut).lireSession(), null);
  });

  it('ignore un JSON illisible', () => {
    const brut = stockageFactice({ 'miroir.session': '{ pas du json' });

    assert.equal(creerStockage(brut).lireSession(), null);
  });

  it('efface la session', () => {
    const brut = stockageFactice();
    const stockage = creerStockage(brut);

    stockage.ecrireSession(SESSION);
    stockage.effacerSession();

    assert.equal(stockage.lireSession(), null);
  });
});

describe('résultats archivés', () => {
  it('écarte un enregistrement de version inconnue et garde les autres', () => {
    const brut = stockageFactice({
      'miroir.results': JSON.stringify([
        { ...resultat('2026-01-01T00:00:00.000Z'), schemaVersion: 99 },
        resultat('2026-02-01T00:00:00.000Z'),
      ]),
    });

    const lus = creerStockage(brut).lireResultats();
    assert.equal(lus.length, 1);
    assert.equal(lus[0]?.completedAt, '2026-02-01T00:00:00.000Z');
  });

  it('borne la liste et retire le plus ancien', () => {
    const stockage = creerStockage(stockageFactice());

    for (let i = 0; i < MAX_RESULTATS + 3; i += 1) {
      stockage.ajouterResultat(resultat(`2026-01-${String(i + 1).padStart(2, '0')}T00:00:00.000Z`));
    }

    const lus = stockage.lireResultats();
    assert.equal(lus.length, MAX_RESULTATS);
    assert.equal(lus[0]?.completedAt, '2026-01-04T00:00:00.000Z');
    assert.equal(lus.at(-1)?.completedAt, '2026-01-15T00:00:00.000Z');
  });

  it('rend false quand le quota refuse l’écriture, sans lever', () => {
    const brut: StockageBrut = {
      getItem: () => null,
      setItem: () => {
        throw new DOMException('QuotaExceededError');
      },
      removeItem: () => undefined,
    };

    assert.equal(creerStockage(brut).ajouterResultat(resultat('2026-01-01T00:00:00.000Z')), false);
  });
});

describe('disponibilité du stockage', () => {
  it('reconnaît un stockage qui fonctionne, sans laisser de trace', () => {
    const brut = stockageFactice();
    const stockage = creerStockage(brut);

    assert.equal(stockage.disponible(), true);
    assert.deepEqual([...brut.donnees.keys()], [], 'la clé d’épreuve est restée');
  });

  it('reconnaît un stockage qui lève à l’écriture, comme Safari en navigation privée', () => {
    // Le piège : l'objet existe, la lecture marche, et seule l'écriture lève.
    // Tester sa seule présence mentirait à l'utilisateur.
    const brut: StockageBrut = {
      getItem: () => null,
      setItem: () => {
        throw new DOMException('QuotaExceededError');
      },
      removeItem: () => undefined,
    };

    assert.equal(creerStockage(brut).disponible(), false);
  });

  it('reconnaît l’absence totale de stockage', () => {
    assert.equal(creerStockage(null).disponible(), false);
  });
});

describe('stockage indisponible', () => {
  it('fonctionne en dégradé quand il n’y a pas de stockage du tout', () => {
    const stockage = creerStockage(null);

    assert.equal(stockage.ecrireSession(SESSION), false);
    assert.equal(stockage.lireSession(), null);
    assert.deepEqual(stockage.lireResultats(), []);
    assert.equal(stockage.ajouterResultat(resultat('2026-01-01T00:00:00.000Z')), false);
    assert.doesNotThrow(() => stockage.effacerSession());
  });
});
