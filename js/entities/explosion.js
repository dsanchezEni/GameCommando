import { Entity } from './entity.js';
import { EXPLOSION } from '../config.js';

/** Explosion visuelle (les dégâts sont appliqués par Game.damageArea). */
export class Explosion extends Entity {
  constructor(x, y) {
    super(x, y, 0, 0);
    this.age = 0;
    this.duration = EXPLOSION.DURATION;
    this.maxRadius = EXPLOSION.MAX_RADIUS;
  }

  update(dt) {
    this.age += dt;
    if (this.age >= this.duration) this.alive = false;
  }

  render(ctx, camera) {
    const t = this.age / this.duration;
    const r = Math.max(1, this.maxRadius * t);
    const sx = camera.toScreenX(this.x);
    const sy = camera.toScreenY(this.y);
    ctx.globalAlpha = 1 - t;
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff5252';
    ctx.beginPath();
    ctx.arc(sx, sy, r * 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}
