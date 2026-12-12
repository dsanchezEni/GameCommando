/**
 * Suite de tests headless : nameentry-test (node tests/nameentry-test.mjs)
 */
const ROOT = new URL('../js/', import.meta.url).href;
const load = (p) => import(ROOT + p);
const { Game } = await load('core/game.js');
const { Input } = await load('core/input.js');
const { Audio } = await load('core/audio.js');
const { HighScores } = await load('core/scores.js');
const { STEP } = await load('config.js');

const fakeCtx = new Proxy({}, {
  get(t, p) { if (p in t) return t[p]; t[p] = () => {}; return t[p]; },
  set(t, p, v) { t[p] = v; return true; },
});
let failures = 0;
const check = (label, cond) => { console.log((cond ? 'OK   ' : 'ECHEC') + '  ' + label); if (!cond) failures++; };

const mkGame = (hs) => {
  const listeners = {};
  const input = new Input({ addEventListener: (t, fn) => { listeners[t] = fn; } });
  const game = new Game({ canvas: { getContext: () => fakeCtx }, input, audio: new Audio(), highScores: hs });
  return { game, press: (c) => listeners.keydown({ code: c, repeat: false, preventDefault: () => {} }) };
};
const startSolo = (game, press) => {
  press('Digit1'); game.update(STEP);
  for (let i = 0; i < 200 && game.state === 'levelintro'; i++) game.update(STEP);
};
const die = (game, score) => {
  const p = game.players[0];
  p.score = score; p.invuln = 0; p.lives = 1;
  p.hurt(game); game.update(STEP);
  return game.state;
};

// REGRESSION : la saisie de nom doit etre proposee a CHAQUE game over
{
  const { game, press } = mkGame(new HighScores());
  startSolo(game, press);
  check('gameover score 500 -> nameentry', die(game, 500) === 'nameentry');
}
{
  const { game, press } = mkGame(new HighScores());
  startSolo(game, press);
  check('gameover score 0 -> nameentry (mort rapide)', die(game, 0) === 'nameentry');
}
{
  const hs = new HighScores();
  for (let i = 0; i < 10; i++) hs.add('TOP' + i, 10000 - i); // table pleine
  const { game, press } = mkGame(hs);
  startSolo(game, press);
  check('gameover table pleine + score 100 -> nameentry quand meme', die(game, 100) === 'nameentry');
  // la saisie est validee, mais le score ne rentre pas dans le top 10
  press('Enter'); game.update(STEP);
  check('apres validation -> gameover', game.state === 'gameover');
  check('score 100 non sauvegarde (hors top 10)', !hs.top().some(e => e.score === 100));
}
{
  const hs = new HighScores();
  for (let i = 0; i < 10; i++) hs.add('TOP' + i, 10000 - i);
  const { game, press } = mkGame(hs);
  startSolo(game, press);
  check('gameover table pleine + record 20000 -> nameentry', die(game, 20000) === 'nameentry');
  press('Enter'); game.update(STEP);
  check('record sauvegarde en 1ere place', hs.top()[0].score === 20000);
}
// victoire -> toujours propose aussi
{
  const { game, press } = mkGame(new HighScores());
  startSolo(game, press);
  game.players[0].score = 800;
  game.endRun('victory');
  check('victoire -> nameentry', game.state === 'nameentry');
}

console.log(failures === 0 ? 'TOUS LES TESTS NAMEENTRY PASSENT' : failures + ' TEST(S) EN ECHEC');
process.exit(failures === 0 ? 0 : 1);
