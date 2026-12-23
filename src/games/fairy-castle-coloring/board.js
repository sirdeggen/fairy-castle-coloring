// The leaf's picture: any puzzle drawn from its data and her values. Used by the desk (with live overlays), the Book and the thumbnails.
// Every region is a group: a vellum underlay, its gouache paint (colour, grain, streaks), and a quill keyline.
import { INK, f1, mulberry } from './art/svg.js';
import { mixRGB, hex } from './mix.js';
import { ids } from './rules.js';
import { regionRings, regionD, bbox, anchor, sharedEdges, inside, edgeDist } from './shapes.js';
import { DETAILS } from './board-art.js';

export const PAINT_HEX = { G: '#D9A93A', L: '#1F3FA8', V: '#D9381E', M: '#2E8B5B' };
export const PAINT_NAME = { G: 'gold', L: 'lapis', V: 'vermilion', M: 'malachite', O: 'ochre', C: 'chalk', K: 'soot' };
export const UNPAINTED = '#EDDFB6';
export const isColourKind = (p) => p.kind === 'match' || p.kind === 'recede' || p.kind === 'shade';
export const colourOf = (p, v) => (v === undefined || v === null ? null : Array.isArray(v) ? hex(mixRGB(v)) : PAINT_HEX[v] || '#999');
const deeper = (h, k = 0.3) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return '#' + c.map((x) => Math.round(x * (1 - k)).toString(16).padStart(2, '0')).join(''); };
let uid = 0;

/** Draw order: recede boards draw far to near (the list is near to far); everything else in list order. */
export function drawOrder(p) {
  if (p.kind === 'recede') return p.layers.slice().reverse().map((id) => p.regions.find((r) => r.id === id));
  return p.regions;
}
/** The pairs of lands whose border can melt, with the geometry that hides the ink line between them. */
export function meltGeometry(p) {
  if (p.kind !== 'proper') return new Map();
  const shared = sharedEdges(p); const out = new Map(); const rings = Object.fromEntries(p.regions.map((r) => [r.id, regionRings(p, r)]));
  for (const [a, b] of p.edges) {
    const k = [a, b].sort().join('|');
    if (shared.has(k)) { out.set(k, { lines: shared.get(k) }); continue; }
    // lands with a grout gap (the honeycomb): bridge the two facing edges with a quad
    const ra = rings[a][0], rb = rings[b][0]; const ca = centroid(ra), cb = centroid(rb);
    const ea = nearestEdge(ra, cb), eb = nearestEdge(rb, ca);
    out.set(k, { quad: [ea[0], ea[1], ea[2], ea[3], eb[2], eb[3], eb[0], eb[1]] });
  }
  return out;
}
const centroid = (r) => { let x = 0, y = 0; for (let i = 0; i < r.length; i += 2) { x += r[i]; y += r[i + 1]; } return [x / (r.length / 2), y / (r.length / 2)]; };
function nearestEdge(r, [px, py]) { let best = null, bd = 1e9; const n = r.length; for (let k = 0; k < n; k += 2) { const x0 = r[k], y0 = r[k + 1], x1 = r[(k + 2) % n], y1 = r[(k + 3) % n]; const d = Math.hypot((x0 + x1) / 2 - px, (y0 + y1) / 2 - py); if (d < bd) { bd = d; best = [x0, y0, x1, y1]; } } return best; }

/**
 * Build the board inside `host` (an element). Returns the handle the desk drives.
 * opts: { readonly, onlyIds }
 */
