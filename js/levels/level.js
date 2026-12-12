import { VIEW, SCROLL_SPEED } from '../config.js';
import { hash2 } from '../core/utils.js';
import { Boss } from '../entities/enemies/boss.js';

/**
 * Thèmes visuels procéduraux : chaque niveau colore le même décor génératif
 * (sol, dalles, arbres/bâtiments, touffes) avec sa propre palette.
 */
export const THEMES = {
  jungle: { ground: '#173a1c', patch: '#12301a', decor: '#0e2814', decorTop: '#1e4a24', tuft: '#1e4a24' },
  desert: { ground: '#c2a15a', patch: '#ab8b4c', decor: '#8a6f3a', decorTop: '#9c7f45', tuft: '#d4b878' },
  city: { ground: '#3d4148', patch: '#31353b', decor: '#23262b', decorTop: '#4a505a', tuft: '#565d68' },
  base: { ground: '#4a4636', patch: '#3c3829', decor: '#2e2b1e', decorTop: '#5c5744', tuft: '#6a654e' },
  snow: { ground: '#dde7ee', patch: '#c9d8e2', decor: '#a9bfce', decorTop: '#eef4f8', tuft: '#ffffff' },
  fortress: { ground: '#2b1b1e', patch: '#1f1215', decor: '#160b0d', decorTop: '#3d2a30', tuft: '#55303a' },
};

/**
 * Helper de déclaration des spawns : [y, type, x, entry?]
 * entry 'top' = entre par le haut de l'écran, 'ground' = posé au sol.
 */
export function pack(defs) {
  return defs.map(([y, type, x, entry = 'top']) => ({ y, type, x, entry }));
}

/**
 * Niveau générique piloté par une configuration (voir level1.js...level6.js) :
 * hauteur, vitesse de défilement, thème, vagues d'ennemis, boss de fin.
 */
export class Level {
  constructor(config) {
    this.name = config.name;
    this.height = config.height ?? VIEW.H * 7;
    this.scrollSpeed = config.scrollSpeed ?? SCROLL_SPEED;
    this.theme = THEMES[config.theme] || THEMES.jungle;
    this.bossHp = config.bossHp ?? 60;
    this.spawns = (config.spawns || [])
      .slice()
      .sort((a, b) => a.y - b.y)
      .map((s) => ({ ...s, done: false }));
    this.bossSpawned = false;
  }

  update(dt, game) {
    const cam = game.camera;
    for (const s of this.spawns) {
      if (s.done) continue;
      const visible = s.entry === 'ground' ? s.y - cam.y <= VIEW.H - 16 : cam.y >= s.y;
      if (!visible) continue;
      s.done = true;
      game.spawnEnemy(s);
    }
    if (!this.bossSpawned && cam.atEnd) {
      this.bossSpawned = true;
      cam.lock();
      game.boss = new Boss(VIEW.W / 2 - 12, cam.y - 20, this.bossHp);
      game.addEntity(game.boss);
    }
  }

  /** Décor procédural déterministe, recoloré selon le thème du niveau. */
  drawBackground(ctx, camera) {
    const t = this.theme;
    ctx.fillStyle = t.ground;
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);

    const startRow = Math.floor(camera.y / 16) * 16;
    for (let wy = startRow; wy < camera.y + VIEW.H + 16; wy += 16) {
      for (let wx = 0; wx < VIEW.W; wx += 16) {
        const h = hash2(wx, wy);
        const sy = wy - camera.y;
        if (h < 0.22) {
          ctx.fillStyle = t.patch;
          ctx.fillRect(wx, sy, 16, 16);
        } else if (h < 0.3) {
          // arbre (jungle) / bâtiment (ville) / rocher...
          ctx.fillStyle = t.decor;
          ctx.fillRect(wx + 3, sy + 3, 10, 10);
          ctx.fillStyle = t.decorTop;
          ctx.fillRect(wx + 5, sy + 5, 6, 6);
        } else if (h < 0.36) {
          ctx.fillStyle = t.tuft;
          ctx.fillRect(wx + 2, sy + 10, 3, 2);
          ctx.fillRect(wx + 9, sy + 6, 3, 2);
        }
      }
    }
  }
}
