import { Enemy } from './enemy.js';
import { SCORES } from '../../config.js';
import { SPRITES, drawSprite } from '../../render/sprites.js';

/**
 * Tourelle fixe posée au sol ('ground') : ne se déplace pas, tire fréquemment
 * des balles aimed un peu plus rapides. Plus résistante (5 HP).
 */
export class Turret extends Enemy {
  constructor(x, y) {
    super(x, y, 12, 10, 5, SCORES.turret);
    this.shootTimer = 0.8 + Math.random() * 0.8;
  }

  update(dt, game) {
    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      this.shootTimer = 1.1 + Math.random() * 0.6;
      this.shootAtPlayer(game, 110); // balles un peu plus rapides
    }
    this.flash = Math.max(0, this.flash - dt);
  }

  render(ctx, camera) {
    if (this.flash > 0) return super.render(ctx, camera);
    drawSprite(ctx, SPRITES.turret, Math.round(camera.toScreenX(this.x)), Math.round(camera.toScreenY(this.y)));
  }
}
