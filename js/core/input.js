/**
 * Gestion du clavier.
 *
 * Deux schémas de bindings (joueur 1 / joueur 2) plus des touches système.
 * On utilise e.code (position physique de la touche) et non e.key :
 * ainsi KeyW correspond à la touche Z d'un clavier AZERTY, ce qui rend le
 * jeu jouable indifféremment en AZERTY ou QWERTY.
 *
 * Deux types de lecture :
 * - down()    : vrai tant que la touche est maintenue (déplacement, tir auto)
 * - pressed() : vrai une seule fois par appui (grenade, pause, validation)
 */

/** Bindings des deux joueurs. Chaque action accepte plusieurs codes. */
const BINDINGS = [
  {
    // Joueur 1 : ZQSD (ou WASD en QWERTY), Espace, Maj gauche
    up: ['KeyW'],
    down: ['KeyS'],
    left: ['KeyA'],
    right: ['KeyD'],
    fire: ['Space'],
    grenade: ['ShiftLeft'],
  },
  {
    // Joueur 2 : flèches, Entrée, Maj droite
    up: ['ArrowUp'],
    down: ['ArrowDown'],
    left: ['ArrowLeft'],
    right: ['ArrowRight'],
    fire: ['Enter'],
    grenade: ['ShiftRight'],
  },
];

/** Touches système (indépendantes des joueurs). */
const SYSTEM_KEYS = {
  pause: ['KeyP'],
  mute: ['KeyM'],
  startSolo: ['Digit1'],
  startCoop: ['Digit2'],
  options: ['Digit3', 'KeyO'],
  confirm: ['Enter', 'Space'],
  back: ['Escape'],
};

/** Ensemble de tous les codes interceptés (pour preventDefault). */
const ALL_GAME_CODES = new Set([
  ...BINDINGS.flatMap((b) => Object.values(b).flat()),
  ...Object.values(SYSTEM_KEYS).flat(),
]);

export class Input {
  /**
   * @param {{addEventListener: Function}} target cible d'écoute
   *        (window dans le navigateur, bouchon dans les tests)
   */
  constructor(target) {
    this.target = target;
    this.downCodes = new Set();    // touches actuellement maintenues
    this.pressedCodes = new Set(); // touches enfoncées depuis la dernière frame

    target.addEventListener('keydown', (event) => {
      // On bloque le comportement par défaut des touches du jeu
      // (ex : Espace qui ferait défiler la page).
      if (ALL_GAME_CODES.has(event.code)) event.preventDefault();
      if (event.repeat) return; // on ignore les auto-repeat du clavier
      this.downCodes.add(event.code);
      this.pressedCodes.add(event.code);
    });
    target.addEventListener('keyup', (event) => this.downCodes.delete(event.code));
    // Si la fenêtre perd le focus, on relâche tout (évite les touches "fantômes").
    target.addEventListener('blur', () => this.downCodes.clear());
  }

  /** Vrai tant que la touche d'action est maintenue pour ce joueur. */
  down(playerIndex, action) {
    return BINDINGS[playerIndex][action].some((code) => this.downCodes.has(code));
  }

  /** Vrai une seule fois par appui (grenade, changement de lettre, etc.). */
  pressed(playerIndex, action) {
    return BINDINGS[playerIndex][action].some((code) => this.pressedCodes.has(code));
  }

  /** Touche système pressée depuis la dernière frame. */
  pressedSystem(action) {
    return SYSTEM_KEYS[action].some((code) => this.pressedCodes.has(code));
  }

  /** À appeler à la fin de chaque frame : vide les appuis ponctuels. */
  endFrame() {
    this.pressedCodes.clear();
  }
}
