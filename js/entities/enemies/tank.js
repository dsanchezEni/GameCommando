import { Enemy } from './enemy.js';
import { TANK, SCORES, VIEW } from '../../config.js';
import { SPRITES, drawSprite } from '../../render/sprites.js';
import { Bullet } from '../bullet.js';
import { nearestAlive } from '../../core/utils.js';

/**
 * Tank ennemi : véhicule lourd et lent, très résistant (12 HP).
 * Tire des salves en éventail de 3 balles centrées sur le joueur le plus
 * proche (angle balayé de ±TANK.SPREAD radians).
 */
export class Tank extends Enemy {
  constructor(x, y) {
    super(x - TANK.W / 2, y, TANK.W, TANK.H, TANK.HP, SCORES.tank);
    this.speed = TANK.SPEED;
    this.shootTimer = TANK.FIRE_INTERVAL[0];
  }

  update(dt, game) {
    this.y -= this.speed * dt; // avance droit vers le bas de l'écran, lentement
    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      const [min, max] = TANK.FIRE_INTERVAL;
      this.shootTimer = min + Math.random() * (max - min);
      this.fireSpread(game);
    }
    this.flash = Math.max(0, this.flash - dt);
    if (game.camera.toScreenY(this.y) > VIEW.H + 20) this.alive = false;
  }

  /** Salve de 3 balles en éventail autour de la direction du joueur ciblé. */
  fireSpread(game) {
    const target = nearestAlive(this, game.players.filter((pl) => pl.active));
    if (!target) return;
    const base = Math.atan2(target.cy - this.cy, target.cx - this.cx);
    for (const offset of [-TANK.SPREAD, 0, TANK.SPREAD]) {
      const a = base + offset;
      game.addEntity(
        new Bullet(this.cx, this.cy, Math.cos(a) * TANK.BULLET_SPEED, Math.sin(a) * TANK.BULLET_SPEED, 'enemy')
      );
    }
    game.audio.enemyShoot();
  }

  render(ctx, camera) {
    if (this.flash > 0) return super.render(ctx, camera);
    drawSprite(ctx, SPRITES.tank, Math.round(camera.toScreenX(this.x)), Math.round(camera.toScreenY(this.y)));
  }
}
