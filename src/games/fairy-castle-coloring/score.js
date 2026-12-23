// Sound and voice (DESIGN.md section 7). Sound events go through withMix; lines go through createVoice.
// The Sound seal and the Voice seal are flags here: while sound is off no event touches the mixer.
import { withMix, createVoice } from '../../sound.js';
import { LINES } from './lines.js';

const D_DORIAN = [293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];
const GAME = 'fairy-castle-coloring';

export function createScore(audio, settings) {
  const voice = createVoice({ audio, game: GAME });
  let seal = 0; let settle = 0; let last = '';
  const mix = (fn) => { if (settings.sound) withMix(audio, fn); };
  const tone = (ctx, dest, t, { f = 440, f2 = null, type = 'sine', dur = 0.3, gain = 0.03, attack = 0.005, delay = 0 }) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t + delay); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + delay + dur);
    g.gain.setValueAtTime(0.0001, t + delay); g.gain.exponentialRampToValueAtTime(gain, t + delay + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + delay + dur);
    o.connect(g); g.connect(dest); o.start(t + delay); o.stop(t + delay + dur + 0.05);
  };
  const noise = (ctx, dest, t, { dur = 0.15, lo = 800, hi = 0, gain = 0.02, type = 'lowpass', sweep = null, delay = 0 }) => {
    const n = Math.max(1, Math.floor(ctx.sampleRate * dur)); const buf = ctx.createBuffer(1, n, ctx.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(lo, t + delay); if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + delay + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t + delay); g.gain.exponentialRampToValueAtTime(gain, t + delay + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + delay + dur);
    src.connect(f); f.connect(g); g.connect(dest); src.start(t + delay);
  };
  const pluck = (ctx, dest, t, i, delay = 0, gain = 0.03) => tone(ctx, dest, t, { f: D_DORIAN[((i % 7) + 7) % 7], type: 'triangle', dur: 0.5, gain, delay });
  const EVENTS = {
    seal: (c, d, t) => { tone(c, d, t, { f: D_DORIAN[(seal++ % 5)], type: 'sine', dur: 0.12, gain: 0.025 }); noise(c, d, t, { dur: 0.04, lo: 900, gain: 0.015 }); },
    pot: (c, d, t) => { tone(c, d, t, { f: 180, type: 'sine', dur: 0.06, gain: 0.03 }); noise(c, d, t, { dur: 0.04, lo: 1600, gain: 0.02 }); tone(c, d, t, { f: 2400, dur: 0.06, gain: 0.012, delay: 0.01 }); },
    drop: (c, d, t) => { tone(c, d, t, { f: 900, f2: 400, dur: 0.08, gain: 0.03 }); tone(c, d, t, { f: 520, dur: 0.2, gain: 0.006, delay: 0.1 }); },
    wipe: (c, d, t) => noise(c, d, t, { dur: 0.15, lo: 800, gain: 0.02 }),
    bloom: (c, d, t, i = 0) => { noise(c, d, t, { dur: 0.45, lo: 1200, hi: 2400, type: 'bandpass', gain: 0.02 }); pluck(c, d, t, i, 0.05, 0.03); },
    settle: (c, d, t) => { const i = settle++ % 7; pluck(c, d, t, i, 0, 0.028); pluck(c, d, t, i + 2, 0.08, 0.028); },
    melt: (c, d, t, up = true) => tone(c, d, t, up ? { f: 392, f2: 440, dur: 0.5, gain: 0.015 } : { f: 440, f2: 392, dur: 0.5, gain: 0.015 }),
    open: (c, d, t) => { tone(c, d, t, { f: 146.83, dur: 0.8, gain: 0.012, attack: 0.3 }); tone(c, d, t, { f: 220, dur: 0.8, gain: 0.012, attack: 0.3 }); },
    fold: (c, d, t) => noise(c, d, t, { dur: 0.3, lo: 900, sweep: 2200, type: 'bandpass', gain: 0.025 }),
    page: (c, d, t) => { noise(c, d, t, { dur: 0.3, lo: 900, sweep: 2200, type: 'bandpass', gain: 0.025 }); tone(c, d, t, { f: 110, dur: 0.12, gain: 0.02, delay: 0.28 }); },
    complete: (c, d, t) => { [0, 2, 4].forEach((k, j) => tone(c, d, t, { f: [293.66, 349.23, 440][j], type: 'triangle', dur: 0.7, gain: 0.03, delay: j * 0.12 })); tone(c, d, t, { f: 1175, dur: 1.4, gain: 0.02, delay: 0.3 }); },
    gold: (c, d, t) => { [784, 1175, 1568].forEach((f) => tone(c, d, t, { f, dur: 1.6, gain: 0.02 })); noise(c, d, t, { dur: 0.5, lo: 5000, type: 'highpass', gain: 0.012, delay: 0.2 }); },
    hint: (c, d, t) => [293.66, 349.23, 440].forEach((f, j) => tone(c, d, t, { f, type: 'triangle', dur: 0.3, gain: 0.028, delay: j * 0.09 })),
    chapter: (c, d, t) => { tone(c, d, t, { f: 146.83, dur: 3, gain: 0.015, attack: 1 }); tone(c, d, t, { f: 220, dur: 3, gain: 0.015, attack: 1 }); [0, 2, 4].forEach((k, j) => pluck(c, d, t, k, 0.4 + j * 0.16, 0.025)); },
    fff: (c, d, t) => noise(c, d, t, { dur: 0.4, lo: 500, gain: 0.02 }),
  };
  const ambient = { stop() {} };
  return {
    voice,
    event(name, arg) { const fn = EVENTS[name]; if (fn) mix((c, d, t) => fn(c, d, t, arg)); },
    /** Speak a line of the story table. The text is always shown by the caller. */
    say(id, { force = false } = {}) {
      const l = LINES[id]; const none = Promise.resolve();
      if (!l || l.who === '-' || !settings.voice) return { line: l, done: none };
      if (!force && last === id) return { line: l, done: none }; last = id;
      let done = none; try { done = Promise.resolve(voice.speak(l.text, { who: l.who })).catch(() => {}); } catch { /* a voice must not break a tap */ }
      return { line: l, done };
    },
    prepare(ids) { try { for (const id of ids) { const l = LINES[id]; if (l && l.who !== '-') voice.prepare([l.text], { who: l.who }); } } catch { /* optional */ } },
    cancel() { last = ''; try { voice.cancel(); } catch { /* ignore */ } },
    setAmbient() {},
    destroy() { try { voice.cancel(); } catch { /* ignore */ } },
  };
}
