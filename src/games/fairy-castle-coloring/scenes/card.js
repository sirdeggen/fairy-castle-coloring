// The chapter card: the place and hour painted full bleed, the title on a gold ribbon, the person arriving.
import { chapterOf, advance } from '../story.js';
import { LINES } from '../lines.js';
import { placed, footer, speak } from './stage.js';
import { ribbonHtml } from '../art/banner.js';
import { INK } from '../art/svg.js';

/** A small illuminated capital: the chapter's numeral in gold on a lapis square with a vine in the corner. */
const initialHtml = (txt, x, y) => `<svg class="initial" style="position:absolute;left:${x}px;top:${y}px" width="68" height="68" viewBox="0 0 68 68" aria-hidden="true"><rect x="3" y="3" width="62" height="62" rx="5" fill="url(#t-lapis)" stroke="${INK}" stroke-width="3"/><rect x="8" y="8" width="52" height="52" fill="none" stroke="url(#t-gold)" stroke-width="2.6"/><path d="M8 58C16 50 14 42 22 40M60 10C52 18 54 26 46 28" stroke="#2E8B5B" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="22" cy="40" r="3.2" fill="#D9381E" stroke="${INK}" stroke-width="1.2"/><circle cx="46" cy="28" r="3.2" fill="#D9381E" stroke="${INK}" stroke-width="1.2"/><text x="34" y="45" text-anchor="middle" font-size="${txt.length > 2 ? 22 : 30}" fill="#F8D870" stroke="${INK}" stroke-width="1.6" paint-order="stroke fill" style="font-family:MedievalSharp,serif">${txt}</text></svg>`;
export function show(ctx, { chapter = 1 } = {}) {
  const n = Math.min(6, chapter); const C = chapterOf(n); const { box, save, portrait } = ctx;
  ctx.at('card', n); ctx.backdrop(`view${n}`); ctx.score.event('chapter');
  // the title hangs at the very top, small, so the place itself stays clear; the sub-plaque and numeral sit under it
  const rib = portrait ? 'left:46px;top:128px;width:676px;height:100px' : 'left:150px;top:14px;width:690px;height:100px';
  const sub = portrait ? 'left:222px;top:234px;width:380px' : 'left:352px;top:112px;width:340px';
  const R = ['I', 'II', 'III', 'IV', 'V', 'VI'][n - 1]; const cap = portrait ? [140, 226] : [264, 100];
  // each chapter stages its two people differently: pose, side and depth (the second is smaller when farther back); Pip waits only in the first
  const V = [
    { a: ['gaze', 0.14, 0.855, 0.42], b: ['point', 0.85, 0.855, 0.36], pip: [0.3, 0.855] },
    { a: ['thinking', 0.2, 0.86, 0.4], b: ['waving', 0.8, 0.84, 0.35] },
    { a: ['point', 0.84, 0.86, 0.42], b: ['idle', 0.25, 0.8, 0.3] },
    { a: ['gaze', 0.12, 0.855, 0.42], b: ['idle', 0.8, 0.855, 0.37] },
    { a: ['offer', 0.3, 0.86, 0.4], b: ['working', 0.7, 0.84, 0.34] },
    { a: ['waving', 0.17, 0.855, 0.42], b: ['pointing', 0.86, 0.855, 0.36] },
  ][n - 1];
  const P = (arr, id, shift = 0) => placed(ctx, 'person', id, arr[0], portrait ? Math.min(0.9, Math.max(0.14, arr[1] + shift)) : arr[1], portrait ? arr[2] - 0.06 + (arr[3] < 0.4 ? 0.03 : 0) : arr[2], portrait ? arr[3] * 0.82 : arr[3]);
  box.innerHTML = `<div class="ribbon" style="${rib}">${ribbonHtml(LINES[`t.c${n}`].text, portrait ? 676 : 690)}</div><div class="subtab" style="${sub}"><span>${LINES[`bk.c${n}`].text}</span></div>${initialHtml(R, cap[0], cap[1])}`
    + P(V.a, 'audrey') + P(V.b, C.person)
    + (V.pip ? placed(ctx, 'pip', 'pip', 'idle', portrait ? 0.42 : V.pip[0], portrait ? 0.8 : V.pip[1], 0.14) : '')
    + footer(ctx);
  ctx.fx(n);
  ctx.chrome({ home: true, sound: true, voice: true });
  const stop = speak(ctx, [`c${n}.card`, ...C.intro]);
  ctx.score.prepare(C.intro);
  ctx.press('next', () => { const r = advance(save, n); ctx.go(r.scene, r); });
  return { destroy: () => stop(), state: () => ({ chapter: n }), next: () => { const r = box.querySelector('[data-test=next]').getBoundingClientRect(); return { do: 'tap', from: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, why: 'next' }; } };
}
