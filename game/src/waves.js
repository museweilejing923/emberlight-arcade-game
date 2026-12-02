// Named wave plans for EMBERLIGHT.
// The first fourteen waves are hand-written patterns with a one-line
// tip the banner teaches; later waves mix kinds procedurally and every
// fifth wave brings the Storm Moth back with a bigger escort.

const TAU = Math.PI * 2;

function staggered(kind, count, gap, start = 0.4) {
  const out = [];
  for (let i = 0; i < count; i += 1) {
    out.push({ kind, delay: start + i * gap, angle: null, path: 'drift' });
  }
  return out;
}

function ring(kind, count, delay, phase = 0) {
  const out = [];
  for (let i = 0; i < count; i += 1) {
    out.push({ kind, delay, angle: phase + (i / count) * TAU, path: 'drift' });
  }
  return out;
}

function spiral(kind, count, gap, arms = 1) {
  const out = [];
  for (let i = 0; i < count; i += 1) {
    const arm = i % arms;
    const step = Math.floor(i / arms);
    out.push({
      kind,
      delay: 0.4 + i * gap,
      angle: (arm / arms) * TAU + step * 0.55,
      path: 'spiral',
    });
  }
  return out;
}

export function planWave(wave) {
  switch (wave) {
    case 1:
      return { name: 'TRICKLE', tip: 'Sweep the beam to reveal moths. Hold to burn.', spawns: staggered('moth', 8, 1.1) };
    case 2:
      return { name: 'SPIRAL', tip: 'Spiral moths swirl in. Track the curve, not the dot.', spawns: spiral('moth', 14, 0.55) };
    case 3:
      return { name: 'RING', tip: 'A ring closes in. Burn near the lamp for double points.', spawns: [...ring('moth', 16, 0.5), ...staggered('moth', 5, 1.4, 2.2)] };
    case 4:
      return { name: 'DART LANES', tip: 'Red darts pause, aim, then dash. Burn them while they aim.', spawns: [...staggered('dart', 8, 1.5), ...staggered('moth', 8, 1.2, 1.0)] };
    case 5:
      return { name: 'STORM MOTH', tip: 'The Storm Moth circles, then charges. Keep the beam on it.', spawns: [{ kind: 'storm', delay: 0.6, angle: -0.6, path: 'boss' }, ...staggered('moth', 6, 1.6, 1.2)] };
    case 6:
      return { name: 'TWIN SPIRAL', tip: 'Two spiral arms at once. Graze the beam edge to stretch the chain.', spawns: [...spiral('moth', 18, 0.45, 2), ...staggered('wisp', 3, 1.6, 2.4)] };
    case 7:
      return { name: 'SPLITTERS', tip: 'Splitters burst into minis. Teal wisps blink sideways when lit.', spawns: [...staggered('splitter', 8, 1.3), ...spiral('moth', 8, 0.7), ...staggered('wisp', 4, 1.4, 1.8)] };
    case 8:
      return { name: 'ARMOR RING', tip: 'Beetles take a long burn. Watch the heat bar.', spawns: [...ring('beetle', 6, 0.6, 0.3), ...staggered('moth', 12, 0.9, 1.0)] };
    case 9:
      return { name: 'DART STORM', tip: 'Darts aim from every side. Burn them while they aim — or flare.', spawns: [...staggered('dart', 12, 0.8), ...staggered('wisp', 5, 1.2, 1.2), ...staggered('moth', 8, 1.0, 0.8)] };
    case 10:
      return { name: 'STORM MOTH II', tip: 'The storm returns with a ring. Save a flare for the charge.', spawns: [{ kind: 'storm', delay: 0.6, angle: 0.8, path: 'boss' }, ...staggered('moth', 12, 1.1, 1.0), ...ring('moth', 12, 5.0)] };
    case 11:
      return { name: 'GRAZE RUN', tip: 'Skim the beam edge for GRAZE points and extra chain time.', spawns: [...spiral('moth', 14, 0.5, 2), ...staggered('wisp', 6, 1.1, 1.0), ...staggered('dart', 5, 1.3, 2.0)] };
    case 12:
      return { name: 'CROSSWINDS', tip: 'Spirals cross both ways. Hold the center, sweep wide.', spawns: [...spiral('moth', 12, 0.5, 2), ...staggered('splitter', 6, 1.2, 1.0), ...staggered('wisp', 5, 1.2, 2.2)] };
    case 13:
      return { name: 'MIRROR SWARM', tip: 'Twin rings close together. Risk the close zone for double.', spawns: [...ring('moth', 14, 0.5, 0.2), ...ring('wisp', 8, 3.2, 0.9), ...staggered('beetle', 4, 1.6, 1.4)] };
    case 14:
      return { name: 'EMBERFALL', tip: 'Everything at once. Chain to x5 for EMBER RUSH burn speed.', spawns: [...staggered('dart', 8, 0.9), ...staggered('splitter', 6, 1.2, 0.8), ...staggered('wisp', 6, 1.1, 1.6), ...ring('moth', 10, 4.0)] };
    default:
      break;
  }
  const boss = wave % 5 === 0;
  const tier = Math.floor(wave / 5);
  if (boss) {
    return {
      name: 'STORM MOTH',
      tip: 'The storm returns. Burn steady, vent the heat, finish it.',
      spawns: [
        { kind: 'storm', delay: 0.6, angle: null, path: 'boss' },
        ...staggered('moth', 8 + tier * 2, 1.0, 1.0),
        ...staggered('wisp', 3 + tier, 1.3, 2.0),
        ...ring('moth', 10, 5.0),
      ],
    };
  }
  const mix = ['moth', 'moth', 'dart', 'splitter', 'wisp', 'beetle', 'moth', 'wisp'];
  const spawns = [...ring('moth', 10, 0.6)];
  const extra = 10 + tier * 3 + (wave % 5) * 2;
  for (let i = 0; i < extra; i += 1) {
    spawns.push({ kind: mix[i % mix.length], delay: 0.8 + i * 0.75, angle: null, path: i % 3 === 0 ? 'spiral' : 'drift' });
  }
  return { name: 'NIGHT SWARM', tip: 'The swarm thickens. Chain kills, risk the close zone.', spawns };
}

export function speedScale(wave) {
  return 1 + (wave - 1) * 0.045;
}
