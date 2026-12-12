import { Entity } from './entity.js';
import { BULLET, PLAYER, PLAYER_COLORS, VIEW } from '../config.js';
import { clamp } from '../core/utils.js';
import { drawSprite, playerSprite } from '../render/sprites.js';
import { Bullet } from './bullet.js';
import { Grenade } from './grenade.js';

/**
 * Joueur contrôlé au clavier.
 *
 * - déplacement dans les 8 directions, limité au viewport de la caméra
 * - tir dans la direction du dernier déplacement (haut par défaut)
 * - grenades en quantité limitée, lancées dans la même direction
 * - 3 vies, invulnérabilité temporaire (clignotement) après chaque coup
 */
export class Player extends Entity {
  /**
   * @param index 0 = joueur 1 (ZQSD...), 1 = joueur 2 (flèches...)
   * @param input instance de Input partagée
   * @param audio instance de Audio partagée
   */
  constructor(x, y, index, input, audio) {
    super(x, y, PLAYER.W, PLAYER.H);
    this.index = index;
    this.input = input;
    this.audio = audio;
    this.lives = PLAYER.START_LIVES;
    this.grenades = PLAYER.START_GRENADES;
    this.score = 0;
    this.cooldown = 0;   // temps restant avant de pouvoir retirer
    this.invuln = 0;     // temps d'invulnérabilité restant
    // y monde croissant = vers le HAUT de l'écran : facing "haut" = +y
    this.facing = { x: 0, y: 1 }; // direction du tir / des grenades
  }

  /** Un joueur est "actif" s'il est vivant et a encore des vies. */
  get active() {
    return this.alive && this.lives > 0;
  }

  update(dt, game) {
    if (!this.active) return;
    const p = this.index;

    // --- Déplacement : somme des directions pressées, normalisée ---
    // (axe monde inversé : "haut" = +y, car y=0 est en bas du niveau)
    let dx = (this.input.down(p, 'right') ? 1 : 0) - (this.input.down(p, 'left') ? 1 : 0);
    let dy = (this.input.down(p, 'up') ? 1 : 0) - (this.input.down(p, 'down') ? 1 : 0);
    if (dx !== 0 || dy !== 0) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;
      this.facing = { x: dx, y: dy }; // on mémorise la direction du mouvement
    }
    this.x += dx * PLAYER.SPEED * dt;
    this.y += dy * PLAYER.SPEED * dt;

    // Le joueur reste dans le viewport (la caméra défile, pas lui).
    // Marge de 12 px en haut pour laisser la barre HUD visible.
    const cam = game.camera;
    this.x = clamp(this.x, cam.x + 2, cam.x + VIEW.W - this.w - 2);
    this.y = clamp(this.y, cam.y + 12, cam.y + VIEW.H - this.h - 2);

    this.cooldown -= dt;
    this.invuln -= dt;

    // --- Tir (maintenu = tir automatique tant que le cooldown est écoulé) ---
    if (this.input.down(p, 'fire') && this.cooldown <= 0) {
      this.cooldown = PLAYER.FIRE_COOLDOWN;
      game.addEntity(
        new Bullet(this.cx + this.facing.x * 8, this.cy + this.facing.y * 8,
          this.facing.x * BULLET.PLAYER_SPEED, this.facing.y * BULLET.PLAYER_SPEED,
          'player', this.index, PLAYER_COLORS[this.index])
      );
      this.audio.ensure(); // réveille le contexte audio au premier geste
      this.audio.shoot();
    }

    // --- Grenade (appui ponctuel, stock limité) ---
    if (this.input.pressed(p, 'grenade') && this.grenades > 0) {
      this.grenades--;
      game.addEntity(new Grenade(this.cx, this.cy, this.facing.x, this.facing.y, this.index));
    }
  }

  /**
   * Inflige un coup au joueur : perd une vie et devient invulnérable
   * temporairement. À 0 vie, le joueur est retiré du jeu.
   */
  hurt(game) {
    if (!this.active || this.invuln > 0) return;
    this.lives--;
    this.invuln = PLAYER.INVULN_TIME;
    this.audio.hit();
    if (this.lives <= 0) this.alive = false;
  }

  render(ctx, camera) {
    if (!this.active) return;
    // Clignotement pendant l'invulnérabilité : une frame sur deux.
    if (this.invuln > 0 && Math.floor(this.invuln * 10) % 2 === 0) return;
    drawSprite(ctx, playerSprite(this.index), Math.round(camera.toScreenX(this.x)), Math.round(camera.toScreenY(this.y)));
  }
}
