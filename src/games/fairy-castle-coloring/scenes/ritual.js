// Making the paint by hand: grind stone, catch soot, beat gold (DESIGN.md section 3.8). Slow by design, always skippable.
import { advance, chapterOf } from '../story.js';
import { placed, footer, speak, lineEl } from './stage.js';
import { sealHtml, plaqueHtml } from '../art/ui.js';
import { potSvg, POT_NAME } from '../deskui.js';
import { INK } from '../art/svg.js';
import { woodTop } from '../art/scriptorium.js';
import { benchHtml } from './bench.js';

const KIND = { lapis: 'grind', malachite: 'grind', vermilion: 'grind', ochre: 'grind', chalk: 'grind', soot: 'soot', gold: 'gold' };
const POT = { lapis: 'L', malachite: 'M', vermilion: 'V', ochre: 'O', chalk: 'C', soot: 'K', gold: 'G' };
const STONE = { lapis: '#2A4BB0', malachite: '#2E8B5B', vermilion: '#C4452E', ochre: '#C9922A', chalk: '#E9E2D0' };
const POWDER = { lapis: '#1F3FA8', malachite: '#2E8B5B', vermilion: '#D9381E', ochre: '#E3AC1E', chalk: '#F7F1E3' };
const LINES = { lapis: [['c1.rit1'], ['c1.rit2', 'c1.rit3']], soot: [['c2.rit1'], ['c2.rit2']], malachite: [['c3.rit1'], ['c3.rit2']], gold: [['c3.rit3'], ['c3.rit4', 'c3.rit5']], vermilion: [['r.grind'], ['r.done']], ochre: [['r.grind'], ['r.done']], chalk: [['r.grind'], ['r.done']] };
const CH = { lapis: 1, soot: 2, malachite: 3, gold: 3, vermilion: 1, ochre: 1, chalk: 1 };

