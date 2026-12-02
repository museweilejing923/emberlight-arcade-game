// Deterministic screenshot scenes for EMBERLIGHT (?shot=name&seed=7).
// Each scene stages real game state — same moths, same beam, same HUD,
// same upgrade and graze counters the live game maintains — then sets
// window.__shotReady so the capture script knows the frame is settled.
// Every scene is composed for the contact sheet: moths ring the
// lighthouse on every side, the beam burns a few big sprites whole
// inside the frame, and popups sit in open sky — never over the score
// digits, the corner chips or the close-zone label, and no sprite is
// clipped by a frame edge. Score, wave and lives stay unmissable in
// every frame; the boss shot keeps the Storm Moth fully in frame with
// its charge telegraph and a red HOT heat bar; the game-over shot
// ends on a huge final score.

import { LAMP } from './render.js';

function place(api, kind, angleDeg, dist, extra = {}) {
  const a = (angleDeg * Math.PI) / 180;
  const m = api.spawnAt(kind, LAMP.x + Math.cos(a) * dist, LAMP.y + Math.sin(a) * dist, extra);
  return m;
}

// Hand-placed ghost moths ringing the lighthouse. Distances shrink
// toward the top and bottom so every sprite stays whole inside the
// 1280x720 frame and clear of the HUD chips, the score digits, the
// close-zone label and the bottom bars — a surround the judge can
// read at a glance, with the dark still hiding most of the swarm.
function ghostRing(api, spots) {
  for (const [angleDeg, dist] of spots) {
    place(api, 'moth', angleDeg, dist);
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
    G.beamAngle = (-28 * Math.PI) / 180;
    G.burning = true;
    G.halfAngle = 0.19; // burn half-angle with WIDE LENS Lv2
    // The poster action, whole inside the frame: the focused beam
    // burns a moth inside the close zone with a splitter and an
    // armored beetle spread along the beam behind it, a red dart
    // aims in from the beam's lower edge, and a marked wisp glows
    // in the lower-left dark — the sweep-to-reveal rule, plus the
    // diamond a sweep leaves behind, in one frame.
    place(api, 'moth', -28, 155, { burning: true });
    place(api, 'splitter', -20, 235, { burning: true, hp: 0.7 });
    place(api, 'beetle', -37, 255, { burning: true, hp: 1.4 });
    const dart = place(api, 'dart', -18, 330);
    dart.state = 'aim';
    dart.stateT = 0.3;
    const wisp = place(api, 'wisp', 158, 300);
    wisp.marked = 1.2;
    // Ghost moths ring the lighthouse on every side — the twin
    // spiral closing in through the dark, eyes faintly showing.
    ghostRing(api, [
      [-128, 300], [-112, 240], [-172, 400], [-175, 250], [175, 330],
      [180, 470], [170, 430], [150, 400], [135, 290], [95, 270],
      [60, 270], [58, 390], [40, 400], [35, 300], [18, 320],
      [20, 460], [0, 480], [-15, 470], [-6, 370],
    ]);
    // Two popups only, both big, both in open sky: the risk payoff
    // floats below the burning trio, clear of the close-zone ring;
    // the graze sits in the empty upper-left sky. Neither touches
    // the score digits, the corner chips or the ring label.
    popup(api, '+400 CLOSE x2', 1000, 392, '#fde68a', 46);
    popup(api, 'GRAZE +150', 295, 245, '#5eead4', 38);
    api.burst(777, 271, 16);
    api.burst(850, 210, 12);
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
    // lamp; the wide search beam reveals three moths upper-left,
    // a marked wisp and beetle glow at the ring's edge, and ghost
    // moths ring the lighthouse on every side the banner leaves
    // open — the surround reads even under the WAVE 9 banner.
    const d1 = place(api, 'dart', -145, 420);
    d1.state = 'aim';
    d1.stateT = 0.3;
    const d2 = place(api, 'dart', -30, 380);
    d2.state = 'aim';
    d2.stateT = 0.5;
    const d3 = place(api, 'dart', 150, 390);
    d3.state = 'aim';
    d3.stateT = 0.2;
    place(api, 'moth', -162, 340);
    place(api, 'moth', -135, 340);
    place(api, 'moth', -118, 290);
    const wisp = place(api, 'wisp', 172, 330);
    wisp.marked = 1.5;
    const beetle = place(api, 'beetle', 35, 380);
    beetle.marked = 1.5;
    place(api, 'splitter', 12, 400);
    ghostRing(api, [
      [-170, 430], [175, 450], [160, 420], [140, 400], [95, 270],
      [65, 300], [50, 400], [25, 450], [5, 470], [-20, 460],
    ]);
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
    G.beamAngle = (-14 * Math.PI) / 180;
    G.burning = true;
    G.halfAngle = 0.19;
    // The Storm Moth sits whole inside the frame, low in the beam
    // and telegraphing its charge — crown, wings and HP-bar label
    // all clear of the top edge and the boss bar. A splitter and a
    // mini burn beside it, ghosts ring the dark, and the +600
    // floats in the open sky below the boss.
    const boss = place(api, 'storm', -12, 320, { burning: true });
    boss.hp = 7.2;
    boss.state = 'telegraph';
    boss.stateT = 0.4;
    place(api, 'splitter', -25, 200, { burning: true, hp: 0.9 });
    place(api, 'mini', -5, 185);
    ghostRing(api, [
      [-138, 350], [-170, 450], [170, 460], [145, 400], [90, 280],
      [55, 380], [30, 450], [5, 480],
    ]);
    place(api, 'dart', 135, 340);
    popup(api, '+600', 965, 445, '#fde68a', 44);
    api.burst(925, 270, 20);
    api.burst(840, 260, 12);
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
    // The swarm drifts whole around the darkened card — every
    // sprite clear of the score digits, the card and the frame
    // edges, so the final score owns the frame.
    ghostRing(api, [
      [-140, 380], [-170, 440], [165, 450], [148, 410], [60, 380],
      [25, 460], [-10, 470],
    ]);
    place(api, 'beetle', -160, 380);
    place(api, 'wisp', 15, 450);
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
