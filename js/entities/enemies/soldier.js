import { Enemy } from './enemy.js';
import { SCORES } from '../../config.js';
import { SPRITES, drawSprite } from '../../render/sprites.js';

/**
 * Soldat de base : entre par le haut du niveau, avance lentement vers le bas
 * et tire périodiquement (à intervalle aléatoire) sur le joueur le plus proche.
 * Il est retiré s'il sort par le bas de l'écran.
 */
export class Soldier extends Enemy {
  constructor(x, y) {
    super(x, y, 10, 12, 2, SCORES.soldier); // 2 HP
    this.speed = 26; // px/s
    this.shootTimer = 1 + Math.random() * 1.5; // premier tir entre 1 et 2,5 s
  }

  update(dt, game) {
    this.y -= this.speed * dt; // descend dans le monde (vers le bas de l'écran)
    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      this.shootTimer = 1.6 + Math.random() * 1.2; // tir suivant dans 1,6 à 2,8 s
      this.shootAtPlayer(game);
    }
    this.flash = Math.max(0, this.flash - dt);
    if (game.camera.toScreenY(this.y) > 200) this.alive = false; // sorti par le bas
  }

  render(ctx, camera) {
    if (this.flash > 0) return super.render(ctx, camera); // flash blanc si touché
    drawSprite(ctx, SPRITES.soldier, Math.round(camera.toScreenX(this.x)), Math.round(camera.toScreenY(this.y)));
  }
}
