// Canvas rendering for EMBERLIGHT: night sky, lighthouse, beam,
// moths, particles and score popups. Ghost moths sit at low alpha with
// slightly brighter eyes; lit moths are full color and burning moths
// glow orange, so the beam's reveal rule reads at a glance.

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
  if (beamOn) drawBeam(ctx, beamAngle, halfAngle, heat);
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
  for (const s of sky.stars) {
    const a = 0.35 + 0.3 * (0.5 + 0.5 * Math.sin(time * 1.7 + s.tw));
    ctx.fillStyle = `rgba(226,232,255,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Crescent moon, top-right, with a soft radial glow (no hard disc).
  const moonGlow = ctx.createRadialGradient(1186, 96, 8, 1186, 96, 74);
  moonGlow.addColorStop(0, 'rgba(245,238,218,0.16)');
  moonGlow.addColorStop(1, 'rgba(245,238,218,0)');
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(1186, 96, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5eeda';
  ctx.beginPath();
  ctx.arc(1186, 96, 30, 0, Math.PI * 2);
  ctx.arc(1202, 86, 26, 0, Math.PI * 2, true);
  ctx.fill('evenodd');
  // Sea shimmers along the bottom.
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
  ctx.strokeStyle = 'rgba(244,63,94,0.65)';
  ctx.lineWidth = 2;
  ctx.setLineDash([9, 8]);
  ctx.beginPath();
  ctx.arc(LAMP.x, LAMP.y, CLOSE_RADIUS, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(251,113,133,0.95)';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('2x CLOSE ZONE', LAMP.x, LAMP.y - CLOSE_RADIUS - 12);
  ctx.restore();
}

function drawIslet(ctx) {
  ctx.save();
  ctx.fillStyle = '#1b2450';
  ctx.beginPath();
  ctx.ellipse(LAMP.x, 472, 132, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#232e63';
  ctx.beginPath();
  ctx.ellipse(LAMP.x, 466, 124, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBeam(ctx, angle, halfAngle, heat) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const layers = [
    { spread: 1.5, alpha: 0.10 },
    { spread: 1.0, alpha: 0.16 },
    { spread: 0.55, alpha: 0.22 },
  ];
  for (const layer of layers) {
    const h = halfAngle * layer.spread;
    const g = ctx.createRadialGradient(LAMP.x, LAMP.y, 10, LAMP.x, LAMP.y, BEAM_LENGTH);
    g.addColorStop(0, `rgba(255,224,150,${layer.alpha + 0.12})`);
    g.addColorStop(0.6, `rgba(255,205,110,${layer.alpha})`);
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(LAMP.x, LAMP.y);
    ctx.arc(LAMP.x, LAMP.y, BEAM_LENGTH, angle - h, angle + h);
    ctx.closePath();
    ctx.fill();
  }
  const glow = ctx.createRadialGradient(LAMP.x, LAMP.y, 2, LAMP.x, LAMP.y, 64 + heat * 22);
  glow.addColorStop(0, 'rgba(255,236,180,0.6)');
  glow.addColorStop(1, 'rgba(255,210,110,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(LAMP.x, LAMP.y, 64 + heat * 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawAimLines(ctx, moths) {
  ctx.save();
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 7]);
  for (const m of moths) {
    if (m.kind === 'dart' && m.state === 'aim') {
      ctx.strokeStyle = 'rgba(255,122,107,0.85)';
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(LAMP.x, LAMP.y);
      ctx.stroke();
    }
    if (m.kind === 'storm' && m.state === 'telegraph') {
      ctx.strokeStyle = 'rgba(244,63,94,0.9)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(LAMP.x, LAMP.y);
      ctx.stroke();
      ctx.lineWidth = 2;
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
  ctx.save();
  ctx.translate(m.x, m.y);
  ctx.rotate(facing + Math.PI / 2);
  const ghost = !visible;
  ctx.globalAlpha = ghost ? 0.13 : 1;
  if (m.burning && visible) {
    ctx.shadowColor = 'rgba(249,115,22,0.9)';
    ctx.shadowBlur = 22;
  }
  const r = m.radius;
  // Wings: two flapping ellipses.
  ctx.fillStyle = ghost ? '#cbd5e1' : def.wing;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.rotate(side * (0.5 + flap * 0.5));
    ctx.beginPath();
    ctx.ellipse(side * r * 0.95, -r * 0.25, r * 1.05, r * 0.52, side * 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = ghost ? '#cbd5e1' : (m.burning ? '#fb923c' : def.body);
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.42, r * 0.78, 0, 0, Math.PI * 2);
  ctx.fill();
  if (m.kind === 'beetle' && visible) {
    ctx.strokeStyle = 'rgba(22,32,46,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.7);
    ctx.lineTo(0, r * 0.7);
    ctx.stroke();
    if (m.hp < m.maxHp * 0.65) {
      ctx.strokeStyle = 'rgba(255,255,255,0.8)';
      ctx.beginPath();
      ctx.moveTo(-r * 0.2, -r * 0.3);
      ctx.lineTo(r * 0.15, 0);
      ctx.lineTo(-r * 0.1, r * 0.35);
      ctx.stroke();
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
  // Eyes: ghosts keep slightly brighter eyes so the dark still reads.
  ctx.globalAlpha = ghost ? 0.4 : 1;
  ctx.fillStyle = ghost ? '#e2e8f0' : def.eye;
  ctx.beginPath();
  ctx.arc(-r * 0.2, -r * 0.55, Math.max(1.6, r * 0.13), 0, Math.PI * 2);
  ctx.arc(r * 0.2, -r * 0.55, Math.max(1.6, r * 0.13), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Small hp bar for armored kinds while lit.
  if (visible && (m.kind === 'beetle' || m.kind === 'splitter') && m.hp < m.maxHp) {
    const w = m.radius * 2;
    ctx.save();
    ctx.fillStyle = 'rgba(15,23,42,0.7)';
    ctx.fillRect(m.x - w / 2, m.y - m.radius - 14, w, 5);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(m.x - w / 2, m.y - m.radius - 14, w * Math.max(0, m.hp / m.maxHp), 5);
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
  }
  // Door.
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x - 6, 448, 12, 20);
  // Gallery + lamp room.
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x - 20, 366, 40, 8);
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
    ctx.font = `800 ${p.size}px system-ui, sans-serif`;
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(10,15,36,0.75)';
    ctx.strokeText(p.text, p.x, p.y);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.restore();
}
