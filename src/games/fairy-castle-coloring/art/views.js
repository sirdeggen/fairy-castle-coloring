// The scriptorium and the view from it, one picture per chapter (DESIGN.md 6.5 "Chapter views"): same room, different place, hour and weather.
// Wall, arcade and window show the view; the desk is lapis leather with gold tooling; the left strip is the floor where Audrey stands.
import { INK, f1, smooth, ridge, ground, poly, star, mulberry } from './svg.js';
import { defsSvg } from './textures.js';
import { viewBox, bleedRect, sky, stars, sun, glowDefs, cloud, tree, fir, tower, boxClip, grainOverlay, vineLine, castle, mist } from './parts.js';

const CH = {
  1: { name: 'dawn', sky: [[0, '#6A4C9E'], [0.4, '#C98AB0'], [0.7, '#F0A58A'], [1, '#F7D49A']], far: '#8F79B8', near: '#3E7F6A', wall: ['#E8D9C0', '#BFA98A', '#7F6EA6'], glow: '#FFC866' },
  2: { name: 'rain', sky: [[0, '#7D8E98'], [0.5, '#9FB0B8'], [1, '#CFD8D4']], far: '#7C9A9A', near: '#2E8B5B', wall: ['#DCD8C8', '#B3AE9A', '#6C7F8C'], glow: '#F7D49A' },
  3: { name: 'noon', sky: [[0, '#2C63C8'], [0.6, '#5E92E0'], [1, '#A9CCF2']], far: '#7A9CCB', near: '#4E9A4A', wall: ['#F6EAC8', '#D9BF84', '#B58B64'], glow: '#FFF3B0' },
  4: { name: 'late', sky: [[0, '#5B3E8E'], [0.5, '#D98A6A'], [1, '#F5C26A']], far: '#7C5A8C', near: '#5E7A4A', wall: ['#EBD3A8', '#C79A66', '#7A5C9A'], glow: '#FFB65C' },
  5: { name: 'hall', sky: [[0, '#14286E'], [0.6, '#3A4FA0'], [1, '#7E8FC8']], far: '#8C9AC8', near: '#DCE8FF', wall: ['#C89A74', '#8E5E40', '#4A2E2A'], glow: '#FFC866' },
  6: { name: 'night', sky: [[0, '#0C1A4A'], [0.5, '#14286E'], [1, '#3B3E96']], far: '#2A3A86', near: '#1B2C6B', wall: ['#8E9AC8', '#5E6CA8', '#2A3470'], glow: '#F8E7A0' },
};
const wallStone = (W, H, c, seed = 3) => {
  const b = bleedRect(W, H); const R = mulberry(seed); let s = `<rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" fill="${c[1]}"/>`;
  for (let y = b.y, row = 0; y < b.y + b.h; y += 38, row++) { for (let x = b.x - (row % 2) * 40; x < b.x + b.w; x += 80) { const sh = R(); s += `<rect x="${f1(x + 1)}" y="${f1(y + 1)}" width="78" height="36" rx="3" fill="${sh < 0.5 ? c[0] : c[1]}" opacity="${f1(0.35 + sh * 0.5)}" stroke="${INK}" stroke-opacity=".22" stroke-width="1.4"/>`; } }
  return s;
};
/** The painted landscape through an opening: x, y, w, h; clipped by the caller. */
function landscape(n, x, y, w, h, seed) {
  const c = CH[n]; const id = `lv${n}${seed}`; let s = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y}" x2="0" y2="${y + h}">${c.sky.map(([o, col]) => `<stop offset="${o}" stop-color="${col}"/>`).join('')}</linearGradient><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`;
  if (n === 6 || n === 5) s += stars(w + 200, h + 200, 26, seed + 1, { yMax: 0.9 }).replace(/<(circle cx|path d)="([^"]*)"/g, (m) => m);
  if (n === 6) s += sun(x + w * 0.72, y + h * 0.3, Math.min(w, h) * 0.12, { moon: true });
  if (n === 1 || n === 4) s += sun(x + w * 0.25, y + h * 0.7, Math.min(w, h) * 0.14, { glow: c.glow });
  if (n === 3) s += cloud(x + w * 0.1, y + h * 0.35, 0.6) + cloud(x + w * 0.6, y + h * 0.2, 0.5);
  if (n === 2) s += cloud(x + w * 0.05, y + h * 0.3, 0.7, '#CFD8DC') + cloud(x + w * 0.55, y + h * 0.18, 0.6, '#B9C6CC');
  const far = ridge(x - 40, x + w + 40, y + h * 0.66, h * 0.05, seed + 3, 30);
  s += `<path d="${ground(far, y + h + 4)}" fill="${c.far}" stroke="${INK}" stroke-width="2"/>`;
  s += mist(x, x + w, y + h * 0.72, seed, '#F7F1E3', 0.35);
  const near = ridge(x - 40, x + w + 40, y + h * 0.8, h * 0.05, seed + 5, 30);
  s += `<path d="${ground(near, y + h + 4)}" fill="${c.near}" stroke="${INK}" stroke-width="2"/>`;
  if (n === 3) s += tower({ x: x + w * 0.62, w: 34, top: y + h * 0.5, base: y + h * 0.86, roof: 'cone', roofH: 34, seed: 2 });
  if (n === 6) for (let k = 0; k < 5; k++) { const hx = x + 8 + k * (w / 5), hy = y + h * 0.84; s += `<path d="M${hx} ${hy}h18v-14l-9 -9l-9 9z" fill="#1B2C6B" stroke="${INK}" stroke-width="1.6"/><rect x="${hx + 6}" y="${hy - 9}" width="5" height="6" fill="#FFC866"/>`; }
  if (n === 4 || n === 1) s += fir(x + w * 0.85, y + h * 0.88, 0.5, '#145A3A') + tree(x + w * 0.1, y + h * 0.9, 0.5, seed + 2);
  if (n === 2) for (let k = 0; k < 18; k++) { const rx = x + (k * 37 + seed * 11) % w, ry = y + (k * 53) % (h * 0.8); s += `<path d="M${rx} ${ry}l-5 14" stroke="#EDF3F5" stroke-width="1.4" opacity=".55"/>`; }
  if (n === 5) for (let k = 0; k < 24; k++) { const rx = x + (k * 41 + seed * 7) % w, ry = y + (k * 29) % (h * 0.9); s += `<circle cx="${rx}" cy="${ry}" r="2.2" fill="#fff" opacity=".8"/>`; }
  return s;
}
const arch = (x, y, w, h) => `M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z`;
/** The scriptorium for chapter n in the landscape or portrait box. */
export function desk(n, W, H, portrait) {
  const c = CH[n]; const b = bleedRect(W, H); let s = ''; let defs = '';
  s += wallStone(W, H, c.wall, n);
  // shade the wall toward the lit side
  s += `<rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" fill="url(#g-wall)"/>`;
  const openings = portrait ? [[34, 18, 200, 150], [284, 18, 200, 150], [534, 18, 200, 150]] : [[12, 56, 118, 330], [168, 12, 160, 100], [368, 12, 160, 100], [568, 12, 160, 100]];
  openings.forEach(([x, y, w, h], i) => {
    const id = `op${i}`; defs += `<clipPath id="${id}"><path d="${arch(x, y, w, h)}"/></clipPath>`;
    s += `<path d="${arch(x - 10, y - 10, w + 20, h + 14)}" fill="${c.wall[0]}" stroke="${INK}" stroke-width="3"/><g clip-path="url(#${id})">${landscape(n, x, y, w, h, 10 + i)}</g><path d="${arch(x, y, w, h)}" fill="none" stroke="${INK}" stroke-width="3"/><path d="${arch(x - 5, y - 5, w + 10, h + 8)}" fill="none" stroke="url(#t-gold)" stroke-width="4"/>`;
    s += `<path d="M${x + w / 2 - 8} ${y - 12}h16l-8 -12z" fill="url(#t-gold)" stroke="${INK}" stroke-width="1.6"/>`;
  });
  if (!portrait) { // floor in the left strip, with a woven rug
    const fy = 650; s += `<rect x="${f1(b.x)}" y="${fy}" width="${140 - b.x}" height="${f1(b.y + b.h - fy)}" fill="#8A5A3A"/>`;
    for (let k = 0; k < 8; k++) for (let m = 0; m < 4; m++) s += `<path d="M${-40 + m * 80 + (k % 2) * 40} ${fy + k * 22}l40 0l40 22l-40 0z" fill="${(k + m) % 2 ? '#D9B880' : '#B98A5A'}" stroke="${INK}" stroke-opacity=".35" stroke-width="1.2" opacity=".9"/>`;
  }
  // the desk: lapis leather, gold tooling, studs
  const dx = portrait ? b.x : 140, dy = portrait ? 104 : 100, dw = (portrait ? b.x + b.w : b.x + b.w) - dx, dh = b.y + b.h - dy;
  s += `<rect x="${dx - 8}" y="${dy + 8}" width="${f1(dw + 8)}" height="${f1(dh)}" fill="#000" opacity=".3"/><rect x="${dx}" y="${dy}" width="${f1(dw)}" height="${f1(dh)}" fill="url(#t-lapis)" stroke="${INK}" stroke-width="3"/>`;
  s += `<rect x="${dx + 8}" y="${dy + 8}" width="${f1(dw - 8)}" height="${f1(dh - 16)}" fill="none" stroke="url(#t-gold)" stroke-width="3"/><rect x="${dx + 16}" y="${dy + 16}" width="${f1(dw - 24)}" height="${f1(dh - 32)}" fill="none" stroke="url(#t-gold)" stroke-width="1.6" opacity=".8"/>`;
  for (let x = dx + 28; x < b.x + b.w - 10; x += 36) s += `<circle cx="${x}" cy="${dy + 12}" r="3" fill="url(#t-gold)" stroke="${INK}" stroke-width="1"/>`;
  // a gold vine line along the desk's edge
  s += vineLine(dx + 40, dy + 26, Math.min(W - 40, dx + 500), dy + 26).replace(/stroke-width="5.4"/g, 'stroke-width="4"');
  const gdefs = `<linearGradient id="g-wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.glow}" stop-opacity=".25"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0C1A4A" stop-opacity=".35"/></linearGradient>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox(W, H)}" preserveAspectRatio="xMidYMid slice">${defsSvg()}<defs>${glowDefs(c.glow)}${gdefs}${defs}</defs>${s}${grainOverlay(W, H, 0.3)}</svg>`;
}
export const CHAPTER_VIEW = Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`desk${n}`, (W, H, portrait) => desk(n, W, H, portrait)]));
