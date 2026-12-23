// New game asks once, with a picture and a voice, before it replaces the story. Her free pictures stay.
import { plaqueHtml } from '../art/ui.js';
import { speak } from './stage.js';
import { scrollHtml } from '../deskui.js';
import { INK } from '../art/svg.js';
import { gilda } from '../art/figures.js';

export function show(ctx) {
  const { box, portrait } = ctx; const W = ctx.BW, H = ctx.BH; ctx.backdrop('title');
  const cw = portrait ? 620 : 760, ch = portrait ? 520 : 440, cx = (W - cw) / 2, cy = portrait ? 200 : 130;
  box.innerHTML = `<div class="dim"></div><section class="card confirm" role="dialog" aria-label="Start the story again?" style="left:${cx}px;top:${cy}px;width:${cw}px;height:${ch}px">
<div class="cf-pics"><svg viewBox="0 0 300 150" aria-hidden="true"><g transform="translate(20 20)"><rect width="100" height="124" fill="#1F3FA8" stroke="${INK}" stroke-width="4"/><rect x="8" y="8" width="84" height="108" fill="url(#t-vellum)" stroke="url(#t-gold)" stroke-width="3"/><path d="M30 64V40h10v-6h8v6h8v-6h8v6h6v24Z" fill="url(#t-gold)" stroke="${INK}" stroke-width="2"/></g><path d="M140 80C170 20 220 20 240 70" fill="none" stroke="#D9381E" stroke-width="8" stroke-linecap="round"/><path d="M232 52L246 76L220 76Z" fill="#D9381E"/><g transform="translate(206 70)"><rect width="76" height="62" fill="url(#t-vellum)" stroke="${INK}" stroke-width="3"/><rect x="10" y="10" width="56" height="22" fill="#2E8B5B" stroke="${INK}"/><circle cx="56" cy="46" r="8" fill="#D9381E" stroke="${INK}"/></g></svg><span class="stays">The Book empties. Free pictures stay</span></div>
<p class="cf-q">Start again? The Book empties. Free pictures stay.</p>
<div class="cf-gil">${gilda('thinking')}</div></section>`
    + [['Keep playing', 'back', 'confirm-no', 0], ['Start again', 'again', 'confirm-yes', 1]].map(([w, i, t, k]) => plaqueHtml({ word: w, icon: i, test: t, primary: k === 0 }).replace('class="plaque', `style="left:${cx + (cw - 2 * 264 - 16) / 2 + k * 280}px;top:${cy + ch - 120}px;width:264px;height:88px;min-width:0" class="plaque`)).join('');
  box.insertAdjacentHTML('beforeend', `<div data-test="scroll" class="hiddenline"><p class="line" aria-live="polite"></p></div>`);
  ctx.chrome({ home: true });
  const stop = ctx.read(['n.ask'], box.querySelector('.hiddenline .line'));
  ctx.press('confirm-no', () => ctx.go('title')); ctx.press('confirm-yes', () => ctx.newGame());
  return { destroy: () => stop(), state: () => ({}), next: () => null };
}
