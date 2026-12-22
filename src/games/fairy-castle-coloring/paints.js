export const PAPER = '#F5EFE4';
export const INK = '#5E4632';

const HEART_TILE = encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30"><path d="M15 24 C6 17 4 12 7 8.5 C9.6 5.6 13.4 6.6 15 9.6 C16.6 6.6 20.4 5.6 23 8.5 C26 12 24 17 15 24Z" fill="#C98A6A"/></svg>');

export const PAINTS = [
  { id: 'paper', color: PAPER, kind: 'solid' },
  { id: 'blush', color: '#ffd0e8', kind: 'solid' },
  { id: 'rose', color: '#ff6ea8', kind: 'solid' },
  { id: 'peach', color: '#ffb184', kind: 'solid' },
  { id: 'sun', color: '#ffe56a', kind: 'solid' },
  { id: 'mint', color: '#7ee0b8', kind: 'solid' },
  { id: 'sky', color: '#7ec8ff', kind: 'solid' },
  { id: 'lilac', color: '#c9b0ff', kind: 'solid' },
  {
    id: 'glitter',
    color: '#f4c8ff',
    kind: 'glitter',
    swatch: 'radial-gradient(circle at 30% 28%, #fff 0 3px, transparent 4px), radial-gradient(circle at 68% 36%, #ffe07a 0 2.5px, transparent 3.5px), radial-gradient(circle at 42% 72%, #fff 0 2px, transparent 3px), radial-gradient(circle at 74% 74%, #fff6cc 0 2px, transparent 3px), #f4c8ff',
  },
  { id: 'rainbow', color: '#ff8eb8', kind: 'rainbow', swatch: 'linear-gradient(135deg, #ff8eb8, #ffe56a, #7ee0b8, #7ec8ff, #c9b0ff)' },
  // Magic paints open up as pictures get finished (see magicUnlocked).
  { id: 'gold', color: '#ffd056', kind: 'magic', swatch: 'linear-gradient(135deg, #fff3b0 0%, #ffd056 34%, #fff6c8 50%, #f2b43b 68%, #ffe58a 100%)' },
  { id: 'hearts', color: '#C98A6A', kind: 'magic', swatch: `url("data:image/svg+xml,${HEART_TILE}") 2px 2px / 26px 26px, #F5EFE4` },
  {
    id: 'night',
    color: '#5E4632',
    kind: 'magic',
    swatch: 'radial-gradient(circle at 28% 30%, #F5EFE4 0 3.5px, transparent 4.5px), radial-gradient(circle at 70% 40%, #D4A857 0 3px, transparent 4px), radial-gradient(circle at 44% 74%, #E6D5B8 0 2.5px, transparent 3.5px), #5E4632',
  },
  { id: 'stripes', color: '#C98A6A', kind: 'magic', swatch: 'repeating-linear-gradient(45deg, #C98A6A 0 9px, #F5EFE4 9px 18px)' },
  { id: 'polka', color: '#9DB08F', kind: 'magic', swatch: 'radial-gradient(circle, #F5EFE4 0 5px, transparent 6px) 0 0 / 20px 20px, #9DB08F' },
  { id: 'sunset', color: '#C98A6A', kind: 'magic', swatch: 'linear-gradient(180deg, #E7B89A, #C98A6A 55%, #93AAB7)' },
];

export const PAINT_IDS = new Set(PAINTS.map((paint) => paint.id));
export const BASE_PAINTS = PAINTS.filter((paint) => paint.kind !== 'magic');
export const MAGIC_PAINTS = PAINTS.filter((paint) => paint.kind === 'magic');
export const MAGIC_IDS = MAGIC_PAINTS.map((paint) => paint.id);

export const BRUSH_WIDTH = { s: 34, m: 58, l: 90 };

export const SIZES = new Set(Object.keys(BRUSH_WIDTH));

export const STICKERS = ['star', 'heart', 'crown', 'unicorn', 'cupcake', 'rainbow', 'flower', 'butterfly', 'moon'];

export const STICKER_IDS = new Set(STICKERS);

export const RAINBOW_STOPS = ['#ff7eae', '#ffb15a', '#ffe56a', '#7ee0b8', '#7ec8ff', '#c9b0ff'];

const PATTERNED = new Set(['glitter', 'rainbow', ...MAGIC_IDS]);

export function paintById(id) {
  return PAINTS.find((paint) => paint.id === id) || PAINTS[0];
}

export function fillFor(id, suffix = '') {
  if (!id || id === 'paper') return PAPER;
  if (PATTERNED.has(id)) return `url(#fc-${id}${suffix})`;
  return PAINTS.find((paint) => paint.id === id)?.color || PAPER;
}

/** A plain color that stands for a paint (particles, the bucket icon). */
export function paintColor(id) {
  if (id === 'paper') return '#f3c6dc';
  return paintById(id).color;
}

/** CSS background for a swatch or brush dot. */
export function swatchCss(id) {
  const paint = paintById(id);
  return paint.swatch || paint.color;
}

