[![make.fun · Build a Word Game People Want to Play](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rongt9161-oss/makefun-word-game-2/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/rongt9161-oss/makefun-word-game-2/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Rung by Rung — the one-letter ladder race

A word game for the make.fun bounty **“Build a Word Game People Want to Play.”**

Climb from one word to another up a staircase of letter tiles, changing
**exactly one letter per step** — COLD → CORD → CARD → WARD → WARM. Every
step must be a real word from the game's own 1,168-word list, and the letter
you changed turns gold, so the whole climb reads at a glance.

## How to play

- **Three ladders per run**, drawn from a set of twelve climbs (FARM → BARN
  at par 3 up to KING → PAWN at par 7). Every climb is verified solvable at
  its stated par by breadth-first search over the word list.
- **Scoring:** each rung is worth 100 × your **combo** — chain clean steps
  to multiply (×1, ×2, ×3… up to ×5). A refused word breaks the chain and
  costs 25 points, and always says why: not a word, wrong length, already
  visited, or more than one letter changed.
- **Stars:** finish a ladder in par for ★★★, within two extra steps for
  ★★. The clock pays 2 points per second to spare on each ladder.
- **Hint button:** for 75 points it shows the next word on a shortest climb
  and types it for you — you still take the step yourself.
- **Controls:** type letters, ENTER steps up, BACKSPACE erases — or click
  the on-screen keyboard. Sound is generated live with WebAudio; there are
  no audio files.

## Play it

The game is plain static files under `game/` — no build step, no network.
Serve the folder and open it in a desktop browser:

```
node serve.ts          # then open http://localhost:8080
```

Deterministic screenshot scenes (used for the pictures in `screenshots/`)
are real game states played through the game's own rules: open
`game/index.html?shot=play`, `?shot=finish` or `?shot=end`.

## How it is built

One job per file, all hand-written JavaScript — no library:

| File | Job |
| --- | --- |
| `game/src/words.js` | The word list and the twelve verified ladders |
| `game/src/ladder.js` | The pure rules: word checks, one-letter steps, shortest climbs (BFS) |
| `game/src/game.js` | A run as data: score, combo, clock, stars, feedback for every guess |
| `game/src/render.js` | Every screen: start + rules, the staircase, the finish panel, the end card |
| `game/src/effects.js` | Confetti, shakes, and the WebAudio blips |
| `game/src/shots.js` | The frozen screenshot scenes, played through the real judge |
| `game/src/main.js` | Boot, keyboard wiring, the clock |

`main.ts` at the root hands the entry in: it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored house library (`vendor/makefun-game.ts`, unchanged from the kit).

## License

MIT — see `LICENSE`.
