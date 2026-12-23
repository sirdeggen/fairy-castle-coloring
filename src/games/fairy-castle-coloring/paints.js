// The paints of free play: the seven pots, mixes from the shells, and the old pattern paints re-drawn as manuscript patterns.
// Old paint ids stay valid so every saved picture loads (DESIGN.md sections 5.2 and 8).
import { mixRGB, hex } from './mix.js';
import { textures } from './art/textures.js';

export const PAPER = '#F4E8CC';
export const INK = '#3A2414'; // sepia pen ink
const MIX = /^m:([0-8])\.([0-8])\.([0-8])\.([0-8])\.([0-8])$/;

export const PAINTS = [
  { id: 'paper', color: PAPER, kind: 'solid' },
  { id: 'vermilion', color: '#D9381E', kind: 'pot', name: 'Vermilion' },
  { id: 'ochre', color: '#E3AC1E', kind: 'pot', name: 'Ochre' },
  { id: 'lapis', color: '#1F3FA8', kind: 'pot', name: 'Lapis' },
  { id: 'chalk', color: '#F7F1E3', kind: 'pot', name: 'Chalk' },
  { id: 'soot', color: '#231F1C', kind: 'pot', name: 'Soot' },
  { id: 'malachite', color: '#2E8B5B', kind: 'pot', name: 'Malachite' },
  { id: 'gold', color: '#D6A435', kind: 'pot', name: 'Gold', swatch: 'linear-gradient(135deg, #F8E7A0 0%, #D6A435 45%, #8A5A12 100%)' },
  // the first paints of the old game keep their ids, in manuscript tints
  { id: 'blush', color: '#F0B7B0', kind: 'solid' }, { id: 'rose', color: '#D96A7A', kind: 'solid' }, { id: 'peach', color: '#F0B27A', kind: 'solid' }, { id: 'sun', color: '#F2C94C', kind: 'solid' },
  { id: 'mint', color: '#8FD1A5', kind: 'solid' }, { id: 'sky', color: '#7FA8E0', kind: 'solid' }, { id: 'lilac', color: '#B7A0D8', kind: 'solid' },
  { id: 'glitter', color: '#D6A435', kind: 'pattern', name: 'Gold dust', swatch: 'radial-gradient(circle at 30% 28%, #fff6c8 0 2.5px, transparent 3.5px), radial-gradient(circle at 68% 36%, #F8E7A0 0 2px, transparent 3px), radial-gradient(circle at 42% 72%, #fff 0 1.8px, transparent 2.8px), #C98F26' },
  { id: 'rainbow', color: '#B7A0D8', kind: 'pattern', name: 'Iris wash', swatch: 'linear-gradient(135deg, #D9381E, #E3AC1E, #2E8B5B, #1F3FA8, #7A4FA8)' },
  { id: 'hearts', color: '#D9381E', kind: 'pattern', name: 'Hearts', swatch: 'radial-gradient(circle, #D9381E 0 4px, transparent 5px) 0 0 / 14px 14px, #F4E8CC' },
  { id: 'night', color: '#14286E', kind: 'pattern', name: 'Night sky', swatch: 'radial-gradient(circle at 28% 30%, #F8E7A0 0 3px, transparent 4px), radial-gradient(circle at 70% 60%, #F8E7A0 0 2.4px, transparent 3.4px), #14286E' },
  { id: 'stripes', color: '#D9381E', kind: 'pattern', name: 'Gold bends', swatch: 'repeating-linear-gradient(45deg, #D6A435 0 8px, #D9381E 8px 16px)' },
  { id: 'polka', color: '#2E8B5B', kind: 'pattern', name: 'Roundels', swatch: 'radial-gradient(circle, #F4E8CC 0 4px, transparent 5px) 0 0 / 16px 16px, #2E8B5B' },
  { id: 'sunset', color: '#C98AB0', kind: 'pattern', name: 'Dawn wash', swatch: 'linear-gradient(180deg, #F7C98B, #F0A58A 45%, #7A6FB8)' },
];
export const PAINT_IDS = new Set(PAINTS.map((p) => p.id));
export const POT_PAINTS = PAINTS.filter((p) => p.kind === 'pot');
export const PATTERN_PAINTS = PAINTS.filter((p) => p.kind === 'pattern');
export const BRUSH_WIDTH = { s: 34, m: 58, l: 90 };
export const SIZES = new Set(Object.keys(BRUSH_WIDTH));
export const STICKERS = ['star', 'heart', 'crown', 'unicorn', 'cupcake', 'rainbow', 'flower', 'butterfly', 'moon', 'snail', 'rabbit', 'tower'];
export const STICKER_IDS = new Set(STICKERS);
export const RAINBOW_STOPS = ['#D9381E', '#E3AC1E', '#2E8B5B', '#1F3FA8', '#7A4FA8', '#D9381E'];
const PATTERNED = new Set(['glitter', 'rainbow', 'hearts', 'night', 'stripes', 'polka', 'sunset', 'gold']);

