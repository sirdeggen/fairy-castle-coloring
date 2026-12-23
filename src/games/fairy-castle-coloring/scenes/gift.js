// The gift: Pip carries the page across the room, the person is glad, the page is bound into the book.
import { chapterOf, advance } from '../story.js';
import { LINES } from '../lines.js';
import { placed, footer, speak, swap, NAME } from './stage.js';
import { pageHtml } from '../bookpage.js';

export function show(ctx, { chapter = 1 } = {}) {
  const n = Math.min(6, chapter); const C = chapterOf(n); const { box, save, portrait } = ctx;
  ctx.at('gift', n); ctx.backdrop(`room${n}`);
  if (!save.delivered.includes(n)) { save.delivered.push(n); ctx.flush(); }
  const pw = portrait ? 280 : 300, ph = pw * 800 / 600; const px = (ctx.BW - pw) / 2, py = portrait ? 300 : 120;
  box.innerHTML = `<div class="lectern" style="left:${px - 30}px;top:${py + ph - 20}px;width:${pw + 60}px;height:110px"></div><div class="bpwrap" style="left:${px}px;top:${py}px;width:${pw}px;height:${ph}px"><div class="bpscale" style="transform:scale(${pw / 600})"><div class="bpage blank"><div class="bp-el bp-frame" style="left:0;top:0;width:600px;height:800px"></div></div></div></div>`
    + placed(ctx, 'person', 'audrey', 'idle', portrait ? 0.14 : 0.1, 0.96, portrait ? 0.36 : 0.5)
    + placed(ctx, 'person', C.person, 'idle', portrait ? 0.84 : 0.88, 0.95, portrait ? 0.34 : 0.4)
    + `<div class="pl pipjump" data-id="pip" style="left:${ctx.BW * (portrait ? 0.34 : 0.26)}px;top:${ctx.BH * 0.9 - 130}px;width:96px;height:134px"></div>` + footer(ctx, { nextHidden: true });
  const pipEl = box.querySelector('.pipjump'); import('../art/figures.js').then((m) => { pipEl.innerHTML = m.pip('carrying'); });
  ctx.chrome({ home: true, sound: true, voice: true, at: 'desk' });
  const wrap = box.querySelector('.bpwrap'); const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tx = ctx.BW * (portrait ? 0.84 : 0.88) - ctx.BW * (portrait ? 0.34 : 0.26) - 70;
  let stop = speak(ctx, [`c${n}.give1`]);
  const hop = () => pipEl.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${tx * 0.25}px,-90px)` }, { transform: `translate(${tx * 0.5}px,-140px)` }, { transform: `translate(${tx * 0.75}px,-90px)` }, { transform: `translate(${tx}px,0)` }], { duration: reduce ? 200 : 2500, easing: 'ease-in-out', fill: 'forwards' });
  ctx.timer(() => { const a = hop(); a.onfinish = () => { swap(box, C.person, 'person', 'receive'); stop(); stop = speak(ctx, [`c${n}.${C.person}`]); ctx.score.event('complete'); ctx.timer(bind, 600); }; }, 900);
  function bind() {
    wrap.querySelector('.bpscale').innerHTML = pageHtml(save, n); const f = wrap.querySelector('[data-test="page-for"]'); if (f) { f.style.clipPath = 'inset(0 100% 0 0)'; f.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: reduce ? 100 : 1500, fill: 'forwards', easing: 'ease-in-out' }); }
    wrap.classList.add('bound'); ctx.score.event('gold'); box.querySelector('[data-test=next]').style.display = ''; swap(box, 'audrey', 'person', 'glad');
  }
  ctx.press('next', () => { const r = advance(save, n); ctx.go(r.scene, r); });
  return { destroy: () => stop(), state: () => ({ chapter: n }), next: () => { const e = box.querySelector('[data-test=next]'); if (e.style.display === 'none') return { do: 'wait', ms: 400 }; const r = e.getBoundingClientRect(); return { do: 'tap', from: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, why: 'next' }; } };
}
