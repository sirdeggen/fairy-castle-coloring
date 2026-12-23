// A pot's fact card: two true lines, voiced, and a Make more seal that grinds it again for the pleasure of it.
import { sealHtml } from '../art/ui.js';
import { potSvg, POT_NAME } from '../deskui.js';
import { speak } from './stage.js';

const KEY = { V: 'verm', O: 'ochre', L: 'lapis', C: 'chalk', K: 'soot', M: 'mal', G: 'gold' };
const RIT = { V: 'vermilion', O: 'ochre', L: 'lapis', C: 'chalk', K: 'soot', M: 'malachite', G: 'gold' };
export function show(ctx, { pot = 'L', back = { scene: 'title' } } = {}) {
  const { box, portrait } = ctx; const W = ctx.BW; ctx.backdrop('room1');
  const k = KEY[pot]; const ids = pot === 'G' ? ['f.gold.1', 'f.gold.2', 'f.shell.1', 'f.shell.2'] : [`f.${k}.1`, `f.${k}.2`];
  const cw = portrait ? 620 : 700, cx = (W - cw) / 2, cy = portrait ? 260 : 150;
  box.innerHTML = `<div class="dim"></div><section class="card fact" role="dialog" aria-label="${POT_NAME[pot]}" style="left:${cx}px;top:${cy}px;width:${cw}px;height:${portrait ? 470 : 380}px"><div class="fc-pot">${potSvg(pot)}</div><h2>${POT_NAME[pot]}</h2><div data-test="scroll" class="scroll plain"><p class="line" aria-live="polite"></p></div></section>`
    + sealHtml({ icon: 'more', word: 'Make more', test: 'more', w: 100 }).replace('style="', `style="left:${cx + cw - 220}px;top:${cy + (portrait ? 350 : 262)}px;`) + sealHtml({ icon: 'close', word: 'Close', test: 'close' }).replace('style="', `style="left:${cx + cw - 100}px;top:${cy + (portrait ? 350 : 262)}px;`);
  ctx.chrome({ home: true });
  const stop = speak(ctx, ids);
  ctx.press('close', () => ctx.go(back.scene, back)); ctx.press('more', () => ctx.go('ritual', { ritual: RIT[pot], again: true, back }));
  return { destroy: () => stop(), state: () => ({ pot }), next: () => null };
}
