import { VIEW } from '../config.js';
import { pack } from './level.js';

/**
 * Niveau 6 : la forteresse finale.
 * Le niveau le plus long et le plus dense, défilement le plus rapide,
 * défendu par jeeps et tanks en nombre.
 * Boss : 200 HP. Sa défaite déclenche l'écran de victoire.
 */
export const LEVEL6 = {
  name: 'FORTERESSE',
  theme: 'fortress',
  height: VIEW.H * 8,
  scrollSpeed: 42,
  bossHp: 200,
  // Thème musical : La mineur harmonique, 142 BPM (le plus rapide/sombre)
  music: {
    tempo: 142,
    bass: [45, 0, 45, 0, 48, 0, 45, 0, 44, 0, 44, 0, 51, 0, 48, 0],
    lead: [57, 0, 56, 0, 52, 0, 56, 0, 57, 0, 61, 0, 59, 0, 56, 0],
  },
  spawns: pack([
    [40, 'soldier', 30], [40, 'soldier', 220], [100, 'runner', 120],
    [160, 'soldier', 60], [160, 'runner', 180], [230, 'turret', 120, 'ground'],
    [300, 'soldier', 100], [360, 'runner', 40], [420, 'soldier', 200],
    [480, 'runner', 140], [540, 'turret', 60, 'ground'], [600, 'soldier', 30],
    [660, 'runner', 210], [720, 'soldier', 120], [780, 'turret', 180, 'ground'],
    [850, 'runner', 70], [910, 'soldier', 160], [970, 'runner', 30],
    [1030, 'soldier', 90], [1090, 'turret', 130, 'ground'], [1150, 'runner', 200],
    [1210, 'soldier', 50], [1270, 'soldier', 190], [1330, 'runner', 120],
    [340, 'jeep', 180], [700, 'tank', 60], [1010, 'jeep', 220], [1290, 'tank', 110],
    [480, 'bunker', 128, 'ground'], [950, 'bunker', 40, 'ground'], [1350, 'bunker', 200, 'ground'],
  ]),
};
