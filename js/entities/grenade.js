import { Entity } from './entity.js';
import { GRENADE } from '../config.js';
import { SPRITES, drawSprite } from '../render/sprites.js';
import { Explosion } from './explosion.js';

/** Grenade lancée par un joueur : fuse puis explosion de zone. */
export class Grenade extends Entity {
  constructor(x, y, dirX, dirY, ownerIndex) {
    super(x - GRENADE.W / 2, y - GRENADE.H / 2, GRENADE.W, GRENADE.H);
    const len = Math.hypot(dirX, dirY) || 1;
    this.vx = (dirX / len) * GRENADE.SPEED;
    this.vy = (dirY / len) * GRENADE.SPEED;
    this.fuse = GRENADE.FUSE;
    this.ownerIndex = ownerIndex;
  }

  update(dt, game) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.fuse -= dt;
    if (this.fuse <= 0) {
      this.alive = false;
      game.addEntity(new Explosion(this.cx, this.cy));
      game.damageArea(this.cx, this.cy, GRENADE.RADIUS, GRENADE.DAMAGE, this.ownerIndex);
      game.audio.explosion();
    }
  }

  render(ctx, camera) {
    drawSprite(ctx, SPRITES.grenade, Math.round(camera.toScreenX(this.x)), Math.round(camera.toScreenY(this.y)));
  }
}
