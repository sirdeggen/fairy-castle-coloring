// Two full places drawn with more care than the rest: the rain garden (chapter 2) and the weaver's hall (chapter 5).
// Each returns SVG for the foreground of a chapter view; the sky or wall behind it is painted by views.js.
import { INK, f1, mulberry } from './svg.js';

const leaf = (x, y, len, ang, c) => `<path d="M${f1(x)} ${f1(y)}q${f1(len * 0.2 * Math.cos(ang))} ${f1(-len * 0.5)} ${f1(len * Math.sin(ang))} ${f1(-len * 0.8)}q${f1(-len * 0.1)} ${f1(len * 0.45)} ${f1(-len * Math.sin(ang))} ${f1(len * 0.8)}z" fill="${c}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
/** One plant with a stem, leaves and a head: a tulip, a lavender spike, a daisy or a sunflower. */
function plant(x, y, k, type, seed) {
  const R = mulberry(Math.abs(seed) + 1); const h = (46 + R() * 22) * k; const sway = (R() - 0.5) * 10 * k; let s = '';
  s += `<ellipse cx="${f1(x)}" cy="${f1(y + 2)}" rx="${f1(14 * k)}" ry="${f1(4 * k)}" fill="#000" opacity=".2"/>`;
  s += `<path d="M${f1(x)} ${f1(y)}Q${f1(x + sway * 0.4)} ${f1(y - h * 0.5)} ${f1(x + sway)} ${f1(y - h)}" stroke="${INK}" stroke-width="${f1(5.4 * k)}" fill="none" stroke-linecap="round"/><path d="M${f1(x)} ${f1(y)}Q${f1(x + sway * 0.4)} ${f1(y - h * 0.5)} ${f1(x + sway)} ${f1(y - h)}" stroke="#3E9A5A" stroke-width="${f1(3 * k)}" fill="none" stroke-linecap="round"/>`;
  s += leaf(x, y - h * 0.22, 26 * k, 1.1, '#2E8B5B') + leaf(x, y - h * 0.3, 24 * k, -1.1, '#3E9A5A');
  const hx = x + sway, hy = y - h; const col = [['#D9381E', '#F0765A'], ['#E3AC1E', '#FFD66B'], ['#7A4FA8', '#B98AD8'], ['#F7F1E3', '#fff']][Math.abs(seed) % 4];
  if (type === 0) s += `<path d="M${f1(hx - 9 * k)} ${f1(hy)}Q${f1(hx - 11 * k)} ${f1(hy - 20 * k)} ${f1(hx - 4 * k)} ${f1(hy - 24 * k)}L${f1(hx)} ${f1(hy - 16 * k)}L${f1(hx + 4 * k)} ${f1(hy - 24 * k)}Q${f1(hx + 11 * k)} ${f1(hy - 20 * k)} ${f1(hx + 9 * k)} ${f1(hy)}Q${f1(hx)} ${f1(hy + 8 * k)} ${f1(hx - 9 * k)} ${f1(hy)}Z" fill="${col[0]}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><path d="M${f1(hx - 3 * k)} ${f1(hy - 2 * k)}Q${f1(hx - 5 * k)} ${f1(hy - 14 * k)} ${f1(hx - 2 * k)} ${f1(hy - 18 * k)}" stroke="${col[1]}" stroke-width="${f1(2.4 * k)}" fill="none" stroke-linecap="round"/>`;
  else if (type === 1) for (let i = 0; i < 6; i++) s += `<ellipse cx="${f1(hx + (i % 2 ? 2 : -2) * k)}" cy="${f1(hy - i * 6.4 * k)}" rx="${f1((6.5 - i * 0.6) * k)}" ry="${f1(4.4 * k)}" fill="${i % 2 ? '#8E63C0' : '#7A4FA8'}" stroke="${INK}" stroke-width="1.6"/>`;
  else { const n = type === 2 ? 8 : 11; for (let i = 0; i < n; i++) { const a = (i * Math.PI * 2) / n; s += `<ellipse cx="${f1(hx + 11 * k * Math.cos(a))}" cy="${f1(hy + 11 * k * Math.sin(a))}" rx="${f1(8 * k)}" ry="${f1(4.4 * k)}" transform="rotate(${f1((a * 180) / Math.PI)} ${f1(hx + 11 * k * Math.cos(a))} ${f1(hy + 11 * k * Math.sin(a))})" fill="${type === 2 ? '#F7F1E3' : '#E3AC1E'}" stroke="${INK}" stroke-width="1.5"/>`; } s += `<circle cx="${f1(hx)}" cy="${f1(hy)}" r="${f1((type === 2 ? 6.4 : 8.4) * k)}" fill="${type === 2 ? '#E3AC1E' : '#6B4630'}" stroke="${INK}" stroke-width="1.8"/>`; }
  return s;
}
const puddle = (x, y, w) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(w)}" ry="${f1(w * 0.22)}" fill="#7FA3B8" stroke="${INK}" stroke-width="2.4"/><ellipse cx="${f1(x - w * 0.2)}" cy="${f1(y - 2)}" rx="${f1(w * 0.6)}" ry="${f1(w * 0.1)}" fill="#CFE3EE" opacity=".6"/>${[0.35, 0.6].map((r, i) => `<ellipse cx="${f1(x + w * 0.2 * (i ? -1 : 1))}" cy="${f1(y)}" rx="${f1(w * r * 0.5)}" ry="${f1(w * r * 0.11)}" fill="none" stroke="#fff" stroke-width="1.8" opacity=".75"/>`).join('')}`;
/** The pigment shed: plank walls, a shingled roof, a lit window, a door and jars of pigment under the eave. */
function shed(x, y, w, h) {
  let s = `<ellipse cx="${f1(x + w / 2)}" cy="${f1(y + h + 4)}" rx="${f1(w * 0.62)}" ry="10" fill="#000" opacity=".28"/>`;
  s += `<rect x="${f1(x)}" y="${f1(y)}" width="${w}" height="${h}" fill="#9A6B44" stroke="${INK}" stroke-width="3.4"/>`;
  for (let i = 1; i < 8; i++) s += `<path d="M${f1(x + (w / 8) * i)} ${f1(y)}V${f1(y + h)}" stroke="${INK}" stroke-opacity=".4" stroke-width="2"/>`;
  s += `<path d="M${f1(x - 18)} ${f1(y + 4)}L${f1(x + w / 2)} ${f1(y - 70)}L${f1(x + w + 18)} ${f1(y + 4)}Z" fill="#7A3E2A" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>`;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 7 - r; c++) s += `<path d="M${f1(x - 6 + r * 14 + c * 28)} ${f1(y - 8 - r * 17)}q10 14 20 0" fill="none" stroke="${INK}" stroke-opacity=".5" stroke-width="2"/>`;
  s += `<rect x="${f1(x + 16)}" y="${f1(y + 30)}" width="46" height="40" fill="#FFC866" stroke="${INK}" stroke-width="3"/><path d="M${f1(x + 39)} ${f1(y + 30)}V${f1(y + 70)}M${f1(x + 16)} ${f1(y + 50)}H${f1(x + 62)}" stroke="${INK}" stroke-width="2.6"/>`;
  s += `<rect x="${f1(x + w - 64)}" y="${f1(y + 36)}" width="46" height="${h - 36}" fill="#3A2A1E" stroke="${INK}" stroke-width="3"/><circle cx="${f1(x + w - 28)}" cy="${f1(y + h * 0.62)}" r="4" fill="url(#t-gold)" stroke="${INK}" stroke-width="1.4"/>`;
  s += ['#1F3FA8', '#D9381E', '#E3AC1E', '#2E8B5B'].map((c, i) => `<path d="M${f1(x + 30 + i * 28)} ${f1(y + 4)}v10" stroke="${INK}" stroke-width="2"/><circle cx="${f1(x + 30 + i * 28)}" cy="${f1(y + 24)}" r="9" fill="${c}" stroke="${INK}" stroke-width="2"/><path d="M${f1(x + 25 + i * 28)} ${f1(y + 20)}q3 -4 7 -3" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`).join('').replace(/y="/g, 'y="');
  return s;
}
/** Chapter 2 foreground: beds in rows with real plants, wooden edging, puddles with rings, the shed. */
export function rainGarden(b, W, H, gy, portrait) {
  let s = `<path d="M${f1(b.x)} ${f1(gy + 6)}Q${f1(W * 0.3)} ${f1(gy - 18)} ${f1(W * 0.6)} ${f1(gy)}T${f1(b.x + b.w)} ${f1(gy - 6)}V${f1(b.y + b.h)}H${f1(b.x)}Z" fill="#3E7F4A" stroke="${INK}" stroke-width="2.6"/>`;
  s += shed(W * (portrait ? 0.56 : 0.76), gy - 78, portrait ? 150 : 180, 120);
  const rows = 5; const R = mulberry(12);
  for (let r = 0; r < rows; r++) {
    const yy = gy + 56 + r * (portrait ? 70 : 54); const k = 0.62 + r * 0.17;
    s += `<path d="M${f1(b.x)} ${f1(yy - 8 * k)}Q${f1(W * 0.25)} ${f1(yy - 20 * k)} ${f1(W * 0.5)} ${f1(yy - 10 * k)}T${f1(b.x + b.w)} ${f1(yy - 12 * k)}V${f1(yy + 18 * k)}H${f1(b.x)}Z" fill="#5A3A24" stroke="${INK}" stroke-width="2.4"/><path d="M${f1(b.x)} ${f1(yy - 8 * k)}Q${f1(W * 0.25)} ${f1(yy - 20 * k)} ${f1(W * 0.5)} ${f1(yy - 10 * k)}T${f1(b.x + b.w)} ${f1(yy - 12 * k)}" stroke="#8B5E3C" stroke-width="${f1(5 * k)}" fill="none" opacity=".7"/>`;
    s += `<rect x="${f1(b.x)}" y="${f1(yy + 12 * k)}" width="${f1(b.w)}" height="${f1(9 * k)}" fill="#B98A5A" stroke="${INK}" stroke-width="2"/>`;
    const step = 46 + (4 - r) * 3; for (let x = b.x + 24 + (r % 2) * 22; x < b.x + b.w - 10; x += step) s += plant(x, yy + 4 * k, k, Math.abs(Math.floor(x / step) + r) % 4, Math.abs(Math.floor(x + r * 7)));
  }
  s += puddle(W * 0.3, H * 0.9, 90) + puddle(W * 0.72, H * 0.94, 70) + puddle(W * 0.5, H * 0.82, 50) + void R;
  return s;
}
/** Chapter 5 foreground: roof timbers, a hearth with a fire that lights the room, a warp-weighted loom with a half-woven tapestry, wool on pegs, a rug. */
export function weaversHall(b, W, H, portrait) {
  let s = `<rect x="${f1(b.x)}" y="${f1(b.y)}" width="${f1(b.w)}" height="${f1(b.h)}" fill="#6B3E2E"/>`;
  for (let y = b.y; y < H * 0.74; y += 46) s += `<path d="M${f1(b.x)} ${f1(y)}H${f1(b.x + b.w)}" stroke="${INK}" stroke-opacity=".3" stroke-width="2"/><path d="M${f1(b.x)} ${f1(y + 3)}H${f1(b.x + b.w)}" stroke="#fff" stroke-opacity=".06" stroke-width="2"/>`;
  // beams and a truss across the top
  s += `<rect x="${f1(b.x)}" y="${H * 0.02}" width="${f1(b.w)}" height="26" fill="#3A2214" stroke="${INK}" stroke-width="3"/>`;
  for (const fx of [0.0, 0.25, 0.5, 0.75, 1.0]) s += `<path d="M${W * fx - 18} ${H * 0.02 + 26}L${W * fx} ${H * 0.02 + 90}L${W * fx + 18} ${H * 0.02 + 26}Z" fill="#3A2214" stroke="${INK}" stroke-width="2.6"/>`;
  // the window onto the snowy night
  const wx = W * 0.05, wy = H * 0.2, ww = W * 0.17, wh = H * 0.42;
  s += `<path d="M${wx} ${wy + wh}V${wy + ww / 2}A${ww / 2} ${ww / 2} 0 0 1 ${wx + ww} ${wy + ww / 2}V${wy + wh}Z" fill="#26367F" stroke="${INK}" stroke-width="4"/><path d="M${wx + ww / 2} ${wy}V${wy + wh}M${wx} ${wy + wh * 0.5}H${wx + ww}" stroke="${INK}" stroke-width="5"/><path d="M${wx} ${wy + wh}V${wy + ww / 2}A${ww / 2} ${ww / 2} 0 0 1 ${wx + ww} ${wy + ww / 2}V${wy + wh}" fill="none" stroke="url(#t-gold)" stroke-width="5"/><rect x="${wx - 10}" y="${wy + wh}" width="${ww + 20}" height="14" fill="#8A5A3A" stroke="${INK}" stroke-width="3"/>`;
  for (let i = 0; i < 12; i++) s += `<circle cx="${f1(wx + 12 + ((i * 53) % (ww - 24)))}" cy="${f1(wy + 30 + ((i * 71) % (wh - 50)))}" r="${i % 3 ? 2 : 3}" fill="#F8E7A0" opacity=".85"/>`;
  // the hearth with its fire, and the light that comes from it
  const hx = W * (portrait ? 0.56 : 0.64), hw = W * (portrait ? 0.38 : 0.22), hy = H * 0.3, hh = H * 0.42;
  s += `<path d="M${hx - 26} ${hy + hh + 6}V${hy - 8}H${hx + hw + 26}V${hy + hh + 6}Z" fill="#8E8A92" stroke="${INK}" stroke-width="4"/>`;
  for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) s += `<rect x="${f1(hx - 24 + c * (hw + 48) / 6 + (r % 2) * 14)}" y="${f1(hy - 6 + r * (hh + 10) / 7)}" width="${f1((hw + 48) / 6 - 3)}" height="${f1((hh + 10) / 7 - 3)}" rx="3" fill="${(r + c) % 2 ? '#A7A2AC' : '#97929C'}" stroke="${INK}" stroke-opacity=".45" stroke-width="1.6"/>`;
  s += `<path d="M${hx} ${hy + hh}V${hy + 40}Q${hx} ${hy + 10} ${hx + hw / 2} ${hy + 10}Q${hx + hw} ${hy + 10} ${hx + hw} ${hy + 40}V${hy + hh}Z" fill="#1E140E" stroke="${INK}" stroke-width="4"/>`;
  s += `<rect x="${f1(hx - 40)}" y="${f1(hy - 26)}" width="${f1(hw + 80)}" height="22" fill="#4A2E1A" stroke="${INK}" stroke-width="3.4"/>`;
  s += `<path d="M${hx + hw * 0.18} ${hy + hh - 4}l${hw * 0.64} -22" stroke="#4A2E1A" stroke-width="16" stroke-linecap="round"/><path d="M${hx + hw * 0.18} ${hy + hh - 26}l${hw * 0.64} 22" stroke="#5A3A22" stroke-width="16" stroke-linecap="round"/>`;
  s += `<path d="M${hx + hw * 0.2} ${hy + hh - 10}Q${hx + hw * 0.18} ${hy + hh * 0.55} ${hx + hw * 0.5} ${hy + hh * 0.42}Q${hx + hw * 0.82} ${hy + hh * 0.55} ${hx + hw * 0.8} ${hy + hh - 10}Z" fill="#F0765A" stroke="#C93C1E" stroke-width="3"/><path d="M${hx + hw * 0.3} ${hy + hh - 10}Q${hx + hw * 0.3} ${hy + hh * 0.62} ${hx + hw * 0.5} ${hy + hh * 0.52}Q${hx + hw * 0.7} ${hy + hh * 0.62} ${hx + hw * 0.7} ${hy + hh - 10}Z" fill="#FFC866"/><path d="M${hx + hw * 0.4} ${hy + hh - 10}Q${hx + hw * 0.42} ${hy + hh * 0.72} ${hx + hw * 0.5} ${hy + hh * 0.66}Q${hx + hw * 0.58} ${hy + hh * 0.72} ${hx + hw * 0.6} ${hy + hh - 10}Z" fill="#FFF3B0"/>`;
  s += `<path d="M${hx + hw * 0.5} ${hy + 10}V${hy + hh * 0.34}" stroke="${INK}" stroke-width="3"/><path d="M${hx + hw * 0.36} ${hy + hh * 0.34}h${hw * 0.28}l-4 ${hh * 0.12}h${-hw * 0.28 + 8}z" fill="#3A3A44" stroke="${INK}" stroke-width="3"/>`;
  s += `<circle cx="${f1(hx + hw / 2)}" cy="${f1(hy + hh * 0.7)}" r="${f1(hh * 0.9)}" fill="url(#glow-s)" opacity=".85" style="mix-blend-mode:screen"/>`;
  // the loom
  const lx = W * (portrait ? 0.3 : 0.31), lw = W * (portrait ? 0.24 : 0.2), ly = H * (portrait ? 0.36 : 0.4), lh = H * (portrait ? 0.34 : 0.34);
  s += `<ellipse cx="${f1(lx + lw / 2)}" cy="${f1(ly + lh + 10)}" rx="${f1(lw * 0.7)}" ry="12" fill="#000" opacity=".3"/>`;
  const cols = ['#F7F1E3', '#1F3FA8', '#D9381E', '#E3AC1E', '#2E8B5B'];
  const wy0 = ly + lh * 0.55;
  for (let x = lx + 8; x < lx + lw - 6; x += 7) s += `<path d="M${f1(x)} ${f1(ly + 6)}V${f1(wy0)}" stroke="${INK}" stroke-width="3.6"/><path d="M${f1(x)} ${f1(ly + 6)}V${f1(wy0)}" stroke="#E9DCC0" stroke-width="1.8"/>`;
  s += `<rect x="${f1(lx + 4)}" y="${f1(wy0)}" width="${f1(lw - 8)}" height="${f1(ly + lh - wy0 - 4)}" fill="#F7F1E3" stroke="${INK}" stroke-width="2.4"/>`;
  const bands = [['#1F3FA8', 0], ['#D9381E', 1], ['#E3AC1E', 2], ['#1F3FA8', 3], ['#2E8B5B', 4]];
  const bh = (ly + lh - 4 - wy0) / bands.length;
  bands.forEach(([c, i]) => { s += `<rect x="${f1(lx + 4)}" y="${f1(wy0 + i * bh)}" width="${f1(lw - 8)}" height="${f1(bh)}" fill="${c}" stroke="${INK}" stroke-width="1.6"/>`; for (let x = lx + 20; x < lx + lw - 16; x += 30) s += `<path d="M${f1(x)} ${f1(wy0 + i * bh + bh / 2)}l8 -${f1(bh * 0.38)}l8 ${f1(bh * 0.38)}l-8 ${f1(bh * 0.38)}z" fill="${i % 2 ? '#F7F1E3' : '#F8D870'}" stroke="${INK}" stroke-width="1.2"/>`; });
  s += `<rect x="${f1(lx - 14)}" y="${f1(ly - 14)}" width="${f1(lw + 28)}" height="20" fill="#7A4A2A" stroke="${INK}" stroke-width="3.4"/><rect x="${f1(lx - 14)}" y="${f1(ly - 14)}" width="${f1(lw + 28)}" height="6" fill="#B27A52" opacity=".7"/><rect x="${f1(lx - 14)}" y="${f1(ly - 14)}" width="14" height="${f1(lh + 28)}" fill="#7A4A2A" stroke="${INK}" stroke-width="3.4"/><rect x="${f1(lx + lw)}" y="${f1(ly - 14)}" width="14" height="${f1(lh + 28)}" fill="#7A4A2A" stroke="${INK}" stroke-width="3.4"/><rect x="${f1(lx - 14)}" y="${f1(ly + lh)}" width="${f1(lw + 28)}" height="14" fill="#7A4A2A" stroke="${INK}" stroke-width="3.4"/>`;
  s += `<rect x="${f1(lx + 2)}" y="${f1(wy0 - 10)}" width="${f1(lw - 4)}" height="9" rx="4" fill="#C48A52" stroke="${INK}" stroke-width="2.6"/><path d="M${f1(lx + lw * 0.2)} ${f1(wy0 - 20)}l60 8" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M${f1(lx + lw * 0.2)} ${f1(wy0 - 20)}l60 8" stroke="#8B5E34" stroke-width="5" stroke-linecap="round"/>`;
  for (let k = 0; k < 5; k++) s += `<path d="M${f1(lx + 14 + k * (lw - 28) / 4)} ${f1(ly + 6)}v${f1(lh * 0.1)}" stroke="${INK}" stroke-width="2"/><circle cx="${f1(lx + 14 + k * (lw - 28) / 4)}" cy="${f1(ly + 6 + lh * 0.12)}" r="7" fill="${cols[k]}" stroke="${INK}" stroke-width="2"/>`;
  // wool skeins on pegs
  const px = W * (portrait ? 0.02 : 0.535); const py = H * (portrait ? 0.62 : 0.4);
  s += `<rect x="${f1(px)}" y="${f1(py)}" width="${W * (portrait ? 0.26 : 0.09)}" height="14" fill="#7A4A2A" stroke="${INK}" stroke-width="3"/>`;
  for (let k = 0; k < (portrait ? 4 : 2); k++) { const sx = px + 20 + k * 42; s += `<path d="M${f1(sx)} ${f1(py + 14)}v6" stroke="${INK}" stroke-width="5"/><path d="M${f1(sx - 12)} ${f1(py + 18)}q12 70 24 0q-12 -8 -24 0z" fill="${cols[(k + 1) % 5]}" stroke="${INK}" stroke-width="2.4"/><path d="M${f1(sx - 8)} ${f1(py + 24)}q8 40 16 0" stroke="${INK}" stroke-opacity=".4" stroke-width="1.6" fill="none"/>`; }
  // plank floor and a woven rug
  s += `<rect x="${f1(b.x)}" y="${H * 0.74}" width="${f1(b.w)}" height="${f1(b.h)}" fill="#9A6B44"/><path d="M${f1(b.x)} ${H * 0.74}H${f1(b.x + b.w)}" stroke="${INK}" stroke-width="4"/>`;
  for (let k = 0; k < 12; k++) s += `<path d="M${f1(W * 0.02 + k * (W / 11))} ${H * 0.74}l${f1((k - 5.5) * 36)} ${H * 0.26}" stroke="${INK}" stroke-opacity=".32" stroke-width="2"/>`;
  const rx = W * (portrait ? 0.22 : 0.3), ry = H * (portrait ? 0.84 : 0.82), rw = W * (portrait ? 0.56 : 0.4), rh = H * 0.1;
  s += `<ellipse cx="${f1(rx + rw / 2)}" cy="${f1(ry + rh / 2)}" rx="${f1(rw / 2 + 8)}" ry="${f1(rh / 2 + 6)}" fill="#000" opacity=".25"/><ellipse cx="${f1(rx + rw / 2)}" cy="${f1(ry + rh / 2)}" rx="${f1(rw / 2)}" ry="${f1(rh / 2)}" fill="#1F3FA8" stroke="${INK}" stroke-width="3.4"/><ellipse cx="${f1(rx + rw / 2)}" cy="${f1(ry + rh / 2)}" rx="${f1(rw / 2 - 12)}" ry="${f1(rh / 2 - 7)}" fill="none" stroke="url(#t-gold)" stroke-width="3"/><ellipse cx="${f1(rx + rw / 2)}" cy="${f1(ry + rh / 2)}" rx="${f1(rw / 2 - 30)}" ry="${f1(rh / 2 - 16)}" fill="#D9381E" stroke="${INK}" stroke-width="2"/>`;
  return s;
}
