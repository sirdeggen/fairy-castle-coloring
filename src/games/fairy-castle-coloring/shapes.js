// Plain geometry for the puzzle boards: flatten a region to rings, test points, find a good interior spot, find shared borders.
import { parsePath } from './geometry.js';

const circle = (cx, cy, rx, ry, n = 40) => { const r = []; for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2; r.push(cx + rx * Math.cos(a), cy + ry * Math.sin(a)); } return r; };
/** One shape to flat rings [x0, y0, x1, y1, ...]. */
export function shapeRings(s) {
  if (s.t === 'rect') return [[s.x, s.y, s.x + s.w, s.y, s.x + s.w, s.y + s.h, s.x, s.y + s.h]];
  if (s.t === 'circle') return [circle(s.cx, s.cy, s.r, s.r)];
  if (s.t === 'ellipse') return [circle(s.cx, s.cy, s.rx, s.ry)];
  if (s.t === 'poly') return [s.pts.flat()];
  if (s.t === 'path') return parsePath(s.d);
  return [];
}
const cellRing = (u, c, r) => [u.x + c * u.size, u.y + r * u.size, u.x + (c + 1) * u.size, u.y + r * u.size, u.x + (c + 1) * u.size, u.y + (r + 1) * u.size, u.x + c * u.size, u.y + (r + 1) * u.size];
/** All rings of a puzzle region (shapes, or the ruled cells of a fraction piece). */
export function regionRings(p, r) { return r.cells ? r.cells.map(([c, k]) => cellRing(p.unit, c, k)) : r.shapes.flatMap(shapeRings); }
const ringD = (ring) => `M${ring.map((v, i) => (i % 2 ? v : `${i ? 'L' : ''}${v}`)).join(' ').replace(/ L/g, 'L')}Z`;
export function ringsD(rings) { return rings.map((ring) => { let d = ''; for (let i = 0; i < ring.length; i += 2) d += `${i ? 'L' : 'M'}${+ring[i].toFixed(1)} ${+ring[i + 1].toFixed(1)}`; return d + 'Z'; }).join(''); }
/** The path data of a shape: shapes keep their true curves where they have them. */
export function shapeD(s) {
  if (s.t === 'rect') return `M${s.x} ${s.y}H${s.x + s.w}V${s.y + s.h}H${s.x}Z`;
  if (s.t === 'circle') return `M${s.cx - s.r} ${s.cy}a${s.r} ${s.r} 0 1 0 ${s.r * 2} 0a${s.r} ${s.r} 0 1 0 ${-s.r * 2} 0Z`;
  if (s.t === 'ellipse') return `M${s.cx - s.rx} ${s.cy}a${s.rx} ${s.ry} 0 1 0 ${s.rx * 2} 0a${s.rx} ${s.ry} 0 1 0 ${-s.rx * 2} 0Z`;
  if (s.t === 'poly') return ringsD([s.pts.flat()]);
  return s.d;
}
export const regionD = (p, r) => (r.cells ? ringsD(regionRings(p, r)) : r.shapes.map(shapeD).join(''));

export function inside(rings, x, y) {
  let wn = 0;
  for (const ring of rings) { const n = ring.length; for (let k = 0; k < n; k += 2) { const x0 = ring[k], y0 = ring[k + 1], x1 = ring[(k + 2) % n], y1 = ring[(k + 3) % n]; if (y0 <= y) { if (y1 > y && (x1 - x0) * (y - y0) - (x - x0) * (y1 - y0) > 0) wn++; } else if (y1 <= y && (x1 - x0) * (y - y0) - (x - x0) * (y1 - y0) < 0) wn--; } }
  return wn !== 0;
}
export function edgeDist(rings, x, y) {
  let m = 1e9;
  for (const ring of rings) { const n = ring.length; for (let k = 0; k < n; k += 2) { const ax = ring[k], ay = ring[k + 1], bx = ring[(k + 2) % n], by = ring[(k + 3) % n]; const dx = bx - ax, dy = by - ay; const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(x - ax - t * dx, y - ay - t * dy)); } }
  return m;
}
export function bbox(rings) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const r of rings) for (let i = 0; i < r.length; i += 2) { x0 = Math.min(x0, r[i]); x1 = Math.max(x1, r[i]); y0 = Math.min(y0, r[i + 1]); y1 = Math.max(y1, r[i + 1]); } return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; }
/** The interior point farthest from the region's own edge (and from `avoid` rings): where a dot or a tag sits. */
export function anchor(rings, avoid = []) {
  const b = bbox(rings); const step = Math.max(3, Math.min(b.w, b.h) / 40); let best = [b.x0 + b.w / 2, b.y0 + b.h / 2], bd = -1;
  for (let y = b.y0 + step / 2; y < b.y1; y += step) for (let x = b.x0 + step / 2; x < b.x1; x += step) {
    if (!inside(rings, x, y) || (avoid.length && inside(avoid, x, y))) continue;
    let d = edgeDist(rings, x, y); if (avoid.length) d = Math.min(d, edgeDist(avoid, x, y));
    if (d > bd) { bd = d; best = [x, y]; }
  }
  return { x: best[0], y: best[1], r: bd };
}
export function area(rings) { let a = 0; for (const r of rings) { let s = 0; for (let i = 0; i < r.length; i += 2) { const j = (i + 2) % r.length; s += r[i] * r[j + 1] - r[j] * r[i + 1]; } a += s / 2; } return Math.abs(a); }
/** Borders shared by two touching regions (maps): segments that appear in both, keyed 'a|b' with a < b. */
export function sharedEdges(p) {
  const key = (x0, y0, x1, y1) => { const a = `${x0.toFixed(0)},${y0.toFixed(0)}`, b = `${x1.toFixed(0)},${y1.toFixed(0)}`; return a < b ? `${a}|${b}` : `${b}|${a}`; };
  const seen = new Map(); const out = new Map();
  for (const r of p.regions) for (const ring of regionRings(p, r)) { const n = ring.length; for (let k = 0; k < n; k += 2) { const x0 = ring[k], y0 = ring[k + 1], x1 = ring[(k + 2) % n], y1 = ring[(k + 3) % n]; const kk = key(x0, y0, x1, y1); const prev = seen.get(kk); if (prev && prev.id !== r.id) { const pair = [prev.id, r.id].sort().join('|'); if (!out.has(pair)) out.set(pair, []); out.get(pair).push([x0, y0, x1, y1]); } else if (!prev) seen.set(kk, { id: r.id }); } }
  return out;
}
