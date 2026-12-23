// Reference colour model for Fairy Castle Coloring. The game's src/games/fairy-castle-coloring/mix.js is a port of this file.
// A recipe is five drop counts [V, O, L, C, K]: vermilion, ochre, lapis, chalk, soot. Colour depends on ratios, not on drop totals.
export const POTS = { V: 0, O: 1, L: 2, C: 3, K: 4 };
export const CAP = 8; // drops in a shell
const CORNER = { // RYB cube corners as [r,y,b] -> sRGB. Red is vermilion, yellow is ochre, blue is lapis.
  '000': [247, 241, 227], '100': [217, 56, 30], '010': [227, 172, 30], '001': [31, 63, 168],
  '110': [225, 115, 28], '101': [112, 45, 110], '011': [62, 125, 66], '111': [86, 55, 40],
};
const WHITE = [247, 241, 227]; const SOOT = [35, 31, 28];
// OKLab keeps blue blue when it is made paler
const sl = (x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; };
const gm = (x) => Math.round(255 * Math.max(0, Math.min(1, x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055)));
function toOk([r, g, b]) { const R = sl(r), G = sl(g), B = sl(b);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B), m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B), s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; }
function fromOk([L, a, b]) { const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [gm(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s), gm(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s), gm(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s)]; }
// chalk lightens and keeps some of the colour; soot darkens and dulls it
const tint = (rgb, t) => { const o = toOk(rgb), w = toOk(WHITE), k = 1 - 0.45 * t; return fromOk([o[0] + (w[0] - o[0]) * t, o[1] * k, o[2] * k]); };
const shade = (rgb, t) => { const o = toOk(rgb), s = toOk(SOOT), k = 1 - 0.35 * t; return fromOk([o[0] + (s[0] - o[0]) * t, o[1] * k, o[2] * k]); };
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export function mixRGB([v, o, l, c, k]) {
  const np = v + o + l; let base;
  if (np > 0) {
    const m = Math.max(v, o, l); const f = [v / m, o / m, l / m]; base = [0, 0, 0];
    for (let i = 0; i < 8; i++) {
      const bits = [(i >> 2) & 1, (i >> 1) & 1, i & 1];
      const w = bits.reduce((p, bit, j) => p * (bit ? f[j] : 1 - f[j]), 1);
      const col = CORNER[bits.join('')]; for (let j = 0; j < 3; j++) base[j] += w * col[j];
    }
    base = tint(base, c / (c + np));
    base = shade(base, k / (k + np + c));
  } else if (c + k > 0) base = lerp(WHITE, SOOT, k / (k + c)); else base = [235, 228, 212];
  return base.map((x) => Math.round(x));
}
export const hex = (rgb) => '#' + rgb.map((x) => x.toString(16).padStart(2, '0')).join('');
export function toLab([r, g, b]) {
  const lin = [r, g, b].map((x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  const X = (0.4124 * lin[0] + 0.3576 * lin[1] + 0.1805 * lin[2]) / 0.95047;
  const Y = 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
  const Z = (0.0193 * lin[0] + 0.1192 * lin[1] + 0.9505 * lin[2]) / 1.08883;
  const f = (t) => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}
export const dE = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const labOf = (recipe) => toLab(mixRGB(recipe));
// warmth: positive towards red/orange/yellow, negative towards blue/violet/green
export const warmth = (lab) => (lab[1] + lab[2]) * 0.7 / 60;
export const hueDeg = (lab) => ((Math.atan2(lab[2], lab[1]) * 180) / Math.PI + 360) % 360;
// farness: how far back a colour sits in a landscape (cooler and paler is farther), 0..1
export const farness = (lab) => { const w = Math.max(-1, Math.min(1, warmth(lab))); return 0.55 * ((1 - w) / 2) + 0.45 * Math.min(1, lab[0] / 100); };
export const TOL = 9; // match tolerance in CIE76 units
export const MARGIN = 0.12; // farness steps between layers
export function allRecipes(pots, cap = CAP) {
  const idx = pots.map((p) => POTS[p]); const out = []; const rec = (i, left, cur) => {
    if (i === idx.length) { if (cur.some((x) => x)) out.push(cur.slice()); return; }
    for (let n = 0; n <= left; n++) { cur[idx[i]] = n; rec(i + 1, left - n, cur); } cur[idx[i]] = 0;
  }; rec(0, cap, [0, 0, 0, 0, 0]); return out;
}
// distinct normalised recipes (ratio classes), smallest representative first
export function classes(pots, cap = CAP) {
  const g = (a, b) => (b ? g(b, a % b) : a); const seen = new Map();
  for (const r of allRecipes(pots, cap)) {
    const d = r.reduce((p, x) => g(p, x), 0); const key = r.map((x) => x / d).join(',');
    const tot = r.reduce((p, x) => p + x, 0); const cur = seen.get(key); if (!cur || tot < cur.tot) seen.set(key, { r, tot });
  }
  return [...seen.values()].map((x) => x.r);
}
