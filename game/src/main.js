// EMBERLIGHT — Nightwatch: boot, game loop, state machine, scoring,
// lives and wave flow. Moths hide in the dark and only the lighthouse
// beam reveals them — sweep to reveal, hold to burn, and never let the
// lamp overheat. Kills chain for a multiplier, kills inside the red
// close zone pay double, beam-edge grazes stretch the chain, perfect
// waves upgrade the lantern, and every death names its cause.

import { makeRng, seedFromQuery, shotFromQuery } from './rng.js';
import { Input } from './input.js';
import { Sfx } from './audio.js';
import { planWave, speedScale } from './waves.js';
import { createMoth, updateMoth, inBeam, angleDelta, deathReason } from './moths.js';
import { drawScene, makeSky, LAMP, CLOSE_RADIUS, BEAM_LENGTH } from './render.js';
import { initHud, syncHud, showBanner, hideBanner, showTitle, hideCards, showGameOver, setPaused, setMuted } from './hud.js';
import { applyShot } from './shots.js';

const SEARCH_HALF = 0.34;
const BURN_HALF = 0.15;
const BURN_RATE = 1.9; // hp per second, focused
const SEARCH_RATE = 0.12; // hp per second, wide beam
const HEAT_RISE = 0.34;
const HEAT_FALL = 0.42;
const OVERHEAT_TIME = 1.3;
const CHAIN_WINDOW = 2.2;
const MARK_TIME = 2.0;
const BANNER_TIME = 2.2;
const SPAWN_DIST = 660;
const GRAZE_BAND = 0.14; // rad beyond the beam edge that still grazes
const GRAZE_CLOSE_BAND = 26; // px outside the close-zone ring
const GRAZE_POINTS = 25;
const GRAZE_TIME = 0.4; // chain seconds a graze adds back
const RUSH_MULT = 5; // multiplier where EMBER RUSH ignites
const RUSH_RATE = 1.35; // burn-rate bonus while rushing
const UPGRADE_ORDER = [
  { key: 'wide', label: 'WIDE LENS' },
  { key: 'cool', label: 'COOL COIL' },
  { key: 'core', label: 'EMBER CORE' },
];

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const stage = document.getElementById('stage');
const hud = initHud();
const seed = seedFromQuery();
const rng = makeRng(seed);

const G = {
  mode: 'title', // title | play | paused | over
  sky: makeSky(makeRng(seed * 31 + 7)),
  moths: [],
  pending: [],
  particles: [],
  popups: [],
  score: 0,
  best: loadBest(),
  wave: 1,
  waveName: 'TRICKLE',
  lives: 3,
  flares: 3,
  kills: 0,
  chain: 0,
  chainTimer: 0,
  multiplier: 1,
  bestChain: 0,
  grazes: 0,
  perfectWaves: 0,
  rushShown: false,
  upgrades: { wide: 0, cool: 0, core: 0 },
  upgradeCursor: 0,
  heat: 0,
  overheated: false,
  overheatT: 0,
  beamAngle: -0.6,
  halfAngle: SEARCH_HALF,
  burning: false,
  beamOn: true,
  waveTime: 0,
  bannerT: 0,
  lifeLostThisWave: false,
  nextExtraLife: 10000,
  deathReason: '',
  shake: 0,
  hurtFlash: 0,
  flareFlash: 0,
  attractT: 0,
  time: 0,
};

// Lantern upgrades, earned one level per perfect wave in rotation.
// WIDE LENS widens both beam modes, COOL COIL slows heat build-up and
// EMBER CORE burns faster; each caps at level 3.
function searchHalf() {
  return SEARCH_HALF + G.upgrades.wide * 0.04;
}

function burnHalf() {
  return BURN_HALF + G.upgrades.wide * 0.02;
}

function heatRise() {
  return HEAT_RISE * (1 - G.upgrades.cool * 0.12);
}

