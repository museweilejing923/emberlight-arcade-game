// Seeded random helpers for EMBERLIGHT.
// One tiny generator (mulberry32) keeps stars, spawns and screenshot
// scenes reproducible from a seed, so a shot query always stages the
// same night sky while free play still feels fresh.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seed) {
  const next = mulberry32(seed);
  return {
    next,
    range(min, max) {
      return min + next() * (max - min);
    },
    int(min, max) {
      return Math.floor(min + next() * (max - min + 1));
    },
    angle() {
      return next() * Math.PI * 2;
    },
    pick(list) {
      return list[Math.floor(next() * list.length)];
    },
  };
}

export function seedFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const raw = Number(params.get('seed'));
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 7;
}

export function shotFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const name = params.get('shot');
  return name ? String(name) : null;
}
