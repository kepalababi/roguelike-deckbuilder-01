// Synthesized sound: no audio files, just WebAudio oscillators shaped
// into card swishes, bell tolls and page turns. Created lazily on the
// first user gesture so the browser never blocks it.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, { type = 'sine', gain = 0.12, slide = 0, delay = 0 } = {}) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, { gain = 0.08, delay = 0, low = 400, high = 2400 } = {}) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(low, t0);
  filter.frequency.exponentialRampToValueAtTime(high, t0 + dur);
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  draw() { noise(0.12, { gain: 0.05, low: 900, high: 3200 }); },
  playCard() { noise(0.16, { gain: 0.09, low: 500, high: 2600 }); tone(520, 0.1, { type: 'triangle', gain: 0.05 }); },
  hit() { noise(0.14, { gain: 0.14, low: 200, high: 900 }); tone(140, 0.16, { type: 'square', gain: 0.06, slide: -70 }); },
  block() { tone(880, 0.18, { type: 'triangle', gain: 0.07 }); tone(1320, 0.22, { gain: 0.04, delay: 0.03 }); },
  hurt() { tone(220, 0.25, { type: 'sawtooth', gain: 0.07, slide: -110 }); },
  poison() { tone(340, 0.3, { type: 'sine', gain: 0.06, slide: -180 }); },
  bell() { tone(392, 0.9, { gain: 0.1 }); tone(587, 0.7, { gain: 0.05, delay: 0.02 }); tone(784, 0.5, { gain: 0.03, delay: 0.04 }); },
  coin() { tone(1175, 0.09, { type: 'square', gain: 0.04 }); tone(1568, 0.16, { type: 'square', gain: 0.04, delay: 0.07 }); },
  reward() { [523, 659, 784].forEach((f, i) => tone(f, 0.22, { type: 'triangle', gain: 0.07, delay: i * 0.09 })); },
  death() { tone(196, 0.8, { type: 'triangle', gain: 0.1, slide: -120 }); noise(0.5, { gain: 0.06, low: 300, high: 600 }); },
  victory() { [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.4, { type: 'triangle', gain: 0.08, delay: i * 0.13 })); },
  click() { tone(700, 0.05, { type: 'triangle', gain: 0.04 }); },
};