export function createBoard(host, p, opts = {}) {
  const n = ++uid; const R = mulberry(77);
  const order = drawOrder(p); const info = {};
  for (const r of p.regions) { let rings = regionRings(p, r); let d = regionD(p, r); const bb0 = bbox(rings); if (p.kind === 'period') { const cx = bb0.x0 + bb0.w / 2, cy = bb0.y0 + bb0.h / 2, rr = Math.min(bb0.w, bb0.h) * 0.37; d = `M${cx - rr} ${cy}a${rr} ${rr} 0 1 0 ${rr * 2} 0a${rr} ${rr} 0 1 0 ${-rr * 2} 0Z`; rings = [Array.from({ length: 36 }, (_, k) => [cx + rr * Math.cos((k / 36) * 6.2832), cy + rr * Math.sin((k / 36) * 6.2832)]).flat()]; } info[r.id] = { rings, bb: bbox(rings), d }; }
  // anchors: the visible heart of each region (not under a nearer flat)
  const nearer = (r) => order.slice(order.findIndex((q) => q.id === r.id) + 1).flatMap((q) => info[q.id].rings);
  for (const r of p.regions) info[r.id].anchor = anchor(info[r.id].rings, nearer(r));
  const mel = meltGeometry(p);
  let defs = '', body = '';
  const regId = (r) => r.id;
  for (const r of order) {
    const I = info[r.id]; const cid = `bc${n}-${r.id.replace(/\W/g, '_')}`;
    defs += `<clipPath id="${cid}"><path d="${I.d}"/></clipPath>`;
    let streaks = ''; const b = I.bb; const long = b.w >= b.h;
    for (let k = 0; k < 10; k++) { const t = (k + R() * 0.8) / 10; const x0 = long ? b.x0 : b.x0 + t * b.w, y0 = long ? b.y0 + t * b.h : b.y0; const sw = 3 + R() * 4, bend = (R() - 0.5) * 30; streaks += long ? `<path d="M${f1(b.x0 - 4)} ${f1(y0)}Q${f1(b.x0 + b.w / 2)} ${f1(y0 + bend)} ${f1(b.x1 + 4)} ${f1(y0 + (R() - 0.5) * 14)}" stroke="${R() < 0.5 ? 'rgba(255,255,255,.17)' : 'rgba(40,20,0,.11)'}" stroke-width="${f1(sw)}" fill="none" stroke-linecap="round"/>` : `<path d="M${f1(x0)} ${f1(b.y0 - 4)}Q${f1(x0 + bend)} ${f1(b.y0 + b.h / 2)} ${f1(x0 + (R() - 0.5) * 14)} ${f1(b.y1 + 4)}" stroke="${R() < 0.5 ? 'rgba(255,255,255,.17)' : 'rgba(40,20,0,.11)'}" stroke-width="${f1(sw)}" fill="none" stroke-linecap="round"/>`; }
    body += `<g class="layer" data-layer="${r.id}"><g class="reg" data-test="region:${r.id}" data-id="${r.id}" role="img" aria-label="${r.label || r.id}">
<path class="under" d="${I.d}" fill="${UNPAINTED}"/>
<g class="paint" clip-path="url(#${cid})"><path class="fill" d="${I.d}" fill="transparent"/><path d="${I.d}" fill="url(#t-grain)" opacity=".3" style="mix-blend-mode:multiply"/><g class="streaks">${streaks}</g><path class="pool" d="${I.d}" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="6"/><g class="bloomhost"></g></g>
<path class="ink" d="${I.d}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-opacity=".9" stroke-linejoin="round"/><path class="ink2" d="${I.d}" transform="translate(.6 .6)" fill="none" stroke="${INK}" stroke-width="1.2" stroke-opacity=".45" stroke-linejoin="round"/>
</g>${(DETAILS[p.id] && DETAILS[p.id][r.id]) ? `<g class="details" data-for="${r.id}" pointer-events="none">${DETAILS[p.id][r.id]}</g>` : ''}</g>`;
  }
  // melting borders: paint-coloured strokes laid over the ink where two lands match
  let melts = ''; for (const [k, g] of mel) melts += `<g class="melt" data-pair="${k}" opacity="0">${g.lines ? g.lines.map(([x0, y0, x1, y1]) => `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="currentColor" stroke-width="6.5" stroke-linecap="round"/>`).join('') : `<path d="M${g.quad.join(' ').replace(/(\S+) (\S+)/g, '$1,$2').replace(/ /g, 'L')}Z" fill="currentColor" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>`}</g>`;
  const extra = DETAILS[p.id]?._board?.() || ''; const front = DETAILS[p.id]?._front?.() || '';
  host.innerHTML = `<svg class="board" viewBox="0 0 ${p.board.w} ${p.board.h}" xmlns="http://www.w3.org/2000/svg" style="overflow:visible"><defs>${defs}</defs>${extra ? `<g class="backdrop" pointer-events="none">${extra}</g>` : ''}<g class="layers">${body}</g><g class="melts">${melts}</g>${front ? `<g class="front" pointer-events="none">${front}</g>` : ''}<g class="over" pointer-events="none"></g></svg>`;
  const svg = host.querySelector('svg'); const regs = {}; for (const r of p.regions) { const el = svg.querySelector(`[data-id="${r.id}"]`); regs[r.id] = { el, fill: el.querySelector('.fill'), pool: el.querySelector('.pool'), bloom: el.querySelector('.bloomhost'), layer: svg.querySelector(`[data-layer="${r.id}"]`), value: undefined }; }
  const meltEl = Object.fromEntries([...svg.querySelectorAll('.melt')].map((e) => [e.dataset.pair, e]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const setColour = (id, v) => { const c = colourOf(p, v); const rg = regs[id]; rg.value = v; if (c) { rg.fill.setAttribute('fill', c); rg.pool.setAttribute('stroke', deeper(c, 0.45)); rg.el.classList.add('painted'); rg.el.querySelector('.under').setAttribute('fill', c); } else { rg.fill.setAttribute('fill', 'transparent'); rg.el.classList.remove('painted'); rg.el.querySelector('.under').setAttribute('fill', UNPAINTED); } };
  const api = {
    svg, regs, info, order,
    /** Show the value of a region. from = { x, y } in board units makes the paint bloom out of the touch. */
    setValue(id, v, from = null) {
      const rg = regs[id]; if (!rg) return; const c = colourOf(p, v);
      if (!c || !from || reduce || opts.readonly) { setColour(id, v); return; }
      const I = info[id]; const far = Math.max(Math.hypot(from.x - I.bb.x0, from.y - I.bb.y0), Math.hypot(from.x - I.bb.x1, from.y - I.bb.y0), Math.hypot(from.x - I.bb.x0, from.y - I.bb.y1), Math.hypot(from.x - I.bb.x1, from.y - I.bb.y1));
      const ns = 'http://www.w3.org/2000/svg'; const circ = document.createElementNS(ns, 'circle'); circ.setAttribute('cx', from.x); circ.setAttribute('cy', from.y); circ.setAttribute('r', 0); circ.setAttribute('fill', c); rg.bloom.appendChild(circ);
      const t0 = performance.now(); rg.el.classList.add('painted'); const prev = rg.value;
      const step = (t) => { /* a frame stamp can precede t0: never a negative radius */ const k = Math.max(0, Math.min(1, (t - t0) / 450)); const e = 1 - (1 - k) ** 3; circ.setAttribute('r', far * e + 1); if (k < 1 && circ.isConnected) requestAnimationFrame(step); else { circ.remove(); } };
      rg.value = v; rg.fill.setAttribute('fill', prev !== undefined && prev !== null ? colourOf(p, prev) : 'transparent'); rg.pool.setAttribute('stroke', deeper(c, 0.45)); rg.el.querySelector('.under').setAttribute('fill', colourOf(p, prev) || UNPAINTED);
      requestAnimationFrame(step); setTimeout(() => { if (regs[id].value === v) setColour(id, v); }, 470);
    },
    setAll(values) { for (const r of p.regions) setColour(r.id, values[r.id]); api.updateMelts(values); },
    updateMelts(values) {
      for (const [k, el] of Object.entries(meltEl)) { const [a, b] = k.split('|'); const same = values[a] !== undefined && values[a] !== null && values[a] === values[b]; el.setAttribute('opacity', same ? '1' : '0'); el.style.color = same ? colourOf(p, values[a]) : 'transparent'; el.style.transition = reduce ? 'none' : 'opacity .5s'; }
    },
    /** The region under a client point, with a generous magnet (screen px). */
    regionAt(x, y, magnet = 14) {
      const pick = (px, py) => { const el = document.elementFromPoint(px, py); const g = el?.closest?.('[data-id]'); return g && svg.contains(g) ? g.dataset.id : null; };
      const direct = pick(x, y); if (direct) return direct;
      for (const ring of [magnet * 0.5, magnet]) for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; const id = pick(x + Math.cos(a) * ring, y + Math.sin(a) * ring); if (id) return id; }
      return null;
    },
    /** client rect and centre of a region's anchor, in client pixels */
    anchorClient(id) { const a = info[id].anchor; const m = svg.getScreenCTM(); if (!m) return null; return { x: m.a * a.x + m.e, y: m.d * a.y + m.f, r: a.r * m.a }; },
    toBoard(cx, cy) { const m = svg.getScreenCTM(); if (!m) return { x: 0, y: 0 }; return { x: (cx - m.e) / m.a, y: (cy - m.f) / m.d }; },
    overlay: svg.querySelector('.over'),
    layerEl: (id) => regs[id].layer,
  };
  api.setAll({});
  return api;
}
