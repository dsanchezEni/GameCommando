/**
 * Suite de tests headless : camera-test (node tests/camera-test.mjs)
 */
const ROOT = new URL('../js/', import.meta.url).href;
const load = (p) => import(ROOT + p);

const { Game } = await load('core/game.js');
const { Input } = await load('core/input.js');
const { Audio } = await load('core/audio.js');
const { HighScores } = await load('core/scores.js');
const { Camera } = await load('core/camera.js');
const { STEP, SCROLL_TRIGGER, VIEW } = await load('config.js');

let failures = 0;
const check = (label, cond) => { console.log((cond ? 'OK   ' : 'ECHEC') + '  ' + label); if (!cond) failures++; };

// --- unité Camera.updateFollow ---
{
  const cam = new Camera(VIEW.H * 7);
  const player = { y: cam.y + 40 }; // joueur en BAS de l'écran (screenY = VIEW.H-40)
  for (let i = 0; i < 120; i++) cam.updateFollow(STEP, 30, [player]);
  check('joueur en bas -> camera immobile', cam.y === 0);
  player.y = cam.y + VIEW.H - 30; // joueur près du HAUT de l'écran (screenY=30)
  for (let i = 0; i < 60; i++) cam.updateFollow(STEP, 30, [player]);
  check('joueur en haut -> camera remonte', cam.y > 0);
  for (let i = 0; i < 60 * 120; i++) { player.y = cam.y + VIEW.H - 10; cam.updateFollow(STEP, 30, [player]); }
  check('camera bornee a la fin du niveau', cam.y === cam.maxY);
  cam.lock();
  const yLock = cam.y;
  cam.updateFollow(STEP, 30, [{ y: cam.y + VIEW.H - 5 }]);
  check('camera verrouillée ne bouge plus', cam.y === yLock);
}

// --- intégration : defilement piloté par le joueur en partie ---
const fakeCtx = new Proxy({}, {
  get(t, p) { if (p in t) return t[p]; t[p] = () => {}; return t[p]; },
  set(t, p, v) { t[p] = v; return true; },
});
const listeners = {};
const input = new Input({ addEventListener: (t, fn) => { listeners[t] = fn; } });
const game = new Game({ canvas: { getContext: () => fakeCtx }, input, audio: new Audio(), highScores: new HighScores() });
const press = (c) => listeners.keydown({ code: c, repeat: false, preventDefault: () => {} });
const release = (c) => listeners.keyup({ code: c });

press('Digit1'); game.update(STEP);
for (let i = 0; i < 200 && game.state === 'levelintro'; i++) game.update(STEP);
check('partie en cours', game.state === 'playing');

// 2 s sans toucher : la caméra ne bouge pas
for (let i = 0; i < 120; i++) game.update(STEP);
check('sans action du joueur -> pas de defilement', game.camera.y === 0);

// le joueur monte : la caméra suit
press('KeyW');
for (let i = 0; i < 60 * 10; i++) game.update(STEP);
release('KeyW');
check('joueur en haut -> defilement', game.camera.y > 50);
check('joueur reste dans le viewport', game.players[0].y >= game.camera.y + 12);

console.log(failures === 0 ? 'TOUS LES TESTS CAMERA PASSENT' : failures + ' TEST(S) EN ECHEC');
process.exit(failures === 0 ? 0 : 1);
