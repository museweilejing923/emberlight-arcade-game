// Enemy kinds, spawning, movement and the beam hit test.
// Hit points are measured in burn-seconds: a moth with hp 0.55 needs
// just over half a second of focused beam. Every kind telegraphs its
// danger — darts draw an aim line, the boss draws a charge line — so a
// death always has a readable cause. Six kinds drift toward the lamp:
// moth, mini, dart, splitter, armored beetle and the blinking wisp,
// plus the Storm Moth boss.

// Radii run about 20% larger than the first build: bold sprites that
// stay readable at contact-sheet size, each with a dark outline in
// render.js so pale wings never wash out against the beam.
export const KINDS = {
  moth: { hp: 0.55, speed: 50, radius: 18, score: 100, body: '#efe9d6', wing: '#f7f2df', eye: '#2b2440' },
  mini: { hp: 0.3, speed: 62, radius: 12, score: 50, body: '#e9e2f5', wing: '#f3edff', eye: '#2b2440' },
  dart: { hp: 0.4, speed: 40, radius: 16, score: 150, body: '#ff7a6b', wing: '#ffb3a7', eye: '#401b16' },
  splitter: { hp: 1.4, speed: 38, radius: 23, score: 150, body: '#c084fc', wing: '#e3c8ff', eye: '#2e1547' },
  beetle: { hp: 3.2, speed: 26, radius: 25, score: 300, body: '#8fa3bf', wing: '#b9c9de', eye: '#16202e' },
  wisp: { hp: 0.45, speed: 58, radius: 15, score: 200, body: '#5eead4', wing: '#99f6e4', eye: '#042f2e' },
  storm: { hp: 17, speed: 17, radius: 52, score: 2000, body: '#f3edff', wing: '#a78bca', eye: '#e11d48' },
};

const TAU = Math.PI * 2;

export function angleDelta(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= TAU;
  while (d < -Math.PI) d += TAU;
  return d;
}

export function inBeam(moth, lamp, beamAngle, halfAngle, beamLength) {
  const dx = moth.x - lamp.x;
  const dy = moth.y - lamp.y;
  const dist = Math.hypot(dx, dy);
  if (dist > beamLength + moth.radius) return false;
  if (dist < 30) return true;
  const ang = Math.atan2(dy, dx);
  const slack = Math.atan2(moth.radius, Math.max(dist, 1));
  return Math.abs(angleDelta(ang, beamAngle)) <= halfAngle + slack * 0.6;
}

let nextId = 1;

export function createMoth(kind, lamp, rng, opts = {}) {
  const def = KINDS[kind];
  const angle = opts.angle !== null && opts.angle !== undefined ? opts.angle : rng.angle();
  const dist = opts.dist !== undefined ? opts.dist : 660;
  const x = opts.x !== undefined ? opts.x : lamp.x + Math.cos(angle) * dist;
  const y = opts.y !== undefined ? opts.y : lamp.y + Math.sin(angle) * dist;
  return {
    id: nextId++,
    kind,
    x,
    y,
    vx: 0,
    vy: 0,
    hp: def.hp,
    maxHp: def.hp,
    radius: def.radius,
    score: def.score,
    path: opts.path || 'drift',
    wobble: rng.range(0, TAU),
    flap: rng.range(0, TAU),
    lit: false,
    marked: 0,
    burning: false,
    grazed: false,
    blinkT: rng.range(0.6, 1.5),
    blinkDir: rng.next() < 0.5 ? -1 : 1,
    blinkFx: 0,
    state: 'approach',
    stateT: 0,
    orbitDir: rng.next() < 0.5 ? -1 : 1,
    dead: false,
  };
}

