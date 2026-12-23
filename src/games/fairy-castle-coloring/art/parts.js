// Reusable pieces of the painted scenes: the framed margin, castle, hills, trees, clouds, stars, vines. All return SVG strings.
// Coordinates are the design box (1024 x 768 landscape or 768 x 1024 portrait); scenes extend past it by a bleed.
import { INK, f1, smooth, ridge, ground, quill, wobble, poly, circlePts, star, crenel, mulberry } from './svg.js';

export const BLEED = 0.14;
export const viewBox = (W, H) => `${f1(-W * BLEED)} ${f1(-H * BLEED)} ${f1(W * (1 + 2 * BLEED))} ${f1(H * (1 + 2 * BLEED))}`;
export const bleedRect = (W, H) => ({ x: -W * BLEED, y: -H * BLEED, w: W * (1 + 2 * BLEED), h: H * (1 + 2 * BLEED) });
const grainOverlay = (W, H, o = 0.32) => { const b = bleedRect(W, H); return `<rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" fill="url(#t-grain)" opacity="${o}" style="mix-blend-mode:multiply"/>`; };
export { grainOverlay };

/** Soft gradient sky over the bleed rectangle. stops: [[offset, colour], ...] top to bottom (offsets across the box height). */
export function sky(W, H, stops, id = 'sky') {
  const b = bleedRect(W, H);
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(b.y)}" x2="0" y2="${f1(b.y + b.h)}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient><rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" fill="url(#${id})"/>`;
}
/** Gold stars of two kinds: four-point sparkles and dots. */
export function stars(W, H, n, seed, { yMax = 0.5, color = '#F8E7A0', big = 1 } = {}) {
  const R = mulberry(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = -W * BLEED + R() * W * (1 + 2 * BLEED), y = -H * BLEED + R() * H * (yMax + BLEED) * (0.35 + 0.65 * R()), r = (1 + R() * 2.2) * big;
    s += R() < 0.3 ? `<path d="${star(x, y, r * 2.8, r * 0.7, 4)}" fill="${color}" opacity="${f1(0.55 + R() * 0.45)}"/>` : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.7)}" fill="${color}" opacity="${f1(0.5 + R() * 0.5)}"/>`;
  }
  return s;
}
/** A gold-leaf disc with rays and a warm glow (the focal sun or moon). */
export function sun(cx, cy, r, { moon = false, glow = '#FFC866' } = {}) {
  const rays = moon ? '' : Array.from({ length: 24 }, (_, i) => { const a = (i * Math.PI * 2) / 24, r0 = r * 1.14, r1 = r * (i % 2 ? 1.34 : 1.6); return `<path d="M${f1(cx + r0 * Math.cos(a))} ${f1(cy + r0 * Math.sin(a))}L${f1(cx + r1 * Math.cos(a))} ${f1(cy + r1 * Math.sin(a))}" stroke="url(#t-gold)" stroke-width="${i % 2 ? 3 : 5}" stroke-linecap="round"/>`; }).join('');
  return `<circle cx="${cx}" cy="${cy}" r="${r * 2.6}" fill="url(#glow-${moon ? 'm' : 's'})"/>${rays}<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#t-gold)" stroke="${INK}" stroke-width="3"/><circle cx="${cx + 1.4}" cy="${cy + 1.4}" r="${r - 1.5}" fill="none" stroke="rgba(90,58,10,.55)" stroke-width="2"/><circle cx="${cx - 1.2}" cy="${cy - 1.2}" r="${r - 3}" fill="none" stroke="rgba(255,243,176,.85)" stroke-width="2"/>`
    + (moon ? `<circle cx="${cx + r * 0.32}" cy="${cy - r * 0.1}" r="${r * 0.86}" fill="#14286E" opacity=".0"/>` : `<path d="M${cx - r * 0.5} ${cy + r * 0.15}Q${cx - r * 0.3} ${cy + r * 0.35} ${cx - r * 0.1} ${cy + r * 0.18}M${cx + r * 0.1} ${cy + r * 0.18}Q${cx + r * 0.3} ${cy + r * 0.35} ${cx + r * 0.5} ${cy + r * 0.15}" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".0"/>`);
}
export const glowDefs = (c = '#FFC866') => `<radialGradient id="glow-s"><stop offset="0" stop-color="${c}" stop-opacity=".75"/><stop offset=".4" stop-color="${c}" stop-opacity=".25"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><radialGradient id="glow-m"><stop offset="0" stop-color="#F8E7A0" stop-opacity=".6"/><stop offset=".45" stop-color="#9FB6F0" stop-opacity=".2"/><stop offset="1" stop-color="#9FB6F0" stop-opacity="0"/></radialGradient>`;
/** A gold-edged cloud: flat bottom, three puffs. */
export function cloud(x, y, s = 1, fill = '#F7F1E3') {
  const d = `M${x} ${y}C${x - 6 * s} ${y - 20 * s} ${x + 30 * s} ${y - 30 * s} ${x + 40 * s} ${y - 14 * s}C${x + 50 * s} ${y - 44 * s} ${x + 100 * s} ${y - 44 * s} ${x + 106 * s} ${y - 14 * s}C${x + 130 * s} ${y - 28 * s} ${x + 156 * s} ${y - 8 * s} ${x + 142 * s} ${y}Z`;
  return `<path d="${d}" fill="${fill}" stroke="url(#t-gold)" stroke-width="${f1(3.2 * s)}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".55" transform="translate(.8 .8)"/><path d="M${x + 8 * s} ${y - 6 * s}Q${x + 70 * s} ${y + 2 * s} ${x + 134 * s} ${y - 5 * s}" stroke="#C9B8D8" stroke-width="${f1(4 * s)}" fill="none" opacity=".55" stroke-linecap="round"/>`;
}
/** A round-topped tree in the manuscript manner: trunk, three overlapping crowns, leaf dabs. */
export function tree(x, y, s = 1, seed = 1, fruit = false) {
  const R = mulberry(seed); const dabs = Array.from({ length: 9 }, () => `<circle cx="${f1(x + (R() - 0.5) * 50 * s)}" cy="${f1(y - 64 * s + (R() - 0.5) * 36 * s)}" r="${f1((2 + R() * 3) * s)}" fill="${fruit ? '#D6A435' : '#62B98B'}" opacity=".85"/>`).join('');
  const crown = (cx, cy, r) => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="url(#t-mal)" stroke="${INK}" stroke-width="2.4"/>`;
  return `<path d="M${x - 4 * s} ${y}L${x - 2.4 * s} ${y - 38 * s}L${x + 2.4 * s} ${y - 38 * s}L${x + 4 * s} ${y}Z" fill="#7A5230" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>${crown(x - 15 * s, y - 52 * s, 20 * s)}${crown(x + 15 * s, y - 54 * s, 21 * s)}${crown(x, y - 74 * s, 24 * s)}<path d="M${f1(x - 14 * s)} ${f1(y - 82 * s)}Q${f1(x)} ${f1(y - 96 * s)} ${f1(x + 14 * s)} ${f1(y - 84 * s)}" stroke="#F8E7A0" stroke-width="${f1(3 * s)}" fill="none" opacity=".5" stroke-linecap="round"/>${dabs}`;
}
/** A pointed fir for the night and frost scenes. */
export function fir(x, y, s = 1, color = '#145A3A') {
  const tier = (w, top, bot) => `<path d="M${f1(x)} ${f1(y - top * s)}L${f1(x + w * s)} ${f1(y - bot * s)}L${f1(x - w * s)} ${f1(y - bot * s)}Z" fill="${color}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`;
  return `<rect x="${f1(x - 3 * s)}" y="${f1(y - 14 * s)}" width="${f1(6 * s)}" height="${f1(14 * s)}" fill="#5A3A24" stroke="${INK}" stroke-width="1.8"/>${tier(30, 96, 40)}${tier(24, 112, 66)}${tier(17, 128, 90)}`;
}
/** A stone tower or wall block with a light and a shade half, ink courses and arched windows. */
export function tower({ x, w, top, base, roof = 'cone', roofH = 70, roofColor = '#D9381E', lit = true, flag = true, windows = 2, seed = 1, stone = ['#F2E2B8', '#D8BE88', '#A99BC4'] }) {
  const R = mulberry(seed); let s = '';
  const [light, mid, shade] = stone;
  s += `<rect x="${x}" y="${top}" width="${w}" height="${base - top}" fill="${mid}"/><rect x="${x}" y="${top}" width="${w * 0.58}" height="${base - top}" fill="${light}"/><rect x="${x + w * 0.58}" y="${top}" width="${w * 0.42}" height="${base - top}" fill="${shade}" opacity=".62"/>`;
  for (let y = top + 16; y < base - 6; y += 16) s += `<path d="M${x} ${y}H${x + w}" stroke="${INK}" stroke-width="1" opacity=".22"/>` + Array.from({ length: Math.floor(w / 20) }, (_, i) => `<path d="M${f1(x + 10 + i * 20 + (Math.round(y / 16) % 2) * 9)} ${y}V${y + 16}" stroke="${INK}" stroke-width="1" opacity=".18"/>`).join('');
  s += `<rect x="${x}" y="${top}" width="${w}" height="${base - top}" fill="none" stroke="${INK}" stroke-width="2.6"/>`;
  for (let i = 0; i < windows; i++) { const wy = top + 26 + i * 52 + R() * 6, wx = x + w / 2 - 7; if (wy + 28 > base - 10) break; s += `<path d="M${wx} ${wy + 28}V${wy + 8}A7 8 0 0 1 ${wx + 14} ${wy + 8}V${wy + 28}Z" fill="${lit ? '#FFC866' : '#14286E'}" stroke="${INK}" stroke-width="2"/>` + (lit ? `<path d="M${wx + 7} ${wy}V${wy + 28}M${wx} ${wy + 16}H${wx + 14}" stroke="${INK}" stroke-width="1.2" opacity=".6"/>` : ''); }
  if (roof === 'cone') {
    const rx = x - 8, rw = w + 16, cx = x + w / 2; const tip = top - roofH;
    s += `<path d="M${rx} ${top}L${cx} ${tip}L${rx + rw} ${top}Z" fill="${roofColor}"/><path d="M${cx} ${tip}L${rx + rw} ${top}H${cx + rw * 0.1}Z" fill="#000" opacity=".16"/><path d="M${rx + 6} ${top - 6}Q${cx} ${top + 6} ${rx + rw - 6} ${top - 6}" stroke="url(#t-gold)" stroke-width="5" fill="none"/>`;
    for (let k = 1; k < 5; k++) { const yy = top - (roofH * k) / 5, hw = (rw / 2) * (1 - k / 5); s += `<path d="M${f1(cx - hw)} ${f1(yy)}Q${f1(cx)} ${f1(yy + 7)} ${f1(cx + hw)} ${f1(yy)}" stroke="${INK}" stroke-width="1.2" fill="none" opacity=".35"/>`; }
    s += `<path d="M${rx} ${top}L${cx} ${tip}L${rx + rw} ${top}Z" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><circle cx="${cx}" cy="${tip}" r="4" fill="url(#t-gold)" stroke="${INK}" stroke-width="1.6"/>`;
    if (flag) s += `<path d="M${cx} ${tip}V${tip - 36}" stroke="${INK}" stroke-width="2.6"/><path d="M${cx} ${tip - 36}C${cx + 10} ${tip - 42} ${cx + 18} ${tip - 30} ${cx + 30} ${tip - 36}L${cx + 24} ${tip - 26}L${cx + 30} ${tip - 18}C${cx + 18} ${tip - 24} ${cx + 10} ${tip - 14} ${cx} ${tip - 20}Z" fill="url(#t-gold)" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
  } else {
    s += `<path d="${crenel(x - 5, top, w + 10, 9, 12)}V${top + 8}H${x - 5}Z" fill="${light}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
  }
  return s;
}
/** The castle: a keep with a tall central tower, two flanking towers, curtain wall and a gate. Origin at the left foot; width about 560. */
export function castle(x, y, s = 1, { lit = true } = {}) {
  const T = (o) => tower({ lit, ...o });
  let g = `<g transform="translate(${x} ${y}) scale(${s})">`;
  g += T({ x: 40, w: 70, top: -150, base: 0, roof: 'cone', roofH: 86, roofColor: '#1F3FA8', seed: 3, windows: 2 });
  g += T({ x: 110, w: 330, top: -118, base: 0, roof: 'flat', seed: 4, windows: 0 });
  // curtain wall details: arrow slits, hanging banners and the gate
  for (const bx of [160, 240, 330, 400]) g += `<path d="M${bx} -96V-62L${bx + 9} -70L${bx + 18} -62V-96Z" fill="${bx % 160 === 0 ? '#D9381E' : '#1F3FA8'}" stroke="${INK}" stroke-width="2"/><path d="M${bx + 9} -90V-76" stroke="url(#t-gold)" stroke-width="3"/>`;
  g += `<path d="M236 0V-58A44 44 0 0 1 324 -58V0Z" fill="#14286E" stroke="${INK}" stroke-width="3"/><path d="M280 -102V0M236 -40H324M246 -72H314" stroke="url(#t-gold)" stroke-width="3" opacity=".9"/><path d="M236 0V-58A44 44 0 0 1 324 -58V0Z" fill="none" stroke="url(#t-gold)" stroke-width="5" opacity=".0"/>`;
  g += `<path d="M228 0V-60A52 52 0 0 1 332 -60V0" fill="none" stroke="url(#t-gold)" stroke-width="6"/><path d="M228 0V-60A52 52 0 0 1 332 -60V0" fill="none" stroke="${INK}" stroke-width="2.2" transform="translate(1 1)" opacity=".5"/>`;
  g += T({ x: 250, w: 62, top: -230, base: -110, roof: 'cone', roofH: 76, roofColor: '#D9381E', seed: 5, windows: 2 });
  g += T({ x: 410, w: 80, top: -170, base: 0, roof: 'cone', roofH: 90, roofColor: '#D9381E', seed: 6, windows: 2 });
  g += T({ x: 495, w: 54, top: -112, base: 0, roof: 'cone', roofH: 62, roofColor: '#1F3FA8', seed: 8, windows: 1 });
  g += `<path d="M-30 0V-36H600V0Z" fill="#D8BE88" stroke="${INK}" stroke-width="2.6"/><path d="M-30 -36V0H600" fill="none"/><path d="${crenel(-30, -36, 630, 9, 11)}V-30H-30Z" fill="#F2E2B8" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><rect x="-30" y="-34" width="630" height="34" fill="#A99BC4" opacity=".22"/>`;
  g += T({ x: -42, w: 46, top: -76, base: 0, roof: 'cone', roofH: 48, roofColor: '#D9381E', seed: 11, windows: 1, flag: false });
  g += T({ x: 560, w: 46, top: -70, base: 0, roof: 'cone', roofH: 44, roofColor: '#1F3FA8', seed: 12, windows: 1, flag: false });
  g += `<ellipse cx="280" cy="6" rx="330" ry="10" fill="#0A3524" opacity=".35"/>`;
  return g + '</g>';
}
/** The frame of every picture: lapis margin, a gold fillet, a malachite vine with berries and four gold roundels. */
export function frame(W, H, { inset = 0, band = 20, marg = { snail: 0.58, rabbit: 0.4, bird: 0.58 } } = {}) {
  const b = bleedRect(W, H); let s = '';
  // lapis leather outside the box
  s += `<path d="M${f1(b.x)} ${f1(b.y)}H${f1(b.x + b.w)}V${f1(b.y + b.h)}H${f1(b.x)}ZM0 0V${H}H${W}V0Z" fill="url(#t-lapis)" fill-rule="evenodd"/>`;
  const vine = vineLine;
  const c = band / 2 + inset;
  s += `<rect x="${inset}" y="${inset}" width="${W - 2 * inset}" height="${H - 2 * inset}" fill="none" stroke="#0E1F5C" stroke-width="${band}"/>`;
  s += `<rect x="${inset}" y="${inset}" width="${W - 2 * inset}" height="${H - 2 * inset}" fill="none" stroke="url(#t-lapis)" stroke-width="${band - 2}"/>`;
  s += vine(inset + 30, c, W - inset - 30, c) + vine(inset + 30, H - c, W - inset - 30, H - c) + vine(c, inset + 30, c, H - inset - 30) + vine(W - c, inset + 30, W - c, H - inset - 30);
  const fillet = (m) => `<rect x="${inset + m}" y="${inset + m}" width="${W - 2 * (inset + m)}" height="${H - 2 * (inset + m)}" fill="none" stroke="url(#t-gold)" stroke-width="3"/><rect x="${inset + m}" y="${inset + m}" width="${W - 2 * (inset + m)}" height="${H - 2 * (inset + m)}" fill="none" stroke="${INK}" stroke-width="1" opacity=".6" transform="translate(.8 .8)"/>`;
  s += fillet(0) + fillet(band);
  for (const [x, y] of [[inset + 14, inset + 14], [W - inset - 14, inset + 14], [inset + 14, H - inset - 14], [W - inset - 14, H - inset - 14]]) s += `<circle cx="${x}" cy="${y}" r="22" fill="url(#t-gold)" stroke="${INK}" stroke-width="2.4"/><circle cx="${x}" cy="${y}" r="16" fill="none" stroke="rgba(90,58,10,.6)" stroke-width="2"/><circle cx="${x}" cy="${y}" r="7.5" fill="#D9381E" stroke="${INK}" stroke-width="1.8"/><circle cx="${x - 2}" cy="${y - 2}" r="2.2" fill="#fff" opacity=".7"/>`;
  s += marginalia(W, H, marg);
  return s;
}
/** The creatures of the margin, small enough to live on the border: a snail on the left, a rabbit peeking from the right, a bird on top. */
/** marg: fractions saying where each creature sits (snail up the left rule, rabbit from the right rule, bird on the top rule); null leaves it out. */
function marginalia(W, H, marg) {
  const snail = (x, y) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(-90)"><path d="M-14 8C-16 2 -10 -2 0 -2H12C16 -2 18 2 16 6C16 10 12 10 8 10H-12C-13 10 -14 9 -14 8Z" fill="#9DB39A" stroke="${INK}" stroke-width="1.8"/><circle cx="-2" cy="-4" r="10" fill="url(#t-gold)" stroke="${INK}" stroke-width="1.8"/><path d="M-2 -4m-2 0a2 2 0 1 1 4 0a5 5 0 1 1 -8 0a8 8 0 1 1 12 0" fill="none" stroke="#1F3FA8" stroke-width="2"/><path d="M14 0C16 -6 18 -9 19 -11M11 -1C12 -7 12 -10 12 -12" stroke="${INK}" stroke-width="1.6" fill="none"/><circle cx="19" cy="-11" r="2.2" fill="#fff" stroke="${INK}" stroke-width="1.2"/><circle cx="12" cy="-12" r="2.2" fill="#fff" stroke="${INK}" stroke-width="1.2"/></g>`;
  const rabbit = (x, y) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(90)"><path d="M-6 -4C-9 -22 -6 -34 -1 -34C4 -32 3 -18 2 -4Z" fill="#F2EEE8" stroke="${INK}" stroke-width="1.8"/><path d="M4 -4C6 -20 11 -30 15 -28C19 -24 14 -12 10 -3Z" fill="#F2EEE8" stroke="${INK}" stroke-width="1.8"/><path d="M-3 -8C-4 -18 -3 -26 -1 -28" stroke="#F2B5B0" stroke-width="2.4" fill="none"/><circle cx="3" cy="4" r="13" fill="#F2EEE8" stroke="${INK}" stroke-width="2"/><circle cx="-2" cy="2" r="2.2" fill="${INK}"/><circle cx="8" cy="2" r="2.2" fill="${INK}"/><ellipse cx="3" cy="8" rx="2.6" ry="2" fill="#F2A0A4" stroke="${INK}" stroke-width="1"/></g>`;
  const bird = (x, y) => `<g transform="translate(${f1(x)} ${f1(y)})"><path d="M-14 -2C-14 -14 2 -18 10 -10C14 -6 12 2 4 4L-12 4Z" fill="#D9381E" stroke="${INK}" stroke-width="1.8"/><path d="M-12 0L-26 -8L-22 4Z" fill="#1F3FA8" stroke="${INK}" stroke-width="1.6"/><path d="M10 -9L18 -6L10 -3Z" fill="#E3AC1E" stroke="${INK}" stroke-width="1.2"/><circle cx="6" cy="-8" r="1.8" fill="${INK}"/><path d="M-4 4V9M2 4V9" stroke="${INK}" stroke-width="1.6"/><path d="M-8 -6C-4 -2 2 -2 4 -6" fill="none" stroke="#F8E7A0" stroke-width="1.6"/></g>`;
  const big = (g, k) => g.replace('<g transform="translate(', `<g transform="scale(${k}) translate(`).replace(/translate\(([-\d.]+) ([-\d.]+)\)/, (m, x, y) => `translate(${f1(x / k)} ${f1(y / k)})`);
  return (marg.snail != null ? big(snail(46, H * marg.snail), 1.7) : '') + (marg.rabbit != null ? big(rabbit(W - 46, H * marg.rabbit), 1.7) : '') + (marg.bird != null ? big(bird(W * marg.bird, 40), 1.5) : '');
}
/** The clip that keeps the picture inside the frame: use as <g clip-path="url(#box)"> */
export const boxClip = (W, H) => `<clipPath id="box"><rect x="0" y="0" width="${W}" height="${H}"/></clipPath>`;
/** Soft pale bands of mist, static (the drifting copies are DOM layers). */
export function mist(x0, x1, y, seed, color = '#F7DDE0', o = 0.5) {
  const R = mulberry(seed); let s = '';
  for (let i = 0; i < 4; i++) { const cx = x0 + R() * (x1 - x0), w = 160 + R() * 200, yy = y + (R() - 0.5) * 30; s += `<ellipse cx="${f1(cx)}" cy="${f1(yy)}" rx="${f1(w)}" ry="${f1(14 + R() * 12)}" fill="${color}" opacity="${f1(o * (0.5 + R() * 0.5))}"/>`; }
  return s;
}

