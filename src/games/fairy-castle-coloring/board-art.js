// Small ink illustrations that make each picture a picture, not just shapes (DESIGN.md 6.6). Drawn in board units.
// DETAILS[puzzleId][regionId] sits on that region; _board() is drawn behind every region; _front() on top of them all (never takes a tap).
import { INK } from './art/svg.js';
import { PUZZLE_BY_ID } from './puzzles.js';
import { regionRings, bbox, inside, edgeDist } from './shapes.js';
import { mulberry } from './art/svg.js';
import { loomStrip, loomRing } from './board-loom.js';
import { cloud } from './art-kit.js';

const ink = (d, w = 2.2, o = 0.8, extra = '') => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-opacity="${o}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const rod = (x0, x1, y) => `<path d="M${x0 - 16} ${y + 8}H${x1 + 16}" stroke="#000" stroke-opacity=".25" stroke-width="9" stroke-linecap="round" transform="translate(0 6)"/><rect x="${x0 - 14}" y="${y - 7}" width="${x1 - x0 + 28}" height="14" rx="7" fill="url(#t-gold)" stroke="${INK}" stroke-width="3"/><circle cx="${x0 - 16}" cy="${y}" r="12" fill="url(#t-gold)" stroke="${INK}" stroke-width="3"/><circle cx="${x1 + 16}" cy="${y}" r="12" fill="url(#t-gold)" stroke="${INK}" stroke-width="3"/>`;
const cords = (x0, x1, y0, y1) => `<path d="M${x0 + 20} ${y0}L${(x0 + x1) / 2} ${y0 - 44}L${x1 - 20} ${y0}" fill="none" stroke="#8A5A12" stroke-width="4"/><path d="M${x0 + 20} ${y0}L${(x0 + x1) / 2} ${y0 - 44}L${x1 - 20} ${y0}" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".6"/><circle cx="${(x0 + x1) / 2}" cy="${y0 - 46}" r="6" fill="url(#t-gold)" stroke="${INK}" stroke-width="2"/>`;
const fringe = (x0, x1, y) => { let s = ''; for (let x = x0 + 5; x < x1; x += 11) s += `<path d="M${x} ${y}V${y + 13}" stroke="url(#t-gold)" stroke-width="4" stroke-linecap="round"/><path d="M${x} ${y}V${y + 13}" stroke="${INK}" stroke-width="1" opacity=".5" transform="translate(1.4 0)"/>`; return s; };
const sprig = (x, y, k = 1) => ink(`M${x} ${y}q${-3 * k} ${-12 * k} 0 ${-18 * k}M${x} ${y}q${6 * k} ${-8 * k} ${10 * k} ${-10 * k}M${x} ${y}q${-6 * k} ${-6 * k} ${-10 * k} ${-8 * k}`, 2, 0.7);
const bird = (x, y, k = 1) => ink(`M${x} ${y}q${6 * k} ${-8 * k} ${12 * k} 0q${6 * k} ${-8 * k} ${12 * k} 0`, 2.4, 0.8);
const cellDiamond = (p) => p.regions.map((r) => { const b = bbox(regionRings(p, r)); const cx = b.x0 + b.w / 2, cy = b.y0 + b.h / 2, k = Math.min(b.w, b.h) * 0.26; return ink(`M${cx} ${cy - k}L${cx + k} ${cy}L${cx} ${cy + k}L${cx - k} ${cy}Z`, 1.8, 0.28); }).join('');
const gridLines = (p) => { const u = p.unit; if (!u) return ''; let s = ''; for (let c = 0; c <= u.cols; c++) s += `M${u.x + c * u.size} ${u.y}V${u.y + u.rows * u.size}`; for (let r = 0; r <= u.rows; r++) s += `M${u.x} ${u.y + r * u.size}H${u.x + u.cols * u.size}`; return ink(s, 1.6, 0.3, 'stroke-dasharray="5 6"'); };
/** The ink outline round every piece of a cell-built board (p09): the edges between cells of different pieces and the outer edge. */
const pieceOutlines = (p) => {
  const u = p.unit; if (!u) return ''; const owner = {}; for (const r of p.regions) for (const [c, rw] of r.cells || []) owner[`${c},${rw}`] = r.id;
  let d = ''; const S = u.size;
  for (const r of p.regions) for (const [c, rw] of r.cells || []) {
    const x = u.x + c * S, y = u.y + rw * S;
    if (owner[`${c},${rw - 1}`] !== r.id) d += `M${x} ${y}h${S}`; if (owner[`${c},${rw + 1}`] !== r.id) d += `M${x} ${y + S}h${S}`;
    if (owner[`${c - 1},${rw}`] !== r.id) d += `M${x} ${y}v${S}`; if (owner[`${c + 1},${rw}`] !== r.id) d += `M${x + S} ${y}v${S}`;
  }
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="7" stroke-opacity=".28" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${INK}" stroke-width="3.4" stroke-opacity=".9" stroke-linecap="round" stroke-linejoin="round"/>`;
};
const seedIcon = (kind, x, y) => kind === 0 ? `<g transform="translate(${x} ${y})">${ink('M-14 10V-4L0 -16L14 -4V10Z', 3, 0.85, 'fill="#F7F1E3" fill-opacity=".9"')}${ink('M-4 10V2H4V10', 2.2, 0.8)}</g>` : kind === 1 ? `<g transform="translate(${x} ${y})"><circle cy="-6" r="12" fill="#2E8B5B" stroke="${INK}" stroke-width="2.6"/>${ink('M0 6V16', 3.4, 0.9)}</g>` : `<g transform="translate(${x} ${y})">${ink('M-12 12Q-12 -10 0 -14Q12 -10 12 12Z', 3, 0.85, 'fill="url(#t-gold)"')}${ink('M0 12V18', 2.6, 0.9)}</g>`;
const compass = (x, y, r) => `<g transform="translate(${x} ${y})" pointer-events="none"><circle r="${r}" fill="#F4E8CC" fill-opacity=".85" stroke="${INK}" stroke-width="3"/><circle r="${r * 0.78}" fill="none" stroke="${INK}" stroke-width="1.4" opacity=".6"/><path d="M0 ${-r * 0.95}L${r * 0.16} 0L0 ${r * 0.95}L${-r * 0.16} 0Z" fill="#D9381E" stroke="${INK}" stroke-width="2"/><path d="M${-r * 0.95} 0L0 ${-r * 0.16}L${r * 0.95} 0L0 ${r * 0.16}Z" fill="#1F3FA8" stroke="${INK}" stroke-width="2"/><circle r="${r * 0.12}" fill="url(#t-gold)" stroke="${INK}" stroke-width="2"/><text y="${-r * 1.08}" text-anchor="middle" font-size="${r * 0.42}" fill="${INK}" style="font-family:MedievalSharp,serif">N</text></g>`;
/** The Priory of p17: a bell tower with a gold cross, bigger than the other lands' marks, with its name on a small tag. */
const priory = (x, y) => `<g transform="translate(${x} ${y})" pointer-events="none"><g transform="scale(1.8)">${ink('M-12 14V-6L0 -18L12 -6V14Z', 2.6, 0.9, 'fill="#F7F1E3" fill-opacity=".95"')}${ink('M-4 14V4H4V14', 2, 0.85)}<path d="M0 -18V-32M-6 -27H6" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M0 -18V-32M-6 -27H6" stroke="#D9A93A" stroke-width="3" stroke-linecap="round"/>${ink('M-6 -6Q0 -12 6 -6V0H-6Z', 1.8, 0.85, 'fill="url(#t-gold)"')}</g><rect x="-62" y="36" width="124" height="40" rx="6" fill="#F4E8CC" stroke="${INK}" stroke-width="3"/><text y="66" text-anchor="middle" font-size="31" fill="#2B1D14" style="font-family:MedievalSharp,serif">Priory</text></g>`;
/** Old-map furniture: grass tufts and small hill marks scattered inside each land (never near its border or its mark), a ruled neat-line and a scale bar. */
const mapDecor = (p) => {
  const R = mulberry(p.id.charCodeAt(2) * 17); let s = '';
  for (const r of p.regions) {
    const rings = regionRings(p, r); const b = bbox(rings); let n = 0;
    for (let t = 0; t < 120 && n < 7; t++) {
      const x = b.x0 + R() * b.w, y = b.y0 + R() * b.h; if (!inside(rings, x, y) || edgeDist(rings, x, y) < 26 || Math.hypot(x - r.seed[0], y - r.seed[1]) < 58) continue; n++;
      s += n % 3 === 0 ? ink(`M${x - 11} ${y + 5}Q${x - 4} ${y - 9} ${x} ${y - 9}Q${x + 5} ${y - 9} ${x + 11} ${y + 5}M${x - 5} ${y + 5}Q${x} ${y - 2} ${x + 4} ${y + 5}`, 2, 0.4) : ink(`M${x - 5} ${y}q2 -9 5 -12M${x} ${y}q0 -11 1 -15M${x + 5} ${y}q-2 -9 -5 -12`, 2, 0.42);
    }
  }
  s += `<rect x="6" y="6" width="988" height="738" fill="none" stroke="${INK}" stroke-width="2" stroke-opacity=".55"/><rect x="14" y="14" width="972" height="722" fill="none" stroke="${INK}" stroke-width="5" stroke-opacity=".35"/>`;
  s += Array.from({ length: 6 }, (_, i) => `<rect x="${60 + i * 36}" y="690" width="36" height="9" fill="${i % 2 ? '#F4E8CC' : '#2B1D14'}" stroke="${INK}" stroke-width="1.6"/>`).join('') + `<path d="M60 684V704M276 684V704" stroke="${INK}" stroke-width="2.4"/>`;
  return s;
};
const mapIcons = (id) => () => { const p = PUZZLE_BY_ID[id]; return mapDecor(p) + p.regions.map((r, i) => (id === 'p17' && r.id === 'm6' ? priory(r.seed[0], r.seed[1] - 8) : seedIcon(i % 3, r.seed[0], r.seed[1]))).join('') + compass(id === 'p16' ? 930 : 930, 690, 42); };
const slats = (ring, n, vertical) => { const b = bbox([ring]); return ''; };

