import { VIEW, SCROLL_TRIGGER } from '../config.js';

/**
 * Caméra à défilement vertical piloté par le joueur (style Commando).
 *
 * Nouveau repère : l'axe vertical du monde est inversé par rapport à l'écran —
 * y = 0 en BAS du niveau, et y augmente vers le HAUT du niveau. La caméra
 * démarre en bas (y = 0) et remonte (y augmente) quand un joueur actif
 * atteint la ligne de déclenchement SCROLL_TRIGGER en haut de l'écran.
 *
 * Visuellement : quand le joueur monte, le décor défile vers le BAS de
 * l'écran et le contenu nouveau arrive par le HAUT (sens « progression vers
 * le haut », comme dans Commando). En fin de niveau, la caméra se verrouille
 * (lock) en haut pour le combat de boss.
 */
export class Camera {
  /** @param {number} worldHeight hauteur totale du niveau en pixels monde */
  constructor(worldHeight) {
    this.x = 0;
    this.y = 0; // position caméra = coordonnées monde du BAS du viewport (0 = bas du niveau)
    this.worldHeight = worldHeight;
    // Position maximale : le haut du niveau coïncide avec le haut de l'écran.
    this.maxY = Math.max(0, worldHeight - VIEW.H);
    this.locked = false;
  }

  /**
   * Fait remonter la caméra (y augmente) si le joueur le plus haut de l'écran
   * est au-dessus de la ligne de déclenchement. Sans dépasser le haut du niveau.
   * @param players joueurs actifs du moment
   */
  updateFollow(dt, scrollSpeed, players) {
    if (this.locked || players.length === 0) return;
    const topScreenY = Math.min(...players.map((p) => this.toScreenY(p.y)));
    if (topScreenY < SCROLL_TRIGGER) {
      this.y = Math.min(this.y + scrollSpeed * dt, this.maxY);
    }
  }

  /** Verrouille la caméra en haut du niveau (combat de boss). */
  lock() {
    this.locked = true;
    this.y = this.maxY;
  }

  /** Vrai quand la caméra a atteint le haut du niveau. */
  get atEnd() {
    return this.y >= this.maxY;
  }

  /**
   * Convertit une coordonnée monde Y (0 = bas du niveau) en coordonnée écran Y
   * (0 = haut de l'écran) : screenY = VIEW.H - (worldY - camY).
   */
  toScreenY(worldY) {
    return VIEW.H - (worldY - this.y);
  }

  /** Convertit une coordonnée monde X en coordonnée écran X. */
  toScreenX(worldX) {
    return worldX - this.x;
  }
}
