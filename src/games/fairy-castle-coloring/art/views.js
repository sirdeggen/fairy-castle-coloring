// The scriptorium and the view from it, one picture per chapter (DESIGN.md 6.5 "Chapter views"): same room, different place, hour and weather.
// Wall, arcade and window show the view; the desk is lapis leather with gold tooling; the left strip is the floor where Audrey stands.
import { INK, f1, smooth, ridge, ground, poly, star, mulberry } from './svg.js';
import { defsSvg } from './textures.js';
import { DESK } from '../layout.js';
import { rainGarden, weaversHall } from './places.js';
import { woodTop, slopeBoard, deskDefs } from './scriptorium.js';
import { viewBox, bleedRect, sky, stars, sun, glowDefs, cloud, tree, fir, tower, boxClip, grainOverlay, vineLine, castle, mist, frame } from './parts.js';

const CH = {
  1: { name: 'dawn', sky: [[0, '#6A4C9E'], [0.4, '#C98AB0'], [0.7, '#F0A58A'], [1, '#F7D49A']], far: '#8F79B8', near: '#3E7F6A', wall: ['#E8D9C0', '#BFA98A', '#7F6EA6'], glow: '#FFC866' },
  2: { name: 'rain', sky: [[0, '#7D8E98'], [0.5, '#9FB0B8'], [1, '#CFD8D4']], far: '#7C9A9A', near: '#2E8B5B', wall: ['#DCD8C8', '#B3AE9A', '#6C7F8C'], glow: '#F7D49A' },
  3: { name: 'noon', sky: [[0, '#2C63C8'], [0.6, '#5E92E0'], [1, '#A9CCF2']], far: '#7A9CCB', near: '#4E9A4A', wall: ['#F6EAC8', '#D9BF84', '#B58B64'], glow: '#FFF3B0' },
  4: { name: 'late', sky: [[0, '#5B3E8E'], [0.5, '#D98A6A'], [1, '#F5C26A']], far: '#7C5A8C', near: '#5E7A4A', wall: ['#EBD3A8', '#C79A66', '#7A5C9A'], glow: '#FFB65C' },
  5: { name: 'hall', sky: [[0, '#14286E'], [0.6, '#3A4FA0'], [1, '#7E8FC8']], far: '#8C9AC8', near: '#DCE8FF', wall: ['#C89A74', '#8E5E40', '#4A2E2A'], glow: '#FFC866' },
  6: { name: 'night', sky: [[0, '#0C1A4A'], [0.5, '#14286E'], [1, '#3B3E96']], far: '#2A3A86', near: '#1B2C6B', wall: ['#8E9AC8', '#5E6CA8', '#2A3470'], glow: '#F8E7A0' },
};
export const wallStone = (W, H, c, seed = 3) => {
  const b = bleedRect(W, H); const R = mulberry(seed); let s = `<rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" fill="${c[1]}"/>`;
  for (let y = b.y, row = 0; y < b.y + b.h; y += 38, row++) { for (let x = b.x - (row % 2) * 40; x < b.x + b.w; x += 80) { const sh = R(); s += `<rect x="${f1(x + 1)}" y="${f1(y + 1)}" width="78" height="36" rx="3" fill="${sh < 0.5 ? c[0] : c[1]}" opacity="${f1(0.35 + sh * 0.5)}" stroke="${INK}" stroke-opacity=".22" stroke-width="1.4"/>`; } }
  return s;
};
const LAPIS = { 1: ['#2B3A86', '#1B2662'], 2: ['#27426E', '#182E52'], 3: ['#2149B0', '#14307C'], 4: ['#37337F', '#221F5E'], 5: ['#1D2D6C', '#111C4C'], 6: ['#122255', '#0A1438'] };
/** The scriptorium's wall: lapis plaster in the hour's tone, a gold-leaf lozenge diaper with a quatrefoil in each lozenge, a gilded cornice. */
function lapisWall(W, H, n) {
  const b = bleedRect(W, H); const [hi, lo] = LAPIS[n]; const id = `dp${n}`;
  return `<defs><linearGradient id="lw${n}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></linearGradient><pattern id="${id}" width="64" height="64" patternUnits="userSpaceOnUse"><path d="M32 0L64 32L32 64L0 32Z" fill="none" stroke="#E3B84A" stroke-width="2" opacity=".62"/><path d="M32 12L52 32L32 52L12 32Z" fill="none" stroke="#E3B84A" stroke-width="1" opacity=".35"/><g fill="#F1CD6A" opacity=".8"><circle cx="32" cy="32" r="3.6"/><circle cx="32" cy="23" r="2.6"/><circle cx="41" cy="32" r="2.6"/><circle cx="32" cy="41" r="2.6"/><circle cx="23" cy="32" r="2.6"/></g><g fill="#E3B84A" opacity=".55"><circle cx="0" cy="0" r="2.4"/><circle cx="64" cy="0" r="2.4"/><circle cx="0" cy="64" r="2.4"/><circle cx="64" cy="64" r="2.4"/></g></pattern></defs>`
    + `<rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" fill="url(#lw${n})"/><rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" fill="url(#${id})"/><rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" fill="url(#t-grain)" opacity=".22" style="mix-blend-mode:multiply"/>`
    + `<rect x="${f1(b.x)}" y="94" width="${f1(b.w)}" height="12" fill="url(#t-gold)" stroke="${INK}" stroke-width="2.6"/><path d="M${f1(b.x)} 108H${f1(b.x + b.w)}" stroke="${INK}" stroke-width="2" opacity=".55"/>`;
}
/** The roundel hung on the wall above the desk: a gold-rimmed lapis disc with the chapter's own object (crook, can, pennant, lamp, thread, bell). */
function roundel(n, cx, cy) {
  const g = 'fill="url(#t-gold)" stroke="#2B1D14" stroke-width="2.6" stroke-linejoin="round"';
  const art = {
    1: `<path d="M-10 36V-8Q-10 -30 8 -30Q26 -30 26 -14Q26 -4 18 0" fill="none" stroke="#2B1D14" stroke-width="12" stroke-linecap="round"/><path d="M-10 36V-8Q-10 -30 8 -30Q26 -30 26 -14Q26 -4 18 0" fill="none" stroke="#E3B84A" stroke-width="6" stroke-linecap="round"/>`,
    2: `<path d="M-24 -8H14L18 28H-20Z" ${g}/><path d="M14 4L36 -16" stroke="#2B1D14" stroke-width="9" stroke-linecap="round"/><path d="M14 4L36 -16" stroke="#E3B84A" stroke-width="4" stroke-linecap="round"/><path d="M-24 -4Q-38 -4 -36 10" fill="none" stroke="#2B1D14" stroke-width="5"/><path d="M36 -16l8 -6l-2 14z" ${g}/><path d="M-12 -8Q-4 -22 8 -8" fill="none" stroke="#2B1D14" stroke-width="5"/>`,
    3: `<path d="M-14 38V-32" stroke="#2B1D14" stroke-width="7" stroke-linecap="round"/><path d="M-12 -30H30L20 -16L30 -2H-12Z" fill="#D9381E" stroke="#2B1D14" stroke-width="2.6" stroke-linejoin="round"/><circle cx="-14" cy="-34" r="5" ${g}/>`,
    4: `<path d="M0 -38V-24" stroke="#2B1D14" stroke-width="4"/><path d="M-14 -24H14L18 -4Q18 14 0 18Q-18 14 -18 -4Z" ${g}/><path d="M0 -12Q-8 0 0 8Q8 0 0 -12Z" fill="#FF9A3C" stroke="#2B1D14" stroke-width="2"/><path d="M-12 22H12" stroke="#2B1D14" stroke-width="4" stroke-linecap="round"/>`,
    5: `<rect x="-22" y="-26" width="44" height="8" rx="3" ${g}/><rect x="-22" y="18" width="44" height="8" rx="3" ${g}/><rect x="-16" y="-18" width="32" height="36" fill="#D9381E" stroke="#2B1D14" stroke-width="2.6"/><path d="M-16 -8H16M-16 2H16M-16 12H16" stroke="#7A130A" stroke-width="2"/><path d="M16 12Q34 14 30 30" fill="none" stroke="#D9381E" stroke-width="3"/>`,
    6: `<path d="M-26 22Q-26 -8 -10 -20Q0 -28 10 -20Q26 -8 26 22Z" ${g}/><path d="M-30 22H30" stroke="#2B1D14" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="30" r="6" ${g}/><path d="M0 -20V-34" stroke="#2B1D14" stroke-width="5"/>`,
  }[n];
  return `<g transform="translate(${cx} ${cy})"><path d="M-30 -52L0 -14L30 -52" fill="none" stroke="#2B1D14" stroke-width="3"/><ellipse cx="3" cy="48" rx="46" ry="6" fill="#000" opacity=".25"/><circle r="46" fill="url(#t-gold)" stroke="#2B1D14" stroke-width="3.4"/><circle r="38" fill="#14287A" stroke="#2B1D14" stroke-width="2.4"/><circle r="38" fill="url(#t-lapis)" opacity=".6"/><g transform="scale(.8) translate(0 2)">${art}</g></g>`;
}
/** The painted landscape through an opening: x, y, w, h; clipped by the caller. */
function landscape(n, x, y, w, h, seed) {
  const c = CH[n]; const id = `lv${n}${seed}`; let s = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${y}" x2="0" y2="${y + h}">${c.sky.map(([o, col]) => `<stop offset="${o}" stop-color="${col}"/>`).join('')}</linearGradient><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${id})"/>`;
  if (n === 6 || n === 5) s += stars(w + 200, h + 200, 26, seed + 1, { yMax: 0.9 }).replace(/<(circle cx|path d)="([^"]*)"/g, (m) => m);
  if (n === 6) s += sun(x + w * 0.72, y + h * 0.36, Math.min(w, h) * 0.12, { moon: true });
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
/** The scriptorium for chapter n in the landscape or portrait box: a clean wall at the top (the seals sit on it), the view through the windows,
 *  and below it a writing desk of wood with the slanted board that the leaf is pinned to. The tray, props and pots are drawn by the desk itself. */
export function desk(n, W, H, portrait) {
  const c = CH[n]; const b = bleedRect(W, H); let s = ''; let defs = '';
  s += lapisWall(W, H, n);
  s += `<rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" fill="url(#g-wall)"/>`;
  // one tall window over Audrey; the middle of the wall carries the chapter's roundel (no half-hidden windows behind the seals)
  const openings = portrait ? [] : [[14, 132, 114, 258]];
  if (!portrait) s += roundel(n, 488, 52);
  openings.forEach(([x, y, w, h], i) => {
    const id = `op${i}`; defs += `<clipPath id="${id}"><path d="${arch(x, y, w, h)}"/></clipPath>`;
    s += `<path d="${arch(x - 10, y - 10, w + 20, h + 14)}" fill="#101C55" stroke="${INK}" stroke-width="3"/><g clip-path="url(#${id})">${landscape(n, x, y, w, h, 10 + i)}</g><path d="${arch(x, y, w, h)}" fill="none" stroke="${INK}" stroke-width="3"/><path d="${arch(x - 5, y - 5, w + 10, h + 8)}" fill="none" stroke="url(#t-gold)" stroke-width="4"/>`;
    s += `<path d="M${x + w / 2} ${y} V${y + h}M${x} ${y + h * 0.5}H${x + w}" stroke="${INK}" stroke-width="3" opacity=".75"/>`;
  });
  if (portrait) { // a gilded rail along the wall and a row of small lapis pennants, so the band reads as a wall and not as empty space
    s += `<rect x="${f1(b.x)}" y="88" width="${f1(b.w)}" height="14" fill="url(#t-lapis)" stroke="${INK}" stroke-width="2.6"/><path d="M${f1(b.x)} 94H${f1(b.x + b.w)}" stroke="url(#t-gold)" stroke-width="3"/>`;
    for (let x = 30; x < W; x += 62) s += `<path d="M${x} 102V122L${x + 18} 112L${x + 36} 122V102Z" fill="${(x / 62) % 2 < 1 ? '#D9381E' : '#1F3FA8'}" stroke="${INK}" stroke-width="2" opacity=".9"/>`;
  } else { // the floor in the left strip, with a woven rug
    const fy = 650; s += `<rect x="${f1(b.x)}" y="${fy}" width="${140 - b.x}" height="${f1(b.y + b.h - fy)}" fill="#1C2358"/><path d="M${f1(b.x)} ${fy}H140" stroke="url(#t-gold)" stroke-width="5"/><path d="M${f1(b.x)} ${fy}H140" stroke="${INK}" stroke-width="1.4" opacity=".7"/>`;
    for (let k = 0; k < 6; k++) for (let m = 0; m < 4; m++) s += `<path d="M${-40 + m * 80 + (k % 2) * 40} ${fy + 6 + k * 22}l40 0l40 22l-40 0z" fill="${(k + m) % 2 ? '#3A4488' : '#2A3270'}" stroke="#D6A435" stroke-opacity=".6" stroke-width="1.4"/>`;
  }
  // the desk: a wooden top, with the slanted board under the leaf
  const dx = portrait ? b.x : 140, dy = portrait ? 104 : 104;
  s += woodTop(dx, dy, b.x + b.w - dx, b.y + b.h - dy, n);
  if (!portrait) s += `<path d="M140 104V${f1(b.y + b.h)}" stroke="${INK}" stroke-width="3.4"/><path d="M144 108V${f1(b.y + b.h)}" stroke="#fff" stroke-opacity=".12" stroke-width="2"/>`;
  s += slopeBoard(DESK[portrait ? 'portrait' : 'landscape'].leaf, n);
  // the light from the window falls across the desk in the hour's colour
  s += `<path d="M${portrait ? 120 : 330} ${dy}L${portrait ? 520 : 760} ${dy}L${portrait ? 760 : 1000} ${H}L${portrait ? 200 : 520} ${H}Z" fill="url(#g-beam)" style="mix-blend-mode:soft-light"/>`;
  const gdefs = `<linearGradient id="g-wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.glow}" stop-opacity=".25"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0C1A4A" stop-opacity=".35"/></linearGradient><linearGradient id="g-beam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.glow}" stop-opacity=".9"/><stop offset="1" stop-color="${c.glow}" stop-opacity="0"/></linearGradient>${deskDefs}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox(W, H)}" preserveAspectRatio="xMidYMid slice">${defsSvg()}<defs>${glowDefs(c.glow)}${gdefs}${defs}</defs>${s}${grainOverlay(W, H, 0.3)}</svg>`;
}
export const CHAPTER_VIEW = Object.fromEntries([1, 2, 3, 4, 5, 6].map((n) => [`desk${n}`, (W, H, portrait) => desk(n, W, H, portrait)]));

// ---------- full-bleed chapter views (chapter cards) and the room (gift, rest, choices, rituals, the Book)
const stoneArch = (x, y, w, h, fill = '#D8BE88') => `<path d="M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z" fill="${fill}" stroke="${INK}" stroke-width="3"/>`;
/** The place of the chapter, full bleed, with its own foreground. */
/** The middle ground of the first morning: a drystone wall running down the hill, a hurdle fold with its gate, a sheep path and the flock. */
function hillFold(W, H, gy, portrait) {
  let s = ''; const R = mulberry(61); const y0 = gy + 60;
  s += `<path d="M${W * 0.52} ${y0 - 6}Q${W * 0.7} ${y0 - 20} ${W * 1.02} ${y0 - 4}" fill="none" stroke="${INK}" stroke-width="30" stroke-linecap="round" opacity=".55"/><path d="M${W * 0.52} ${y0 - 6}Q${W * 0.7} ${y0 - 20} ${W * 1.02} ${y0 - 4}" fill="none" stroke="#A89A88" stroke-width="24" stroke-linecap="round"/>`;
  for (let i = 0; i < 14; i++) { const t = i / 13; const x = W * (0.54 + t * 0.46), y = y0 - 10 - Math.sin(t * Math.PI) * 6 - t * 4; s += `<rect x="${f1(x - 15)}" y="${f1(y - 8 - R() * 3)}" width="${f1(26 + R() * 8)}" height="14" rx="5" fill="${['#C7B9A6', '#B9AA98', '#D6C9B4'][i % 3]}" stroke="${INK}" stroke-opacity=".6" stroke-width="1.6"/>`; }
  s += `<path d="M${W * 0.3} ${H * 0.97}Q${W * 0.42} ${H * 0.8} ${W * 0.36} ${H * 0.7}Q${W * 0.3} ${H * 0.62} ${W * 0.46} ${y0}" fill="none" stroke="#E7D39C" stroke-width="26" stroke-linecap="round" opacity=".5"/>`;
  const fx = W * (portrait ? 0.45 : 0.6), fy = y0 + 50; const post = (x, y) => `<path d="M${f1(x)} ${f1(y)}V${f1(y - 44)}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${f1(x)} ${f1(y)}V${f1(y - 44)}" stroke="#A8723E" stroke-width="5" stroke-linecap="round"/>`;
  for (let i = 0; i < 6; i++) s += post(fx + i * 58, fy + 14 * Math.sin(i * 0.5)) + (i ? `<path d="M${f1(fx + (i - 1) * 58)} ${f1(fy - 32 + 14 * Math.sin((i - 1) * 0.5))}L${f1(fx + i * 58)} ${f1(fy - 32 + 14 * Math.sin(i * 0.5))}M${f1(fx + (i - 1) * 58)} ${f1(fy - 14 + 14 * Math.sin((i - 1) * 0.5))}L${f1(fx + i * 58)} ${f1(fy - 14 + 14 * Math.sin(i * 0.5))}" stroke="${INK}" stroke-width="5"/><path d="M${f1(fx + (i - 1) * 58)} ${f1(fy - 32 + 14 * Math.sin((i - 1) * 0.5))}L${f1(fx + i * 58)} ${f1(fy - 32 + 14 * Math.sin(i * 0.5))}M${f1(fx + (i - 1) * 58)} ${f1(fy - 14 + 14 * Math.sin((i - 1) * 0.5))}L${f1(fx + i * 58)} ${f1(fy - 14 + 14 * Math.sin(i * 0.5))}" stroke="#C48A52" stroke-width="2.4"/>` : '');
  s += sheepArt(W * (portrait ? 0.48 : 0.64), fy + 30, 0.55, -1) + sheepArt(W * (portrait ? 0.7 : 0.77), fy + 6, 0.5, 1) + sheepArt(W * (portrait ? 0.32 : 0.42), H * (portrait ? 0.76 : 0.77), 0.8, 1) + sheepArt(W * (portrait ? 0.62 : 0.55), H * (portrait ? 0.82 : 0.82), 0.66, -1);
  return s;
}
/** A sheep for the hill, in ink and cream wool: cloud-shaped body, dark face and ears, four legs, a shadow. k is the scale. */
const sheepArt = (x, y, k = 1, look = 1) => `<g transform="translate(${f1(x)} ${f1(y)}) scale(${f1(k * look)} ${k})"><ellipse cx="0" cy="34" rx="46" ry="8" fill="#000" opacity=".22"/><path d="M-16 24V38M16 24V38M-30 22V34M28 22V34" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M-16 24V38M16 24V38M-30 22V34M28 22V34" stroke="#4E3222" stroke-width="3.6" stroke-linecap="round"/>${[[-26, 4, 20], [-8, -6, 22], [14, -6, 22], [30, 6, 18], [-12, 14, 22], [12, 14, 22], [0, 2, 22]].map(([cx, cy, r]) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#F3ECD8" stroke="${INK}" stroke-width="2.4"/>`).join('')}<path d="M-26 4q4 -8 10 -2M6 -10q5 -6 10 0M16 14q6 -4 10 2" fill="none" stroke="${INK}" stroke-opacity=".4" stroke-width="1.8"/><ellipse cx="-44" cy="6" rx="12" ry="14" fill="#4E3222" stroke="${INK}" stroke-width="2.4" transform="rotate(10 -44 6)"/><path d="M-50 -6L-60 -12L-54 0ZM-38 -8L-34 -18L-32 -4Z" fill="#4E3222" stroke="${INK}" stroke-width="2"/><circle cx="-48" cy="3" r="2" fill="#F3ECD8"/><circle cx="-40" cy="3" r="2" fill="#F3ECD8"/></g>`;
export function view(n, W, H, portrait) {
  const c = CH[n]; const b = bleedRect(W, H); let s = ''; const seed = 30 + n;
  s += landscape(n, b.x, b.y, b.w, b.h, seed);
  const gy = H * (portrait ? 0.62 : 0.64);
  if (n === 1) { s += `<path d="${ground(ridge(b.x, b.x + b.w, H * (portrait ? 0.48 : 0.3), 14, 9, 30), b.y + b.h)}" fill="#7B6AA8" stroke="${INK}" stroke-width="2.4"/>`; s += castle(W * (portrait ? 0.34 : 0.5), H * (portrait ? 0.5 : 0.34), portrait ? 0.62 : 0.5, { lit: true }); s += `<path d="${ground(ridge(b.x, b.x + b.w, gy + 40, 16, 4, 30), b.y + b.h)}" fill="#2E7D55" stroke="${INK}" stroke-width="2.6"/>`; s += mist(b.x, b.x + b.w, gy + 10, 8, '#F7DDE0', 0.6); s += hillFold(W, H, gy, portrait); for (const k of [0, 1, 5, 6]) s += tree(W * 0.05 + k * W * 0.15, gy + 80 + (k % 2) * 40, 0.8, 40 + k); }
  if (n === 2) s += rainGarden(b, W, H, gy, portrait);
  if (n === 3) { s += `<rect x="${b.x}" y="${gy - 30}" width="${b.w}" height="${b.h}" fill="#9A8C80" stroke="${INK}" stroke-width="3"/>` + `<path d="M${b.x} ${gy - 30}${Array.from({ length: Math.ceil(b.w / 40) }, (_, i) => `h20v-18h20v18`).join('')}" fill="none"/>`; for (let x = b.x; x < b.x + b.w; x += 40) s += `<rect x="${f1(x)}" y="${gy - 46}" width="22" height="18" fill="#C9B79A" stroke="${INK}" stroke-width="2.4"/>`; s += tower({ x: W * 0.42, w: 120, top: gy - 190, base: gy + 30, roof: 'flat', seed: 4 }); s += `<path d="M${W * 0.42 + 30} ${gy + 30}V${gy - 40}A30 30 0 0 1 ${W * 0.42 + 90} ${gy - 40}V${gy + 30}Z" fill="#14286E" stroke="${INK}" stroke-width="3"/>`; for (let k = 0; k < 3; k++) { const fx = W * [0.28, 0.62, 0.74][k]; s += `<path d="M${fx} ${gy - 30}V${gy - 150}" stroke="${INK}" stroke-width="4"/><path d="M${fx} ${gy - 150}C${fx + 30} ${gy - 164} ${fx + 50} ${gy - 136} ${fx + 80} ${gy - 150}V${gy - 110}C${fx + 50} ${gy - 96} ${fx + 30} ${gy - 124} ${fx} ${gy - 110}Z" fill="${['#D9381E', '#1F3FA8', '#D6A435'][k]}" stroke="${INK}" stroke-width="2.4"/>`; } }
  if (n === 4) { s += `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="#5B3E6E" opacity=".35"/>`; for (let k = 0; k < 5; k++) { const x = W * (0.02 + k * 0.24); s += `<rect x="${x}" y="${H * 0.1}" width="46" height="${H * 0.8}" fill="#B9A0C8" stroke="${INK}" stroke-width="3"/>` + `<path d="M${x + 46} ${H * 0.1}Q${x + 120} ${H * 0.02} ${x + W * 0.24} ${H * 0.1}" fill="none" stroke="${INK}" stroke-width="3"/>`; } s += `<path d="M${W * 0.3} ${H * 0.1}L${W * 0.55} ${H * 0.1}L${W * 0.8} ${H}L${W * 0.1} ${H}Z" fill="#FFB65C" opacity=".35"/><circle cx="${W * 0.5}" cy="${H * (portrait ? 0.5 : 0.45)}" r="${H * (portrait ? 0.14 : 0.19)}" fill="none" stroke="url(#t-gold)" stroke-width="14"/><circle cx="${W * 0.5}" cy="${H * (portrait ? 0.5 : 0.45)}" r="${H * (portrait ? 0.14 : 0.19) - 8}" fill="#0C1A4A" opacity=".5"/>${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, r0 = H * (portrait ? 0.14 : 0.19) - 8, cx0 = W * 0.5, cy0 = H * (portrait ? 0.5 : 0.45); return `<path d="M${f1(cx0 + r0 * 0.2 * Math.cos(a))} ${f1(cy0 + r0 * 0.2 * Math.sin(a))}L${f1(cx0 + r0 * Math.cos(a))} ${f1(cy0 + r0 * Math.sin(a))}" stroke="url(#t-gold)" stroke-width="5"/>`; }).join('')}<circle cx="${W * 0.5}" cy="${H * (portrait ? 0.5 : 0.45)}" r="${H * 0.04}" fill="url(#t-gold)" stroke="${INK}" stroke-width="3"/>`; s += `<rect x="${b.x}" y="${H * 0.78}" width="${b.w}" height="${b.h}" fill="#7A6A5A"/>`; }
  if (n === 5) s += weaversHall(b, W, H, portrait);
  if (n === 6) { s += `<rect x="${b.x}" y="${H * 0.78}" width="${b.w}" height="${b.h}" fill="#3A4278" stroke="${INK}" stroke-width="3"/>`; for (let k = 0; k < 4; k++) { const x = W * (0.04 + k * 0.26); s += `<path d="M${x} ${H * 0.78}V${H * 0.3}A${W * 0.11} ${W * 0.11} 0 0 1 ${x + W * 0.22} ${H * 0.3}V${H * 0.78}" fill="none" stroke="${INK}" stroke-width="16" opacity=".9"/><path d="M${x} ${H * 0.78}V${H * 0.3}A${W * 0.11} ${W * 0.11} 0 0 1 ${x + W * 0.22} ${H * 0.3}V${H * 0.78}" fill="none" stroke="#5E6CA8" stroke-width="11"/>`; } s += `<path d="M${W * 0.5} ${H * 0.16}V${H * 0.4}" stroke="url(#t-gold)" stroke-width="8"/><path d="M${W * 0.41} ${H * 0.68}Q${W * 0.41} ${H * 0.38} ${W * 0.5} ${H * 0.38}Q${W * 0.59} ${H * 0.38} ${W * 0.59} ${H * 0.68}Z" fill="url(#t-gold)" stroke="${INK}" stroke-width="4"/>`; }
  if (n === 3) { // the paved court below the wall: cobbles that shrink toward the gate, bunting on the rampart
    const R = mulberry(77); for (let y = gy + 40; y < H + 80; y += 26) { const k = (y - gy) / (H - gy); for (let x = b.x; x < b.x + b.w; x += 54 + k * 20) { const w = (46 + k * 20) * (0.8 + R() * 0.3); s += `<rect x="${f1(x + R() * 6)}" y="${f1(y)}" width="${f1(w)}" height="${f1(20 + k * 6)}" rx="7" fill="${['#B9AA98', '#A89A88', '#C7B9A6'][Math.floor(R() * 3)]}" stroke="${INK}" stroke-opacity=".4" stroke-width="1.6"/>`; } }
    for (let k = 0; k < 18; k++) { const bx = b.x + 20 + k * 74; s += `<path d="M${bx} ${gy - 28}Q${bx + 37} ${gy - 4} ${bx + 74} ${gy - 28}" fill="none" stroke="${INK}" stroke-width="2"/><path d="M${bx + 30} ${gy - 12}l7 18l7 -18z" fill="${['#D9381E', '#D6A435', '#1F3FA8'][k % 3]}" stroke="${INK}" stroke-width="1.6"/>`; } }
  if (n === 4) { const R = mulberry(88); for (let k = 0; k < 7; k++) for (let m = -1; m < 9; m++) { const yy = H * 0.78 + k * 30, ww = 120 + k * 16; s += `<path d="M${f1(m * ww + (k % 2) * ww / 2)} ${f1(yy)}h${f1(ww)}l${f1(10)} ${f1(30)}h${f1(-ww - 10)}z" fill="${(k + m) % 2 ? '#9C8A7C' : '#C8B8A6'}" stroke="${INK}" stroke-opacity=".4" stroke-width="1.4"/>`; } void R; for (const cx of [0.12, 0.88]) s += `<rect x="${W * cx - 5}" y="${H * 0.66}" width="10" height="${H * 0.14}" fill="#8A5A12" stroke="${INK}" stroke-width="2"/><rect x="${W * cx - 12}" y="${H * 0.6}" width="24" height="${H * 0.08}" rx="4" fill="#F7F1E3" stroke="${INK}" stroke-width="2"/><path d="M${W * cx} ${H * 0.6}Q${W * cx - 12} ${H * 0.55} ${W * cx} ${H * 0.5}Q${W * cx + 12} ${H * 0.55} ${W * cx} ${H * 0.6}Z" fill="#FFC866" stroke="#F29A3C" stroke-width="2"/>`; }
  s += grainOverlay(W, H, 0.28);
  const fr = frame(W, H, { marg: { snail: [0.5, 0.42, 0.55, 0.36, 0.48, 0.58][n - 1], rabbit: null, bird: null } }); // cards: the title hangs where the bird would sit
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox(W, H)}" preserveAspectRatio="xMidYMid slice">${defsSvg()}<defs>${glowDefs(c.glow)}${boxClip(W, H)}</defs><g clip-path="url(#box)">${s.replace(grainOverlay(W, H, 0.28), '')}</g>${fr}${grainOverlay(W, H, 0.28)}</svg>`;
}
/** A woven rug: a lapis border with a gold line, a vermilion field with a lattice of diamonds, fringe at both ends. */
function rug(x, y, w, h) {
  let s = `<rect x="${f1(x + 6)}" y="${f1(y + 8)}" width="${f1(w)}" height="${f1(h)}" rx="6" fill="#000" opacity=".25"/>`;
  for (let k = 0; k < 14; k++) s += `<path d="M${f1(x - 2)} ${f1(y + 6 + (k * (h - 12)) / 13)}h-12M${f1(x + w + 2)} ${f1(y + 6 + (k * (h - 12)) / 13)}h12" stroke="#E9DCC0" stroke-width="3" stroke-linecap="round"/>`;
  s += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="6" fill="#1F3FA8" stroke="${INK}" stroke-width="3.4"/><rect x="${f1(x + 10)}" y="${f1(y + 8)}" width="${f1(w - 20)}" height="${f1(h - 16)}" rx="3" fill="#8E1F0E" stroke="url(#t-gold)" stroke-width="3"/>`;
  const cw = 34, ch = (h - 16) / 2; for (let c = 0; c < Math.floor((w - 40) / cw); c++) for (let r = 0; r < 2; r++) { const cx = x + 28 + c * cw + (r % 2) * (cw / 2), cy = y + 8 + ch * (r + 0.5); s += `<path d="M${f1(cx)} ${f1(cy - ch * 0.42)}l${f1(cw * 0.36)} ${f1(ch * 0.42)}l${f1(-cw * 0.36)} ${f1(ch * 0.42)}l${f1(-cw * 0.36)} ${f1(-ch * 0.42)}z" fill="${(c + r) % 2 ? '#F8D870' : '#F7F1E3'}" stroke="${INK}" stroke-width="1.6" stroke-opacity=".7"/>`; }
  return s;
}
/** The room: wall, two big windows onto the chapter's view, a tiled floor; things happen in front of it. */
export function room(n, W, H, portrait) {
  const c = CH[n]; const b = bleedRect(W, H); let s = lapisWall(W, H, n); let defs = '';
  s += `<rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" fill="url(#g-wall)"/>`;
  const ws = portrait ? [[40, 90, 200, 420], [528, 90, 200, 420]] : [[70, 50, 240, 400], [714, 50, 240, 400]];
  ws.forEach(([x, y, w, h], i) => { defs += `<clipPath id="rw${i}"><path d="${arch(x, y, w, h)}"/></clipPath>`; s += `<path d="${arch(x - 12, y - 12, w + 24, h + 16)}" fill="#101C55" stroke="${INK}" stroke-width="3.4"/><g clip-path="url(#rw${i})">${landscape(n, x, y, w, h, 20 + i)}</g><path d="${arch(x, y, w, h)}" fill="none" stroke="${INK}" stroke-width="3.4"/><path d="${arch(x - 6, y - 6, w + 12, h + 8)}" fill="none" stroke="url(#t-gold)" stroke-width="5"/><path d="M${x + w / 2} ${y}V${y + h}M${x} ${y + h * 0.5}H${x + w}" stroke="${INK}" stroke-width="5" opacity=".75"/>`; });
  const fy = H * (portrait ? 0.7 : 0.68); s += `<rect x="${f1(b.x)}" y="${fy}" width="${f1(b.w)}" height="${f1(b.y + b.h - fy)}" fill="#1C2358"/><path d="M${f1(b.x)} ${fy}H${f1(b.x + b.w)}" stroke="url(#t-gold)" stroke-width="7"/><path d="M${f1(b.x)} ${fy}H${f1(b.x + b.w)}" stroke="${INK}" stroke-width="2"/>`;
  for (let k = 0; k < 9; k++) for (let m = -2; m < 14; m++) { const yy = fy + 5 + k * (H - fy) / 7, w2 = 80 + k * 14; const xx = m * w2 + (k % 2) * w2 / 2 - 40; s += `<path d="M${f1(xx)} ${f1(yy)}h${f1(w2)}l${f1(14)} ${f1((H - fy) / 7)}h${f1(-w2 - 14)}z" fill="${(k + m) % 2 ? '#3A4488' : '#2A3270'}" stroke="#D6A435" stroke-opacity=".55" stroke-width="1.6"/>`; }
  s += rug(W * 0.25, fy + (H - fy) * 0.35, W * 0.5, (H - fy) * 0.5);
  const gdefs = `<linearGradient id="g-wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.glow}" stop-opacity=".25"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0C1A4A" stop-opacity=".35"/></linearGradient>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox(W, H)}" preserveAspectRatio="xMidYMid slice">${defsSvg()}<defs>${glowDefs(c.glow)}${boxClip(W, H)}${gdefs}${defs}</defs><g clip-path="url(#box)">${s}</g>${frame(W, H, { marg: { snail: [0.32, 0.36, 0.3, 0.34, 0.32, 0.38][n - 1], rabbit: n % 2 ? null : 0.2, bird: portrait ? 0.64 : 0.44 + 0.04 * (n % 4) } })}${grainOverlay(W, H, 0.3)}</svg>`;
}
Object.assign(CHAPTER_VIEW, Object.fromEntries([1, 2, 3, 4, 5, 6].flatMap((n) => [[`view${n}`, (W, H, p) => view(n, W, H, p)], [`room${n}`, (W, H, p) => room(n, W, H, p)]])));

/** The flight of the keep stair, shared by the picture and the people who stand on it: step width, rise, and the top of the lowest tread. */
const STAIR = (portrait) => (portrait ? { w: 110, rise: 52, y0: 880 } : { w: 150, rise: 44, y0: 656 });
/** The y of the tread under x, so a person's feet can stand on it. */
export const stairTop = (x, portrait) => { const S = STAIR(portrait); return S.y0 - Math.max(0, Math.floor(x / S.w)) * S.rise; };
/** Prologue panel 2: the stair in the keep, first light in the window, a lapis banner and a lit sconce on the wall, stone treads and risers. */
export function stair(W, H, portrait) {
  const c = CH[1]; const b = bleedRect(W, H); let s = wallStone(W, H, ['#CDBFD4', '#9C8FB8', '#6C5E94'], 9);
  s += `<rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" fill="url(#g-wall)"/>`;
  const wx = portrait ? 440 : 700, wy = portrait ? 60 : 50, ww = 230, wh = portrait ? 380 : 360;
  s += `<defs><clipPath id="stw"><path d="${arch(wx, wy, ww, wh)}"/></clipPath></defs><path d="${arch(wx - 14, wy - 14, ww + 28, wh + 18)}" fill="#B8AAC8" stroke="${INK}" stroke-width="3.4"/><g clip-path="url(#stw)">${landscape(1, wx, wy, ww, wh, 5)}</g><path d="${arch(wx, wy, ww, wh)}" fill="none" stroke="${INK}" stroke-width="3.4"/><path d="M${wx + ww / 2} ${wy}V${wy + wh}M${wx} ${wy + wh * 0.5}H${wx + ww}" stroke="${INK}" stroke-width="4" opacity=".75"/><path d="${arch(wx - 6, wy - 6, ww + 12, wh + 8)}" fill="none" stroke="url(#t-gold)" stroke-width="4"/>`;
  // a lapis banner with a gold border and fringe, hung from a gilded rod
  const bx = portrait ? 120 : 380, by = portrait ? 90 : 56, bw = 96, bh = portrait ? 250 : 230;
  s += `<path d="M${bx - 12} ${by}H${bx + bw + 12}" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M${bx - 12} ${by}H${bx + bw + 12}" stroke="url(#t-gold)" stroke-width="6" stroke-linecap="round"/><circle cx="${bx - 14}" cy="${by}" r="8" fill="url(#t-gold)" stroke="${INK}" stroke-width="2"/><circle cx="${bx + bw + 14}" cy="${by}" r="8" fill="url(#t-gold)" stroke="${INK}" stroke-width="2"/><path d="M${bx} ${by + 4}H${bx + bw}V${by + bh}L${bx + bw / 2} ${by + bh - 24}L${bx} ${by + bh}Z" fill="url(#t-lapis)" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/><path d="M${bx + 9} ${by + 14}H${bx + bw - 9}V${by + bh - 36}L${bx + bw / 2} ${by + bh - 54}L${bx + 9} ${by + bh - 36}Z" fill="none" stroke="url(#t-gold)" stroke-width="3"/><g transform="translate(${bx + bw / 2} ${by + bh * 0.42})" fill="url(#t-gold)" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"><path d="M-24 28V0L-14 -14V0H-5V-30L0 -40L5 -30V0H14V-14L24 0V28Z"/></g>`;
  // the wall sconce: an iron bracket, a cup and a flame, with a halo
  const sx = portrait ? 330 : 650, sy = portrait ? 420 : 230;
  s += `<circle cx="${sx}" cy="${sy - 30}" r="70" fill="url(#glow-s)" opacity=".7"/><path d="M${sx} ${sy + 40}V${sy + 4}Q${sx + 22} ${sy + 20} ${sx + 4} ${sy + 40}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M${sx - 18} ${sy}H${sx + 18}L${sx + 12} ${sy + 18}H${sx - 12}Z" fill="url(#t-gold)" stroke="${INK}" stroke-width="3"/><rect x="${sx - 5}" y="${sy - 22}" width="10" height="22" fill="#F7F1E3" stroke="${INK}" stroke-width="2.6"/><path d="M${sx} ${sy - 24}Q${sx - 10} ${sy - 38} ${sx} ${sy - 58}Q${sx + 10} ${sy - 38} ${sx} ${sy - 24}Z" fill="#FFC866" stroke="#F29A3C" stroke-width="2.4"/>`;
  s += `<path d="M${wx - 80} ${H}L${wx + ww * 0.5} ${wy + wh * 0.8}L${wx + ww + 200} ${wy + wh * 0.8}L${wx + ww + 200} ${H}Z" fill="#FFC866" opacity=".18"/>`;
  // the treads (lit top, pale) and risers (darker face), each tread with its edge and a shadow under the one above
  const S = STAIR(portrait); const n = Math.ceil(W / S.w) + 1;
  for (let i = 0; i < n; i++) { const x = i * S.w, y = S.y0 - i * S.rise; s += `<path d="M${x} ${y}H${x + S.w}V${H + 40}H${x}Z" fill="${i % 2 ? '#8E80AE' : '#9A8CB8'}" stroke="${INK}" stroke-width="3"/><path d="M${x} ${y}H${x + S.w}L${x + S.w - 8} ${y - 14}H${x + 8}Z" fill="#E4D8EE" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M${x + 8} ${y - 14}H${x + S.w - 8}" stroke="#fff" stroke-width="2.4" opacity=".7"/><path d="M${x} ${y + 18}H${x + S.w}" stroke="${INK}" stroke-width="1.6" opacity=".25"/><path d="M${x + 20} ${y + 34}h40M${x + 80} ${y + 42}h36" stroke="${INK}" stroke-width="1.6" opacity=".3"/>`; if (i) s += `<rect x="${x}" y="${y}" width="22" height="${S.rise}" fill="#000" opacity=".1"/>`; }
  const gdefs = `<linearGradient id="g-wall" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFC866" stop-opacity=".25"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#0C1A4A" stop-opacity=".4"/></linearGradient>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox(W, H)}" preserveAspectRatio="xMidYMid slice">${defsSvg()}<defs>${glowDefs(c.glow)}${boxClip(W, H)}${gdefs}</defs><g clip-path="url(#box)">${s}</g>${frame(W, H, { marg: { snail: null, rabbit: null, bird: 0.5 } })}${grainOverlay(W, H, 0.3)}</svg>`;
}
/** The village green at dawn, the castle behind, for the epilogue. */
export function green(W, H, portrait) {
  const b = bleedRect(W, H); let s = sky(W, H, [[0, '#8E5FA8'], [0.3, '#E698A0'], [0.5, '#F7B98A'], [0.62, '#F7D49A'], [1, '#F7D49A']], 'gsky');
  s += stars(W, H, 18, 7, { yMax: 0.2 }); s += sun(portrait ? 560 : 800, portrait ? 300 : 260, 50, { glow: '#FFC866' });
  s += cloud(portrait ? 80 : 120, portrait ? 150 : 110, 0.9, '#F6D9E0') + cloud(portrait ? 420 : 520, portrait ? 220 : 160, 0.7, '#F9DDDC');
  const hz = portrait ? 440 : 360;
  s += `<path d="${ground(ridge(b.x, b.x + b.w, hz, 20, 5, 30), b.y + b.h)}" fill="#8F79B8" stroke="${INK}" stroke-width="2.4" opacity=".85"/>`;
  s += castle(portrait ? 60 : 120, hz + 60, portrait ? 0.7 : 0.78, { lit: true });
  s += `<path d="${ground(ridge(b.x, b.x + b.w, hz + 90, 12, 8, 30), b.y + b.h)}" fill="#2E8B5B" stroke="${INK}" stroke-width="2.6"/>`;
  s += mist(b.x, b.x + b.w, hz + 70, 4, '#F7DDE0', 0.5);
  const gy = hz + 190; s += `<path d="${ground(ridge(b.x, b.x + b.w, gy, 8, 3, 30), b.y + b.h)}" fill="#3E9B62" stroke="${INK}" stroke-width="2.6"/>`;
  for (let k = 0; k < (portrait ? 4 : 6); k++) s += `<g transform="translate(${(portrait ? 90 : 60) + k * (portrait ? 190 : 160)} ${hz + 135})"><path d="M0 0h54v-34l-27 -22l-27 22z" fill="#F2E2B8" stroke="${INK}" stroke-width="2.4"/><path d="M-6 -30L27 -60L60 -30" fill="#D9381E" stroke="${INK}" stroke-width="2.4"/><rect x="21" y="-20" width="12" height="20" fill="#7A5230"/></g>`;
  s += `<path d="M${W * 0.5} ${H}Q${W * 0.45} ${gy + 40} ${W * 0.6} ${gy}" stroke="#EAD7A8" stroke-width="60" fill="none" stroke-linecap="round" opacity=".8"/>`;
  s += tree(portrait ? 40 : 30, H * 0.9, 1.1, 3, true) + tree(portrait ? 730 : 990, H * 0.9, 1.1, 4, true);
  const gdefs = '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox(W, H)}" preserveAspectRatio="xMidYMid slice">${defsSvg()}<defs>${glowDefs('#FFC866')}${boxClip(W, H)}${gdefs}</defs><g clip-path="url(#box)">${s}</g>${frame(W, H, { marg: { snail: null, rabbit: null, bird: portrait ? 0.64 : 0.3 } })}${grainOverlay(W, H, 0.28)}</svg>`;
}
Object.assign(CHAPTER_VIEW, { stair, green });
