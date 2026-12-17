// Tiny WebAudio sound kit. No files to load; everything is synthesised.
// Muted state is remembered per device.

let ctx: AudioContext | null = null;
let muted = (() => { try { return localStorage.getItem('fh.muted') === '1'; } catch { return false; } })();

export const isMuted = () => muted;
export function setMuted(m: boolean) {
  muted = m;
  try { localStorage.setItem('fh.muted', m ? '1' : '0'); } catch { /* private mode */ }
}

function ac(): AudioContext | null {
  if (muted) return null;
  try {
    ctx ??= new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch { return null; }
}

function tone(freq: number, dur: number, type: OscillatorType = 'sine', gain = 0.08, delay = 0) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const o = a.createOscillator(); const g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}

function noise(dur: number, gain = 0.05, hp = 1200, delay = 0) {
  const a = ac(); if (!a) return;
  const t = a.currentTime + delay;
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate);
  const ch = buf.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / ch.length);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination); src.start(t);
}

export const sfx = {
  tap: () => tone(880, 0.06, 'triangle', 0.04),
  step: () => tone(520, 0.05, 'sine', 0.03),
  roll: () => { for (let i = 0; i < 6; i++) noise(0.04, 0.05, 2500, i * 0.05); },
  chime: () => { tone(784, 0.5, 'sine', 0.06); tone(1175, 0.7, 'sine', 0.04, 0.08); },
  cash: () => { tone(1318, 0.12, 'square', 0.03); tone(1760, 0.25, 'square', 0.03, 0.07); },
  flash: () => { noise(0.08, 0.08, 4000); tone(2400, 0.05, 'sine', 0.02); },
  stitch: () => { for (let i = 0; i < 8; i++) tone(300 + (i % 2) * 60, 0.03, 'square', 0.02, i * 0.07); },
  miss: () => tone(196, 0.25, 'triangle', 0.05),
  applause: () => { for (let i = 0; i < 26; i++) noise(0.05, 0.03 + Math.random() * 0.03, 1500, Math.random() * 1.4); },
  fanfare: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'triangle', 0.05, i * 0.12)),
};
