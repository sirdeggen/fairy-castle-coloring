// The resting scene: the finished page on its lectern, the person, and three equal plaques. Nothing starts by itself.
import { chapterOf, afterRest } from '../story.js';
import { placed, footer, speak, swap } from './stage.js';
import { plaqueHtml, sealHtml } from '../art/ui.js';
import { pageHtml } from '../bookpage.js';
import { scrollHtml } from '../deskui.js';
import { gilda } from '../art/figures.js';

let pauseShown = false;
export function show(ctx, { chapter = 1 } = {}) {
  const n = Math.min(6, chapter); const C = chapterOf(n); const { box, save, portrait } = ctx; const W = ctx.BW, H = ctx.BH;
  ctx.at('rest', n); ctx.backdrop(`room${n}`);
  const ph = portrait ? 0.46 * H : 0.62 * H; const pw = ph * 600 / 800; const px = portrait ? W * 0.5 - pw / 2 : W * 0.46 - pw / 2; const py = portrait ? 0.06 * H : 0.07 * H;
  const pauseNow = !pauseShown && ctx.sitting() >= 3 && n === 3; if (pauseNow) pauseShown = true;
  const plaqueW = portrait ? 224 : 264; const gap = 12; const total = plaqueW * 3 + gap * 2; const x0 = (W - total) / 2; const y = H * 0.875;
  const pl = (word, icon, test) => plaqueHtml({ word, icon, test, cls: portrait ? 'narrow' : '' }).replace('class="plaque', `style="left:${x0 + [...['rest:stay', 'rest:next', 'rest:free']].indexOf(test) * (plaqueW + gap)}px;top:${y}px;width:${plaqueW}px;height:84px;min-width:0" class="plaque`);
  box.innerHTML = `<div class="lectern" style="left:${px - 30}px;top:${py + ph - 24}px;width:${pw + 60}px;height:120px"></div><div class="bpwrap lit" data-test="page" style="left:${px}px;top:${py}px;width:${pw}px;height:${ph}px"><div class="bpscale" style="transform:scale(${pw / 600})">${pageHtml(save, n)}</div></div>`
    + placed(ctx, 'person', 'audrey', 'glad', portrait ? 0.14 : 0.1, portrait ? 0.82 : 0.84, portrait ? 0.3 : 0.44)
    + placed(ctx, 'person', C.person, 'glad', portrait ? 0.86 : 0.86, portrait ? 0.82 : 0.84, 0.36)
    + placed(ctx, 'pip', 'pip', 'idle', portrait ? 0.3 : 0.26, portrait ? 0.82 : 0.84, 0.14)
    + `<div class="pl gl-rest" data-id="gilda" style="left:${px + pw / 2 - 60}px;top:${py + ph - 70}px;width:120px;height:85px">${gilda(pauseNow ? 'sleepy' : 'glad')}</div>`
    + pl('Stay and look', 'look', 'rest:stay') + pl('Next chapter', 'next', 'rest:next') + pl('Free play', 'brush', 'rest:free')
    + scrollHtml({ rect: Object.assign([portrait ? 40 : 120, 0, portrait ? 688 : 780, 72], { bottom: H - y + 14 }) });
  ctx.fx(n);
  ctx.chrome({ home: true, sound: true, voice: true });
  box.insertAdjacentHTML('beforeend', sealHtml({ icon: 'book', word: 'Book', test: 'book' }).replace('style="', `style="left:${W - 24 - 76 - 160}px;top:12px;`));
  const stop = speak(ctx, pauseNow ? [`c${n}.rest`, 'pz.1'] : [`c${n}.rest`]);
  const wrap = box.querySelector('.bpwrap'); let zoom = false;
  ctx.press('rest:stay', () => { zoom = !zoom; wrap.style.transform = zoom ? 'scale(1.2)' : ''; wrap.style.transformOrigin = '50% 40%'; });
  ctx.press('rest:next', () => { const r = afterRest(n); ctx.addSitting?.(); ctx.go(r.scene, r); });
  ctx.press('rest:free', () => ctx.go('free', { back: { scene: 'rest', chapter: n } }));
  ctx.press('book', () => ctx.go('book', { from: 'rest', chapter: n }));
  return { destroy: () => stop(), state: () => ({ chapter: n }), next: () => { const r = box.querySelector('[data-test="rest:next"]').getBoundingClientRect(); return { do: 'tap', from: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, why: 'next chapter' }; } };
}
