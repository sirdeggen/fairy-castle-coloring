// What a finished page gets: the leaf is burnished (a band of light crosses the gold), a small illuminated initial with a vine is laid in the corner,
// and the paint gets a darker hand-painted rim. Drawn into the leaf when a puzzle is solved and kept while it is shown settled.
import { INK } from './svg.js';
/** The overlay for a leaf of w x h pixels: an illuminated initial (the person's letter) at the lower right, and a glint that crosses once. */
export function gildHtml(letter, w, h, centre = false) {
  const s = centre ? 110 : 74; const x = centre ? (w - s) / 2 : w - s - 30, y = centre ? (h - s) / 2 : h - s - 30; // a closed ring holds the initial in its middle, where nothing is drawn
  return `<svg class="gild-svg" aria-hidden="true" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><defs><clipPath id="gild-clip"><rect x="18" y="18" width="${w - 36}" height="${h - 36}"/></clipPath></defs>
<g transform="translate(${x} ${y})"><rect x="3" y="5" width="${s}" height="${s}" rx="5" fill="#000" opacity=".25"/><rect width="${s}" height="${s}" rx="5" fill="url(#t-lapis)" stroke="${INK}" stroke-width="3"/><rect x="6" y="6" width="${s - 12}" height="${s - 12}" fill="none" stroke="url(#t-gold)" stroke-width="2.6"/>
<path d="M6 ${s - 6}C16 ${s - 18} 12 ${s - 30} 24 ${s - 34}M${s - 6} 6C${s - 16} 18 ${s - 12} 30 ${s - 24} 34" stroke="#2E8B5B" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="24" cy="${s - 34}" r="3.6" fill="#D9381E" stroke="${INK}" stroke-width="1.4"/><circle cx="${s - 24}" cy="34" r="3.6" fill="#D9381E" stroke="${INK}" stroke-width="1.4"/>
<text x="${s / 2}" y="${s / 2 + s * 0.2}" text-anchor="middle" font-size="${Math.round(s * 0.62)}" fill="url(#t-gold)" stroke="${INK}" stroke-width="2" paint-order="stroke fill" style="font-family:MedievalSharp,serif">${letter}</text></g>
<g clip-path="url(#gild-clip)"><rect class="gildglint" x="-240" y="0" width="84" height="${h}" fill="url(#g-glint)" opacity=".55" transform="skewX(-18)"/></g></svg>`;
}
