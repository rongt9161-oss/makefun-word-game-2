// shots.js — the screenshot scenes. The gate wants real renders of the game
// as it is played, so each scene is built by actually playing a scripted
// run through the game's own judge (game.js): the scores, combos and stars
// in these pictures are the ones the rules produce, never typed in by hand.
// Open the game with ?shot=play, ?shot=finish or ?shot=end to see one.

import { createRun, judgeGuess, nextLadder, useHint } from './game.js';
import { LADDER_SET } from './words.js';

function ladderStarting(from) {
  return LADDER_SET.find((entry) => entry.from === from);
}

/** Every scene plays the same three ladders: FARM → BARN, COLD → WARM, HEAD → TAIL. */
function scriptedRun() {
  return createRun(7, [ladderStarting('FARM'), ladderStarting('COLD'), ladderStarting('HEAD')]);
}

function climb(run, words) {
  for (const word of words) judgeGuess(run, word);
}

/** Ladder 1 finished clean, ladder 2 under way: the shared opening of all three scenes. */
function openingScenes() {
  const run = scriptedRun();
  climb(run, ['FARE', 'BARE']);
  run.secondsLeft = 72; // the BARN step lands with 72 seconds to spare
  judgeGuess(run, 'BARN');
  nextLadder(run);
  climb(run, ['CORD', 'CARD', 'WARD']);
  run.secondsLeft = 57;
  return run;
}

/**
 * Builds the run a screenshot scene shows:
 *   play   — mid-climb on ladder 2, combo ×3, the winning word half typed;
 *   finish — the moment ladder 2 is topped out, panel and confetti up;
 *   end    — the whole run done: two clean ladders and a scrappier third.
 */
export function buildShotRun(name) {
  const run = openingScenes();
  if (name === 'play') {
    run.typed = 'WAR';
    return run;
  }
  useHint(run); // the player buys the hint, which offers WARM…
  judgeGuess(run, run.typed); // …and steps on it: ladder 2 is climbed
  if (name === 'finish') return run;
  nextLadder(run);
  climb(run, ['DEAD', 'DEAL', 'TEAK', 'TEAL', 'TELL', 'TALL']); // TEAK is refused: not a word
  run.secondsLeft = 31;
  judgeGuess(run, 'TAIL');
  return run;
}
