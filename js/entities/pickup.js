import { Entity } from './entity.js';
import { PICKUP, VIEW } from '../config.js';

/**
 * Pickups : bonus lâchés par les ennemis à leur mort (probabilité PICKUP.CHANCE).
 *
 * Trois types :
 * - 'score'   : +500 points (le plus fréquent)
 * - 'grenade' : +3 grenades (plafonné à MAX_GRENADES)
 * - 'life'    : +1 vie (le plus rare)
 *
 * Le pickup tombe lentement depuis la position de l'ennemi mort, avec un
 * léger flottement horizontal, et est ramassé au contact d'un joueur.
 */

/** Types de pickups existants. */
export const PICKUP_KINDS = ['score', 'grenade', 'life'];

/** Tire un type de pickup aléatoire, pondéré (la vie reste rare). */
export function randomPickupKind() {
  const r = Math.random();
  if (r < PICKUP.LIFE_WEIGHT) return 'life';
  if (r < 0.55) return 'grenade';
  return 'score';
}

export class Pickup extends Entity {
  constructor(x, y, kind) {
    super(x - PICKUP.W / 2, y - PICKUP.H / 2, PICKUP.W, PICKUP.H); // centré sur (x, y)
    this.kind = kind;
    this.vy = PICKUP.FALL_SPEED;
    this.isPickup = true; // drapeau utilisé par Game pour filtrer les pickups
    this.wobble = Math.random() * Math.PI * 2; // phase du flottement
  }

  update(dt, game) {
    this.y += this.vy * dt;
    this.wobble += dt * 3;
    this.x += Math.sin(this.wobble) * 6 * dt; // dérive latérale douce
    // Supprimé quand il sort par le bas de l'écran.
    if (game.camera.toScreenY(this.y) > VIEW.H + 10) this.alive = false;
  }

  /** Applique l'effet du pickup au joueur qui le ramasse. */
  applyTo(player) {
    if (this.kind === 'score') {
      player.score += PICKUP.SCORE_VALUE;
    } else if (this.kind === 'grenade') {
      player.grenades = Math.min(PICKUP.MAX_GRENADES, player.grenades + PICKUP.GRENADE_AMOUNT);
    } else if (this.kind === 'life') {
      player.lives = Math.min(PICKUP.MAX_LIVES, player.lives + 1);
    }
  }

  render(ctx, camera) {
    const x = Math.round(camera.toScreenX(this.x));
    const y = Math.round(camera.toScreenY(this.y));
    const colors = { score: '#ffe066', grenade: '#7ec850', life: '#ff5252' };
    const letters = { score: '$', grenade: 'G', life: 'V' };
    // Boîte noire bordée, fond coloré selon le type, lettre au centre.
    ctx.fillStyle = '#000';
    ctx.fillRect(x - 1, y - 1, this.w + 2, this.h + 2);
    ctx.fillStyle = colors[this.kind];
    ctx.fillRect(x, y, this.w, this.h);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 7px monospace';
    ctx.textBaseline = 'top';
    ctx.fillText(letters[this.kind], x + 2, y + 1);
  }
}
