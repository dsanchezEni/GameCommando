import { VIEW, SCROLL_SPEED } from '../config.js';
import { hash2 } from '../core/utils.js';
import { Soldier } from '../entities/enemies/soldier.js';
import { Runner } from '../entities/enemies/runner.js';
import { Turret } from '../entities/enemies/turret.js';
import { Boss } from '../entities/enemies/boss.js';

/**
 * Niveau 1 : jungle avec défilement vertical automatique.
 * `spawns` décrit les vagues ennemies par position monde ; `entry` indique
 * si l'ennemi entre par le haut de l'écran ('top') ou apparaît sur le sol ('ground').
 */
export class Level1 {
  constructor() {
    this.height = VIEW.H * 7; // 1344 px monde
    this.scrollSpeed = SCROLL_SPEED;
    this.bossSpawned = false;
    this.spawns = Level1.buildSpawns();
  }

  static buildSpawns() {
    const spawns = [];
    const add = (y, type, x, entry = 'top') => spawns.push({ y, type, x, entry, done: false });

    // vagues de soldats
    for (let i = 0; i < 5; i++) add(40 + i * 130, 'soldier', 40 + (i % 3) * 80);
    add(200, 'soldier', 200);
    add(330, 'soldier', 30);
    add(460, 'soldier', 210);
    add(590, 'soldier', 120);
    add(700, 'soldier', 40);
    add(820, 'soldier', 200);

    // coureurs
    add(280, 'runner', 220);
    add(520, 'runner', 20);
    add(760, 'runner', 230);
    add(950, 'runner', 110);

    // tourelles au sol
    add(420, 'turret', 60, 'ground');
    add(640, 'turret', 180, 'ground');
    add(880, 'turret', 120, 'ground');

    spawns.sort((a, b) => a.y - b.y);
    return spawns;
  }

  update(dt, game) {
    const cam = game.camera;
    for (const s of this.spawns) {
      if (s.done) continue;
      const visible = s.entry === 'top' ? cam.y >= s.y : s.y - cam.y <= VIEW.H - 16;
      if (!visible) continue;
      s.done = true;
      game.spawnEnemy(s);
    }
    if (!this.bossSpawned && cam.atEnd) {
      this.bossSpawned = true;
      cam.lock();
      game.boss = new Boss(VIEW.W / 2 - 12, cam.y - 20);
      game.addEntity(game.boss);
    }
  }

  /** Décor de jungle généré procéduralement (déterministe). */
  drawBackground(ctx, camera) {
    ctx.fillStyle = '#173a1c';
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);

    const startRow = Math.floor(camera.y / 16) * 16;
    for (let wy = startRow; wy < camera.y + VIEW.H + 16; wy += 16) {
      for (let wx = 0; wx < VIEW.W; wx += 16) {
        const h = hash2(wx, wy);
        const sy = wy - camera.y;
        if (h < 0.22) {
          ctx.fillStyle = '#12301a';
          ctx.fillRect(wx, sy, 16, 16);
        } else if (h < 0.3) {
          // arbre décoratif
          ctx.fillStyle = '#0e2814';
          ctx.fillRect(wx + 3, sy + 3, 10, 10);
          ctx.fillStyle = '#1e4a24';
          ctx.fillRect(wx + 5, sy + 5, 6, 6);
        } else if (h < 0.36) {
          // touffe d'herbe
          ctx.fillStyle = '#1e4a24';
          ctx.fillRect(wx + 2, sy + 10, 3, 2);
          ctx.fillRect(wx + 9, sy + 6, 3, 2);
        }
      }
    }
  }
}
