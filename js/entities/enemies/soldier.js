import { Enemy } from './enemy.js';
import { SCORES } from '../../config.js';
import { SPRITES, drawSprite } from '../../render/sprites.js';

/**
 * Soldat de base : entre par le haut du niveau, avance lentement vers le bas
 * et tire périodiquement sur le joueur.
 */
export class Soldier extends Enemy {
  constructor(x, y) {
    super(x, y, 10, 12, 2, SCORES.soldier);
    this.speed = 26;
    this.shootTimer = 1 + Math.random() * 1.5;
  }

  update(dt, game) {
    this.y += this.speed * dt;
    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      this.shootTimer = 1.6 + Math.random() * 1.2;
      this.shootAtPlayer(game);
    }
    this.flash = Math.max(0, this.flash - dt);
    if (game.camera.toScreenY(this.y) > 200) this.alive = false; // sorti par le bas
  }

  render(ctx, camera) {
    if (this.flash > 0) return super.render(ctx, camera);
    drawSprite(ctx, SPRITES.soldier, Math.round(camera.toScreenX(this.x)), Math.round(camera.toScreenY(this.y)));
  }
}
