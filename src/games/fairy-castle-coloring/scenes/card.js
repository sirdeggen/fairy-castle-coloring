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
  // the title hangs in the top quarter on two cords, so the place itself stays clear
  const rib = portrait ? 'left:46px;top:132px;width:676px;height:112px' : 'left:250px;top:112px;width:650px;height:112px';
  const sub = portrait ? 'left:150px;top:256px;width:468px' : 'left:360px;top:236px;width:440px';
  const R = ['I', 'II', 'III', 'IV', 'V', 'VI'][n - 1]; const cap = portrait ? [78, 246] : [286, 226];
  box.innerHTML = `<div class="ribbon" style="${rib}">${ribbonHtml(LINES[`t.c${n}`].text, portrait ? 676 : 650)}</div><div class="subtab" style="${sub}"><span>${LINES[`bk.c${n}`].text}</span></div>${initialHtml(R, cap[0], cap[1])}`
    + placed(ctx, 'person', 'audrey', 'idle', portrait ? 0.17 : 0.14, portrait ? 0.96 : 0.855, portrait ? 0.34 : 0.42)
    + placed(ctx, 'person', C.person, 'idle', portrait ? 0.78 : 0.84, portrait ? 0.79 : 0.855, portrait ? 0.27 : 0.36)
    + placed(ctx, 'pip', 'pip', 'idle', portrait ? 0.4 : 0.27, portrait ? 0.79 : 0.855, 0.14)
    + footer(ctx);
  ctx.fx(n);
  ctx.chrome({ home: true, sound: true, voice: true });
  const stop = speak(ctx, [`c${n}.card`, ...C.intro]);
  ctx.score.prepare(C.intro);
  ctx.press('next', () => { const r = advance(save, n); ctx.go(r.scene, r); });
  return { destroy: () => stop(), state: () => ({ chapter: n }), next: () => { const r = box.querySelector('[data-test=next]').getBoundingClientRect(); return { do: 'tap', from: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, why: 'next' }; } };
}
