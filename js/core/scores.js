/**
 * Table des high-scores persistée en localStorage.
 *
 * Format stocké : JSON d'un tableau d'entrées { name, score, date }, trié par
 * score décroissant et limité à MAX_ENTRIES. Si localStorage est indisponible
 * (navigation privée, tests Node), un stockage mémoire en repli est utilisé,
 * ce qui rend le module testable hors navigateur.
 */

const STORAGE_KEY = 'secret-command.highScores.v1';

/** Nombre maximal d'entrées conservées. */
export const MAX_ENTRIES = 10;
/** Longueur du nom saisi façon arcade. */
export const NAME_LENGTH = 3;
/** Alphabet proposé lors de la saisie du nom (A-Z puis 0-9). */
export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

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

export class HighScores {
  /**
   * @param storage objet de stockage optionnel (localStorage par défaut).
   *        Permet d'injecter un bouchon dans les tests.
   */
  constructor(storage) {
    this.storage =
      storage ?? (typeof localStorage !== 'undefined' ? localStorage : new MemoryStorage());
  }

  /**
   * Liste des entrées triées par score décroissant.
   * Toute donnée corrompue est ignorée (retour d'un tableau vide).
   */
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

  /** Persiste la liste. Échec silencieux si le stockage est indisponible. */
  save(list) {
    try {
      this.storage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch {
      // quota dépassé, mode privé, etc. : on ignore silencieusement
    }
  }

  /** Les n meilleurs scores (10 par défaut). */
  top(n = MAX_ENTRIES) {
    return this.load().slice(0, n);
  }

  /**
   * Vrai si le score peut entrer dans la table :
   * table non pleine, ou score supérieur au plus petit score enregistré.
   */
  qualifies(score) {
    if (typeof score !== 'number' || score < 0) return false;
    const list = this.load();
    return list.length < MAX_ENTRIES || score > list[list.length - 1].score;
  }

  /**
   * Insère un score dans la table.
   * @returns le rang de l'entrée (0 = meilleur score) ou -1 si elle est ignorée.
   */
  add(name, score) {
    if (!this.qualifies(score)) return -1;
    const list = this.load();
    const entry = {
      name: (String(name).toUpperCase().slice(0, NAME_LENGTH) || '???').padEnd(NAME_LENGTH, ' '),
      score: Math.floor(score),
      date: new Date().toISOString().slice(0, 10), // AAAA-MM-JJ
    };
    list.push(entry);
    list.sort((a, b) => b.score - a.score); // tri décroissant
    const rank = list.indexOf(entry);
    this.save(list.slice(0, MAX_ENTRIES)); // on ne garde que le top 10
    return rank;
  }
}
