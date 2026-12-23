// The things on and around the writing desk: the wooden desk top, the slanted board the leaf is pinned to, the tray the pots stand in,
// and the props (inkwell, quills, a candle, one trinket for each chapter). All code-drawn; DESIGN.md section 6.5.
import { INK, f1, mulberry } from './svg.js';

/** Wood tones for each chapter's desk: base, dark, light. The desk is the same piece of furniture in a different hour. */
export const WOOD = {
  1: ['#B07A45', '#7E5230', '#DDAE70'], 2: ['#7A6652', '#4F3F31', '#A38B70'], 3: ['#C99A5C', '#9A6E3A', '#EDCB8E'],
  4: ['#B9823E', '#8A5A28', '#E6B264'], 5: ['#A05E3C', '#6E3A24', '#CF8C64'], 6: ['#54486C', '#322A48', '#7C6FA0'],
};
/** A desk top of planks with grain, knots, a seam between boards and a lit front edge. x, y, w, h in design-box pixels. */
export function woodTop(x, y, w, h, n, seed = 5) {
  const [base, dark, light] = WOOD[n] || WOOD[1]; const R = mulberry(seed + n); let s = `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" fill="${base}"/>`;
  const plank = 58;
  for (let py = y, k = 0; py < y + h; py += plank, k++) {
    const ph = Math.min(plank, y + h - py);
    s += `<rect x="${f1(x)}" y="${f1(py)}" width="${f1(w)}" height="${f1(ph)}" fill="${k % 2 ? dark : light}" opacity="${k % 2 ? 0.16 : 0.12}"/>`;
    for (let g = 0; g < 7; g++) { const gy = py + 5 + R() * (ph - 10); const x0 = x + R() * w * 0.4; const x1 = x0 + 140 + R() * 420; const wob = (R() - 0.5) * 7; s += `<path d="M${f1(x0)} ${f1(gy)}C${f1(x0 + (x1 - x0) / 3)} ${f1(gy + wob)} ${f1(x0 + ((x1 - x0) * 2) / 3)} ${f1(gy - wob)} ${f1(x1)} ${f1(gy + wob / 2)}" fill="none" stroke="${R() < 0.6 ? dark : light}" stroke-opacity="${f1(0.18 + R() * 0.2)}" stroke-width="${f1(1 + R() * 1.4)}" stroke-linecap="round"/>`; }
    if (R() < 0.7) { const kx = x + 60 + R() * (w - 120), ky = py + ph / 2 + (R() - 0.5) * 14; s += `<ellipse cx="${f1(kx)}" cy="${f1(ky)}" rx="${f1(9 + R() * 7)}" ry="${f1(4 + R() * 3)}" fill="${dark}" opacity=".35"/><ellipse cx="${f1(kx)}" cy="${f1(ky)}" rx="${f1(4 + R() * 3)}" ry="2" fill="${dark}" opacity=".35"/>`; }
    s += `<path d="M${f1(x)} ${f1(py)}H${f1(x + w)}" stroke="${INK}" stroke-opacity=".5" stroke-width="2.2"/><path d="M${f1(x)} ${f1(py + 2)}H${f1(x + w)}" stroke="#fff" stroke-opacity=".12" stroke-width="1.6"/>`;
  }
  // the front edge of the desk is lit from the window, and the wall casts a shadow down the back
  s += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="22" fill="url(#g-deskshade)"/><path d="M${f1(x)} ${f1(y)}H${f1(x + w)}" stroke="${INK}" stroke-width="3"/><path d="M${f1(x)} ${f1(y + 3)}H${f1(x + w)}" stroke="${light}" stroke-opacity=".7" stroke-width="2"/>`;
  return s;
}
export const deskDefs = '<linearGradient id="g-deskshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient><linearGradient id="g-slope" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>';
/** The slanted board the leaf is pinned to: a darker, thicker frame round the leaf rectangle, with a bevel and brass pins. */
export function slopeBoard(rect, n) {
  const [lx, ly, lw, lh] = rect; const [, dark, light] = WOOD[n] || WOOD[1]; const m = 18; const x = lx - m, y = ly - m + 4, w = lw + 2 * m, h = lh + 2 * m - 2;
  let s = `<rect x="${x + 10}" y="${y + 14}" width="${w}" height="${h}" rx="12" fill="#000" opacity=".32"/>`;
  s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${dark}" stroke="${INK}" stroke-width="3.4"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="url(#g-slope)"/>`;
  s += `<rect x="${x + 6}" y="${y + 6}" width="${w - 12}" height="${h - 12}" rx="8" fill="none" stroke="${light}" stroke-opacity=".5" stroke-width="2"/>`;
  for (const [px, py] of [[x + 12, y + 12], [x + w - 12, y + 12], [x + 12, y + h - 12], [x + w - 12, y + h - 12]]) s += `<circle cx="${px}" cy="${py}" r="6" fill="url(#t-gold)" stroke="${INK}" stroke-width="1.8"/><circle cx="${px - 1.6}" cy="${py - 1.6}" r="1.8" fill="#fff" opacity=".7"/>`;
  return s;
}
/** A wooden tray with a lapis leather lining and a gold fillet, for the pots (or the shells). It is as big as what stands in it. */
export function trayHtml(x, y, w, h, cls = '') {
  return `<svg class="tray ${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><linearGradient id="g-tl${w}x${h}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1650"/><stop offset=".25" stop-color="#1A2D8A"/><stop offset="1" stop-color="#13236B"/></linearGradient></defs>
<rect x="6" y="12" width="${w - 6}" height="${h - 6}" rx="16" fill="#000" opacity=".34"/>
<rect x="0" y="0" width="${w - 4}" height="${h - 6}" rx="16" fill="#6A4222" stroke="${INK}" stroke-width="3.4"/><rect x="3" y="3" width="${w - 10}" height="${h - 12}" rx="13" fill="none" stroke="#E0B079" stroke-opacity=".7" stroke-width="2"/>
<rect x="14" y="14" width="${w - 32}" height="${h - 34}" rx="9" fill="url(#g-tl${w}x${h})" stroke="${INK}" stroke-width="2.6"/><rect x="20" y="20" width="${w - 44}" height="${h - 46}" rx="6" fill="none" stroke="url(#t-gold)" stroke-width="2.4"/>
<path d="M24 24H${w - 28}" stroke="#fff" stroke-opacity=".16" stroke-width="3"/>
${[[10, 10], [w - 14, 10], [10, h - 16], [w - 14, h - 16]].map(([px, py]) => `<circle cx="${px}" cy="${py}" r="3.4" fill="url(#t-gold)" stroke="${INK}" stroke-width="1.2"/>`).join('')}</svg>`;
}

