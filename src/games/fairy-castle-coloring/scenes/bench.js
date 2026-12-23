// The workbench of the grinding scene: a wooden table top with a mortar, a spoon and a heap of raw stone chips on it.
import { INK, f1 } from '../art/svg.js';
import { woodTop } from '../art/scriptorium.js';

const STONE = { 1: '#2A4BB0', 2: '#231F1C', 3: '#2E8B5B', 4: '#C4452E', 5: '#C9922A', 6: '#E9E2D0' };
/** The table: x, y, w, h in design-box pixels; the front edge of its top is lit, and the mortar stands on the right. */
export function benchHtml([x, y, w, h], ch, portrait) {
  const chips = [[0, 0, 9], [18, -6, 7], [-16, 4, 8], [8, 12, 6], [28, 8, 7], [-6, -12, 6]].map(([cx, cy, r], i) => `<path d="M${cx - r} ${cy + 2}l${r * 0.6} ${-r}l${r * 1.1} ${r * 0.2}l${r * 0.4} ${r * 0.9}l${-r * 0.9} ${r * 0.6}z" fill="${STONE[ch] || STONE[1]}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round" opacity="${i % 2 ? 1 : 0.94}"/>`).join('');
  const mx = portrait ? w - 100 : w - 110, my = portrait ? 590 : h - 120;
  return `<svg class="bench" style="position:absolute;left:${x}px;top:${y}px" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><clipPath id="benchclip"><rect width="${w}" height="${h}" rx="16"/></clipPath></defs><g clip-path="url(#benchclip)"><g transform="translate(${-x} ${-y})">${woodTop(x, y, w, h, ch, 11)}</g><rect y="${h - 22}" width="${w}" height="22" fill="#3A2412"/><path d="M0 ${h - 22}H${w}" stroke="#E0B079" stroke-opacity=".6" stroke-width="2.4"/></g><rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="15" fill="none" stroke="${INK}" stroke-width="3.4"/>
<g transform="translate(${mx} ${my})"><ellipse cx="0" cy="40" rx="62" ry="12" fill="#000" opacity=".3"/><path d="M-52 -8Q-56 36 -26 42H26Q56 36 52 -8Z" fill="#B9B5BC" stroke="${INK}" stroke-width="3.4"/><ellipse cx="0" cy="-8" rx="52" ry="14" fill="#8E8A92" stroke="${INK}" stroke-width="3.4"/><ellipse cx="0" cy="-8" rx="38" ry="9" fill="#5E5A66"/><path d="M-36 6Q-40 26 -26 34" stroke="#fff" stroke-width="4" fill="none" opacity=".5" stroke-linecap="round"/><path d="M14 -6L54 -52" stroke="${INK}" stroke-width="12" stroke-linecap="round"/><path d="M14 -6L54 -52" stroke="#C48A52" stroke-width="7" stroke-linecap="round"/></g>
<g transform="translate(${portrait ? 220 : 170} ${portrait ? 600 : h - 50}) rotate(-6)"><path d="M0 0H70" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="M0 0H70" stroke="#C48A52" stroke-width="5" stroke-linecap="round"/><ellipse cx="86" cy="0" rx="20" ry="11" fill="#D6A435" stroke="${INK}" stroke-width="3"/><ellipse cx="84" cy="-2" rx="11" ry="5" fill="#F8E7A0" opacity=".7"/></g>
<g transform="translate(${portrait ? w - 280 : w - 330} ${portrait ? 600 : h - 52})"><ellipse cx="0" cy="20" rx="52" ry="9" fill="#000" opacity=".26"/>${chips}</g></svg>`;
}
