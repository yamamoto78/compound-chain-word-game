// Compound Chain — every tuning number in one place.
export const GAME_SECONDS = 90;

/** Points for reaching a word no compound continues from: the chain closes and a fresh one starts. */
export const DEAD_END_BONUS = 15;

/** Extra points for a valid guess while the streak is at least this long. */
export const STREAK_BONUS_AT = 3;
export const STREAK_BONUS = 5;

/** Points per link already in the current chain, added to every valid guess. */
export const CHAIN_BONUS_PER_LINK = 2;

/** Start words are link words with at least this many compounds to choose from. */
export const MIN_START_OPTIONS = 4;

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'compound-chain.best';

/** Start words the chain may open with: busy link words, so the first guess is never a dead end. */
export const START_WORDS = [
  'FIRE', 'SUN', 'WATER', 'HOUSE', 'TIME', 'WORK', 'BALL', 'LIGHT', 'BOOK',
  'NIGHT', 'SIDE', 'BOARD', 'PAPER', 'HAND', 'HEAD', 'BACK', 'OVER', 'OUT',
  'DAY', 'RAIN', 'SNOW', 'SEA', 'STAR', 'MOON', 'WOOD', 'LINE', 'WORD',
  'FALL', 'SHOP', 'ROOM', 'STORM', 'CHECK', 'HORSE', 'BIRD', 'STONE', 'SAND',
];
