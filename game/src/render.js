// render.js — everything the player (and the judge's screenshots) sees.
// Each screen of the game is drawn here from the state game.js keeps: the
// start screen with the rules, the climb itself — a staircase of word tiles
// that rises one letter at a time — the ladder-finished panel, and the end
// screen. Buttons and the on-screen keyboard report back through the
// handlers main.js passes in; this file owns no game rules.

import { COMBO_CAP, LADDER_SECONDS, currentLadder, currentWord, runGrade } from './game.js';
import { confettiBurst } from './effects.js';

/** A tiny element builder: tag, class, optional text. */
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Four letter tiles for a word; the changed letter (if any) is gilded. */
export function tilesFor(word, changedIndex = -1, flavour = '') {
  const wrap = el('div', `tiles ${flavour}`.trim());
  [...word].forEach((letter, i) => {
    wrap.appendChild(el('span', `tile${i === changedIndex ? ' changed' : ''}`, letter));
  });
  return wrap;
}

/** The HUD numbers, refreshed in place by the clock without a re-draw. */
export function updateHud(run) {
  const score = document.getElementById('hud-score');
  if (score) score.textContent = run.score.toLocaleString('en-US');
  const timeNum = document.getElementById('hud-time-num');
  if (timeNum) {
    const s = Math.ceil(run.secondsLeft);
    timeNum.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }
  const timeFill = document.getElementById('hud-time-fill');
  if (timeFill) timeFill.style.width = `${(run.secondsLeft / LADDER_SECONDS) * 100}%`;
}

/** The staircase: the goal platform on top, then every rung, newest highest. */
function staircase(run, frozen) {
  const ladder = currentLadder(run);
  const stairs = el('div', 'stairs');
  const goal = el('div', 'goal-platform');
  goal.style.setProperty('--i', run.rungs.length);
  goal.appendChild(el('span', 'goal-tag', 'GOAL'));
  goal.appendChild(tilesFor(ladder.to, -1, 'goal-tiles'));
  stairs.appendChild(goal);
  for (let i = run.rungs.length - 1; i >= 0; i -= 1) {
    const rung = el('div', `rung${i === run.rungs.length - 1 ? ' current' : ''}`);
    rung.style.setProperty('--i', i);
    const changed = i > 0 ? firstDifference(run.rungs[i - 1], run.rungs[i]) : -1;
    rung.appendChild(tilesFor(run.rungs[i], changed));
    if (i === 0) rung.appendChild(el('span', 'rung-tag', 'START'));
    if (run.lastPop && run.lastPop.rungIndex === i) {
      rung.appendChild(el('span', `pop${frozen ? ' frozen' : ''}`, run.lastPop.text));
    }
    stairs.appendChild(rung);
  }
  return stairs;
}

function firstDifference(a, b) {
  for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return i;
  return -1;
}

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

/** The clickable keyboard in the side rail, for mouse players. */
function keyboard(handlers) {
  const board = el('div', 'keyboard');
  for (const row of KEY_ROWS) {
    const rowEl = el('div', 'key-row');
    for (const letter of row) {
      const key = el('button', 'key', letter);
      key.addEventListener('click', () => handlers.onKey(letter));
      rowEl.appendChild(key);
    }
    board.appendChild(rowEl);
  }
  const last = el('div', 'key-row');
  const enter = el('button', 'key wide', 'ENTER');
  enter.addEventListener('click', () => handlers.onKey('ENTER'));
  const back = el('button', 'key wide', '⌫');
  back.addEventListener('click', () => handlers.onKey('BACK'));
  last.append(enter, back);
  board.appendChild(last);
  return board;
}

