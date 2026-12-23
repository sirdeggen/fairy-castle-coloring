// The control of error: what the material itself shows (DESIGN.md section 3.6). Each kind draws into the board's overlay
// or moves the board's own layers; every function of the model is pure and tested (test/control.test.js).
import { evaluate, periodsOf, ids as regionIds } from './rules.js';
import { labOf, dE, TOL, farness, warmth } from './mix.js';
import { colourOf, PAINT_HEX } from './board.js';
import { sealHtml } from './art/ui.js';
import { INK, f1 } from './art/svg.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, html = '') => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); if (html) e.innerHTML = html; return e; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- pure models (tested)
/** The gap between the sample dot's ring and the dot: 0 at dE 9 or less, 5 px at dE 39 or more. */
export const dotGap = (diff) => 5 * clamp((diff - TOL) / 30, 0, 1);
/** Depth flats: how far each flat (listed near to far) stands from the one behind, in px: 14 * clamp(gap / margin, 0, 1.3). */
export function flatOffsets(p, values) {
  const L = p.layers; const margin = p.margin || 0.12; const step = [];
  for (let i = 0; i + 1 < L.length; i++) { const a = values[L[i]], b = values[L[i + 1]]; step.push(a && b ? 14 * clamp(Math.min((farness(labOf(b)) - farness(labOf(a))) / margin, (labOf(b)[0] - labOf(a)[0]) / 4), 0, 1.3) : 0); }
  return L.map((_, i) => step.slice(i).reduce((s, x) => s + x, 0));
}
/** The ink edges of a box: top/left and left/right are crisp when the box looks solid (8 L apart), faded when flat. */
export function shadeEdges(values, o) {
  const t = values[`${o}.top`], l = values[`${o}.left`], r = values[`${o}.right`];
  const L = (v) => labOf(v)[0];
  return { topLeft: !!(t && l) && L(t) >= L(l) + 8, leftRight: !!(l && r) && L(l) >= L(r) + 8 };
}
/** How full each paint's lane of the ruler is, the want, and whether it is sealed. */
export function rulerLanes(p, values) {
  const tot = p.regions.reduce((s, r) => s + r.area, 0); const used = {}; for (const r of p.regions) { const v = values[r.id]; if (v) used[v] = (used[v] || 0) + r.area; }
  return p.palette.map((k) => ({ paint: k, have: used[k] || 0, want: (tot * p.demand[k][0]) / p.demand[k][1], frac: p.demand[k], total: tot, sealed: (used[k] || 0) === (tot * p.demand[k][0]) / p.demand[k][1], over: (used[k] || 0) > (tot * p.demand[k][0]) / p.demand[k][1] }));
}
/** The grid cell of a symmetry region id (c3r2), or null for the hub and ring sectors. */
export const cellOf = (id) => { const m = /^c(\d+)r(\d+)$/.exec(id); return m ? [+m[1], +m[2]] : null; };
/** The region each region lands on under a fold, a turn or a flip. mode: 'v' (mirror left-right), 'h' (mirror top-bottom), 'turn', 'flip'. */
export function foldMap(p, mode) {
  const rid = regionIds(p); const map = {}; const cells = rid.map(cellOf);
  if (cells.every(Boolean)) { const W = Math.max(...cells.map((c) => c[0])) + 1, H = Math.max(...cells.map((c) => c[1])) + 1; for (const id of rid) { const [c, r] = cellOf(id); map[id] = mode === 'h' ? `c${c}r${H - 1 - r}` : `c${W - 1 - c}r${r}`; } return map; }
  for (const id of rid) { const m = /^k(\d)s(\d+)$/.exec(id); if (!m) { map[id] = id; continue; } const k = +m[1], s = +m[2]; map[id] = `k${k}s${mode === 'turn' ? (s + 4) % 12 : 11 - s}`; }
  return map;
}
/** Which regions show stripes under a fold: painted differently from their image, or one painted and the other not. */
export function foldStripes(p, values, mode) {
  const map = foldMap(p, mode); const out = [];
  for (const [id, img] of Object.entries(map)) { const a = values[id], b = values[img]; if (id === img) continue; if ((a || b) && a !== b) out.push(id); }
  return out;
}
/** The shortest unit length that explains the beads she has painted, or null; and where the thread frays. */
export function periodModel(p, values) {
  const ids = regionIds(p); const n = ids.length; const seq = ids.map((id) => values[id]);
  const fits = (q, upto) => { for (let i = 0; i < upto; i++) for (let j = i + q; j < upto; j += q) if (seq[i] && seq[j] && seq[i] !== seq[j]) return false; return true; };
  const allowed = []; for (let q = 2; q <= p.maxUnit; q++) if (!p.ring || n % q === 0) allowed.push(q);
  let unit = allowed.find((q) => fits(q, n)) ?? null;
  let fray = null; if (unit === null) { for (let u = 2; u <= n; u++) if (!allowed.some((q) => fits(q, u))) { fray = u - 1; break; } }
  const joined = unit !== null; const repeats = unit ? Math.floor(n / unit) : 0;
  return { unit, fray, repeats, glow: unit !== null && repeats >= p.repeats, joined };
}

