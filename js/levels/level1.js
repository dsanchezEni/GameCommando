import { VIEW } from '../config.js';
import { pack } from './level.js';

/**
 * Niveau 1 : la jungle (thème du jeu original).
 * Vagues mixtes de soldats, coureurs et tourelles, boss hélicoptère (60 HP).
 * Chaque spawn : [y monde, type, x, entry?]
 */
export const LEVEL1 = {
  name: 'JUNGLE',
  theme: 'jungle',
  height: VIEW.H * 7,
  scrollSpeed: 30,
  bossHp: 60,
  // Thème musical : La mineur, 96 BPM (numéros MIDI, 0 = silence)
  music: {
    tempo: 96,
    bass: [45, 0, 45, 0, 48, 0, 45, 0, 43, 0, 43, 0, 50, 0, 48, 0],
    lead: [57, 0, 55, 0, 52, 0, 55, 0, 57, 0, 60, 0, 58, 0, 55, 0],
  },
  spawns: pack([
    [40, 'soldier', 60], [170, 'soldier', 140], [300, 'soldier', 30],
    [200, 'soldier', 200], [330, 'soldier', 30], [460, 'soldier', 210],
    [590, 'soldier', 120], [700, 'soldier', 40], [820, 'soldier', 200],
    [280, 'runner', 220], [520, 'runner', 20], [760, 'runner', 230], [950, 'runner', 110],
    [420, 'turret', 60, 'ground'], [640, 'turret', 180, 'ground'], [880, 'turret', 120, 'ground'],
    [1010, 'tank', 120],
    [520, 'bunker', 128, 'ground'],
  ]),
};
