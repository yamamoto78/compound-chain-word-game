// Compound Chain — drawing only: the chain game's state in, the page's text out.
// The page is plain DOM (no canvas): the title screen carries the how-to-play panel,
// the play screen shows the link word, the chain trail and the feedback line, and the
// end screen shows the final score and the round's stats. Text is rebuilt only when
// its value changes, so a frame allocates nothing and typing never loses the caret.
import { GAME_SECONDS } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './chain.js';

function cachedText(element) {
  let last = null;
  return function setText(value) {
    if (value !== last) {
      last = value;
      element.textContent = value;
    }
  };
}

function formatClock(seconds) {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

export function createRenderer() {
  const titleScreen = document.getElementById('screen-title');
  const playScreen = document.getElementById('screen-play');
  const endScreen = document.getElementById('screen-end');
  const guessInput = document.getElementById('guess-input');

  const setScore = cachedText(document.getElementById('hud-score'));
  const setClock = cachedText(document.getElementById('hud-clock'));
  const setStreak = cachedText(document.getElementById('hud-streak'));
  const setChainCount = cachedText(document.getElementById('hud-chain'));
  const setLinkWord = cachedText(document.getElementById('link-word'));
  const setHint = cachedText(document.getElementById('link-hint'));
  const setFeedback = cachedText(document.getElementById('feedback'));
  const setFinalScore = cachedText(document.getElementById('final-score'));
  const setBestChain = cachedText(document.getElementById('stat-chain'));
  const setLongestWord = cachedText(document.getElementById('stat-longest'));
  const setWordsLinked = cachedText(document.getElementById('stat-words'));
  const setBestStreak = cachedText(document.getElementById('stat-streak'));
  const setBestScore = cachedText(document.getElementById('stat-best'));
  const setTitleBest = cachedText(document.getElementById('title-best'));
  const setEndBest = cachedText(document.getElementById('end-best'));

  const clockElement = document.getElementById('hud-clock');
  const feedbackElement = document.getElementById('feedback');
  const trailElement = document.getElementById('chain-trail');
  let lastTrailLength = -1;
  let lastScreen = null;
  let lastFeedbackKind = null;

  /** The chain trail as word chips, each showing the word it linked from and to. */
  function drawTrail(chain) {
    if (chain.length === lastTrailLength) return;
    lastTrailLength = chain.length;
    trailElement.replaceChildren();
    if (chain.length === 0) {
      const empty = document.createElement('span');
      empty.className = 'trail-empty';
      empty.textContent = 'Your chain appears here — first word sets it going.';
      trailElement.appendChild(empty);
      return;
    }
    for (const link of chain) {
      const chip = document.createElement('span');
      chip.className = 'trail-chip';
      const from = document.createElement('b');
      from.textContent = link.from;
      const arrow = document.createElement('span');
      arrow.className = 'trail-arrow';
      arrow.textContent = ' → ';
      const word = document.createElement('span');
      word.textContent = link.word;
      const gain = document.createElement('i');
      gain.textContent = ` +${link.gain}`;
      chip.append(from, arrow, word, gain);
      trailElement.appendChild(chip);
    }
  }

  /** Paint one frame from the game's state; `best` is the saved best score. */
  function draw(state, best) {
    if (state.screen !== lastScreen) {
      lastScreen = state.screen;
      lastTrailLength = -1;
      titleScreen.hidden = state.screen !== SCREEN_TITLE;
      playScreen.hidden = state.screen !== SCREEN_PLAY;
      endScreen.hidden = state.screen !== SCREEN_OVER;
      if (state.screen === SCREEN_PLAY) guessInput.focus();
    }
    if (state.screen === SCREEN_TITLE) {
      setTitleBest(best > 0 ? `Best score: ${best}` : 'No best score yet — be the first chain master.');
      return;
    }
    if (state.screen === SCREEN_PLAY) {
      setScore(`Score ${state.score}`);
      setClock(formatClock(state.timeLeft));
      clockElement.classList.toggle('low', state.timeLeft <= 10);
      setStreak(state.streak >= 2 ? `Streak ×${state.streak}` : 'Streak —');
      setChainCount(`Chain ${state.segmentLength}`);
      setLinkWord(state.linkWord);
      const ways = state.hintCount ?? 0;
      setHint(`${ways} compound${ways === 1 ? '' : 's'} continue from ${state.linkWord}`);
      if (state.feedbackKind !== lastFeedbackKind) {
        lastFeedbackKind = state.feedbackKind;
        feedbackElement.dataset.kind = state.feedbackKind;
      }
      setFeedback(state.feedback);
      drawTrail(state.chain);
      return;
    }
    if (state.screen === SCREEN_OVER) {
      setFinalScore(String(state.score));
      setBestChain(String(Math.max(state.bestChain, state.segmentLength)));
      setLongestWord(state.longestWord === '' ? '—' : state.longestWord);
      setWordsLinked(String(state.wordsLinked));
      setBestStreak(`×${state.bestStreak}`);
      setBestScore(String(best));
      setEndBest(state.score >= best && state.score > 0 ? 'New best score!' : '');
    }
  }

  return { draw, guessInput, formatClock, GAME_SECONDS };
}
