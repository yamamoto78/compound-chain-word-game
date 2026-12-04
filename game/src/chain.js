// Compound Chain — the game's rules and state, with no drawing and no browser in it.
// A chain starts on a link word (FIRE). A guess is a compound word from the dictionary
// that contains the link word as one of its two parts; the chain then jumps to the
// word's OTHER part (FIREFLY leaves the link word FLY). Score is the word's length,
// plus two points per link already in the chain, plus a streak bonus. A guess that
// lands on a part no unused compound continues from closes the chain with a bonus
// and opens a fresh one. The clock runs 90 seconds.
import {
  CHAIN_BONUS_PER_LINK,
  DEAD_END_BONUS,
  GAME_SECONDS,
  START_WORDS,
  STREAK_BONUS,
  STREAK_BONUS_AT,
} from './config.js';
import { COMPOUND_BY_WORD, compoundsWithPart } from './dictionary.js';
import { pickRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const REASON_NOT_A_WORD = 'not-word';
export const REASON_NO_LINK = 'no-link';
export const REASON_USED = 'used';

/** Human-readable feedback for a rejected guess; the screen shows these words, not codes. */
export function reasonText(reason, linkWord) {
  if (reason === REASON_NOT_A_WORD) return 'Not in the word list — try a real compound word.';
  if (reason === REASON_NO_LINK) return `Doesn't contain the link word ${linkWord}.`;
  if (reason === REASON_USED) return 'Already used in this chain — find a fresh compound.';
  return '';
}

export function createChainGame(random) {
  const state = {
    screen: SCREEN_TITLE,
    linkWord: START_WORDS[0],
    chain: [],
    usedWords: new Set(),
    score: 0,
    streak: 0,
    bestStreak: 0,
    segmentLength: 0,
    bestChain: 0,
    longestWord: '',
    wordsLinked: 0,
    timeLeft: GAME_SECONDS,
    feedback: '',
    feedbackKind: 'info',
    lastGain: 0,
  };

  /** Compounds that contain `link` and have not been played yet in this game. */
  function continuations(link) {
    const found = [];
    for (const entry of compoundsWithPart(link)) {
      if (!state.usedWords.has(entry[0])) found.push(entry);
    }
    return found;
  }

  function drawStartWord() {
    const options = START_WORDS.filter((word) => continuations(word).length >= 2);
    return pickRandom(random, options.length > 0 ? options : START_WORDS);
  }

  function startGame() {
    state.screen = SCREEN_PLAY;
    state.linkWord = drawStartWord();
    state.chain = [];
    state.usedWords = new Set();
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.segmentLength = 0;
    state.bestChain = 0;
    state.longestWord = '';
    state.wordsLinked = 0;
    state.timeLeft = GAME_SECONDS;
    state.feedback = `Link from ${state.linkWord} — type a compound word that contains it.`;
    state.feedbackKind = 'info';
    state.lastGain = 0;
  }

  function endGame() {
    if (state.screen !== SCREEN_PLAY) return;
    state.screen = SCREEN_OVER;
    state.timeLeft = 0;
    if (state.segmentLength > state.bestChain) state.bestChain = state.segmentLength;
    state.feedback = '';
  }

  /**
   * One guess. Returns { ok, gain, deadEnd, newLink, reason } — the screen reads the
   * reason through reasonText(), never the code.
   */
  function submitGuess(rawText) {
    if (state.screen !== SCREEN_PLAY) return { ok: false, reason: null };
    const word = rawText.trim().toUpperCase().replace(/[^A-Z]/g, '');
    if (word.length === 0) return { ok: false, reason: null };
    const entry = COMPOUND_BY_WORD.get(word);
    if (!entry) {
      state.streak = 0;
      state.feedback = reasonText(REASON_NOT_A_WORD);
      state.feedbackKind = 'bad';
      return { ok: false, reason: REASON_NOT_A_WORD };
    }
    if (entry[1] !== state.linkWord && entry[2] !== state.linkWord) {
      state.streak = 0;
      state.feedback = reasonText(REASON_NO_LINK, state.linkWord);
      state.feedbackKind = 'bad';
      return { ok: false, reason: REASON_NO_LINK };
    }
    if (state.usedWords.has(word)) {
      state.streak = 0;
      state.feedback = reasonText(REASON_USED);
      state.feedbackKind = 'bad';
      return { ok: false, reason: REASON_USED };
    }

    const newLink = entry[1] === state.linkWord ? entry[2] : entry[1];
    const gain = word.length + CHAIN_BONUS_PER_LINK * state.segmentLength
      + (state.streak + 1 >= STREAK_BONUS_AT ? STREAK_BONUS : 0);
    state.score += gain;
    state.lastGain = gain;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    state.segmentLength += 1;
    state.wordsLinked += 1;
    if (word.length > state.longestWord.length) state.longestWord = word;
    state.usedWords.add(word);
    state.chain.push({ word, from: state.linkWord, to: newLink, gain });
    state.linkWord = newLink;

    // A link word no unused compound continues from closes the chain: bonus, then a
    // fresh chain opens on a new start word.
    const onward = continuations(newLink);
    if (onward.length === 0) {
      state.score += DEAD_END_BONUS;
      if (state.segmentLength > state.bestChain) state.bestChain = state.segmentLength;
      const fresh = drawStartWord();
      state.feedback = `Dead end on ${newLink}! +${DEAD_END_BONUS} bonus — new chain starts with ${fresh}.`;
      state.feedbackKind = 'bonus';
      state.linkWord = fresh;
      state.segmentLength = 0;
      return { ok: true, gain, deadEnd: true, newLink: fresh };
    }
    state.feedback = `${word} +${gain} — now link from ${newLink}.`;
    state.feedbackKind = 'good';
    return { ok: true, gain, deadEnd: false, newLink };
  }

  /** Advance the clock; returns true the moment the 90 seconds run out. */
  function tick(seconds) {
    if (state.screen !== SCREEN_PLAY) return false;
    state.timeLeft = Math.max(0, state.timeLeft - seconds);
    if (state.timeLeft === 0) {
      endGame();
      return true;
    }
    return false;
  }

  return {
    state,
    startGame,
    endGame,
    submitGuess,
    tick,
    continuations,
    reasonText,
  };
}
