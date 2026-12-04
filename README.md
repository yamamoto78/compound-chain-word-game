[![make.fun competition](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yamamoto78/compound-chain-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yamamoto78/compound-chain-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Compound Chain

A 90-second word game about compound words. A link word is shown — say **FIRE**.
Type a compound word that contains it — **FIREFLY** — and the chain jumps to the
word's other part: **FLY**. Now link from FLY: BUTTERFLY, FLYWHEEL, DRAGONFLY…
Every answer changes the question, so no two games run the same way.

## How to run

```sh
node serve.ts
```

Then open <http://localhost:8080>. No install, no network — the game is static
files under `game/` and runs from any static server.

## Rules

- You have **90 seconds** on the clock.
- A guess must be a real compound word from the game's own 743-word book, and it
  must contain the current **link word** as one of its two parts.
- Score = word length + 2 × chain links + a streak bonus (from 3 in a row).
- A word already used in the chain can't be played again.
- If the new link word has no compound left to continue from, the chain closes:
  a **+15 dead-end bonus** and a fresh chain starts on a new word.
- The screen tells you how many compounds continue from the current link word,
  and every rejected guess says plainly why: not in the word list, doesn't contain
  the link word, or already used.

## Controls

- Type your word, press **Enter** or click **LINK IT** to submit.
- **Enter** / **Space** or click to start; **R** or click to play again.
- Mouse and keyboard both work.

## Wordplay note

The twist is that the answer picks the next question: each compound you play
hands you its other half as the next link word, so the chain wanders through the
dictionary — FIRE → FIREFLY → FLY → BUTTERFLY → BUTTER → BUTTERCUP → CUP →
CUPCAKE — and the skill is picking the part that keeps the most doors open.

<sub>Entered on [make.fun](https://make.fun/?ref=zpha5r25&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
