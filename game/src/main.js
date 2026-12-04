// Compound Chain — boot and the one loop: input is read every frame, the clock
// ticks down while the play screen is up, and the renderer paints what is there.
// The game moves between three screens: title, play and game over.
//
// ?seed=N fixes the start word. ?shot=start|play|chain|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { ACTION_CONFIRM, ACTION_RESTART, createInput } from './input.js';
import { createChainGame, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './chain.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const random = createRandom(seed);
const game = createChainGame(random);
const renderer = createRenderer();
const status = document.getElementById('status');

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, game, random);
  let painted = 0;
  function paint() {
    game.state.hintCount = game.continuations(game.state.linkWord).length;
    renderer.draw(game.state, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(
    {
      guessInput: document.getElementById('guess-input'),
      startButton: document.getElementById('start-button'),
      restartButton: document.getElementById('restart-button'),
      submitButton: document.getElementById('submit-button'),
    },
    game,
  );
  let best = readBest();
  let last = performance.now();
  let wasOver = false;

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    game.startGame();
    announce(`Playing. Link from ${game.state.linkWord}. 90 seconds.`);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM && (game.state.screen === SCREEN_TITLE || game.state.screen === SCREEN_OVER)) startGame();
    else if (actions & ACTION_RESTART && game.state.screen === SCREEN_OVER) startGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (game.state.screen === SCREEN_PLAY) game.tick(dt);
    if (game.state.screen === SCREEN_OVER && !wasOver) {
      wasOver = true;
      if (game.state.score > best) {
        best = game.state.score;
        saveBest(best);
      }
      announce(`Time's up. Score ${game.state.score}. Best ${best}.`);
    } else if (game.state.screen !== SCREEN_OVER) {
      wasOver = false;
    }
    game.state.hintCount = game.state.screen === SCREEN_PLAY
      ? game.continuations(game.state.linkWord).length
      : 0;
    renderer.draw(game.state, best);
  }

  announce('Compound Chain. Press Enter or click to start.');
  requestAnimationFrame(frame);
}

// Playtesting hook: the driver reads the state and submits guesses through this.
window.__game = {
  get screen() {
    return game.state.screen;
  },
  state: game.state,
  startGame: () => game.startGame(),
  submitGuess: (word) => game.submitGuess(word),
  endGame: () => game.endGame(),
  continuations: (link) => game.continuations(link),
};

if (shot) runShot(shot);
else runGame();
