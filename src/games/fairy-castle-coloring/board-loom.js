// The weaver's pictures behind the border puzzles (p13, p14): a loom with warp threads and a little finished cloth, and a woven medallion inside a closed ring.
// Drawn in board units (600 x 600) behind the beads; they only decorate, they never show the answer.
import { INK } from './art/svg.js';

const WOOD = ['#8A5A30', '#5A3618', '#C08A52'];
/** A wooden beam with a lit top edge, a gold cap at each end and a row of pegs. */
const beam = (x0, x1, y, h) => `<rect x="${x0}" y="${y + 5}" width="${x1 - x0}" height="${h}" rx="8" fill="#000" opacity=".22"/><rect x="${x0}" y="${y}" width="${x1 - x0}" height="${h}" rx="8" fill="${WOOD[0]}" stroke="${INK}" stroke-width="3"/><rect x="${x0 + 6}" y="${y + 4}" width="${x1 - x0 - 12}" height="5" rx="2.5" fill="${WOOD[2]}" opacity=".75"/><path d="M${x0 + 20} ${y + h * 0.62}Q${(x0 + x1) / 2} ${y + h * 0.5} ${x1 - 20} ${y + h * 0.66}" stroke="${WOOD[1]}" stroke-width="2" fill="none" opacity=".6"/>`
  + [x0, x1 - 22].map((x) => `<rect x="${x}" y="${y - 3}" width="22" height="${h + 6}" rx="6" fill="url(#t-gold)" stroke="${INK}" stroke-width="2.6"/>`).join('')
  + Array.from({ length: 9 }, (_, i) => `<circle cx="${x0 + 54 + i * ((x1 - x0 - 108) / 8)}" cy="${y + h / 2 + 2}" r="3.4" fill="${WOOD[1]}" stroke="${INK}" stroke-width="1.2"/>`).join('');
const warp = (y0, y1) => Array.from({ length: 48 }, (_, i) => `<path d="M${14 + i * 12} ${y0}V${y1}" stroke="${INK}" stroke-width="3.4" stroke-opacity=".35"/><path d="M${14 + i * 12} ${y0}V${y1}" stroke="#EAD9AC" stroke-width="2" stroke-opacity=".95"/>`).join('');
/** Woven stripes across the full width, between y0 and y1: each stripe a colour, with weft lines and a diamond row in the indigo one. */
function cloth(y0, rows) {
  let y = y0, s = '';
  for (const [h, col, diamonds] of rows) {
    s += `<rect x="12" y="${y}" width="576" height="${h}" fill="${col}"/>`;
    for (let k = 3; k < h; k += 5) s += `<path d="M12 ${y + k}H588" stroke="#000" stroke-opacity=".14" stroke-width="1.4"/>`;
    for (let x = 14; x < 588; x += 12) s += `<path d="M${x} ${y}V${y + h}" stroke="#fff" stroke-opacity=".12" stroke-width="1.2"/>`;
    if (diamonds) for (let x = 36; x < 588; x += 48) s += `<path d="M${x} ${y + h / 2 - 11}l11 11l-11 11l-11 -11z" fill="none" stroke="#E3B84A" stroke-width="2.6" stroke-opacity=".9"/>`;
    y += h;
  }
  return s + `<path d="M12 ${y0 + 1}H588" stroke="${INK}" stroke-width="2.4"/><path d="M12 ${y}H588" stroke="${INK}" stroke-width="2.4"/>`;
}
const shuttle = (x, y) => `<g transform="translate(${x} ${y}) rotate(-8)"><ellipse cx="4" cy="14" rx="62" ry="9" fill="#000" opacity=".28"/><path d="M-62 0Q-30 -16 0 -16Q30 -16 62 0Q30 16 0 16Q-30 16 -62 0Z" fill="${WOOD[0]}" stroke="${INK}" stroke-width="3"/><path d="M-40 -2H40" stroke="${WOOD[1]}" stroke-width="3" stroke-linecap="round"/><rect x="-16" y="-8" width="32" height="12" rx="3" fill="#D9381E" stroke="${INK}" stroke-width="2"/><path d="M62 0Q90 4 120 -8" stroke="#D9381E" stroke-width="3" fill="none"/></g>`;
const reed = (y) => `<rect x="10" y="${y}" width="580" height="12" rx="4" fill="${WOOD[0]}" stroke="${INK}" stroke-width="2.6"/>` + Array.from({ length: 58 }, (_, i) => `<path d="M${16 + i * 10} ${y + 12}v14" stroke="${INK}" stroke-width="1.6" stroke-opacity=".55"/>`).join('') + `<rect x="10" y="${y}" width="580" height="4" rx="2" fill="${WOOD[2]}" opacity=".7"/>`;
const skein = (x, y, col) => `<g transform="translate(${x} ${y})"><ellipse cy="28" rx="34" ry="6" fill="#000" opacity=".2"/><ellipse rx="30" ry="26" fill="${col}" stroke="${INK}" stroke-width="2.8"/>${[-14, -6, 2, 10].map((d) => `<path d="M-28 ${d}Q0 ${d + 14} 28 ${d - 4}" stroke="#000" stroke-opacity=".22" stroke-width="1.6" fill="none"/>`).join('')}<path d="M-4 -24Q10 -40 30 -30" stroke="${col}" stroke-width="3" fill="none"/></g>`;

