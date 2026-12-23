// The prologue: four painted panels, each with its lines. Next goes on, Skip goes to chapter one.
import { LINES } from '../lines.js';
import { placed, footer, speak } from './stage.js';
import { figure, gilda, pip, prop } from '../art/figures.js';
import { potSvg, shellSvg } from '../deskui.js';
import { leafFrame } from '../art/parts.js';
import { stairTop } from '../art/views.js';
import { woodTop, slopeBoard, deskDefs, candleSvg } from '../art/scriptorium.js';

const PANELS = [
  { bg: 'title', lines: ['pr.1', 'pr.2'] }, { bg: 'stair', lines: ['pr.3', 'pr.4'] }, { bg: 'room1', lines: ['pr.5', 'pr.6'] }, { bg: 'room1', lines: ['pr.7', 'pr.8', 'pr.9'] },
];
export function show(ctx, { panel = 0 } = {}) {
  const { box, portrait } = ctx; const W = ctx.BW, H = ctx.BH; const k = Math.max(0, Math.min(3, panel)); const P = PANELS[k];
  ctx.at('prologue', 1); ctx.backdrop(P.bg);
  let art = '';
  if (k === 0) art = placed(ctx, 'person', 'audrey', 'gaze', portrait ? 0.3 : 0.26, portrait ? 0.76 : 0.845, portrait ? 0.2 : 0.28) + placed(ctx, 'gilda', 'gilda', 'idle', portrait ? 0.56 : 0.42, portrait ? 0.76 : 0.845, portrait ? 0.07 : 0.1);
  if (k === 1) {
    const mx = portrait ? 150 : 210, ax = portrait ? 520 : 520; const mh = (portrait ? 0.4 : 0.62) * H, mw = mh * 220 / 480; const mf = stairTop(mx, portrait);
    const m = figure('mommy', 'offer', { prop: 'quill', extra: (aL, aR) => prop('key', aL.hand, aL.ang, 0) });
    art = `<div class="pl" style="left:${mx - mw / 2}px;top:${mf - mh}px;height:${mh}px;width:${mw}px">${m}</div><div class="stairshadow" style="left:${mx - mw * 0.45}px;top:${mf - 8}px;width:${mw * 0.9}px"></div>`
      + placed(ctx, 'person', 'audrey', 'receive', ax / W, stairTop(ax, portrait) / H, portrait ? 0.26 : 0.4) + `<div class="stairshadow" style="left:${ax - 60}px;top:${stairTop(ax, portrait) - 8}px;width:120px"></div>`;
  }
  if (k >= 2) {
    // the same desk in both panels: a wooden top, the slanted board, the leaf pinned to it, the pots in front, a candle
    const cx = portrait ? 384 : 512; const y0 = portrait ? 560 : 440; const lw = 280, lh = 360; const lx = cx - lw / 2, ly = y0 - 290;
    art += `<svg class="proldesk" style="position:absolute;left:0;top:0" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs>${deskDefs}</defs>${woodTop(-150, y0, W + 300, H - y0 + 200, 1, 9)}${slopeBoard([lx, ly, lw, lh], 1)}</svg>`;
    art += `<div class="pd-leaf" style="left:${lx}px;top:${ly}px;width:${lw}px;height:${lh}px">${leafFrame(lw, lh)}</div>`;
    art += [['V', 0], ['O', 1], ['L', 2], ['C', 3], ['K', 4]].map(([c, i]) => `<div class="pd-pot" style="left:${cx - 230 + i * 74}px;top:${y0 + 66}px;width:60px;height:60px">${potSvg(c)}</div>`).join('');
    art += `<div class="pd-shell" style="left:${cx + 150}px;top:${y0 + 56}px;width:76px;height:76px">${shellSvg(null, false)}</div>`;
    art += `<div class="pd-candle" style="left:${cx + 232}px;top:${y0 - 20}px;width:80px;height:120px">${candleSvg(true)}</div>`;
    if (k === 3) art += `<div class="pl" style="left:${lx + lw - 70}px;top:${ly + 150}px;width:${110 * 170 / 120}px;height:110px">${gilda('speaking')}</div>` + placed(ctx, 'person', 'audrey', 'pointing', portrait ? 0.13 : 0.12, portrait ? 0.74 : 0.845, portrait ? 0.27 : 0.44) + placed(ctx, 'pip', 'pip', 'idle', portrait ? 0.84 : 0.22, portrait ? 0.74 : 0.845, 0.11);
    else art += placed(ctx, 'person', 'audrey', 'idle', portrait ? 0.13 : 0.12, portrait ? 0.74 : 0.845, portrait ? 0.27 : 0.44);
  }
  box.innerHTML = art + footer(ctx, { skip: true });
  ctx.chrome({ home: true, sound: true, voice: true, at: 'desk' });
  const stop = speak(ctx, P.lines); ctx.score.prepare(P.lines);
  const go = () => { if (k < 3) ctx.go('prologue', { panel: k + 1 }); else ctx.go('card', { chapter: 1 }); };
  ctx.press('next', go); ctx.press('skip', () => ctx.go('card', { chapter: 1 }));
  return { destroy: () => stop(), state: () => ({ panel: k }), next: () => { const r = box.querySelector('[data-test=next]').getBoundingClientRect(); return { do: 'tap', from: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, why: 'next' }; } };
}
