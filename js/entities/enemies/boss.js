import { Enemy } from './enemy.js';
import { VIEW, SCORES, BULLET } from '../../config.js';
import { SPRITES, drawSprite } from '../../render/sprites.js';
import { Bullet } from '../bullet.js';

/**
 * Boss de fin de niveau : hélicoptère qui entre par le haut, se déplace
 * latéralement en sinusoïde et tire des salves aimed + des bombes lentes.
 */
export class Boss extends Enemy {
  constructor(x, y, hp = 60) {
    super(x, y, 24, 12, hp, SCORES.boss);
    this.isBoss = true;
    this.baseY = y;
    this.t = 0;
    this.shootTimer = 1.2;
    this.bombTimer = 2.2;
  }

  update(dt, game) {
    this.t += dt;
    // entrée en scène puis vol stationnaire sinusoïdal
    const targetY = game.camera.y + 34;
    this.y += (targetY - this.y) * Math.min(1, dt * 2);
    this.x = VIEW.W / 2 - this.w / 2 + Math.sin(this.t * 1.6) * 70;

    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      this.shootTimer = 0.9;
      this.shootAtPlayer(game, BULLET.ENEMY_SPEED + 30);
    }

    this.bombTimer -= dt;
    if (this.bombTimer <= 0) {
      this.bombTimer = 2.4;
      game.addEntity(new Bullet(this.cx, this.y + this.h, 0, 55, 'enemy'));
    }
    this.flash = Math.max(0, this.flash - dt);
  }

  render(ctx, camera) {
    if (this.flash > 0) return super.render(ctx, camera);
    drawSprite(ctx, SPRITES.heli, Math.round(camera.toScreenX(this.x)), Math.round(camera.toScreenY(this.y)));
  }
}