/** p13: a loom. Warp threads hang from the top beam to the cloth beam, two heddle rods and a reed, with a woven cloth growing below the border's rail. */
export function loomStrip() {
  const rail = `<rect x="-6" y="246" width="612" height="108" rx="14" fill="#000" opacity=".25" transform="translate(0 6)"/><rect x="-6" y="246" width="612" height="108" rx="14" fill="#3A2718" stroke="${INK}" stroke-width="3.4"/><rect x="-1" y="251" width="602" height="98" rx="10" fill="none" stroke="url(#t-gold)" stroke-width="3"/>`;
  const rods = [120, 168].map((y) => `<rect x="10" y="${y}" width="580" height="9" rx="4.5" fill="${WOOD[2]}" stroke="${INK}" stroke-width="2.4"/>` + Array.from({ length: 16 }, (_, i) => `<path d="M${30 + i * 36} ${y + 9}q4 14 0 26" stroke="#8A5A12" stroke-width="2.4" fill="none"/>`).join('')).join('');
  return `<g pointer-events="none">${warp(52, 548)}${cloth(370, [[22, '#9E3B2B'], [18, '#D4A238'], [34, '#2A4284', true], [18, '#5F7A3A'], [20, '#EBDDB4'], [16, '#9E3B2B'], [30, '#2A4284']])}${rods}${reed(344)}${rail}${beam(4, 596, 8, 44)}${beam(4, 596, 548, 44)}${skein(70, 90, '#D9381E')}${skein(530, 92, '#E3AC1E')}${shuttle(436, 462)}</g>`;
}
/** p14: a woven medallion inside the closed ring of beads: linen with an eight-point star in madder, indigo and gold, and a gold frame. Its middle stays clear for the initial. */
export function loomRing() {
  const cx = 302, cy = 296; const sq = (r, rot) => { const p = Array.from({ length: 4 }, (_, i) => { const a = (rot + i * 90) * Math.PI / 180; return `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`; }); return `M${p.join('L')}Z`; };
  const panel = `<rect x="150" y="186" width="304" height="220" rx="10" fill="#E9D9B0" stroke="${INK}" stroke-width="3.4"/>` + Array.from({ length: 25 }, (_, i) => `<path d="M${160 + i * 12} 190V402" stroke="#B79B62" stroke-width="1.6" stroke-opacity=".6"/>`).join('') + Array.from({ length: 18 }, (_, i) => `<path d="M154 ${196 + i * 12}H450" stroke="#B79B62" stroke-width="1.2" stroke-opacity=".4"/>`).join('');
  const star = `<path d="${sq(112, 0)}" fill="#9E3B2B" fill-opacity=".85" stroke="${INK}" stroke-width="2.6"/><path d="${sq(112, 45)}" fill="#2A4284" fill-opacity=".85" stroke="${INK}" stroke-width="2.6"/><path d="${sq(84, 22.5)}" fill="none" stroke="#E3B84A" stroke-width="3.2"/><path d="${sq(84, 67.5)}" fill="none" stroke="#E3B84A" stroke-width="3.2"/><circle cx="${cx}" cy="${cy}" r="72" fill="#E9D9B0" stroke="#E3B84A" stroke-width="4"/>`;
  const corners = [[176, 210], [428, 210], [176, 382], [428, 382]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 90, 180, 270].map((a) => `<ellipse cx="0" cy="-8" rx="4.4" ry="8" fill="#5F7A3A" stroke="${INK}" stroke-width="1.6" transform="rotate(${a})"/>`).join('')}<circle r="3.4" fill="#D9381E" stroke="${INK}" stroke-width="1.4"/></g>`).join('');
  const frame = `<rect x="150" y="186" width="304" height="220" rx="10" fill="none" stroke="url(#t-gold)" stroke-width="5"/><rect x="160" y="196" width="284" height="200" rx="6" fill="none" stroke="${INK}" stroke-width="1.6" stroke-opacity=".6" stroke-dasharray="6 5"/>`;
  return `<g pointer-events="none"><ellipse cx="${cx}" cy="${cy + 12}" rx="170" ry="130" fill="#000" opacity=".12"/>${panel}${star}${corners}${frame}</g>`;
}
