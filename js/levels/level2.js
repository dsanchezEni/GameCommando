import { VIEW } from '../config.js';
import { pack } from './level.js';

/**
 * Niveau 2 : le désert.
 * Défilement un peu plus rapide, plus de coureurs, tourelles sur le sable
 * et jeeps qui foncent en zigzag.
 * Boss : 80 HP.
 */
export const LEVEL2 = {
  name: 'DESERT',
  theme: 'desert',
  height: VIEW.H * 7,
  scrollSpeed: 32,
  bossHp: 80,
  // Thème musical : Ré, ambiance phrygienne, 112 BPM
  music: {
    tempo: 112,
    bass: [50, 0, 50, 0, 53, 0, 50, 0, 48, 0, 48, 0, 55, 0, 53, 0],
    lead: [62, 0, 61, 0, 65, 0, 62, 0, 60, 0, 62, 0, 65, 0, 67, 0],
  },
  spawns: pack([
    [50, 'soldier', 40], [120, 'runner', 200], [180, 'soldier', 120],
    [240, 'runner', 30], [300, 'soldier', 200], [360, 'runner', 100],
    [420, 'soldier', 60], [460, 'turret', 180, 'ground'], [520, 'runner', 220],
    [580, 'soldier', 140], [640, 'runner', 40], [700, 'turret', 60, 'ground'],
    [760, 'soldier', 200], [820, 'runner', 120], [880, 'soldier', 60],
    [940, 'runner', 170], [1000, 'turret', 120, 'ground'],
    [340, 'jeep', 60], [740, 'jeep', 170], [1080, 'jeep', 100],
    [540, 'bunker', 40, 'ground'], [980, 'bunker', 200, 'ground'],
  ]),
};
