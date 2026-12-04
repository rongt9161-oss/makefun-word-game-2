// game.js — a whole run of RUNG BY RUNG as data: which ladders, which rungs
// the player stands on, the score, the combo chain, the clock. The screen
// layer reads this state and draws it; this file never touches the page, so
// a run can be played start to finish from a script (the screenshot scenes
// in shots.js do exactly that).

import { LADDER_SET } from './words.js';
import { changedLetterIndex, isDictionaryWord, lettersChanged, nextHintWord } from './ladder.js';

export const LADDERS_PER_RUN = 3;
export const LADDER_SECONDS = 90;
export const STEP_POINTS = 100;
export const COMBO_CAP = 5;
export const MISTAKE_PENALTY = 25;
export const HINT_COST = 75;
export const SPEED_POINTS_PER_SECOND = 2;
export const PAR_BONUS = { 3: 150, 2: 75, 1: 0 };

/** A small deterministic random generator (mulberry32), so a seed always deals the same run. */
export function mulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deals a run: LADDERS_PER_RUN ladders drawn by seed, easiest par first. */
export function pickLadders(seed) {
  const rng = mulberry32(seed);
  const pool = [...LADDER_SET];
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, LADDERS_PER_RUN).sort((a, b) => a.par - b.par);
}

/** A fresh run. `ladderOverride` (used by the screenshot scenes) fixes the draw. */
export function createRun(seed, ladderOverride) {
  const ladders = ladderOverride ?? pickLadders(seed);
  return {
    seed,
    ladders,
    ladderIndex: 0,
    rungs: [ladders[0].from],
    typed: '',
    score: 0,
    combo: 0,
    bestCombo: 0,
    mistakes: 0,
    hintsUsed: 0,
    stepsTaken: 0,
    secondsLeft: LADDER_SECONDS,
    phase: 'climb', // 'climb' | 'ladderDone' | 'runDone'
    results: [],
    lastPop: null, // { text, rungIndex } — the score pop the screen is showing
    message: null, // { kind: 'good' | 'bad' | 'info', text }
  };
}

export function currentLadder(run) {
  return run.ladders[run.ladderIndex];
}

export function currentWord(run) {
  return run.rungs[run.rungs.length - 1];
}

/** Stars for a finished ladder: finish in par for 3, within two extra steps for 2, else 1. */
export function starsFor(stepsUsed, par) {
  if (stepsUsed <= par) return 3;
  if (stepsUsed <= par + 2) return 2;
  return 1;
}

function fail(run, text) {
  run.combo = 0;
  run.mistakes += 1;
  run.score = Math.max(0, run.score - MISTAKE_PENALTY);
  run.message = { kind: 'bad', text };
  return { kind: 'error', message: text };
}

function finishLadder(run, word) {
  const ladder = currentLadder(run);
  const stepsUsed = run.rungs.length - 1;
  const stars = starsFor(stepsUsed, ladder.par);
  const parBonus = PAR_BONUS[stars];
  const speedBonus = Math.round(run.secondsLeft) * SPEED_POINTS_PER_SECOND;
  run.score += parBonus + speedBonus;
  run.results.push({
    from: ladder.from,
    to: ladder.to,
    par: ladder.par,
    steps: stepsUsed,
    stars,
    parBonus,
    speedBonus,
  });
  run.phase = run.ladderIndex === run.ladders.length - 1 ? 'runDone' : 'ladderDone';
  run.message = {
    kind: 'good',
    text: `${word} — you reached the top! ${stepsUsed} steps against a par of ${ladder.par}.`,
  };
  return { kind: 'win', stars, parBonus, speedBonus };
}

/**
 * Judges one typed word against the rung the player stands on. Every outcome
 * — good or bad — comes back with the exact feedback the screen shows, so a
 * player always learns why a word did or did not count.
 */
export function judgeGuess(run, rawWord) {
  const word = rawWord.toUpperCase();
  const standing = currentWord(run);
  const ladder = currentLadder(run);
  if (word.length !== standing.length) {
    return fail(run, `Rungs are ${standing.length} letters — “${word}” has ${word.length}.`);
  }
  if (word === standing) {
    return fail(run, `You are already standing on ${word}. Change one letter and climb.`);
  }
  if (!isDictionaryWord(word)) {
    return fail(run, `“${word}” is not in the game's word list — try another word.`);
  }
  if (run.rungs.includes(word)) {
    return fail(run, `You already stood on ${word} this climb — no going back down.`);
  }
  const changed = lettersChanged(standing, word);
  if (changed !== 1) {
    return fail(run, `${word} changes ${changed} letters from ${standing} — a rung moves exactly ONE letter.`);
  }
  const index = changedLetterIndex(standing, word);
  run.combo = Math.min(run.combo + 1, COMBO_CAP);
  run.bestCombo = Math.max(run.bestCombo, run.combo);
  const points = STEP_POINTS * run.combo;
  run.score += points;
  run.stepsTaken += 1;
  run.rungs.push(word);
  run.typed = '';
  run.lastPop = { text: `+${points}`, rungIndex: run.rungs.length - 1 };
  if (word === ladder.to) return finishLadder(run, word);
  run.message = {
    kind: 'good',
    text: `${word} — one letter changed (${standing[index]} → ${word[index]}). ${ladder.par - (run.rungs.length - 1) > 0 ? `${ladder.to} is the top.` : ''}`,
  };
  return { kind: 'step', points, changedIndex: index };
}

/** Spends HINT_COST points to be shown the next word on a shortest climb. */
export function useHint(run) {
  const hint = nextHintWord(currentWord(run), currentLadder(run).to);
  if (!hint) return null;
  run.hintsUsed += 1;
  run.score = Math.max(0, run.score - HINT_COST);
  run.typed = hint;
  run.message = { kind: 'info', text: `Hint: a shortest climb goes through ${hint} next. Press Enter to step on it.` };
  return hint;
}

/** Moves a run on to its next ladder after one is finished. */
export function nextLadder(run) {
  run.ladderIndex += 1;
  run.rungs = [currentLadder(run).from];
  run.typed = '';
  run.combo = 0;
  run.secondsLeft = LADDER_SECONDS;
  run.lastPop = null;
  run.phase = 'climb';
  run.message = null;
}

/** Runs the clock down; at zero the speed bonus is simply gone — a climb can always be finished. */
export function tickClock(run, dtSeconds) {
  if (run.phase !== 'climb') return;
  run.secondsLeft = Math.max(0, run.secondsLeft - dtSeconds);
}

/** The headline grade for the end screen, from the stars the run collected. */
export function runGrade(run) {
  const stars = run.results.reduce((sum, r) => sum + r.stars, 0);
  if (stars >= 9) return 'Ladder Legend!';
  if (stars >= 7) return 'Stair Master!';
  if (stars >= 5) return 'Rung Runner';
  return 'Keep Climbing!';
}