const treeInk = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})">${ink('M0 0V-14', 3, 0.8)}<circle cy="-24" r="13" fill="none" stroke="${INK}" stroke-width="2.4" stroke-opacity=".8"/></g>`;
const skyArt = () => `<rect x="0" y="0" width="600" height="450" fill="url(#g-pale)"/><linearGradient id="g-pale" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B9C6CC"/><stop offset="1" stop-color="#E6EDEA"/></linearGradient><path d="M70 40q22 -22 48 -6q22 -16 40 4q-44 10 -88 2Z" fill="#fff" fill-opacity=".8" stroke="${INK}" stroke-width="2" stroke-opacity=".6"/><path d="M380 28q22 -22 48 -6q22 -16 40 4q-44 10 -88 2Z" fill="#fff" fill-opacity=".8" stroke="${INK}" stroke-width="2" stroke-opacity=".6"/>`;
const rain = () => Array.from({ length: 34 }, (_, i) => `<path d="M${(i * 71) % 600} ${(i * 47) % 440}l-7 17" stroke="#EAF2F5" stroke-width="2" stroke-opacity=".55" stroke-linecap="round"/>`).join('');
const lantern = () => `<circle cx="40" cy="40" r="64" fill="url(#glow-s)" opacity=".9"/><path d="M26 20V10M54 20V10" stroke="${INK}" stroke-width="3"/><path d="M26 22H54L58 34V58L50 66H30L22 58V34Z" fill="#FFC866" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M40 28Q30 40 40 54Q50 40 40 28Z" fill="#FFF3B0" stroke="#F29A3C" stroke-width="2"/>`;
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
/** n plank lines across a four-cornered face (a, b along the top edge direction; the lines run from edge a-d to edge b-c). */
function slat(a, b, c, d, n) { let s = ''; for (let i = 1; i <= n; i++) { const t = i / (n + 1); const p0 = lerp(a, d, t), p1 = lerp(b, c, t); s += `M${p0[0]} ${p0[1]}L${p1[0]} ${p1[1]}`; } return ink(s, 2, 0.4); }
const band = (a, b, c, d) => { const p = (t) => [lerp(a, b, t), lerp(d, c, t)]; const [l0, l1] = p(0.18), [r0, r1] = p(0.82); void l1; void r1; return ink(`M${l0[0]} ${l0[1]}L${l0[0]} ${lerp(a, d, 1)[1]}`, 1, 0); };
const house = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-13 0V-17H13V0Z" fill="#F7F1E3" fill-opacity=".75" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-17 -16L0 -30L17 -16Z" fill="#B9553C" fill-opacity=".65" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><rect x="-3" y="-11" width="6" height="11" fill="${INK}" fill-opacity=".55"/></g>`;
const village = (x, y, f = 0) => [0, 1, 2].map((i) => house(x + i * 46 + (f ? 14 : 0), y + (i % 2) * 8 - (f ? i * 3 : 0), 0.8 + (i % 2) * 0.15)).join('');
const church = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-17 0V-26H17V0Z" fill="#F7F1E3" fill-opacity=".8" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-9 -26V-52H9V-26ZM-12 -52L0 -78L12 -52Z" fill="#F7F1E3" fill-opacity=".8" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M0 -78V-92M-5 -86H5" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"/><path d="M-4 0V-12A4 4 0 0 1 4 -12V0Z" fill="${INK}" fill-opacity=".6"/></g>`;
const sheep = (x, y) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="0" rx="20" ry="13" fill="#F7F1E3" fill-opacity=".9" stroke="${INK}" stroke-width="2.2"/><ellipse cx="-20" cy="-3" rx="8" ry="7" fill="#4E3222" stroke="${INK}" stroke-width="2"/><path d="M-12 10v9M12 10v9" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M-8 -6q4 -5 8 0M2 -8q4 -5 8 0" fill="none" stroke="${INK}" stroke-width="1.6" stroke-opacity=".5"/></g>`;
const fence = (y) => `<path d="M0 ${y}H600M0 ${y + 18}H600" stroke="${INK}" stroke-width="3" stroke-opacity=".75"/><path d="M0 ${y}H600M0 ${y + 18}H600" stroke="#C9A06A" stroke-width="1.4" stroke-opacity=".8" transform="translate(0 -1)"/>` + Array.from({ length: 16 }, (_, i) => `<path d="M${14 + i * 38} ${y - 10}V${y + 30}" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-opacity=".8"/>`).join('');
const cabbage = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse rx="14" ry="11" fill="none" stroke="${INK}" stroke-width="2.4" stroke-opacity=".75"/><path d="M-8 2Q0 -10 8 2M-4 0Q0 -6 4 0" fill="none" stroke="${INK}" stroke-width="1.8" stroke-opacity=".6"/></g>`;
/** The lantern shed behind the two boxes: plaster wall with planks and a shelf of jars, a plank floor, and the soft shadows the boxes throw away from the lamp. */
const shed = () => {
  let s = `<rect x="0" y="0" width="600" height="320" fill="#E6D6AE"/>${Array.from({ length: 13 }, (_, i) => `<path d="M${i * 50} 0V320" stroke="${INK}" stroke-width="2" stroke-opacity=".22"/>`).join('')}<rect x="0" y="300" width="600" height="20" fill="#8A5A30" stroke="${INK}" stroke-width="2.6"/>`;
  s += `<path d="M0 320H600V450H0Z" fill="#B98A5A"/>${Array.from({ length: 9 }, (_, i) => { const x = i * 75; return `<path d="M${300 + (x - 300) * 0.55} 320L${x - 20} 450" stroke="${INK}" stroke-width="2" stroke-opacity=".3"/>`; }).join('')}<path d="M0 360H600M0 408H600" stroke="${INK}" stroke-width="2" stroke-opacity=".25"/>`;
  s += `<rect x="372" y="86" width="200" height="12" rx="3" fill="#8A5A30" stroke="${INK}" stroke-width="3"/>${[[392, '#C9484A'], [446, '#E3AC1E'], [500, '#4E7AB8']].map(([x, c]) => `<path d="M${x} 86V52Q${x} 44 ${x + 8} 44H${x + 26}Q${x + 34} 44 ${x + 34} 52V86Z" fill="${c}" fill-opacity=".8" stroke="${INK}" stroke-width="2.6"/><rect x="${x + 6}" y="36" width="22" height="8" fill="#8A5A30" stroke="${INK}" stroke-width="2"/>`).join('')}`;
  s += `<path d="M560 110V300" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M560 110V300" stroke="#A8723E" stroke-width="5" stroke-linecap="round"/><path d="M540 300H580M544 300V318M552 300V318M560 300V318M568 300V318M576 300V318" stroke="${INK}" stroke-width="3"/>`;
  s += `<ellipse cx="226" cy="354" rx="128" ry="24" fill="#000" opacity=".22"/><ellipse cx="486" cy="376" rx="124" ry="24" fill="#000" opacity=".22"/>`;
  return s;
};
export const DETAILS = {
  p01: { _board: () => rod(90, 510, 52) + cords(90, 510, 52, 70) + `<rect x="90" y="380" width="420" height="4" fill="#000" opacity=".12"/>`, _front: () => fringe(90, 510, 380) },
  p02: { _front: () => [[120, 150, 0.9], [510, 64, 0.55]].map(([x, y, k]) => `<path d="${cloud(x, y, k)}" fill="#fff" fill-opacity=".55" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-opacity=".8"/>`).join('') + ink('M300 450Q250 400 330 376Q410 352 360 318Q330 296 380 282', 14, 0.12) + ink('M300 450Q250 400 330 376Q410 352 360 318Q330 296 380 282', 2, 0.45, 'stroke-dasharray="7 7"') + house(110, 318, 1.2) + treeInk(180, 330, 1) + treeInk(520, 300, 0.9) + treeInk(560, 322, 0.7) + sheep(430, 404) + ink('M410 92L410 74M410 248V266M342 170H322M478 170H498M362 122L350 110M458 122L470 110M362 218L350 230M458 218L470 230', 3, 0.75) + bird(110, 90, 1.2) + bird(160, 62, 0.9) + bird(236, 112, 1) + sprig(120, 340, 1.6) + sprig(300, 350, 1.4) + sprig(480, 330, 1.3) + `<circle cx="210" cy="372" r="5" fill="#F7F1E3" stroke="${INK}" stroke-width="1.6"/><circle cx="352" cy="360" r="5" fill="#D9381E" stroke="${INK}" stroke-width="1.6"/><circle cx="458" cy="384" r="5" fill="#F7F1E3" stroke="${INK}" stroke-width="1.6"/>` },
  p03: { _front: () => {
    const leg = (x, y) => `<path d="M${x} ${y}V${y + 26}" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="M${x} ${y}V${y + 26}" stroke="#7A5A44" stroke-width="11" stroke-linecap="round"/><ellipse cx="${x}" cy="${y + 30}" rx="11" ry="6" fill="#2B1D14"/>`;
    const curl = (x, y, r = 8) => ink(`M${x - r} ${y}a${r} ${r} 0 1 1 ${r} ${r}a${r * 0.55} ${r * 0.55} 0 1 1 ${-r * 0.55} ${-r * 0.55}`, 2.4, 0.55);
    return bird(90, 80, 1.2) + bird(470, 60)
      + leg(212, 372) + leg(262, 384) + leg(328, 384) + leg(372, 372)
      + [[220, 322], [255, 292], [290, 276], [330, 288], [352, 318], [262, 340], [316, 346], [226, 356], [290, 318], [344, 350]].map(([x, y]) => curl(x, y)).join('')
      + `<circle cx="400" cy="300" r="13" fill="#F3E3B0" stroke="${INK}" stroke-width="2.4"/><circle cx="418" cy="304" r="10" fill="#F3E3B0" stroke="${INK}" stroke-width="2.2"/><circle cx="384" cy="304" r="10" fill="#F3E3B0" stroke="${INK}" stroke-width="2.2"/>`
      + `<ellipse cx="364" cy="326" rx="25" ry="11" fill="#4E3222" stroke="${INK}" stroke-width="2.6" transform="rotate(28 364 326)"/><ellipse cx="446" cy="326" rx="25" ry="11" fill="#4E3222" stroke="${INK}" stroke-width="2.6" transform="rotate(-28 446 326)"/><path d="M350 330q10 8 24 6M456 330q-10 8 -24 6" stroke="#F2B5A0" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>`
      + `<ellipse cx="406" cy="352" rx="22" ry="15" fill="#C9A07A" stroke="${INK}" stroke-width="2.2"/><circle cx="391" cy="328" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="421" cy="328" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="392.5" cy="329" r="4.2" fill="${INK}"/><circle cx="422.5" cy="329" r="4.2" fill="${INK}"/><circle cx="394" cy="327.4" r="1.5" fill="#fff"/><circle cx="424" cy="327.4" r="1.5" fill="#fff"/>`
      + `<path d="M399 346Q406 342 413 346Q406 354 399 346Z" fill="#2B1D14"/>` + ink('M406 352V358M396 361Q406 368 416 361', 2.4, 0.9);
  } },
  p04: {
    _board: () => skyArt(), _front: () => rain(),
    hills: `${Array.from({ length: 11 }, (_, i) => treeInk(24 + i * 54, 78 - (i % 3) * 2, 0.55 + (i % 2) * 0.15)).join('')}${village(60, 150)}${village(380, 146, 1)}${church(300, 168)}${ink('M300 214Q280 196 300 182Q322 170 300 160', 2.6, 0.45, 'stroke-dasharray="6 5"')}`,
    hedge: `${Array.from({ length: 13 }, (_, i) => ink(`M${i * 48 - 4} 246q24 -34 48 0`, 2.6, 0.7)).join('')}${Array.from({ length: 13 }, (_, i) => `<circle cx="${i * 48 + 18}" cy="${232 + (i % 2) * 6}" r="2.8" fill="#D9381E" fill-opacity=".7" stroke="${INK}" stroke-width="1.2"/>`).join('')}${[[110, 296], [330, 312], [470, 288]].map(([x, y]) => sheep(x, y)).join('')}${fence(350)}${ink('M268 372Q290 340 300 300Q312 262 332 250M332 372Q330 346 336 310Q344 274 352 252', 2.2, 0.38)}`,
    bed: `${[0, 1, 2].map((r) => Array.from({ length: 8 - r }, (_, i) => cabbage(44 + i * 70 + r * 22, 392 + r * 20, 1 + r * 0.14)).join('')).join('')}${ink('M0 386H600M0 408H600M0 432H600', 1.6, 0.3)}`,
  },
  p05: {
    _board: () => skyArt(), _front: () => rain(),
    hills: `${Array.from({ length: 6 }, (_, i) => treeInk(60 + i * 100, 78, 0.7)).join('')}${village(90, 118)}${village(330, 112, 1)}<path d="M470 66V36H486V66ZM466 36L478 22L490 36Z" fill="#F7F1E3" fill-opacity=".6" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`,
    wall: `<path d="M268 214V178A32 32 0 0 1 332 178V214Z" fill="#7A5230" fill-opacity=".55" stroke="${INK}" stroke-width="3"/><path d="M300 150V214M268 184H332" stroke="${INK}" stroke-width="2" stroke-opacity=".6"/>${ink('M0 164H600M0 178H600M0 192H600', 1.6, 0.35)}${Array.from({ length: 30 }, (_, i) => ink(`M${i * 22 + (i % 2) * 10} ${164 + (i % 2) * 14}v14`, 1.4, 0.3)).join('')}`,
    orchard: `${Array.from({ length: 7 }, (_, i) => `<g>${ink(`M${40 + i * 86} 252V230`, 3, 0.8)}<circle cx="${40 + i * 86}" cy="214" r="20" fill="none" stroke="${INK}" stroke-width="2.4" stroke-opacity=".8"/><circle cx="${34 + i * 86}" cy="210" r="3.4" fill="#D9381E" stroke="${INK}" stroke-width="1.2"/><circle cx="${48 + i * 86}" cy="218" r="3.4" fill="#D9381E" stroke="${INK}" stroke-width="1.2"/></g>`).join('')}`,
    path: `${Array.from({ length: 14 }, (_, i) => `<ellipse cx="${20 + i * 44}" cy="${320 + (i % 3) * 14}" rx="7" ry="4" fill="none" stroke="${INK}" stroke-width="1.8" stroke-opacity=".5"/>`).join('')}`,
    roses: `${Array.from({ length: 9 }, (_, i) => `<g transform="translate(${34 + i * 66} ${396 + (i % 2) * 22})"><circle r="11" fill="none" stroke="${INK}" stroke-width="2.2" stroke-opacity=".85"/><path d="M0 -3a3 3 0 1 1 3 3a6 6 0 1 1 -6 -6" fill="none" stroke="${INK}" stroke-width="1.6" stroke-opacity=".8"/></g>`).join('')}`,
  },
  p06: { _board: () => shed() + lantern(), 'clay.left': slat([70, 178], [170, 236], [170, 356], [70, 298], 3), 'clay.right': slat([170, 236], [270, 178], [270, 298], [170, 356], 3), 'clay.top': slat([70, 178], [170, 120], [270, 178], [170, 236], 4), 'moss.left': slat([340, 212], [430, 264], [430, 374], [340, 322], 3) + band([340, 212], [430, 264], [430, 374], [340, 322]), 'moss.right': slat([430, 264], [520, 212], [520, 322], [430, 374], 3) + band([430, 264], [520, 212], [520, 322], [430, 374]), 'moss.top': `<circle cx="430" cy="212" r="8" fill="url(#t-gold)" stroke="${INK}" stroke-width="2"/>` },
  p07: { _board: () => rod(60, 360, 118) + cords(60, 360, 118, 140), _front: () => gridLines(PUZZLE_BY_ID.p07) + fringe(60, 360, 450) },
  p08: { _board: () => `<circle cx="230" cy="300" r="226" fill="url(#t-gold)" stroke="${INK}" stroke-width="4"/><circle cx="230" cy="300" r="214" fill="none" stroke="${INK}" stroke-width="1.6" opacity=".6"/>`, _front: () => `<circle cx="230" cy="300" r="34" fill="url(#t-lapis)" stroke="${INK}" stroke-width="3.4"/><circle cx="230" cy="300" r="34" fill="none" stroke="url(#t-gold)" stroke-width="5"/><circle cx="230" cy="300" r="12" fill="url(#t-gold)" stroke="${INK}" stroke-width="2"/>` },
  p09: { _front: () => gridLines(PUZZLE_BY_ID.p09) + pieceOutlines(PUZZLE_BY_ID.p09) },
  p10: { _front: () => cellDiamond(PUZZLE_BY_ID.p10) },
  p11: { _front: () => cellDiamond(PUZZLE_BY_ID.p11) },
  p12: { _front: () => `<circle cx="300" cy="300" r="294" fill="none" stroke="url(#t-gold)" stroke-width="9"/><circle cx="300" cy="300" r="294" fill="none" stroke="${INK}" stroke-width="2.4"/><circle cx="300" cy="300" r="100" fill="none" stroke="url(#t-gold)" stroke-width="5"/>` },
  p13: { _board: loomStrip },
  p14: { _board: loomRing },
  p15: { _board: () => `<path d="M40 232Q70 200 170 150Q250 70 320 70Q480 70 540 240Q560 300 540 340Q480 520 330 530Q170 540 70 400Q40 330 40 232Z" fill="#6E5F55" stroke="${INK}" stroke-width="4"/>` },
  p16: { _front: mapIcons('p16') }, p17: { _front: mapIcons('p17') }, p18: { _front: mapIcons('p18') },
};
