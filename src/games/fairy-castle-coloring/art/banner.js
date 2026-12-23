// The gold-leaf title banner with its vermilion tail. The lettering is live text in an inline SVG (it can see the page fonts).
import { INK } from './svg.js';
import { seamsSvg } from './textures.js';
export function bannerHtml(l1, l2, cls = '') {
  return `<svg class="banner-svg ${cls}" viewBox="0 0 600 190" role="img" aria-label="${l1} ${l2}" style="overflow:visible">
<defs><clipPath id="bn-clip"><path d="M46 28C190 8 410 8 554 28V132C410 112 190 112 46 132Z"/></clipPath></defs>
<ellipse cx="300" cy="176" rx="250" ry="9" fill="${INK}" opacity=".25"/>
<path d="M0 54L52 64V148L0 138L20 96Z" fill="#8A5A12" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M600 54L548 64V148L600 138L580 96Z" fill="#8A5A12" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M52 64L70 116L52 148Z" fill="#5A3A0A"/><path d="M548 64L530 116L548 148Z" fill="#5A3A0A"/>
<path d="M46 28C190 8 410 8 554 28V132C410 112 190 112 46 132Z" fill="url(#t-gold)"/>
<g clip-path="url(#bn-clip)">${seamsSvg(40, 0, 520, 150, 12)}<path d="M46 34C190 14 410 14 554 34" stroke="#FFF3B0" stroke-width="5" fill="none" opacity=".7"/><path d="M46 126C190 106 410 106 554 126" stroke="#5A3A0A" stroke-width="5" fill="none" opacity=".5"/></g>
<g clip-path="url(#bn-clip)"><rect class="glint" x="-200" y="-20" width="150" height="190" fill="url(#g-glint)" transform="skewX(-18)"/></g><path d="M46 28C190 8 410 8 554 28V132C410 112 190 112 46 132Z" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
<path d="M58 40C190 22 410 22 542 40V120C410 102 190 102 58 120Z" fill="none" stroke="#5A3A0A" stroke-width="1.6" opacity=".6"/>
<text x="300" y="86" text-anchor="middle" font-size="70" fill="#14286E" stroke="#F8E7A0" stroke-width="7" stroke-linejoin="round" paint-order="stroke fill" style="font-family:MedievalSharp,serif">${l1}</text>
<text x="300" y="86" text-anchor="middle" font-size="70" fill="none" stroke="${INK}" stroke-width="1.2" opacity=".5" style="font-family:MedievalSharp,serif" transform="translate(1 1)">${l1}</text>
<path d="M312 120L590 128L572 152L590 176L312 168Z" fill="#D9381E" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M312 120L590 128L590 140L312 134Z" fill="#F0765A" opacity=".55"/><path d="M312 168L318 130" stroke="#A3220F" stroke-width="3"/>
<text x="448" y="162" text-anchor="middle" font-size="40" fill="#FFF3D0" stroke="#8A5A12" stroke-width="6" stroke-linejoin="round" paint-order="stroke fill" style="font-family:MedievalSharp,serif">${l2}</text>
</svg>`;
}

/** The chapter ribbon: gold leaf with folded ends; the title is live text. */
export function ribbonHtml(text, w) {
  const h = 112; const f = Math.min(60, Math.floor((w - 160) / (text.length * 0.52)));
  return `<svg class="ribbon-svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${text}" style="overflow:visible"><path d="M${w * 0.2} 14V-130M${w * 0.8} 14V-130" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><path d="M${w * 0.2} 14V-130M${w * 0.8} 14V-130" stroke="#C9A66B" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="6 5"/><circle cx="${w * 0.2}" cy="12" r="6" fill="url(#t-gold)" stroke="${INK}" stroke-width="2"/><circle cx="${w * 0.8}" cy="12" r="6" fill="url(#t-gold)" stroke="${INK}" stroke-width="2"/><defs><clipPath id="rb-clip"><path d="M44 14C${w / 3} 2 ${(2 * w) / 3} 2 ${w - 44} 14V86C${(2 * w) / 3} 74 ${w / 3} 74 44 86Z"/></clipPath></defs>
<path d="M44 22C${w / 3} 10 ${(2 * w) / 3} 10 ${w - 44} 22V96C${(2 * w) / 3} 84 ${w / 3} 84 44 96Z" fill="#000" opacity=".28" transform="translate(0 8)"/><path d="M0 30L50 38V100L0 92L18 62Z" fill="#8A5A12" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${w} 30L${w - 50} 38V100L${w} 92L${w - 18} 62Z" fill="#8A5A12" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M44 14C${w / 3} 2 ${(2 * w) / 3} 2 ${w - 44} 14V86C${(2 * w) / 3} 74 ${w / 3} 74 44 86Z" fill="url(#t-gold)"/><g clip-path="url(#rb-clip)">${seamsSvg(30, 0, w - 60, 100, 21)}<path d="M44 20C${w / 3} 8 ${(2 * w) / 3} 8 ${w - 44} 20" stroke="#FFF3B0" stroke-width="4" fill="none" opacity=".7"/></g>
<g clip-path="url(#rb-clip)"><rect class="glint" x="-200" y="-20" width="130" height="150" fill="url(#g-glint)" transform="skewX(-18)"/></g><path d="M44 14C${w / 3} 2 ${(2 * w) / 3} 2 ${w - 44} 14V86C${(2 * w) / 3} 74 ${w / 3} 74 44 86Z" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>
<text x="${w / 2}" y="58" text-anchor="middle" font-size="${f}" fill="#14286E" stroke="#F8E7A0" stroke-width="7" stroke-linejoin="round" paint-order="stroke fill" style="font-family:MedievalSharp,serif">${text}</text></svg>`;
}