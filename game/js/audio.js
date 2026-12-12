// Tiny WebAudio post-room sounds: paper, stamps, thunks. No assets, no
// network; the context starts on the first click like browsers require.
let ctx = null;
let muted = false;

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  const a = ac();
  if (!a) return;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, a.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + dur);
  o.connect(g).connect(a.destination);
  o.start();
  o.stop(a.currentTime + dur);
}

export const sfx = {
  toggleMute() { muted = !muted; return muted; },
  card() { tone(660, 0.09, 'triangle', 0.06, 220); },
  stamp() { tone(180, 0.12, 'square', 0.07, -90); },
  hit() { tone(140, 0.16, 'sawtooth', 0.07, -70); },
  block() { tone(320, 0.1, 'sine', 0.07, -60); },
  hurt() { tone(220, 0.2, 'sawtooth', 0.08, -140); },
  coin() { tone(990, 0.09, 'sine', 0.06); setTimeout(() => tone(1320, 0.12, 'sine', 0.06), 70); },
  win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.08), i * 110)); },
  lose() { [392, 330, 262].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.08), i * 160)); },
};
