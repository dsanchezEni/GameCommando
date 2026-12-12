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

/**
 * Ligne de déclenchement du défilement piloté par le joueur : quand un joueur
 * actif atteint cette hauteur (en px depuis le haut de l'écran) ou au-dessus,
 * la caméra remonte à SCROLL_SPEED. Sinon l'écran reste fixe.
 */
export const SCROLL_TRIGGER = 64;

/** Constantes des pickups (bonus lâchés par les ennemis vaincus). */
export const PICKUP = {
  W: 10,
  H: 10,
  FALL_SPEED: 26,     // vitesse de descente initiale (px/s)
  ATTRACT_SPEED: 60,  // vitesse d'attraction vers le joueur le plus proche (px/s)
  CHANCE: 0.18,     // probabilité de drop à la mort d'un ennemi
  SCORE_VALUE: 500, // points du bonus de score
  GRENADE_AMOUNT: 3, // grenades rendues par un pickup grenade
  MAX_GRENADES: 9,  // plafond de grenades
  MAX_LIVES: 9,     // plafond de vies
  LIFE_WEIGHT: 0.15, // poids relatif du pickup vie (rare) parmi les drops
};

/** Comportement du jeep ennemi (véhicule rapide). */
export const JEEP = {
  W: 14,
  H: 12,
  HP: 4,
  SPEED: 45,                        // descente en px/s
  WOBBLE: 30,                       // amplitude du zigzag horizontal (px/s)
  FIRE_INTERVAL: [1.2, 2.0],        // plage aléatoire entre deux tirs (s)
  BULLET_SPEED: 120,
};

/** Comportement du tank ennemi (véhicule lourd). */
export const TANK = {
  W: 16,
  H: 14,
  HP: 12,
  SPEED: 18,                        // avance lentement (px/s)
  FIRE_INTERVAL: [1.8, 2.6],        // plage aléatoire entre deux salves (s)
  BULLET_SPEED: 100,
  SPREAD: 0.25,                     // demi-angle de l'éventail de 3 balles (radians)
};

/** Comportement du bunker destructible (fortification fixe au sol). */
export const BUNKER = {
  W: 16,
  H: 12,
  HP: 8,                        // destructible après plusieurs tirs
  FIRE_INTERVAL: [1.6, 2.4],    // plage aléatoire entre deux tirs aimed (s)
  BULLET_SPEED: 105,
};

/** Points rapportés par type d'ennemi vaincu. */
export const SCORES = {
  runner: 50,
  soldier: 100,
  turret: 200,
  bunker: 150, // bunker détruit
  jeep: 300,
  tank: 500,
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
