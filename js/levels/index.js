import { Level } from './level.js';
import { LEVEL1 } from './level1.js';
import { LEVEL2 } from './level2.js';
import { LEVEL3 } from './level3.js';
import { LEVEL4 } from './level4.js';
import { LEVEL5 } from './level5.js';
import { LEVEL6 } from './level6.js';

/**
 * Configurations des 6 niveaux, dans l'ordre de progression.
 * On exporte les CONFIGURATIONS (pas des instances) : chaque partie doit
 * créer des instances neuves pour que les spawns repartent de zéro.
 */
export const LEVEL_CONFIGS = [LEVEL1, LEVEL2, LEVEL3, LEVEL4, LEVEL5, LEVEL6];

export const LEVEL_COUNT = LEVEL_CONFIGS.length;

/**
 * Crée une instance de niveau neuve (spawns non consommés, boss non spawné).
 * Indispensable à chaque chargement : ne jamais réutiliser une instance jouée,
 * sinon plus aucun ennemi n'apparaîtrait au redémarrage.
 */
export function createLevel(index) {
  return new Level(LEVEL_CONFIGS[index]);
}
