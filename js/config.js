/**
 * Constantes globales du jeu.
 * Toutes les dimensions sont exprimées en pixels logiques (résolution Master System 256x192).
 */

export const VIEW = { W: 256, H: 192 };
export const SCALE = 3; // agrandissement du canvas à l'écran

/** Boucle de jeu à pas fixe : 60 mises à jour par seconde. */
export const STEP = 1 / 60;

export const PLAYER = {
  W: 10,
  H: 12,
  SPEED: 78, // px/s
  FIRE_COOLDOWN: 0.22, // s entre deux tirs
  START_LIVES: 3,
  START_GRENADES: 5,
  INVULN_TIME: 2, // s d'invulnérabilité après un coup
};

export const BULLET = {
  W: 2,
  H: 6,
  PLAYER_SPEED: 240,
  ENEMY_SPEED: 95,
  DAMAGE: 1,
};

export const GRENADE = {
  W: 4,
  H: 4,
  SPEED: 150,
  FUSE: 1.3, // s avant explosion
  RADIUS: 42,
  DAMAGE: 5,
};

export const EXPLOSION = {
  DURATION: 0.45, // s
  MAX_RADIUS: 30,
};

export const SCROLL_SPEED = 30; // px/s, vitesse de défilement du niveau

export const SCORES = {
  runner: 50,
  soldier: 100,
  turret: 200,
  boss: 5000,
};

/** Couleur d'accent de chaque joueur (sprite, balles, HUD). */
export const PLAYER_COLORS = ['#7ec850', '#58a6ff']; // J1 vert kaki, J2 bleu

export const COLORS = {
  playerBullet: '#ffe066',
  enemyBullet: '#ff5252',
  hud: '#c8d6c0',
  hudAccent: '#7ec850',
  bossBar: '#ff5252',
  bossBarBg: '#3a0d0d',
};