function burnRate() {
  const core = 1 + G.upgrades.core * 0.15;
  const rush = G.multiplier >= RUSH_MULT ? RUSH_RATE : 1;
  return BURN_RATE * core * rush;
}

function grantUpgrade() {
  for (let i = 0; i < UPGRADE_ORDER.length; i += 1) {
    const pick = UPGRADE_ORDER[(G.upgradeCursor + i) % UPGRADE_ORDER.length];
    if (G.upgrades[pick.key] < 3) {
      G.upgrades[pick.key] += 1;
      G.upgradeCursor = (G.upgradeCursor + i + 1) % UPGRADE_ORDER.length;
      popup(`UPGRADE: ${pick.label} Lv${G.upgrades[pick.key]}`, LAMP.x, LAMP.y - 180, '#5eead4', 30);
      return;
    }
  }
  popup('LANTERN MAXED', LAMP.x, LAMP.y - 180, '#5eead4', 30);
}

function loadBest() {
  try {
    return Number(window.localStorage.getItem('emberlight-best')) || 0;
  } catch {
    return 0;
  }
}

function saveBest() {
  try {
    window.localStorage.setItem('emberlight-best', String(Math.max(G.best, G.score)));
  } catch {
    // Private mode or blocked storage: the run still counts on screen.
  }
}

const input = new Input(stage, LAMP, {
  onPress: () => {
    Sfx.unlock();
    if (G.mode === 'title' || G.mode === 'over') startRun();
  },
  onFlare: () => {
    Sfx.unlock();
    useFlare();
  },
  onRestart: () => {
    Sfx.unlock();
    startRun();
  },
  onPause: () => togglePause(),
  onMute: () => setMuted(hud, Sfx.toggleMute()),
});

document.getElementById('start-btn').addEventListener('click', () => {
  Sfx.unlock();
  startRun();
});
document.getElementById('again-btn').addEventListener('click', () => {
  Sfx.unlock();
  startRun();
});

function startRun() {
  G.mode = 'play';
  G.score = 0;
  G.wave = 0;
  G.lives = 3;
  G.flares = 3;
  G.kills = 0;
  G.chain = 0;
  G.chainTimer = 0;
  G.multiplier = 1;
  G.bestChain = 0;
  G.grazes = 0;
  G.perfectWaves = 0;
  G.rushShown = false;
  G.upgrades = { wide: 0, cool: 0, core: 0 };
  G.upgradeCursor = 0;
  G.heat = 0;
  G.overheated = false;
  G.nextExtraLife = 10000;
  G.bestBeaten = false;
  G.deathReason = '';
  G.moths.length = 0;
  G.pending.length = 0;
  G.particles.length = 0;
  G.popups.length = 0;
  hideCards(hud);
  setPaused(hud, false);
  nextWave();
}

function nextWave() {
  G.wave += 1;
  const plan = planWave(G.wave);
  G.waveName = plan.name;
  G.pending = plan.spawns.slice().sort((a, b) => a.delay - b.delay);
  G.waveTime = 0;
  G.lifeLostThisWave = false;
  if (G.wave > 1 && G.wave % 3 === 0) G.flares = Math.min(5, G.flares + 1);
  showBanner(hud, G.wave, plan.name, plan.tip);
  G.bannerT = BANNER_TIME;
}

function togglePause() {
  if (G.mode === 'play') {
    G.mode = 'paused';
    setPaused(hud, true);
  } else if (G.mode === 'paused') {
    G.mode = 'play';
    setPaused(hud, false);
  }
}

function spawnAt(kind, x, y, extra = {}) {
  const m = createMoth(kind, LAMP, rng, { x, y, path: extra.path || 'drift' });
  if (extra.burning) m.burning = true;
  if (extra.hp !== undefined) m.hp = extra.hp;
  if (extra.state) m.state = extra.state;
  if (extra.marked !== undefined) m.marked = extra.marked;
  if (extra.flap !== undefined) m.flap = extra.flap;
  G.moths.push(m);
  return m;
}

