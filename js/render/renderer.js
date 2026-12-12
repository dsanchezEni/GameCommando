import { VIEW, COLORS, PLAYER_COLORS } from '../config.js';
import { formatScore } from '../core/utils.js';

/**
 * Responsable du dessin d'une frame complète : décor, entités, HUD, écrans d'état.
 * Toutes les coordonnées passées au contexte sont en pixels logiques.
 */
export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
  }

  clear() {
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(0, 0, VIEW.W, VIEW.H);
  }

  draw(game) {
    this.clear();
    if (game.state === 'title') {
      this.drawTitle();
      return;
    }
    game.level.drawBackground(this.ctx, game.camera);
    for (const entity of game.entities) entity.render(this.ctx, game.camera);
    this.drawHud(game);
    if (game.state === 'paused') this.drawCenteredText(['PAUSE', 'P pour reprendre']);
    if (game.state === 'gameover') this.drawCenteredText(['GAME OVER', 'ENTREE pour recommencer']);
    if (game.state === 'levelclear') this.drawCenteredText(['NIVEAU TERMINE !', 'ENTREE pour continuer']);
    if (game.state === 'levelintro') {
      this.drawCenteredText([`NIVEAU ${game.levelIndex + 1}/${game.levelCount}`, game.level.name, 'PREPAREZ-VOUS...']);
    }
    if (game.state === 'victory') this.drawVictory(game);
  }

  drawVictory(game) {
    const ctx = this.ctx;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.hudAccent;
    ctx.font = 'bold 14px monospace';
    ctx.fillText('VICTOIRE !', VIEW.W / 2, 60);
    ctx.font = '8px monospace';
    ctx.fillStyle = COLORS.hud;
    game.players.forEach((p, i) => {
      ctx.fillStyle = PLAYER_COLORS[p.index] || COLORS.hudAccent;
      ctx.fillText(`P${i + 1}  ${formatScore(p.score)}`, VIEW.W / 2, 100 + i * 14);
    });
    ctx.fillStyle = COLORS.hud;
    ctx.fillText('ENTREE pour recommencer', VIEW.W / 2, 150);
    ctx.textAlign = 'left';
  }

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
    if (game.boss && game.boss.alive) {
      const bw = VIEW.W - 40;
      ctx.fillStyle = COLORS.bossBarBg;
      ctx.fillRect(20, VIEW.H - 8, bw, 5);
      ctx.fillStyle = COLORS.bossBar;
      ctx.fillRect(20, VIEW.H - 8, bw * Math.max(0, game.boss.hp / game.boss.maxHp), 5);
    }
  }

  drawTitle() {
    const ctx = this.ctx;
    ctx.fillStyle = '#0d1f0d';
    ctx.fillRect(0, 0, VIEW.W, VIEW.H);
    ctx.textAlign = 'center';
    ctx.fillStyle = COLORS.hudAccent;
    ctx.font = 'bold 16px monospace';
    ctx.fillText('SECRET COMMAND', VIEW.W / 2, 48);
    ctx.fillStyle = COLORS.hud;
    ctx.font = '8px monospace';
    ctx.fillText('1 - 1 JOUEUR', VIEW.W / 2, 90);
    ctx.fillText('2 - 2 JOUEURS', VIEW.W / 2, 104);
    ctx.fillText('Survivez aux 6 niveaux...', VIEW.W / 2, 130);
    if (Math.floor(performance.now() / 500) % 2 === 0) {
      ctx.fillText('APPUYEZ SUR 1 OU 2', VIEW.W / 2, 156);
    }
    ctx.textAlign = 'left';
  }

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
