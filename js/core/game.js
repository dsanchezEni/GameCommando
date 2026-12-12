import { STEP, VIEW, PLAYER, PICKUP } from '../config.js';
import { Camera } from './camera.js';
import { Renderer } from '../render/renderer.js';
import { LETTERS, NAME_LENGTH } from './scores.js';
import { Options, VOLUME_MAX } from './options.js';
import { Player } from '../entities/player.js';
import { Soldier } from '../entities/enemies/soldier.js';
import { Runner } from '../entities/enemies/runner.js';
import { Turret } from '../entities/enemies/turret.js';
import { Jeep } from '../entities/enemies/jeep.js';
import { Tank } from '../entities/enemies/tank.js';
import { Bunker } from '../entities/enemies/bunker.js';
import { Pickup, randomPickupKind } from '../entities/pickup.js';
import { createLevel, LEVEL_COUNT } from '../levels/index.js';

/** Durée de l'écran d'intro entre deux niveaux (secondes). */
const INTRO_DURATION = 2;

/**
 * Orchestrateur central du jeu.
 *
 * Responsabilités :
 * - la machine à états (titre, intro, jeu, pause, fin de partie, saisie de nom)
 * - la boucle de jeu à pas fixe (accumulateur + requestAnimationFrame)
 * - la gestion des entités et la détection de collisions
 * - la progression à travers les 6 niveaux
 * - l'enregistrement des high-scores en fin de partie
 *
 * La classe ne connaît ni le DOM ni le clavier directement : tout passe par
 * les objets injectés (input, audio, highScores, canvas via le renderer).
 */
export class Game {
  /**
   * @param canvas élément <canvas> de rendu
   * @param input instance de Input (clavier)
   * @param audio instance de Audio (effets sonores)
   * @param highScores instance de HighScores (table des records)
   * @param options instance de Options (volume + difficulté), optionnel
   */
  constructor({ canvas, input, audio, highScores, options }) {
    this.renderer = new Renderer(canvas);
    this.input = input;
    this.audio = audio;
    this.highScores = highScores;
    this.options = options ?? new Options(); // volume + difficulté persistés
    this.optionRow = 0; // ligne sélectionnée dans l'écran d'options (0=volume, 1=difficulté)
    this.audio.setVolume(this.options.volume / VOLUME_MAX);
    // États possibles : title | options | levelintro | playing | paused | gameover | levelclear | victory | nameentry
    this.state = 'title';
    this.levelIndex = 0;
    this.levelCount = LEVEL_COUNT;
    this.level = createLevel(0); // instance de niveau (jamais réutilisée ensuite)
    this.camera = new Camera(this.level.height);
    this.players = [];   // joueurs (1 ou 2)
    this.entities = [];  // toutes les entités du monde (joueurs compris)
    this.boss = null;    // référence au boss actif, pour la barre de vie du HUD
    this.elapsed = 0;    // temps écoulé dans le niveau courant
    this.introTimer = 0; // compte à rebours de l'écran d'intro
    this.pendingEntries = []; // file des scores à enregistrer (saisie de nom)
    this.nameEntry = null;    // saisie en cours : { playerIndex, score, chars[], cursor }
    this.nextEndState = 'gameover'; // écran vers lequel aller après les saisies de nom
  }

