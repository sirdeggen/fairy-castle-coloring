// The prologue: four painted panels, each with its lines. Next goes on, Skip goes to chapter one.
import { LINES } from '../lines.js';
import { placed, footer, speak } from './stage.js';
import { figure, gilda, pip, prop } from '../art/figures.js';
import { potSvg, shellSvg } from '../deskui.js';
import { leafFrame } from '../art/parts.js';

const PANELS = [
  { bg: 'title', lines: ['pr.1', 'pr.2'] }, { bg: 'stair', lines: ['pr.3', 'pr.4'] }, { bg: 'room1', lines: ['pr.5', 'pr.6'] }, { bg: 'room1', lines: ['pr.7', 'pr.8', 'pr.9'] },
];
export function show(ctx, { panel = 0 } = {}) {
  const { box, portrait } = ctx; const k = Math.max(0, Math.min(3, panel)); const P = PANELS[k];
  ctx.at('prologue', 1); ctx.backdrop(P.bg);
  let art = '';
  if (k === 0) art = placed(ctx, 'person', 'audrey', 'idle', portrait ? 0.42 : 0.31, portrait ? 0.62 : 0.84, portrait ? 0.07 : 0.12);
  if (k === 1) {
    const keyHand = (aL, aR) => prop('key', aR.hand, aR.ang, 0);
    const m = figure('mommy', 'offer', { prop: 'quill', extra: (aL, aR) => prop('key', aL.hand, aL.ang, 0) });
    art = `<div class="pl" style="left:${portrait ? 60 : 130}px;top:${portrait ? 180 : 70}px;height:${(portrait ? 0.46 : 0.78) * ctx.BH}px;width:${(portrait ? 0.46 : 0.78) * ctx.BH * 220 / 480}px">${m}</div>` + placed(ctx, 'person', 'audrey', 'receive', portrait ? 0.62 : 0.62, portrait ? 0.84 : 0.93, portrait ? 0.34 : 0.46);
    void keyHand;
  }
  if (k >= 2) {
    const cx = portrait ? 384 : 512; const dy = portrait ? 470 : 400;
    art += `<div class="proldesk" style="left:${cx - 300}px;top:${dy - 120}px;width:600px;height:340px"><div class="pd-top"></div></div>`;
    art += [['V', -240], ['O', -180], ['L', -120], ['C', -60], ['K', 0]].map(([c, x]) => `<div class="pd-pot" style="left:${cx + x - 24 - (portrait ? 60 : 60)}px;top:${dy + 50}px;width:56px;height:56px">${potSvg(c)}</div>`).join('');
    art += `<div class="pd-shell" style="left:${cx + 80}px;top:${dy + 38}px;width:80px;height:80px">${shellSvg(null, false)}</div>`;
    art += `<div class="pd-leaf" style="left:${cx - 90}px;top:${dy - 190}px;width:${k === 3 ? 300 : 200}px;height:${k === 3 ? 380 : 270}px;${k === 3 ? `left:${cx - 150}px;top:${dy - 230}px;` : ''}">${leafFrame(k === 3 ? 300 : 200, k === 3 ? 380 : 270)}</div>`;
    art += `<svg class="candle" viewBox="0 0 60 120" style="position:absolute;left:${cx + 190}px;top:${dy - 80}px;width:60px;height:120px"><rect x="18" y="36" width="24" height="76" rx="4" fill="#F7F1E3" stroke="#2B1D14" stroke-width="3"/><path d="M30 34Q14 10 30 -8Q46 10 30 34Z" fill="#FFC866" stroke="#F29A3C" stroke-width="3"/><ellipse cx="30" cy="112" rx="26" ry="7" fill="url(#t-gold)" stroke="#2B1D14" stroke-width="3"/></svg>`;
    if (k === 3) art += `<div class="pl" style="left:${cx + 60}px;top:${dy - 140}px;width:${150 * 170 / 120}px;height:150px">${gilda('speaking')}</div>` + placed(ctx, 'person', 'audrey', 'thinking', portrait ? 0.16 : 0.13, portrait ? 0.97 : 0.95, portrait ? 0.34 : 0.45) + placed(ctx, 'pip', 'pip', 'idle', portrait ? 0.84 : 0.86, portrait ? 0.99 : 0.97, 0.1);
    else art += placed(ctx, 'person', 'audrey', 'idle', portrait ? 0.16 : 0.13, portrait ? 0.97 : 0.95, portrait ? 0.3 : 0.4);
  }
  box.innerHTML = art + footer(ctx, { skip: true });
  ctx.chrome({ home: true, sound: true, voice: true, at: 'desk' });
  const stop = speak(ctx, P.lines); ctx.score.prepare(P.lines);
  const go = () => { if (k < 3) ctx.go('prologue', { panel: k + 1 }); else ctx.go('card', { chapter: 1 }); };
  ctx.press('next', go); ctx.press('skip', () => ctx.go('card', { chapter: 1 }));
  return { destroy: () => stop(), state: () => ({ panel: k }), next: () => { const r = box.querySelector('[data-test=next]').getBoundingClientRect(); return { do: 'tap', from: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, why: 'next' }; } };
}
