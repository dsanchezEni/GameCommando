import { VIEW, SCROLL_TRIGGER } from '../config.js';

/**
 * Caméra à défilement vertical piloté par le joueur (style Commando) :
 * l'écran remonte uniquement quand un joueur actif atteint la ligne de
 * déclenchement SCROLL_TRIGGER en haut du viewport. En fin de niveau, la
 * caméra se verrouille (lock) pour laisser place au combat de boss.
 *
 * Coordonnées : le monde a des coordonnées absolues (y = 0 en haut du niveau),
 * l'écran s'obtient par soustraction de la position caméra.
 */
export class Camera {
  /** @param {number} worldHeight hauteur totale du niveau en pixels monde */
  constructor(worldHeight) {
    this.x = 0;
    this.y = 0;
    this.worldHeight = worldHeight;
    // Position maximale : le bas du niveau coïncide avec le bas de l'écran.
    this.maxY = Math.max(0, worldHeight - VIEW.H);
    this.locked = false;
  }

  /**
   * Fait remonter la caméra si le joueur le plus haut est au-dessus de la
   * ligne de déclenchement. Sans dépasser la fin du niveau.
   * @param players joueurs actifs du moment
   */
  updateFollow(dt, scrollSpeed, players) {
    if (this.locked || players.length === 0) return;
    const topScreenY = Math.min(...players.map((p) => this.toScreenY(p.y)));
    if (topScreenY < SCROLL_TRIGGER) {
      this.y = Math.min(this.y + scrollSpeed * dt, this.maxY);
    }
  }

  /** Verrouille la caméra en fin de niveau (combat de boss). */
  lock() {
    this.locked = true;
    this.y = this.maxY;
  }

  /** Vrai quand la caméra a atteint la fin du niveau. */
  get atEnd() {
    return this.y >= this.maxY;
  }

  /** Convertit une coordonnée monde Y en coordonnée écran Y. */
  toScreenY(worldY) {
    return worldY - this.y;
  }

  /** Convertit une coordonnée monde X en coordonnée écran X. */
  toScreenX(worldX) {
    return worldX - this.x;
  }
}
