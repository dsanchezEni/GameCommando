import { clamp } from './utils.js';

/**
 * Options du jeu (volume + difficulté), persistées en localStorage.
 * Repli sur un stockage mémoire si localStorage est indisponible (tests).
 */

const STORAGE_KEY = 'secret-command.options.v1';

/** Niveaux de difficulté : multiplicateurs de HP ennemis et de vitesse des balles ennemies. */
export const DIFFICULTIES = [
  { id: 'facile', label: 'FACILE', hp: 0.75, bullet: 0.8 },
  { id: 'normal', label: 'NORMAL', hp: 1, bullet: 1 },
  { id: 'difficile', label: 'DIFFICILE', hp: 1.5, bullet: 1.25 },
];

export const VOLUME_MAX = 10;

/** Stockage en mémoire, même interface que localStorage (repli de secours). */
class MemoryStorage {
  constructor() {
    this.map = new Map();
  }
  getItem(key) {
    return this.map.has(key) ? this.map.get(key) : null;
  }
  setItem(key, value) {
    this.map.set(key, String(value));
  }
}

export class Options {
  constructor(storage) {
    this.storage =
      storage ?? (typeof localStorage !== 'undefined' ? localStorage : new MemoryStorage());
    this.volume = 7; // 0..10
    this.difficultyIndex = 1; // NORMAL par défaut
    this.load();
  }

  /** Difficulty active (objet de DIFFICULTIES). */
  get difficulty() {
    return DIFFICULTIES[this.difficultyIndex];
  }

  load() {
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (typeof data.volume === 'number') this.volume = clamp(Math.round(data.volume), 0, VOLUME_MAX);
      if (typeof data.difficultyIndex === 'number') {
        this.difficultyIndex = clamp(Math.round(data.difficultyIndex), 0, DIFFICULTIES.length - 1);
      }
    } catch {
      // données corrompues : on garde les valeurs par défaut
    }
  }

  save() {
    try {
      this.storage.setItem(
        STORAGE_KEY,
        JSON.stringify({ volume: this.volume, difficultyIndex: this.difficultyIndex })
      );
    } catch {
      // stockage indisponible : on ignore silencieusement
    }
  }

  /** Règle le volume (0..10) et persiste. */
  setVolume(v) {
    this.volume = clamp(Math.round(v), 0, VOLUME_MAX);
    this.save();
  }

  /** Change de difficulté (dir = +1 / -1) et persiste. Retourne le nouvel index. */
  cycleDifficulty(dir) {
    const n = DIFFICULTIES.length;
    this.difficultyIndex = ((this.difficultyIndex + dir) % n + n) % n;
    this.save();
    return this.difficultyIndex;
  }
}
