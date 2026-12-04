// Compound Chain — keyboard and mouse input. Typing goes to the guess box; Enter
// submits a guess; on the title and end screens Enter, Space or a click starts or
// restarts; R restarts from the end screen. One-shot presses are queued and taken
// once by the loop, so a press between two frames is never lost or counted twice.
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './chain.js';

export const ACTION_CONFIRM = 1;
export const ACTION_RESTART = 2;

export function createInput(elements, game) {
  let actions = 0;

  function queueConfirm() {
    actions |= ACTION_CONFIRM;
  }

  window.addEventListener('keydown', (event) => {
    const screen = game.state.screen;
    if (event.code === 'Enter' && screen === SCREEN_PLAY) {
      event.preventDefault();
      game.submitGuess(elements.guessInput.value);
      elements.guessInput.value = '';
      elements.guessInput.focus();
      return;
    }
    if (event.code === 'Enter' || event.code === 'Space') {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
        event.preventDefault();
        if (!event.repeat) queueConfirm();
      }
      return;
    }
    if (event.code === 'KeyR' && screen === SCREEN_OVER && !event.repeat) {
      actions |= ACTION_RESTART;
    }
  });

  elements.startButton.addEventListener('click', queueConfirm);
  elements.restartButton.addEventListener('click', queueConfirm);
  elements.submitButton.addEventListener('click', () => {
    if (game.state.screen !== SCREEN_PLAY) return;
    game.submitGuess(elements.guessInput.value);
    elements.guessInput.value = '';
    elements.guessInput.focus();
  });

  return {
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
