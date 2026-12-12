/**
 * Fichier de configuration central.
 * Toutes les constantes du jeu sont regroupées ici pour éviter les nombres
 * magiques dispersés dans le code. Les dimensions sont exprimées en pixels
 * logiques (résolution Master System 256x192), le rendu étant agrandi x3.
 */

/** Dimensions de la zone de jeu visible, en pixels logiques. */
export const VIEW = { W: 256, H: 192 };

/** Facteur d'agrandissement du canvas à l'écran (rendu pixel art net). */
export const SCALE = 3;

/**
 * Pas de temps fixe de la boucle de jeu : 60 mises à jour par seconde.
 * La boucle accumule le temps réel et ne fait tourner la simulation que
 * par pas de STEP, ce qui garantit une vitesse de jeu constante.
 */
export const STEP = 1 / 60;

/** Constantes du joueur (communes aux deux joueurs). */
export const PLAYER = {
  W: 10,               // largeur de la hitbox
  H: 12,               // hauteur de la hitbox
  SPEED: 78,           // vitesse de déplacement en px/s
  FIRE_COOLDOWN: 0.22, // délai minimum entre deux tirs, en secondes
  START_LIVES: 3,      // nombre de vies au début de la partie
  START_GRENADES: 5,   // grenades de départ
  INVULN_TIME: 2,      // durée d'invulnérabilité après un coup, en secondes
};

/** Constantes des projectiles. */
export const BULLET = {
  W: 2,
  H: 6,
  PLAYER_SPEED: 240, // vitesse des balles des joueurs (px/s)
  ENEMY_SPEED: 95,   // vitesse des balles ennemies (px/s)
  DAMAGE: 1,
};

/** Constantes des grenades (armes de zone). */
export const GRENADE = {
  W: 4,
  H: 4,
  SPEED: 150,  // vitesse de lancer (px/s)
  FUSE: 1.3,   // durée avant explosion (s)
  RADIUS: 42,  // rayon de dégâts de l'explosion (px)
  DAMAGE: 5,   // dégâts infligés dans le rayon
};

/** Constantes de l'animation d'explosion ( purement visuelle ici ). */
export const EXPLOSION = {
  DURATION: 0.45,   // durée de l'animation (s)
  MAX_RADIUS: 30,   // rayon maximal du cercle dessiné (px)
};

/** Vitesse de défilement vertical par défaut des niveaux (px/s). */
export const SCROLL_SPEED = 30;

/** Points rapportés par type d'ennemi vaincu. */
export const SCORES = {
  runner: 50,
  soldier: 100,
  turret: 200,
  boss: 5000,
};

/** Couleur d'accent de chaque joueur (sprite, balles, libellé HUD). */
export const PLAYER_COLORS = ['#7ec850', '#58a6ff']; // J1 vert kaki, J2 bleu

/** Palette de couleurs diverses utilisées par le rendu. */
export const COLORS = {
  playerBullet: '#ffe066',
  enemyBullet: '#ff5252',
  hud: '#c8d6c0',
  hudAccent: '#7ec850',
  bossBar: '#ff5252',
  bossBarBg: '#3a0d0d',
};
