/**
 * Fonctions utilitaires pures et sans état,
 * réutilisables par toutes les couches du jeu.
 */

/** Restreint `value` à l'intervalle [min, max]. */
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/** Interpolation linéaire entre a et b (t entre 0 et 1). */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/** Distance euclidienne entre les centres de deux entités. */
export function centerDistance(a, b) {
  return Math.hypot(a.cx - b.cx, a.cy - b.cy);
}

/**
 * Retourne l'entité vivante la plus proche de `from` dans `candidates`,
 * ou null s'il n'y en a aucune. Sert à la visée des ennemis.
 */
export function nearestAlive(from, candidates) {
  let best = null;
  let bestDist = Infinity;
  for (const c of candidates) {
    if (!c.alive) continue;
    const d = centerDistance(from, c);
    if (d < bestDist) {
      bestDist = d;
      best = c;
    }
  }
  return best;
}

/**
 * Hash déterministe 2D renvoyant un nombre pseudo-aléatoire dans [0, 1).
 * Utilisé pour générer le décor procédural de façon reproductible :
 * la même tuile monde a toujours le même rendu, quelle que soit la caméra.
 */
export function hash2(x, y) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

/** Formate un score sur 6 chiffres avec zéros devant (style arcade). */
export function formatScore(score) {
  return String(Math.max(0, Math.floor(score))).padStart(6, '0');
}
