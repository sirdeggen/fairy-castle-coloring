// The tile box (chapter five's warm-up): which shapes fit together with no gaps? Try them on the weaver's floor. No score, no solution.
import { advance } from '../story.js';
import { placed, footer, speak } from './stage.js';
import { potCell } from '../layout.js';
import { INK, f1 } from '../art/svg.js';
import { trayHtml } from '../art/scriptorium.js';

const SHAPES = ['square', 'triangle', 'hexagon', 'pentagon', 'circle'];
const COL = { square: '#2E8B5B', triangle: '#D9381E', hexagon: '#D9A93A', pentagon: '#7A4FA8', circle: '#E3AC1E' };
const S = 120; // the side of every tile
const poly = (n, r, rot = -Math.PI / 2) => Array.from({ length: n }, (_, k) => [r * Math.cos(rot + (k * 2 * Math.PI) / n), r * Math.sin(rot + (k * 2 * Math.PI) / n)]);
/** Slots of each lattice, in floor units: the places a tile of that kind can land. */
export function slotsOf(shape, cols = 4, rows = 3) {
  const out = []; const w = cols * S, h = rows * S;
  // every lattice reaches one tile past each edge, and the floor clips what hangs over: edge tiles are cut, so no sliver is ever left
  if (shape === 'square') for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) out.push({ x: S / 2 + i * S, y: S / 2 + j * S });
  else if (shape === 'triangle') { const th = S * 0.866; for (let j = -1; j <= Math.ceil(h / th); j++) for (let k = -2; k <= cols * 2 + 1; k++) { const up = (((k + j) % 2) + 2) % 2 === 0; out.push({ x: k * (S / 2), y: j * th + (up ? (2 * th) / 3 : th / 3), up }); } }
  else if (shape === 'hexagon') { const a = S / 1.732; for (let j = -1; j <= Math.ceil(h / (a * 1.5)); j++) for (let i = -1; i <= cols + 1; i++) out.push({ x: i * S + (((j % 2) + 2) % 2 ? S / 2 : 0), y: a + j * a * 1.5 }); }
  else { const g = S * (shape === 'pentagon' ? 1.2 : 1.04); const per = Math.ceil(w / g), perR = Math.ceil(h / g); for (let j = 0; j < Math.max(rows, perR); j++) for (let i = 0; i < Math.max(cols, per); i++) out.push({ x: S / 2 + i * g + 4, y: S / 2 + j * g + 4 }); } // round and five-sided tiles leave gaps between them, whatever way they are laid
  return out.filter((q) => q.x > -S / 2 && q.x < w + S / 2 && q.y > -S / 2 && q.y < h + S / 2);
}
export function tileSvg(shape, x, y, up = true) {
  const a = S / 1.732; let d;
  if (shape === 'square') d = `M${x - S / 2} ${y - S / 2}h${S}v${S}h-${S}z`;
  else if (shape === 'triangle') { const th = S * 0.866; d = up ? `M${x} ${y - (2 * th) / 3}L${x + S / 2} ${y + th / 3}H${x - S / 2}Z` : `M${x} ${y + (2 * th) / 3}L${x + S / 2} ${y - th / 3}H${x - S / 2}Z`; }
  else if (shape === 'hexagon') d = 'M' + poly(6, a, 0).map(([px, py]) => `${f1(x + py)} ${f1(y - px)}`).join('L') + 'Z';
  else if (shape === 'pentagon') d = 'M' + poly(5, S * 0.55).map(([px, py]) => `${f1(x + px)} ${f1(y + py)}`).join('L') + 'Z';
  else d = `M${x - S * 0.5} ${y}a${S * 0.5} ${S * 0.5} 0 1 0 ${S} 0a${S * 0.5} ${S * 0.5} 0 1 0 -${S} 0Z`;
  return `<path d="${d}" fill="${COL[shape]}" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="${d}" fill="url(#t-grain)" opacity=".3" style="mix-blend-mode:multiply"/>`;
}
const chipIcon = (shape) => `<svg viewBox="-40 -40 80 80" aria-hidden="true"><g transform="translate(0 0) scale(.4)">${tileSvg(shape, 0, 0)}</g></svg>`;
export function show(ctx) {
  const { box, save, portrait } = ctx; const W = ctx.BW, H = ctx.BH; ctx.at('tilebox', 5); ctx.backdrop('room5');
  const fw = 4 * S, fh = 3 * S; const pad = 14; const scale = portrait ? 1.1 : 1.0; const fx = portrait ? (W - fw * scale) / 2 : 214, fy = portrait ? 126 : 120;
  const fbot = fy + fh * scale + pad * 2; const pitch = portrait ? 104 : 112; const cx0 = portrait ? 170 : fx - pad + (fw * scale + pad * 2 - pitch * 5) / 2 + 14; const cy0 = fbot + 10; const CH = 84;
  box.innerHTML = `<div class="floorpatch" style="left:${fx - pad}px;top:${fy - pad}px;width:${fw * scale + pad * 2}px;height:${fh * scale + pad * 2}px"><svg class="floor" viewBox="0 0 ${fw} ${fh}" data-test="floor"><defs><clipPath id="floorclip"><rect width="${fw}" height="${fh}"/></clipPath><pattern id="tbdots" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="20" cy="20" r="2" fill="#F8E7A0" opacity=".38"/></pattern></defs><rect width="${fw}" height="${fh}" fill="#14225F"/><rect width="${fw}" height="${fh}" fill="url(#t-lapis)" opacity=".7"/><rect width="${fw}" height="${fh}" fill="url(#tbdots)"/><path d="M0 ${fh / 2}H${fw}M${fw / 2} 0V${fh}" stroke="#F8E7A0" stroke-opacity=".28" stroke-width="2" stroke-dasharray="4 12"/><g class="tiles" clip-path="url(#floorclip)"></g></svg></div>`
    + trayHtml(cx0 - 22, cy0 - 12, pitch * 5 + 38, CH + 62)
    + SHAPES.map((s, i) => `<button class="pot chipb" data-test="chip:${s}" data-shape="${s}" style="left:${cx0 + i * pitch}px;top:${cy0}px;width:${CH}px;height:${CH}px;border-radius:${CH / 2}px" aria-label="${s} tile">${chipIcon(s)}</button><span class="chiplab" style="left:${cx0 + i * pitch - 4}px;top:${cy0 + CH + 6}px">${s[0].toUpperCase() + s.slice(1)}</span>`).join('')
    + placed(ctx, 'person', 'audrey', 'point', portrait ? 0.1 : 0.885, portrait ? 0.97 : 0.855, portrait ? 0.28 : 0.42) + footer(ctx, { skip: true, nextHidden: true });
  box.querySelectorAll('.chiplab').forEach((e) => { e.style.cssText += ';position:absolute;width:92px;text-align:center;font:700 16px/24px Andika,sans-serif;background:var(--vellum) #F4E8CC;border:2px solid #5A3A0A;border-radius:4px;color:#2B1D14'; });
  ctx.chrome({ home: true, sound: true, voice: true, at: 'desk' });
  let stop = speak(ctx, ['c5.tile1']); let cur = 'square'; const tiled = {}; const tried = new Set(); const floor = box.querySelector('.floor'); const g = floor.querySelector('.tiles'); let said = {};
  const mark = () => box.querySelectorAll('.chipb').forEach((b) => b.classList.toggle('sel', b.dataset.shape === cur)); mark();
  const say = (id) => { if (said[id]) return; said[id] = 1; stop(); stop = speak(ctx, [id]); };
  // choosing a tile lays the whole floor in a one-second sweep, so a fit or a gap is plain to see; tapping the floor lays it again
  let sweeping = 0; const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function sweep() {
    const slots = slotsOf(cur); const shape = cur; const run = ++sweeping; g.innerHTML = '';
    slots.sort((a, b) => a.x + a.y - (b.x + b.y)); const per = reduce ? 0 : Math.min(40, 1000 / slots.length);
    g.innerHTML = slots.map((q, i) => `<g class="tilepop" style="animation-delay:${Math.round(i * per)}ms;transform-origin:${f1(q.x)}px ${f1(q.y)}px">${tileSvg(shape, q.x, q.y, q.up)}</g>`).join('');
    ctx.score.event('pot'); tried.add(shape);
    ctx.timer(() => {
      if (run !== sweeping) return;
      if (shape === 'circle') say('c5.tile3'); if (shape === 'pentagon') say('c5.tile4');
      const fit = ['square', 'triangle', 'hexagon'].filter((s2) => tried.has(s2)); if (fit.length === 3) { say('c5.tile2'); ctx.timer(() => say('c5.bees'), 3500); box.querySelector('[data-test=next]').style.display = ''; save.seen.rituals.tiles = 1; ctx.flush(); }
    }, reduce ? 100 : 1300);
  }
  box.querySelectorAll('.chipb').forEach((b) => ctx.press(`chip:${b.dataset.shape}`, () => { cur = b.dataset.shape; mark(); sweep(); }));
  floor.addEventListener('pointerdown', (e) => { e.preventDefault(); sweep(); });
  ctx.timer(sweep, 900); // the floor is never bare: the squares are laid first
  ctx.press('skip', () => { save.seen.rituals.tiles = 1; ctx.flush(); const r = advance(save, 5); ctx.go(r.scene, r); }); ctx.press('next', () => { const r = advance(save, 5); ctx.go(r.scene, r); });
  return { destroy: () => stop(), state: () => ({ tried: [...tried] }), next: () => { const nx = box.querySelector('[data-test=next]'); const pick = nx.style.display === 'none' ? box.querySelector('[data-test=skip]') : nx; const r = pick.getBoundingClientRect(); return { do: 'tap', from: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, why: 'skip' }; } };
}
