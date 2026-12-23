// The gift of the book: dawn on the village green, everyone arrives, the last page says "given away".
import { LINES } from '../lines.js';
import { placed, footer, speak, swap } from './stage.js';
import { plaqueHtml } from '../art/ui.js';
import { scrollHtml } from '../deskui.js';
import { pageHtml, coverHtml } from '../bookpage.js';
import { figure } from '../art/figures.js';

const FOLK = ['hugh', 'bella', 'daddy', 'mia', 'olivia', 'luke', 'tristan'];
export function show(ctx, { given = false } = {}) {
  const { box, save, portrait } = ctx; const W = ctx.BW, H = ctx.BH;
  ctx.at('epilogue', 7); ctx.backdrop('green'); ctx.score.event('chapter');
  const bw = portrait ? 200 : 190, bh = bw * 800 / 600; const bx = W / 2 - bw / 2, by = portrait ? H * 0.3 : H * 0.26;
  const y = H * 0.875; const pw = portrait ? 224 : 264; const gap = 12; const x0 = (W - pw * 3 - gap * 2) / 2;
  const pl = (word, icon, test, i) => plaqueHtml({ word, icon, test, cls: portrait ? 'narrow' : '' }).replace('class="plaque', `style="left:${x0 + i * (pw + gap)}px;top:${y}px;width:${pw}px;height:84px;min-width:0" class="plaque`);
  // a shallow arc with room for everyone: Audrey in front on the left of the book, her mother on the right, the villagers behind in two groups
  // either side of the book, none of them in front of another or of the book (checked by test/layout.test.js)
  const SLOTS = portrait
    ? { audrey: [0.2, 0.735, 0.25], mommy: [0.84, 0.735, 0.22], tristan: [0.66, 0.735, 0.17], pip: [0.34, 0.735, 0.09], hugh: [0.08, 0.5, 0.12], bella: [0.2, 0.5, 0.12], mia: [0.32, 0.5, 0.12], daddy: [0.68, 0.5, 0.12], olivia: [0.8, 0.5, 0.12], luke: [0.92, 0.5, 0.12] }
    : { audrey: [0.32, 0.745, 0.37], mommy: [0.73, 0.745, 0.3], tristan: [0.62, 0.745, 0.22], pip: [0.46, 0.745, 0.11], hugh: [0.05, 0.56, 0.15], bella: [0.12, 0.56, 0.15], mia: [0.19, 0.56, 0.15], daddy: [0.83, 0.56, 0.15], luke: [0.9, 0.56, 0.15], olivia: [0.97, 0.56, 0.15] };
  const at = (id, pose) => placed(ctx, 'person', id, pose, ...SLOTS[id]);
  const bookX = W / 2 - bw / 2; const tableTop = by + bh - 22;
  box.innerHTML = `<div class="lectern" style="left:${bookX - 24}px;top:${tableTop}px;width:${bw + 48}px;height:100px"></div><div class="bpwrap lit" style="left:${bookX}px;top:${by}px;width:${bw}px;height:${bh}px"><div class="bpscale" style="transform:scale(${bw / 600})">${coverHtml(save)}</div></div>`
    + at('audrey', 'idle') + at('mommy', 'idle') + at('tristan', 'idle') + placed(ctx, 'pip', 'pip', 'idle', ...SLOTS.pip)
    + `<div class="folk">${['hugh', 'bella', 'mia', 'daddy', 'luke', 'olivia'].map((id) => placed(ctx, 'person', id, 'idle', ...SLOTS[id], { cls: 'folkone', test: `folk:${id}` })).join('')}</div>`
    + scrollHtml({ rect: Object.assign([portrait ? 40 : 120, 0, portrait ? 688 : 780, 72], { bottom: H - y + 14 }) }) + pl('One last look', 'look', 'ep:look', 0) + pl('Give the book', 'gift', 'ep:give', 1) + pl('Free play', 'brush', 'free-play', 2);
  box.querySelectorAll('.folkone').forEach((e) => { e.style.opacity = '0'; });
  ctx.fx(7);
  ctx.chrome({ home: true, sound: true, voice: true });
  let stop = speak(ctx, given ? ['ep.5'] : ['ep.1', 'ep.2', 'ep.3']); ctx.score.prepare(['ep.1', 'ep.2', 'ep.3']);
  let toPage = 'cover';
  ctx.press('ep:look', () => ctx.go('book', { from: 'epilogue', page: toPage }));
  ctx.press('free-play', () => ctx.go('free', { back: { scene: 'epilogue' } }));
  ctx.press('ep:give', () => {
    save.seen.events.gave = 1; ctx.flush(); stop(); toPage = 'colophon';
    box.querySelector('[data-test="ep:give"]').style.display = 'none';
    // everyone is there already; they step in one by one and each one ends up holding a page of the book
    const folk = [...box.querySelectorAll('.folkone')]; folk.forEach((e, i) => { e.style.transition = 'opacity .8s, transform 1.4s'; e.style.transform = 'translateY(24px)'; ctx.timer(() => { e.style.opacity = '1'; e.style.transform = 'translateY(0)'; }, 400 + i * 450); });
    ctx.score.event('chapter');
    const lines = ['ep.4', 'ep.hugh', 'ep.bella', 'ep.daddy', 'ep.mia', 'ep.olivia', 'ep.luke', 'ep.tristan', 'ep.5', 'ep.6'];
    stop = ctx.read(lines, box.querySelector('.scroll .line'), { onLine: (id) => { const who = id.replace('ep.', ''); if (FOLK.includes(who)) { const el = box.querySelector(`.pl[data-id="${who}"]`); if (el) el.innerHTML = figure(who, 'showing', { prop: 'page' }); } } });
  });
  return { destroy: () => stop(), state: () => ({ given }), next: () => { const r = box.querySelector('[data-test="ep:give"]')?.getBoundingClientRect(); if (!r || !r.width) return null; return { do: 'tap', from: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, why: 'give' }; } };
}
