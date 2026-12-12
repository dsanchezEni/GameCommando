/**
 * Effets sonores et musique générés en WebAudio : aucun fichier audio externe.
 *
 * Le AudioContext est créé paresseusement (méthode ensure()) au premier
 * geste utilisateur, car les navigateurs exigent un geste pour démarrer
 * le son. Toutes les méthodes sont des no-op tant que le contexte n'existe
 * pas ou si le son est coupé (touche M).
 *
 * La musique d'ambiance est un petit séquenceur chiptune : à chaque double
 * croche, une note de basse (triangle) et une note de lead (square) sont
 * programmées, avec un motif (bass/lead en numéros MIDI, 0 = silence) et un
 * tempo propres à chaque niveau.
 */

/** Convertit un numéro MIDI en fréquence (Hz). La4 = 69 = 440 Hz. */
export function midiFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export class Audio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.volume = 0.7; // multiplicateur global (0..1), réglé par les options
  }

  /** Règle le volume global (0..1) : s'applique à tous les effets. */
  setVolume(v) {
    this.volume = Math.max(0, Math.min(1, v));
  }

  /**
   * Crée le contexte audio si nécessaire et le réveille s'il est suspendu.
   * À appeler au premier tir du joueur (geste utilisateur).
   */
  ensure() {
    if (typeof window === 'undefined') return; // environnement sans navigateur (tests)
    if (!this.ctx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (Ctor) this.ctx = new Ctor();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  /** Inverse l'état muet. Retourne le nouvel état. */
  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  /**
   * Programme une note à un instant absolu du contexte audio (musique).
   * @param midi numéro MIDI de la note
   * @param when čas absolu (ctx.currentTime + offset) de début
   */
  noteAt(midi, when, duration, type = 'square', volume = 0.05) {
    if (!this.ctx || this.muted) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(midiFreq(midi), when);
    gain.gain.setValueAtTime(volume * this.volume, when);
    gain.gain.exponentialRampToValueAtTime(0.001, when + duration);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(when);
    osc.stop(when + duration);
  }

  /**
   * Démarre la musique d'ambiance d'un niveau.
   * @param cfg { tempo (BPM), bass: number[16], lead: number[16] } en numéros MIDI (0 = silence)
   */
  startMusic(cfg) {
    this.stopMusic();
    if (!cfg || !this.ctx) return;
    this.music = { cfg, step: 0, nextTime: this.ctx.currentTime + 0.06 };
    // Le séquenceur tourne en avance de phase (lookahead) pour éviter les trous.
    this.musicTimer = setInterval(() => this.scheduleMusic(), 40);
  }

  /** Arrête la musique en cours. */
  stopMusic() {
    if (this.musicTimer) clearInterval(this.musicTimer);
    this.musicTimer = null;
    this.music = null;
  }

  /** Programme toutes les doubles croches dont le temps joue est proche. */
  scheduleMusic() {
    if (!this.music || !this.ctx || this.muted) return;
    const stepDur = 60 / this.music.cfg.tempo / 4; // durée d'une double croche
    while (this.music.nextTime < this.ctx.currentTime + 0.15) {
      this.playStep(this.music.step, this.music.nextTime, stepDur);
      this.music.nextTime += stepDur;
      this.music.step = (this.music.step + 1) % 16;
    }
  }

  /** Joue une double croche : basse (triangle) + lead (square). */
  playStep(step, when, stepDur) {
    const { bass, lead } = this.music.cfg;
    const b = bass[step % bass.length];
    if (b) this.noteAt(b, when, stepDur * 0.95, 'triangle', 0.14);
    const l = lead[step % lead.length];
    if (l) this.noteAt(l, when, stepDur * 0.9, 'square', 0.045);
  }

  /**
   * Joue un son de type oscillateur.
   * @param slideTo fréquence cible optionnelle (balayage vers le bas typique des lasers)
   */
  tone(freq, duration, type = 'square', volume = 0.05, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
    // Enveloppe : volume constant (pondéré par le volume global) puis décroissance rapide vers zéro.
    gain.gain.setValueAtTime(volume * this.volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration);
  }

  /**
   * Joue un bruit blanc filtré par décroissance : utilisé pour les explosions.
   * Le buffer est rempli de bruit décroissant (1 - i/length) pour un rendu
   * d'explosion court et sec.
   */
  noise(duration = 0.3, volume = 0.12) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const length = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const src = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume * this.volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    src.buffer = buffer;
    src.connect(gain).connect(this.ctx.destination);
    src.start(t0);
  }

  /** Tire du joueur : petit laser carré qui descend en fréquence. */
  shoot() {
    this.tone(880, 0.07, 'square', 0.035, 440);
  }

  /** Tire ennemi : son plus grave et plus court. */
  enemyShoot() {
    this.tone(220, 0.09, 'square', 0.03, 160);
  }

  /** Explosion : bruit blanc long. */
  explosion() {
    this.noise(0.35, 0.14);
  }

  /** Le joueur est touché : son grave qui chute. */
  hit() {
    this.tone(150, 0.25, 'sawtooth', 0.08, 60);
  }

  /** Ramassage de bonus : bip montant. */
  pickup() {
    this.tone(660, 0.08, 'square', 0.05, 990);
  }
}