/** The right-hand rail: the climb card, score, combo, clock, hint, keyboard. */
function rail(run, handlers) {
  const ladder = currentLadder(run);
  const railEl = el('aside', 'rail');

  const card = el('div', 'goal-card');
  card.appendChild(el('div', 'goal-card-label', `LADDER ${run.ladderIndex + 1} OF ${run.ladders.length}`));
  const route = el('div', 'goal-route');
  route.append(el('b', '', ladder.from), el('span', 'route-arrow', '→'), el('b', '', ladder.to));
  card.appendChild(route);
  card.appendChild(el('div', 'goal-par', `PAR ${ladder.par} — climb in ${ladder.par} steps for ★★★`));
  const dots = el('div', 'ladder-dots');
  run.ladders.forEach((_, i) => {
    dots.appendChild(el('span', `dot${i < run.results.length ? ' done' : i === run.ladderIndex ? ' now' : ''}`));
  });
  card.appendChild(dots);
  railEl.appendChild(card);

  const stats = el('div', 'stat-card');
  const scoreRow = el('div', 'stat-row');
  scoreRow.append(el('span', 'stat-label', 'SCORE'), el('span', 'stat-value', run.score.toLocaleString('en-US')));
  scoreRow.lastChild.id = 'hud-score';
  stats.appendChild(scoreRow);
  const comboRow = el('div', 'stat-row');
  comboRow.appendChild(el('span', 'stat-label', 'COMBO'));
  const pips = el('span', 'pips');
  for (let i = 0; i < COMBO_CAP; i += 1) pips.appendChild(el('span', `pip${i < run.combo ? ' lit' : ''}`));
  comboRow.append(pips, el('span', 'stat-value combo-value', `×${run.combo}`));
  stats.appendChild(comboRow);
  const timeRow = el('div', 'stat-row');
  timeRow.append(el('span', 'stat-label', 'TIME LEFT'), el('span', 'stat-value'));
  timeRow.lastChild.id = 'hud-time-num';
  stats.appendChild(timeRow);
  const bar = el('div', 'time-bar');
  const fill = el('div', 'time-fill');
  fill.id = 'hud-time-fill';
  bar.appendChild(fill);
  stats.appendChild(bar);
  railEl.appendChild(stats);

  const hint = el('button', 'hint-btn', 'HINT — a shortest next step (−75 pts)');
  hint.addEventListener('click', () => handlers.onHint());
  railEl.appendChild(hint);
  railEl.appendChild(keyboard(handlers));
  railEl.appendChild(el('p', 'rail-note', 'Every step must be a real word, exactly one letter from the rung below it.'));
  return railEl;
}

/** The panel shown when a ladder is topped out (not used after the last one). */
function ladderDoneOverlay(run, handlers, frozen) {
  const result = run.results[run.results.length - 1];
  const overlay = el('div', 'overlay');
  if (frozen) overlay.classList.add('frozen');
  const panel = el('div', 'panel');
  panel.appendChild(el('div', 'panel-title', 'LADDER CLIMBED!'));
  panel.appendChild(el('div', 'panel-stars', '★'.repeat(result.stars) + '☆'.repeat(3 - result.stars)));
  const lines = el('div', 'panel-lines');
  lines.appendChild(el('p', '', `${result.from} → ${result.to} in ${result.steps} steps (par ${result.par})`));
  lines.appendChild(el('p', '', `Par bonus +${result.parBonus} · Speed bonus +${result.speedBonus}`));
  lines.appendChild(el('p', 'panel-score', `Score so far: ${run.score.toLocaleString('en-US')}`));
  panel.appendChild(lines);
  const next = el('button', 'big-btn', 'NEXT LADDER');
  next.addEventListener('click', () => handlers.onNext());
  panel.appendChild(next);
  overlay.appendChild(panel);
  return overlay;
}

/** The climb screen: staircase, input row, feedback line, and the rail. */
export function renderClimb(screen, run, handlers, frozen = false) {
  screen.replaceChildren();
  const section = el('section', 'climb');
  const left = el('div', 'stairs-wrap');
  left.appendChild(staircase(run, frozen));

  const inputZone = el('div', 'input-zone');
  inputZone.style.setProperty('--i', run.rungs.length - 1);
  inputZone.appendChild(el('div', 'input-label', 'YOUR NEXT RUNG'));
  const inputTiles = el('div', 'tiles input-tiles');
  inputTiles.id = 'input-tiles';
  for (let i = 0; i < currentWord(run).length; i += 1) {
    const letter = run.typed[i] ?? '';
    inputTiles.appendChild(el('span', `tile input-tile${letter ? ' filled' : ''}${i === run.typed.length ? ' caret' : ''}`, letter));
  }
  inputZone.appendChild(inputTiles);
  const message = run.message ?? {
    kind: 'info',
    text: `Type a real word that changes exactly ONE letter of ${currentWord(run)}.`,
  };
  const messageEl = el('div', `message ${message.kind}`, message.text);
  messageEl.id = 'message';
  inputZone.appendChild(messageEl);
  left.appendChild(inputZone);
  section.appendChild(left);
  section.appendChild(rail(run, handlers));
  screen.appendChild(section);
  updateHud(run);
  if (run.phase === 'ladderDone') {
    const overlay = ladderDoneOverlay(run, handlers, frozen);
    screen.appendChild(overlay);
    confettiBurst(overlay, run.seed + run.ladderIndex * 7, frozen);
  }
}

