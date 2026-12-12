import { Entity } from '../entity.js';
import { Bullet } from '../bullet.js';
import { BULLET } from '../../config.js';
import { nearestAlive } from '../../core/utils.js';
import { Explosion } from '../explosion.js';

/**
 * Base commune aux ennemis : points de vie, score, mort avec explosion,
 * et tir aimed vers le joueur le plus proche.
 */
export class Enemy extends Entity {
  constructor(x, y, w, h, hp, scoreValue) {
    super(x, y, w, h);
    this.faction = 'enemy';
    this.isEnemy = true;
    this.hp = hp;
    this.maxHp = hp;
    this.scoreValue = scoreValue;
    this.flash = 0;
  }

  /** Inflige des dégâts ; la mort déclenche une explosion et crédite le tireur. */
  hit(damage, game, ownerIndex = -1) {
    this.hp -= damage;
    this.flash = 0.08;
    if (this.hp <= 0) {
      this.alive = false;
      game.addEntity(new Explosion(this.cx, this.cy));
      game.audio.explosion();
      const player = game.players[ownerIndex];
      if (player) player.score += this.scoreValue;
      if (this.isBoss) game.onBossDefeated();
    }
  }

  /** Tire une balle enemie dirigée vers le joueur le plus proche. */
  shootAtPlayer(game, speed = BULLET.ENEMY_SPEED) {
    const target = nearestAlive(this, game.players.filter((pl) => pl.active));
    if (!target) return;
    const dx = target.cx - this.cx;
    const dy = target.cy - this.cy;
    const len = Math.hypot(dx, dy) || 1;
    game.addEntity(new Bullet(this.cx, this.cy, (dx / len) * speed, (dy / len) * speed, 'enemy'));
    game.audio.enemyShoot();
  }

  render(ctx, camera) {
    if (this.flash > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(camera.toScreenX(this.x), camera.toScreenY(this.y), this.w, this.h);
    }
  }
}
