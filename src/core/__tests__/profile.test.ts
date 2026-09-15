import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';
import { TOUS_LES_AXES, posturesDe } from '../axes.ts';
import { cleDeTitre, couplesDeTitres, verifierConseils, verifierProfils } from '../content-check.ts';
import { conseilPour, construireSynthese, dansUnMois } from '../profile.ts';
import type { Axe, ContenuConseils, ContenuProfils } from '../types.ts';

function lireContenu<T>(nom: string): T {
  const chemin = fileURLToPath(new URL(`../../content/${nom}.json`, import.meta.url));
  return JSON.parse(readFileSync(chemin, 'utf-8')) as T;
}

const PROFILS = lireContenu<ContenuProfils>('profiles');
const CONSEILS = lireContenu<ContenuConseils>('advice');

/** Les 64 combinaisons de postures : 4 par axe, trois axes. */
function toutesLesCombinaisons(): Record<Axe, string>[] {
  const combinaisons: Record<Axe, string>[] = [];

  for (const money of posturesDe('money')) {
    for (const social of posturesDe('social')) {
      for (const self of posturesDe('self')) {
        combinaisons.push({ money, social, self });
      }
    }
  }

  return combinaisons;
}

describe('contenu de la synthèse', () => {
  it('accepte profiles.json et advice.json livrés', () => {
    assert.deepEqual(verifierProfils(PROFILS), []);
    assert.deepEqual(verifierConseils(CONSEILS), []);
  });

  it('refuse un deux-points dans un texte lu par l’utilisateur', () => {
    // Règle de style tenue par le contrôle, pas par la mémoire : le deux-points
    // fait lire une interface comme une notice.
    const casse = structuredClone(PROFILS) as unknown as { facets: Record<string, Record<string, string>> };
    (casse.facets.money as Record<string, string>).steady = 'Une phrase avec un deux-points : voilà.';

    assert.match(verifierProfils(casse).join(' | '), /contient un deux-points/);
  });

  it('refuse le retour d’un texte bouchon', () => {
    const casse = structuredClone(CONSEILS) as unknown as { fallback: Record<string, string> };
    casse.fallback.dodger = 'Bouchon — conseil de repli.';

    assert.match(verifierConseils(casse).join(' | '), /est resté un texte bouchon/);
  });

  it('n’a plus aucun texte bouchon dans les 50 textes de la synthèse', () => {
    const tous = [
      ...Object.values(PROFILS.facets).flatMap((postures) => Object.values(postures)),
      ...Object.values(PROFILS.titles).flatMap((entree) => [entree.title, entree.link]),
      PROFILS.followUp,
      ...CONSEILS.tensions.map((tension) => tension.advice),
      ...Object.values(CONSEILS.fallback),
    ];

    assert.equal(tous.length, 12 + 32 + 1 + 18 + 4);
    assert.deepEqual(tous.filter((texte) => /bouchon/i.test(texte)), []);
  });

  it('refuse une facette manquante', () => {
    const casse = structuredClone(PROFILS) as unknown as { facets: Record<string, Record<string, string>> };
    delete casse.facets.money?.dodger;

    assert.match(verifierProfils(casse).join(' | '), /facette manquante pour money \/ dodger/);
  });

  it('refuse un couple de titres manquant', () => {
    const casse = structuredClone(PROFILS) as unknown as { titles: Record<string, unknown> };
    delete casse.titles['judge+dodger'];

    assert.match(verifierProfils(casse).join(' | '), /titre manquant pour judge\+dodger/);
  });

  it('refuse une phrase de suivi sans le jeton de date', () => {
    const casse = { ...PROFILS, followUp: 'Reviens dans un mois.' };

    assert.match(verifierProfils(casse).join(' | '), /jeton \{date\}/);
  });

  it('refuse une tension sans condition, qui masquerait toutes les suivantes', () => {
    const casse = structuredClone(CONSEILS) as unknown as { tensions: { when: Record<string, string> }[] };
    (casse.tensions[0] as { when: Record<string, string> }).when = {};

    assert.match(verifierConseils(casse).join(' | '), /n'a aucune condition/);
  });

  it('refuse une tension citant une posture qui n’existe pas', () => {
    const casse = structuredClone(CONSEILS) as unknown as { tensions: { when: Record<string, string> }[] };
    (casse.tensions[0] as { when: Record<string, string> }).when = { money: 'radin' };

    assert.match(verifierConseils(casse).join(' | '), /posture inconnue de money \(radin\)/);
  });

  it('refuse un conseil de repli manquant', () => {
    const casse = structuredClone(CONSEILS) as unknown as { fallback: Record<string, string> };
    delete casse.fallback.steady;

    assert.match(verifierConseils(casse).join(' | '), /repli manquant pour la posture d'argent steady/);
  });
});

describe('conseil', () => {
  it('rend la première tension qui s’applique, pas une suivante', () => {
    // dodger + judge est la première règle du fichier ; elle doit gagner même
    // quand une règle plus bas s'applique aussi.
    const conseil = conseilPour({ money: 'dodger', social: 'torn', self: 'judge' }, CONSEILS);

    assert.equal(conseil.origine, 'tension');
    assert.equal(conseil.cle, CONSEILS.tensions[0]?.id);
  });

  it('se replie sur la posture d’argent quand aucune tension ne s’applique', () => {
    const inerte: ContenuConseils = { ...CONSEILS, tensions: [] };
    const conseil = conseilPour({ money: 'guardian', social: 'secure', self: 'anchored' }, inerte);

    assert.equal(conseil.origine, 'repli');
    assert.equal(conseil.cle, 'guardian');
    assert.equal(conseil.texte, CONSEILS.fallback.guardian);
  });

  it('lève si même le repli manque, au lieu de rendre un conseil vide', () => {
    const sansRepli: ContenuConseils = { ...CONSEILS, tensions: [], fallback: {} };

    assert.throws(
      () => conseilPour({ money: 'steady', social: 'secure', self: 'anchored' }, sansRepli),
      /aucun conseil de repli/,
    );
  });
});

describe('les 64 combinaisons', () => {
  it('rendent toutes les cinq blocs, non vides', () => {
    const combinaisons = toutesLesCombinaisons();
    assert.equal(combinaisons.length, 64);

    for (const postures of combinaisons) {
      const synthese = construireSynthese(postures, PROFILS, CONSEILS, new Date('2026-09-15T10:00:00.000Z'));
      const situe = JSON.stringify(postures);

      assert.ok(synthese.titre.trim(), `titre vide pour ${situe}`);
      assert.equal(synthese.facettes.length, TOUS_LES_AXES.length, `facettes incomplètes pour ${situe}`);
      for (const facette of synthese.facettes) {
        assert.ok(facette.texte.trim(), `facette ${facette.axe} vide pour ${situe}`);
      }
      assert.ok(synthese.liaison.trim(), `liaison vide pour ${situe}`);
      assert.ok(synthese.conseil.texte.trim(), `conseil vide pour ${situe}`);
      assert.ok(synthese.suivi.trim(), `suivi vide pour ${situe}`);
    }
  });

  it('rendent toutes un conseil, même privées de toutes les tensions', () => {
    const inerte: ContenuConseils = { ...CONSEILS, tensions: [] };

    for (const postures of toutesLesCombinaisons()) {
      assert.ok(conseilPour(postures, inerte).texte.trim(), `conseil vide pour ${JSON.stringify(postures)}`);
    }
  });

  it('déclenchent chaque tension au moins une fois', () => {
    // Une tension placée après une règle plus générale ne sort jamais : le
    // texte est écrit, personne ne le lit, et rien ne le signale. L'ordre du
    // fichier étant la règle d'évaluation, ce test est le seul garde-fou.
    const declenchees = new Set(
      toutesLesCombinaisons()
        .map((postures) => conseilPour(postures, CONSEILS))
        .filter((conseil) => conseil.origine === 'tension')
        .map((conseil) => conseil.cle),
    );

    const jamais = CONSEILS.tensions.filter((tension) => !declenchees.has(tension.id)).map((t) => t.id);

    assert.deepEqual(jamais, [], `tensions jamais atteintes : ${jamais.join(', ')}`);
  });

  it('ne laissent aucune posture d’argent guardian tomber sur le repli', () => {
    // Décision du 2026-09-15 : guardian tombait sur le repli huit fois sur
    // seize, plus que toute autre posture d'argent.
    const replis = toutesLesCombinaisons()
      .filter((postures) => postures.money === 'guardian')
      .map((postures) => conseilPour(postures, CONSEILS))
      .filter((conseil) => conseil.origine === 'repli');

    assert.equal(replis.length, 0);
  });

  it('couvrent exactement les seize couples de titres', () => {
    const couples = new Set(toutesLesCombinaisons().map(cleDeTitre));

    assert.deepEqual([...couples].sort(), [...couplesDeTitres()].sort());
  });
});

describe('suivi à un mois', () => {
  it('propose le même quantième le mois suivant', () => {
    assert.equal(dansUnMois(new Date(2026, 8, 15)), '15 octobre 2026');
  });

  it('ramène un 31 à la fin d’un mois plus court, sans sauter un mois', () => {
    // Sans la correction, le 31 janvier donnerait le 3 mars.
    assert.equal(dansUnMois(new Date(2026, 0, 31)), '28 février 2026');
  });

  it('passe l’année', () => {
    assert.equal(dansUnMois(new Date(2026, 11, 20)), '20 janvier 2027');
  });
});
