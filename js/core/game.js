import { STEP, VIEW, PLAYER } from '../config.js';
import { Camera } from './camera.js';
import { Renderer } from '../render/renderer.js';
import { LETTERS, NAME_LENGTH } from './scores.js';
import { Player } from '../entities/player.js';
import { Soldier } from '../entities/enemies/soldier.js';
import { Runner } from '../entities/enemies/runner.js';
import { Turret } from '../entities/enemies/turret.js';
import { createLevel, LEVEL_COUNT } from '../levels/index.js';

/** Durée de l'écran d'intro entre deux niveaux (secondes). */
const INTRO_DURATION = 2;

/**
 * Orchestrateur central : états du jeu, boucle à pas fixe, gestion des entités,
 * progression à travers les 6 niveaux, high-scores et détection de collisions.
 * Ne connaît ni le DOM ni le clavier directement.
 */
export class Game {
  constructor({ canvas, input, audio, highScores }) {
    this.renderer = new Renderer(canvas);
    this.input = input;
    this.audio = audio;
    this.highScores = highScores;
    this.state = 'title'; // title | levelintro | playing | paused | gameover | levelclear | victory | nameentry
    this.levelIndex = 0;
    this.levelCount = LEVEL_COUNT;
    this.level = createLevel(0);
    this.camera = new Camera(this.level.height);
    this.players = [];
    this.entities = [];
    this.boss = null;
    this.elapsed = 0;
    this.introTimer = 0;
    this.pendingEntries = []; // scores à enregistrer (file de saisie de nom)
    this.nameEntry = null; // { playerIndex, score, chars[], cursor }
    this.nextEndState = 'gameover';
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

  /** Nouvelle partie : niveau 1, joueurs frais, écran d'intro. */
  startRun(numPlayers) {
    this.players = [];
    for (let i = 0; i < numPlayers; i++) {
      this.players.push(new Player(0, 0, i, this.input, this.audio));
    }
    this.loadLevel(0);
    this.enterIntro();
  }

  /** Charge le niveau d'indice donné (instance neuve) en conservant joueurs, scores et vies. */
  loadLevel(index) {
    this.levelIndex = index;
    this.level = createLevel(index);
    this.camera = new Camera(this.level.height);
    this.entities = this.players.slice();
    this.boss = null;
    this.elapsed = 0;
    const baseY = this.camera.y + VIEW.H - 40;
    this.players.forEach((p, i) => {
      p.x = VIEW.W / 2 - 30 + i * 60;
      p.y = baseY;
      p.facing = { x: 0, y: -1 };
      p.cooldown = 0;
      p.invuln = PLAYER.INVULN_TIME;
    });
  }

  enterIntro() {
    this.state = 'levelintro';
    this.introTimer = INTRO_DURATION;
  }

  /** Termine la partie : enregistre les high-scores puis affiche l'écran de fin. */
  endRun(nextState) {
    this.nextEndState = nextState;
    this.pendingEntries = this.players
      .filter((p) => this.highScores.qualifies(p.score))
      .map((p) => ({ playerIndex: p.index, score: p.score }));
    if (this.pendingEntries.length > 0) this.startNameEntry();
    else this.state = nextState;
  }

  /** Passe à la saisie de nom suivante (ou termine si la file est vide). */
  startNameEntry() {
    const entry = this.pendingEntries[0];
    this.nameEntry = {
      playerIndex: entry.playerIndex,
      score: entry.score,
      chars: Array(NAME_LENGTH).fill('A'),
      cursor: 0,
    };
    this.state = 'nameentry';
  }

  confirmNameEntry() {
    const e = this.nameEntry;
    this.highScores.add(e.chars.join(''), e.score);
    this.pendingEntries.shift();
    if (this.pendingEntries.length > 0) this.startNameEntry();
    else {
      this.nameEntry = null;
      this.state = this.nextEndState;
    }
  }

  update(dt) {
    if (this.input.pressedSystem('mute')) this.audio.toggleMute();

    switch (this.state) {
      case 'title':
        if (this.input.pressedSystem('startSolo')) this.startRun(1);
        else if (this.input.pressedSystem('startCoop')) this.startRun(2);
        break;

      case 'levelintro':
        this.introTimer -= dt;
        if (this.introTimer <= 0 || this.input.pressedSystem('confirm')) this.state = 'playing';
        break;

      case 'playing':
        if (this.input.pressedSystem('pause')) {
          this.state = 'paused';
        } else {
          this.elapsed += dt;
          this.camera.update(dt, this.level.scrollSpeed);
          this.level.update(dt, this);
          for (const e of this.entities) e.update(dt, this);
          this.resolveCollisions();
          this.entities = this.entities.filter((e) => e.alive);
          if (this.players.every((p) => !p.active)) this.endRun('gameover');
        }
        break;

      case 'paused':
        if (this.input.pressedSystem('pause')) this.state = 'playing';
        break;

      case 'levelclear':
        if (this.input.pressedSystem('confirm')) {
          if (this.levelIndex + 1 < this.levelCount) {
            this.loadLevel(this.levelIndex + 1);
            this.enterIntro();
          } else {
            this.endRun('victory');
          }
        }
        break;

      case 'nameentry':
        this.updateNameEntry();
        break;

      case 'gameover':
      case 'victory':
        if (this.input.pressedSystem('confirm')) this.state = 'title';
        break;
    }

    this.input.endFrame();
  }

  /** Saisie arcade du nom : HAUT/BAS change la lettre, GAUCHE/DROITE le curseur. */
  updateNameEntry() {
    const e = this.nameEntry;
    const p = e.playerIndex;
    const idx = LETTERS.indexOf(e.chars[e.cursor]);
    if (this.input.pressed(p, 'up')) {
      e.chars[e.cursor] = LETTERS[(idx + 1) % LETTERS.length];
    }
    if (this.input.pressed(p, 'down')) {
      e.chars[e.cursor] = LETTERS[(idx - 1 + LETTERS.length) % LETTERS.length];
    }
    if (this.input.pressed(p, 'left')) e.cursor = Math.max(0, e.cursor - 1);
    if (this.input.pressed(p, 'right')) e.cursor = Math.min(NAME_LENGTH - 1, e.cursor + 1);
    if (this.input.pressed(p, 'fire') || this.input.pressedSystem('confirm')) this.confirmNameEntry();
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
