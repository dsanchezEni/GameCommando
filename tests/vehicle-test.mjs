/**
 * Suite de tests headless : vehicle-test (node tests/vehicle-test.mjs)
 */
const ROOT = new URL('../js/', import.meta.url).href;
const load = (p) => import(ROOT + p);

const { Game } = await load('core/game.js');
const { Input } = await load('core/input.js');
const { Audio } = await load('core/audio.js');
const { HighScores } = await load('core/scores.js');
const { Jeep } = await load('entities/enemies/jeep.js');
const { Tank } = await load('entities/enemies/tank.js');
const { STEP, SCORES, JEEP, TANK } = await load('config.js');
const { LEVEL_CONFIGS } = await load('levels/index.js');

let failures = 0;
const check = (label, cond) => {
  console.log((cond ? 'OK   ' : 'ECHEC') + '  ' + label);
  if (!cond) failures++;
};

// --- présence des véhicules dans les niveaux ---
check('niveau 1 a un tank', LEVEL_CONFIGS[0].spawns.some(s => s.type === 'tank'));
check('niveaux 2 a 6 contiennent jeeps et/ou tanks',
  LEVEL_CONFIGS.slice(1).every(cfg => cfg.spawns.some(s => s.type === 'jeep' || s.type === 'tank')));
check('niveau 6 contient les deux types',
  ['jeep', 'tank'].every(t => LEVEL_CONFIGS[5].spawns.some(s => s.type === t)));

// --- instanciation via spawnEnemy ---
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
check('partie en cours', game.state === 'playing');

game.spawnEnemy({ type: 'jeep', x: 60, y: 10 });
game.spawnEnemy({ type: 'tank', x: 160, y: 10 });
const jeep = game.entities.find(e => e instanceof Jeep);
const tank = game.entities.find(e => e instanceof Tank);
check('spawnEnemy cree un Jeep', !!jeep);
check('spawnEnemy cree un Tank', !!tank);
check('HP jeep = ' + JEEP.HP, jeep && jeep.hp === JEEP.HP);
check('HP tank = ' + TANK.HP + ' (resistant)', tank && tank.hp === TANK.HP);

// --- la salve du tank tire 3 balles en éventail ---
const before = game.entities.filter(e => e.isBullet).length;
tank.shootTimer = 0;
game.update(STEP);
const newBullets = game.entities.filter(e => e.isBullet).length - before;
check('tank tire une salve de 3 balles', newBullets === 3);

// --- le jeep zigzague (sa position x change) ---
const x0 = jeep.x;
for (let i = 0; i < 30; i++) game.update(STEP);
check('jeep descend et zigzague', jeep.y < 10 && jeep.x !== x0);

// --- tuer un jeep rapporte 300 points au tireur ---
const p = game.players[0];
const s0 = p.score;
game.damageArea(jeep.cx, jeep.cy, 50, 999, 0);
game.update(STEP);
check('jeep tue -> +' + SCORES.jeep + ' points', p.score === s0 + SCORES.jeep);
check('jeep mort', !jeep.alive);

console.log(failures === 0 ? 'TOUS LES TESTS VEHICULES PASSENT' : failures + ' TEST(S) EN ECHEC');
process.exit(failures === 0 ? 0 : 1);
