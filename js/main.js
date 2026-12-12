/**
 * Point d'entrée du jeu.
 *
 * Responsabilité unique : assembler les dépendances (input, audio,
 * high-scores, game) et lancer la boucle. Toute la logique vit ailleurs.
 */
import { VIEW, SCALE } from './config.js';
import { Input } from './core/input.js';
import { Audio } from './core/audio.js';
import { HighScores } from './core/scores.js';
import { Options } from './core/options.js';
import { Game } from './core/game.js';

// Récupère le canvas et fixe sa taille réelle en pixels (logique x SCALE).
const canvas = document.getElementById('game');
canvas.width = VIEW.W * SCALE;
canvas.height = VIEW.H * SCALE;

// Met le contexte 2D à l'échelle x3 une fois pour toutes : tout le code de
// rendu travaille ensuite en coordonnées logiques 256x192.
const ctx = canvas.getContext('2d');
ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);

// Construction des services injectés dans le jeu.
const input = new Input(window);
const audio = new Audio();
const highScores = new HighScores(); // localStorage du navigateur
const options = new Options(); // volume + difficulté persistés (localStorage)
const game = new Game({ canvas, input, audio, highScores, options });
game.start();
