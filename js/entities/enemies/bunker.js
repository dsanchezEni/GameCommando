import { Enemy } from './enemy.js';
import { BUNKER, SCORES } from '../../config.js';
import { SPRITES, drawSprite } from '../../render/sprites.js';

/**
 * Bunker destructible : fortification fixe posée au sol ('ground'),
 * entourée de sacs de sable. Il tire des balles aimed à intervalle aléatoire
 * et peut être détruit par les tirs des joueurs et les grenades (BUNKER.HP
 * points de vie). Contrairement aux ennemis mobiles, il ne se sacrifie pas
 * au contact avec un joueur (flag isBunker).
 */
export class Bunker extends Enemy {
  constructor(x, y) {
    // Centré horizontalement sur x, posé au sol à la position y.
    super(x - BUNKER.W / 2, y, BUNKER.W, BUNKER.H, BUNKER.HP, SCORES.bunker);
    this.isBunker = true;
    this.shootTimer = BUNKER.FIRE_INTERVAL[0];
  }

  update(dt, game) {
    // Immobile : seul le tir périodique et le flash de dégâts évoluent.
    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      const [min, max] = BUNKER.FIRE_INTERVAL;
      this.shootTimer = min + Math.random() * (max - min);
      this.shootAtPlayer(game, BUNKER.BULLET_SPEED);
    }
    this.flash = Math.max(0, this.flash - dt);
  }

  render(ctx, camera) {
    if (this.flash > 0) return super.render(ctx, camera);
    drawSprite(ctx, SPRITES.bunker, Math.round(camera.toScreenX(this.x)), Math.round(camera.toScreenY(this.y)));
  }
}
