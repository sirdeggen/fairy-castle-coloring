// The people of the castle, drawn in code as manuscript miniatures: flat gouache, ink keyline, gold hems.
// Each figure is built from parts (back hair, legs, dress, arms, head, face, front hair, prop) so a state is a few angles.
// All clothes are ordinary and fully covering; faces are plain children's faces (round eyes, no lashes, no make-up).
import { CAST, SKIN } from '../../../cast.js';
import { INK, f1, smooth, poly } from './svg.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function hexMap(h, fn) { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return '#' + c.map((x) => clamp(Math.round(fn(x)), 0, 255).toString(16).padStart(2, '0')).join(''); }
export const darken = (h, k = 0.25) => hexMap(h, (x) => x * (1 - k));
export const lighten = (h, k = 0.25) => hexMap(h, (x) => x + (255 - x) * k);
const GOLD = '#D6A435', GOLD_DEEP = '#8A5A12';
// figures breathe and blink, so their grain is plain low-opacity paint: no blend modes on anything that animates
const grain = (d, o = 0.28) => `<path d="${d}" fill="url(#t-grain)" opacity="${(o * 0.35).toFixed(3)}"/>`;
/** A filled shape with a grain overlay and an ink keyline. */
const shape = (d, fill, { w = 3, grainOpacity = 0.28, extra = '' } = {}) => `<path d="${d}" fill="${fill}"/>${grain(d, grainOpacity)}${extra}<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" transform="translate(.9 1)" fill="none" stroke="${GOLD_DEEP}" stroke-width="${f1(w * 0.3)}" stroke-opacity=".5" stroke-linejoin="round"/>`;
const gem = (x, y, r, c = '#D9381E') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="1.6"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.3}" fill="#fff" opacity=".6"/>`;

// ---- who wears what
const OUT = {
  audrey: { kind: 'tunic', top: '#1F3FA8', trim: GOLD, legs: '#E3AC1E', shoe: '#6B4630', apron: '#F7F1E3', head: 1 },
  mommy: { kind: 'gown', top: '#2E8B5B', trim: GOLD, shoe: '#6B4630', head: 0.9, adult: true },
  hugh: { kind: 'tunic', top: '#E3AC1E', trim: '#8A5A12', legs: '#6B4630', shoe: '#3B2A1E', scarf: '#D9381E', head: 1 },
  bella: { kind: 'gown', top: '#B5532F', trim: '#2E8B5B', shoe: '#4A3224', apron: '#2E8B5B', head: 1 },
  daddy: { kind: 'tunic', top: '#C2842E', trim: GOLD, legs: '#6B4630', shoe: '#3B2A1E', tabard: '#D9381E', head: 0.9, adult: true },
  mia: { kind: 'gown', top: '#7A4FA8', trim: GOLD, shoe: '#3B2A1E', cloak: '#1F3FA8', head: 1 },
  olivia: { kind: 'gown', top: '#C9484A', trim: '#F7F1E3', shoe: '#6B4630', apron: '#F7F1E3', head: 1 },
  luke: { kind: 'tunic', top: '#7A5A3A', under: '#F7F1E3', trim: '#4A3224', legs: '#3B2A1E', shoe: '#2B1D14', scarf: '#1F3FA8', head: 1 },
  tristan: { kind: 'tunic', top: '#8B6B4A', trim: '#6B4630', legs: '#5A4332', shoe: '#2B1D14', flour: true, head: 1 },
};

