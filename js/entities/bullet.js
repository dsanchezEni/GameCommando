import { Entity } from './entity.js';
import { BULLET, COLORS, VIEW } from '../config.js';

/**
 * Projectile (balle de joueur ou d'ennemi).
 *
 * `faction` vaut 'player' ou 'enemy' et détermine contre qui la balle
 * collisionne. `ownerIndex` mémorise quel joueur a tiré, pour attribuer
 * les points au bon joueur. `color` permet de teinter la balle dans la
 * couleur du joueur en mode coop.
 */
export class Bullet extends Entity {
  constructor(x, y, vx, vy, faction, ownerIndex = -1, color = null) {
    super(x - BULLET.W / 2, y - BULLET.H / 2, BULLET.W, BULLET.H); // centré sur (x, y)
    this.vx = vx;
    this.vy = vy;
    this.faction = faction;
    this.ownerIndex = ownerIndex;
    this.damage = BULLET.DAMAGE;
    this.isBullet = true; // drapeau utilisé par Game pour filtrer les projectiles
    this.color = color;   // teinte propre au joueur (coop), null = couleur par défaut
  }

  update(dt, game) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    // Supprime la balle dès qu'elle sort du viewport (avec une petite marge).
    const marge = 8;
    if (
      this.x < game.camera.x - marge ||
      this.x > game.camera.x + VIEW.W + marge ||
      this.y < game.camera.y - marge ||
      this.y > game.camera.y + VIEW.H + marge
    ) {
      this.alive = false;
    }
  }

  render(ctx, camera) {
    ctx.fillStyle = this.color || (this.faction === 'player' ? COLORS.playerBullet : COLORS.enemyBullet);
    ctx.fillRect(camera.toScreenX(this.x), camera.toScreenY(this.y), this.w, this.h);
  }
}
