/**
 * Suite de tests headless : pickup-test (node tests/pickup-test.mjs)
 */
const ROOT = new URL('../js/', import.meta.url).href;
const load = (p) => import(ROOT + p);

const { Game } = await load('core/game.js');
const { Input } = await load('core/input.js');
const { Audio } = await load('core/audio.js');
const { HighScores } = await load('core/scores.js');
const { STEP, PICKUP } = await load('config.js');
const { Pickup, randomPickupKind, PICKUP_KINDS } = await load('entities/pickup.js');

let failures = 0;
const check = (label, cond) => {
  console.log((cond ? 'OK   ' : 'ECHEC') + '  ' + label);
  if (!cond) failures++;
};

// --- tirage aléatoire des types ---
const seen = new Set();
for (let i = 0; i < 500; i++) seen.add(randomPickupKind());
check('randomPickupKind ne renvoie que des types valides', [...seen].every(k => PICKUP_KINDS.includes(k)));
check('les 3 types finissent par sortir', seen.size === 3);

// --- effets applyTo + plafonds ---
const fake = { score: 0, grenades: 8, lives: 9 };
new Pickup(0, 0, 'score').applyTo(fake);
check('pickup score : +500', fake.score === PICKUP.SCORE_VALUE);
new Pickup(0, 0, 'grenade').applyTo(fake);
check('pickup grenade : +3 avec plafond MAX_GRENADES', fake.grenades === PICKUP.MAX_GRENADES);
new Pickup(0, 0, 'life').applyTo(fake);
check('pickup vie : +1 avec plafond MAX_LIVES', fake.lives === PICKUP.MAX_LIVES);

// --- intégration : mort d'un ennemi -> drop (chance forcee a 1) -> collecte ---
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

const savedChance = PICKUP.CHANCE;
PICKUP.CHANCE = 1; // drop garanti pour le test
game.spawnEnemy({ type: 'soldier', x: game.players[0].cx, y: game.players[0].y - 30 });
game.damageArea(game.players[0].cx, game.players[0].y - 30, 50, 999, 0);
game.update(STEP);
check('ennemi tue -> pickup laché (chance=1)', game.entities.some(e => e.isPickup));
PICKUP.CHANCE = savedChance;

// collecte : on pose un pickup de chaque type sur le joueur et on vérifie l'effet
const p = game.players[0];
const score0 = p.score, gren0 = p.grenades, lives0 = p.lives;
const pk1 = new Pickup(p.cx, p.cy, 'score'); game.addEntity(pk1);
const pk2 = new Pickup(p.cx, p.cy, 'grenade'); game.addEntity(pk2);
const pk3 = new Pickup(p.cx, p.cy, 'life'); game.addEntity(pk3);
game.update(STEP);
check('pickup score ramassé', p.score === score0 + PICKUP.SCORE_VALUE);
check('pickup grenade ramassé', p.grenades === Math.min(PICKUP.MAX_GRENADES, gren0 + PICKUP.GRENADE_AMOUNT));
check('pickup vie ramassé', p.lives === lives0 + 1);
check('pickups consommes apres collecte', !pk1.alive && !pk2.alive && !pk3.alive);


// --- REGRESSION : un pickup lâché EN HAUT de l'écran rejoint le joueur ---
{
  const listeners = {};
  const input2 = new Input({ addEventListener: (t, fn) => { listeners[t] = fn; } });
  const game2 = new Game({ canvas: fakeCanvas, input: input2, audio: new Audio(), highScores: new HighScores() });
  const press2 = (c) => listeners.keydown({ code: c, repeat: false, preventDefault: () => {} });
  press2('Digit1'); game2.update(STEP);
  for (let i = 0; i < 200 && game2.state === 'levelintro'; i++) game2.update(STEP);

  const pl = game2.players[0];
  // pickup lâché 60 px au-dessus du joueur en coordonnées monde (haut de l'écran)
  const pk = new Pickup(pl.cx, pl.cy + 60, 'score'); // 60 px AU-DESSUS en monde = haut d'écran
  game2.addEntity(pk);
  const dist0 = Math.hypot(pk.cx - pl.cx, pk.cy - pl.cy);
  const s0 = pl.score;
  let collected = false;
  for (let i = 0; i < 120 && !collected; i++) {
    game2.update(STEP);
    collected = !pk.alive;
  }
  const dist1 = Math.hypot(pk.cx - pl.cx, pk.cy - pl.cy);
  check('pickup attire vers le joueur (distance diminue)', dist1 < dist0);
  check('pickup haut de ecran ramasse par le joueur', collected && pl.score === s0 + PICKUP.SCORE_VALUE);
}

console.log(failures === 0 ? 'TOUS LES TESTS PICKUP PASSENT' : failures + ' TEST(S) EN ECHEC');
process.exit(failures === 0 ? 0 : 1);
