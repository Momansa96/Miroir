import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { decouperEnLignes, phraseDeCarte } from '../card.ts';
import { moyenDePartage, nomDeFichier, partagerLaCarte, type CapacitesDePartage } from '../partager.ts';

/** Mesure factice : un caractère vaut dix unités, la largeur devient comptable. */
const mesurer = (texte: string) => texte.length * 10;

/** Un fichier suffit ici : rien de ce qui est testé ne lit son contenu. */
const CARTE = { name: 'miroir-test.png', type: 'image/png' } as File;

describe('découpage du titre', () => {
  it('coupe aux espaces sans dépasser la largeur', () => {
    const lignes = decouperEnLignes('Le bâtisseur prudent du quartier', 200, mesurer);

    assert.deepEqual(lignes, ['Le bâtisseur prudent', 'du quartier']);
    for (const ligne of lignes) assert.ok(mesurer(ligne) <= 200, `ligne trop large : ${ligne}`);
  });

  it('laisse un mot plus long que la ligne déborder seul, plutôt que de le couper', () => {
    // Un mot coupé au milieu d'une syllabe est illisible en vignette ; un
    // débordement se voit et se corrige à la rédaction.
    assert.deepEqual(decouperEnLignes('anticonstitutionnellement', 100, mesurer), [
      'anticonstitutionnellement',
    ]);
  });

  it('ne rend aucune ligne vide', () => {
    assert.deepEqual(decouperEnLignes('  deux   espaces  ', 300, mesurer), ['deux espaces']);
  });
});

describe('choix du moyen de partage', () => {
  it('prend le partage natif quand le navigateur sait joindre un fichier', () => {
    const capacites: CapacitesDePartage = { share: async () => undefined, canShare: () => true };

    assert.equal(moyenDePartage(capacites, CARTE), 'natif');
  });

  it('se replie quand share existe mais ne sait pas joindre de fichier', () => {
    // Le cas réel : plusieurs navigateurs exposent share sans accepter files.
    const capacites: CapacitesDePartage = { share: async () => undefined, canShare: () => false };

    assert.equal(moyenDePartage(capacites, CARTE), 'telechargement');
  });

  it('se replie quand le navigateur ne connaît pas du tout le partage', () => {
    assert.equal(moyenDePartage({}, CARTE), 'telechargement');
  });
});

describe('partage de la carte', () => {
  it('passe le fichier au partage natif', async () => {
    let recu: File[] | undefined;
    const capacites: CapacitesDePartage = {
      canShare: () => true,
      share: async (donnees) => void (recu = donnees.files),
    };

    assert.equal(await partagerLaCarte(CARTE, 'Le bâtisseur prudent', capacites), 'partage');
    assert.deepEqual(recu, [CARTE]);
  });

  it('télécharge quand le navigateur ne sait pas partager de fichier', async () => {
    const telecharges: File[] = [];

    const issue = await partagerLaCarte(CARTE, 'Titre', {}, (fichier) => void telecharges.push(fichier));

    assert.equal(issue, 'telecharge');
    assert.deepEqual(telecharges, [CARTE]);
  });

  it('se replie sur le téléchargement quand le partage natif échoue vraiment', async () => {
    const telecharges: File[] = [];
    const capacites: CapacitesDePartage = {
      canShare: () => true,
      share: async () => {
        throw new Error('la cible de partage a refusé le fichier');
      },
    };

    const issue = await partagerLaCarte(CARTE, 'Titre', capacites, (f) => void telecharges.push(f));

    assert.equal(issue, 'telecharge');
    assert.deepEqual(telecharges, [CARTE]);
  });

  it('ne télécharge rien quand l’utilisateur ferme la feuille de partage', async () => {
    const abandon = new Error('fermé');
    abandon.name = 'AbortError';

    const capacites: CapacitesDePartage = {
      canShare: () => true,
      share: async () => {
        throw abandon;
      },
    };

    const telecharges: File[] = [];

    assert.equal(
      await partagerLaCarte(CARTE, 'Titre', capacites, (f) => void telecharges.push(f)),
      'annule',
    );
    assert.deepEqual(telecharges, [], 'un téléchargement non demandé a été déclenché');
  });
});

describe('nom du fichier téléchargé', () => {
  it('se retrouve dans une liste de téléchargements', () => {
    assert.equal(nomDeFichier('Le Bâtisseur prudent'), 'miroir-le-batisseur-prudent.png');
  });

  it('survit à un titre sans aucun caractère utilisable', () => {
    assert.equal(nomDeFichier('!!! ???'), 'miroir-profil.png');
  });
});

describe('phrase-clé de la carte', () => {
  it('ne garde que la première phrase de la liaison', () => {
    // Six lignes de texte sont illisibles dans une vignette de discussion.
    const liaison =
      'Tu évites de regarder et tu te condamnes d’éviter, ce qui coûte deux fois. La dépense calme la voix quelques heures, puis la voix revient.';

    assert.equal(
      phraseDeCarte(liaison),
      'Tu évites de regarder et tu te condamnes d’éviter, ce qui coûte deux fois.',
    );
  });

  it('rend le texte entier quand il ne compte qu’une phrase', () => {
    assert.equal(phraseDeCarte('Une seule phrase, sans suite.'), 'Une seule phrase, sans suite.');
  });
});
