// A pot's fact card: two true lines, voiced, and a Make more seal that grinds it again for the pleasure of it.
import { sealHtml } from '../art/ui.js';
import { potSvg, POT_NAME } from '../deskui.js';
import { speak } from './stage.js';
import { factArt } from './fact-art.js';

const KEY = { V: 'verm', O: 'ochre', L: 'lapis', C: 'chalk', K: 'soot', M: 'mal', G: 'gold' };
const RIT = { V: 'vermilion', O: 'ochre', L: 'lapis', C: 'chalk', K: 'soot', M: 'malachite', G: 'gold' };
export function show(ctx, { pot = 'L', back = { scene: 'title' } } = {}) {
  const { box, portrait } = ctx; const W = ctx.BW; ctx.backdrop('room1');
  const k = KEY[pot]; const ids = pot === 'G' ? ['f.gold.1', 'f.gold.2', 'f.shell.1', 'f.shell.2'] : [`f.${k}.1`, `f.${k}.2`];
  const cw = portrait ? 640 : 800, cx = (W - cw) / 2, cy = portrait ? 220 : 130, chh = portrait ? 640 : 440;
  // a picture of where the colour comes from on the left; the pot, its name and the line on the right
  const tx = portrait ? 30 : 330, ty = portrait ? 280 : 20;
  box.innerHTML = `<div class="dim"></div><section class="card fact" role="dialog" aria-label="${POT_NAME[pot]}" style="left:${cx}px;top:${cy}px;width:${cw}px;height:${chh}px"><div class="fc-art" style="position:absolute;left:${portrait ? (cw - 280) / 2 - 8 : 24}px;top:${portrait ? 24 : 40}px;width:280px;height:220px;filter:drop-shadow(0 6px 8px rgba(0,0,0,.35))">${factArt(pot)}</div><div class="fc-pot" style="left:${tx}px;top:${ty + (portrait ? 0 : 6)}px;width:110px;height:110px">${potSvg(pot)}</div><h2 style="left:${tx + 134}px;top:${ty + 22}px">${POT_NAME[pot]}</h2><div data-test="scroll" class="scroll plain" style="left:${tx}px;right:30px;top:${ty + 134}px;bottom:auto;min-height:150px"><p class="line" aria-live="polite"></p></div></section>`
    + sealHtml({ icon: 'more', word: 'Make more', test: 'more', w: 100 }).replace('style="', `style="left:${cx + cw - 220}px;top:${cy + chh - 110}px;`) + sealHtml({ icon: 'close', word: 'Close', test: 'close' }).replace('style="', `style="left:${cx + cw - 100}px;top:${cy + chh - 110}px;`);
  ctx.chrome({ home: true });
  const stop = speak(ctx, ids);
  ctx.press('close', () => ctx.go(back.scene, back)); ctx.press('more', () => ctx.go('ritual', { ritual: RIT[pot], again: true, back }));
  return { destroy: () => stop(), state: () => ({ pot }), next: () => null };
}
