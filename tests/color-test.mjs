/**
 * Suite de tests headless : color-test (node tests/color-test.mjs)
 */
const ROOT = new URL('../js/', import.meta.url).href;
const load = (p) => import(ROOT + p);

const { playerSprite } = await load('render/sprites.js');
const { PLAYER_COLORS, BULLET } = await load('config.js');
const { Bullet } = await load('entities/bullet.js');

let failures = 0;
const check = (label, cond) => {
  console.log((cond ? 'OK   ' : 'ECHEC') + '  ' + label);
  if (!cond) failures++;
};

const s0 = playerSprite(0);
const s1 = playerSprite(1);
check('J1 et J2 ont des palettes différentes', s0.palette.u !== s1.palette.u && s0.palette.g !== s1.palette.g);
check('meme silhouette pour les deux joueurs', s0.rows.join() === s1.rows.join());
check('PLAYER_COLORS a 2 couleurs distinctes', PLAYER_COLORS.length >= 2 && PLAYER_COLORS[0] !== PLAYER_COLORS[1]);

const b0 = new Bullet(0, 0, 0, -BULLET.PLAYER_SPEED, 'player', 0, PLAYER_COLORS[0]);
const b1 = new Bullet(0, 0, 0, -BULLET.PLAYER_SPEED, 'player', 1, PLAYER_COLORS[1]);
check('balles J1/J2 colorees differemment', b0.color !== b1.color && b0.color === PLAYER_COLORS[0]);

console.log(failures === 0 ? 'TOUS LES TESTS COULEUR PASSENT' : failures + ' ECHEC(S)');
process.exit(failures === 0 ? 0 : 1);
