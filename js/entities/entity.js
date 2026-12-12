/**
 * Classe de base de tout objet du monde (joueurs, ennemis, projectiles...).
 * Coordonnées en pixels monde ; le rendu reçoit la caméra pour la conversion écran.
 */
export class Entity {
  constructor(x, y, w, h) {
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.vx = 0;
    this.vy = 0;
    this.alive = true;
  }

  get cx() {
    return this.x + this.w / 2;
  }

  get cy() {
    return this.y + this.h / 2;
  }

  /** @param {number} dt secondes écoulées @param {import('../core/game.js').Game} game */
  update(dt, game) {}

  /** @param {CanvasRenderingContext2D} ctx @param {import('../core/camera.js').Camera} camera */
  render(ctx, camera) {}

  /** Collision AABB. */
  overlaps(other) {
    return (
      this.x < other.x + other.w &&
      this.x + this.w > other.x &&
      this.y < other.y + other.h &&
      this.y + this.h > other.y
    );
  }
}
