// WebAudio synth for EMBERLIGHT — no audio files, everything is
// oscillators and filtered noise, unlocked on the first input so the
// browser never blocks it. M mutes; every call is safe before unlock.

let ctx = null;
let master = null;
let muted = false;
let sizzleGain = null;
let sizzleFilter = null;

function ensure() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  // Looping noise bed for the burn sizzle; gain follows heat.
  const len = ctx.sampleRate;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  sizzleFilter = ctx.createBiquadFilter();
  sizzleFilter.type = 'bandpass';
  sizzleFilter.frequency.value = 2400;
  sizzleFilter.Q.value = 0.7;
  sizzleGain = ctx.createGain();
  sizzleGain.gain.value = 0;
  src.connect(sizzleFilter);
  sizzleFilter.connect(sizzleGain);
  sizzleGain.connect(master);
  src.start();
  return true;
}

function tone(freq, dur, type, vol, slideTo) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const Sfx = {
  unlock() {
    if (ensure() && ctx.state === 'suspended') ctx.resume();
  },
  toggleMute() {
    muted = !muted;
    if (master) master.gain.value = muted ? 0 : 0.5;
    return muted;
  },
  get muted() {
    return muted;
  },
  setSizzle(level, heat) {
    if (!ctx || !sizzleGain) return;
    const target = muted ? 0 : Math.min(0.22, level * 0.22);
    sizzleGain.gain.setTargetAtTime(target, ctx.currentTime, 0.05);
    sizzleFilter.frequency.setTargetAtTime(1800 + heat * 2600, ctx.currentTime, 0.05);
  },
  kill(chain) {
    const step = Math.min(chain, 12);
    tone(520 * Math.pow(1.059, step), 0.16, 'triangle', 0.22);
    tone(1040 * Math.pow(1.059, step), 0.1, 'sine', 0.08);
  },
  hurt() {
    tone(140, 0.32, 'sine', 0.5, 55);
    tone(90, 0.4, 'triangle', 0.3, 45);
  },
  flare() {
    tone(300, 0.55, 'sawtooth', 0.12, 2400);
    tone(1500, 0.4, 'sine', 0.1, 300);
  },
  waveClear() {
    [523, 659, 784, 1047].forEach((f, i) => {
      window.setTimeout(() => tone(f, 0.22, 'triangle', 0.18), i * 85);
    });
  },
  overheat() {
    tone(900, 0.3, 'square', 0.1, 200);
  },
  extraLife() {
    [659, 784, 988, 1319].forEach((f, i) => {
      window.setTimeout(() => tone(f, 0.2, 'sine', 0.16), i * 70);
    });
  },
  dash() {
    tone(200, 0.18, 'sawtooth', 0.08, 700);
  },
};
