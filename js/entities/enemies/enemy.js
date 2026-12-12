import { Entity } from '../entity.js';
import { Bullet } from '../bullet.js';
import { BULLET } from '../../config.js';
import { nearestAlive } from '../../core/utils.js';
import { Explosion } from '../explosion.js';

/**
 * Base commune aux ennemis.
 *
 * Ajoute à Entity : des points de vie, une valeur de score, un flash blanc
 * quand l'ennemi est touché, et la gestion de la mort (explosion + points
 * crédités au tireur). Le drapeau `isEnemy` permet à Game de distinguer les
 * ennemis des balles (qui partagent la faction 'enemy').
 */
export class Enemy extends Entity {
  constructor(x, y, w, h, hp, scoreValue) {
    super(x, y, w, h);
    this.faction = 'enemy';
    this.isEnemy = true;
    this.hp = hp;
    this.maxHp = hp;       // mémorisé pour la barre de vie du boss
    this.scoreValue = scoreValue;
    this.flash = 0;        // durée restante du flash de dégât
  }

  /**
   * Inflige des dégâts à l'ennemi. À 0 HP : mort, explosion visuelle,
   * crédit du score au joueur `ownerIndex`, et si c'est le boss,
   * déclenchement de la fin de niveau.
   */
  hit(damage, game, ownerIndex = -1) {
    this.hp -= damage;
    this.flash = 0.08;
    if (this.hp <= 0) {
      this.alive = false;
      game.addEntity(new Explosion(this.cx, this.cy));
      game.audio.explosion();
      const player = game.players[ownerIndex];
      if (player) player.score += this.scoreValue;
      game.maybeDropPickup(this.cx, this.cy); // chance de lâcher un bonus
      if (this.isBoss) game.onBossDefeated();
    }
  }

  /**
   * Tire une balle ennemie aimed vers le joueur actif le plus proche.
   * Ne tire pas s'il ne reste aucun joueur en vie.
   */
  shootAtPlayer(game, speed = BULLET.ENEMY_SPEED) {
    const target = nearestAlive(this, game.players.filter((pl) => pl.active));
    if (!target) return;
    // La difficulté agit aussi sur la vitesse des balles ennemies.
    const effectiveSpeed = speed * (game.options?.difficulty?.bullet ?? 1);
    const dx = target.cx - this.cx;
    const dy = target.cy - this.cy;
    const len = Math.hypot(dx, dy) || 1;
    game.addEntity(new Bullet(this.cx, this.cy, (dx / len) * effectiveSpeed, (dy / len) * effectiveSpeed, 'enemy'));
    game.audio.enemyShoot();
  }

  /** Flash blanc de dégâts (sinon le rendu spécifique est géré par les sous-classes). */
  render(ctx, camera) {
    if (this.flash > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(camera.toScreenX(this.x), camera.toScreenY(this.y), this.w, this.h);
    }
  }
}
