// New game asks once, with a picture and a voice, before it replaces the story. Her free pictures stay.
import { plaqueHtml } from '../art/ui.js';
import { speak } from './stage.js';
import { scrollHtml } from '../deskui.js';
import { INK } from '../art/svg.js';
import { gilda } from '../art/figures.js';

export function show(ctx) {
  const { box, portrait } = ctx; const W = ctx.BW, H = ctx.BH; ctx.backdrop('title');
  const cw = portrait ? 620 : 760, ch = portrait ? 540 : 520, cx = (W - cw) / 2, cy = portrait ? 150 : 96;
  box.innerHTML = `<div class="dim"></div><section class="card confirm" role="dialog" aria-label="Start the story again?" style="left:${cx}px;top:${cy}px;width:${cw}px;height:${ch}px">
<div class="cf-pics"><svg viewBox="0 0 460 190" aria-hidden="true">
<ellipse cx="120" cy="176" rx="104" ry="9" fill="#000" opacity=".25"/><ellipse cx="350" cy="176" rx="96" ry="9" fill="#000" opacity=".25"/>
<g transform="translate(26 82)"><rect width="188" height="88" rx="6" fill="#8A5A30" stroke="${INK}" stroke-width="4"/><rect x="8" y="8" width="172" height="72" rx="3" fill="none" stroke="#E0B079" stroke-opacity=".7" stroke-width="2.4"/><path d="M0 22H188" stroke="${INK}" stroke-width="3"/><rect x="70" y="40" width="48" height="14" rx="7" fill="url(#t-gold)" stroke="${INK}" stroke-width="2.6"/><rect x="0" y="0" width="188" height="22" rx="6" fill="#5A3618" stroke="${INK}" stroke-width="3.4"/></g>
<g transform="translate(74 4) rotate(-8 50 60)"><rect width="104" height="132" rx="5" fill="url(#t-lapis)" stroke="${INK}" stroke-width="4"/><rect x="9" y="9" width="86" height="114" fill="none" stroke="url(#t-gold)" stroke-width="3"/><path d="M52 100V70L40 56V70H34V46L52 30L70 46V70H64V56Z" fill="url(#t-gold)" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/></g>
<path d="M232 60Q250 30 268 60" fill="none" stroke="#D9381E" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 12" opacity="0"/>
<g transform="translate(262 96)"><rect x="6" y="-6" width="170" height="14" rx="4" fill="#C48A52" stroke="${INK}" stroke-width="3.4"/><path d="M24 8V76M158 8V76" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M24 8V76M158 8V76" stroke="#8A5A30" stroke-width="5" stroke-linecap="round"/></g>
<g transform="translate(290 12) rotate(3 60 40)"><rect width="124" height="92" rx="4" fill="url(#t-vellum)" stroke="${INK}" stroke-width="3.6"/><rect x="7" y="7" width="110" height="78" fill="#BFD8F2" stroke="${INK}" stroke-width="2"/><path d="M7 62Q40 44 70 58Q96 48 117 60V85H7Z" fill="#4E9A4A" stroke="${INK}" stroke-width="2"/><circle cx="92" cy="28" r="11" fill="#F0B63C" stroke="${INK}" stroke-width="2"/><path d="M30 60V40H38V34H44V40H50V34H56V40H62V60Z" fill="#F7F1E3" stroke="${INK}" stroke-width="1.8"/></g>
</svg></div>
<p class="cf-q" aria-label="Start again? The Book empties. Free pictures stay."><b>Start again?</b><span>The Book empties.</span><span>Free pictures stay.</span></p>
<div class="cf-gil">${gilda('thinking')}</div></section>`
    + [['Keep playing', 'back', 'confirm-no', 0], ['Start again', 'again', 'confirm-yes', 1]].map(([w, i, t, k]) => plaqueHtml({ word: w, icon: i, test: t, primary: k === 0 }).replace('class="plaque', `style="left:${cx + (cw - 2 * 264 - 16) / 2 + k * 280}px;top:${cy + ch - 112}px;width:264px;height:88px;min-width:0" class="plaque`)).join('');
  box.insertAdjacentHTML('beforeend', `<div data-test="scroll" class="hiddenline"><p class="line" aria-live="polite"></p></div>`);
  ctx.chrome({ home: true });
  const stop = ctx.read(['n.ask'], box.querySelector('.hiddenline .line'));
  ctx.press('confirm-no', () => ctx.go('title')); ctx.press('confirm-yes', () => ctx.newGame());
  return { destroy: () => stop(), state: () => ({}), next: () => null };
}
