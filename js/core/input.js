/**
 * Gestion du clavier.
 * Deux schémas de bindings (joueur 1 / joueur 2) plus des touches système.
 * On utilise e.code (position physique de la touche) : KeyW = Z sur un clavier AZERTY.
 */

const BINDINGS = [
  {
    up: ['KeyW'],
    down: ['KeyS'],
    left: ['KeyA'],
    right: ['KeyD'],
    fire: ['Space'],
    grenade: ['ShiftLeft'],
  },
  {
    up: ['ArrowUp'],
    down: ['ArrowDown'],
    left: ['ArrowLeft'],
    right: ['ArrowRight'],
    fire: ['Enter'],
    grenade: ['ShiftRight'],
  },
];

const SYSTEM_KEYS = {
  pause: ['KeyP'],
  mute: ['KeyM'],
  startSolo: ['Digit1'],
  startCoop: ['Digit2'],
  confirm: ['Enter', 'Space'],
};

const ALL_GAME_CODES = new Set([
  ...BINDINGS.flatMap((b) => Object.values(b).flat()),
  ...Object.values(SYSTEM_KEYS).flat(),
]);

export class Input {
  /** @param {{addEventListener: Function}} target cible d'écoute (window dans le navigateur) */
  constructor(target) {
    this.target = target;
    this.downCodes = new Set(); // touches maintenues
    this.pressedCodes = new Set(); // touches enfoncées depuis la dernière frame

    target.addEventListener('keydown', (event) => {
      if (ALL_GAME_CODES.has(event.code)) event.preventDefault();
      if (event.repeat) return;
      this.downCodes.add(event.code);
      this.pressedCodes.add(event.code);
    });
    target.addEventListener('keyup', (event) => this.downCodes.delete(event.code));
    target.addEventListener('blur', () => this.downCodes.clear());
  }

  /** Vrai tant que la touche d'action est maintenue pour ce joueur. */
  down(playerIndex, action) {
    return BINDINGS[playerIndex][action].some((code) => this.downCodes.has(code));
  }

  /** Vrai une seule fois par appui (tir de grenade, pause, etc.). */
  pressed(playerIndex, action) {
    return BINDINGS[playerIndex][action].some((code) => this.pressedCodes.has(code));
  }

  /** Touche système pressée depuis la dernière frame. */
  pressedSystem(action) {
    return SYSTEM_KEYS[action].some((code) => this.pressedCodes.has(code));
  }

  /** À appeler à la fin de chaque frame pour vider les appuis ponctuels. */
  endFrame() {
    this.pressedCodes.clear();
  }
}
