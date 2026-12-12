/**
 * Table des high-scores persistée en localStorage.
 * Repli sur un stockage mémoire si localStorage est indisponible (tests, SSR).
 */

const STORAGE_KEY = 'secret-command.highScores.v1';

export const MAX_ENTRIES = 10;
export const NAME_LENGTH = 3;
export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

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

export class HighScores {
  constructor(storage) {
    this.storage =
      storage ?? (typeof localStorage !== 'undefined' ? localStorage : new MemoryStorage());
  }

  /** Liste des entrées triées par score décroissant. */
  load() {
    try {
      const raw = this.storage.getItem(STORAGE_KEY);
      const list = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(list)) return [];
      return list.filter((e) => e && typeof e.score === 'number' && typeof e.name === 'string');
    } catch {
      return [];
    }
  }

  save(list) {
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // stockage indisponible (quota, navigation privée) : on ignore silencieusement
    }
  }

  top(n = MAX_ENTRIES) {
    return this.load().slice(0, n);
  }

  /** Vrai si le score mérite d'entrer dans la table. */
  qualifies(score) {
    if (!score || score <= 0) return false;
    const list = this.load();
    return list.length < MAX_ENTRIES || score > list[list.length - 1].score;
  }

  /** Insère un score et retourne son rang (0 = meilleur), ou -1 si ignoré. */
  add(name, score) {
    if (!this.qualifies(score)) return -1;
    const list = this.load();
    const entry = {
      name: (String(name).toUpperCase().slice(0, NAME_LENGTH) || '???').padEnd(NAME_LENGTH, ' '),
      score: Math.floor(score),
      date: new Date().toISOString().slice(0, 10),
    };
    list.push(entry);
    list.sort((a, b) => b.score - a.score);
    const rank = list.indexOf(entry);
    this.save(list.slice(0, MAX_ENTRIES));
    return rank;
  }
}