export function updateMoth(m, lamp, dt, speedScale, hooks) {
  const def = KINDS[m.kind];
  const dx = lamp.x - m.x;
  const dy = lamp.y - m.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  m.flap += dt * (m.kind === 'storm' ? 7 : 16);
  m.stateT += dt;
  const speed = def.speed * speedScale;

  if (m.kind === 'dart') {
    if (m.state === 'approach') {
      moveToward(m, ux, uy, speed, dt);
      if (dist <= 500) {
        m.state = 'aim';
        m.stateT = 0;
      }
    } else if (m.state === 'aim') {
      m.vx = 0;
      m.vy = 0;
      if (m.stateT >= 0.75) {
        m.state = 'dash';
        m.stateT = 0;
        m.vx = ux * 330 * speedScale;
        m.vy = uy * 330 * speedScale;
        if (hooks && hooks.onDash) hooks.onDash(m);
      }
    } else {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
    }
    return dist;
  }

  if (m.kind === 'storm') {
    if (m.state === 'approach') {
      moveToward(m, ux, uy, speed, dt);
      if (dist <= 330) {
        m.state = 'circle';
        m.stateT = 0;
      }
    } else if (m.state === 'circle') {
      const tx = -uy * m.orbitDir;
      const ty = ux * m.orbitDir;
      const radial = (dist - 300) * 0.8;
      m.x += (tx * 95 + ux * radial) * dt;
      m.y += (ty * 95 + uy * radial) * dt;
      if (m.stateT >= 3.4) {
        m.state = 'telegraph';
        m.stateT = 0;
      }
    } else if (m.state === 'telegraph') {
      if (m.stateT >= 0.9) {
        m.state = 'charge';
        m.stateT = 0;
        m.vx = ux * 265 * speedScale;
        m.vy = uy * 265 * speedScale;
        if (hooks && hooks.onDash) hooks.onDash(m);
      }
    } else if (m.state === 'charge') {
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      if (dist > 380 || m.stateT > 2.6) {
        m.state = 'circle';
        m.stateT = 0;
      }
    }
    return dist;
  }

  // Wisps drift in fast, but once the beam has marked them they blink
  // sideways every 1.5 seconds, alternating sides — burn them between
  // blinks or lose the angle. The hop is lateral so it never dives.
  if (m.kind === 'wisp') {
    m.blinkFx = Math.max(0, (m.blinkFx || 0) - dt * 3.2);
    if (m.lit || m.marked > 0) {
      m.blinkT -= dt;
      if (m.blinkT <= 0) {
        m.blinkT = 1.5;
        m.blinkDir *= -1;
        m.x += -uy * 70 * m.blinkDir;
        m.y += ux * 70 * m.blinkDir;
        m.blinkFx = 1;
        if (hooks && hooks.onBlink) hooks.onBlink(m);
      }
    }
    m.wobble += dt * 3.4;
    const px = -uy;
    const py = ux;
    const wob = Math.sin(m.wobble) * 18;
    m.x += (ux * speed + px * wob) * dt;
    m.y += (uy * speed + py * wob) * dt;
    return dist;
  }

  // Drifting kinds: sine wobble across the approach line; spiral paths
  // add a tangential swirl so the moth curves in.
  m.wobble += dt * 2.4;
  const px = -uy;
  const py = ux;
  const wob = Math.sin(m.wobble) * 26;
  let vx = ux * speed + px * wob;
  let vy = uy * speed + py * wob;
  if (m.path === 'spiral') {
    vx += px * 34;
    vy += py * 34;
  }
  m.x += vx * dt;
  m.y += vy * dt;
  return dist;
}

function moveToward(m, ux, uy, speed, dt) {
  m.x += ux * speed * dt;
  m.y += uy * speed * dt;
}

export function deathReason(kind) {
  switch (kind) {
    case 'dart':
      return 'A dart dashed straight into the lamp.';
    case 'storm':
      return 'The Storm Moth charged through the light.';
    case 'beetle':
      return 'An armored beetle shouldered into the lamp.';
    case 'splitter':
      return 'A splitter slipped through the dark.';
    case 'mini':
      return 'A mini moth darted in from the dark.';
    case 'wisp':
      return 'A wisp blinked past the beam and reached the lamp.';
    default:
      return 'A moth reached the lamp unseen.';
  }
}
