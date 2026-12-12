import { VIEW } from '../config.js';
import { pack } from './level.js';

/**
 * Niveau 4 : la base militaire.
 * Niveau plus long (8 écrans), assaut mixte soutenu avec jeeps et tanks
 * qui défendent la base.
 * Boss : 120 HP.
 */
export const LEVEL4 = {
  name: 'BASE MILITAIRE',
  theme: 'base',
  height: VIEW.H * 8,
  scrollSpeed: 36,
  bossHp: 120,
  // Thème musical : Sol mineur martial, 128 BPM
  music: {
    tempo: 128,
    bass: [43, 0, 43, 0, 46, 0, 43, 0, 41, 0, 41, 0, 48, 0, 46, 0],
    lead: [55, 0, 53, 0, 50, 0, 53, 0, 55, 0, 58, 0, 56, 0, 53, 0],
  },
  spawns: pack([
    [50, 'soldier', 60], [110, 'runner', 190], [170, 'soldier', 130],
    [240, 'turret', 50, 'ground'], [300, 'runner', 30], [360, 'soldier', 210],
    [430, 'runner', 120], [490, 'soldier', 40], [550, 'turret', 190, 'ground'],
    [620, 'soldier', 100], [680, 'runner', 220], [740, 'soldier', 60],
    [820, 'turret', 130, 'ground'], [880, 'runner', 40], [940, 'soldier', 180],
    [1010, 'soldier', 90], [1070, 'runner', 150], [1130, 'turret', 60, 'ground'],
    [1200, 'soldier', 30], [1260, 'soldier', 220],
    [380, 'jeep', 100], [920, 'tank', 150], [1240, 'jeep', 40],
    [520, 'bunker', 128, 'ground'], [1000, 'bunker', 60, 'ground'],
  ]),
};
