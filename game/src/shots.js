// Deterministic screenshot scenes for EMBERLIGHT (?shot=name&seed=7).
// Each scene stages real game state — same moths, same beam, same HUD,
// same upgrade and graze counters the live game maintains — then sets
// window.__shotReady so the capture script knows the frame is settled.
// Every scene is composed for the contact sheet: few elements, each
// one big. The cover is the poster — a focused beam burning three
// moths at the close zone, one big CLOSE popup, one big GRAZE popup,
// ghosts all around. Score, wave and lives stay unmissable in every
// frame; the boss shot adds the charge telegraph and a red HOT heat
// bar; the game-over shot ends on a huge final score.

import { LAMP } from './render.js';

function place(api, kind, angleDeg, dist, extra = {}) {
  const a = (angleDeg * Math.PI) / 180;
  const m = api.spawnAt(kind, LAMP.x + Math.cos(a) * dist, LAMP.y + Math.sin(a) * dist, extra);
  return m;
}

function ring(api, kind, count, dist, phaseDeg) {
  for (let i = 0; i < count; i += 1) {
    place(api, kind, phaseDeg + (i / count) * 360, dist);
  }
}

// Two spiral arms of moths sweeping in, angles and distances graded so
// the twin-spiral pattern reads as motion, not a static ring.
function twinSpiral(api, count) {
  for (let i = 0; i < count; i += 1) {
    const arm = i % 2;
    const step = Math.floor(i / 2);
    place(api, 'moth', arm * 180 + step * 24 - 60, 330 + step * 26);
  }
}

function popup(api, text, x, y, color, size) {
  api.popups.push({ text, x, y, color, size, life: 1.4, vy: -46 });
}

export function applyShot(name, api) {
  const G = api.G;
  G.mode = 'play';
  G.moths.length = 0;
  G.pending.length = 0;
  G.particles.length = 0;
  G.popups.length = 0;
  G.shake = 0;
  G.hurtFlash = 0;
  G.flareFlash = 0;
  G.overheated = false;
  G.beamOn = true;
  G.rushShown = true;

  if (name === 'cover') {
    G.wave = 6;
    G.waveName = 'TWIN SPIRAL';
    G.score = 12400;
    G.best = 12400;
    G.lives = 3;
    G.flares = 3;
    G.kills = 41;
    G.chain = 17;
    G.chainTimer = 1.7;
    G.multiplier = 6;
    G.bestChain = 17;
    G.grazes = 9;
    G.perfectWaves = 1;
    G.upgrades = { wide: 2, cool: 1, core: 1 };
    G.heat = 0.52;
    G.beamAngle = (-30 * Math.PI) / 180;
    G.burning = true;
    G.halfAngle = 0.19; // burn half-angle with WIDE LENS Lv2
    // Inside the beam, close to the lamp so the sprites read big:
    // a moth burning inside the close zone, a splitter and a beetle
    // right behind it, one dart aiming in from the beam's edge.
    place(api, 'moth', -30, 148, { burning: true });
    place(api, 'splitter', -24, 215, { burning: true, hp: 0.7 });
    place(api, 'beetle', -37, 252, { burning: true, hp: 1.4 });
    const dart = place(api, 'dart', -16, 330);
    dart.state = 'aim';
    dart.stateT = 0.3;
    // Outer field: the twin spiral closing in as faint ghosts.
    twinSpiral(api, 12);
    ring(api, 'moth', 8, 540, 24);
    // Two popups only, both big: the risk payoff and the graze,
    // placed clear of the score digits and the burning moths.
    popup(api, '+400 CLOSE x2', 715, 178, '#fde68a', 46);
    popup(api, 'GRAZE +150', 1005, 108, '#5eead4', 38);
    api.burst(770, 270, 16);
    api.burst(830, 215, 12);
  } else if (name === 'ring') {
    G.wave = 9;
    G.waveName = 'DART STORM';
    G.score = 21800;
    G.best = 21800;
    G.lives = 3;
    G.flares = 2;
    G.kills = 63;
    G.chain = 8;
    G.chainTimer = 1.5;
    G.multiplier = 3;
    G.bestChain = 14;
    G.grazes = 6;
    G.perfectWaves = 2;
    G.upgrades = { wide: 1, cool: 1, core: 1 };
    G.heat = 0.3;
    G.beamAngle = (-140 * Math.PI) / 180;
    G.burning = false;
    G.halfAngle = 0.38; // search half-angle with WIDE LENS Lv1
    // Three darts aiming from three sides, lines converging on the
    // lamp; the wide search beam reveals two moths upper-left.
    const d1 = place(api, 'dart', -138, 350);
    d1.state = 'aim';
    d1.stateT = 0.3;
    const d2 = place(api, 'dart', -30, 380);
    d2.state = 'aim';
    d2.stateT = 0.5;
    const d3 = place(api, 'dart', 150, 390);
    d3.state = 'aim';
    d3.stateT = 0.2;
    place(api, 'moth', -128, 290);
    place(api, 'moth', -162, 405);
    place(api, 'beetle', -55, 460);
    place(api, 'wisp', 20, 500);
    ring(api, 'moth', 10, 520, 10);
    api.showBanner(9, 'DART STORM', 'Darts aim from every side. Burn them while they aim — or flare.');
  } else if (name === 'boss') {
    G.wave = 10;
    G.waveName = 'STORM MOTH II';
    G.score = 31200;
    G.best = 31200;
    G.lives = 2;
    G.flares = 1;
    G.kills = 96;
    G.chain = 13;
    G.chainTimer = 1.8;
    G.multiplier = 5;
    G.bestChain = 19;
    G.grazes = 14;
    G.perfectWaves = 2;
    G.upgrades = { wide: 2, cool: 2, core: 2 };
    G.heat = 0.88;
    G.beamAngle = (-28 * Math.PI) / 180;
    G.burning = true;
    G.halfAngle = 0.19;
    // The Storm Moth fills the beam, telegraphing its charge; one
    // splitter burns beside it and the heat bar sits red at HOT.
    const boss = place(api, 'storm', -28, 295, { burning: true });
    boss.hp = 7.2;
    boss.state = 'telegraph';
    boss.stateT = 0.4;
    place(api, 'splitter', -17, 205, { burning: true, hp: 0.9 });
    place(api, 'mini', -36, 175);
    ring(api, 'moth', 8, 500, 30);
    place(api, 'dart', 120, 450);
    popup(api, '+600', 925, 130, '#fde68a', 44);
    api.burst(890, 190, 20);
    api.burst(800, 240, 12);
  } else if (name === 'over') {
    G.wave = 10;
    G.waveName = 'STORM MOTH II';
    G.score = 28450;
    G.best = 28450;
    G.lives = 0;
    G.flares = 1;
    G.chain = 0;
    G.chainTimer = 0;
    G.multiplier = 1;
    G.kills = 131;
    G.bestChain = 23;
    G.grazes = 21;
    G.perfectWaves = 3;
    G.upgrades = { wide: 3, cool: 2, core: 2 };
    G.heat = 0.2;
    G.deathReason = 'The Storm Moth charged through the light.';
    G.beamAngle = -0.5;
    G.burning = false;
    G.beamOn = false;
    G.halfAngle = 0.46;
    G.mode = 'over';
    ring(api, 'moth', 8, 480, 20);
    place(api, 'beetle', -70, 310);
    place(api, 'wisp', 40, 440);
    api.showGameOver();
  } else {
    return false;
  }

  api.refreshLit();
  api.syncHud();
  api.drawOnce();
  window.__shotReady = true;
  return true;
}
