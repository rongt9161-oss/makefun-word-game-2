// ladder.js — the pure rules of a climb: what counts as a word, what counts
// as one step, and how to find the shortest way up. No DOM, no state: every
// function here takes words in and gives an answer out, so the whole rulebook
// can be checked from a terminal.

import { WORD_LIST } from './words.js';

const WORD_SET = new Set(WORD_LIST.map((word) => word.toUpperCase()));

/** True when `word` is in the game's dictionary and may be stood on. */
export function isDictionaryWord(word) {
  return WORD_SET.has(word.toUpperCase());
}

/** How many letter positions differ between two words of the same length. */
export function lettersChanged(a, b) {
  let changed = 0;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) changed += 1;
  }
  return changed;
}

/**
 * The index of the one letter that changed between two words, or -1 when the
 * pair is not a legal single step (same word, or more than one change).
 */
export function changedLetterIndex(a, b) {
  let index = -1;
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] !== b[i]) {
      if (index !== -1) return -1;
      index = i;
    }
  }
  return index;
}

/**
 * A shortest climb from `from` to `to` through dictionary words, as an array
 * starting at `from` and ending at `to`, or null when no climb exists.
 * Breadth-first search: the first time the goal is reached, the path is a
 * shortest one.
 */
export function shortestClimb(from, to) {
  const start = from.toUpperCase();
  const goal = to.toUpperCase();
  if (start === goal) return [start];
  const cameFrom = new Map([[start, null]]);
  const queue = [start];
  while (queue.length > 0) {
    const current = queue.shift();
    for (const word of WORD_SET) {
      if (cameFrom.has(word)) continue;
      if (lettersChanged(current, word) !== 1) continue;
      cameFrom.set(word, current);
      if (word === goal) {
        const path = [goal];
        let step = current;
        while (step !== null) {
          path.unshift(step);
          step = cameFrom.get(step);
        }
        return path;
      }
      queue.push(word);
    }
  }
  return null;
}

/** The next word on a shortest climb from `current` toward `goal`. */
export function nextHintWord(current, goal) {
  const path = shortestClimb(current, goal);
  return path && path.length > 1 ? path[1] : null;
}
