// The screenshot scenes behind ?shot=start|play|chain|end. Each one plays the real
// rules forward from a fresh game, steered by a simple autopilot that only ever
// submits valid compounds, so the frame is what a short game really looks like and
// the same seed always gives the same frame.
//
// Compound Chain — revision after the first playtest: the dead-end autopilot used
// to count the candidate word itself as a way on from its other part, so it never
// found a dead end; it now counts only other compounds, and the chain shot shows
// the +15 bonus message as intended.

/** The other part of `entry` when the chain arrives on `link`. */
function otherPart(entry, link) {
  return entry[1] === link ? entry[2] : entry[1];
}

/**
 * One autopilot guess: among the compounds that continue from the current link word,
 * prefer one whose other part still has compounds to continue from, so the chain
 * stays alive; `deadEnd` instead picks one whose other part has none, to show the
 * dead-end bonus. Returns the submitted word, or null when no guess is possible.
 */
function autopilotGuess(game, random, deadEnd) {
  const state = game.state;
  const options = game.continuations(state.linkWord);
  if (options.length === 0) return null;
  const scored = options.map((entry) => {
    const next = otherPart(entry, state.linkWord);
    // Ways on from `next`, not counting the candidate word itself: it is the way
    // in, not a way on, and counting it would hide every dead end.
    const onward = game.continuations(next).filter((other) => other[0] !== entry[0]).length;
    return { entry, onward };
  });
  const pool = deadEnd
    ? scored.filter((item) => item.onward === 0)
    : scored.filter((item) => item.onward >= 2);
  const pick = pool.length > 0 ? pool : scored;
  const chosen = pick[Math.floor(random() * pick.length)];
  game.submitGuess(chosen.entry[0]);
  return chosen.entry[0];
}

/** Play `links` safe guesses from a fresh game. */
function playLinks(game, random, links) {
  game.startGame();
  for (let index = 0; index < links; index += 1) {
    if (autopilotGuess(game, random, false) === null) break;
  }
}

/**
 * Set `game` to the named scene (start, play, chain or end; any other name is start)
 * and return the best score to show.
 */
export function stageShot(name, game, random) {
  if (name === 'play') {
    playLinks(game, random, 5);
    game.state.timeLeft = 47;
    return { best: 0 };
  }
  if (name === 'chain') {
    playLinks(game, random, 7);
    // Then deliberately close the chain on a dead end, so the frame shows the
    // bonus message and a fresh chain starting.
    autopilotGuess(game, random, true);
    game.state.timeLeft = 32;
    return { best: 0 };
  }
  if (name === 'end') {
    playLinks(game, random, 9);
    game.endGame();
    return { best: game.state.score };
  }
  return { best: 0 };
}
