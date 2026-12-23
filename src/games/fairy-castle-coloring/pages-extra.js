// Two pages made for the manuscript: a ruled leaf to write and draw on, and a border leaf with a vine frame, four roundels and a cartouche.
import { INK } from './paints.js';

const ruling = Array.from({ length: 12 }, (_, i) => `M70 ${110 + i * 52}H930`).join('');
const vinePts = (x0, y0, x1, y1) => { const len = Math.hypot(x1 - x0, y1 - y0); const n = Math.round(len / 8); let d = ''; for (let i = 0; i <= n; i++) { const t = i / n; const w = Math.sin(t * len / 70 * Math.PI * 2) * 9; const x = x0 + (x1 - x0) * t + (y1 === y0 ? 0 : w), y = y0 + (y1 - y0) * t + (y1 === y0 ? w : 0); d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; } return d; };
const roundel = (cx, cy, r) => ({ tag: 'circle', attrs: { cx, cy, r } });
export const extraPages = [
  {
    id: 'leaf',
    dots: { page: 'blush', rule: 'sky', capital: 'lapis', gem: 'rose' },
    regions: [
      { id: 'page', tag: 'rect', attrs: { x: 0, y: 0, width: 1000, height: 750 }, line: false, backdrop: true },
      { id: 'capital', tag: 'rect', attrs: { x: 80, y: 80, width: 170, height: 170, rx: 10 } },
      { id: 'gem', tag: 'circle', attrs: { cx: 165, cy: 165, r: 42 } },
      { id: 'rule', tag: 'rect', attrs: { x: 300, y: 130, width: 620, height: 90, rx: 8 } },
    ],
    faces: `<path d="${ruling}" stroke="${INK}" stroke-opacity=".22" stroke-width="2" fill="none" stroke-dasharray="3 5"/>`,
  },
  {
    id: 'border',
    dots: { page: 'blush', frameT: 'malachite', frameB: 'malachite', frameL: 'malachite', frameR: 'malachite', c1: 'gold', c2: 'gold', c3: 'gold', c4: 'gold', cartouche: 'lapis', gem: 'vermilion' },
    regions: [
      { id: 'page', tag: 'rect', attrs: { x: 0, y: 0, width: 1000, height: 750 }, line: false, backdrop: true },
      { id: 'frameT', tag: 'rect', attrs: { x: 70, y: 40, width: 860, height: 56, rx: 20 } },
      { id: 'frameB', tag: 'rect', attrs: { x: 70, y: 654, width: 860, height: 56, rx: 20 } },
      { id: 'frameL', tag: 'rect', attrs: { x: 40, y: 110, width: 56, height: 530, rx: 20 } },
      { id: 'frameR', tag: 'rect', attrs: { x: 904, y: 110, width: 56, height: 530, rx: 20 } },
      { id: 'c1', ...roundel(68, 68, 52) }, { id: 'c2', ...roundel(932, 68, 52) }, { id: 'c3', ...roundel(68, 682, 52) }, { id: 'c4', ...roundel(932, 682, 52) },
      { id: 'cartouche', tag: 'ellipse', attrs: { cx: 500, cy: 375, rx: 250, ry: 160 } },
      { id: 'gem', tag: 'circle', attrs: { cx: 500, cy: 375, r: 56 } },
    ],
    faces: `<path d="${vinePts(110, 68, 890, 68)}M${vinePts(110, 682, 890, 682)}" stroke="${INK}" stroke-opacity=".55" stroke-width="3" fill="none"/><path d="${vinePts(68, 130, 68, 620)}M${vinePts(932, 130, 932, 620)}" stroke="${INK}" stroke-opacity=".55" stroke-width="3" fill="none"/>`,
  },
];
