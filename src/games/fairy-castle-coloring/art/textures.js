// The five baked tiles of the manuscript look (a port of docs/tools/textures.html, DESIGN.md section 6.3).
// Everything is baked once at mount. Nothing here is animated.
export const mulberry = (a) => () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Tileable value noise: bilinear with smoothstep, wraps at `size`. */
export function noiseField(size, cell, seed) {
  const R = mulberry(seed), n = size / cell, g = Array.from({ length: n * n }, () => R());
  const s = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const fx = (x / cell) % n, fy = (y / cell) % n, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
    const a = g[(y0 % n) * n + (x0 % n)], b = g[(y0 % n) * n + ((x0 + 1) % n)], c = g[((y0 + 1) % n) * n + (x0 % n)], d = g[((y0 + 1) % n) * n + ((x0 + 1) % n)];
    return (a * (1 - s(tx)) + b * s(tx)) * (1 - s(ty)) + (c * (1 - s(tx)) + d * s(tx)) * s(ty);
  };
}
export const fbm = (size, seed, cells = [64, 32, 16, 8], amps = [0.5, 0.3, 0.15, 0.05]) => {
  const f = cells.map((c, i) => noiseField(size, c, seed + i));
  return (x, y) => f.reduce((s, fn, i) => s + amps[i] * fn(x, y), 0);
};
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function tile(size, seed, shade) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d'); const img = x.createImageData(size, size); const R = mulberry(seed);
  for (let y = 0; y < size; y++) for (let xx = 0; xx < size; xx++) {
    const [r, g, b, a] = shade(xx, y, R); const i = (y * size + xx) * 4;
    img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b; img.data[i + 3] = a;
  }
  x.putImageData(img, 0, 0); return { c, x };
}

function vellumTile() {
  const f = fbm(256, 11); const base = hexRgb('#F4E8CC'), dark = hexRgb('#E3D0A0');
  const t = tile(256, 1, (x, y) => [...mix(base, dark, Math.max(0, (f(x, y) - 0.35) * 1.6)).map(Math.round), 255]);
  const R = mulberry(5); t.x.fillStyle = 'rgba(160,125,70,0.28)';
  for (let i = 0; i < 70; i++) { t.x.beginPath(); t.x.arc(R() * 256, R() * 256, 0.5 + R() * 1.1, 0, 7); t.x.fill(); }
  return t.c;
}
function goldTile() {
  const f = fbm(256, 21, [128, 32, 8, 4], [0.45, 0.3, 0.15, 0.1]);
  const stops = ['#7C4F0E', '#C98F26', '#F7E08A', '#D6A435', '#8A5A12'].map(hexRgb);
  const t = tile(256, 2, (x, y) => {
    const u = (0.5 + 0.5 * Math.sin(((x + y) / 256) * 6.2832 + (f(x, y) - 0.5) * 2.2)) * (stops.length - 1);
    const i = Math.floor(u), k = u - i;
    return [...mix(stops[i], stops[Math.min(i + 1, 4)], k).map(Math.round), 255];
  });
  const R = mulberry(9); t.x.lineWidth = 1;
  for (let i = 0; i < 46; i++) { const x = R() * 256, y = R() * 256, a = R() * 6.28, l = 6 + R() * 18; t.x.strokeStyle = `rgba(70,40,5,${0.14 + R() * 0.14})`; t.x.beginPath(); t.x.moveTo(x, y); t.x.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * 0.6); t.x.stroke(); }
  return t.c;
}
function lapisTile() {
  const f = fbm(256, 31, [64, 32, 16, 4], [0.4, 0.3, 0.2, 0.1]); const lo = hexRgb('#14286E'), hi = hexRgb('#3E63C9');
  const t = tile(256, 3, (x, y) => { const v = f(x, y) * 0.75 + 0.25 * (0.5 + 0.5 * Math.sin(((x + y) / 256) * 6.2832 * 2 + f(y, x) * 5)); return [...mix(lo, hi, Math.pow(v, 1.5)).map(Math.round), 255]; });
  const R = mulberry(13);
  for (let i = 0; i < 90; i++) { t.x.fillStyle = `rgba(255,214,110,${0.55 + R() * 0.4})`; t.x.fillRect(R() * 256, R() * 256, 1 + (R() < 0.2), 1 + (R() < 0.2)); }
  t.x.strokeStyle = 'rgba(235,240,255,0.22)'; t.x.lineWidth = 1.2;
  for (let v = 0; v < 2; v++) { t.x.beginPath(); let x = 40 + R() * 170, y = 30; t.x.moveTo(x, y); while (y < 220) { x += (R() - 0.5) * 24; y += 14; t.x.lineTo(x, y); } t.x.stroke(); }
  return t.c;
}
function malachiteTile() {
  const f = fbm(256, 41, [128, 64, 32, 16], [0.5, 0.3, 0.15, 0.05]); const cols = ['#145A3A', '#2E8B5B', '#62B98B', '#2E8B5B'].map(hexRgb);
  return tile(256, 4, (x, y) => { const w = Math.sin(f(x, y) * 17 * 3.1416); const u = (w * 0.5 + 0.5) * 3; const i = Math.floor(u) % 4, k = u - Math.floor(u); return [...mix(cols[i], cols[(i + 1) % 4], k).map(Math.round), 255]; }).c;
}
function grainTile() { return tile(256, 5, (x, y, R) => { const v = 232 + Math.floor(R() * 23); return [v, v - 2, v - 8, 255]; }).c; }