function grainUnit(n) {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

/** Short wax marks on a large tile, so the repeat does not turn into a lattice. */
function grainMarks(size, count, seed) {
  const marks = [];
  for (let i = 0; i < count; i += 1) {
    const x = grainUnit(seed + i * 5 + 1) * size;
    const y = grainUnit(seed + i * 5 + 2) * size;
    const len = 3.5 + grainUnit(seed + i * 5 + 3) * 11;
    const ang = grainUnit(seed + i * 5 + 4) * Math.PI * 2;
    const x2 = x + Math.cos(ang) * len;
    const y2 = y + Math.sin(ang) * len * (0.35 + grainUnit(seed + i * 5 + 5) * 0.65);
    const light = i % 4 === 0;
    const stroke = light ? '#F5EFE4' : '#5E4632';
    const opacity = (light ? 0.42 : 0.14 + grainUnit(seed + i) * 0.16).toFixed(2);
    const width = (light ? 1.35 : 0.9 + grainUnit(seed + i + 3) * 0.9).toFixed(2);
    marks.push(`<path d="M${x.toFixed(1)} ${y.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" fill="none" stroke="${stroke}" stroke-opacity="${opacity}" stroke-width="${width}" stroke-linecap="round"/>`);
  }
  return marks.join('');
}

/** Pattern and gradient defs. A suffix makes a second, still copy for previews. */
export function paintDefs(animate, suffix = '') {
  // A blink rather than a smooth fade: glitter repaints twice a cycle, not every frame.
  const glitterTwinkle = animate
    ? '<animate attributeName="opacity" values="1;0.3" calcMode="discrete" dur="1.8s" repeatCount="indefinite"/>'
    : '';
  const tiny = (x, y, s, fill) => `<path d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z" fill="${fill}"/>`;
  const heart = (x, y, s) => `<path d="M${x} ${y + s * 0.6} C${x - s} ${y} ${x - s * 0.9} ${y - s * 0.8} ${x - s * 0.45} ${y - s * 0.8} C${x - s * 0.15} ${y - s * 0.8} ${x} ${y - s * 0.5} ${x} ${y - s * 0.4} C${x} ${y - s * 0.5} ${x + s * 0.15} ${y - s * 0.8} ${x + s * 0.45} ${y - s * 0.8} C${x + s * 0.9} ${y - s * 0.8} ${x + s} ${y} ${x} ${y + s * 0.6}Z" fill="#C98A6A"/>`;
  return `
    <pattern id="fc-paper${suffix}" width="160" height="160" patternUnits="userSpaceOnUse">
      <rect width="160" height="160" fill="${PAPER}"/>
      ${grainMarks(160, 28, 40)}
    </pattern>
    <pattern id="fc-tooth${suffix}" width="160" height="160" patternUnits="userSpaceOnUse">
      ${grainMarks(160, 70, 7)}
    </pattern>
    <linearGradient id="fc-rainbow${suffix}" gradientUnits="objectBoundingBox" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ff7eae"/>
      <stop offset="0.22" stop-color="#ffb15a"/>
      <stop offset="0.42" stop-color="#ffe56a"/>
      <stop offset="0.62" stop-color="#7ee0b8"/>
      <stop offset="0.8" stop-color="#7ec8ff"/>
      <stop offset="1" stop-color="#c9b0ff"/>
    </linearGradient>
    <pattern id="fc-glitter${suffix}" width="42" height="42" patternUnits="userSpaceOnUse">
      <rect width="42" height="42" fill="#f7d4ff"/>
      <circle cx="8" cy="10" r="2.4" fill="#fff">${glitterTwinkle}</circle>
      <circle cx="28" cy="30" r="1.8" fill="#ffe07a"/>
      <circle cx="34" cy="12" r="1.5" fill="#fff"/>
      <circle cx="16" cy="32" r="1.4" fill="#fff6cc"/>
      <path d="M 22 8 L 23.4 12.2 L 28 13 L 23.4 13.8 L 22 18 L 20.6 13.8 L 16 13 L 20.6 12.2 Z" fill="#fff"/>
    </pattern>
    <linearGradient id="fc-gold${suffix}" gradientUnits="objectBoundingBox" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffe27a"/>
      <stop offset="0.3" stop-color="#ffc93c"/>
      <stop offset="0.48" stop-color="#fff3b0"/>
      <stop offset="0.66" stop-color="#f2b43b"/>
      <stop offset="1" stop-color="#ffd056"/>
    </linearGradient>
    <linearGradient id="fc-sunset${suffix}" gradientUnits="objectBoundingBox" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#E7B89A"/>
      <stop offset="0.55" stop-color="#C98A6A"/>
      <stop offset="1" stop-color="#93AAB7"/>
    </linearGradient>
    <pattern id="fc-hearts${suffix}" width="60" height="60" patternUnits="userSpaceOnUse">
      <rect width="60" height="60" fill="#F5EFE4"/>
      ${heart(15, 16, 11)}
      ${heart(45, 46, 11)}
    </pattern>
    <pattern id="fc-night${suffix}" width="80" height="80" patternUnits="userSpaceOnUse">
      <rect width="80" height="80" fill="#5E4632"/>
      ${tiny(20, 22, 9, '#F5EFE4')}
      ${tiny(62, 62, 7, '#D4A857')}
      <circle cx="58" cy="18" r="2.6" fill="#E6D5B8"/>
      <circle cx="16" cy="60" r="2.2" fill="#E6D5B8"/>
      <circle cx="40" cy="42" r="1.6" fill="#D4A857"/>
    </pattern>
    <pattern id="fc-stripes${suffix}" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
      <rect width="40" height="40" fill="#F5EFE4"/>
      <rect width="20" height="40" fill="#C98A6A"/>
    </pattern>
    <pattern id="fc-polka${suffix}" width="44" height="44" patternUnits="userSpaceOnUse">
      <rect width="44" height="44" fill="#9DB08F"/>
      <circle cx="11" cy="11" r="7" fill="#F5EFE4"/>
      <circle cx="33" cy="33" r="7" fill="#F5EFE4"/>
    </pattern>
  `;
}
