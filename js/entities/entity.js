/**
 * Classe de base de tout objet du monde (joueurs, ennemis, projectiles...).
 *
 * Une entité possède une position (x, y) et une taille (w, h) exprimées en
 * coordonnées monde, une vélocité, et un drapeau `alive` : les entités mortes
 * sont retirées de la liste par le ramasse-miettes de Game.
 */
export class Entity {
  constructor(x, y, w, h) {
    this.x = x;       // coin haut-gauche, en pixels monde
    this.y = y;
    this.w = w;       // largeur de la hitbox
    this.h = h;       // hauteur de la hitbox
    this.vx = 0;      // vélocité horizontale (px/s)
    this.vy = 0;      // vélocité verticale (px/s)
    this.alive = true; // false = à supprimer à la fin de la frame
  }

  /** Abscisse du centre de l'entité (utile pour les tirs aimed). */
  get cx() {
    return this.x + this.w / 2;
  }

  /** Ordonnée du centre de l'entité. */
  get cy() {
    return this.y + this.h / 2;
  }

  /**
   * Mise à jour logique de l'entité.
   * @param {number} dt temps écoulé en secondes (toujours STEP)
   * @param {import('../core/game.js').Game} game contexte du jeu
   */
  update(dt, game) {}

  /**
   * Dessin de l'entité. Reçoit la caméra pour convertir les coordonnées
   * monde en coordonnées écran.
   * @param {CanvasRenderingContext2D} ctx
   * @param {import('../core/camera.js').Camera} camera
   */
  render(ctx, camera) {}

  /**
   * Collision AABB (Axis-Aligned Bounding Box) : vrai si les deux hitboxes
   * rectangulaires se chevauchent.
   */
  overlaps(other) {
    return (
      this.x < other.x + other.w &&
      this.x + this.w > other.x &&
      this.y < other.y + other.h &&
      this.y + this.h > other.y
    );
  }
}