function spawnPending() {
  while (G.pending.length > 0 && G.pending[0].delay <= G.waveTime) {
    const s = G.pending.shift();
    const m = createMoth(s.kind, LAMP, rng, { angle: s.angle, dist: SPAWN_DIST, path: s.path });
    G.moths.push(m);
  }
}

function burst(x, y, count, color = 'rgba(251,191,36,A)') {
  for (let i = 0; i < count; i += 1) {
    const a = rng.angle();
    const sp = rng.range(30, 190);
    G.particles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 30,
      r: rng.range(1.6, 3.6),
      life: rng.range(0.35, 0.85),
      maxLife: 0.85,
      color,
    });
  }
}

function popup(text, x, y, color, size) {
  G.popups.push({ text, x, y, color, size, life: 1.15, vy: -52 });
}

function award(points, x, y, close) {
  const wasBest = G.best;
  G.score += points;
  if (wasBest > 0 && G.score > wasBest && !G.bestBeaten) {
    G.bestBeaten = true;
    popup('NEW BEST', LAMP.x, LAMP.y - 170, '#fcd34d', 34);
  }
  popup(`+${points}`, x, y - 22, close ? '#fde68a' : '#fef9c3', close ? 38 : 30);
  if (close) popup('CLOSE x2', x, y + 12, '#fb7185', 26);
  if (G.score >= G.nextExtraLife) {
    G.lives += 1;
    G.nextExtraLife += 20000;
    popup('EXTRA LAMP', LAMP.x, LAMP.y - 130, '#6ee7b7', 32);
    Sfx.extraLife();
  }
}

function killMoth(m, viaFlare) {
  m.dead = true;
  G.kills += 1;
  const dist = Math.hypot(m.x - LAMP.x, m.y - LAMP.y);
  const close = dist <= CLOSE_RADIUS;
  if (!viaFlare) {
    G.chain += 1;
    G.bestChain = Math.max(G.bestChain, G.chain);
    G.chainTimer = CHAIN_WINDOW;
    G.multiplier = Math.min(8, 1 + Math.floor(G.chain / 3));
    if (G.multiplier >= RUSH_MULT && !G.rushShown) {
      G.rushShown = true;
      popup('EMBER RUSH', LAMP.x, LAMP.y - 160, '#fb923c', 36);
    }
  }
  let points = m.score * G.multiplier * (close ? 2 : 1);
  if (viaFlare) points = Math.round(points / 2);
  award(points, m.x, m.y, close && !viaFlare);
  burst(m.x, m.y, m.kind === 'storm' ? 46 : 14, m.kind === 'dart' ? 'rgba(255,122,107,A)' : 'rgba(251,191,36,A)');
  Sfx.kill(G.chain);
  if (m.kind === 'splitter') {
    for (let i = 0; i < 2; i += 1) {
      const mini = createMoth('mini', LAMP, rng, { x: m.x + (i === 0 ? -14 : 14), y: m.y + (i === 0 ? 6 : -6) });
      G.moths.push(mini);
    }
  }
}

function useFlare() {
  if (G.mode !== 'play' || G.flares <= 0) return;
  G.flares -= 1;
  G.flareFlash = 0.7;
  G.chain = 0;
  G.chainTimer = 0;
  G.multiplier = 1;
  G.rushShown = false;
  Sfx.flare();
  for (const m of G.moths) {
    if (m.kind === 'storm') {
      m.hp -= 6;
      m.marked = MARK_TIME;
      if (m.hp <= 0) killMoth(m, true);
    } else {
      killMoth(m, true);
    }
  }
  G.moths = G.moths.filter((m) => !m.dead);
}

