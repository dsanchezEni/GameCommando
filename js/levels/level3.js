import { VIEW } from '../config.js';
import { pack } from './level.js';

/**
 * Niveau 3 : la ville.
 * Soldats en rangs (plusieurs au même y), tourelles postées entre les blocs,
 * jeeps dans les rues et un tank.
 * Boss : 100 HP.
 */
export const LEVEL3 = {
  name: 'CITY',
  theme: 'city',
  height: VIEW.H * 7,
  scrollSpeed: 34,
  bossHp: 100,
  spawns: pack([
    [40, 'soldier', 30], [40, 'soldier', 120], [40, 'soldier', 210],
    [160, 'soldier', 70], [160, 'soldier', 180],
    [280, 'turret', 40, 'ground'], [300, 'runner', 220],
    [420, 'soldier', 30], [420, 'soldier', 220],
    [540, 'turret', 200, 'ground'], [560, 'soldier', 120],
    [680, 'runner', 40], [680, 'runner', 200],
    [800, 'soldier', 60], [800, 'soldier', 160], [860, 'turret', 120, 'ground'],
    [980, 'soldier', 100], [1040, 'runner', 30],
    [380, 'jeep', 200], [920, 'tank', 60],
    [460, 'bunker', 128, 'ground'], [900, 'bunker', 40, 'ground'],
  ]),
};
