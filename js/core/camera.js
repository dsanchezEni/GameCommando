import { VIEW } from '../config.js';

/**
 * Caméra à défilement vertical : le monde défile vers le bas,
 * le joueur reste dans le viewport. La caméra se verrouille en fin de niveau
 * pour laisser place au boss.
 */
export class Camera {
  /** @param {number} worldHeight hauteur totale du niveau en pixels monde */
  constructor(worldHeight) {
    this.x = 0;
    this.y = 0;
    this.worldHeight = worldHeight;
    this.maxY = Math.max(0, worldHeight - VIEW.H);
    this.locked = false;
  }

  update(dt, scrollSpeed) {
    if (this.locked) return;
    this.y = Math.min(this.y + scrollSpeed * dt, this.maxY);
  }

  lock() {
    this.locked = true;
    this.y = this.maxY;
  }

  get atEnd() {
    return this.y >= this.maxY;
  }

  /** Convertit une coordonnée monde Y en coordonnée écran Y. */
  toScreenY(worldY) {
    return worldY - this.y;
  }

  toScreenX(worldX) {
    return worldX - this.x;
  }
}
