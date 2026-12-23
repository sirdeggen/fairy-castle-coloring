// Shared scaffolding for the story scenes: people placed by fractions of the box, the scroll, Next, Skip.
import { figure, gilda, pip } from '../art/figures.js';
import { scrollHtml } from '../deskui.js';
import { plaqueHtml, sealHtml } from '../art/ui.js';
import { deskRects } from '../layout.js';
import { LINES } from '../lines.js';
import { CAST } from '../../../cast.js';

export const NAME = { mommy: 'Mommy', hugh: 'Hugh', bella: 'Bella', daddy: 'Daddy', mia: 'Mia', olivia: 'Olivia', luke: 'Luke', tristan: 'Tristan', audrey: 'Audrey' };
/** A person placed with their feet at (fx, fy) (fractions of the box), height fh of the box height, centred on fx. */
export function placed(ctx, kind, id, pose, fx, fy, fh, { cls = '', test = '' } = {}) {
  const H = ctx.BH, W = ctx.BW; const h = fh * H * (kind === 'person' && CAST[id]?.grownUp ? 1.16 : 1); const ratio = kind === 'person' ? 220 / 480 : kind === 'gilda' ? 170 / 120 : 136 / 190; const w = h * ratio;
  const svg = kind === 'person' ? figure(id, pose) : kind === 'gilda' ? gilda(pose) : pip(pose);
  return `<div class="pl ${cls}" ${test ? `data-test="${test}"` : ''} data-id="${id}" style="left:${fx * W - w / 2}px;top:${fy * H - h}px;width:${w}px;height:${h}px">${svg}</div>`;
}
export function swap(box, id, kind, pose) { const e = box.querySelector(`.pl[data-id="${id}"]`); if (e) e.innerHTML = kind === 'person' ? figure(id, pose) : kind === 'gilda' ? gilda(pose) : pip(pose); }
/** The scroll and the Next plaque at the desk's places. */
export function footer(ctx, { next = 'Next', nextIcon = 'next', skip = false, nextHidden = false } = {}) {
  const R = deskRects(ctx.portrait); const scrollRect = { ...R.scroll, bottom: ctx.BH - (R.scroll[1] + R.scroll[3]) };
  let h = scrollHtml({ rect: scrollRect });
  if (next) h += plaqueHtml({ word: next, icon: nextIcon, test: 'next', primary: true }).replace('class="plaque', `style="left:${R.next[0]}px;top:${R.next[1]}px;width:${R.next[2]}px;height:${R.next[3]}px;min-width:0;${nextHidden ? 'display:none' : ''}" class="plaque`);
  if (skip) h += sealHtml({ icon: 'skip', word: 'Skip', test: 'skip' }).replace('style="', `style="left:${ctx.BW - 24 - 76}px;top:12px;`);
  return h;
}
export function lineEl(ctx) { return ctx.box.querySelector('.scroll .line'); }
/** Say a list of lines in the scroll. Returns a cancel function that the scene must call when it leaves. */
export function speak(ctx, ids, opts) { return ctx.read(ids, lineEl(ctx), opts); }
export const whoOf = (id) => LINES[id]?.who;
