/**
 * Suite de tests headless : pickup-spawn-test (node tests/pickup-spawn-test.mjs)
 */
const ROOT = new URL('../js/', import.meta.url).href;
const load = (p) => import(ROOT + p);

const { Game } = await load('core/game.js');
const { Input } = await load('core/input.js');
const { Audio } = await load('core/audio.js');
const { HighScores } = await load('core/scores.js');
const { STEP, PICKUP, VIEW } = await load('config.js');

let failures = 0;
const check = (label, cond) => { console.log((cond ? 'OK   ' : 'ECHEC') + '  ' + label); if (!cond) failures++; };

const fakeCtx = new Proxy({}, {
  get(t, p) { if (p in t) return t[p]; t[p] = () => {}; return t[p]; },
  set(t, p, v) { t[p] = v; return true; },
});
const listeners = {};
const input = new Input({ addEventListener: (t, fn) => { listeners[t] = fn; } });
const game = new Game({ canvas: { getContext: () => fakeCtx }, input, audio: new Audio(), highScores: new HighScores() });
const press = (c) => listeners.keydown({ code: c, repeat: false, preventDefault: () => {} });

press('Digit1'); game.update(STEP);
for (let i = 0; i < 200 && game.state === 'levelintro'; i++) game.update(STEP);
check('partie en cours', game.state === 'playing');

const saved = PICKUP.CHANCE;
PICKUP.CHANCE = 1; // drop garanti

// ennemi tué tout en HAUT de l'écran (hors zone atteignable directement)
game.spawnEnemy({ type: 'soldier', x: 30, y: game.camera.y + 2 });
game.damageArea(30, game.camera.y + 2, 50, 999, 0);
game.update(STEP);
let pk = game.entities.find(e => e.isPickup);
check('pickup lâché même en haut', !!pk);
const cam = game.camera;
check('pickup x dans le viewport', pk.cx >= cam.x + 20 && pk.cx <= cam.x + VIEW.W - 20);
check('pickup y dans le viewport (visible)', pk.cy >= cam.y + 24 && pk.cy <= cam.y + VIEW.H - 24);

// ennemi tué tout en BAS de l'écran
game.spawnEnemy({ type: 'soldier', x: 220, y: cam.y + VIEW.H - 2 });
game.damageArea(220, cam.y + VIEW.H - 2, 50, 999, 0);
game.update(STEP);
pk = game.entities.filter(e => e.isPickup).pop();
check('pickup bas aussi ramené dans le viewport', pk.cy <= cam.y + VIEW.H - 24 && pk.cx >= cam.x + 20 && pk.cx <= cam.x + VIEW.W - 20);

PICKUP.CHANCE = saved;

console.log(failures === 0 ? 'TOUS LES TESTS SPAWN PICKUP PASSENT' : failures + ' TEST(S) EN ECHEC');
process.exit(failures === 0 ? 0 : 1);
