// sound-synth.js — tiny WebAudio cues, all synthesized, no audio files:
// the cast whoosh, the bobber plip, the bite alarm, reel clicks whose
// pitch follows line tension, and the landed splash.

let audio = null;

function ctxAudio() {
  if (!audio) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audio = new AC();
  }
  if (audio.state === 'suspended') audio.resume();
  return audio;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
  const ac = ctxAudio();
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

function noiseBurst(dur, filterFreq, gain = 0.1) {
  const ac = ctxAudio();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start();
}

export const sfx = {
  cast: () => noiseBurst(0.35, 900, 0.08),
  plip: () => tone(620, 0.16, 'sine', 0.1, 240),
  nibble: () => tone(880, 0.07, 'sine', 0.05),
  bite: () => { tone(1320, 0.12, 'square', 0.07); setTimeout(() => tone(1320, 0.16, 'square', 0.07), 130); },
  hook: () => tone(300, 0.2, 'triangle', 0.14, 720),
  reelClick: (tension) => tone(500 + tension * 900, 0.04, 'square', 0.035),
  snap: () => { noiseBurst(0.12, 2600, 0.14); tone(1400, 0.25, 'sawtooth', 0.05, 300); },
  splash: () => noiseBurst(0.5, 600, 0.16),
  coin: () => { tone(990, 0.09, 'square', 0.06); setTimeout(() => tone(1480, 0.16, 'square', 0.06), 80); },
  buy: () => { tone(660, 0.1, 'triangle', 0.1); setTimeout(() => tone(990, 0.18, 'triangle', 0.1), 90); },
};