function loseLife(m) {
  G.lives -= 1;
  G.lifeLostThisWave = true;
  G.deathReason = deathReason(m.kind);
  G.hurtFlash = 0.85;
  G.shake = 1;
  G.chain = 0;
  G.chainTimer = 0;
  G.multiplier = 1;
  G.rushShown = false;
  Sfx.hurt();
  burst(LAMP.x, LAMP.y, 30, 'rgba(244,63,94,A)');
  G.moths = G.moths.filter((o) => Math.hypot(o.x - LAMP.x, o.y - LAMP.y) > 270);
  if (G.lives <= 0) {
    G.mode = 'over';
    G.beamOn = false;
    saveBest();
    showGameOver(hud, G);
  }
}

// A graze rewards nerve: a moth that skims the beam edge or brushes
// the close-zone ring without being lit pays a small bonus once and
// stretches the chain clock, so edge play keeps a combo alive.
function checkGraze(m) {
  if (m.grazed || m.dead || !G.beamOn) return;
  const dx = m.x - LAMP.x;
  const dy = m.y - LAMP.y;
  const dist = Math.hypot(dx, dy);
  const ang = Math.atan2(dy, dx);
  const edge = Math.abs(angleDelta(ang, G.beamAngle)) - G.halfAngle;
  const beamGraze = dist < BEAM_LENGTH && edge > 0 && edge <= GRAZE_BAND;
  const closeGraze = dist > CLOSE_RADIUS && dist <= CLOSE_RADIUS + GRAZE_CLOSE_BAND && !m.lit;
  if (!beamGraze && !closeGraze) return;
  m.grazed = true;
  G.grazes += 1;
  const points = GRAZE_POINTS * G.multiplier;
  G.score += points;
  if (G.chain > 0) G.chainTimer = Math.min(CHAIN_WINDOW, G.chainTimer + GRAZE_TIME);
  popup(`GRAZE +${points}`, m.x, m.y - 24, '#5eead4', 27);
  burst(m.x, m.y, 5, 'rgba(94,234,212,A)');
}

function refreshLit() {
  for (const m of G.moths) {
    m.lit = G.beamOn && inBeam(m, LAMP, G.beamAngle, G.halfAngle, BEAM_LENGTH);
    if (m.lit) m.marked = MARK_TIME;
  }
}

