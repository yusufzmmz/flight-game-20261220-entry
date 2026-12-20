// Synthesised sound only (no files): engine hum, wind, magnet clank, ring chime, thunder.
let ctx = null, engine = null, engineGain = null, muted = false;
export function toggleMute() { muted = !muted; if (engineGain) engineGain.gain.value = muted ? 0 : 0.05; return muted; }
export function startAudio() {
  if (ctx) { ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    engine = ctx.createOscillator(); engine.type = 'sawtooth'; engine.frequency.value = 62;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 420;
    engineGain = ctx.createGain(); engineGain.gain.value = muted ? 0 : 0.05;
    engine.connect(filter).connect(engineGain).connect(ctx.destination); engine.start();
  } catch { ctx = null; }
}
export function engineNote(throttle, speed) {
  if (!ctx || !engine) return;
  engine.frequency.value = 52 + throttle * 74 + speed * 0.12;
}
function blip(freq, dur, type = 'sine', vol = 0.12) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
}
export const sfx = {
  clank: () => { blip(196, 0.16, 'square', 0.1); blip(587, 0.22, 'triangle', 0.08); },
  ring: () => { blip(880, 0.18); blip(1318, 0.26); },
  drop: () => blip(330, 0.3, 'triangle', 0.1),
  flare: () => blip(1046, 0.35, 'sine', 0.09),
  thud: () => blip(70, 0.4, 'sine', 0.22),
  thunder: () => blip(48, 0.9, 'sawtooth', 0.14),
  fanfare: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.3), i * 110)),
};
