import { STEP, VIEW } from '../config.js';
import { Camera } from './camera.js';
import { Renderer } from '../render/renderer.js';
import { Player } from '../entities/player.js';
import { Soldier } from '../entities/enemies/soldier.js';
import { Runner } from '../entities/enemies/runner.js';
import { Turret } from '../entities/enemies/turret.js';
import { Level1 } from '../levels/level1.js';

/**
 * Orchestrateur central : états du jeu, boucle à pas fixe, gestion des entités
 * et détection de collisions. Ne connaît ni le DOM ni le clavier directement.
 */
export class Game {
  constructor({ canvas, input, audio }) {
    this.renderer = new Renderer(canvas);
    this.input = input;
    this.audio = audio;
    this.state = 'title'; // title | playing | paused | gameover | levelclear
    this.level = new Level1();
    this.camera = new Camera(this.level.height);
    this.players = [];
    this.entities = [];
    this.boss = null;
    this.elapsed = 0;
  }

  start() {
    let last = performance.now();
    let acc = 0;
    const frame = (now) => {
      acc += Math.min(100, now - last); // évite le spiral de mort après une pause onglet
      last = now;
      while (acc >= STEP * 1000) {
        this.update(STEP);
        acc -= STEP * 1000;
      }
      this.renderer.draw(this);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  startLevel(numPlayers) {
    this.level = new Level1();
    this.camera = new Camera(this.level.height);
    this.entities = [];
    this.boss = null;
    this.elapsed = 0;
    this.players = [];
    for (let i = 0; i < numPlayers; i++) {
      const x = VIEW.W / 2 - 30 + i * 60;
      this.players.push(new Player(x, this.camera.y + VIEW.H - 40, i, this.input, this.audio));
      this.entities.push(this.players[i]);
    }
    this.state = 'playing';
  }

  update(dt) {
    if (this.input.pressedSystem('mute')) this.audio.toggleMute();

    if (this.state === 'title') {
      if (this.input.pressedSystem('startSolo')) this.startLevel(1);
      else if (this.input.pressedSystem('startCoop')) this.startLevel(2);
    } else if (this.state === 'playing') {
      if (this.input.pressedSystem('pause')) {
        this.state = 'paused';
      } else {
        this.elapsed += dt;
        this.camera.update(dt, this.level.scrollSpeed);
        this.level.update(dt, this);
        for (const e of this.entities) e.update(dt, this);
        this.resolveCollisions();
        this.entities = this.entities.filter((e) => e.alive);
        if (this.players.every((p) => !p.active)) this.state = 'gameover';
      }
    } else if (this.state === 'paused') {
      if (this.input.pressedSystem('pause')) this.state = 'playing';
    } else if (this.state === 'gameover' || this.state === 'levelclear') {
      if (this.input.pressedSystem('confirm')) this.state = 'title';
    }

    this.input.endFrame();
  }

  resolveCollisions() {
    const players = this.players.filter((p) => p.active);
    const foes = this.entities.filter((e) => e.isEnemy && e.alive);
    const bullets = this.entities.filter((e) => e.isBullet && e.alive);

    for (const b of bullets) {
      if (b.faction === 'player') {
        for (const f of foes) {
          if (b.alive && f.alive && b.overlaps(f)) {
            b.alive = false;
            f.hit(b.damage, this, b.ownerIndex);
          }
        }
      } else {
        for (const p of players) {
          if (b.alive && b.overlaps(p)) {
            b.alive = false;
            p.hurt(this);
          }
        }
      }
    }

    // contact ennemis / joueurs
    for (const f of foes) {
      for (const p of players) {
        if (f.alive && p.active && f.overlaps(p)) {
          p.hurt(this);
          if (!f.isBoss) f.hit(999, this, -1); // l'ennemi de contact se sacrifie
        }
      }
    }
  }

  /** Dégâts de zone (grenades) appliqués à tous les ennemis dans le rayon. */
  damageArea(x, y, radius, damage, ownerIndex) {
    for (const e of this.entities) {
      if (!e.isEnemy || !e.alive) continue;
      const d = Math.hypot(e.cx - x, e.cy - y);
      if (d <= radius + e.w / 2) e.hit(damage, this, ownerIndex);
    }
  }

  spawnEnemy(def) {
    const { type, x, y } = def;
    let enemy = null;
    if (type === 'soldier') enemy = new Soldier(x, y);
    else if (type === 'runner') enemy = new Runner(x, y);
    else if (type === 'turret') enemy = new Turret(x, y);
    if (enemy) this.addEntity(enemy);
  }

  onBossDefeated() {
    this.boss = null;
    this.state = 'levelclear';
  }

  addEntity(entity) {
    this.entities.push(entity);
  }
}