function update(dt) {
  G.time += dt;
  G.shake = Math.max(0, G.shake - dt * 2.6);
  G.hurtFlash = Math.max(0, G.hurtFlash - dt * 1.4);
  G.flareFlash = Math.max(0, G.flareFlash - dt * 1.8);
  updateParticles(dt);
  updatePopups(dt);

  if (G.mode === 'title') {
    G.attractT += dt;
    G.beamAngle = -0.7 + Math.sin(G.attractT * 0.45) * 0.9;
    G.halfAngle = searchHalf();
    G.beamOn = true;
    if (G.moths.length < 7 && Math.random() < dt * 0.8) {
      G.moths.push(createMoth('moth', LAMP, rng, { dist: rng.range(420, 640) }));
    }
    for (const m of G.moths) {
      m.flap += dt * 14;
      const dx = LAMP.x - m.x;
      const dy = LAMP.y - m.y;
      const d = Math.hypot(dx, dy) || 1;
      m.x += (-dy / d) * 26 * dt + (dx / d) * 7 * dt;
      m.y += (dx / d) * 26 * dt + (dy / d) * 7 * dt;
      if (d < 180) {
        m.x += (m.x - LAMP.x) * dt * 0.7;
        m.y += (m.y - LAMP.y) * dt * 0.7;
      }
    }
    refreshLit();
    return;
  }
  if (G.mode !== 'play') return;

  input.steer(dt);
  G.beamAngle = input.angle;
  G.burning = input.burning && !G.overheated;
  G.halfAngle = G.burning ? burnHalf() : searchHalf();

  if (G.overheated) {
    G.overheatT -= dt;
    G.beamOn = false;
    if (G.overheatT <= 0) {
      G.overheated = false;
      G.heat = 0.32;
      G.beamOn = true;
    }
  } else {
    G.beamOn = true;
    if (G.burning) {
      G.heat += heatRise() * dt;
      if (G.heat >= 1) {
        G.heat = 1;
        G.overheated = true;
        G.overheatT = OVERHEAT_TIME;
        G.beamOn = false;
        Sfx.overheat();
      }
    } else {
      G.heat = Math.max(0, G.heat - HEAT_FALL * dt);
    }
  }

  if (G.bannerT > 0) {
    G.bannerT -= dt;
    if (G.bannerT <= 0) hideBanner(hud);
  }
  if (G.chainTimer > 0) {
    G.chainTimer -= dt;
    if (G.chainTimer <= 0) {
      G.chain = 0;
      G.multiplier = 1;
      G.rushShown = false;
    }
  }

  G.waveTime += dt;
  spawnPending();
  refreshLit();

  let sizzle = 0;
  const scale = speedScale(G.wave);
  for (const m of G.moths) {
    if (m.marked > 0) m.marked -= dt;
    const dist = updateMoth(m, LAMP, dt, scale, { onDash: () => Sfx.dash() });
    checkGraze(m);
    m.burning = false;
    if (G.beamOn && m.lit) {
      const rate = G.burning ? burnRate() : SEARCH_RATE;
      m.hp -= rate * dt;
      if (G.burning) {
        m.burning = true;
        sizzle = Math.min(1, sizzle + 0.35);
        if (Math.random() < dt * 22) {
          G.particles.push({ x: m.x + rng.range(-8, 8), y: m.y + rng.range(-8, 8), vx: rng.range(-14, 14), vy: rng.range(-70, -30), r: rng.range(1.2, 2.6), life: 0.5, maxLife: 0.5, color: 'rgba(249,115,22,A)' });
        }
      }
      if (m.hp <= 0 && !m.dead) killMoth(m, false);
    }
    if (!m.dead && dist < 42 + m.radius * 0.35) {
      m.dead = true;
      loseLife(m);
      if (G.mode !== 'play') break;
    }
  }
  G.moths = G.moths.filter((m) => !m.dead);
  Sfx.setSizzle(sizzle, G.heat);

  if (G.mode === 'play' && G.pending.length === 0 && G.moths.length === 0) {
    if (!G.lifeLostThisWave) {
      G.perfectWaves += 1;
      award(500, LAMP.x, LAMP.y - 100, false);
      popup('PERFECT WAVE', LAMP.x, LAMP.y - 140, '#6ee7b7', 30);
      grantUpgrade();
    }
    Sfx.waveClear();
    nextWave();
  }
}

function updateParticles(dt) {
  for (const p of G.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.985;
    p.vy = p.vy * 0.985 - 12 * dt;
  }
  G.particles = G.particles.filter((p) => p.life > 0);
}

function updatePopups(dt) {
  for (const p of G.popups) {
    p.life -= dt;
    p.y += p.vy * dt;
  }
  G.popups = G.popups.filter((p) => p.life > 0);
}

function drawOnce() {
  drawScene(ctx, G, G.time);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  drawOnce();
  syncHud(hud, G);
  window.requestAnimationFrame(frame);
}

// Boot: title with attract mode, or a staged screenshot scene.
showTitle(hud);
hideBanner(hud);
syncHud(hud, G);
const shotName = shotFromQuery();
if (shotName) {
  hideCards(hud);
  const ok = applyShot(shotName, {
    G,
    spawnAt,
    burst,
    popups: G.popups,
    refreshLit,
    syncHud: () => syncHud(hud, G),
    drawOnce,
    showBanner: (w, n, t) => showBanner(hud, w, n, t),
    showGameOver: () => showGameOver(hud, G),
  });
  if (!ok) window.__shotReady = true;
} else {
  window.requestAnimationFrame(frame);
}

// Small read-only handle for the local play probe (score must rise).
window.__emberlight = { G, startRun };
