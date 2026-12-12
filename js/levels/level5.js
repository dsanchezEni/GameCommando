import { VIEW } from '../config.js';
import { pack } from './level.js';

/**
 * Niveau 5 : les cols enneigés.
 * Beaucoup de coureurs rapides, tourelles disséminées dans la neige,
 * jeeps fonçant dans les virages et un tank lourd.
 * Boss : 150 HP.
 */
export const LEVEL5 = {
  name: 'NEIGE',
  theme: 'snow',
  height: VIEW.H * 8,
  scrollSpeed: 38,
  bossHp: 150,
  // Thème musical : Do majeur aérien, 92 BPM
  music: {
    tempo: 92,
    bass: [48, 0, 48, 0, 52, 0, 48, 0, 45, 0, 45, 0, 50, 0, 48, 0],
    lead: [60, 0, 64, 0, 67, 0, 64, 0, 65, 0, 69, 0, 67, 0, 64, 0],
  },
  spawns: pack([
    [50, 'runner', 40], [110, 'soldier', 200], [170, 'runner', 120],
    [230, 'runner', 220], [300, 'soldier', 60], [360, 'turret', 160, 'ground'],
    [430, 'runner', 30], [490, 'runner', 190], [550, 'soldier', 100],
    [620, 'runner', 140], [690, 'turret', 50, 'ground'], [750, 'soldier', 220],
    [820, 'runner', 60], [880, 'runner', 160], [950, 'soldier', 30],
    [1020, 'turret', 200, 'ground'], [1090, 'runner', 100], [1160, 'soldier', 150],
    [1230, 'runner', 40], [1300, 'soldier', 210],
    [340, 'jeep', 200], [860, 'jeep', 60], [1260, 'tank', 120],
    [560, 'bunker', 200, 'ground'], [1120, 'bunker', 100, 'ground'],
  ]),
};
