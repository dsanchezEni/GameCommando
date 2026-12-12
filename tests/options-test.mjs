/**
 * Suite de tests headless : options-test (node tests/options-test.mjs)
 */
const ROOT = new URL('../js/', import.meta.url).href;
const load = (p) => import(ROOT + p);

const { Game } = await load('core/game.js');
const { Input } = await load('core/input.js');
const { Audio } = await load('core/audio.js');
const { HighScores } = await load('core/scores.js');
const { Options, DIFFICULTIES, VOLUME_MAX } = await load('core/options.js');
const { STEP, SCORES } = await load('config.js');

let failures = 0;
const check = (label, cond) => {
  console.log((cond ? 'OK   ' : 'ECHEC') + '  ' + label);
  if (!cond) failures++;
};

// --- unité Options ---
{
  const o = new Options(); // repli mémoire dans Node
  check('volume par defaut = 7', o.volume === 7);
  check('difficulte par defaut = NORMAL', o.difficulty.id === 'normal');
  o.setVolume(99);
  check('volume borne a ' + VOLUME_MAX, o.volume === VOLUME_MAX);
  o.setVolume(-5);
  check('volume borne a 0', o.volume === 0);
  o.setVolume(4);
  o.cycleDifficulty(1);
  check('difficulte suivante = DIFFICILE', o.difficulty.id === 'difficile');
  o.cycleDifficulty(1);
  check('difficulte boucle sur FACILE', o.difficulty.id === 'facile');
  const o2 = new Options(o.storage);
  check('options persistees (volume 4, facile)', o2.volume === 4 && o2.difficulty.id === 'facile');
  check('DIFFICULTIES a 3 niveaux', DIFFICULTIES.length === 3);
}

// --- intégration écran d'options dans le jeu ---
const fakeCtx = new Proxy({}, {
  get(t, p) { if (p in t) return t[p]; t[p] = () => {}; return t[p]; },
  set(t, p, v) { t[p] = v; return true; },
});
const fakeCanvas = { width: 0, height: 0, getContext: () => fakeCtx, style: {} };
const listeners = {};
const fakeWindow = { addEventListener: (type, fn) => { listeners[type] = fn; } };
const input = new Input(fakeWindow);
const audio = new Audio();
const options = new Options();
const game = new Game({ canvas: fakeCanvas, input, audio, highScores: new HighScores(), options });

const press = (code) => listeners.keydown({ code, repeat: false, preventDefault: () => {} });
const release = (code) => listeners.keyup({ code });

check('titre au depart', game.state === 'title');
check('volume applique a l audio au demarrage', audio.volume === options.volume / VOLUME_MAX);
press('Digit3'); game.update(STEP); release('Digit3');
check('3 -> ecran options', game.state === 'options');

// ligne 0 = volume : augmenter avec DROITE (KeyD)
press('KeyD'); game.update(STEP); release('KeyD');
check('volume 7 -> 8', options.volume === 8);
check('volume audio mis a jour', Math.abs(audio.volume - 0.8) < 1e-9);

// passer a la ligne difficulté et la monter
press('KeyS'); game.update(STEP); release('KeyS');
check('navigation ligne 1 (difficulte)', game.optionRow === 1);
press('KeyD'); game.update(STEP); release('KeyD');
check('difficulte -> DIFFICILE', options.difficulty.id === 'difficile');

// retour au titre avec ECHAP
press('Escape'); game.update(STEP); release('Escape');
check('ECHAP -> retour titre', game.state === 'title');

// la difficulté DIFFICILE scale les HP ennemis (soldat 2 HP -> 3)
press('Digit1'); game.update(STEP); release('Digit1');
for (let i = 0; i < 200 && game.state === 'levelintro'; i++) game.update(STEP);
game.spawnEnemy({ type: 'soldier', x: 50, y: 20 });
const soldier = game.entities.find(e => e.isEnemy && !e.isBoss);
check('soldat a 3 HP en DIFFICILE (2 x 1.5)', soldier.hp === 3);

console.log(failures === 0 ? 'TOUS LES TESTS OPTIONS PASSENT' : failures + ' TEST(S) EN ECHEC');
process.exit(failures === 0 ? 0 : 1);
