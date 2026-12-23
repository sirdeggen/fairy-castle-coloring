// The gift of the book: dawn on the village green, everyone arrives, the last page says "given away".
import { LINES } from '../lines.js';
import { placed, footer, speak, swap } from './stage.js';
import { plaqueHtml } from '../art/ui.js';
import { scrollHtml } from '../deskui.js';
import { pageHtml, coverHtml } from '../bookpage.js';

const FOLK = ['hugh', 'bella', 'daddy', 'mia', 'olivia', 'luke', 'tristan'];
export function show(ctx, { given = false } = {}) {
  const { box, save, portrait } = ctx; const W = ctx.BW, H = ctx.BH;
  ctx.at('epilogue', 7); ctx.backdrop('green'); ctx.score.event('chapter');
  const bw = portrait ? 200 : 210, bh = bw * 800 / 600; const bx = W / 2 - bw / 2, by = portrait ? H * 0.5 : H * 0.34;
  const y = H * 0.875; const pw = portrait ? 224 : 264; const gap = 12; const x0 = (W - pw * 3 - gap * 2) / 2;
  const pl = (word, icon, test, i) => plaqueHtml({ word, icon, test, cls: portrait ? 'narrow' : '' }).replace('class="plaque', `style="left:${x0 + i * (pw + gap)}px;top:${y}px;width:${pw}px;height:84px;min-width:0" class="plaque`);
  box.innerHTML = `<div class="lectern" style="left:${bx - 24}px;top:${by + bh - 22}px;width:${bw + 48}px;height:100px"></div><div class="bpwrap lit" style="left:${bx}px;top:${by}px;width:${bw}px;height:${bh}px"><div class="bpscale" style="transform:scale(${bw / 600})">${coverHtml(save)}</div></div>`
    + placed(ctx, 'person', 'audrey', 'idle', portrait ? 0.16 : 0.3, portrait ? 0.78 : 0.75, portrait ? 0.26 : 0.34) + placed(ctx, 'person', 'mommy', 'idle', portrait ? 0.78 : 0.72, portrait ? 0.78 : 0.75, portrait ? 0.26 : 0.34)
    + placed(ctx, 'person', 'tristan', 'idle', portrait ? 0.52 : 0.1, portrait ? 0.78 : 0.75, portrait ? 0.22 : 0.3) + placed(ctx, 'pip', 'pip', 'idle', portrait ? 0.36 : 0.5, portrait ? 0.76 : 0.75, 0.11)
    + `<div class="folk">${FOLK.slice(0, 6).map((id, i) => placed(ctx, 'person', id, 'idle', portrait ? 0.1 + i * 0.15 : 0.2 + i * 0.1, portrait ? 0.68 + (i % 2) * 0.03 : 0.68 + (i % 2) * 0.04, portrait ? 0.15 : 0.2, { cls: 'folkone', test: `folk:${id}` })).join('')}</div>`
    + scrollHtml({ rect: Object.assign([portrait ? 40 : 120, 0, portrait ? 688 : 780, 72], { bottom: H - y + 14 }) }) + pl('One last look', 'look', 'ep:look', 0) + pl('Give the book', 'gift', 'ep:give', 1) + pl('Free play', 'brush', 'free-play', 2);
  box.querySelectorAll('.folkone').forEach((e) => { e.style.opacity = '0'; });
  ctx.fx(7);
  ctx.chrome({ home: true, sound: true, voice: true });
  let stop = speak(ctx, given ? ['ep.5'] : ['ep.1', 'ep.2', 'ep.3']); ctx.score.prepare(['ep.1', 'ep.2', 'ep.3']);
  ctx.press('ep:look', () => ctx.go('book', { from: 'epilogue', page: 'cover' }));
  ctx.press('free-play', () => ctx.go('free', { back: { scene: 'epilogue' } }));
  ctx.press('ep:give', () => {
    save.seen.events.gave = 1; ctx.flush(); stop();
    box.querySelectorAll('[data-test="ep:give"],[data-test="ep:look"],[data-test="free-play"]').forEach((e) => { e.style.display = 'none'; });
    const folk = [...box.querySelectorAll('.folkone')]; folk.forEach((e, i) => { e.style.transition = 'opacity .8s, transform 1.4s'; e.style.transform = 'translateX(120px)'; ctx.timer(() => { e.style.opacity = '1'; e.style.transform = 'translateX(0)'; }, 400 + i * 450); });
    ctx.score.event('chapter');
    const lines = ['ep.4', 'ep.hugh', 'ep.bella', 'ep.daddy', 'ep.mia', 'ep.olivia', 'ep.luke', 'ep.tristan', 'ep.5', 'ep.6'];
    stop = ctx.read(lines, box.querySelector('.scroll .line'), { onLine: (id) => { const who = id.replace('ep.', ''); if (FOLK.includes(who)) { const el = box.querySelector(`.pl[data-id="${who}"]`); if (el) swap(box, who, 'person', 'glad'); } } });
    const total = lines.length * 3200; ctx.timer(() => { ctx.go('book', { from: 'epilogue', page: 'colophon' }); }, Math.max(14000, total));
  });
  return { destroy: () => stop(), state: () => ({ given }), next: () => { const r = box.querySelector('[data-test="ep:give"]')?.getBoundingClientRect(); if (!r || !r.width) return null; return { do: 'tap', from: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, why: 'give' }; } };
}
