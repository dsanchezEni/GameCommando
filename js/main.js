import { VIEW, SCALE } from './config.js';
import { Input } from './core/input.js';
import { Audio } from './core/audio.js';
import { HighScores } from './core/scores.js';
import { Game } from './core/game.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.W * SCALE;
canvas.height = VIEW.H * SCALE;

const ctx = canvas.getContext('2d');
ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);

const input = new Input(window);
const audio = new Audio();
const highScores = new HighScores();
const game = new Game({ canvas, input, audio, highScores });
game.start();