/** A malachite vine with leaves and gold berries along a straight line. */
export function vineLine(x0, y0, x1, y1) {
  const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len, nx = -uy, ny = ux; const pts = []; const n = Math.floor(len / 6);
  for (let i = 0; i <= n; i++) { const t = (i / n) * len, w = Math.sin((t / 90) * Math.PI * 2) * 6; pts.push([x0 + ux * t + nx * w, y0 + uy * t + ny * w]); }
  const d = `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}`; let o = `<path d="${d}" fill="none" stroke="#0E3B27" stroke-width="5.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#2E8B5B" stroke-width="3.4" stroke-linecap="round"/>`;
  for (let t = 30, k = 0; t < len - 20; t += 45, k++) { const w = Math.sin((t / 90) * Math.PI * 2) * 6, px = x0 + ux * t + nx * w, py = y0 + uy * t + ny * w, side = k % 2 ? 1 : -1; const lx = px + nx * side * 9 + ux * 5, ly = py + ny * side * 9 + uy * 5; o += `<path d="M${f1(px)} ${f1(py)}Q${f1(px + nx * side * 5 + ux * 9)} ${f1(py + ny * side * 5 + uy * 9)} ${f1(lx + ux * 6)} ${f1(ly + uy * 6)}Q${f1(px + nx * side * 11 - ux * 1)} ${f1(py + ny * side * 11 - uy * 1)} ${f1(px)} ${f1(py)}Z" fill="#62B98B" stroke="${INK}" stroke-width="1.2"/>`; }
  for (let t = 27; t < len - 20; t += 54) { const w = Math.sin((t / 90) * Math.PI * 2) * 6, px = x0 + ux * t + nx * w, py = y0 + uy * t + ny * w; o += `<circle cx="${f1(px)}" cy="${f1(py)}" r="3.6" fill="url(#t-gold)" stroke="${INK}" stroke-width="1.2"/>`; }
  return o;
}
/** The vellum leaf with its vine border: gold fillets, a lapis band with the vine, four roundels with vermilion jewels. */
export function leafFrame(w, h) {
  const band = 18;
  let s = `<rect x="4" y="8" width="${w - 8}" height="${h - 8}" rx="6" fill="#0C1A4A" opacity=".45"/>`;
  s += `<rect x="0" y="0" width="${w}" height="${h}" rx="5" fill="url(#t-lapis)" stroke="${INK}" stroke-width="2.4"/>`;
  s += `<rect x="${band}" y="${band}" width="${w - 2 * band}" height="${h - 2 * band}" fill="url(#t-vellum)"/>`;
  s += `<rect x="${band}" y="${band}" width="${w - 2 * band}" height="${h - 2 * band}" fill="url(#g-edge)"/>`;
  const c = band / 2;
  s += vineLine(30, c, w - 30, c) + vineLine(30, h - c, w - 30, h - c) + vineLine(c, 30, c, h - 30) + vineLine(w - c, 30, w - c, h - 30);
  s += `<rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="4" fill="none" stroke="url(#t-gold)" stroke-width="3"/><rect x="${band}" y="${band}" width="${w - 2 * band}" height="${h - 2 * band}" fill="none" stroke="url(#t-gold)" stroke-width="3"/><rect x="${band}" y="${band}" width="${w - 2 * band}" height="${h - 2 * band}" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".6" transform="translate(.8 .8)"/>`;
  for (const [x, y] of [[c + 2, c + 2], [w - c - 2, c + 2], [c + 2, h - c - 2], [w - c - 2, h - c - 2]]) s += `<circle cx="${x}" cy="${y}" r="20" fill="url(#t-gold)" stroke="${INK}" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="14.5" fill="none" stroke="rgba(90,58,10,.6)" stroke-width="2"/><circle cx="${x}" cy="${y}" r="7" fill="#D9381E" stroke="${INK}" stroke-width="1.6"/><circle cx="${x - 2}" cy="${y - 2}" r="2" fill="#fff" opacity=".7"/>`;
  return `<svg class="leafsvg" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><radialGradient id="g-edge" cx=".5" cy=".5" r=".72"><stop offset=".7" stop-color="#C9A66B" stop-opacity="0"/><stop offset="1" stop-color="#C9A66B" stop-opacity=".42"/></radialGradient></defs>${s}</svg>`;
}
