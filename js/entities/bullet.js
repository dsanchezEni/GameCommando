import { Entity } from './entity.js';
import { BULLET, COLORS, VIEW } from '../config.js';

/**
 * Projectile. `faction` vaut 'player' ou 'enemy' et `ownerIndex` mémorise
 * quel joueur a tiré (pour l'attribution des points).
 */
export class Bullet extends Entity {
  constructor(x, y, vx, vy, faction, ownerIndex = -1, color = null) {
    super(x - BULLET.W / 2, y - BULLET.H / 2, BULLET.W, BULLET.H);
    this.vx = vx;
    this.vy = vy;
    this.faction = faction;
    this.ownerIndex = ownerIndex;
    this.damage = BULLET.DAMAGE;
    this.isBullet = true;
    this.color = color; // teinte propre au joueur (coop), null = couleur par défaut
  }

  update(dt, game) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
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
