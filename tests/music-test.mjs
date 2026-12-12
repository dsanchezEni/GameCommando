/**
 * Suite de tests headless : music-test (node tests/music-test.mjs)
 */
const ROOT = new URL('../js/', import.meta.url).href;
const load = (p) => import(ROOT + p);

const { Audio, midiFreq } = await load('core/audio.js');
const { LEVEL_CONFIGS, createLevel } = await load('levels/index.js');
const { Game } = await load('core/game.js');
const { Input } = await load('core/input.js');
const { HighScores } = await load('core/scores.js');
const { STEP } = await load('config.js');

let failures = 0;
const check = (label, cond) => { console.log((cond ? 'OK   ' : 'ECHEC') + '  ' + label); if (!cond) failures++; };

// --- chaque niveau a son motif musical ---
check('les 6 niveaux ont un motif', LEVEL_CONFIGS.every(c => c.music && c.music.tempo && c.music.bass && c.music.lead));
check('tempos tous differents', new Set(LEVEL_CONFIGS.map(c => c.music.tempo)).size === 6);
check('motifs de 16 pas', LEVEL_CONFIGS.every(c => c.music.bass.length === 16 && c.music.lead.length === 16));
check('createLevel propage la musique', createLevel(3).music.tempo === LEVEL_CONFIGS[3].music.tempo);

// --- midiFreq ---
check('La4 = 440 Hz', Math.abs(midiFreq(69) - 440) < 1e-9);
check('La3 = 220 Hz', Math.abs(midiFreq(57) - 220) < 1e-9);

// --- séquenceur avec contexte stub ---
let oscCount = 0;
const mkOsc = () => {
  oscCount++;
  return {
    type: '', frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
    connect() { return { connect() {} }; }, start() {}, stop() {},
  };
};
const stubCtx = {
  currentTime: 0, state: 'running', destination: {}, sampleRate: 44100,
  createOscillator: mkOsc,
  createGain: () => ({ gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() { return { connect() {} }; } }),
  resume() {},
};
{
  const audio = new Audio();
  audio.ctx = stubCtx;
  audio.startMusic(LEVEL_CONFIGS[0].music);
  check('startMusic démarre le séquenceur', !!audio.music && !!audio.musicTimer);
  // simule le passage du temps et le scheduling
  stubCtx.currentTime = 1.0;
  audio.scheduleMusic();
  check('des notes sont programmées (oscillateurs créés)', oscCount > 0);
  const n = oscCount;
  stubCtx.currentTime = 5.0;
  audio.scheduleMusic();
  check('le séquenceur avance avec le temps', oscCount > n);
  audio.stopMusic();
  check('stopMusic arrête le séquenceur', !audio.music && !audio.musicTimer);

  // muet -> aucune note programmée
  audio.muted = true;
  const before = oscCount;
  audio.startMusic(LEVEL_CONFIGS[0].music);
  stubCtx.currentTime = 10.0;
  audio.scheduleMusic();
  check('muet -> aucune note', oscCount === before);
  audio.stopMusic();
}

// --- intégration : loadLevel démarre la musique du niveau ---
{
  const fakeCtx = new Proxy({}, {
    get(t, p) { if (p in t) return t[p]; t[p] = () => {}; return t[p]; },
    set(t, p, v) { t[p] = v; return true; },
  });
  const listeners = {};
  const input = new Input({ addEventListener: (t, fn) => { listeners[t] = fn; } });
  const game = new Game({ canvas: { getContext: () => fakeCtx }, input, audio: new Audio(), highScores: new HighScores() });
  const press = (c) => listeners.keydown({ code: c, repeat: false, preventDefault: () => {} });
  press('Digit1'); game.update(STEP);
  // pas de crash sans contexte audio (headless) et niveau chargé
  check('loadLevel sans crash (pas de ctx audio)', game.state === 'levelintro' || game.state === 'playing');
  check('niveau a une musique', !!game.level.music);
}

console.log(failures === 0 ? 'TOUS LES TESTS MUSIQUE PASSENT' : failures + ' TEST(S) EN ECHEC');
process.exit(failures === 0 ? 0 : 1);