// ---- what makes each person look like themselves: head width and height, a nose, a brow, freckles, a wider or narrower body
const LOOK = {
  audrey: { sx: 1, sy: 1, nose: 'button' }, mommy: { sx: 0.95, sy: 1.02, nose: 'long', brow: 2 }, hugh: { sx: 1.05, sy: 0.98, nose: 'snub', freckles: true, brow: 1.8 }, bella: { sx: 1.08, sy: 0.97, nose: 'snub', freckles: true, body: 1.12 },
  daddy: { sx: 1.16, sy: 1.0, nose: 'long', brow: 3.6, moustache: true, body: 1.16 }, mia: { sx: 0.93, sy: 1.04, nose: 'button', brow: 2 }, olivia: { sx: 0.97, sy: 1.02, nose: 'long', brow: 2.2 }, luke: { sx: 0.95, sy: 1.06, nose: 'long', brow: 2.8, body: 0.95 }, tristan: { sx: 1.12, sy: 0.98, nose: 'button', brow: 2.4, body: 1.1 },
};
/** Hats and hoods: what sits behind the face, what sits on top, and whether it hides the hair cap. */
function headgear(id, hairC, o) {
  const band = (c) => `<path d="M64 74C70 50 150 50 156 74" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  if (id === 'hugh') return { back: '', hideHair: false, front: shape('M60 58C64 30 92 22 112 22C136 22 160 34 158 58C176 62 188 72 184 84C170 70 150 66 110 66C70 66 50 72 36 84C32 72 44 62 60 58Z', '#6E8F3A', { w: 2.8 }) + `<path d="M62 58C90 66 130 66 158 58" stroke="${GOLD}" stroke-width="6" fill="none"/><path d="M122 24C140 8 168 18 172 44C166 34 150 28 136 30" fill="#6E8F3A" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` };
  if (id === 'mia') return { back: shape('M50 108C36 40 76 4 112 4C148 4 186 40 170 108L172 152C150 142 70 142 48 152Z', o.cloak, { w: 3 }), hideHair: true, front: `<path d="M74 64C92 56 128 56 146 64" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M74 64C92 56 128 56 146 64" fill="none" stroke="url(#t-gold)" stroke-width="5" stroke-linecap="round"/><circle cx="110" cy="58" r="4.4" fill="#D9381E" stroke="${INK}" stroke-width="1.6"/><path d="M60 100C48 52 84 22 110 22C140 22 172 52 160 100" stroke="${darken(o.cloak, 0.25)}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".9"/><path d="M60 100C48 52 84 22 110 22C140 22 172 52 160 100" stroke="${GOLD}" stroke-width="2" fill="none" stroke-dasharray="1 9" stroke-linecap="round"/>` };
  if (id === 'olivia') return { back: '', hideHair: false, front: shape('M58 88C54 42 84 22 110 22C138 22 166 42 162 88C154 64 138 54 110 54C84 54 66 64 58 88Z', '#F7F1E3', { w: 2.8 }) + [[84, 40], [110, 34], [136, 40], [96, 50], [124, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#C9484A"/>`).join('') + shape('M154 54L180 46L176 70Z', '#F7F1E3', { w: 2.4 }) };
  if (id === 'luke') return { back: '', hideHair: true, front: shape('M62 62C58 22 88 8 112 8C140 8 164 22 158 62Z', '#8E5A3A', { w: 2.8 }) + `<path d="M62 52C90 60 130 60 158 52L158 66C130 74 90 74 62 66Z" fill="#B27A52" stroke="${INK}" stroke-width="2.6"/><circle cx="110" cy="4" r="8" fill="#B27A52" stroke="${INK}" stroke-width="2.4"/><path d="M96 28C104 22 120 22 130 28" stroke="#D9A07A" stroke-width="3.4" fill="none" opacity=".6" stroke-linecap="round"/>` };
  if (id === 'tristan') return { back: '', hideHair: true, front: shape('M66 56C56 12 86 -8 110 -4C138 -8 166 14 154 56Z', '#F7F1E3', { w: 2.8 }) + `<path d="M64 50C90 58 130 58 156 50L154 64C130 72 90 72 66 64Z" fill="#E8DCC0" stroke="${INK}" stroke-width="2.6"/><path d="M84 10C88 26 86 40 82 50M110 0C112 20 112 38 110 52M136 10C132 26 134 40 138 50" stroke="#CDB98C" stroke-width="2.4" fill="none"/>` };
  if (id === 'mommy') return { back: '', hideHair: false, front: band(GOLD) };
  return { back: '', front: '', hideHair: false };
}

// ---- poses: arm angles are degrees from straight down, positive to the viewer's right, 180 straight up
export const POSES = {
  idle: { aL: [-12, -6], aR: [12, 6], mouth: 'smile', eyes: 'open' },
  gaze: { aL: [-12, -6], aR: [12, 6], mouth: 'smile', eyes: 'upright', tilt: 3 },
  glad: { aL: [-60, -150], aR: [60, 150], mouth: 'big', eyes: 'happy' },
  thinking: { aL: [-14, -4], aR: [38, 160], mouth: 'flat', eyes: 'up', tilt: -3 },
  receive: { aL: [-46, -112], aR: [46, 112], mouth: 'big', eyes: 'happy' },
  working: { aL: [-18, -8], aR: [52, 118], mouth: 'tongue', eyes: 'down', tilt: 4, propRot: -70 },
  carrying: { aL: [-34, -98], aR: [34, 98], mouth: 'smile', eyes: 'open' },
  waving: { aL: [-12, -6], aR: [100, 168], mouth: 'big', eyes: 'happy' },
  offer: { aL: [-12, -6], aR: [74, 96], mouth: 'smile', eyes: 'open' },
  point: { aL: [-12, -6], aR: [78, 82], mouth: 'smile', eyes: 'open' },
  sit: { aL: [-20, -10], aR: [20, 10], mouth: 'smile', eyes: 'open' },
  mixing: { aL: [-34, -64], aR: [30, 78], mouth: 'tongue', eyes: 'down', tilt: 5, propRot: -100 },
  showing: { aL: [-62, -118], aR: [58, 164], mouth: 'big', eyes: 'happy', tilt: -2 },
  pointing: { aL: [-14, -6], aR: [84, 96], mouth: 'smile', eyes: 'upright', tilt: 3 },
};

const SH = { x: 110, y: 148 }; // shoulder line centre
function limb(x0, y0, [a1, a2], l1, l2, sleeve, { cuff = null, w = 22 } = {}) {
  const r = (a) => (a * Math.PI) / 180; const ex = x0 + l1 * Math.sin(r(a1)), ey = y0 + l1 * Math.cos(r(a1)); const hx = ex + l2 * Math.sin(r(a2)), hy = ey + l2 * Math.cos(r(a2));
  const d = `M${f1(x0)} ${f1(y0)}L${f1(ex)} ${f1(ey)}L${f1(hx)} ${f1(hy)}`;
  let s = `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 5}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${sleeve}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path d="M${f1(ex - 7)} ${f1(ey - 3)}Q${f1(ex)} ${f1(ey + 3)} ${f1(ex + 7)} ${f1(ey - 2)}M${f1(ex - 6)} ${f1(ey + 5)}Q${f1(ex)} ${f1(ey + 10)} ${f1(ex + 6)} ${f1(ey + 5)}" stroke="${darken(sleeve, 0.28)}" stroke-width="2.6" opacity=".6" stroke-linecap="round" fill="none"/><path d="M${f1(x0 + (ex - x0) * 0.3 - 5)} ${f1(y0 + (ey - y0) * 0.3)}L${f1(x0 + (ex - x0) * 0.5 - 3)} ${f1(y0 + (ey - y0) * 0.5)}" stroke="${lighten(sleeve, 0.35)}" stroke-width="3" opacity=".5" stroke-linecap="round"/>`;
  if (cuff) { const cx = ex + l2 * 0.78 * Math.sin(r(a2)), cy = ey + l2 * 0.78 * Math.cos(r(a2)); const nx = Math.cos(r(a2)), ny = -Math.sin(r(a2)); s += `<path d="M${f1(cx - nx * 10)} ${f1(cy - ny * 10)}L${f1(cx + nx * 10)} ${f1(cy + ny * 10)}" stroke="${cuff}" stroke-width="4" stroke-linecap="butt" fill="none"/>`; }
  return { svg: s, hand: [hx, hy], elbow: [ex, ey], ang: a2 };
}
function hand(x, y, a, tint = SKIN) { // a hand with a thumb and three fingers; a is the forearm angle (degrees from straight down)
  const r = (a * Math.PI) / 180; const tx = x + 9 * Math.cos(r), ty = y - 9 * Math.sin(r);
  const fingers = [-26, 0, 26].map((k) => { const q = ((a + k) * Math.PI) / 180; const fx = x + 20 * Math.sin(q), fy = y + 20 * Math.cos(q); return `<path d="M${f1(x)} ${f1(y)}L${f1(fx)} ${f1(fy)}" stroke="${INK}" stroke-width="10.4" stroke-linecap="round"/><path d="M${f1(x)} ${f1(y)}L${f1(fx)} ${f1(fy)}" stroke="${tint}" stroke-width="6.4" stroke-linecap="round"/>`; }).join('');
  return `${fingers}<circle cx="${f1(x)}" cy="${f1(y)}" r="11" fill="${tint}" stroke="${INK}" stroke-width="2.6"/><ellipse cx="${f1(tx * 0.4 + x * 0.6)}" cy="${f1(ty * 0.4 + y * 0.6)}" rx="4.4" ry="6.2" transform="rotate(${f1(-a + 30)} ${f1(tx * 0.4 + x * 0.6)} ${f1(ty * 0.4 + y * 0.6)})" fill="${tint}" stroke="${INK}" stroke-width="2"/><circle cx="${f1(x)}" cy="${f1(y)}" r="8" fill="${tint}"/>`;
}

// ---- hair: back layer (behind the head) and front layer (cap and fringe)
function hairBack(style, c, o) {
  const deep = darken(c, 0.28); let s = '';
  if (style === 'ponytail') s += shape('M138 66C170 70 190 104 176 150C172 166 158 176 150 170C158 150 148 120 134 100Z', c, { w: 2.6 }) + `<path d="M162 96C170 116 168 140 158 160" stroke="${deep}" stroke-width="3" fill="none" opacity=".6"/>` + `<path d="M138 74C146 80 150 92 146 104" stroke="#D9381E" stroke-width="11" stroke-linecap="round" fill="none"/><path d="M138 74C146 80 150 92 146 104" stroke="${INK}" stroke-width="1.5" fill="none" opacity=".5"/>`;
  if (style === 'long') s += shape('M62 70C44 96 48 160 56 196C70 204 88 190 92 170L128 170C132 190 150 204 164 196C172 160 176 96 158 70Z', c, { w: 2.6 });
  if (style === 'plaits') s += shape('M64 96C50 120 54 150 60 178C66 190 82 188 84 176C84 152 82 120 84 100Z', c, { w: 2.4 }) + shape('M156 96C170 120 166 150 160 178C154 190 138 188 136 176C136 152 138 120 136 100Z', c, { w: 2.4 }) + [0, 1, 2, 3, 4].map((i) => `<path d="M${54 + (i % 2) * 6} ${112 + i * 15}Q${68} ${108 + i * 15} ${78 - (i % 2) * 2} ${116 + i * 15}M${166 - (i % 2) * 6} ${112 + i * 15}Q${152} ${108 + i * 15} ${142 + (i % 2) * 2} ${116 + i * 15}" stroke="${deep}" stroke-width="2.4" fill="none" opacity=".7"/>`).join('') + gem(62, 182, 6.5, '#D9381E') + gem(158, 182, 6.5, '#D9381E');
  if (style === 'bun') s += shape('M110 12C128 12 140 22 138 36C136 48 124 52 110 52C96 52 84 48 82 36C80 22 92 12 110 12Z', c, { w: 2.6 }) + `<path d="M92 26C104 20 118 22 128 30" stroke="${deep}" stroke-width="3" fill="none" opacity=".6"/>`;
  return s;
}
function hairFront(style, c) {
  const deep = darken(c, 0.3), hi = lighten(c, 0.35);
  const cap = `M64 84C60 40 84 24 110 24C140 24 160 42 156 84C150 66 138 56 124 52C108 62 82 64 64 84Z`;
  let s = '';
  if (style === 'short' || style === 'ponytail' || style === 'plaits' || style === 'long' || style === 'bun') {
    s += shape(cap, c, { w: 2.8 }); s += `<path d="M82 40C96 32 116 32 132 42" stroke="${hi}" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round"/>`;
    s += `<path d="M124 52C132 58 140 66 142 80M100 38C106 44 108 52 106 58M118 30C122 36 124 44 122 50" stroke="${deep}" stroke-width="2.2" fill="none" opacity=".55" stroke-linecap="round"/>`;
  }
  if (style === 'swept') {
    s += shape('M62 88C54 40 84 20 118 22C148 24 166 46 156 90C150 70 140 58 124 50C100 56 80 62 62 88Z', c, { w: 2.8 }) + `<path d="M70 52C92 28 130 26 150 52" stroke="${hi}" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round"/><path d="M66 70C84 54 112 44 140 52" stroke="${deep}" stroke-width="2.4" fill="none" opacity=".6"/>`;
  }
  if (style === 'short2') s += shape(cap, c, { w: 2.8 });
  return s;
}

function face(pose, { adult = false, nose = 'button', browW = 2, freckles = false, moustache = false, hairC = '#6E4128' } = {}) {
  const eye = (x) => {
    const m = pose.eyes;
    if (m === 'happy') return `<path d="M${x - 8} 84Q${x} 74 ${x + 8} 84" stroke="${INK}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
    const dy = m === 'up' || m === 'upright' ? -3.5 : m === 'down' ? 3 : 0, dx = m === 'up' ? -2 : m === 'upright' ? 3 : 0;
    return `<g class="eye"><ellipse cx="${x}" cy="80" rx="7.4" ry="8.4" fill="#fff" stroke="${INK}" stroke-width="1.8"/><circle cx="${x + dx}" cy="${80 + dy}" r="5.4" fill="#3A2416"/><circle cx="${x + dx + 1.8}" cy="${78 + dy - 0.6}" r="1.9" fill="#fff"/></g>`;
  };
  const brow = (x, s) => `<path d="M${x - 8} ${68 + (pose.eyes === 'up' ? -3 : 0)}Q${x} ${64 + (pose.eyes === 'up' ? -4 : 0)} ${x + 8} ${68 + (pose.eyes === 'up' ? -2 * s : 0)}" stroke="${INK}" stroke-width="${browW}" fill="none" opacity=".6" stroke-linecap="round"/>`;
  const noseSvg = nose === 'long' ? `<path d="M108 84Q106 96 100 97Q110 101 120 97Q114 96 112 84" stroke="${INK}" stroke-width="2" fill="none" opacity=".6" stroke-linecap="round" stroke-linejoin="round"/>` : nose === 'snub' ? `<path d="M104 94Q110 99 116 94" stroke="${INK}" stroke-width="2.2" fill="none" opacity=".6" stroke-linecap="round"/><circle cx="110" cy="91" r="2.4" fill="#E8836C" opacity=".5"/>` : `<path d="M107 90Q110 96 113 91" stroke="${INK}" stroke-width="2" fill="none" opacity=".55" stroke-linecap="round"/>`;
  let mouth;
  switch (pose.mouth) {
    case 'big': mouth = `<path d="M96 98Q110 116 124 98Q110 102 96 98Z" fill="#8A2A1E" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M101 102Q110 108 119 102" fill="#F4A9A0" opacity=".8"/>`; break;
    case 'flat': mouth = `<path d="M100 101Q110 103 120 100" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`; break;
    case 'tongue': mouth = `<path d="M99 100Q110 106 121 100" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M110 104Q118 106 120 101" stroke="${INK}" stroke-width="2" fill="#E88A88"/>`; break;
    case 'o': mouth = `<ellipse cx="110" cy="102" rx="5" ry="6" fill="#8A2A1E" stroke="${INK}" stroke-width="2.2"/>`; break;
    default: mouth = `<path d="M98 98Q110 109 122 98" stroke="${INK}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
  }
  return `<g class="face">${brow(86, 1)}${brow(134, -1)}<ellipse cx="78" cy="94" rx="11" ry="8" fill="#E8836C" opacity=".22"/><ellipse cx="142" cy="94" rx="11" ry="8" fill="#E8836C" opacity=".22"/>${eye(90)}${eye(130)}${noseSvg}${freckles ? [[72, 99], [78, 102], [84, 99], [136, 99], [142, 102], [148, 99]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#B5704A" opacity=".7"/>`).join('') : ''}${mouth}${moustache ? `<path d="M96 97Q103 91 110 95Q117 91 124 97Q116 101 110 98Q104 101 96 97Z" fill="${darken(hairC, 0.15)}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>` : ''}</g>`;
}

// ---- props held in the hand: drawn at the hand with a rotation
export function prop(kind, [x, y], a, rot = 0) {
  const g = (inner, r0 = 0) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(r0 + rot)})">${inner}</g>`;
  switch (kind) {
    case 'brush': return g(`<path d="M0 6L-40 -92" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M0 6L-40 -92" stroke="#8A5A12" stroke-width="5" stroke-linecap="round"/><path d="M-30 -66L-38 -88" stroke="${GOLD}" stroke-width="8" stroke-linecap="butt"/><path d="M-39 -90Q-46 -104 -50 -112Q-40 -106 -34 -96Z" style="fill:var(--bt,#D9381E)" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>`, 0);
    case 'crook': return g(`<path d="M4 90L4 -110Q4 -146 30 -146Q54 -146 54 -122Q54 -104 40 -104" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M4 90L4 -110Q4 -146 30 -146Q54 -146 54 -122Q54 -104 40 -104" fill="none" stroke="#8B5E34" stroke-width="5.4" stroke-linecap="round"/>`);
    case 'staff': return g(`<path d="M0 100L0 -120" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M0 100L0 -120" stroke="#7A5230" stroke-width="5.4" stroke-linecap="round"/><circle cx="0" cy="-128" r="13" fill="url(#t-gold)" stroke="${INK}" stroke-width="2.6"/><circle cx="-4" cy="-132" r="4" fill="#fff6c8" opacity=".7"/>`);
    case 'can': return g(`<path d="M-16 -4L16 -4L12 34L-12 34Z" fill="#7C98A8" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/><path d="M16 4L40 -14L44 -8L18 12Z" fill="#7C98A8" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-14 -4Q0 -26 14 -4" fill="none" stroke="${INK}" stroke-width="3.4"/>`);
    case 'candle': return g(`<ellipse cx="0" cy="12" rx="20" ry="6" fill="url(#t-gold)" stroke="${INK}" stroke-width="2.4"/><rect x="-6" y="-24" width="12" height="36" rx="3" fill="#F7F1E3" stroke="${INK}" stroke-width="2.4"/><path d="M0 -26Q-8 -40 0 -54Q8 -40 0 -26Z" fill="#FFC866" stroke="#F29A3C" stroke-width="2"/>`);
    case 'spindle': return g(`<path d="M-4 -92L4 64" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M-4 -92L4 64" stroke="#C9A66B" stroke-width="3.6" stroke-linecap="round"/><ellipse cx="2" cy="30" rx="16" ry="10" fill="#F7F1E3" stroke="${INK}" stroke-width="2.4"/><path d="M-12 -80C-30 -40 -30 -20 -6 10" fill="none" stroke="#F4D8C0" stroke-width="2.4"/>`);
    case 'rope': return g(`<ellipse cx="0" cy="4" rx="22" ry="17" fill="#C9A66B" stroke="${INK}" stroke-width="2.6"/><ellipse cx="0" cy="4" rx="11" ry="8" fill="none" stroke="${INK}" stroke-width="2.4"/><ellipse cx="0" cy="4" rx="4" ry="2" fill="${INK}" opacity=".6"/>`);
    case 'quill': return g(`<path d="M0 8L34 -88" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><path d="M12 -34C44 -64 54 -100 40 -118C24 -96 6 -62 12 -34Z" fill="#F7F1E3" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`);
    case 'key': return g(`<circle cx="-2" cy="-16" r="11" fill="none" stroke="${INK}" stroke-width="8"/><circle cx="-2" cy="-16" r="11" fill="none" stroke="${GOLD}" stroke-width="4.2"/><path d="M-2 -4L-2 40M-2 28L10 28M-2 38L10 38" stroke="${INK}" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M-2 -4L-2 40M-2 28L10 28M-2 38L10 38" stroke="${GOLD}" stroke-width="4" stroke-linecap="round" fill="none"/>`);
    case 'page': return g(`<rect x="-34" y="-74" width="68" height="86" rx="3" fill="url(#t-vellum)" stroke="${INK}" stroke-width="2.6"/><rect x="-27" y="-67" width="54" height="72" fill="none" stroke="${GOLD}" stroke-width="3"/><rect x="-18" y="-40" width="36" height="14" fill="#1F3FA8" opacity=".85"/><rect x="-18" y="-22" width="36" height="12" fill="#D9381E" opacity=".85"/><circle cx="0" cy="-54" r="6" fill="${GOLD}"/>`);
    default: return '';
  }
}

/** One person. pose is a key of POSES; opts: { prop, flip, cls }. Returns an <svg> string, viewBox 220 x 480. */
export function figure(id, poseName = 'idle', opts = {}) {
  const o = OUT[id]; const cast = CAST[id]; const pose = { ...POSES[poseName] || POSES.idle };
  const hairC = cast.hair; const style = id === 'bella' ? 'plaits' : cast.style === 'long' ? 'long' : cast.style === 'bun' ? 'bun' : cast.style === 'swept' ? 'swept' : cast.style === 'ponytail' ? 'ponytail' : 'short';
  const top = o.top, deep = darken(top, 0.3), lite = lighten(top, 0.25);
  const adult = !!o.adult; const hs = o.head;
  const gown = o.kind === 'gown';
  const hemY = gown ? 452 : 354;
  let s = '';
  if (style === 'long') s += hairBack('long', hairC, o);
  // legs and shoes (tunics only; a gown hides them)
  if (!gown) {
    const lc = o.legs;
    s += `<path d="M92 ${hemY - 10}L88 452M128 ${hemY - 10}L132 452" stroke="${INK}" stroke-width="33" stroke-linecap="round" fill="none"/><path d="M92 ${hemY - 10}L88 452M128 ${hemY - 10}L132 452" stroke="${lc}" stroke-width="27" stroke-linecap="round" fill="none"/>`;
    for (const [x, d] of [[88, -1], [132, 1]]) s += shape(`M${x - 17} 448C${x - 17} 436 ${x + 17} 436 ${x + 17} 448L${x + 17 + d * 12} 466C${x + 17 + d * 12} 472 ${x - 17 + d * 6} 474 ${x - 17} 472Z`, o.shoe, { w: 2.8 }) + `<path d="M${x - 17} 472C${x - 17 + d * 6} 476 ${x + 17 + d * 12} 472 ${x + 17 + d * 12} 467" stroke="${darken(o.shoe, 0.5)}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${x - 8} 441Q${x} 436 ${x + 9} 441" stroke="${lighten(o.shoe, 0.4)}" stroke-width="2.4" fill="none" opacity=".7"/>`;
  } else {
    for (const x of [92, 128]) s += shape(`M${x - 14} 462C${x - 14} 452 ${x + 14} 452 ${x + 14} 462L${x + 16} 472C${x + 4} 476 ${x - 12} 476 ${x - 16} 472Z`, o.shoe, { w: 2.6 }) + `<path d="M${x - 16} 473C${x - 4} 478 ${x + 8} 478 ${x + 16} 473" stroke="${darken(o.shoe, 0.5)}" stroke-width="4.4" fill="none" stroke-linecap="round"/>`;
  }
  // dress, tunic or gown
  const torso = gown
    ? `M78 142C66 152 70 196 76 232C66 300 50 380 38 450C80 468 140 468 182 450C170 380 154 300 144 232C150 196 154 152 142 142C128 134 92 134 78 142Z`
    : `M78 142C66 152 70 190 74 232C68 270 62 300 56 ${hemY}C92 ${hemY + 12} 128 ${hemY + 12} 164 ${hemY}C158 310 152 270 146 232C150 190 154 152 142 142C128 134 92 134 78 142Z`;
  const tint = o.under && !gown;
  if (o.cloak) { // a cloak behind the dress
    s += shape(`M76 140C60 180 52 300 44 440C84 462 136 462 176 440C168 300 160 180 144 140Z`, o.cloak, { w: 3 }); }
  s += shape(torso, top, { w: 3.2, extra: `<path d="M110 150C108 200 112 260 110 ${hemY + (gown ? 120 : 0)}" stroke="${deep}" stroke-width="4" fill="none" opacity=".25"/><path d="M92 170C84 220 80 ${gown ? 340 : 280} 70 ${gown ? 430 : 298}M128 170C136 220 140 ${gown ? 340 : 280} 150 ${gown ? 430 : 298}" stroke="${lite}" stroke-width="5" fill="none" opacity=".35" stroke-linecap="round"/>` });
  // hem and waist trims
  s += `<path d="M${gown ? 40 : 58} ${hemY - 6}Q110 ${hemY + (gown ? 14 : 14)} ${gown ? 180 : 162} ${hemY - 6}" stroke="${o.trim}" stroke-width="7" fill="none"/><path d="M${gown ? 40 : 58} ${hemY - 1}Q110 ${hemY + (gown ? 19 : 19)} ${gown ? 180 : 162} ${hemY - 1}" stroke="${INK}" stroke-width="2" fill="none" opacity=".7"/>`;
  s += `<path d="M78 ${gown ? 228 : 226}Q110 ${gown ? 242 : 240} 142 ${gown ? 228 : 226}" stroke="${o.trim}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M78 ${gown ? 234 : 232}Q110 ${gown ? 248 : 246} 142 ${gown ? 234 : 232}" stroke="${INK}" stroke-width="2" fill="none" opacity=".6"/>`;
  if (tint) s += shape('M92 138L110 176L128 138Z', o.under, { w: 2.4 });
  if (o.apron) { const aw = gown ? 28 : 24; s += shape(`M${110 - aw} 176C${110 - aw} 176 ${110 - aw - 6} 330 ${110 - aw - 12} ${gown ? 420 : 300}Q110 ${gown ? 436 : 314} ${110 + aw + 12} ${gown ? 420 : 300}C${110 + aw + 6} 330 ${110 + aw} 176 ${110 + aw} 176Z`, o.apron, { w: 2.8 }) + `<path d="M${110 - aw} 178Q110 190 ${110 + aw} 178" stroke="${darken(o.apron, 0.2)}" stroke-width="3" fill="none"/>`;
    if (id === 'audrey') s += `<ellipse cx="98" cy="236" rx="8" ry="5.5" fill="#D9381E" opacity=".85"/><ellipse cx="124" cy="262" rx="7" ry="5" fill="#1F3FA8" opacity=".85"/><ellipse cx="104" cy="288" rx="6.5" ry="4.5" fill="#E3AC1E" opacity=".9"/><ellipse cx="118" cy="226" rx="4" ry="3" fill="#2E8B5B" opacity=".85"/>`;
  }
  if (o.tabard) s += shape(`M86 140L134 140L150 340Q110 354 70 340Z`, o.tabard, { w: 3 }) + `<path d="M110 150L110 308" stroke="${GOLD}" stroke-width="6"/><path d="M92 190L128 190M96 226L124 226" stroke="${GOLD}" stroke-width="5" opacity=".9"/>${gem(110, 176, 6, '#1F3FA8')}`;
  if (o.flour) s += `<ellipse cx="98" cy="210" rx="14" ry="9" fill="#F7F1E3" opacity=".7"/><ellipse cx="128" cy="262" rx="12" ry="8" fill="#F7F1E3" opacity=".6"/><ellipse cx="96" cy="280" rx="9" ry="6" fill="#F7F1E3" opacity=".55"/>`;
  if (id === 'mommy') s += `<ellipse cx="146" cy="236" rx="12" ry="9" fill="url(#t-gold)" stroke="${INK}" stroke-width="2.2"/><path d="M146 244L146 276M140 270L152 270M142 278L150 278" stroke="${GOLD_DEEP}" stroke-width="4" stroke-linecap="round"/>`;
  if (id === 'luke') s += shape('M84 142L110 164L136 142L146 156L110 186L74 156Z', o.scarf, { w: 2.6 });
  // arms
  const sleeve = o.cloak && false ? top : top;
  const aL = limb(78, SH.y + 2, pose.aL, 50, 46, sleeve, { cuff: o.trim, w: 24 }), aR = limb(142, SH.y + 2, pose.aR, 50, 46, sleeve, { cuff: o.trim, w: 24 });
  const handProp = opts.prop || ({ audrey: 'brush', hugh: 'crook', bella: 'can', daddy: 'staff', mia: 'candle', olivia: 'spindle', luke: 'rope' })[id] || null;
  const propHand = opts.propHand || (id === 'mia' || id === 'bella' || id === 'luke' ? 'L' : 'R');
  s += aL.svg + aR.svg;
  // neck, head
  const tilt = pose.tilt || 0;
  const L = LOOK[id] || LOOK.audrey; const gear = headgear(id, hairC, o);
  const head = `<g transform="translate(110 122) scale(${f1(hs * L.sx)} ${f1(hs * L.sy)}) rotate(${tilt}) translate(-110 -122)"><g class="headbob">`
    + `<path d="M96 112L96 130Q110 140 124 130L124 112Z" fill="${SKIN}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/><path d="M98 126Q110 134 122 126" stroke="#C99A78" stroke-width="3.2" fill="none" opacity=".55"/>`
    + (style === 'long' ? '' : hairBack(style, hairC, o)) + gear.back
    + `<g transform="translate(0 0)"><ellipse cx="60" cy="86" rx="8" ry="11" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/><ellipse cx="160" cy="86" rx="8" ry="11" fill="${SKIN}" stroke="${INK}" stroke-width="2.4"/>`
    + `<path d="M64 80C64 44 84 28 110 28C138 28 156 46 156 80C156 112 136 130 110 130C84 130 64 112 64 80Z" fill="${SKIN}" stroke="${INK}" stroke-width="3.2"/>${grain('M64 80C64 44 84 28 110 28C138 28 156 46 156 80C156 112 136 130 110 130C84 130 64 112 64 80Z', 0.15)}</g>`
    + face(pose, { adult, nose: L.nose, browW: L.brow || 2, freckles: !!L.freckles, moustache: !!L.moustache, hairC }) + (gear.hideHair ? '' : hairFront(style, hairC)) + gear.front
    + (id === 'hugh' ? `<path d="M70 52C84 40 100 36 112 36" stroke="${darken(hairC, 0.2)}" stroke-width="2" fill="none" opacity=".5"/>` : '')
    + `</g></g>`;
  if (o.scarf && id === 'hugh') s += shape('M84 134Q110 150 136 134L140 152Q110 168 80 152Z', o.scarf, { w: 2.8 });
  s += head;
  s += hand(aL.hand[0], aL.hand[1], aL.ang) + hand(aR.hand[0], aR.hand[1], aR.ang);
  if (handProp) { const h = propHand === 'L' ? aL : aR; s += prop(handProp, h.hand, h.ang, pose.propRot ?? 14); }
  if (opts.extra) s += opts.extra(aL, aR);
  const sh = `<ellipse cx="110" cy="470" rx="${gown ? 76 : 56}" ry="8" fill="${INK}" opacity=".28"/>`;
  return `<svg class="fig fig-${id} ${opts.cls || ''}" viewBox="0 0 220 480" style="overflow:visible" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${sh}<g class="body"><g transform="translate(110 0) scale(${LOOK[id]?.body || 1} 1) translate(-110 0)">${s}</g></g></svg>`;
}

const SPIRAL = (() => { let d = ''; for (let t = 0; t <= 3 * Math.PI * 2; t += 0.25) { const r = 3 + 32 * (t / (3 * Math.PI * 2)); d += `${d ? 'L' : 'M'}${f1(64 + r * Math.cos(t + 2.6))} ${f1(58 + r * Math.sin(t + 2.6))}`; } return d; })();
// ---- Gilda the snail: a gold-leaf shell banded in lapis, grey-green body, round spectacles
export function gilda(pose = 'idle', opts = {}) {
  const sleepy = pose === 'sleepy'; const glad = pose === 'glad';
  const stalk = (x, bend) => `<path d="M${x} 78C${x + bend} 56 ${x + bend * 1.4} 34 ${x + bend * 1.6} 20" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M${x} 78C${x + bend} 56 ${x + bend * 1.4} 34 ${x + bend * 1.6} 20" stroke="#8FA58A" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  const eye = (x, y) => `<g class="gl-eye"><circle cx="${x}" cy="${y}" r="9.6" fill="#fff" stroke="${INK}" stroke-width="2.2"/>${sleepy ? `<path d="M${x - 8} ${y}Q${x} ${y + 6} ${x + 8} ${y}" stroke="${INK}" stroke-width="2.6" fill="none"/>` : `<circle cx="${x + 1.5}" cy="${y + 1}" r="4.4" fill="#2B1D14"/><circle cx="${x + 3}" cy="${y - 0.6}" r="1.5" fill="#fff"/>`}<circle cx="${x}" cy="${y}" r="13.4" fill="none" stroke="${GOLD}" stroke-width="2.4"/><circle cx="${x}" cy="${y}" r="13.4" fill="none" stroke="${INK}" stroke-width="1" opacity=".6"/></g>`;
  const bend = pose === 'thinking' ? 4 : 0;
  const s = `<path d="M8 104Q80 112 152 104" stroke="#C9D2D8" stroke-width="5" fill="none" stroke-linecap="round" opacity=".75"/>`
    + shape('M10 104C6 92 20 80 48 80L110 78C120 78 124 62 124 62L128 54C132 52 138 56 136 64C138 74 146 84 146 96C146 106 140 108 130 108L24 108C16 108 12 108 10 104Z', '#9DB39A', { w: 3 })
    + `<path d="M26 98Q70 92 118 96" stroke="#B9CDB6" stroke-width="4" fill="none" opacity=".7" stroke-linecap="round"/>`
    + stalk(128, -6 + bend) + stalk(138, 10 - bend) + eye(122 - 6 + bend * 0.2, 18) + eye(150 - bend, 20)
    + `<path d="M132 90Q140 96 146 90" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>` + (glad ? `<path d="M130 88Q140 100 148 88" stroke="${INK}" stroke-width="2.6" fill="#8A2A1E"/>` : '')
    + `<g class="gshell"><circle cx="64" cy="58" r="44" fill="url(#t-gold)" stroke="${INK}" stroke-width="3.2"/><path d="${SPIRAL}" fill="none" stroke="#1F3FA8" stroke-width="7.5" stroke-linecap="round"/><path d="${SPIRAL}" fill="none" stroke="${INK}" stroke-width="1.3" opacity=".7" stroke-linecap="round"/><path d="M34 34C44 24 58 20 70 22" stroke="#FFF6C8" stroke-width="4" fill="none" opacity=".75" stroke-linecap="round"/><circle cx="64" cy="58" r="44" fill="url(#t-grain)" opacity=".06"/></g>`;
  return `<svg class="fig fig-gilda ${opts.cls || ''} gl-${pose}" viewBox="0 0 170 120" style="overflow:visible" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="80" cy="112" rx="68" ry="5" fill="${INK}" opacity=".22"/>${s}</svg>`;
}

// ---- Pip the rabbit: white and grey, long ears, a satchel
export function pip(pose = 'idle', opts = {}) {
  const sorry = pose === 'sorry'; const carry = pose === 'carrying'; const tired = pose === 'tired'; const fur = '#F2EEE8', furD = '#CFC7BE';
  const earL = sorry ? 'M42 52C26 56 14 74 14 96C24 94 36 82 44 66Z' : 'M44 52C32 20 38 -2 50 -4C62 6 60 34 56 52Z', earR = sorry ? 'M78 52C94 56 106 74 106 96C96 94 84 82 76 66Z' : 'M64 52C66 20 78 -2 92 -2C100 10 92 36 78 54Z';
  const paw = tired ? '#E3AC1E' : fur;
  const s = `<ellipse cx="60" cy="146" rx="40" ry="6" fill="${INK}" opacity=".25"/>`
    + shape('M30 130C16 124 24 104 36 108C34 118 38 126 48 130Z', furD, { w: 2.6 })
    + shape('M32 138C22 112 34 82 60 80C86 82 98 112 88 138C78 146 42 146 32 138Z', fur, { w: 3 }) + `<path d="M44 120C50 130 70 130 76 120" stroke="${furD}" stroke-width="3" fill="none"/>`
    + shape(earL, fur, { w: 2.8 }) + shape(earR, fur, { w: 2.8 }) + (sorry ? '' : `<path d="M47 40C44 22 48 10 52 4M72 40C74 24 80 12 86 6" stroke="#F2B5B0" stroke-width="5" fill="none" stroke-linecap="round"/>`)
    + shape('M32 74C30 52 44 44 60 44C76 44 90 52 88 74C86 94 74 100 60 100C46 100 34 94 32 74Z', fur, { w: 3 })
    + `<circle cx="46" cy="72" r="6.4" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="74" cy="72" r="6.4" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${47 + (sorry ? 0 : 1)}" cy="${73 + (sorry ? 1.5 : 0)}" r="3.8" fill="#2B1D14"/><circle cx="${75 + (sorry ? 0 : 1)}" cy="${73 + (sorry ? 1.5 : 0)}" r="3.8" fill="#2B1D14"/><circle cx="48.4" cy="71.4" r="1.3" fill="#fff"/><circle cx="76.4" cy="71.4" r="1.3" fill="#fff"/>`
    + `<ellipse cx="60" cy="86" rx="5" ry="3.8" fill="#F2A0A4" stroke="${INK}" stroke-width="1.8"/><path d="M60 89L60 94M52 95Q60 99 68 95" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="38" cy="86" rx="5" ry="3.6" fill="#F2A0A4" opacity=".35"/><ellipse cx="82" cy="86" rx="5" ry="3.6" fill="#F2A0A4" opacity=".35"/>`
    + `<path d="M34 114L86 138" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M34 114L86 138" stroke="#7A5230" stroke-width="5" stroke-linecap="round"/>` + shape('M70 116L96 126L92 148L66 142Z', '#8B5E34', { w: 2.6 }) + `<circle cx="80" cy="134" r="3.4" fill="${GOLD}" stroke="${INK}" stroke-width="1.4"/>`
    + shape(carry ? 'M26 112C22 96 28 90 36 94C38 102 36 112 34 120Z' : 'M30 120C22 124 22 138 34 138C42 138 44 130 40 122Z', paw, { w: 2.6 }) + shape(carry ? 'M94 112C98 96 92 90 84 94C82 102 84 112 86 120Z' : 'M80 120C88 124 98 138 86 138C78 138 76 130 80 122Z', paw, { w: 2.6 })
    + (carry ? `<g transform="translate(60 -26) rotate(-4)"><rect x="-30" y="-8" width="60" height="76" rx="3" fill="url(#t-vellum)" stroke="${INK}" stroke-width="2.6"/><rect x="-23" y="-1" width="46" height="62" fill="none" stroke="${GOLD}" stroke-width="2.6"/><rect x="-14" y="22" width="28" height="12" fill="#1F3FA8" opacity=".85"/><rect x="-14" y="38" width="28" height="10" fill="#D9381E" opacity=".85"/><circle cx="0" cy="10" r="5" fill="${GOLD}"/></g>` : '');
  return `<svg class="fig fig-pip ${opts.cls || ''} pp-${pose}" viewBox="-8 -30 136 190" style="overflow:visible" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${s}</svg>`;
}
export const PEOPLE = Object.keys(OUT);
