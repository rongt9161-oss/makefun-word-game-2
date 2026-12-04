// effects.js — the juice: confetti, shakes and the little WebAudio blips that
// make a step feel like a step. Everything here is decoration layered over
// the state the game file keeps; nothing in this file can change a score.
// In screenshot mode the confetti is served frozen mid-fall, so a still
// picture still shows the celebration.

const CONFETTI_COLORS = ['#ff6b4a', '#ffc531', '#0e7c7b', '#4361ee', '#ef476f', '#7bc950'];

let soundEnabled = true;
export function setSoundEnabled(on) {
  soundEnabled = on;
}

/** Deterministic little random source for confetti, so scenes are repeatable. */
function confettiRandom(seed) {
  let state = seed >>> 0 || 1;
  return () => {
    state = (Math.imul(state, 1103515245) + 12345) >>> 0;
    return state / 4294967296;
  };
}

/**
 * Throws `count` confetti pieces inside `container`. When `frozen` is set,
 * each piece is placed part-way through its fall and held there (screenshot
 * scenes); otherwise the pieces animate and remove themselves.
 */
export function confettiBurst(container, seed, frozen, count = 28) {
  const rng = confettiRandom(seed);
  for (let i = 0; i < count; i += 1) {
    const piece = document.createElement('i');
    piece.className = 'confetti-piece';
    const left = Math.round(rng() * 100);
    const delay = (rng() * 0.5).toFixed(2);
    const spin = Math.round(rng() * 540 - 270);
    const drift = Math.round(rng() * 120 - 60);
    piece.style.left = `${left}%`;
    piece.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    piece.style.setProperty('--drift', `${drift}px`);
    piece.style.setProperty('--spin', `${spin}deg`);
    piece.style.animationDelay = `${delay}s`;
    if (frozen) {
      piece.style.animation = 'none';
      piece.style.top = `${4 + rng() * 58}%`;
      piece.style.transform = `translateX(${Math.round(drift * 0.5)}px) rotate(${spin}deg)`;
      piece.style.height = `${8 + Math.round(rng() * 8)}px`;
    }
    container.appendChild(piece);
    if (!frozen) {
      window.setTimeout(() => piece.remove(), 3400);
    }
  }
}

/** A short horizontal shake for the row that just refused a word. */
export function shakeElement(el) {
  if (!el) return;
  el.classList.remove('shake');
  void el.offsetWidth; // restart the animation
  el.classList.add('shake');
}

// --- WebAudio blips: generated, no sound files, silent when they cannot play.

let audioContext = null;
function tone(freq, delaySeconds, durationSeconds, type = 'triangle', volume = 0.08) {
  if (!soundEnabled) return;
  try {
    audioContext = audioContext ?? new (window.AudioContext || window.webkitAudioContext)();
    const at = audioContext.currentTime + delaySeconds;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    gain.gain.setValueAtTime(volume, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + durationSeconds);
    osc.connect(gain).connect(audioContext.destination);
    osc.start(at);
    osc.stop(at + durationSeconds);
  } catch {
    // No audio device or a blocked context: the game stays silent, never broken.
  }
}

/** A rising two-note chirp whose pitch climbs with the combo. */
export function playStep(combo) {
  const base = 420 + combo * 60;
  tone(base, 0, 0.09);
  tone(base * 1.335, 0.07, 0.12);
}

/** A low buzz for a refused word. */
export function playError() {
  tone(150, 0, 0.16, 'sawtooth', 0.05);
}

/** A little three-note fanfare for reaching the top of a ladder. */
export function playWin() {
  tone(523, 0, 0.12);
  tone(659, 0.1, 0.12);
  tone(784, 0.2, 0.22);
}

/** A soft tick for key presses and buttons. */
export function playClick() {
  tone(660, 0, 0.05, 'sine', 0.04);
}
