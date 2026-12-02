# EMBERLIGHT — Nightwatch

[![make.fun bounty](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/museweilejing923/emberlight-arcade-game/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/museweilejing923/emberlight-arcade-game/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

A single-screen arcade defense game. Moths hide in the dark and only the
lighthouse beam reveals them — sweep to reveal, hold to burn, and never let
the lamp overheat. One rule learned in ten seconds; the close zone, the
chain multiplier, beam-edge grazes, lantern upgrades and the heat bar are
what you master over a hundred waves. The HUD is set big on purpose — score
top-center, wave top-left, lives top-right, upgrades as three large badges,
one bold chain readout — so every number that matters reads at a glance.

## How to play

- **Mouse** aims the beam the same frame you move it. **Hold mouse or Space**
  to focus the beam and burn — the heat bar climbs, and at full heat the lamp
  cuts out for 1.3 seconds.
- **F** or **right-click** fires a flare: every non-boss moth dies at half
  points, the boss takes heavy damage, the chain resets. Flares refill every
  third wave.
- **Arrow keys / A / D** steer the beam. **R** restarts instantly from
  anywhere. **P / Esc** pauses. **M** mutes. **Enter** or click starts.
- Kills chain inside a 2.2-second window; the multiplier rises to x8. Kills
  inside the dashed red **2x CLOSE ZONE** pay double — risk is the score.
- Skim a moth along the beam edge or the close-zone ring for a **GRAZE**:
  +25 x multiplier and +0.4s of chain time, once per moth. At x5 the lamp
  enters **EMBER RUSH** and burns 35% faster until the chain breaks.
- Six moth kinds (moth, mini, dart, splitter, armored beetle, and the teal
  wisp that blinks sideways when lit) plus the Storm Moth boss every fifth
  wave. Fourteen named waves teach the patterns — twin spirals, dart storms,
  graze runs, mirror swarms — then the swarm mixes procedurally.
- A perfect wave pays +500 and upgrades the lantern in rotation: **WIDE
  LENS** widens the beam, **COOL COIL** slows heat, **EMBER CORE** burns
  faster (three levels each). An extra lamp arrives at 10,000 points and
  every 20,000 after. The game-over card reports best chain, grazes,
  perfect waves and the lantern build.

## Run it

The game is plain static files with no build step and no network requests.
Serve the `game/` folder with any static server and open `index.html`, for
example:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

The hand-in program copies `game/` and `screenshots/` to the output
directory and writes `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Screenshot scenes

Each screenshot is staged from the real game rules via a query string and
sets `window.__shotReady` when the frame is settled:

- `?shot=cover&seed=7` — wave 6 TWIN SPIRAL mid-action: ghost moths ring
  the lighthouse on every side while the focused beam burns a moth, a
  splitter and a beetle at the close zone, a red dart aims in from the
  beam's edge, one big `+400 CLOSE x2` popup and one big `GRAZE +150`
  float in open sky (the poster frame, `screenshots/1-cover.jpg`).
- `?shot=ring&seed=7` — wave 9 DART STORM banner over a full ring of
  moths, wide search beam up-left while three darts aim at the lamp from
  three sides (`screenshots/2-ring.jpg`).
- `?shot=boss&seed=7` — wave 10 Storm Moth whole in the focused beam
  mid-telegraph, charge line drawn to the lamp, HP bar and label clear
  above it, heat bar red at HOT, two lives left
  (`screenshots/3-boss.jpg`).
- `?shot=over&seed=7` — game over card with a huge final score, wave,
  kills, best chain, grazes, perfect waves, lantern build and the death
  reason (`screenshots/4-over.jpg`).

## Source layout

- `game/index.html` — stage, canvas, HUD, banner, title and game-over cards.
- `game/style.css` — layout and HUD polish.
- `game/src/main.js` — boot, loop, state machine, scoring, lives, wave flow.
- `game/src/input.js` — keyboard and mouse state, same-frame aim.
- `game/src/moths.js` — enemy kinds, spawning, movement, beam hit test.
- `game/src/waves.js` — named wave plans and tips.
- `game/src/render.js` — sky, lighthouse, beam, moths, particles, popups.
- `game/src/hud.js` — DOM HUD updates and screens.
- `game/src/audio.js` — WebAudio synth (no audio files).
- `game/src/rng.js` — seeded random helpers.
- `game/src/shots.js` — deterministic screenshot scenes.
- `main.ts` — the hand-in program described above.