// ---------- props, in a 264 x 250 box that is scaled to the room there is
/** A quill feather: a lens-shaped vane split along its edge, a spine, and a cut quill end. Base at (0, 0), tip at (0, -len). */
const feather = (len, vane, rot, tx = 0, ty = 0) => `<g transform="translate(${tx} ${ty}) rotate(${rot})"><path d="M0 0Q${-len * 0.2} ${-len * 0.45} ${-3} ${-len}Q${len * 0.17} ${-len * 0.55} 2 ${-len * 0.12}Z" fill="${vane}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-2 ${-len * 0.5}l${-len * 0.13} ${len * 0.05}M-1 ${-len * 0.62}l${-len * 0.12} ${len * 0.05}M2 ${-len * 0.42}l${len * 0.1} ${len * 0.04}M2 ${-len * 0.55}l${len * 0.08} ${len * 0.04}" stroke="${INK}" stroke-opacity=".5" stroke-width="1.4" fill="none"/><path d="M1 8L0 ${-len}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M1 8L0 ${-len}" stroke="#F4E8CC" stroke-width="1.2" stroke-linecap="round"/></g>`;
/** Loose vellum sheets with a ribbon-tied scroll and a gold-leaf booklet, and a lapis paperweight on top. */
const scraps = (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="44" rx="100" ry="9" fill="#000" opacity=".26"/>
<rect x="-90" y="2" width="120" height="42" rx="3" fill="#EADBB8" stroke="${INK}" stroke-width="2.6" transform="rotate(-3 -30 22)"/><rect x="-88" y="-4" width="120" height="42" rx="3" fill="#F4E8CC" stroke="${INK}" stroke-width="2.6" transform="rotate(2 -28 18)"/><path d="M-72 8H18M-72 16H0M-72 24H10" stroke="#8A6A3A" stroke-opacity=".45" stroke-width="2.4" stroke-linecap="round" transform="rotate(2 -28 18)"/>
<g transform="translate(60 10) rotate(-8)"><rect x="-40" y="-8" width="80" height="26" rx="13" fill="#F4E8CC" stroke="${INK}" stroke-width="2.6"/><ellipse cx="-40" cy="5" rx="7" ry="13" fill="#E0CFA2" stroke="${INK}" stroke-width="2.2"/><path d="M-4 -8V18" stroke="#D9381E" stroke-width="7"/><path d="M-4 -8V18" stroke="${INK}" stroke-width="1.2" stroke-opacity=".5"/><path d="M-4 18l-6 12M-4 18l6 12" stroke="#D9381E" stroke-width="4" stroke-linecap="round"/></g>
<g transform="translate(-30 4)"><circle r="14" fill="#1F3FA8" stroke="${INK}" stroke-width="2.6"/><circle r="10" fill="none" stroke="url(#t-gold)" stroke-width="2.4"/><circle cx="-4" cy="-5" r="3.2" fill="#fff" opacity=".6"/></g></g>`;
const candle = (x, y, lit) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="78" rx="34" ry="8" fill="#000" opacity=".3"/>
<path d="M-26 74Q-24 64 -8 62H8Q24 64 26 74Z" fill="url(#t-gold)" stroke="${INK}" stroke-width="3"/><path d="M-5 62L-9 30H9L5 62Z" fill="url(#t-gold)" stroke="${INK}" stroke-width="2.6"/><path d="M-12 32Q0 22 12 32Z" fill="url(#t-gold)" stroke="${INK}" stroke-width="2.4"/>
<path d="M-8 30V-6Q0 -9 8 -6V30Z" fill="#F7F1E3" stroke="${INK}" stroke-width="2.8"/><path d="M-8 4Q-2 12 2 6" stroke="#E7D6A8" stroke-width="3" fill="none"/>${lit ? `<g class="flame"><circle cx="0" cy="-20" r="46" fill="url(#pg-glow)"/><path d="M0 -8Q-9 -20 0 -40Q9 -20 0 -8Z" fill="#FFC866" stroke="#F29A3C" stroke-width="2"/><path d="M0 -10Q-4 -20 0 -30Q4 -20 0 -10Z" fill="#FFF3B0"/></g>` : '<path d="M0 -6V-14" stroke="#2B1D14" stroke-width="2.4"/>'}</g>`;
const inkwell = (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="2" cy="52" rx="38" ry="8" fill="#000" opacity=".3"/>
${feather(104, '#F7F1E3', 16, 8, 8)}${feather(96, '#2F56C4', -10, -2, 8)}
<path d="M-34 44Q-40 14 -22 4H26Q44 14 38 44Q2 56 -34 44Z" fill="#1F3FA8" stroke="${INK}" stroke-width="3.4"/><path d="M-30 20Q2 30 34 20" stroke="url(#t-gold)" stroke-width="4" fill="none"/><ellipse cx="2" cy="4" rx="24" ry="7" fill="#0A0F2E" stroke="${INK}" stroke-width="2.6"/><ellipse cx="-4" cy="3" rx="9" ry="2.4" fill="#fff" opacity=".35"/><path d="M-26 14Q-30 30 -22 38" stroke="#fff" stroke-width="3" fill="none" opacity=".4" stroke-linecap="round"/></g>`;
const TRINKET = {
  1: () => '', // the candle is its trinket
  2: (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="54" rx="34" ry="7" fill="#000" opacity=".28"/><path d="M-26 52Q-34 14 -20 -4H20Q34 14 26 52Z" fill="#CFE0E6" fill-opacity=".85" stroke="${INK}" stroke-width="3"/><path d="M-26 22Q0 14 26 22V50Q0 58 -26 50Z" fill="#7FB3CC" opacity=".8"/><path d="M-20 -4H20" stroke="${INK}" stroke-width="4"/><path d="M-14 6Q-18 26 -12 44" stroke="#fff" stroke-width="3.4" fill="none" opacity=".7" stroke-linecap="round"/><path d="M8 -4L30 -44" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M8 -4L30 -44" stroke="#8B5E34" stroke-width="3.6" stroke-linecap="round"/><path d="M30 -44l8 -14l-12 4z" fill="#D9381E" stroke="${INK}" stroke-width="1.6"/></g>`,
  3: (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="54" rx="32" ry="7" fill="#000" opacity=".28"/><path d="M-18 52V20Q-30 10 -18 -4H18Q30 10 18 20V52Z" fill="#C9C2D0" stroke="${INK}" stroke-width="3"/><ellipse cx="0" cy="-5" rx="18" ry="6" fill="#8E8A92" stroke="${INK}" stroke-width="2.4"/>${[[-10, -8], [-4, -10], [4, -9], [10, -7], [0, -6]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.8" fill="#2B1D14"/>`).join('')}<path d="M-12 14Q-14 30 -10 46" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/></g>`,
  4: (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="54" rx="38" ry="7" fill="#000" opacity=".28"/><circle cx="0" cy="24" r="32" fill="#F4E8CC" stroke="${INK}" stroke-width="3.2"/><circle cx="0" cy="24" r="27" fill="none" stroke="url(#t-gold)" stroke-width="3"/><path d="M0 24L-3 -4L3 -4Z" fill="#D9381E" stroke="${INK}" stroke-width="1.6"/><path d="M0 24L3 52L-3 52Z" fill="#1F3FA8" stroke="${INK}" stroke-width="1.6"/><circle cx="0" cy="24" r="4" fill="url(#t-gold)" stroke="${INK}" stroke-width="1.6"/><path d="M-38 6L-52 -28M-28 -2L-38 -34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M-38 6L-52 -28M-28 -2L-38 -34" stroke="#B9B5BC" stroke-width="3" stroke-linecap="round"/></g>`,
  5: (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="54" rx="34" ry="7" fill="#000" opacity=".28"/><path d="M-20 46V4H20V46Z" fill="#D9381E" stroke="${INK}" stroke-width="3"/><path d="M-20 14H20M-20 24H20M-20 34H20" stroke="#8E1F0E" stroke-width="2"/><rect x="-26" y="-4" width="52" height="10" rx="3" fill="#C48A52" stroke="${INK}" stroke-width="2.6"/><rect x="-26" y="44" width="52" height="10" rx="3" fill="#C48A52" stroke="${INK}" stroke-width="2.6"/><path d="M20 20Q50 10 56 -8" stroke="#D9381E" stroke-width="3.4" fill="none"/><path d="M52 -2l12 -18l4 6z" fill="url(#t-gold)" stroke="${INK}" stroke-width="1.8"/></g>`,
  6: () => '',
};
/** The props for chapter n: an inkwell with quills, a candle (lit in the first and last chapter), and the chapter's own trinket. */
export function propsSvg(n, { w = 264, h = 250 } = {}) {
  const lit = n === 1 || n === 6; const trinket = TRINKET[n] ? TRINKET[n](204, 182) : '';
  const parts = n === 1 || n === 6 ? candle(206, 140, lit) : trinket; // a candle takes the trinket's place in the first and last chapter
  return `<svg class="props" viewBox="0 0 264 250" width="${w}" height="${h}" aria-hidden="true"><defs><radialGradient id="pg-glow"><stop offset="0" stop-color="#FFC866" stop-opacity=".8"/><stop offset=".45" stop-color="#FFC866" stop-opacity=".25"/><stop offset="1" stop-color="#FFC866" stop-opacity="0"/></radialGradient></defs>${scraps(120, 40)}${inkwell(64, 188)}${parts}</svg>`;
}
/** The candle alone, lit or not, as its own small picture. */
export const candleSvg = (lit = true) => `<svg class="props" viewBox="-60 -80 120 180" width="60" height="90" aria-hidden="true"><defs><radialGradient id="pg-glow2"><stop offset="0" stop-color="#FFC866" stop-opacity=".8"/><stop offset=".45" stop-color="#FFC866" stop-opacity=".25"/><stop offset="1" stop-color="#FFC866" stop-opacity="0"/></radialGradient></defs>${candle(0, 0, lit).replace('url(#pg-glow)', 'url(#pg-glow2)')}</svg>`;
/** A tall pen jar for the narrow gap beside the portrait tray. */
export function quillJarSvg() {
  return `<svg class="props" viewBox="0 0 80 130" width="64" height="104" aria-hidden="true"><ellipse cx="40" cy="120" rx="30" ry="6" fill="#000" opacity=".3"/><path d="M16 118Q10 70 18 56H62Q70 70 64 118Q40 126 16 118Z" fill="#1F3FA8" stroke="${INK}" stroke-width="3"/><path d="M14 84Q40 94 66 84" stroke="url(#t-gold)" stroke-width="4" fill="none"/>${feather(70, '#F7F1E3', -14, 30, 62)}${feather(64, '#2F56C4', 10, 46, 62)}</svg>`;
}
