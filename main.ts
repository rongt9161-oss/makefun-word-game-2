// Rung by Rung — the hand-in program for the make.fun word-game bounty.
//
// The game is the static app in game/ (open game/index.html in a browser;
// no build step, no network). This program hands it in: it copies game/
// and screenshots/ from beside this file into the output directory and
// writes dossier.json there, built by the vendored house library
// (vendor/makefun-game.ts, copied unchanged from the kit) under the gate's
// own caps, so the dossier handed in is byte for byte the one the gate
// rebuilds from the same files.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it locally with:  node serve.ts   (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the gate scorer holds a game dossier to: at most 160 KiB of
// source text in the dossier, at most 4 screenshots of 256 KiB each, and
// game/ itself at most 993 entries / 48 MiB with no path over 1,000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // The dossier library refuses an entry that breaks a cap; say which one
  // and stop, so a local run shows the problem before anything is submitted.
  console.error(`main.ts: no dossier.json written — ${err.message}`);
  process.exitCode = 1;
}
