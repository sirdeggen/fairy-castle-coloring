// Quiet wooden notes for the coloring table. One phrase at a time, through
// the shared mixer. Speech is Audrey, and speak() is never awaited.

import { createVoice, withMix } from '../../sound.js';

const SCALE = [392, 440, 493.88, 523.25, 587.33];

const LINES = [
  'The paints are on the table.',
  'A big brush, or a little one.',
  'Stickers sit where you leave them.',
  'That one can go in the book.',
];

function noiseBuffer(ctx) {
  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.12));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let seed = 0x1234567;
  for (let i = 0; i < length; i += 1) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    data[i] = (seed / 4294967295) * 2 - 1;
  }
  return buffer;
}

function voiceNote(ctx, dest, time, freq, gain, dur) {
  const osc = ctx.createOscillator();
  const partial = ctx.createOscillator();
  const partialGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, time);
  partial.type = 'sine';
  partial.frequency.setValueAtTime(freq * 2, time);
  partialGain.gain.setValueAtTime(0.22, time);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1600, time);
  filter.frequency.exponentialRampToValueAtTime(640, time + dur);
  const peak = Math.max(0.0002, gain);
  amp.gain.setValueAtTime(0.0001, time);
  amp.gain.exponentialRampToValueAtTime(peak, time + 0.018);
  amp.gain.exponentialRampToValueAtTime(0.0001, time + dur);
  osc.connect(filter);
  partial.connect(partialGain);
  partialGain.connect(filter);
  filter.connect(amp);
  amp.connect(dest);
  osc.start(time);
  partial.start(time);
  const stop = time + dur + 0.03;
  osc.stop(stop);
  partial.stop(stop);
}

const noises = new WeakMap();

function scratch(ctx, dest, time) {
  let buffer = noises.get(ctx);
  if (!buffer) {
    buffer = noiseBuffer(ctx);
    noises.set(ctx, buffer);
  }
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  source.buffer = buffer;
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(780, time);
  filter.Q.setValueAtTime(0.6, time);
  amp.gain.setValueAtTime(0.0001, time);
  amp.gain.exponentialRampToValueAtTime(0.02, time + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, time + 0.09);
  source.connect(filter);
  filter.connect(amp);
  amp.connect(dest);
  source.start(time);
  source.stop(time + 0.1);
}

export function createScore(audio) {
  const voice = createVoice({ audio, game: 'fairy-castle-coloring' });
  voice.prepare(LINES, { who: 'audrey' });
  let last = 0;
  let step = 0;

  function allow(gap) {
    const at = globalThis.performance?.now?.() ?? Date.now();
    if (at - last < gap) return false;
    last = at;
    return true;
  }

  function phrase(notes, { gap = 90, paper = false } = {}) {
    if (!allow(gap)) return;
    withMix(audio, (ctx, dest, time) => {
      for (const note of notes) {
        voiceNote(ctx, dest, time + (note.delay || 0), note.freq, note.gain, note.dur);
      }
      if (paper) scratch(ctx, dest, time);
    });
  }

  function next(offset = 0) {
    const freq = SCALE[(step + offset) % SCALE.length];
    step = (step + 1) % SCALE.length;
    return freq;
  }

  return {
    tap() {
      phrase([{ freq: next(), gain: 0.03, dur: 0.12 }], { gap: 80, paper: true });
    },
    paint(kind) {
      const offset = kind === 'golden' ? 3 : kind === 'chime' ? 2 : 0;
      const freq = next(offset);
      const notes = [{ freq, gain: kind === 'golden' ? 0.036 : 0.03, dur: 0.18 }];
      if (kind === 'golden') notes.push({ freq: SCALE[(step + 1) % SCALE.length], gain: 0.02, dur: 0.26, delay: 0.07 });
      phrase(notes, { gap: 70, paper: true });
    },
    soft() {
      phrase([{ freq: next(1), gain: 0.028, dur: 0.16 }], { gap: 90 });
    },
    place() {
      phrase([{ freq: SCALE[1], gain: 0.03, dur: 0.1 }], { gap: 60 });
    },
    land() {
      phrase([
        { freq: 196, gain: 0.04, dur: 0.1 },
        { freq: 294, gain: 0.02, dur: 0.16, delay: 0.045 },
      ], { gap: 120 });
    },
    undo() {
      phrase([{ freq: 349.23, gain: 0.028, dur: 0.12 }], { gap: 70 });
    },
    hint() {
      phrase([0, 2, 4].map((index, i) => ({
        freq: SCALE[index],
        gain: 0.028,
        dur: 0.2,
        delay: i * 0.09,
      })), { gap: 420 });
    },
    locked() {
      phrase([
        { freq: 311.13, gain: 0.022, dur: 0.09 },
        { freq: 277.18, gain: 0.018, dur: 0.12, delay: 0.08 },
      ], { gap: 180 });
    },
    say(text) {
      if (!text) return;
      voice.speak(text, { who: 'audrey' });
    },
    destroy() {
      voice.destroy();
    },
  };
}
