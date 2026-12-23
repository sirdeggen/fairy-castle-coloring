// The painted backdrops, one function per scene. Each returns a complete SVG document string (viewBox = design box plus bleed),
// to be baked as an image once. No <text> inside: an SVG used as an image cannot see the page fonts (DESIGN.md 6.3 probe).
import { INK, f1, smooth, ridge, ground, quill, poly, star, mulberry } from './svg.js';
import { defsSvg } from './textures.js';
import { CHAPTER_VIEW } from './views.js';
import { BLEED, viewBox, bleedRect, sky, stars, sun, glowDefs, cloud, tree, fir, castle, frame, boxClip, mist, grainOverlay } from './parts.js';

const doc = (W, H, body, extraDefs = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox(W, H)}" preserveAspectRatio="xMidYMid slice">${defsSvg()}${boxClip(W, H)}<defs>${glowDefs()}${extraDefs}</defs>${body}</svg>`;
const bandFill = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
/** A hill: filled with a malachite (or other) tile under a shading gradient, ink keyline on top. */
function hill(pts, bottom, { tile = 'mal', base = '#1B6B49', shade = 'g-hill', alpha = 0.4, line = true, tint = null }) {
  const d = ground(pts, bottom);
  return `<path d="${d}" fill="${base}"/><path d="${d}" fill="url(#t-${tile}-s)" opacity="${alpha}"/>${tint ? `<path d="${d}" fill="${tint}"/>` : ''}<path d="${d}" fill="url(#${shade})"/>${line ? `<path d="${smooth(pts)}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="${smooth(pts)}" fill="none" stroke="#F8E7A0" stroke-width="2" opacity=".45" transform="translate(0 -2.6)"/>` : ''}`;
}
const tufts = (x0, x1, y0, y1, n, seed) => { const R = mulberry(seed); let s = ''; for (let i = 0; i < n; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), k = 0.7 + (y - y0) / (y1 - y0), c = R() < 0.5 ? '#0E3B27' : '#62B98B'; s += `<path d="M${f1(x - 5 * k)} ${f1(y)}q${f1(2 * k)} ${f1(-9 * k)} ${f1(5 * k)} ${f1(-12 * k)}M${f1(x)} ${f1(y)}q${f1(-1 * k)} ${f1(-11 * k)} ${f1(1 * k)} ${f1(-16 * k)}M${f1(x + 5 * k)} ${f1(y)}q${f1(-2 * k)} ${f1(-9 * k)} ${f1(-5 * k)} ${f1(-12 * k)}" stroke="${c}" stroke-width="${f1(1.8 * k)}" fill="none" stroke-linecap="round" opacity=".75"/>`; } return s; };
const flowers = (x0, x1, y0, y1, n, seed) => { const R = mulberry(seed); let s = ''; for (let i = 0; i < n; i++) { const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), c = ['#D6A435', '#D9381E', '#F7F1E3', '#F0765A'][Math.floor(R() * 4)], r = 2 + R() * 2.4; s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${c}" stroke="${INK}" stroke-width="1"/>`; } return s; };

/** The title picture: lapis night turning to dawn over Castle Larkspur on its hill. */
function title(W, H, portrait) {
  const b = bleedRect(W, H); const hz = portrait ? 410 : 430;
  const sx = portrait ? 130 : 250, sy = portrait ? hz - 14 : hz - 14, sr = portrait ? 52 : 60; // dawn: the sun sits on the horizon, half behind the far hills
  const cx = portrait ? 146 : 396, cy = portrait ? 478 : 462, cs = portrait ? 0.8 : 0.92;
  let s = '';
  s += `<g clip-path="url(#box)">`;
  s += sky(W, H, [[0, '#0C1A4A'], [0.2, '#14286E'], [0.34, '#33378C'], [0.43, '#6A4C9E'], [0.5, '#B27AAE'], [0.54, '#E698A0'], [0.58, '#F7B98A'], [0.62, '#F7D49A'], [1, '#F7D49A']]);
  s += stars(W, H, portrait ? 40 : 52, 11, { yMax: 0.2 });
  s += `<rect x="${f1(b.x)}" y="${f1(hz - 50)}" width="${f1(b.w)}" height="120" fill="url(#g-horizon)"/>`;
  s += sun(sx, sy, sr, { glow: '#FFC866' });
  s += cloud(portrait ? 380 : 640, portrait ? 170 : 120, 1.1, '#F6D9E0') + cloud(portrait ? 190 : 90, portrait ? 110 : 90, 0.7, '#EFCFE0') + cloud(portrait ? 560 : 860, portrait ? 320 : 250, 0.7, '#F9DDDC');
  s += [[portrait ? 300 : 560, portrait ? 250 : 210], [portrait ? 332 : 590, portrait ? 238 : 198]].map(([x, y]) => `<path d="M${x} ${y}q8 -9 16 0q8 -9 16 0" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`).join('');
  // far hills, mist, mid hills
  s += hill(ridge(b.x, b.x + b.w, hz - 20, 26, 5, 30), b.y + b.h, { tile: 'lapis', base: '#5B4C9A', shade: 'g-far', alpha: 0.35 });
  s += mist(b.x, b.x + b.w, hz + 16, 3, '#F7DDE0', 0.55);
  s += hill(ridge(b.x, b.x + b.w, hz + 38, 22, 9, 30), b.y + b.h, { base: '#256F4C', shade: 'g-mid', alpha: 0.2 });
  s += [0, 1, 2, 3, 4, 5].map((i) => fir(b.x + 60 + i * (b.w / 6) + (i % 2) * 30, hz + 60 + (i % 3) * 6, 0.34, '#145A3A')).join('');
  // the castle hill, drawn as one smooth mound with the castle on its crown
  const mound = portrait ? [[b.x, cy + 90], [-40, cy + 62], [70, cy + 30], [200, cy + 8], [420, cy + 4], [620, cy + 10], [740, cy + 40], [b.x + b.w, cy + 80]] : [[b.x, hz + 150], [100, hz + 120], [300, hz + 74], [440, cy + 10], [640, cy + 6], [860, hz + 90], [1000, hz + 130], [b.x + b.w, hz + 150]];
  s += hill(mound, b.y + b.h, { base: '#2A7D55', shade: 'g-hill', alpha: 0.18 });
  // the sun is low on the left: a long gold shaft over the grass, and the castle and the trees throw long shadows to the right
  s += `<path d="M${sx} ${hz - 10}L${b.x + b.w} ${hz + 140}L${b.x + b.w} ${H}L${sx + 120} ${H}Z" fill="url(#g-shaft2)" opacity=".5" style="mix-blend-mode:soft-light"/>`;
  s += `<path d="M${cx + 20} ${cy + 6}L${cx + 540 * cs} ${cy + 6}L${cx + 540 * cs + 260} ${cy + 46}L${cx + 20 + 90} ${cy + 46}Z" fill="#0C2A1E" opacity=".3"/>`;
  s += castle(cx, cy, cs);
  // the winding path to the gate
  const gx = cx + 280 * cs; const pathPts = portrait ? [[gx, cy + 2], [gx - 20, cy + 26], [gx + 70, cy + 70], [gx - 40, cy + 130], [gx - 120, cy + 200], [gx - 150, cy + 300]] : [[gx, cy + 2], [gx - 24, cy + 20], [gx - 110, cy + 50], [gx - 250, cy + 90], [gx - 360, cy + 150], [gx - 440, cy + 240], [gx - 520, cy + 330]];
  s += `<path d="${smooth(pathPts)}" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round" opacity=".5"/><path d="${smooth(pathPts)}" fill="none" stroke="#EAD7A8" stroke-width="22" stroke-linecap="round"/><path d="${smooth(pathPts)}" fill="none" stroke="#C9A66B" stroke-width="2" stroke-dasharray="4 14" stroke-linecap="round"/>`;
  s += [[cx + 20, cy + 40, 0.5, 21], [cx + 600 * cs, cy + 52, 0.6, 22], [cx + 560 * cs, cy + 18, 0.42, 23], [cx - 40, cy + 70, 0.62, 24]].map(([x, y, k, sd]) => tree(x, y, k, sd)).join('');
  // foreground hill with flowers
  const fg = ridge(b.x, b.x + b.w, portrait ? 700 : 640, 16, 13, 30);
  s += hill(fg, b.y + b.h, { base: '#145A3A', shade: 'g-fg', alpha: 0.16 });
  s += tufts(b.x, b.x + b.w, hz + 70, b.y + b.h - 30, portrait ? 150 : 170, 51) + flowers(b.x, b.x + b.w, (portrait ? 720 : 650), b.y + b.h - 60, portrait ? 60 : 70, 31);
  s += [[portrait ? 30 : 40, portrait ? 840 : 660, 0.9, 41], [portrait ? 730 : 990, portrait ? 760 : 640, 1, 42]].map(([x, y, k, sd]) => tree(x, y, k, sd, true)).join('');
  s += `</g>` + frame(W, H, { marg: { snail: null, rabbit: null, bird: portrait ? 0.5 : 0.58 } }); // the title has its own snail, bunny and bird
  s += grainOverlay(W, H, 0.28);
  const defs = `<linearGradient id="g-shaft2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFE2A0" stop-opacity=".95"/><stop offset="1" stop-color="#FFE2A0" stop-opacity="0"/></linearGradient>` + bandFill('g-horizon', 'rgba(255,200,102,0)', 'rgba(255,200,102,.35)') + bandFill('g-far', 'rgba(255,200,230,.28)', 'rgba(60,40,120,.45)') + bandFill('g-mid', 'rgba(247,185,138,.2)', 'rgba(8,60,40,.55)') + bandFill('g-hill', 'rgba(255,214,140,.38)', 'rgba(8,60,40,.45)') + bandFill('g-fg', 'rgba(255,240,170,.1)', 'rgba(5,40,28,.62)');
  return doc(W, H, s, defs);
}

export const SCENES = { title, ...CHAPTER_VIEW };
/** The SVG text of a scene for a given orientation. */
export function sceneSvg(id, portrait) { const W = portrait ? 768 : 1024, H = portrait ? 1024 : 768; return (SCENES[id] || SCENES.title)(W, H, portrait); }

// ---- baking: SVG text -> Blob URL -> decoded image, cached per scene and orientation; at most one stays alive
const cache = new Map();
export function bakeScene(id, portrait) {
  const key = `${id}:${portrait ? 'p' : 'l'}`; if (cache.has(key)) return cache.get(key);
  for (const [k, v] of cache) { if (k !== key) { v.then((u) => URL.revokeObjectURL(u)).catch(() => {}); cache.delete(k); } }
  const url = URL.createObjectURL(new Blob([sceneSvg(id, portrait)], { type: 'image/svg+xml' }));
  const p = new Promise((resolve, reject) => { const img = new Image(); img.onload = () => resolve(url); img.onerror = () => reject(new Error('scene bake failed: ' + id)); img.src = url; });
  cache.set(key, p); return p;
}