/** A paint id from a shell: m:V.O.L.C.K */
export const mixId = (r) => `m:${r.join('.')}`;
export function isPaintId(id) { if (typeof id !== 'string') return false; if (PAINT_IDS.has(id)) return true; const m = MIX.exec(id); if (!m) return false; const t = m.slice(1).reduce((s, x) => s + +x, 0); return t >= 1 && t <= 8; }
export const mixRecipe = (id) => { const m = MIX.exec(id); return m ? m.slice(1).map(Number) : null; };
export function paintById(id) { const m = mixRecipe(id); if (m) return { id, color: hex(mixRGB(m)), kind: 'mix' }; return PAINTS.find((p) => p.id === id) || PAINTS[0]; }
export function fillFor(id, suffix = '') {
  if (!id || id === 'paper') return PAPER;
  if (PATTERNED.has(id)) return `url(#fc-${id}${suffix})`;
  return paintById(id).color;
}
export function paintColor(id) { if (id === 'paper') return '#EFE3C0'; return paintById(id).color; }
export function swatchCss(id) { const p = paintById(id); return p.swatch || p.color; }

/** Pattern and gradient defs. A suffix makes a second copy for the shelf thumbnails. */
export function paintDefs(animate, suffix = '') {
  const u = textures().urls; const img = (k, s = 256) => `<image href="${u[k]}" width="${s}" height="${s}"/>`;
  const star = (x, y, s, fill) => `<path d="M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z" fill="${fill}"/>`;
  const heart = (x, y, s) => `<path d="M${x} ${y + s * 0.6}C${x - s} ${y} ${x - s * 0.9} ${y - s * 0.8} ${x - s * 0.45} ${y - s * 0.8}C${x - s * 0.15} ${y - s * 0.8} ${x} ${y - s * 0.5} ${x} ${y - s * 0.4}C${x} ${y - s * 0.5} ${x + s * 0.15} ${y - s * 0.8} ${x + s * 0.45} ${y - s * 0.8}C${x + s * 0.9} ${y - s * 0.8} ${x + s} ${y} ${x} ${y + s * 0.6}Z" fill="#D9381E"/>`;
  return `<pattern id="fc-paper${suffix}" width="256" height="256" patternUnits="userSpaceOnUse">${img('vellum')}</pattern>
<pattern id="fc-tooth${suffix}" width="256" height="256" patternUnits="userSpaceOnUse">${img('grain')}</pattern>
<pattern id="fc-gold${suffix}" width="256" height="256" patternUnits="userSpaceOnUse">${img('gold')}</pattern>
<pattern id="fc-glitter${suffix}" width="256" height="256" patternUnits="userSpaceOnUse">${img('gold')}${Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 97) % 256}" cy="${(i * 61) % 256}" r="${1.2 + (i % 3) * 0.6}" fill="${i % 2 ? '#FFF6C8' : '#fff'}"/>`).join('')}</pattern>
<linearGradient id="fc-rainbow${suffix}" gradientUnits="objectBoundingBox" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F0A0A8"/><stop offset=".25" stop-color="#F2D27A"/><stop offset=".5" stop-color="#9FD6B0"/><stop offset=".75" stop-color="#8FB0E8"/><stop offset="1" stop-color="#C0A0E0"/></linearGradient>
<linearGradient id="fc-sunset${suffix}" gradientUnits="objectBoundingBox" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7C98B"/><stop offset=".45" stop-color="#F0A58A"/><stop offset="1" stop-color="#7A6FB8"/></linearGradient>
<pattern id="fc-hearts${suffix}" width="56" height="56" patternUnits="userSpaceOnUse"><rect width="56" height="56" fill="#F4E8CC"/>${heart(14, 16, 10)}${heart(42, 44, 10)}</pattern>
<pattern id="fc-night${suffix}" width="80" height="80" patternUnits="userSpaceOnUse"><rect width="80" height="80" fill="#14286E"/>${star(20, 22, 9, '#F8E7A0')}${star(62, 60, 7, '#D6A435')}<circle cx="58" cy="18" r="2.4" fill="#F8E7A0"/><circle cx="16" cy="60" r="2" fill="#F8E7A0"/><circle cx="40" cy="42" r="1.5" fill="#D6A435"/></pattern>
<pattern id="fc-stripes${suffix}" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="40" height="40" fill="#D9381E"/><rect width="20" height="40" fill="#D6A435"/></pattern>
<pattern id="fc-polka${suffix}" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="#2E8B5B"/><circle cx="11" cy="11" r="7" fill="#F4E8CC"/><circle cx="33" cy="33" r="7" fill="#F4E8CC"/><circle cx="11" cy="11" r="3" fill="#D9381E"/><circle cx="33" cy="33" r="3" fill="#D9381E"/></pattern>`;
}
