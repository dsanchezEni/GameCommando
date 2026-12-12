import { Enemy } from './enemy.js';
import { JEEP, SCORES, VIEW } from '../../config.js';
import { SPRITES, drawSprite } from '../../render/sprites.js';

/**
 * Jeep ennemie : véhicule rapide qui entre par le haut en zigzag
 * (mouvement sinusoïdal horizontal) et tire des balles aimed
 * à intervalle aléatoire. Assez fragile (4 HP).
 */
export class Jeep extends Enemy {
  constructor(x, y) {
    // Centré horizontalement sur x, positionné en haut de sa hitbox.
    super(x - JEEP.W / 2, y, JEEP.W, JEEP.H, JEEP.HP, SCORES.jeep);
    this.speed = JEEP.SPEED;
    this.t = Math.random() * Math.PI * 2; // phase aléatoire du zigzag
    this.shootTimer = JEEP.FIRE_INTERVAL[0];
  }

  update(dt, game) {
    this.t += dt;
    this.y -= this.speed * dt; // descend (vers le bas de l'écran)
    this.x += Math.sin(this.t * 2.2) * JEEP.WOBBLE * dt; // trajectoire en zigzag
    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      const [min, max] = JEEP.FIRE_INTERVAL;
      this.shootTimer = min + Math.random() * (max - min);
      this.shootAtPlayer(game, JEEP.BULLET_SPEED);
    }
    this.flash = Math.max(0, this.flash - dt);
    // Supprimé quand il sort par le bas de l'écran.
    if (game.camera.toScreenY(this.y) > VIEW.H + 20) this.alive = false;
  }

  render(ctx, camera) {
    if (this.flash > 0) return super.render(ctx, camera);
    drawSprite(ctx, SPRITES.jeep, Math.round(camera.toScreenX(this.x)), Math.round(camera.toScreenY(this.y)));
  }
}
