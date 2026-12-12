/**
 * Sprites en pixel-art définis directement en code : chaque sprite est une
 * grille de caractères, chaque caractère étant une couleur de la palette.
 * Aucun fichier image requis.
 */

/** Silhouette humanoïde commune (12x14), recolorée selon l'entité. */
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

const GRENADE = [
  '.mm.',
  'mmmm',
  'mmmm',
  '.mm.',
];

/** Palettes du personnage joueur, une par joueur (J1 kaki, J2 bleu). */
const PLAYER_PALETTES = [
  { n: '#3a3a3a', g: '#2f5d2a', s: '#e0b080', u: '#4a7a3a', b: '#23301c' },
  { n: '#3a3a3a', g: '#24406e', s: '#e0b080', u: '#3a5da8', b: '#1c2438' },
];

/** Sprite du joueur d'indice donné, avec sa propre palette de couleurs. */
export function playerSprite(index) {
  return { rows: HUMANOID, palette: PLAYER_PALETTES[index % PLAYER_PALETTES.length] };
}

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
};

/**
 * Dessine un sprite en (x, y) dans le contexte, en coordonnées écran.
 * @param {CanvasRenderingContext2D} ctx
 * @param {{rows: string[], palette: Object<string, string>}} sprite
 */
export function drawSprite(ctx, sprite, x, y) {
  const { rows, palette } = sprite;
  for (let row = 0; row < rows.length; row++) {
    const line = rows[row];
    for (let col = 0; col < line.length; col++) {
      const color = palette[line[col]];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(x + col, y + row, 1, 1);
    }
  }
}

export function spriteWidth(sprite) {
  return sprite.rows[0].length;
}

export function spriteHeight(sprite) {
  return sprite.rows.length;
}