// ---------- the controller
export function makeControls(p, api) {
  const { board, box, ctx, portrait } = api; const over = board.overlay; const kind = p.kind; const parts = [];
  const add = (node) => { over.appendChild(node); return node; };
  const info = board.info; const R = (id) => info[id];
  const lang = { events: ctx.save.seen.events };
  const evOnce = (key, line) => { if (lang.events[key]) return; lang.events[key] = 1; ctx.flush(); api.say(line); };
  let upd = () => {};
  // clip the layers so flats that slide down never leave the leaf
  const svg = board.svg; const defs = svg.querySelector('defs');
  defs.appendChild(el('clipPath', { id: `bclip${p.id}` }, `<rect x="0" y="0" width="${p.board.w}" height="${p.board.h}"/>`));
  svg.querySelector('.layers').setAttribute('clip-path', `url(#bclip${p.id})`);
  const hatchId = (a, b) => { const id = `h-${(a || 'n').replace('#', '')}-${(b || 'n').replace('#', '')}`; if (!svg.querySelector(`#${id}`)) defs.appendChild(el('pattern', { id, width: 12, height: 12, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, `<rect width="6" height="12" fill="${a || '#EDDFB6'}"/><rect x="6" width="6" height="12" fill="${b || '#EDDFB6'}"/>`)); return id; };
  const tagIcon = (warm) => warm ? `<circle r="15" fill="#F4E8CC" stroke="${INK}" stroke-width="2.4"/><path d="M0 -10C6 -3 8 0 8 4A8 8 0 0 1 -8 4C-8 0 -2 -3 0 -10Z" fill="#D9381E" stroke="${INK}" stroke-width="1.6"/><path d="M0 -2C3 2 4 4 0 8C-4 4 -3 1 0 -2Z" fill="#FFC866"/>` : `<circle r="15" fill="#F4E8CC" stroke="${INK}" stroke-width="2.4"/><path d="M0 -10V10M-9 -5L9 5M-9 5L9 -5" stroke="#1F3FA8" stroke-width="2.8" stroke-linecap="round"/><path d="M-3 -8L0 -4L3 -8M-3 8L0 4L3 8" stroke="#1F3FA8" stroke-width="1.8" fill="none"/>`;

  if (kind === 'match') {
    const dots = {};
    for (const r of p.regions) { const a = R(r.id).anchor; const rad = Math.min(15, Math.max(9, a.r * 0.5)); const g = add(el('g', { class: 'sdot' }, `<circle class="ringo" cx="${a.x}" cy="${a.y}" r="${rad + 5}" fill="#F4E8CC" stroke="${INK}" stroke-width="1.6"/><circle cx="${a.x}" cy="${a.y}" r="${rad}" fill="${colourOf(p, r.target)}" stroke="${INK}" stroke-width="1.6"/>`)); dots[r.id] = { g, ring: g.firstChild, rad, target: labOf(r.target) }; }
    upd = (ev, values) => { for (const r of p.regions) { const d = dots[r.id]; const v = values[r.id]; const diff = v ? dE(labOf(v), d.target) : 99; d.ring.setAttribute('r', d.rad + dotGap(diff)); d.g.classList.toggle('melted', diff <= TOL); } };
  }
  if (kind === 'recede') {
    const tags = {};
    for (const [id, pin] of Object.entries(p.pins || {})) { const a = R(id).anchor; tags[id] = add(el('g', { class: 'tag', transform: `translate(${a.x} ${a.y})` }, tagIcon(!!pin.warm))); }
    const shaft = add(el('path', { class: 'shaft', d: `M${p.board.w * 0.15} 0L${p.board.w * 0.5} 0L${p.board.w * 0.9} ${p.board.h}L${p.board.w * 0.35} ${p.board.h}Z`, fill: 'url(#g-shaft)', opacity: 0, 'pointer-events': 'none' }));
    defs.appendChild(el('linearGradient', { id: 'g-shaft', x1: 0, y1: 0, x2: 0, y2: 1 }, '<stop offset="0" stop-color="#FFF3B0" stop-opacity=".7"/><stop offset="1" stop-color="#FFF3B0" stop-opacity="0"/>'));
    const k = () => (board.svg.getScreenCTM()?.a || 1);
    upd = (ev, values) => {
      const offs = flatOffsets(p, values); const s = k(); let apart = false; const mid = offs[0] / 2; // the flats part about the middle: the near ones come down, the far ones go up, nothing is pushed off the leaf
      p.layers.forEach((id, i) => { board.regs[id].layer.style.transform = `translateY(${f1((offs[i] - mid) / s)}px)`; board.regs[id].layer.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1)'; if (offs[i] > 4) apart = true; });
      if (apart) { evOnce('depth', 'e.depth'); }
      for (const [id, t] of Object.entries(tags)) t.setAttribute('opacity', values[id] && ev.off.includes(id) ? 1 : 0.95);
      shaft.setAttribute('opacity', ev.done ? 0.2 : 0); if (ev.done) ctx.score.event('open');
    };
  }
  if (kind === 'shade') {
    const dots = {}; const edges = {};
    for (const o of p.objects) {
      const a = R(`${o.id}.left`).anchor; const rad = Math.min(14, Math.max(9, a.r * 0.45));
      dots[o.id] = { g: add(el('g', { class: 'sdot' }, `<circle class="ringo" cx="${a.x}" cy="${a.y}" r="${rad + 5}" fill="#F4E8CC" stroke="${INK}" stroke-width="1.6"/><circle cx="${a.x}" cy="${a.y}" r="${rad}" fill="${colourOf(p, o.base)}" stroke="${INK}" stroke-width="1.6"/>`)), rad, base: labOf(o.base) };
      const b = R(`${o.id}.right`).anchor; add(el('g', { class: 'tag', transform: `translate(${b.x} ${b.y})` }, tagIcon(false)));
      // faded edges: paint-coloured lines over the ink between faces that look flat
      const line = (a1, b1) => { const g = add(el('g', { class: 'fade', opacity: 0 })); const [x0, y0, x1, y1] = a1; return { g, set(col) { g.innerHTML = `<path d="M${a1[0]} ${a1[1]}L${b1[0]} ${b1[1]}" stroke="${col}" stroke-width="6.5" stroke-linecap="round"/>`; } }; };
      const [T, L, Rr] = [`${o.id}.top`, `${o.id}.left`, `${o.id}.right`].map((id) => R(id).rings[0]);
      // the shared edges: top/left runs from the left face's top-left to its top-right; left/right is the vertical edge between them
      edges[o.id] = { tl: line([L[0], L[1]], [L[2], L[3]]), lr: line([L[2], L[3]], [L[4], L[5]]) };
    }
    upd = (ev, values) => { for (const o of p.objects) { const e = shadeEdges(values, o.id); const l = values[`${o.id}.left`]; const col = l ? colourOf(p, l) : '#EDDFB6'; const t = values[`${o.id}.top`], r = values[`${o.id}.right`];
      edges[o.id].tl.set(col); edges[o.id].tl.g.setAttribute('opacity', t && l && !e.topLeft ? 1 : 0); edges[o.id].lr.set(col); edges[o.id].lr.g.setAttribute('opacity', l && r && !e.leftRight ? 1 : 0);
      const d = dots[o.id]; const diff = l ? dE(labOf(l), d.base) : 99; d.g.firstChild.setAttribute('r', d.rad + dotGap(diff + 3 - 3)); d.g.classList.toggle('melted', diff <= 12);
      if (e.topLeft && e.leftRight) evOnce('tones', 'p06.idea'); } };
  }
  if (kind === 'fraction') {
    const rr = p.ruler || [470, 120, 110, 360]; const [rx0, ry, rw0, rh] = rr; const horizontal = rw0 >= rh;
    // a horizontal ruler keeps its left 100 units for each lane's paint swatch and its fraction; the squares start after them
    const keyW = horizontal ? 100 : 0; const rx = rx0 + keyW; const rw = rw0 - keyW; const lanes = p.palette; const tot = p.regions.reduce((s, r) => s + r.area, 0);
    const laneT = (horizontal ? rh : rw) / lanes.length; const cell = (horizontal ? rw : rh) / tot;
    const g = add(el('g', { class: 'ruler' })); const lane = {};
    g.innerHTML = `<rect x="${rx - 10}" y="${ry - 10}" width="${rw + 20}" height="${rh + 20}" rx="8" fill="url(#t-gold)" stroke="${INK}" stroke-width="3"/><rect x="${rx - 3}" y="${ry - 3}" width="${rw + 6}" height="${rh + 6}" rx="4" fill="#2B1D14" opacity=".85"/>`;
    lanes.forEach((k2, li) => {
      const [n, d] = p.demand[k2]; const lg = el('g'); g.appendChild(lg); const squares = [];
      for (let i = 0; i < tot; i++) { const x = horizontal ? rx + i * cell : rx + li * laneT, y = horizontal ? ry + li * laneT : ry + rh - (i + 1) * cell; const sq = el('rect', { x: x + 1, y: y + 1, width: (horizontal ? cell : laneT) - 2, height: (horizontal ? laneT : cell) - 2, rx: 2, fill: '#3A2A1E' }); lg.appendChild(sq); squares.push(sq); }
      const want = (tot * n) / d; const mark = horizontal ? el('path', { d: `M${rx + want * cell} ${ry + li * laneT - 3}V${ry + (li + 1) * laneT + 3}`, stroke: '#F8E7A0', 'stroke-width': 3, 'stroke-dasharray': '4 3' }) : el('path', { d: `M${rx + li * laneT - 3} ${ry + rh - want * cell}H${rx + (li + 1) * laneT + 3}`, stroke: '#F8E7A0', 'stroke-width': 3, 'stroke-dasharray': '4 3' });
      lg.appendChild(mark);
      const sw = horizontal ? [rx0 + 16, ry + li * laneT + laneT / 2] : [rx + li * laneT + laneT / 2, ry - 20]; g.appendChild(el('circle', { cx: sw[0], cy: sw[1], r: 11, fill: PAINT_HEX[k2], stroke: INK, 'stroke-width': 2.4 }));
      // four or more lanes in a tall ruler: the fractions sit in a small 2 x 2 key under it, each beside its own swatch, so no two labels touch
      const key = !horizontal && lanes.length > 3; const kx = rx0 - 6 + (li % 2) * 74, ky = ry + rh + 38 + Math.floor(li / 2) * 36;
      if (key) g.appendChild(el('circle', { cx: kx + 12, cy: ky - 8, r: 10, fill: PAINT_HEX[k2], stroke: INK, 'stroke-width': 2.4 }));
      const lab = el('text', { x: key ? kx + 28 : horizontal ? rx0 + 36 : rx + li * laneT + laneT / 2, y: key ? ky : horizontal ? ry + li * laneT + laneT / 2 + 8 : ry + rh + 28, 'text-anchor': horizontal || key ? 'start' : 'middle', 'font-size': 22, fill: '#2B1D14', stroke: '#F8E7A0', 'stroke-width': 4, 'paint-order': 'stroke', style: 'font-family:Andika,sans-serif;font-weight:700' }); lab.textContent = `${n}/${d}`; g.appendChild(lab);
      const cap = el('path', { d: horizontal ? `M${rx + want * cell + 4} ${ry + li * laneT + 2}h10v${laneT - 4}h-10z` : `M${rx + li * laneT + 2} ${ry + rh - want * cell - 14}h${laneT - 4}v10h-${laneT - 4}z`, fill: 'url(#t-gold)', stroke: INK, 'stroke-width': 1.6, opacity: 0 }); lg.appendChild(cap);
      lane[k2] = { squares, cap, lab };
    });
    upd = (ev, values) => { for (const L of rulerLanes(p, values)) { const ln = lane[L.paint]; ln.squares.forEach((sq, i) => { sq.setAttribute('fill', i < L.have ? (PAINT_HEX[L.paint]) : '#3A2A1E'); sq.setAttribute('opacity', L.over && i >= L.want && i < L.have ? 0.6 : 1); }); ln.cap.setAttribute('opacity', L.sealed ? 1 : 0); }
      const L2 = rulerLanes(p, values); const half = L2.filter((l) => l.sealed && l.frac[0] * 2 >= l.frac[1] && l.frac[0] * 2 === l.frac[1]); if (half.length && p.id === 'p07') evOnce('half', 'e.half'); if (p.id === 'p08' && L2.find((l) => l.paint === 'G')?.have >= 4) evOnce('eighths', 'e.eighths'); };
  }
  if (kind === 'symmetry' || kind === 'period') {
    // variety rings: one per paint she must use, gold the first time its paint is used
    const need = p.minColours; const rg = el('g', { class: 'rings' }); const slots = [];
    const host = document.createElement('div'); host.className = 'rings'; host.setAttribute('aria-label', `Use ${need} different paints`);
    host.style.cssText = portrait ? 'position:absolute;left:650px;top:682px;width:40px' : 'position:absolute;left:772px;top:508px;width:230px;display:flex;gap:10px';
    host.innerHTML = Array.from({ length: need }, (_, i) => `<span class="vring" style="${portrait ? 'display:block;margin-bottom:8px' : ''}"></span>`).join(''); box.appendChild(host); parts.push(host);
    const rings = [...host.children]; const usedOrder = [];
    var updRings = (values) => { const used = []; for (const id of regionIds(p)) { const v = values[id]; if (v && !used.includes(v)) used.push(v); } rings.forEach((r, i) => { r.style.background = used[i] ? PAINT_HEX[used[i]] : ''; r.classList.toggle('gold', !!used[i]); }); };
    if (kind === 'symmetry') {
      const modes = p.axis === 'vertical' ? [['v', 'Fold', 'fold']] : p.axis === 'both' ? [['v', 'Fold', 'fold'], ['h', 'Fold 2', 'fold']] : [['turn', 'Turn', 'turn'], ['flip', 'Flip', 'flip']];
      const slotsPos = portrait ? [[270, 796], [350, 796], [430, 796]] : [[760, 402], [848, 402], [936, 402]];
      // the mirror line is always there, faint, so she can see where the page will fold
      if (p.axis === 'vertical' || p.axis === 'both') add(el('path', { class: 'axis', d: `M${p.board.w / 2} 6V${p.board.h - 6}`, stroke: '#D6A435', 'stroke-width': 3, 'stroke-dasharray': '3 11', 'stroke-linecap': 'round', opacity: 0.55, 'pointer-events': 'none' }));
      if (p.axis === 'both') add(el('path', { class: 'axis', d: `M6 ${p.board.h / 2}H${p.board.w - 6}`, stroke: '#D6A435', 'stroke-width': 3, 'stroke-dasharray': '3 11', 'stroke-linecap': 'round', opacity: 0.55, 'pointer-events': 'none' }));
      const stripeG = add(el('g', { class: 'stripes' })); let mode = null; let ghost = null;
      modes.forEach(([m, word, icon], i) => {
        box.insertAdjacentHTML('beforeend', sealHtml({ icon, word, test: m === 'v' ? 'fold' : m === 'h' ? 'fold2' : m, size: 64 }).replace('style="', `style="left:${slotsPos[i][0]}px;top:${slotsPos[i][1]}px;`));
      });
      const draw = () => {
        stripeG.innerHTML = ''; if (!mode) return; const values = api.values();
        const map = foldMap(p, mode);
        for (const id of foldStripes(p, values, mode)) { const a = values[id], b = values[map[id]]; const pid = hatchId(a ? colourOf(p, a) : null, b ? colourOf(p, b) : null); stripeG.appendChild(el('path', { d: board.layerEl(id).querySelector('.under').getAttribute('d'), fill: `url(#${pid})`, opacity: 0.92, stroke: INK, 'stroke-width': 1.5 })); }
        if (mode === 'v' || mode === 'h') { const w = p.board.w, h = p.board.h; stripeG.appendChild(el('path', { d: mode === 'v' ? `M${w / 2} 0V${h}` : `M0 ${h / 2}H${w}`, stroke: '#F8E7A0', 'stroke-width': 4, 'stroke-dasharray': '10 8', opacity: 0.9 })); }
      };
      const hold = (name, m) => { const e = box.querySelector(`[data-test="${name}"]`); const on = (ev2) => { ev2.preventDefault?.(); mode = m; ctx.score.event('fold'); draw(); evOnce('fold', 'p10.fold'); }; const off = () => { mode = null; draw(); };
        e.addEventListener('pointerdown', on); e.addEventListener('pointerup', off); e.addEventListener('pointerleave', off); e.addEventListener('pointercancel', off); e.addEventListener('keydown', (k) => { if (k.key === 'Enter' || k.key === ' ') { if (mode === m) off(); else on(k); } }); };
      modes.forEach(([m]) => hold(m === 'v' ? 'fold' : m === 'h' ? 'fold2' : m, m));
      // a quick tap on Turn or Flip holds the ghost for a moment so a script and a small finger both see it
      // the same for Fold and Fold 2: a tap keeps the stripes for 1.4 s, a long press holds them while the finger is down
      for (const [name, m] of [['fold', 'v'], ['fold2', 'h'], ['turn', 'turn'], ['flip', 'flip']]) { const e = box.querySelector(`[data-test="${name}"]`); e?.addEventListener('pointerup', () => { mode = m; draw(); clearTimeout(e._keep); e._keep = setTimeout(() => { if (mode === m) { mode = null; draw(); } }, 1400); }); }
      upd = (ev, values) => { updRings(values); draw(); };
    } else {
      // period: the thread, the bracket, the fray
      const ids2 = regionIds(p); const pts = ids2.map((id) => { const a = R(id).anchor; return [a.x, a.y]; });
      const thread = add(el('path', { class: 'thread', d: `M${pts.map((q) => q.join(' ')).join('L')}${p.ring ? 'Z' : ''}`, fill: 'none', stroke: 'url(#t-gold)', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.95 }));
      over.insertBefore(thread, over.firstChild); const under = board.svg.querySelector('.layers'); board.svg.insertBefore(thread, under);
      const fray = add(el('g', { class: 'fray', opacity: 0 })); const bracket = add(el('g', { class: 'bracket', opacity: 0 }));
      upd = (ev, values) => {
        updRings(values); const m = periodModel(p, values); const any = ids2.some((id) => values[id]);
        fray.setAttribute('opacity', m.fray !== null ? 1 : 0); if (m.fray !== null) { const q = pts[m.fray]; fray.innerHTML = `<path d="M${q[0] - 14} ${q[1] + 16}l6 22M${q[0] - 4} ${q[1] + 18}l2 26M${q[0] + 6} ${q[1] + 18}l-2 24M${q[0] + 16} ${q[1] + 16}l-6 20" stroke="#8A5A12" stroke-width="3.4" stroke-linecap="round"/><circle cx="${q[0]}" cy="${q[1] + 20}" r="3" fill="#8A5A12"/>`; }
        thread.setAttribute('stroke-dasharray', m.fray !== null ? '0' : 'none');
        bracket.setAttribute('opacity', any && m.unit ? 1 : 0);
        if (m.unit) { const a = pts[0], b = pts[m.unit - 1]; const cs = Math.max(R(ids2[0]).bb.w, 70); const col = m.glow ? '#F8E7A0' : '#B9A98A'; const horiz = !p.ring; const y = horiz ? a[1] - cs * 0.78 : a[1] - cs * 0.8;
          bracket.innerHTML = horiz ? `<path d="M${a[0] - cs * 0.4} ${y + 12}V${y}H${b[0] + cs * 0.4}V${y + 12}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${a[0] - cs * 0.4} ${y + 12}V${y}H${b[0] + cs * 0.4}V${y + 12}" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round"/>` : `<path d="M${a[0] - cs * 0.4} ${pts[0][1]}V${pts[0][1] - 18}H${b[0] + cs * 0.4}V${pts[0][1] - 18}" fill="none" stroke="${INK}" stroke-width="7"/><path d="M${a[0] - cs * 0.4} ${pts[0][1]}V${pts[0][1] - 18}H${b[0] + cs * 0.4}V${pts[0][1] - 18}" fill="none" stroke="${col}" stroke-width="4"/>`;
          if (m.glow) bracket.classList.add('glow'); else bracket.classList.remove('glow'); }
        if (m.fray !== null) evOnce('fray', 'p14.idea');
      };
    }
  }
  if (kind === 'proper') {
    upd = (ev, values) => {
      board.updateMelts(values); const used = {}; for (const id of regionIds(p)) if (values[id]) used[values[id]] = (used[values[id]] || 0) + 1;
      if ([...board.svg.querySelectorAll('.melt')].some((m) => m.getAttribute('opacity') === '1')) evOnce('melt', 'p16.melt');
      if (p.supply) for (const [code, cap] of Object.entries(p.supply)) { const pot = box.querySelector(`[data-test="pot:${code}"]`); if (pot) pot.classList.toggle('empty', (used[code] || 0) >= cap); api.supplyChanged?.(code, cap - (used[code] || 0)); }
    };
  }
  let prevOk = new Set(); let prevMelt = 0;
  return {
    update(ev) { const values = api.values(); upd(ev, values);
      const ok = new Set();
      if (kind === 'match') { for (const r of p.regions) if (values[r.id] && dE(labOf(values[r.id]), labOf(r.target)) <= TOL) ok.add(r.id); }
      else if (kind === 'shade') { for (const o of p.objects) { const l = values[`${o.id}.left`]; if (l && dE(labOf(l), labOf(o.base)) <= 12) ok.add(`${o.id}.left`); const e = shadeEdges(values, o.id); if (e.topLeft) ok.add(`${o.id}.top`); if (e.leftRight && !ev.off.includes(`${o.id}.right`)) ok.add(`${o.id}.right`); } }
      else for (const [id, v] of Object.entries(values)) if (v !== undefined && v !== null && !ev.off.includes(id) && !ev.off.includes(v) && !ev.off.includes('*') && !(p.kind === 'recede' && false)) ok.add(id);
      if (kind === 'proper') for (const id of Object.keys(values)) if (ev.off.includes('*' + values[id])) ok.delete(id);
      for (const [id, rg] of Object.entries(board.regs)) rg.el.classList.toggle('ok', ok.has(id));
      const fresh = [...ok].filter((id) => !prevOk.has(id)); if (fresh.length && !ev.done) ctx.score.event(kind === 'match' ? 'melt' : 'settle', true);
      const melts = [...board.svg.querySelectorAll('.melt')].filter((m) => m.getAttribute('opacity') === '1').length; if (melts !== prevMelt) { ctx.score.event('melt', melts < prevMelt); prevMelt = melts; }
      prevOk = ok;
    },
    destroy() { parts.forEach((e) => e.remove()); },
  };
}