export function show(ctx, { ritual = 'lapis', chapter, again = false, back = null } = {}) {
  const { box, save, portrait } = ctx; const W = ctx.BW, H = ctx.BH; const kind = KIND[ritual] || 'grind'; const ch = chapter || CH[ritual] || 1; const L = LINES[ritual] || [[], []];
  if (!again) ctx.at('ritual', ch); ctx.backdrop(`room${CH[ritual] || 1}`);
  const slab = portrait ? { x: 61, y: 225, w: 646, h: 390 } : { x: 225, y: 140, w: 492, h: 430 }; const cx = slab.x + slab.w / 2, cy = slab.y + slab.h / 2;
  const potPos = portrait ? { x: 520, y: 636 } : { x: 790, y: 300 };
  const bench = portrait ? [0, 196, W, 700] : [150, 128, 830, 512];
  let art = benchHtml(bench, CH[ritual] || 1, portrait) + `<div class="slab" style="left:${slab.x}px;top:${slab.y}px;width:${slab.w}px;height:${slab.h}px"></div>`;
  art += `<div class="ritpot" data-test="ritpot" style="left:${potPos.x}px;top:${potPos.y}px">${potSvg(POT[ritual])}<span class="ritname">${POT_NAME[POT[ritual]]}</span><i class="mound"></i></div>`;
  art += `<svg class="ritsvg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="left:0;top:0"></svg>`;
  box.innerHTML = art + placed(ctx, 'person', 'audrey', 'working', portrait ? 0.12 : 0.1, portrait ? 0.97 : 0.95, portrait ? 0.28 : 0.4) + footer(ctx, { skip: true, nextHidden: true });
  ctx.chrome({ home: true, sound: true, voice: true, at: 'desk' });
  const svg = box.querySelector('.ritsvg'); const ns = 'http://www.w3.org/2000/svg'; const mk = (t, a, h = '') => { const e = document.createElementNS(ns, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); if (h) e.innerHTML = h; svg.appendChild(e); return e; };
  let stop = speak(ctx, L[0]); let done = false; let progress = 0;
  const finish = () => {
    if (done) return; done = true; save.seen.rituals[ritual] = 1; ctx.flush(); ctx.score.event(ritual === 'gold' ? 'gold' : 'complete'); stop(); stop = speak(ctx, L[1]);
    box.querySelector('.ritpot .mound').style.opacity = '1';
    const nx = box.querySelector('[data-test=next]'); nx.style.display = '';
  };
  svg.style.pointerEvents = 'none'; const slabEl = box.querySelector('.slab'); slabEl.style.touchAction = 'none';
  slabEl.innerHTML = `<svg viewBox="0 0 ${slab.w} ${slab.h}" width="${slab.w}" height="${slab.h}" aria-hidden="true" style="position:absolute;left:0;top:0"><rect x="12" y="12" width="${slab.w - 24}" height="${slab.h - 24}" rx="14" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3"/><ellipse cx="${slab.w / 2}" cy="${slab.h / 2 + 6}" rx="${slab.w * 0.37}" ry="${slab.h * 0.35}" fill="#5E5A70" opacity=".32"/><ellipse cx="${slab.w / 2}" cy="${slab.h / 2}" rx="${slab.w * 0.35}" ry="${slab.h * 0.325}" fill="#E7E3EE" stroke="#8E8A9C" stroke-width="3"/><ellipse cx="${slab.w / 2}" cy="${slab.h / 2 - 4}" rx="${slab.w * 0.31}" ry="${slab.h * 0.28}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3"/>${[[0.08, 0.18, 0.4, 0.05, 0.62, 0.3, 0.95, 0.12], [0.02, 0.62, 0.3, 0.7, 0.55, 0.55, 0.9, 0.82], [0.18, 0.95, 0.3, 0.8, 0.45, 0.9, 0.7, 0.96]].map(([x0, y0, x1, y1, x2, y2, x3, y3], k) => `<path d="M${x0 * slab.w} ${y0 * slab.h}C${x1 * slab.w} ${y1 * slab.h} ${x2 * slab.w} ${y2 * slab.h} ${x3 * slab.w} ${y3 * slab.h}" stroke="#5E5A70" stroke-opacity="${0.5 - k * 0.1}" stroke-width="${2.6 - k * 0.5}" fill="none" stroke-linecap="round"/>`).join('')}${Array.from({ length: 90 }, (_, i) => `<circle cx="${(i * 97 + 31) % slab.w}" cy="${(i * 61 + 17) % slab.h}" r="${0.8 + (i % 3) * 0.6}" fill="${i % 3 ? '#fff' : '#3A3648'}" opacity="${0.14 + (i % 5) * 0.05}"/>`).join('')}</svg>`;
  const local = (e) => { const r = box.getBoundingClientRect(); const k = r.width / W; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
  if (kind === 'grind') {
    mk('ellipse', { cx, cy: cy + 8, rx: 70, ry: 24, fill: '#000', opacity: 0.18 });
    const pile = mk('ellipse', { cx, cy, rx: 8, ry: 5, fill: POWDER[ritual], stroke: INK, 'stroke-width': 2 });
    const chunk = mk('path', { d: `M${cx - 40} ${cy - 20}l30 -26l36 8l14 30l-30 24l-40 -10z`, fill: STONE[ritual], stroke: INK, 'stroke-width': 3 });
    const mull = mk('g', {}, `<ellipse cx="0" cy="24" rx="64" ry="20" fill="#000" opacity=".2"/><path d="M-50 20Q-54 -6 -26 -14H26Q54 -6 50 20Q0 36 -50 20Z" fill="#8E8A92" stroke="${INK}" stroke-width="3.4"/><path d="M-28 -12Q-8 -28 8 -26Q22 -20 18 -10" fill="#B9B5BC" stroke="${INK}" stroke-width="2.6"/><path d="M-14 -14L-18 -60Q0 -72 18 -60L14 -14Z" fill="#8B5E34" stroke="${INK}" stroke-width="3"/>`);
    mull.setAttribute('transform', `translate(${cx + 90} ${cy}) scale(1.25)`); let last = null, acc = 0; let down = false;
    slabEl.addEventListener('pointerdown', (e) => { down = true; last = null; slabEl.setPointerCapture?.(e.pointerId); }); slabEl.addEventListener('pointerup', () => { down = false; last = null; }); slabEl.addEventListener('pointercancel', () => { down = false; });
    slabEl.addEventListener('pointermove', (e) => {
      if (!down || done) return; const [x, y] = local(e); const px = Math.max(slab.x + 60, Math.min(slab.x + slab.w - 60, x)), py = Math.max(slab.y + 60, Math.min(slab.y + slab.h - 40, y)); mull.setAttribute('transform', `translate(${px} ${py}) scale(1.25)`);
      const a = Math.atan2(y - cy, x - cx); if (last !== null && Math.hypot(x - cx, y - cy) > 60) { let d = a - last; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; acc += d; }
      last = a; progress = Math.max(progress, Math.min(1, Math.abs(acc) / (2.5 * 2 * Math.PI))); pile.setAttribute('rx', 8 + progress * 62); pile.setAttribute('ry', 5 + progress * 30); chunk.setAttribute('opacity', 1 - progress * 0.9);
      ctx.score.event('fff'); if (progress >= 1) finish();
    });
    box.insertAdjacentHTML('beforeend', `<div class="hintdot" style="left:${cx + 70}px;top:${cy - 30}px"></div>`);
  } else if (kind === 'soot') {
    mk('path', { d: `M${cx - 14} ${cy + 150}h28v-110h-28z`, fill: '#F7F1E3', stroke: INK, 'stroke-width': 3.4 });
    const flame = mk('path', { d: `M${cx} ${cy + 36}Q${cx - 26} ${cy} ${cx} ${cy - 48}Q${cx + 26} ${cy} ${cx} ${cy + 36}Z`, fill: '#FFC866', stroke: '#F29A3C', 'stroke-width': 3 }); mk('path', { d: `M${cx} ${cy + 32}Q${cx - 12} ${cy + 6} ${cx} ${cy - 20}Q${cx + 12} ${cy + 6} ${cx} ${cy + 32}Z`, fill: '#FFF3B0' });
    const dish = mk('g', {}, `<ellipse cx="0" cy="8" rx="76" ry="14" fill="#000" opacity=".25"/><path d="M-70 0Q0 34 70 0L56 -14H-56Z" fill="#C9C2D0" stroke="${INK}" stroke-width="3.4"/><ellipse class="sootb" cx="0" cy="12" rx="2" ry="1" fill="#231F1C"/><path d="M60 -4h48" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M60 -4h48" stroke="#8B5E34" stroke-width="5" stroke-linecap="round"/>`);
    dish.setAttribute('transform', `translate(${cx + 120} ${cy - 90})`); let dir = 0, passes = 0, lastX = null; let down = false; const sootb = dish.querySelector('.sootb');
    slabEl.addEventListener('pointerdown', (e) => { down = true; lastX = null; slabEl.setPointerCapture?.(e.pointerId); if (progress >= 1) scrape(); }); slabEl.addEventListener('pointerup', () => { down = false; });
    slabEl.addEventListener('pointermove', (e) => { if (!down || done || progress >= 1) return; const [x, y] = local(e); const px = Math.max(cx - 130, Math.min(cx + 130, x)); dish.setAttribute('transform', `translate(${px} ${cy - 90})`); if (lastX !== null && Math.abs(px - lastX) > 3) { const d = Math.sign(px - lastX); if (dir && d !== dir && Math.abs(px - cx) < 120) { passes += 0.5; sootb.setAttribute('rx', 2 + Math.min(1, passes / 3) * 56); sootb.setAttribute('ry', 1 + Math.min(1, passes / 3) * 8); ctx.score.event('fff'); flame.setAttribute('transform', `translate(${d * 6} 0)`); if (passes >= 3) { progress = 1; box.insertAdjacentHTML('beforeend', `<div class="hintdot" style="left:${cx - 40}px;top:${cy - 140}px"></div>`); stop(); stop = speak(ctx, ['c2.rit2']); } } dir = d; } lastX = px; });
    function scrape() { if (progress < 1 || done) return; dish.setAttribute('transform', `translate(${potPos.x + 60} ${potPos.y - 40}) rotate(30)`); ctx.timer(finish, 500); }
    dish.addEventListener?.('pointerdown', scrape); ctx.press('ritpot', scrape);
  } else {
    // gold: a block under a pouch, tapped six times; then rubbed with a smooth stone
    const block = mk('rect', { x: cx - 36, y: cy + 20, width: 72, height: 40, rx: 4, fill: 'url(#t-gold)', stroke: INK, 'stroke-width': 3.4 });
    const leaf = mk('rect', { x: cx - 90, y: cy - 90, width: 180, height: 180, fill: 'url(#t-gold)', stroke: INK, 'stroke-width': 3, opacity: 0, transform: `rotate(4 ${cx} ${cy})` });
    const pouch = mk('g', {}, `<ellipse cx="0" cy="60" rx="64" ry="12" fill="#000" opacity=".25"/><path d="M-56 56C-62 8 -40 -30 0 -30C40 -30 62 8 56 56Z" fill="#8B5E34" stroke="${INK}" stroke-width="3.6"/><path d="M-30 -26L30 -26" stroke="#5A3A24" stroke-width="10"/><path d="M-36 14Q0 30 36 14" stroke="#C99A60" stroke-width="3" fill="none"/>`);
    pouch.setAttribute('transform', `translate(${cx} ${cy - 40})`); let taps = 0, lastT = 0, lastP = null; let phase = 0; let passes = 0, dir = 0, lastX = null, down = false;
    const stone = mk('ellipse', { cx: cx + 150, cy: cy + 80, rx: 40, ry: 26, fill: '#B9B5BC', stroke: INK, 'stroke-width': 3.4, opacity: 0 });
    slabEl.addEventListener('pointerdown', (e) => {
      const [x, y] = local(e); down = true; lastX = null; slabEl.setPointerCapture?.(e.pointerId);
      if (phase === 0 && !done) { const t = performance.now(); if (t - lastT < 300 && lastP && Math.hypot(x - lastP[0], y - lastP[1]) < 40) return; lastT = t; lastP = [x, y]; taps++; ctx.score.event('pot'); pouch.setAttribute('transform', `translate(${cx} ${cy - 40 + 8})`); ctx.timer(() => pouch.setAttribute('transform', `translate(${cx} ${cy - 40})`), 120); leaf.setAttribute('opacity', 0.4 + 0.1 * taps); leaf.setAttribute('transform', `rotate(4 ${cx} ${cy}) translate(${cx} ${cy}) scale(${0.15 + taps / 7}) translate(${-cx} ${-cy})`); block.setAttribute('height', Math.max(8, 40 - taps * 5)); if (taps >= 6) { phase = 1; stone.setAttribute('opacity', 1); leaf.setAttribute('opacity', 1); stop(); stop = speak(ctx, ['c3.rit4']); } }
    });
    slabEl.addEventListener('pointerup', () => { down = false; }); slabEl.addEventListener('pointermove', (e) => { if (!down || phase !== 1 || done) return; const [x, y] = local(e); stone.setAttribute('cx', x); stone.setAttribute('cy', y); if (lastX !== null && Math.abs(x - lastX) > 3) { const d = Math.sign(x - lastX); if (dir && d !== dir) { passes += 0.5; leaf.style.filter = `brightness(${1 + passes * 0.1})`; ctx.score.event('fff'); if (passes >= 3) finish(); } dir = d; } lastX = x; });
    ctx.press('ritpot', () => {});
  }
  ctx.press('skip', () => { if (!done) { save.seen.rituals[ritual] = 1; ctx.flush(); } leave(); });
  ctx.press('next', () => leave());
  function leave() { if (again && back) { ctx.go(back.scene, back); return; } const r = advance(save, ch); ctx.go(r.scene, r); }
  return { destroy: () => stop(), state: () => ({ ritual, done }), next: () => { const nx = box.querySelector('[data-test=next]'); const pick = nx.style.display === 'none' ? box.querySelector('[data-test=skip]') : nx; const r = pick.getBoundingClientRect(); return { do: 'tap', from: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, why: 'skip' }; } };
}
