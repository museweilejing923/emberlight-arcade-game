// Deterministic screenshot scenes for EMBERLIGHT (?shot=name&seed=7).
// Each scene stages real game state — same moths, same beam, same HUD —
// then sets window.__shotReady so the capture script knows the frame
// is settled. The cover is the poster: wave 3, focused beam burning a
// ring moth inside the close zone with popups flying.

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

  if (name === 'cover') {
    G.wave = 3;
    G.waveName = 'RING';
    G.score = 12400;
    G.best = 12400;
    G.lives = 3;
    G.flares = 3;
    G.chain = 10;
    G.chainTimer = 1.6;
    G.multiplier = 4;
    G.heat = 0.42;
    G.beamAngle = (-38 * Math.PI) / 180;
    G.burning = true;
    G.halfAngle = 0.15;
    ring(api, 'moth', 16, 430, 8);
    place(api, 'moth', -38, 150, { burning: true });
    place(api, 'moth', -44, 215, { burning: true });
    place(api, 'moth', -33, 300, { burning: true });
    place(api, 'dart', -40, 470);
    place(api, 'moth', -120, 380);
    place(api, 'moth', 150, 420);
    place(api, 'moth', 95, 360);
    popup(api, '+400', 770, 205, '#fde68a', 34);
    popup(api, '+200', 725, 250, '#fde68a', 28);
    popup(api, 'CLOSE x2', 800, 285, '#fb7185', 22);
    api.burst(735, 285, 16);
    api.burst(800, 215, 10);
  } else if (name === 'ring') {
    G.wave = 4;
    G.waveName = 'DART LANES';
    G.score = 8600;
    G.best = 12400;
    G.lives = 3;
    G.flares = 4;
    G.chain = 4;
    G.chainTimer = 1.4;
    G.multiplier = 2;
    G.heat = 0.18;
    G.beamAngle = (-128 * Math.PI) / 180;
    G.burning = false;
    G.halfAngle = 0.34;
    ring(api, 'moth', 14, 460, 14);
    const dart = place(api, 'dart', -132, 370);
    dart.state = 'aim';
    dart.stateT = 0.3;
    place(api, 'moth', -118, 300);
    place(api, 'moth', -142, 360);
    place(api, 'splitter', 160, 470);
    api.showBanner(4, 'DART LANES', 'Red darts pause, aim, then dash. Burn them while they aim.');
  } else if (name === 'boss') {
    G.wave = 5;
    G.waveName = 'STORM MOTH';
    G.score = 21900;
    G.best = 21900;
    G.lives = 2;
    G.flares = 2;
    G.chain = 7;
    G.chainTimer = 1.8;
    G.multiplier = 3;
    G.heat = 0.86;
    G.beamAngle = (-30 * Math.PI) / 180;
    G.burning = true;
    G.halfAngle = 0.15;
    const boss = place(api, 'storm', -30, 330, { burning: true });
    boss.hp = 9.4;
    boss.state = 'circle';
    place(api, 'moth', -24, 215, { burning: true });
    place(api, 'moth', -16, 470);
    place(api, 'moth', -140, 420);
    place(api, 'moth', 150, 450);
    place(api, 'moth', 60, 520);
    place(api, 'moth', -95, 480);
    place(api, 'moth', 105, 500);
    place(api, 'dart', -160, 460);
    place(api, 'moth', 178, 430);
    popup(api, '+600', 880, 185, '#fde68a', 32);
    api.burst(905, 215, 18);
  } else if (name === 'over') {
    G.wave = 7;
    G.waveName = 'SPLITTERS';
    G.score = 28450;
    G.best = 28450;
    G.lives = 0;
    G.flares = 1;
    G.chain = 0;
    G.chainTimer = 0;
    G.multiplier = 1;
    G.heat = 0.2;
    G.kills = 96;
    G.deathReason = 'A dart dashed straight into the lamp.';
    G.beamAngle = -0.5;
    G.burning = false;
    G.beamOn = false;
    G.halfAngle = 0.34;
    G.mode = 'over';
    ring(api, 'moth', 9, 480, 20);
    place(api, 'splitter', -70, 300);
    place(api, 'moth', 130, 380);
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
