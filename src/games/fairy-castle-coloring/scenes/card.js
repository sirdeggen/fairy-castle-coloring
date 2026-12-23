// The chapter card: the place and hour painted full bleed, the title on a gold ribbon, the person arriving.
import { chapterOf, advance } from '../story.js';
import { LINES } from '../lines.js';
import { placed, footer, speak } from './stage.js';
import { ribbonHtml } from '../art/banner.js';

export function show(ctx, { chapter = 1 } = {}) {
  const n = Math.min(6, chapter); const C = chapterOf(n); const { box, save, portrait } = ctx;
  ctx.at('card', n); ctx.backdrop(`view${n}`); ctx.score.event('chapter');
  const rib = portrait ? 'left:46px;top:300px;width:676px;height:112px' : 'left:250px;top:282px;width:650px;height:112px';
  const sub = portrait ? 'left:150px;top:424px;width:468px' : 'left:360px;top:402px;width:440px';
  box.innerHTML = `<div class="ribbon" style="${rib}">${ribbonHtml(LINES[`t.c${n}`].text, portrait ? 676 : 650)}</div><div class="subtab" style="${sub}"><span>${LINES[`bk.c${n}`].text}</span></div>`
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
