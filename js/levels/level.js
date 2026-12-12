import { VIEW, SCROLL_SPEED } from '../config.js';
import { hash2 } from '../core/utils.js';
import { Boss } from '../entities/enemies/boss.js';

/**
 * Thèmes visuels procéduraux : chaque niveau colore le même décor génératif
 * (sol, dalles, arbres/bâtiments/rochers, touffes) avec sa propre palette.
 * Le rendu dépend uniquement des coordonnées monde -> il est déterministe.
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
 * Helper de déclaration des spawns, pour alléger les fichiers de niveau :
 * chaque entrée est [y, type, x, entry?].
 * - entry 'top'    (défaut) : l'ennemi entre par le haut de l'écran
 * - entry 'ground' : l'ennemi est posé au sol à sa position monde
 */
export function pack(defs) {
  return defs.map(([y, type, x, entry = 'top']) => ({ y, type, x, entry }));
}

/**
 * Niveau générique piloté par une configuration (voir level1.js...level6.js) :
 * nom, hauteur, vitesse de défilement, thème, vagues d'ennemis, boss de fin.
 *
 * Chaque niveau doit être instancié frais à chaque chargement (createLevel) :
 * les flags `done` des spawns sont consommés au fil du jeu.
 */
export class Level {
  /**
   * @param config { name, theme, height?, scrollSpeed?, bossHp?, spawns? }
   */
  constructor(config) {
    this.name = config.name;
    this.height = config.height ?? VIEW.H * 7; // hauteur du monde en px
    this.scrollSpeed = config.scrollSpeed ?? SCROLL_SPEED;
    this.theme = THEMES[config.theme] || THEMES.jungle;
    this.music = config.music ?? null; // motif musical du niveau (voir audio.js)
    this.bossHp = config.bossHp ?? 60;
    // Copie triée et remise à zéro des flags de spawn. Dans les configs, y est
    // directement la coordonnée monde (y=0 en BAS du niveau, axe inversé :
    // y croissant = vers le haut du niveau).
    this.spawns = (config.spawns || [])
      .slice()
      .sort((a, b) => a.y - b.y)
      .map((s) => ({ ...s, worldY: s.y, done: false }));
    this.bossSpawned = false;
  }

  /**
   * Fait apparaître les ennemis quand la caméra les atteint (ils entrent par
   * le HAUT de l'écran, puisque le décor défile vers le bas), et déclenche
   * le boss quand la caméra est arrivée en haut du niveau.
   */
  update(dt, game) {
    const cam = game.camera;
    for (const s of this.spawns) {
      if (s.done) continue;
      // 'top' : l'ennemi marche, il apparaît juste au-dessus du viewport.
      // 'ground' : l'objet est posé à sa position monde, visible dans le viewport.
      const visible =
        s.entry === 'ground' ? cam.y >= s.worldY - 16 : cam.y >= s.worldY - VIEW.H - 8;
      if (!visible) continue;
      s.done = true;
      const spawnY = s.entry === 'ground' ? s.worldY : cam.y + VIEW.H + 8;
      game.spawnEnemy({ type: s.type, x: s.x, y: spawnY });
    }
    // Haut du niveau atteint : on verrouille la caméra et on fait apparaître le boss.
    if (!this.bossSpawned && cam.atEnd) {
      this.bossSpawned = true;
      cam.lock();
      game.boss = new Boss(VIEW.W / 2 - 12, cam.y + VIEW.H + 20, this.bossHp); // au-dessus du viewport
      // La difficulté s'applique aussi au boss (multiplicateur de HP).
      const mult = game.options?.difficulty?.hp ?? 1;
      game.boss.hp = Math.max(1, Math.round(game.boss.hp * mult));
      game.boss.maxHp = game.boss.hp;
      game.addEntity(game.boss);
    }
  }

  /**
   * Décor procédural déterministe, recoloré selon le thème du niveau.
   * On ne redessine que les tuiles de 16x16 visibles à l'écran.
   */
  drawBackground(ctx, camera) {
    const t = this.theme;
    ctx.fillStyle = t.ground;
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);

    const startRow = Math.floor(camera.y / 16) * 16;
    for (let wy = startRow; wy < camera.y + VIEW.H + 16; wy += 16) {
      for (let wx = 0; wx < VIEW.W; wx += 16) {
        const h = hash2(wx, wy); // hash déterministe de la tuile monde
        // axe monde inversé : screenY = VIEW.H - (worldY - camY)
        const sy = VIEW.H - (wy - camera.y); // conversion en coordonnée écran
        if (h < 0.22) {
          // dalle de sol plus sombre
          ctx.fillStyle = t.patch;
          ctx.fillRect(wx, sy, 16, 16);
        } else if (h < 0.3) {
          // arbre (jungle) / bâtiment (ville) / rocher (désert, neige)...
          ctx.fillStyle = t.decor;
          ctx.fillRect(wx + 3, sy + 3, 10, 10);
          ctx.fillStyle = t.decorTop;
          ctx.fillRect(wx + 5, sy + 5, 6, 6);
        } else if (h < 0.36) {
          // touffe d'herbe / gravillon / touffe de neige
          ctx.fillStyle = t.tuft;
          ctx.fillRect(wx + 2, sy + 10, 3, 2);
          ctx.fillRect(wx + 9, sy + 6, 3, 2);
        }
      }
    }
  }
}
