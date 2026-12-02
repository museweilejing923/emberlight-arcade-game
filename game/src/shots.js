// Deterministic screenshot scenes for EMBERLIGHT (?shot=name&seed=7).
// Each scene stages real game state — same moths, same beam, same HUD,
// same upgrade and graze counters the live game maintains — then sets
// window.__shotReady so the capture script knows the frame is settled.
// The cover is the poster: wave 6 twin spiral, a hot focused beam
// burning five kinds at once inside the close zone, grazes and an
// EMBER RUSH chain on the HUD.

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
    G.score = 34800;
    G.best = 34800;
    G.lives = 2;
    G.flares = 2;
    G.kills = 64;
    G.chain = 17;
    G.chainTimer = 1.7;
    G.multiplier = 6;
    G.bestChain = 17;
    G.grazes = 9;
    G.perfectWaves = 1;
    G.upgrades = { wide: 2, cool: 1, core: 1 };
    G.heat = 0.74;
    G.beamAngle = (-32 * Math.PI) / 180;
    G.burning = true;
    G.halfAngle = 0.19; // burn half-angle with WIDE LENS Lv2
    // Inside the beam: five kinds burning at once.
    place(api, 'beetle', -27, 205, { burning: true, hp: 1.4 });
    place(api, 'splitter', -40, 258, { burning: true, hp: 0.7 });
    place(api, 'moth', -33, 142, { burning: true });
    const dart = place(api, 'dart', -26, 320);
    dart.state = 'aim';
    dart.stateT = 0.3;
    place(api, 'wisp', -44, 280, { marked: 1.8 });
    place(api, 'mini', -20, 200);
    place(api, 'mini', -17, 218);
    // Outer field: the twin spiral closing in, plus ghost moths.
    twinSpiral(api, 16);
    ring(api, 'moth', 10, 540, 24);
    place(api, 'dart', 140, 430);
    place(api, 'wisp', 95, 470);
    popup(api, '+1800', 795, 175, '#fde68a', 34);
    popup(api, 'CLOSE x2', 745, 232, '#fb7185', 22);
    popup(api, 'GRAZE +150', 945, 118, '#5eead4', 22);
    popup(api, 'EMBER RUSH', 495, 205, '#fb923c', 26);
    api.burst(735, 255, 18);
    api.burst(830, 195, 14);
    api.burst(775, 300, 10);
  } else if (name === 'ring') {
    G.wave = 9;
    G.waveName = 'DART STORM';
    G.score = 41200;
    G.best = 41200;
    G.lives = 2;
    G.flares = 1;
    G.kills = 88;
    G.chain = 8;
    G.chainTimer = 1.5;
    G.multiplier = 3;
    G.bestChain = 14;
    G.grazes = 6;
    G.perfectWaves = 2;
    G.upgrades = { wide: 1, cool: 1, core: 0 };
    G.heat = 0.3;
    G.beamAngle = (-140 * Math.PI) / 180;
    G.burning = false;
    G.halfAngle = 0.38; // search half-angle with WIDE LENS Lv1
    // Three darts aiming from different sides, lines converging.
    const d1 = place(api, 'dart', -138, 350);
    d1.state = 'aim';
    d1.stateT = 0.3;
    const d2 = place(api, 'dart', -35, 420);
    d2.state = 'aim';
    d2.stateT = 0.5;
    const d3 = place(api, 'dart', 150, 390);
    d3.state = 'aim';
    d3.stateT = 0.2;
    place(api, 'moth', -128, 290);
    place(api, 'moth', -150, 340);
    place(api, 'beetle', -55, 460);
    place(api, 'beetle', 60, 480);
    place(api, 'wisp', -100, 440);
    place(api, 'wisp', 20, 500);
    ring(api, 'moth', 12, 520, 10);
    api.showBanner(9, 'DART STORM', 'Darts aim from every side. Burn them while they aim — or flare.');
  } else if (name === 'boss') {
    G.wave = 10;
    G.waveName = 'STORM MOTH II';
    G.score = 58600;
    G.best = 58600;
    G.lives = 2;
    G.flares = 1;
    G.kills = 112;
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
    const boss = place(api, 'storm', -28, 300, { burning: true });
    boss.hp = 7.2;
    boss.state = 'telegraph';
    boss.stateT = 0.4;
    place(api, 'splitter', -18, 210, { burning: true, hp: 0.9 });
    place(api, 'beetle', -40, 250, { burning: true, hp: 2.1 });
    place(api, 'wisp', -12, 380);
    place(api, 'wisp', -52, 360);
    place(api, 'mini', -22, 170);
    place(api, 'mini', -33, 185);
    ring(api, 'moth', 10, 500, 30);
    place(api, 'dart', 120, 450);
    popup(api, '+600', 925, 138, '#fde68a', 32);
    popup(api, 'EMBER RUSH', 495, 215, '#fb923c', 26);
    api.burst(890, 190, 20);
    api.burst(800, 240, 12);
  } else if (name === 'over') {
    G.wave = 10;
    G.waveName = 'STORM MOTH II';
    G.score = 64820;
    G.best = 64820;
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
    ring(api, 'moth', 10, 480, 20);
    place(api, 'beetle', -70, 310);
    place(api, 'splitter', 130, 380);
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
