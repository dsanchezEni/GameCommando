import { VIEW, COLORS, PLAYER_COLORS } from '../config.js';
import { formatScore, clamp } from '../core/utils.js';
import { VOLUME_MAX } from '../core/options.js';

/**
 * Responsable du dessin d'une frame complète : fond du niveau, entités,
 * HUD et écrans d'état (titre, pause, game over, record, intro, victoire).
 *
 * Toutes les coordonnées passées au contexte 2D sont en pixels logiques
 * (256x192) : le contexte a été mis à l'échelle (x3) une fois pour toutes
 * dans main.js, et le lissage est désactivé pour un rendu pixel art net.
 */
export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false; // pas de lissage = pixels nets
    this.lastScores = []; // top 3 mis en cache pour l'écran titre
  }

  /** Efface l'écran (fond noir). */
  clear() {
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(0, 0, VIEW.W, VIEW.H);
  }

  /** Dessine une frame complète selon l'état courant du jeu. */
  draw(game) {
    this.clear();
    if (game.state === 'title') {
      // L'écran titre affiche aussi le top 3 des records.
      this.lastScores = game.highScores.top(3);
      this.drawTitle();
      return;
    }
    if (game.state === 'options') {
      this.drawOptions(game);
      return;
    }
    // Fond procédural du niveau, puis toutes les entités du monde.
    game.level.drawBackground(this.ctx, game.camera);
    for (const entity of game.entities) entity.render(this.ctx, game.camera);
    this.drawHud(game);
    // Écrans superposés selon l'état.
    if (game.state === 'paused') this.drawCenteredText(['PAUSE', 'P pour reprendre']);
    if (game.state === 'gameover') this.drawGameOver(game);
    if (game.state === 'nameentry') this.drawNameEntry(game);
    if (game.state === 'levelclear') this.drawCenteredText(['NIVEAU TERMINE !', 'ENTREE pour continuer']);
    if (game.state === 'levelintro') {
      this.drawCenteredText([`NIVEAU ${game.levelIndex + 1}/${game.levelCount}`, game.level.name, 'PREPAREZ-VOUS...']);
    }
    if (game.state === 'victory') this.drawVictory(game);
  }

  /**
   * HUD en haut de l'écran : pour chaque joueur, son numéro (coloré),
   * son score, ses vies (petits rectangles rouges) et son stock de grenades.
   * À droite : l'indicateur de niveau. En bas : la barre de vie du boss.
   */
  drawHud(game) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(0, 0, VIEW.W, 10);
    ctx.font = '6px monospace';
    ctx.textBaseline = 'top';
    let x = 4;
    for (const p of game.players) {
      ctx.fillStyle = PLAYER_COLORS[p.index] || COLORS.hudAccent;
      ctx.fillText(`P${p.index + 1}`, x, 2);
      ctx.fillStyle = COLORS.hud;
      ctx.fillText(formatScore(p.score), x + 12, 2);
      // vies
      for (let i = 0; i < p.lives; i++) {
        ctx.fillStyle = '#ff5252';
        ctx.fillRect(x + 52 + i * 5, 2, 3, 5);
      }
      ctx.fillStyle = COLORS.hud;
      ctx.fillText(`G:${p.grenades}`, x + 74, 2);
      x += 118;
    }
    ctx.fillStyle = COLORS.hud;
    ctx.fillText(`NIVEAU ${game.levelIndex + 1}/${game.levelCount}`, VIEW.W - 62, 2);
    // Barre de vie du boss, en bas de l'écran, uniquement quand il est actif.
    if (game.boss && game.boss.alive) {
      const bw = VIEW.W - 40;
      ctx.fillStyle = COLORS.bossBarBg;
      ctx.fillRect(20, VIEW.H - 8, bw, 5);
      ctx.fillStyle = COLORS.bossBar;
      ctx.fillRect(20, VIEW.H - 8, bw * Math.max(0, game.boss.hp / game.boss.maxHp), 5);
    }
  }

  /** Écran GAME OVER : score final de chaque joueur + table des records. */
  drawGameOver(game) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff5252';
    ctx.font = 'bold 14px monospace';
    ctx.fillText('GAME OVER', VIEW.W / 2, 26);
    // Score final de chaque joueur, dans sa couleur.
    ctx.font = '8px monospace';
    game.players.forEach((p, i) => {
      ctx.fillStyle = PLAYER_COLORS[p.index] || COLORS.hudAccent;
      ctx.fillText(`P${i + 1}  ${formatScore(p.score)}`, VIEW.W / 2, 44 + i * 11);
    });
    this.drawScores(ctx, VIEW.W / 2, 72, game.highScores.top(10), 10);
    ctx.fillStyle = COLORS.hud;
    ctx.fillText('ENTREE pour rejouer', VIEW.W / 2, VIEW.H - 10);
    ctx.textAlign = 'left';
  }

  /**
   * Écran de saisie d'un nouveau record : le score concerné, puis les
   * 3 lettres du nom en grand, la lettre active surlignée en jaune.
   */
  drawNameEntry(game) {
    const ctx = this.ctx;
    const e = game.nameEntry;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.hudAccent;
    ctx.font = 'bold 10px monospace';
    ctx.fillText('NOUVEAU RECORD !', VIEW.W / 2, 44);
    ctx.fillStyle = PLAYER_COLORS[e.playerIndex] || COLORS.hud;
    ctx.font = '8px monospace';
    ctx.fillText(`P${e.playerIndex + 1} - ${formatScore(e.score)}`, VIEW.W / 2, 60);
    // lettres du nom, curseur souligné
    ctx.font = 'bold 16px monospace';
    e.chars.forEach((ch, i) => {
      const x = VIEW.W / 2 - 24 + i * 16;
      ctx.fillStyle = i === e.cursor ? '#ffe066' : COLORS.hud;
      ctx.fillText(ch, x, 100);
      if (i === e.cursor) {
        ctx.fillStyle = '#ffe066';
        ctx.fillRect(x - 2, 104, 12, 2); // soulignement du curseur
      }
    });
    ctx.font = '6px monospace';
    ctx.fillStyle = COLORS.hud;
    ctx.fillText('HAUT/BAS : lettre    GAUCHE/DROITE : curseur', VIEW.W / 2, 126);
    ctx.fillText('ESPACE ou ENTREE : valider', VIEW.W / 2, 136);
    ctx.textAlign = 'left';
  }

  /**
   * Dessine une table de high-scores centrée horizontalement en (cx, y).
   * La première entrée est mise en évidence (jaune).
   */
  drawScores(ctx, cx, y, entries, limit) {
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.hudAccent;
    ctx.font = 'bold 8px monospace';
    ctx.fillText('- MEILLEURS SCORES -', cx, y);
    ctx.font = '7px monospace';
    entries.slice(0, limit).forEach((e, i) => {
      ctx.fillStyle = i === 0 ? '#ffe066' : COLORS.hud;
      ctx.fillText(`${i + 1}. ${e.name}  ${formatScore(e.score)}`, cx, y + 12 + i * 9);
    });
    if (entries.length === 0) {
      ctx.fillStyle = COLORS.hud;
      ctx.fillText('(aucun score)', cx, y + 12);
    }
    ctx.textAlign = 'left';
  }

  /** Écran VICTOIRE : scores finaux de chaque joueur + retour au titre. */
  drawVictory(game) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.hudAccent;
    ctx.font = 'bold 14px monospace';
    ctx.fillText('VICTOIRE !', VIEW.W / 2, 60);
    ctx.font = '8px monospace';
    game.players.forEach((p, i) => {
      ctx.fillStyle = PLAYER_COLORS[p.index] || COLORS.hudAccent;
      ctx.fillText(`P${i + 1}  ${formatScore(p.score)}`, VIEW.W / 2, 100 + i * 14);
    });
    ctx.fillStyle = COLORS.hud;
    ctx.fillText('ENTREE pour recommencer', VIEW.W / 2, 150);
    ctx.textAlign = 'left';
  }

  /**
   * Écran d'options : volume (barre de 10 blocs) et difficulté (FACILE /
   * NORMAL / DIFFICILE). La ligne sélectionnée est surlignée en jaune.
   */
  drawOptions(game) {
    const ctx = this.ctx;
    const o = game.options;
    ctx.fillStyle = '#0d1f0d';
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.hudAccent;
    ctx.font = 'bold 14px monospace';
    ctx.fillText('OPTIONS', VIEW.W / 2, 36);

    const rows = [
      { label: 'VOLUME', y: 76 },
      { label: 'DIFFICULTE', y: 100 },
    ];
    ctx.font = '8px monospace';
    rows.forEach((row, i) => {
      const selected = i === game.optionRow;
      ctx.fillStyle = selected ? '#ffe066' : COLORS.hud;
      ctx.fillText(row.label, VIEW.W / 2, row.y);
      if (i === 0) {
        // Barre de volume : 10 blocs, ceux <= volume sont remplis.
        const bw = 8;
        for (let b = 0; b < VOLUME_MAX; b++) {
          ctx.fillStyle = b < o.volume ? '#7ec850' : '#2c3e2a';
          ctx.fillRect(VIEW.W / 2 - (VOLUME_MAX * bw) / 2 + b * bw, row.y + 6, bw - 1, 6);
        }
      } else {
        ctx.fillStyle = selected ? '#ffe066' : COLORS.hud;
        ctx.fillText(`< ${o.difficulty.label} >`, VIEW.W / 2, row.y + 8);
      }
    });

    ctx.font = '6px monospace';
    ctx.fillStyle = COLORS.hud;
    ctx.fillText('HAUT/BAS : ligne    GAUCHE/DROITE : regler', VIEW.W / 2, 140);
    ctx.fillText('ENTREE ou ECHAP : retour', VIEW.W / 2, 150);
    ctx.textAlign = 'left';
  }

  /**
   * Écran titre : nom du jeu, choix du mode (1 ou 2 joueurs), top 3 des
   * records et message clignotant (une frame sur deux, via performance.now).
   */
  drawTitle() {
    const ctx = this.ctx;
    ctx.fillStyle = '#0d1f0d';
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.hudAccent;
    ctx.font = 'bold 16px monospace';
    ctx.fillText('SECRET COMMAND', VIEW.W / 2, 36);
    ctx.fillStyle = COLORS.hud;
    ctx.font = '8px monospace';
    ctx.fillText('1 - 1 JOUEUR', VIEW.W / 2, 60);
    ctx.fillText('2 - 2 JOUEURS', VIEW.W / 2, 72);
    ctx.fillText('3 - OPTIONS', VIEW.W / 2, 84);
    this.drawScores(ctx, VIEW.W / 2, 102, this.lastScores || [], 3);
    if (Math.floor(performance.now() / 500) % 2 === 0) {
      ctx.fillStyle = COLORS.hudAccent;
      ctx.font = '8px monospace';
      ctx.fillText('APPUYEZ SUR 1 OU 2', VIEW.W / 2, 172);
    }
    ctx.textAlign = 'left';
  }

  /** Écran noir avec un texte centré sur plusieurs lignes (pause, niveau terminé...). */
  drawCenteredText(lines) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.hudAccent;
    ctx.font = 'bold 12px monospace';
    lines.forEach((line, i) => ctx.fillText(line, VIEW.W / 2, VIEW.H / 2 - 8 + i * 14));
    ctx.textAlign = 'left';
  }
}
