import { Enemy } from './enemy.js';
import { SCORES } from '../../config.js';
import { SPRITES, drawSprite } from '../../render/sprites.js';
import { nearestAlive } from '../../core/utils.js';

/**
 * Coureur : fonce rapidement vers le joueur le plus proche, sans tirer.
 * Dangereux au contact (comme tous les ennemis au corps-à-corps).
 */
export class Runner extends Enemy {
  constructor(x, y) {
    super(x, y, 10, 12, 1, SCORES.runner); // 1 HP
    this.speed = 62; // px/s, bien plus rapide qu'un soldat
  }

  update(dt, game) {
    const target = nearestAlive(this, game.players.filter((pl) => pl.active));
    if (target) {
      // Déplacement direct vers la cible, normalisé.
      const dx = target.cx - this.cx;
      const dy = target.cy - this.cy;
      const len = Math.hypot(dx, dy) || 1;
      this.x += (dx / len) * this.speed * dt;
      this.y += (dy / len) * this.speed * dt;
    }
    this.flash = Math.max(0, this.flash - dt);
    if (game.camera.toScreenY(this.y) > 200) this.alive = false;
  }

  render(ctx, camera) {
    if (this.flash > 0) return super.render(ctx, camera);
    drawSprite(ctx, SPRITES.runner, Math.round(camera.toScreenX(this.x)), Math.round(camera.toScreenY(this.y)));
  }
}