  /**
   * Démarre la boucle de jeu. Le temps réel écoulé est accumulé puis
   * consommé par pas fixes de STEP secondes : la simulation avance à
   * vitesse constante même si l'affichage est à 30, 60 ou 144 Hz.
   * Le plafonnement à 100 ms évite l'« effet spirale » après un retour
   * d'onglet inactif (qui aurait sinon provoqué un grand saut de temps).
   */
  start() {
    let last = performance.now();
    let acc = 0;
    const frame = (now) => {
      acc += Math.min(100, now - last);
      last = now;
      while (acc >= STEP * 1000) {
        this.update(STEP); // un pas de simulation
        acc -= STEP * 1000;
      }
      this.renderer.draw(this); // un seul dessin par frame affichée
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /** Nouvelle partie : joueurs frais, niveau 1, puis écran d'intro. */
  startRun(numPlayers) {
    this.players = [];
    for (let i = 0; i < numPlayers; i++) {
      this.players.push(new Player(0, 0, i, this.input, this.audio));
    }
    this.loadLevel(0);
    this.enterIntro();
  }

  /**
   * Charge le niveau d'indice donné en créant une instance neuve (les spawns
   * repartent de zéro — sinon plus aucun ennemi n'apparaîtrait au redémarrage).
   * Les joueurs, leurs scores et leurs vies sont conservés entre les niveaux.
   */
  loadLevel(index) {
    this.levelIndex = index;
    this.level = createLevel(index);
    this.camera = new Camera(this.level.height);
    // Musique d'ambiance propre au niveau (le contexte audio est réveillé au
    // premier geste utilisateur, donc au lancement de la partie).
    this.audio.ensure();
    this.audio.startMusic(this.level.music);
    // Les joueurs restent dans la liste des entités, tout le reste est vidé.
    this.entities = this.players.slice();
    this.boss = null;
    this.elapsed = 0;
    // Repositionnement des joueurs en bas de l'écran, côte à côte.
    // (axe monde inversé : bas de l'écran = petite coordonnée y monde)
    const baseY = this.camera.y + 40;
    this.players.forEach((p, i) => {
      p.x = VIEW.W / 2 - 30 + i * 60;
      p.y = baseY;
      p.facing = { x: 0, y: 1 }; // tir vers le haut de l'écran par défaut
      p.cooldown = 0;
      p.invuln = PLAYER.INVULN_TIME; // petite protection au début du niveau
    });
  }

  /** Passe à l'écran d'intro de niveau (2 s, ou sauté avec ENTREE/ESPACE). */
  enterIntro() {
    this.state = 'levelintro';
    this.introTimer = INTRO_DURATION;
  }

  /**
   * Termine la partie : la saisie de nom est proposée à chaque fin de partie
   * (game over ou victoire), pour chaque joueur — file d'attente gérée par
   * startNameEntry/confirmNameEntry. Seuls les scores qui entrent dans le
   * top 10 seront effectivement enregistrés (voir HighScores.add).
   */
  endRun(nextState) {
    this.nextEndState = nextState;
    this.audio.stopMusic(); // la musique du niveau s'arrête à la fin de la partie
    this.pendingEntries = this.players.map((p) => ({ playerIndex: p.index, score: p.score }));
    if (this.pendingEntries.length > 0) this.startNameEntry();
    else this.state = nextState;
  }

  /** Démarre la saisie de nom de la première entrée de la file. */
  startNameEntry() {
    const entry = this.pendingEntries[0];
    this.nameEntry = {
      playerIndex: entry.playerIndex, // le joueur concerné pilote la saisie
      score: entry.score,
      chars: Array(NAME_LENGTH).fill('A'), // nom de 3 lettres, 'AAA' par défaut
      cursor: 0,
    };
    this.state = 'nameentry';
  }

  /**
   * Valide la saisie en cours : enregistre le score, puis enchaîne sur la
   * saisie suivante s'il y en a une (mode coop), sinon affiche l'écran de fin.
   */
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

  /**
   * Un pas de simulation (appelé à fréquence fixe, dt = STEP).
   * Aiguille selon l'état courant, puis nettoie les appuis ponctuels.
   */
  update(dt) {
    // M : coupe/active le son, quel que soit l'état.
    if (this.input.pressedSystem('mute')) this.audio.toggleMute();

    switch (this.state) {
      case 'title':
        // 1 = solo, 2 = coop, 3/O = options
        if (this.input.pressedSystem('startSolo')) this.startRun(1);
        else if (this.input.pressedSystem('startCoop')) this.startRun(2);
        else if (this.input.pressedSystem('options')) this.state = 'options';
        break;

      case 'options':
        this.updateOptions();
        break;

      case 'levelintro':
        // L'intro se termine au bout de 2 s ou immédiatement avec ENTREE/ESPACE.
        this.introTimer -= dt;
        if (this.introTimer <= 0 || this.input.pressedSystem('confirm')) this.state = 'playing';
        break;

      case 'playing':
        if (this.input.pressedSystem('pause')) {
          this.state = 'paused';
        } else {
          this.elapsed += dt;
          // Défilement piloté par le joueur : la caméra remonte quand un
          // joueur actif atteint le haut de l'écran (style Commando).
          const activePlayers = this.players.filter((p) => p.active);
          this.camera.updateFollow(dt, this.level.scrollSpeed, activePlayers);
          this.level.update(dt, this); // spawns + boss
          for (const e of this.entities) e.update(dt, this);
          this.resolveCollisions();
          this.entities = this.entities.filter((e) => e.alive); // ramasse-miettes
          // Partie terminée quand tous les joueurs sont hors de combat.
          if (this.players.every((p) => !p.active)) this.endRun('gameover');
        }
        break;

      case 'paused':
        if (this.input.pressedSystem('pause')) this.state = 'playing';
        break;

      case 'levelclear':
        if (this.input.pressedSystem('confirm')) {
          if (this.levelIndex + 1 < this.levelCount) {
            // Niveau suivant (les joueurs gardent score et vies).
            this.loadLevel(this.levelIndex + 1);
            this.enterIntro();
          } else {
            // Dernier boss vaincu : fin de partie victorieuse.
            this.endRun('victory');
          }
        }
        break;

      case 'nameentry':
        this.updateNameEntry();
        break;

      case 'gameover':
      case 'victory':
        // ENTREE/ESPACE : retour à l'écran titre pour rejouer.
        if (this.input.pressedSystem('confirm')) this.state = 'title';
        break;
    }

    this.input.endFrame();
  }

  /**
   * Écran d'options : HAUT/BAS = changer de ligne, GAUCHE/DROITE = régler la
   * valeur, ENTREE/ECHAP = retour au titre. Le volume s'applique immédiatement.
   */
  updateOptions() {
    const o = this.options;
    // Navigation entre les 2 lignes (volume, difficulté) avec les touches du joueur 1.
    if (this.input.pressed(0, 'up') || this.input.pressed(0, 'down')) {
      this.optionRow = (this.optionRow + 1) % 2;
      this.audio.ensure();
      this.audio.pickup();
    }
    if (this.optionRow === 0) {
      // Ligne volume : 0..10, appliqué aussitôt à l'audio.
      if (this.input.pressed(0, 'left')) {
        o.setVolume(o.volume - 1);
        this.audio.setVolume(o.volume / VOLUME_MAX);
        this.audio.ensure();
        this.audio.pickup();
      } else if (this.input.pressed(0, 'right')) {
        o.setVolume(o.volume + 1);
        this.audio.setVolume(o.volume / VOLUME_MAX);
        this.audio.ensure();
        this.audio.pickup();
      }
    } else if (this.input.pressed(0, 'left') || this.input.pressed(0, 'right')) {
      // Ligne difficulté : FACILE / NORMAL / DIFFICILE (cyclique).
      this.audio.ensure();
      this.audio.pickup();
      o.cycleDifficulty(this.input.pressed(0, 'right') ? 1 : -1);
    }
    // Retour au titre.
    if (this.input.pressedSystem('back') || this.input.pressedSystem('confirm')) {
      o.save();
      this.state = 'title';
    }
  }

  /**
   * Saisie arcade du nom (3 lettres) :
   * HAUT/BAS = lettre suivante/précédente (avec wrap), GAUCHE/DROITE = curseur,
   * tir du joueur ou ENTREE/ESPACE = valider.
   */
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

  /**
   * Détection de collisions (hitboxes rectangulaires, chevauchement AABB) :
   * 1. balles des joueurs  -> ennemis (et boss)
   * 2. balles ennemies     -> joueurs
   * 3. contact ennemis     -> joueurs (l'ennemi de contact est détruit)
   */
  resolveCollisions() {
    const players = this.players.filter((p) => p.active);
    const foes = this.entities.filter((e) => e.isEnemy && e.alive);
    const bullets = this.entities.filter((e) => e.isBullet && e.alive);

    for (const b of bullets) {
      if (b.faction === 'player') {
        for (const f of foes) {
          if (b.alive && f.alive && b.overlaps(f)) {
            b.alive = false; // la balle est consommée
            f.hit(b.damage, this, b.ownerIndex); // le score va au tireur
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
          // L'ennemi de contact se sacrifie (sauf boss et bunker, qui sont fixes).
          if (!f.isBoss && !f.isBunker) f.hit(999, this, -1);
        }
      }
    }

    // ramassage des pickups par les joueurs
    const pickups = this.entities.filter((e) => e.isPickup && e.alive);
    for (const pk of pickups) {
      for (const p of players) {
        if (pk.alive && pk.overlaps(p)) {
          pk.alive = false; // le pickup est consommé
          pk.applyTo(p);
          this.audio.pickup();
        }
      }
    }
  }

  /**
   * Lâche éventuellement un pickup à la position donnée (à la mort d'un ennemi).
   * Le type est tiré aléatoirement avec pondération (la vie est rare).
   *
   * La position est ramenée (clamp) dans le viewport visible, avec une marge :
   * le bonus apparaît donc toujours à l'écran (vers le milieu), jamais hors
   * de portée — l'attraction vers le joueur fait le reste.
   */
  maybeDropPickup(x, y) {
    if (Math.random() >= PICKUP.CHANCE) return;
    const cam = this.camera;
    const margeX = 20;
    const margeY = 24;
    const sx = Math.max(cam.x + margeX, Math.min(cam.x + VIEW.W - margeX, x));
    const sy = Math.max(cam.y + margeY, Math.min(cam.y + VIEW.H - margeY, y));
    this.addEntity(new Pickup(sx, sy, randomPickupKind()));
  }

  /**
   * Dégâts de zone (grenades) : tous les ennemis dont le centre est dans le
   * rayon (agrandi de la demi-largeur de la cible) subissent les dégâts.
   */
  damageArea(x, y, radius, damage, ownerIndex) {
    for (const e of this.entities) {
      if (!e.isEnemy || !e.alive) continue;
      const d = Math.hypot(e.cx - x, e.cy - y);
      if (d <= radius + e.w / 2) e.hit(damage, this, ownerIndex);
    }
  }

  /** Instancie un ennemi à partir d'une définition de spawn du niveau. */
  spawnEnemy(def) {
    const { type, x, y } = def;
    let enemy = null;
    if (type === 'soldier') enemy = new Soldier(x, y);
    else if (type === 'runner') enemy = new Runner(x, y);
    else if (type === 'turret') enemy = new Turret(x, y);
    else if (type === 'jeep') enemy = new Jeep(x, y);
    else if (type === 'tank') enemy = new Tank(x, y);
    else if (type === 'bunker') enemy = new Bunker(x, y);
    if (enemy) {
      // La difficulté applique un multiplicateur de HP à tous les ennemis.
      const mult = this.options.difficulty.hp;
      enemy.hp = Math.max(1, Math.round(enemy.hp * mult));
      enemy.maxHp = enemy.hp;
      this.addEntity(enemy);
    }
  }

  /** Appelé par le boss à sa mort : niveau terminé. */
  onBossDefeated() {
    this.boss = null;
    this.state = 'levelclear';
  }

  /** Ajoute une entité au monde (balle, grenade, explosion, ennemi...). */
  addEntity(entity) {
    this.entities.push(entity);
  }
}
