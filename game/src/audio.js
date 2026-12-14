// TideLedger sound: tiny WebAudio synth, no files. Splash, bite, reel, catch, snap.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

function noise(dur, gain, filterFreq) {
  if (muted) return;
  const ac = audio();
  if (!ac) return;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = filterFreq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  cast() { noise(0.35, 0.12, 1800); },
  plop() { tone(420, 0.18, 'sine', 0.18, 140); noise(0.15, 0.08, 900); },
  nibble() { tone(880, 0.07, 'sine', 0.06); },
  bite() { tone(1240, 0.16, 'square', 0.08); tone(1560, 0.22, 'square', 0.06); },
  hook() { tone(660, 0.12, 'triangle', 0.16, 990); },
  reel() { tone(2100, 0.03, 'square', 0.025); },
  splash() { noise(0.4, 0.16, 1200); },
  caught() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.28, 'triangle', 0.14), i * 95)); },
  snap() { noise(0.12, 0.22, 4000); tone(180, 0.3, 'sawtooth', 0.1, 60); },
  coin() { tone(1568, 0.1, 'square', 0.07); setTimeout(() => tone(2093, 0.18, 'square', 0.07), 70); },
  quest() { [784, 988, 1175].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.12), i * 85)); },
};
