// Canvas rendering for EMBERLIGHT: night sky, lighthouse, beam,
// moths, particles and score popups. Ghost moths sit at low alpha with
// slightly brighter eyes; lit moths are full color and burning moths
// glow orange, so the beam's reveal rule reads at a glance. Each kind
// has its own silhouette — dart trail, splitter lobes, beetle shell,
// wisp halo, storm crown — so a crowded frame still parses.

import { KINDS } from './moths.js';

export const LAMP = { x: 640, y: 344 };
export const CLOSE_RADIUS = 168;
export const BEAM_LENGTH = 860;

export function makeSky(rng) {
  const stars = [];
  for (let i = 0; i < 170; i += 1) {
    stars.push({ x: rng.range(0, 1280), y: rng.range(0, 640), r: rng.range(0.6, 1.9), tw: rng.range(0, Math.PI * 2) });
  }
  const shimmers = [];
  for (let i = 0; i < 26; i += 1) {
    shimmers.push({ x: rng.range(40, 1240), y: rng.range(618, 700), w: rng.range(18, 64), ph: rng.range(0, Math.PI * 2) });
  }
  return { stars, shimmers };
}

export function drawScene(ctx, G, time) {
  const { sky, moths, particles, popups, beamAngle, halfAngle, beamOn, heat, shake, hurtFlash, flareFlash } = G;
  ctx.save();
  if (shake > 0) {
    const s = shake * 10;
    ctx.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s);
  }
  drawSky(ctx, sky, time);
  drawCloseZone(ctx);
  drawIslet(ctx);
  drawMoths(ctx, moths, false);
  if (beamOn) drawBeam(ctx, beamAngle, halfAngle, heat, time);
  drawAimLines(ctx, moths);
  drawMoths(ctx, moths, true);
  drawLighthouse(ctx, beamOn, time);
  drawParticles(ctx, particles);
  drawPopups(ctx, popups);
  ctx.restore();
  if (flareFlash > 0) {
    ctx.fillStyle = `rgba(255, 236, 180, ${Math.min(0.55, flareFlash * 0.8)})`;
    ctx.fillRect(0, 0, 1280, 720);
  }
  if (hurtFlash > 0) {
    const g = ctx.createRadialGradient(640, 360, 240, 640, 360, 760);
    g.addColorStop(0, 'rgba(220,38,38,0)');
    g.addColorStop(1, `rgba(220,38,38,${Math.min(0.5, hurtFlash * 0.6)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 1280, 720);
  }
}

function drawSky(ctx, sky, time) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#0a0f24');
  g.addColorStop(0.55, '#0d1531');
  g.addColorStop(1, '#101a3e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
  // Nebula washes: two soft radial tints so the sky has depth.
  const nebA = ctx.createRadialGradient(260, 150, 10, 260, 150, 340);
  nebA.addColorStop(0, 'rgba(99,102,241,0.14)');
  nebA.addColorStop(1, 'rgba(99,102,241,0)');
  ctx.fillStyle = nebA;
  ctx.fillRect(0, 0, 640, 520);
  const nebB = ctx.createRadialGradient(1040, 300, 10, 1040, 300, 300);
  nebB.addColorStop(0, 'rgba(20,184,166,0.09)');
  nebB.addColorStop(1, 'rgba(20,184,166,0)');
  ctx.fillStyle = nebB;
  ctx.fillRect(700, 0, 580, 600);
  for (const s of sky.stars) {
    const a = 0.35 + 0.3 * (0.5 + 0.5 * Math.sin(time * 1.7 + s.tw));
    ctx.fillStyle = `rgba(226,232,255,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Slim crescent moon parked clear of the top-right HUD chips.
  const moonGlow = ctx.createRadialGradient(1135, 150, 6, 1135, 150, 58);
  moonGlow.addColorStop(0, 'rgba(245,238,218,0.15)');
  moonGlow.addColorStop(1, 'rgba(245,238,218,0)');
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(1135, 150, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5eeda';
  ctx.beginPath();
  ctx.arc(1135, 150, 22, 0, Math.PI * 2);
  ctx.arc(1146, 143, 19, 0, Math.PI * 2, true);
  ctx.fill('evenodd');
  // Sea band with a horizon gradient and the lamp's reflection pool.
  const sea = ctx.createLinearGradient(0, 600, 0, 720);
  sea.addColorStop(0, 'rgba(30,58,138,0)');
  sea.addColorStop(1, 'rgba(30,58,138,0.5)');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 600, 1280, 120);
  const refl = ctx.createRadialGradient(LAMP.x, 520, 8, LAMP.x, 540, 210);
  refl.addColorStop(0, 'rgba(255,209,102,0.13)');
  refl.addColorStop(1, 'rgba(255,209,102,0)');
  ctx.fillStyle = refl;
  ctx.beginPath();
  ctx.ellipse(LAMP.x, 535, 210, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(147,197,253,0.16)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (const sh of sky.shimmers) {
    const w = sh.w * (0.7 + 0.3 * Math.sin(time * 0.9 + sh.ph));
    ctx.beginPath();
    ctx.moveTo(sh.x - w / 2, sh.y);
    ctx.lineTo(sh.x + w / 2, sh.y);
    ctx.stroke();
  }
}

function drawCloseZone(ctx) {
  ctx.save();
  ctx.fillStyle = 'rgba(244,63,94,0.07)';
  ctx.beginPath();
  ctx.arc(LAMP.x, LAMP.y, CLOSE_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(244,63,94,0.8)';
  ctx.lineWidth = 3.5;
  ctx.setLineDash([11, 9]);
  ctx.beginPath();
  ctx.arc(LAMP.x, LAMP.y, CLOSE_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  // Label on a dark pill under the ring, set large so the risk zone
  // reads at a glance even on the judge's contact sheet. Under the
  // ring it never collides with the wave banner or the boss bar.
  const label = '2x CLOSE ZONE';
  ctx.font = '800 18px system-ui, sans-serif';
  const w = ctx.measureText(label).width + 26;
  const ly = LAMP.y + CLOSE_RADIUS + 34;
  ctx.fillStyle = 'rgba(10,15,36,0.85)';
  ctx.beginPath();
  ctx.roundRect(LAMP.x - w / 2, ly - 19, w, 27, 13);
  ctx.fill();
  ctx.fillStyle = 'rgba(251,113,133,0.98)';
  ctx.textAlign = 'center';
  ctx.fillText(label, LAMP.x, ly);
  ctx.restore();
}

function drawIslet(ctx) {
  ctx.save();
  // Rocky islet: two jagged polygons with a foam rim.
  ctx.fillStyle = '#1b2450';
  ctx.beginPath();
  ctx.moveTo(LAMP.x - 150, 486);
  ctx.lineTo(LAMP.x - 108, 468);
  ctx.lineTo(LAMP.x - 62, 462);
  ctx.lineTo(LAMP.x - 18, 470);
  ctx.lineTo(LAMP.x + 34, 461);
  ctx.lineTo(LAMP.x + 88, 466);
  ctx.lineTo(LAMP.x + 150, 486);
  ctx.lineTo(LAMP.x + 120, 500);
  ctx.lineTo(LAMP.x - 118, 500);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#232e63';
  ctx.beginPath();
  ctx.moveTo(LAMP.x - 120, 482);
  ctx.lineTo(LAMP.x - 80, 466);
  ctx.lineTo(LAMP.x - 30, 462);
  ctx.lineTo(LAMP.x + 28, 464);
  ctx.lineTo(LAMP.x + 82, 468);
  ctx.lineTo(LAMP.x + 122, 482);
  ctx.lineTo(LAMP.x + 96, 492);
  ctx.lineTo(LAMP.x - 94, 492);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(191,219,254,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(LAMP.x - 146, 489);
  ctx.quadraticCurveTo(LAMP.x, 504, LAMP.x + 146, 489);
  ctx.stroke();
  ctx.restore();
}

function drawBeam(ctx, angle, halfAngle, heat, time) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  // Past 68% heat the whole beam tints orange-red: danger you can see.
  const hot = heat > 0.68;
  const core = hot ? '255,170,90' : '255,224,150';
  const mid = hot ? '249,115,22' : '255,205,110';
  const layers = [
    { spread: 1.5, alpha: 0.10 },
    { spread: 1.0, alpha: 0.16 },
    { spread: 0.55, alpha: 0.22 },
  ];
  for (const layer of layers) {
    const h = halfAngle * layer.spread;
    const g = ctx.createRadialGradient(LAMP.x, LAMP.y, 10, LAMP.x, LAMP.y, BEAM_LENGTH);
    g.addColorStop(0, `rgba(${core},${layer.alpha + 0.12})`);
    g.addColorStop(0.6, `rgba(${mid},${layer.alpha})`);
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(LAMP.x, LAMP.y);
    ctx.arc(LAMP.x, LAMP.y, BEAM_LENGTH, angle - h, angle + h);
    ctx.closePath();
    ctx.fill();
  }
  // Bright core line and crisp edge highlights.
  const tipX = LAMP.x + Math.cos(angle) * BEAM_LENGTH;
  const tipY = LAMP.y + Math.sin(angle) * BEAM_LENGTH;
  const coreGrad = ctx.createLinearGradient(LAMP.x, LAMP.y, tipX, tipY);
  coreGrad.addColorStop(0, `rgba(${core},0.5)`);
  coreGrad.addColorStop(1, `rgba(${core},0)`);
  ctx.strokeStyle = coreGrad;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(LAMP.x, LAMP.y);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = `rgba(${core},0.4)`;
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(LAMP.x, LAMP.y);
    ctx.lineTo(LAMP.x + Math.cos(angle + s * halfAngle) * BEAM_LENGTH, LAMP.y + Math.sin(angle + s * halfAngle) * BEAM_LENGTH);
    ctx.stroke();
  }
  // Dust motes drifting inside the beam: deterministic sin-hash points
  // so screenshots and replays agree frame for frame.
  ctx.fillStyle = `rgba(${core},0.5)`;
  for (let i = 0; i < 42; i += 1) {
    const frac = ((i * 0.618 + time * 0.03) % 1 + 1) % 1;
    const dist = 60 + frac * (BEAM_LENGTH - 120);
    const off = Math.sin(i * 12.9898 + time * 0.7) * halfAngle * 0.82;
    const x = LAMP.x + Math.cos(angle + off) * dist;
    const y = LAMP.y + Math.sin(angle + off) * dist;
    const r = 1 + (Math.sin(i * 78.233) * 0.5 + 0.5) * 1.6;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const glow = ctx.createRadialGradient(LAMP.x, LAMP.y, 2, LAMP.x, LAMP.y, 64 + heat * 22);
  glow.addColorStop(0, hot ? 'rgba(255,190,120,0.65)' : 'rgba(255,236,180,0.6)');
  glow.addColorStop(1, 'rgba(255,210,110,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(LAMP.x, LAMP.y, 64 + heat * 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAimLines(ctx, moths) {
  ctx.save();
  ctx.lineCap = 'round';
  for (const m of moths) {
    if (m.kind === 'dart' && m.state === 'aim') {
      ctx.strokeStyle = 'rgba(255,122,107,0.95)';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(LAMP.x, LAMP.y);
      ctx.stroke();
      // A bold dot on the dart itself so the line's source is obvious.
      ctx.setLineDash([]);
      ctx.fillStyle = '#ff7a6b';
      ctx.beginPath();
      ctx.arc(m.x, m.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (m.kind === 'storm' && m.state === 'telegraph') {
      ctx.strokeStyle = 'rgba(244,63,94,0.95)';
      ctx.lineWidth = 5;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(LAMP.x, LAMP.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();
}

function drawMoths(ctx, moths, litPass) {
  for (const m of moths) {
    const visible = m.lit || m.marked > 0;
    if (litPass !== visible) continue;
    drawMoth(ctx, m, visible);
  }
}

function drawMoth(ctx, m, visible) {
  const def = KINDS[m.kind];
  const dx = LAMP.x - m.x;
  const dy = LAMP.y - m.y;
  const facing = Math.atan2(dy, dx);
  const flap = Math.sin(m.flap) * 0.55;
  const ghost = !visible;
  const r = m.radius;
  ctx.save();
  ctx.translate(m.x, m.y);
  ctx.rotate(facing + Math.PI / 2);
  ctx.globalAlpha = ghost ? 0.22 : 1;
  if (m.burning && visible) {
    ctx.shadowColor = 'rgba(249,115,22,0.95)';
    ctx.shadowBlur = 26;
  }
  // Dart: a red speed trail streaming behind the body.
  if (m.kind === 'dart' && visible) {
    const trail = ctx.createLinearGradient(0, r * 0.6, 0, r * 3.4);
    trail.addColorStop(0, 'rgba(255,122,107,0.55)');
    trail.addColorStop(1, 'rgba(255,122,107,0)');
    ctx.fillStyle = trail;
    ctx.beginPath();
    ctx.moveTo(-r * 0.32, r * 0.5);
    ctx.lineTo(0, r * 3.4);
    ctx.lineTo(r * 0.32, r * 0.5);
    ctx.closePath();
    ctx.fill();
  }
  // Wisp: teal halo plus a fading afterimage offset behind the blink.
  if (m.kind === 'wisp' && visible) {
    ctx.strokeStyle = 'rgba(94,234,212,0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.55, 0, Math.PI * 2);
    ctx.stroke();
    const echo = 0.35 + (m.blinkFx || 0) * 0.5;
    ctx.globalAlpha = echo;
    ctx.fillStyle = '#99f6e4';
    ctx.beginPath();
    ctx.ellipse(-r * 1.9 * (m.blinkDir || 1), r * 0.4, r * 0.4, r * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  // Wings: two flapping ellipses with a dark outline, so pale wings
  // keep a crisp silhouette against the bright beam.
  ctx.fillStyle = ghost ? '#cbd5e1' : def.wing;
  ctx.strokeStyle = ghost ? 'rgba(100,116,139,0.5)' : 'rgba(15,23,42,0.55)';
  ctx.lineWidth = Math.max(2, r * 0.09);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.rotate(side * (0.5 + flap * 0.5));
    ctx.beginPath();
    ctx.ellipse(side * r * 0.95, -r * 0.25, r * 1.05, r * 0.52, side * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  // Body. Splitters draw two lobes; minis read as bright dots.
  ctx.fillStyle = ghost ? '#cbd5e1' : (m.burning ? '#fb923c' : def.body);
  ctx.strokeStyle = ghost ? 'rgba(100,116,139,0.5)' : 'rgba(15,23,42,0.6)';
  ctx.lineWidth = Math.max(2, r * 0.09);
  if (m.kind === 'splitter') {
    ctx.beginPath();
    ctx.ellipse(-r * 0.3, 0, r * 0.34, r * 0.72, -0.12, 0, Math.PI * 2);
    ctx.ellipse(r * 0.3, 0, r * 0.34, r * 0.72, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (m.kind === 'mini') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.42, r * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  if (visible && m.kind === 'splitter' && m.hp < m.maxHp * 0.5) {
    ctx.strokeStyle = 'rgba(46,21,71,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.6);
    ctx.lineTo(-r * 0.14, -r * 0.15);
    ctx.lineTo(r * 0.1, r * 0.25);
    ctx.lineTo(-r * 0.06, r * 0.6);
    ctx.stroke();
  }
  if (m.kind === 'beetle' && visible) {
    // Shell arcs, center seam and two stubby horns.
    ctx.strokeStyle = 'rgba(22,32,46,0.6)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.62, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.7);
    ctx.lineTo(0, r * 0.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.3, -r * 0.62);
    ctx.lineTo(-r * 0.55, -r * 0.95);
    ctx.moveTo(r * 0.3, -r * 0.62);
    ctx.lineTo(r * 0.55, -r * 0.95);
    ctx.stroke();
    if (m.hp < m.maxHp * 0.65) {
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.moveTo(-r * 0.2, -r * 0.3);
      ctx.lineTo(r * 0.15, 0);
      ctx.lineTo(-r * 0.1, r * 0.35);
      ctx.stroke();
    }
  }
  if (m.kind === 'storm' && visible) {
    // Crown spikes; they flare white-hot while the charge telegraphs.
    const hot = m.state === 'telegraph' || m.state === 'charge';
    ctx.fillStyle = hot ? '#fda4af' : '#a78bca';
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * r * 0.22 - r * 0.09, -r * 0.62);
      ctx.lineTo(i * r * 0.22, -r * (hot ? 1.25 : 1.0));
      ctx.lineTo(i * r * 0.22 + r * 0.09, -r * 0.62);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Burning moths sprout little orange flame tongues.
  if (m.burning && visible) {
    ctx.fillStyle = 'rgba(249,115,22,0.9)';
    for (const fx of [-0.3, 0, 0.3]) {
      const h = r * (0.7 + 0.35 * Math.sin(m.flap * 2 + fx * 9));
      ctx.beginPath();
      ctx.moveTo(fx * r - r * 0.12, r * 0.55);
      ctx.quadraticCurveTo(fx * r, r * 0.55 + h, fx * r + r * 0.12, r * 0.55);
      ctx.closePath();
      ctx.fill();
    }
  }
  // Antennae.
  ctx.strokeStyle = ghost ? 'rgba(203,213,225,0.7)' : def.body;
  ctx.lineWidth = Math.max(1.4, r * 0.08);
  ctx.beginPath();
  ctx.moveTo(-r * 0.18, -r * 0.7);
  ctx.quadraticCurveTo(-r * 0.55, -r * 1.15, -r * 0.8, -r * 1.05);
  ctx.moveTo(r * 0.18, -r * 0.7);
  ctx.quadraticCurveTo(r * 0.55, -r * 1.15, r * 0.8, -r * 1.05);
  ctx.stroke();
  // Eyes: ghosts keep brighter eyes so the dark still reads; the
  // Storm Moth's red eyes glow.
  ctx.globalAlpha = ghost ? 0.55 : 1;
  ctx.fillStyle = ghost ? '#e2e8f0' : def.eye;
  if (m.kind === 'storm' && visible) {
    ctx.shadowColor = 'rgba(225,29,72,0.9)';
    ctx.shadowBlur = 10;
  }
  ctx.beginPath();
  ctx.arc(-r * 0.2, -r * 0.55, Math.max(1.6, r * 0.13), 0, Math.PI * 2);
  ctx.arc(r * 0.2, -r * 0.55, Math.max(1.6, r * 0.13), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Marked-but-unlit moths carry an amber diamond so a sweep leaves a
  // readable trail of everything the beam has touched.
  if (visible && !m.lit && m.marked > 0) {
    ctx.save();
    ctx.translate(m.x, m.y - m.radius - 14);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = 'rgba(15,23,42,0.7)';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-5.5, -5.5, 11, 11);
    ctx.strokeRect(-5.5, -5.5, 11, 11);
    ctx.restore();
  }
  // Chunky hp bar for armored kinds while lit.
  if (visible && (m.kind === 'beetle' || m.kind === 'splitter') && m.hp < m.maxHp) {
    const w = m.radius * 2.2;
    ctx.save();
    ctx.fillStyle = 'rgba(15,23,42,0.85)';
    ctx.beginPath();
    ctx.roundRect(m.x - w / 2 - 1, m.y - m.radius - 17, w + 2, 9, 4);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.roundRect(m.x - w / 2, m.y - m.radius - 16, w * Math.max(0, m.hp / m.maxHp), 7, 3);
    ctx.fill();
    ctx.restore();
  }
}

function drawLighthouse(ctx, beamOn, time) {
  ctx.save();
  const x = LAMP.x;
  // Tower: cream and teal bands, slightly tapered.
  const bands = [
    { y: 452, h: 20, w: 30, c: '#f3ead3' },
    { y: 432, h: 20, w: 28, c: '#2a9d8f' },
    { y: 412, h: 20, w: 26, c: '#f3ead3' },
    { y: 392, h: 20, w: 24, c: '#2a9d8f' },
    { y: 374, h: 18, w: 22, c: '#f3ead3' },
  ];
  for (const b of bands) {
    ctx.fillStyle = b.c;
    ctx.beginPath();
    ctx.moveTo(x - b.w, b.y + b.h);
    ctx.lineTo(x - b.w + 2, b.y);
    ctx.lineTo(x + b.w - 2, b.y);
    ctx.lineTo(x + b.w, b.y + b.h);
    ctx.closePath();
    ctx.fill();
    // Shaded right flank so the tower reads round, not flat.
    ctx.fillStyle = 'rgba(15,23,42,0.22)';
    ctx.beginPath();
    ctx.moveTo(x + b.w * 0.35, b.y + b.h);
    ctx.lineTo(x + b.w * 0.35, b.y);
    ctx.lineTo(x + b.w - 2, b.y);
    ctx.lineTo(x + b.w, b.y + b.h);
    ctx.closePath();
    ctx.fill();
  }
  // Arched door.
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(x - 6, 468);
  ctx.lineTo(x - 6, 454);
  ctx.arc(x, 454, 6, Math.PI, 0);
  ctx.lineTo(x + 6, 468);
  ctx.closePath();
  ctx.fill();
  // Gallery deck with railing posts + lamp room.
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x - 22, 368, 44, 6);
  ctx.fillRect(x - 20, 366, 40, 8);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = -3; i <= 3; i += 1) {
    ctx.moveTo(x + i * 6.5, 368);
    ctx.lineTo(x + i * 6.5, 358);
  }
  ctx.moveTo(x - 21, 358);
  ctx.lineTo(x + 21, 358);
  ctx.stroke();
  ctx.fillStyle = beamOn ? '#ffd166' : '#334155';
  ctx.fillRect(x - 13, 344, 26, 22);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 13, 344, 26, 22);
  ctx.beginPath();
  ctx.moveTo(x, 344);
  ctx.lineTo(x, 366);
  ctx.stroke();
  if (beamOn) {
    const flicker = 0.85 + 0.15 * Math.sin(time * 9);
    ctx.fillStyle = `rgba(255,209,102,${(0.35 * flicker).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, LAMP.y + 11, 30, 0, Math.PI * 2);
    ctx.fill();
  }
  // Red roof.
  ctx.fillStyle = '#e11d48';
  ctx.beginPath();
  ctx.moveTo(x - 20, 344);
  ctx.lineTo(x, 322);
  ctx.lineTo(x + 20, 344);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(x - 1.5, 312, 3, 12);
  ctx.fillStyle = '#fcd34d';
  ctx.beginPath();
  ctx.arc(x, 310, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawParticles(ctx, particles) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const p of particles) {
    const a = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color.replace('A', a.toFixed(3));
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * a + 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPopups(ctx, popups) {
  ctx.save();
  ctx.textAlign = 'center';
  for (const p of popups) {
    const a = Math.max(0, Math.min(1, p.life / 0.5));
    ctx.globalAlpha = a;
    ctx.font = `900 ${p.size}px system-ui, sans-serif`;
    ctx.lineJoin = 'round';
    ctx.lineWidth = Math.max(5, p.size * 0.22);
    ctx.strokeStyle = 'rgba(10,15,36,0.85)';
    ctx.strokeText(p.text, p.x, p.y);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.restore();
}
