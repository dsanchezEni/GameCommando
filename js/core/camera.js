import { VIEW } from '../config.js';

/**
 * Caméra à défilement vertical : le monde défile vers le bas à vitesse
 * constante et le joueur reste dans le viewport. En fin de niveau, la caméra
 * se verrouille (lock) pour laisser place au combat de boss.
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

  /** Avance la caméra vers le bas, sans dépasser la fin du niveau. */
  update(dt, scrollSpeed) {
    if (this.locked) return;
    this.y = Math.min(this.y + scrollSpeed * dt, this.maxY);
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
