/**
 * Suite de tests headless : bunker-test (node tests/bunker-test.mjs)
 */
const ROOT = new URL('../js/', import.meta.url).href;
const load = (p) => import(ROOT + p);

const { Game } = await load('core/game.js');
const { Input } = await load('core/input.js');
const { Audio } = await load('core/audio.js');
const { HighScores } = await load('core/scores.js');
const { Bunker } = await load('entities/enemies/bunker.js');
const { STEP, SCORES, BUNKER } = await load('config.js');
const { LEVEL_CONFIGS } = await load('levels/index.js');

let failures = 0;
const check = (label, cond) => {
  console.log((cond ? 'OK   ' : 'ECHEC') + '  ' + label);
  if (!cond) failures++;
};

check('tous les niveaux contiennent des bunkers',
  LEVEL_CONFIGS.every(cfg => cfg.spawns.some(s => s.type === 'bunker' && s.entry === 'ground')));

const fakeCtx = new Proxy({}, {
  get(t, p) { if (p in t) return t[p]; t[p] = () => {}; return t[p]; },
  set(t, p, v) { t[p] = v; return true; },
});
const fakeCanvas = { width: 0, height: 0, getContext: () => fakeCtx, style: {} };
const listeners = {};
const fakeWindow = { addEventListener: (type, fn) => { listeners[type] = fn; } };
const input = new Input(fakeWindow);
const game = new Game({ canvas: fakeCanvas, input, audio: new Audio(), highScores: new HighScores() });

const press = (code) => listeners.keydown({ code, repeat: false, preventDefault: () => {} });
press('Digit1'); game.update(STEP);
for (let i = 0; i < 200 && game.state === 'levelintro'; i++) game.update(STEP);

game.spawnEnemy({ type: 'bunker', x: 128, y: 100 });
const bunker = game.entities.find(e => e instanceof Bunker);
check('spawnEnemy cree un Bunker', !!bunker);
check('HP bunker = ' + BUNKER.HP, bunker && bunker.hp === BUNKER.HP);

// --- immobile ---
const y0 = bunker.y, x0 = bunker.x;
for (let i = 0; i < 30; i++) game.update(STEP);
check('bunker immobile', bunker.alive && bunker.x === x0 && bunker.y === y0);

// --- contact joueur : le joueur est touché mais le bunker survit ---
const p = game.players[0];
p.invuln = 0;
bunker.x = p.x; bunker.y = p.y; // on les superpose
const lives0 = p.lives;
game.update(STEP);
check('contact : joueur touché', p.lives === lives0 - 1);
check('contact : bunker PAS sacrifie', bunker.alive);

// --- destructible par les dégâts de zone (grenade) ---
const s0 = p.score;
game.damageArea(bunker.cx, bunker.cy, 60, 999, 0);
game.update(STEP);
check('bunker detruit par degats de zone', !bunker.alive);
check('bunker rapporte +' + SCORES.bunker + ' points', p.score >= s0 + SCORES.bunker);

// --- destructible aussi par les balles du joueur (HP > 1 : résiste à un tir) ---
game.spawnEnemy({ type: 'bunker', x: 60, y: 80 });
const b2 = game.entities.find(e => e instanceof Bunker && e.alive);
b2.hit(1, game, 0); // 1 dégât de balle
game.update(STEP);
check('bunker resiste a un tir (HP-1)', b2.alive && b2.hp === BUNKER.HP - 1);

console.log(failures === 0 ? 'TOUS LES TESTS BUNKER PASSENT' : failures + ' TEST(S) EN ECHEC');
process.exit(failures === 0 ? 0 : 1);
