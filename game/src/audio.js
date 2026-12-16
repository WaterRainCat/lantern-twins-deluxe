// Lantern Twins Deluxe — tiny WebAudio chimes, no audio files.
let ctx = null;
let muted = false;
function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, at, dur, type = 'sine', gain = 0.15) {
  if (muted) return;
  const ac = audio();
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type; osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
}
export const sfx = {
  found(streak = 1) { const lift = Math.min(streak - 1, 6) * 60; tone(880 + lift, 0, 0.16); tone(1318 + lift, 0.09, 0.24); },
  wrong() { tone(196, 0, 0.2, 'triangle', 0.13); tone(165, 0.1, 0.24, 'triangle', 0.11); },
  hint() { tone(1568, 0, 0.14, 'sine', 0.09); tone(2093, 0.1, 0.2, 'sine', 0.08); },
  win() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * 0.11, 0.32)); },
  achievement() { [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.09, 0.26, 'triangle', 0.12)); },
  click() { tone(660, 0, 0.07, 'triangle', 0.07); },
  toggleMute() { muted = !muted; return muted; },
  get muted() { return muted; },
};
