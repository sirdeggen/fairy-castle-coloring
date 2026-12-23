// Small helpers for drawing in SVG strings: seeded noise, ink lines with a doubled quill edge, wobbly paths.
import { mulberry } from './textures.js';
export { mulberry };
export const INK = '#2B1D14';
export const f1 = (n) => Math.round(n * 10) / 10;
export const attrs = (o) => Object.entries(o).filter(([, v]) => v !== undefined && v !== null && v !== false).map(([k, v]) => `${k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())}="${v}"`).join(' ');

/** Smooth closed or open path through points (Catmull-Rom to cubic). */
export function smooth(pts, closed = false) {
  const n = pts.length; if (n < 3) return `M${pts.map((p) => p.join(' ')).join('L')}`;
  const P = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    d += `C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d + (closed ? 'Z' : '');
}
/** A ridge line from x0 to x1: a base height plus seeded waves, returned as points. */
export function ridge(x0, x1, y, amp, seed, step = 40, waves = [[0.011, 1], [0.027, 0.45], [0.061, 0.2]]) {
  const R = mulberry(seed); const ph = waves.map(() => R() * 6.28); const pts = [];
  for (let x = x0; x <= x1 + step; x += step) { let v = 0; waves.forEach(([fq, a], i) => { v += Math.sin(x * fq + ph[i]) * a; }); pts.push([x, y + v * amp]); }
  return pts;
}
export const ground = (pts, bottom) => `${smooth(pts)}L${f1(pts[pts.length - 1][0])} ${bottom}L${f1(pts[0][0])} ${bottom}Z`;
/** Ink outline in two strokes: a thick quill line and a thin doubled edge shifted by a little. */
export function quill(d, { w = 2.4, color = INK, fill = 'none', dx = 0.6 } = {}) {
  return `<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${w}" stroke-opacity=".9" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" transform="translate(${dx} ${dx})" fill="none" stroke="${color}" stroke-width="${f1(w / 2)}" stroke-opacity=".5" stroke-linejoin="round" stroke-linecap="round"/>`;
}
/** Wobbly polygon path from points: each vertex nudged by seeded noise (plus or minus amt). */
export function wobble(pts, seed = 1, amt = 0.7) {
  const R = mulberry(seed); return pts.map(([x, y]) => [x + (R() - 0.5) * 2 * amt, y + (R() - 0.5) * 2 * amt]);
}
export const poly = (pts) => `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}Z`;
export const circlePts = (cx, cy, r, n = 28, from = 0, to = Math.PI * 2) => Array.from({ length: n + (to - from < 6.28 ? 1 : 0) }, (_, k) => { const a = from + ((to - from) * k) / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
export function star(cx, cy, r, inner = r * 0.42, n = 4, rot = 0) {
  const pts = []; for (let i = 0; i < n * 2; i++) { const a = rot - Math.PI / 2 + (i * Math.PI) / n, rr = i % 2 ? inner : r; pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); } return poly(pts);
}
/** Crenellations along the top of a wall from x to x+w at y: merlons of width m. */
export function crenel(x, y, w, m = 12, h = 10) {
  let d = `M${x} ${y}`; const n = Math.max(1, Math.floor(w / (m * 2)));
  const step = w / (n * 2 + 1);
  for (let i = 0; i < n * 2 + 1; i++) { const a = x + i * step, b = a + step; d += i % 2 === 0 ? `L${f1(a)} ${y - h}L${f1(b)} ${y - h}L${f1(b)} ${y}` : `L${f1(b)} ${y}`; }
  return d;
}
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
