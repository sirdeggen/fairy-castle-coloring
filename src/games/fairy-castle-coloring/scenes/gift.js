// The gift: Pip carries the page across the room, the person is glad, the page is bound into the book.
import { chapterOf, advance } from '../story.js';
import { LINES } from '../lines.js';
import { placed, footer, speak, swap, NAME } from './stage.js';
import { pageHtml } from '../bookpage.js';

export function show(ctx, { chapter = 1 } = {}) {
  const n = Math.min(6, chapter); const C = chapterOf(n); const { box, save, portrait } = ctx;
  ctx.at('gift', n); ctx.backdrop(`room${n}`);
  const pw = portrait ? 280 : 300, ph = pw * 800 / 600; const px = (ctx.BW - pw) / 2, py = portrait ? 300 : 120;
  box.innerHTML = `<div class="lectern" style="left:${px - 30}px;top:${py + ph - 20}px;width:${pw + 60}px;height:110px"></div><svg class="openbook" viewBox="0 0 360 140" style="left:${ctx.BW / 2 - 180}px;top:${py + ph - 112}px;width:360px;height:140px"><path d="M180 30C120 4 50 6 10 22V120C50 106 120 106 180 128C240 106 310 106 350 120V22C310 6 240 4 180 30Z" fill="url(#t-vellum)" stroke="#2B1D14" stroke-width="4" stroke-linejoin="round"/><path d="M180 30V128" stroke="#2B1D14" stroke-width="4"/><path d="M30 40C80 28 130 34 170 48M30 62C80 50 130 56 170 70M190 48C230 34 280 28 330 40M190 70C230 56 280 50 330 62" stroke="#8A5A12" stroke-width="2.4" fill="none" opacity=".5"/><rect x="6" y="20" width="348" height="6" fill="url(#t-gold)" opacity="0"/></svg><div class="bpwrap" style="left:${px}px;top:${py}px;width:${pw}px;height:${ph}px"><div class="bpscale" style="transform:scale(${pw / 600})"><div class="bpage blank"><div class="bp-el bp-frame" style="left:0;top:0;width:600px;height:800px"></div></div></div></div>`
    + placed(ctx, 'person', 'audrey', 'idle', portrait ? 0.14 : 0.1, portrait ? 0.96 : 0.855, portrait ? 0.32 : 0.4)
    + placed(ctx, 'person', C.person, 'idle', portrait ? 0.84 : 0.88, portrait ? 0.79 : 0.855, portrait ? 0.27 : 0.34)
    + `<div class="pl pipjump" data-id="pip" style="left:${ctx.BW * (portrait ? 0.34 : 0.26)}px;top:${ctx.BH * (portrait ? 0.79 : 0.855) - 134}px;width:96px;height:134px"></div>` + footer(ctx, { nextHidden: true });
  const pipEl = box.querySelector('.pipjump'); import('../art/figures.js').then((m) => { pipEl.innerHTML = m.pip('carrying'); });
  ctx.fx(n);
  ctx.chrome({ home: true, sound: true, voice: true, at: 'desk' });
  const wrap = box.querySelector('.bpwrap'); const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tx = ctx.BW * (portrait ? 0.84 : 0.88) - ctx.BW * (portrait ? 0.34 : 0.26) - 70;
  let stop = speak(ctx, [`c${n}.give1`]); let alive = true;
  const hop = () => pipEl.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${tx * 0.25}px,-90px)` }, { transform: `translate(${tx * 0.5}px,-140px)` }, { transform: `translate(${tx * 0.75}px,-90px)` }, { transform: `translate(${tx}px,0)` }], { duration: reduce ? 200 : 2500, easing: 'ease-in-out', fill: 'forwards' });
  ctx.timer(() => { const a = hop(); a.onfinish = () => { if (!alive) return; swap(box, C.person, 'person', 'receive'); stop(); stop = speak(ctx, [`c${n}.${C.person}`]); ctx.score.event('complete'); ctx.timer(bind, 600); }; }, 900);
  function bind() {
    if (!alive) return;
    wrap.querySelector('.bpscale').innerHTML = pageHtml(save, n); const f = wrap.querySelector('[data-test="page-for"]'); if (f) { f.style.clipPath = 'inset(0 100% 0 0)'; f.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: reduce ? 100 : 1500, fill: 'forwards', easing: 'ease-in-out' }); }
    wrap.classList.add('bound'); if (!save.delivered.includes(n)) { save.delivered.push(n); ctx.addSitting(); ctx.flush(); } /* the page is given only when the gift scene has finished: a reload before that plays the gift again */ ctx.score.event('gold'); box.querySelector('[data-test=next]').style.display = ''; swap(box, 'audrey', 'person', 'glad');
  }
  ctx.press('next', () => { const r = advance(save, n); ctx.go(r.scene, r); });
  return { destroy: () => { alive = false; stop(); }, state: () => ({ chapter: n }), next: () => { const e = box.querySelector('[data-test=next]'); if (e.style.display === 'none') return { do: 'wait', ms: 400 }; const r = e.getBoundingClientRect(); return { do: 'tap', from: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, why: 'next' }; } };
}