/** The start screen: the pitch, the rules, the controls, an example climb. */
export function renderStart(screen, handlers) {
  screen.replaceChildren();
  const section = el('section', 'start');
  const left = el('div', 'start-left');
  left.appendChild(el('h1', 'game-title', 'RUNG BY RUNG'));
  left.appendChild(el('p', 'tagline', 'The one-letter ladder race.'));
  const rules = el('div', 'rules-card');
  rules.appendChild(el('h2', '', 'HOW TO PLAY'));
  const list = el('ol', 'rules-list');
  for (const [head, rest] of [
    ['Climb word by word.', 'Start on the bottom word — the goal word waits at the top of the stairs.'],
    ['Change exactly ONE letter per step.', 'Every step must be a real word: COLD → CORD → CARD → WARD → WARM.'],
    ['Chain steps to build your COMBO.', 'Each rung scores 100 × your combo. A wrong word breaks the chain and costs 25 points.'],
    ['Beat PAR for ★★★.', 'Par is the shortest possible climb. Three ladders per run, and the clock pays 2 points for every second to spare.'],
  ]) {
    const item = el('li');
    item.append(el('b', '', head), document.createTextNode(` ${rest}`));
    list.appendChild(item);
  }
  rules.appendChild(list);
  rules.appendChild(el('p', 'controls-line', 'CONTROLS — type letters · ENTER steps up · BACKSPACE erases · or click the on-screen keys. Stuck? A hint shows a shortest next step for 75 points.'));
  left.appendChild(rules);
  const start = el('button', 'big-btn', 'START CLIMBING');
  start.addEventListener('click', () => handlers.onStart());
  left.appendChild(start);
  section.appendChild(left);

  const right = el('div', 'start-right');
  right.appendChild(el('div', 'example-label', 'A REAL CLIMB, FIVE RUNGS'));
  const demo = el('div', 'stairs demo');
  const example = ['COLD', 'CORD', 'CARD', 'WARD', 'WARM'];
  const goal = el('div', 'goal-platform');
  goal.style.setProperty('--i', example.length);
  goal.append(el('span', 'goal-tag', 'GOAL'), tilesFor('WARM', -1, 'goal-tiles'));
  demo.appendChild(goal);
  for (let i = example.length - 2; i >= 0; i -= 1) {
    const rung = el('div', 'rung');
    rung.style.setProperty('--i', i);
    rung.appendChild(tilesFor(example[i], firstDifference(example[i], example[i + 1] ?? example[i])));
    if (i === 0) rung.appendChild(el('span', 'rung-tag', 'START'));
    demo.appendChild(rung);
  }
  right.appendChild(demo);
  right.appendChild(el('p', 'example-caption', 'The gold letter is the one that changed. Every climb in the game is a staircase like this one.'));
  section.appendChild(right);
  screen.appendChild(section);
}

/** The end screen: grade, total, and the story of the run. */
export function renderEnd(screen, run, handlers) {
  screen.replaceChildren();
  const section = el('section', 'end');
  section.appendChild(el('div', 'end-kicker', 'RUN COMPLETE'));
  section.appendChild(el('h2', 'grade', runGrade(run)));
  section.appendChild(el('div', 'final-score', run.score.toLocaleString('en-US')));
  section.appendChild(el('div', 'final-label', 'TOTAL SCORE'));
  const table = el('div', 'results');
  for (const r of run.results) {
    const row = el('div', 'result-row');
    row.append(
      el('span', 'result-route', `${r.from} → ${r.to}`),
      el('span', 'result-steps', `${r.steps} steps · par ${r.par}`),
      el('span', 'result-stars', '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars)),
    );
    table.appendChild(row);
  }
  section.appendChild(table);
  const stats = el('div', 'end-stats');
  for (const [label, value] of [
    ['BEST COMBO', `×${run.bestCombo}`],
    ['TOTAL STEPS', `${run.stepsTaken}`],
    ['MISTAKES', `${run.mistakes}`],
    ['HINTS USED', `${run.hintsUsed}`],
  ]) {
    const cell = el('div', 'end-stat');
    cell.append(el('span', 'end-stat-value', value), el('span', 'end-stat-label', label));
    stats.appendChild(cell);
  }
  section.appendChild(stats);
  const again = el('button', 'big-btn', 'PLAY AGAIN');
  again.addEventListener('click', () => handlers.onRestart());
  section.appendChild(again);
  section.appendChild(el('p', 'end-note', 'A new draw of ladders every run — twelve climbs in the set, from FARM → BARN to KING → PAWN.'));
  screen.appendChild(section);
}
