import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  creerCaptureurDInstallation,
  type CibleDEvenements,
  type EvenementInstallation,
} from '../installation.ts';

/** Cible factice : elle garde les écouteurs et permet de rejouer un événement. */
function cibleFactice() {
  const ecouteurs = new Map<string, ((evenement: Event) => void)[]>();

  const cible: CibleDEvenements = {
    addEventListener: (type, ecouteur) => {
      const liste = ecouteurs.get(type) ?? [];
      liste.push(ecouteur as (evenement: Event) => void);
      ecouteurs.set(type, liste);
    },
  };

  return {
    cible,
    emettre(type: string, evenement: Event) {
      for (const ecouteur of ecouteurs.get(type) ?? []) ecouteur(evenement);
    },
  };
}

function evenementFactice(reponse: 'accepted' | 'dismissed') {
  let defautEmpeche = false;
  let invites = 0;

  const evenement = {
    preventDefault: () => void (defautEmpeche = true),
    prompt: async () => void (invites += 1),
    userChoice: Promise.resolve({ outcome: reponse }),
  } as unknown as EvenementInstallation;

  return {
    evenement,
    get defautEmpeche() {
      return defautEmpeche;
    },
    get invites() {
      return invites;
    },
  };
}

describe('captureur d’installation', () => {
  it('n’offre rien tant que le navigateur n’a rien proposé', async () => {
    // Le cas d'iOS et d'une application déjà installée : le bouton ne doit pas
    // apparaître du tout.
    const { cible } = cibleFactice();
    const captureur = creerCaptureurDInstallation(cible);

    assert.equal(captureur.disponible(), false);
    assert.equal(await captureur.proposer(), 'indisponible');
  });

  it('retient l’événement et empêche l’invite spontanée du navigateur', () => {
    const { cible, emettre } = cibleFactice();
    const captureur = creerCaptureurDInstallation(cible);
    const factice = evenementFactice('accepted');

    emettre('beforeinstallprompt', factice.evenement);

    assert.equal(factice.defautEmpeche, true, 'sans preventDefault, le navigateur invite quand il veut');
    assert.equal(captureur.disponible(), true);
  });

  it('déclenche l’invite au moment où l’utilisateur le demande, et une seule fois', async () => {
    const { cible, emettre } = cibleFactice();
    const captureur = creerCaptureurDInstallation(cible);
    const factice = evenementFactice('accepted');

    emettre('beforeinstallprompt', factice.evenement);

    assert.equal(await captureur.proposer(), 'installee');
    assert.equal(factice.invites, 1);

    // L'événement ne se rejoue pas : une deuxième demande n'a plus rien à ouvrir.
    assert.equal(captureur.disponible(), false);
    assert.equal(await captureur.proposer(), 'indisponible');
    assert.equal(factice.invites, 1);
  });

  it('rend « refusee » quand l’utilisateur décline, et n’offre plus rien', async () => {
    const { cible, emettre } = cibleFactice();
    const captureur = creerCaptureurDInstallation(cible);

    emettre('beforeinstallprompt', evenementFactice('dismissed').evenement);

    assert.equal(await captureur.proposer(), 'refusee');
    assert.equal(captureur.disponible(), false);
  });

  it('oublie l’événement une fois l’application installée', () => {
    const { cible, emettre } = cibleFactice();
    const captureur = creerCaptureurDInstallation(cible);

    emettre('beforeinstallprompt', evenementFactice('accepted').evenement);
    emettre('appinstalled', new Event('appinstalled'));

    assert.equal(captureur.disponible(), false);
  });
});
