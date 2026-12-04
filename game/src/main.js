// main.js — boots the game and wires the player to it: physical keyboard,
// on-screen keys, the hint and next-ladder buttons, and the clock. With a
// ?shot= name in the address it instead builds that frozen screenshot scene
// (shots.js) and turns the sound and the clock off, so the pictures the
// entry ships are exact, repeatable renders of real game states.

import { createRun, judgeGuess, nextLadder, tickClock, useHint } from './game.js';
import { renderClimb, renderEnd, renderStart, updateHud } from './render.js';
import { playClick, playError, playStep, playWin, setSoundEnabled, shakeElement } from './effects.js';
import { buildShotRun } from './shots.js';

const screen = document.getElementById('screen');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const frozen = shotName !== null && shotName !== 'start';

let run = null;

const handlers = { onStart: startRun, onRestart: startRun, onNext: advance, onHint: hint, onKey: press };

function show() {
  if (!run) {
    renderStart(screen, handlers);
  } else if (run.phase === 'runDone') {
    renderEnd(screen, run, handlers);
  } else {
    renderClimb(screen, run, handlers, frozen);
  }
}

function startRun() {
  run = createRun(Date.now() % 1000003);
  playClick();
  show();
}

function advance() {
  nextLadder(run);
  playClick();
  show();
}

function hint() {
  if (!run || run.phase !== 'climb') return;
  if (useHint(run)) playClick();
  show();
}

/** Repaints just the input tiles after a keystroke, leaving the rest of the screen (and its animations) alone. */
function paintTyped() {
  const wrap = document.getElementById('input-tiles');
  if (!wrap || !run) return;
  [...wrap.children].forEach((tile, i) => {
    const letter = run.typed[i] ?? '';
    tile.textContent = letter;
    tile.classList.toggle('filled', Boolean(letter));
    tile.classList.toggle('caret', i === run.typed.length);
  });
}

function submit() {
  const outcome = judgeGuess(run, run.typed);
  if (outcome.kind === 'error') {
    playError();
    show();
    shakeElement(document.getElementById('input-tiles'));
    return;
  }
  if (outcome.kind === 'win') playWin();
  else playStep(run.combo);
  show();
}

/** One key, from either keyboard: a letter, ENTER, or BACK. */
function press(key) {
  if (!run) {
    if (key === 'ENTER') startRun();
    return;
  }
  if (run.phase === 'ladderDone') {
    if (key === 'ENTER') advance();
    return;
  }
  if (run.phase === 'runDone') {
    if (key === 'ENTER') startRun();
    return;
  }
  if (key === 'ENTER') {
    submit();
  } else if (key === 'BACK') {
    run.typed = run.typed.slice(0, -1);
    paintTyped();
  } else if (/^[A-Z]$/.test(key) && run.typed.length < 4) {
    run.typed += key;
    playClick();
    paintTyped();
  }
}

window.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') press('ENTER');
  else if (event.key === 'Backspace') press('BACK');
  else if (/^[a-zA-Z]$/.test(event.key)) press(event.key.toUpperCase());
  else return;
  if (event.key === 'Backspace') event.preventDefault();
});

if (frozen) {
  setSoundEnabled(false);
  document.body.classList.add('frozen');
  run = buildShotRun(shotName);
  show();
} else {
  show();
  window.setInterval(() => {
    if (run && run.phase === 'climb') {
      tickClock(run, 0.25);
      updateHud(run);
    }
  }, 250);
}
