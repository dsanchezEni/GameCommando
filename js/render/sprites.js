/**
 * Sprites en pixel-art définis directement en code.
 *
 * Chaque sprite est une grille de caractères (une chaîne = une ligne de
 * pixels) où chaque caractère est une clé de la palette de couleurs associée.
 * Aucun fichier image n'est requis : tout est dessiné pixel par pixel.
 * Le point ('.') est le seul caractère "transparent" (absent de la palette).
 */

/**
 * Silhouette humanoïde commune (12x14), recolorée selon l'entité :
 * fusil (n) levé, casque (g), visage (s), uniforme (u), bottes (b).
 */
const HUMANOID = [
  '.....nn.....',
  '....nnnn....',
  '....gggg....',
  '...gggggg...',
  '...gssssg...',
  '...ssssss...',
  '....ssss....',
  '..uuuuuu....',
  '.uuuuuuuu...',
  '..uuuuuu....',
  '..bb..bb....',
  '..bb..bb....',
  '.bbb..bbb...',
];

/** Tourelle (12x10) : tourelle (h), canon (n), base (b). */
const TURRET = [
  '............',
  '....hhhh....',
  '...hhhhhh...',
  '....nnnn....',
  '....nnnn....',
  '..bbbbbb....',
  '.bbbbbbbb...',
  '.bbbbbbbb...',
  'bbbbbbbbbb..',
];

/** Hélicoptère (24x12) : rotors (r), mât (n), carlingue (c), hublots (w), patins (b). */
const HELI = [
  '........................',
  '....rr..............rr..',
  '.....rrrrrrrrrrrrrrrr...',
  '.........nnnnnn.........',
  '........nnnnnnnn........',
  '..cccccccccccccccccc....',
  '.cccccccccccccccccccc...',
  '.cwwccccccccccccccwwc...',
  '..cccccccccccccccccc....',
  '.....cccccccccccc.......',
  '........cccccc..........',
  '........b....b..........',
];

/** Grenade (4x4). */
const GRENADE = [
  '.mm.',
  'mmmm',
  'mmmm',
  '.mm.',
];

/**
 * Jeep vue de dessus (14x12) : roues (k) sur les côtés, caisse (d) olive,
 * pare-brise (w) clair à l'avant (en haut).
 */
const JEEP = [
  '.kk........kk.',
  'kkddddddddddkk',
  '..kwwddddwwk..',
  '..kddddddddk..',
  '..kddddddddk..',
  '..kddddddddk..',
  '..kddddddddk..',
  '..kddddddddk..',
  '..kwwddddwwk..',
  '..kddddddddk..',
  'kkddddddddddkk',
  '.kk........kk.',
];

/**
 * Bunker (16x12) : sacs de sable (s) formant un abri autour du poste de tir
 * (b), avec le canon (n) qui dépasse vers le haut.
 */
const BUNKER = [
  '.......nn.......',
  '......nnnn......',
  '..ssssssssssss..',
  '.sbbbbbbbbbbbbs.',
  '.sbbbbbbbbbbbbs.',
  '.sbbbbbbbbbbbbs.',
  '.sbbbbbbbbbbbbs.',
  '.sbbbbbbbbbbbbs.',
  '.sbbbbbbbbbbbbs.',
  '..ssssssssssss..',
  '.ssssssssssssss.',
  '................',
];

/**
 * Tank vu de dessus (16x14) : chenilles (k), caisse (d), tourelle (c)
 * au centre, canon (n) pointé vers le haut.
 */
const TANK = [
  '.......nn.......',
  '......nnnn......',
  '..kkkkkkkkkkkk..',
  '.kkddddddddddkk.',
  '.kddddddddddddk.',
  '.kddccccccddddk.',
  '.kddccccccddddk.',
  '.kddddddddddddk.',
  '.kddccccccddddk.',
  '.kddccccccddddk.',
  '.kddddddddddddk.',
  '.kddddddddddddk.',
  '.kkddddddddddkk.',
  '..kkkkkkkkkkkk..',
];

/**
 * Palettes du personnage joueur, une par joueur :
 * J1 en kaki/vert (comme le commando original), J2 en bleu.
 */
const PLAYER_PALETTES = [
  { n: '#3a3a3a', g: '#2f5d2a', s: '#e0b080', u: '#4a7a3a', b: '#23301c' },
  { n: '#3a3a3a', g: '#24406e', s: '#e0b080', u: '#3a5da8', b: '#1c2438' },
];

/**
 * Retourne le sprite du joueur d'indice donné, avec sa propre palette.
 * L'indice est pris modulo le nombre de palettes (sécurité si > 2 joueurs).
 */
export function playerSprite(index) {
  return { rows: HUMANOID, palette: PLAYER_PALETTES[index % PLAYER_PALETTES.length] };
}

/** Sprites des ennemis et projectiles (palette fixe par type). */
export const SPRITES = {
  soldier: {
    rows: HUMANOID,
    palette: { n: '#222222', g: '#6e2b1f', s: '#d8a878', u: '#8a4a2f', b: '#33160f' },
  },
  runner: {
    rows: HUMANOID,
    palette: { n: '#222222', g: '#3a3a6e', s: '#e0b080', u: '#4a4a9a', b: '#1c1c33' },
  },
  turret: {
    rows: TURRET,
    palette: { h: '#5a5a4a', n: '#2c2c2c', b: '#6e6e58' },
  },
  heli: {
    rows: HELI,
    palette: { r: '#888888', n: '#333333', c: '#7a2e2e', w: '#c8d6c0', b: '#222222' },
  },
  grenade: {
    rows: GRENADE,
    palette: { m: '#2e4a1e' },
  },
  jeep: {
    rows: JEEP,
    palette: { k: '#1c1c1c', d: '#5a6e2e', w: '#c8d6c0' },
  },
  tank: {
    rows: TANK,
    palette: { k: '#1c1c1c', d: '#4a5240', c: '#6e7a5a', n: '#2c2c2c' },
  },
  bunker: {
    rows: BUNKER,
    palette: { s: '#a8935a', b: '#5a5244', n: '#2c2c2c' },
  },
};

/**
 * Dessine un sprite en (x, y) dans le contexte, en coordonnées écran.
 * Chaque caractère de la grille devient un fillRect d'un pixel.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {{rows: string[], palette: Object<string, string>}} sprite
 */
export function drawSprite(ctx, sprite, x, y) {
  const { rows, palette } = sprite;
  for (let row = 0; row < rows.length; row++) {
    const line = rows[row];
    for (let col = 0; col < line.length; col++) {
      const color = palette[line[col]];
      if (!color) continue; // '.' = transparent
      ctx.fillStyle = color;
      ctx.fillRect(x + col, y + row, 1, 1);
    }
  }
}

/** Largeur en pixels d'un sprite (longueur de sa première ligne). */
export function spriteWidth(sprite) {
  return sprite.rows[0].length;
}

/** Hauteur en pixels d'un sprite (nombre de lignes). */
export function spriteHeight(sprite) {
  return sprite.rows.length;
}
