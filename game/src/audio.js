// Soft WebAudio sounds, synthesized — no audio files, nothing to load.
// Every sound is quiet and short; the room should feel hushed, not noisy.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, { type = "sine", gain = 0.05, attack = 0.008, decay = 0.22, delay = 0 } = {}) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + attack + decay);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + attack + decay + 0.05);
}

function noiseBurst({ gain = 0.03, decay = 0.08, delay = 0, freq = 1800 } = {}) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * decay));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { noiseBurst({ gain: 0.025, decay: 0.05, freq: 2400 }); },
  pickup() { tone(660, { gain: 0.04, decay: 0.16 }); tone(990, { gain: 0.03, decay: 0.2, delay: 0.07 }); },
  dial(symbol) {
    const notes = { moon: 392, star: 523.25, comet: 659.25, sun: 783.99 };
    tone(notes[symbol] || 440, { type: "triangle", gain: 0.055, decay: 0.34 });
    noiseBurst({ gain: 0.015, decay: 0.04, freq: 3200 });
  },
  wrong() { tone(164.81, { type: "triangle", gain: 0.045, decay: 0.28 }); },
  unlock() {
    noiseBurst({ gain: 0.05, decay: 0.07, freq: 900 });
    tone(523.25, { gain: 0.045, decay: 0.3, delay: 0.06 });
    tone(783.99, { gain: 0.045, decay: 0.42, delay: 0.16 });
  },
  chime() {
    // The great clock remembering 9:35 — three soft bells.
    [659.25, 523.25, 783.99].forEach((f, i) =>
      tone(f, { type: "sine", gain: 0.06, attack: 0.004, decay: 1.1, delay: i * 0.34 }));
  },
  keypad(digit) { tone(880 + Number(digit) * 40, { type: "square", gain: 0.012, decay: 0.09 }); },
  door() {
    noiseBurst({ gain: 0.04, decay: 0.5, freq: 420 });
    tone(261.63, { gain: 0.04, decay: 0.9, delay: 0.15 });
    tone(392, { gain: 0.04, decay: 1.1, delay: 0.35 });
    tone(523.25, { gain: 0.05, decay: 1.5, delay: 0.55 });
  },
};
