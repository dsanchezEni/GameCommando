import { Enemy } from './enemy.js';
import { VIEW, SCORES, BULLET } from '../../config.js';
import { SPRITES, drawSprite } from '../../render/sprites.js';
import { Bullet } from '../bullet.js';

/**
 * Boss de fin de niveau : hélicoptère.
 *
 * Il entre par le haut quand la caméra atteint la fin du niveau, puis vole
 * en stationnaire avec un mouvement sinusoïdal latéral. Deux attaques :
 * - des salves aimed sur le joueur le plus proche
 * - des bombes qui tombent lentement à la verticale
 * Ses points de vie varient selon le niveau (paramètre hp).
 */
export class Boss extends Enemy {
  constructor(x, y, hp = 60) {
    super(x, y, 24, 12, hp, SCORES.boss);
    this.isBoss = true; // protégé des dégâts de contact suicidaires
    this.t = 0;         // temps écoulé, pour le mouvement sinusoïdal
    this.shootTimer = 1.2;
    this.bombTimer = 2.2;
  }

  update(dt, game) {
    this.t += dt;
    // Phase d'entrée : descente vers sa hauteur de vol (près du haut de
    // l'écran), puis vol sinusoïdal. Axe monde inversé : haut = y grand.
    const targetY = game.camera.y + VIEW.H - 34;
    this.y += (targetY - this.y) * Math.min(1, dt * 2); // easing doux
    this.x = VIEW.W / 2 - this.w / 2 + Math.sin(this.t * 1.6) * 70;

    // Attaque 1 : tir aimed régulier.
    this.shootTimer -= dt;
    if (this.shootTimer <= 0) {
      this.shootTimer = 0.9;
      this.shootAtPlayer(game, BULLET.ENEMY_SPEED + 30);
    }

    // Attaque 2 : bombe lâchée à la verticale (lente).
    this.bombTimer -= dt;
    if (this.bombTimer <= 0) {
      this.bombTimer = 2.4;
      game.addEntity(new Bullet(this.cx, this.y + this.h, 0, 55, 'enemy'));
    }
    this.flash = Math.max(0, this.flash - dt);
  }

  render(ctx, camera) {
    if (this.flash > 0) return super.render(ctx, camera);
    drawSprite(ctx, SPRITES.heli, Math.round(camera.toScreenX(this.x)), Math.round(camera.toScreenY(this.y)));
  }
}
