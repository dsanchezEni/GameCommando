/** Fonctions utilitaires pures, sans état. */

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/** Distance entre les centres de deux entités. */
export function centerDistance(a, b) {
  return Math.hypot(a.cx - b.cx, a.cy - b.cy);
}

/** Plus proche entité vivante d'une cible parmi une liste. */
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

/** Hash déterministe pour décorer le décor sans asset. */
export function hash2(x, y) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

export function formatScore(score) {
  return String(Math.max(0, Math.floor(score))).padStart(6, '0');
}
