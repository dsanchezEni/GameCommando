import { Entity } from './entity.js';
import { EXPLOSION } from '../config.js';

/**
 * Explosion visuelle (cercle qui grandit et s'estompe).
 * Les dégâts, eux, sont appliqués une seule fois par Game.damageArea au
 * moment de la détonation : cette entité n'est donc que de l'animation.
 */
export class Explosion extends Entity {
  constructor(x, y) {
    super(x, y, 0, 0);
    this.age = 0;                  // temps écoulé depuis le début
    this.duration = EXPLOSION.DURATION;
    this.maxRadius = EXPLOSION.MAX_RADIUS;
  }

  update(dt) {
    this.age += dt;
    if (this.age >= this.duration) this.alive = false; // fin de l'animation
  }

  render(ctx, camera) {
    const t = this.age / this.duration;      // progression 0 -> 1
    const r = Math.max(1, this.maxRadius * t);
    const sx = camera.toScreenX(this.x);
    const sy = camera.toScreenY(this.y);
    // Cercle extérieur orangé qui pâlit, cœur rouge plus petit.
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
