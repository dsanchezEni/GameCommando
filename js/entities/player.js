import { Entity } from './entity.js';
import { BULLET, PLAYER, PLAYER_COLORS, VIEW } from '../config.js';
import { clamp } from '../core/utils.js';
import { drawSprite, playerSprite } from '../render/sprites.js';
import { Bullet } from './bullet.js';
import { Grenade } from './grenade.js';

/**
 * Joueur contrôlé au clavier. Se déplace dans les 8 directions, tire dans la
 * direction du dernier déplacement, lance des grenades limitées.
 */
export class Player extends Entity {
  constructor(x, y, index, input, audio) {
    super(x, y, PLAYER.W, PLAYER.H);
    this.index = index;
    this.input = input;
    this.audio = audio;
    this.lives = PLAYER.START_LIVES;
    this.grenades = PLAYER.START_GRENADES;
    this.score = 0;
    this.cooldown = 0;
    this.invuln = 0;
    this.facing = { x: 0, y: -1 };
  }

  get active() {
    return this.alive && this.lives > 0;
  }

  update(dt, game) {
    if (!this.active) return;
    const p = this.index;

    let dx = (this.input.down(p, 'right') ? 1 : 0) - (this.input.down(p, 'left') ? 1 : 0);
    let dy = (this.input.down(p, 'down') ? 1 : 0) - (this.input.down(p, 'up') ? 1 : 0);
    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      this.facing = { x: dx, y: dy };
    }
    this.x += dx * PLAYER.SPEED * dt;
    this.y += dy * PLAYER.SPEED * dt;

    const cam = game.camera;
    this.x = clamp(this.x, cam.x + 2, cam.x + VIEW.W - this.w - 2);
    this.y = clamp(this.y, cam.y + 12, cam.y + VIEW.H - this.h - 2);

    this.cooldown -= dt;
    this.invuln -= dt;

    if (this.input.down(p, 'fire') && this.cooldown <= 0) {
      this.cooldown = PLAYER.FIRE_COOLDOWN;
      game.addEntity(
        new Bullet(this.cx + this.facing.x * 8, this.cy + this.facing.y * 8,
          this.facing.x * BULLET.PLAYER_SPEED, this.facing.y * BULLET.PLAYER_SPEED, 'player', this.index,
          PLAYER_COLORS[this.index])
      );
      this.audio.ensure();
      this.audio.shoot();
    }

    if (this.input.pressed(p, 'grenade') && this.grenades > 0) {
      this.grenades--;
      game.addEntity(new Grenade(this.cx, this.cy, this.facing.x, this.facing.y, this.index));
    }
  }

  /** Inflige un coup ; gère vies et invulnérabilité temporaire. */
  hurt(game) {
    if (!this.active || this.invuln > 0) return;
    this.lives--;
    this.invuln = PLAYER.INVULN_TIME;
    this.audio.hit();
    if (this.lives <= 0) this.alive = false;
  }

  render(ctx, camera) {
    if (!this.active) return;
    if (this.invuln > 0 && Math.floor(this.invuln * 10) % 2 === 0) return; // clignotement
    drawSprite(ctx, playerSprite(this.index), Math.round(camera.toScreenX(this.x)), Math.round(camera.toScreenY(this.y)));
  }
}