let baked = null;
/** Bake the tiles once. Returns canvases and (lazily) data URLs for CSS and for SVG strings. */
export function textures() {
  if (baked) return baked;
  if (typeof document === 'undefined') return { canvases: {}, urls: { vellum: '', gold: '', lapis: '', mal: '', grain: '' } };
  const canvases = { vellum: vellumTile(), gold: goldTile(), lapis: lapisTile(), mal: malachiteTile(), grain: grainTile() };
  const urls = {};
  for (const k of Object.keys(canvases)) { try { urls[k] = canvases[k].toDataURL('image/jpeg', 0.9); } catch { urls[k] = ''; } }
  baked = { canvases, urls };
  return baked;
}
/** Leaf seams: overlapping squares of gold leaf, a light edge then a dark edge, drawn per large gold shape. */
export function seamsSvg(x, y, w, h, seed = 4) {
  const R = mulberry(seed); let s = '';
  for (let sx = x + 40 + R() * 40; sx < x + w; sx += 90 + R() * 20) s += `<rect x="${sx.toFixed(1)}" y="${y}" width="1" height="${h}" fill="rgba(255,244,190,.5)"/><rect x="${(sx + 1).toFixed(1)}" y="${y}" width="1" height="${h}" fill="rgba(60,35,5,.3)"/>`;
  for (let sy = y + 40 + R() * 40; sy < y + h; sy += 90 + R() * 20) s += `<rect x="${x}" y="${sy.toFixed(1)}" width="${w}" height="1" fill="rgba(255,244,190,.5)"/><rect x="${x}" y="${(sy + 1).toFixed(1)}" width="${w}" height="1" fill="rgba(60,35,5,.3)"/>`;
  return s;
}
/** The shared <defs> for any SVG that uses the manuscript materials: tile patterns, gradients, the wobble filter. */
export function defsSvg(prefix = '') {
  const u = textures().urls; const p = (k, id = k) => `<pattern id="${prefix}t-${id}" width="256" height="256" patternUnits="userSpaceOnUse"><image href="${u[k]}" width="256" height="256"/></pattern>`;
  return `<defs>${p('vellum')}${p('gold')}${p('lapis')}${p('mal')}${p('grain')}<pattern id="${prefix}t-mal-s" width="256" height="256" patternUnits="userSpaceOnUse" patternTransform="scale(.42) rotate(8)"><image href="${u.mal}" width="256" height="256"/></pattern><pattern id="${prefix}t-lapis-s" width="256" height="256" patternUnits="userSpaceOnUse" patternTransform="scale(.5)"><image href="${u.lapis}" width="256" height="256"/></pattern>
<linearGradient id="${prefix}g-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8E7A0"/><stop offset=".45" stop-color="#D6A435"/><stop offset="1" stop-color="#8A5A12"/></linearGradient>
<linearGradient id="${prefix}g-shell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E6BC52"/><stop offset="1" stop-color="#C9972C"/></linearGradient>
<linearGradient id="${prefix}g-pearl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F1ECFA"/><stop offset="1" stop-color="#C9C2E2"/></linearGradient>
<linearGradient id="${prefix}g-glint" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFAD8" stop-opacity="0"/><stop offset=".5" stop-color="#FFFAD8" stop-opacity=".75"/><stop offset="1" stop-color="#FFFAD8" stop-opacity="0"/></linearGradient>
<filter id="${prefix}wob" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.6"/></filter>
</defs>`;
}
