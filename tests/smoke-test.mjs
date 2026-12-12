/**
 * Suite de tests headless : smoke-test (node tests/smoke-test.mjs)
 */

const ROOT = new URL('../js/', import.meta.url).href;
const load = (p) => import(ROOT + p);

const { Game } = await load('core/game.js');
const { Input } = await load('core/input.js');
const { Audio } = await load('core/audio.js');
const { HighScores, MAX_ENTRIES } = await load('core/scores.js');
const { STEP } = await load('config.js');
const { LEVEL_CONFIGS, LEVEL_COUNT, createLevel } = await load('levels/index.js');

let failures = 0;
const check = (label, cond) => {
  console.log((cond ? 'OK   ' : 'ECHEC') + '  ' + label);
  if (!cond) failures++;
};

// --- tests unitaires HighScores ---
{
  const hs = new HighScores();
  check('table vide au depart', hs.top().length === 0);
  check('score 0 qualifie si table vide', hs.qualifies(0));
  hs.add('BOB', 500); hs.add('AL', 900); const rank = hs.add('ZED', 700);
  check('rang correct (2e)', rank === 1);
  check('tri decroissant', hs.top().map(e => e.score).join() === '900,700,500');
  for (let i = 0; i < 20; i++) hs.add('X' + i, i * 10 + 1000);
  check('table limitee a ' + MAX_ENTRIES, hs.top().length === MAX_ENTRIES);
  const hs2 = new HighScores(hs.storage);
  check('persistance via le meme storage', hs2.top().length === MAX_ENTRIES && hs2.top()[0].score === 1190);
}

// --- niveaux ---
check('6 niveaux charges', LEVEL_COUNT === 6);
check('themes distincts', new Set(Array.from({ length: 6 }, (_, i) => createLevel(i).theme.ground)).size === 6);
check('boss HP croissant', LEVEL_CONFIGS.every((l, i) => i === 0 || l.bossHp > LEVEL_CONFIGS[i - 1].bossHp));

// --- simulation du jeu ---
const fakeCtx = new Proxy({}, {
  get(t, p) { if (p in t) return t[p]; t[p] = () => {}; return t[p]; },
  set(t, p, v) { t[p] = v; return true; },
});
const fakeCanvas = { width: 0, height: 0, getContext: () => fakeCtx, style: {} };
const listeners = {};
const fakeWindow = { addEventListener: (type, fn) => { listeners[type] = fn; } };
const input = new Input(fakeWindow);
const audio = new Audio();
const highScores = new HighScores();
const game = new Game({ canvas: fakeCanvas, input, audio, highScores });

const press = (code) => listeners.keydown({ code, repeat: false, preventDefault: () => {} });
const release = (code) => listeners.keyup({ code });
const skipIntro = () => { for (let i = 0; i < 200 && game.state === 'levelintro'; i++) game.update(STEP); };

check('etat initial = title', game.state === 'title');
press('Digit1'); game.update(STEP); release('Digit1');
check('solo -> levelintro', game.state === 'levelintro');
skipIntro();
check('intro -> playing', game.state === 'playing');

// premiere partie : les ennemis apparaissent
let enemiesRun1 = 0;
for (let i = 0; i < 60 * 5; i++) {
  press('KeyW'); game.update(STEP); release('KeyW');
  enemiesRun1 += game.entities.filter(e => e.isEnemy && e.alive).length;
}
check('partie 1 : ennemis spawnes', enemiesRun1 > 0);

// game over -> titre -> nouvelle partie : REGRESSION, les ennemis doivent reapparaitre
const p = game.players[0];
p.invuln = 0; p.lives = 1; p.score = 0;
p.hurt(game);
game.update(STEP);
check('REGRESSION mort score 0 -> nameentry propose', game.state === 'nameentry');
press('Enter'); game.update(STEP); release('Enter');
check('validation -> gameover', game.state === 'gameover');
press('Enter'); game.update(STEP); release('Enter');
check('gameover -> titre', game.state === 'title');
press('Digit1'); game.update(STEP); release('Digit1');
skipIntro();
check('relance -> playing niveau 1', game.state === 'playing' && game.levelIndex === 0);
let enemiesRun2 = 0;
for (let i = 0; i < 60 * 5; i++) {
  press('KeyW'); game.update(STEP); release('KeyW');
  enemiesRun2 += game.entities.filter(e => e.isEnemy && e.alive).length;
}
check('REGRESSION partie 2 : ennemis respawnes apres relance', enemiesRun2 > 0);

// le boss de fin de niveau doit aussi reapparaitre au relancement
let bossRun2 = false;
for (let i = 0; i < 60 * 60 && !bossRun2; i++) {
  for (const pl of game.players) { pl.lives = 999; pl.invuln = 9999; }
  press('KeyW'); game.update(STEP); release('KeyW');
  if (game.boss) bossRun2 = true;
  if (game.state !== 'playing') break;
}
check('REGRESSION partie 2 : boss de fin present', bossRun2);

// pause + grenade
const before = game.players[0].grenades;
press('KeyP'); game.update(STEP); release('KeyP');
check('pause', game.state === 'paused');
press('KeyP'); game.update(STEP); release('KeyP');
check('reprise', game.state === 'playing');
press('ShiftLeft'); game.update(STEP); release('ShiftLeft');
check('grenade consommee', game.players[0].grenades === before - 1);

console.log(failures === 0 ? 'TOUS LES TESTS PASSENT' : failures + ' TEST(S) EN ECHEC');
process.exit(failures === 0 ? 0 : 1);
