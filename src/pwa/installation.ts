/*
  Bouton Installer (FRONT.md §9) : l'événement `beforeinstallprompt` est capté au
  chargement, conservé, et déclenché seulement si l'utilisateur appuie sur le
  bouton — qui n'apparaît pas du tout quand l'événement n'est jamais venu (iOS,
  application déjà installée). Un bouton Installer qui ne fait rien est pire que
  pas de bouton.
*/

export type EvenementInstallation = Event & {
  prompt(): Promise<void>;
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

export type CibleDEvenements = Pick<EventTarget, 'addEventListener'>;

export type IssueDInstallation = 'installee' | 'refusee' | 'indisponible';

export type CaptureurDInstallation = {
  /** Vrai seulement si le navigateur a proposé l'installation et qu'elle n'a pas encore eu lieu. */
  disponible(): boolean;
  proposer(): Promise<IssueDInstallation>;
};

export function creerCaptureurDInstallation(cible: CibleDEvenements): CaptureurDInstallation {
  let capte: EvenementInstallation | null = null;

  cible.addEventListener('beforeinstallprompt', (evenement) => {
    // Sans cela, Chrome affiche sa propre invite au moment qu'il choisit, et le
    // bouton de la page de résultat n'a plus rien à déclencher.
    evenement.preventDefault();
    capte = evenement as EvenementInstallation;
  });

  cible.addEventListener('appinstalled', () => {
    capte = null;
  });

  return {
    disponible: () => capte !== null,

    async proposer() {
      const evenement = capte;

      if (!evenement) return 'indisponible';

      // L'événement ne se rejoue pas : une fois consommé, il est jeté, que
      // l'utilisateur accepte ou refuse.
      capte = null;

      await evenement.prompt();
      const { outcome } = await evenement.userChoice;

      return outcome === 'accepted' ? 'installee' : 'refusee';
    },
  };
}

let instance: CaptureurDInstallation | null = null;

/**
 * Le captureur de l'application, construit au premier appel — que `main.ts` fait
 * au démarrage, avant tout rendu : l'événement arrive bien avant que
 * l'utilisateur n'atteigne la page de résultat, et il ne se rejoue pas.
 *
 * Paresseux à dessein : importer ce module ne doit toucher à aucun objet global,
 * sans quoi il ne serait pas testable hors navigateur.
 */
export function installation(): CaptureurDInstallation {
  instance ??= creerCaptureurDInstallation(window);
  return instance;
}
