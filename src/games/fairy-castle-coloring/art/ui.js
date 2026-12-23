// Wax seals, plaques and gold-leaf icons (DESIGN.md section 6.7). Icons are drawn in a 100 x 100 box and gilded with relief.
import { INK, f1, esc } from './svg.js';

// each icon is a list of SVG shapes (paths use fill or stroke in the gilded colour)
const I = (inner) => inner;
export const ICONS = {
  home: I('<path d="M18 84V46L50 16L82 46V84H60V62A10 10 0 0 0 40 62V84Z"/><path d="M12 48L50 12L88 48" fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'),
  hint: I('<path d="M50 10V20" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M34 24H66L72 36V76L64 86H36L28 76V36Z"/><path d="M50 32Q38 48 50 66Q62 48 50 32Z" class="hole"/><path d="M30 24Q50 6 70 24" fill="none" stroke-width="6"/>'),
  undo: I('<path d="M30 30L12 48L30 66V54C52 50 66 58 74 80C76 52 62 34 30 36Z"/>'),
  book: I('<path d="M50 28C36 18 22 18 10 22V78C22 74 36 74 50 84C64 74 78 74 90 78V22C78 18 64 18 50 28Z"/><path d="M50 28V84" class="hole" stroke-width="4" fill="none"/>'),
  clean: I('<path d="M18 50L56 14L88 46L50 84Z"/><path d="M40 42L62 64M52 30L74 52" class="hole" stroke-width="4" fill="none" stroke-linecap="round"/>'),
  fold: I('<path d="M12 18H46V82H12Z"/><path d="M54 18H88V82H54Z" opacity=".7"/><path d="M50 10V90" class="hole" stroke-width="4" stroke-dasharray="6 5" fill="none"/>'),
  turn: I('<path d="M50 16A34 34 0 1 1 20 34" fill="none" stroke-width="10" stroke-linecap="round"/><path d="M8 20L28 18L24 40Z"/>'),
  flip: I('<path d="M8 50L30 24V40H70V24L92 50L70 76V60H30V76Z"/>'),
  skip: I('<path d="M14 20L52 50L14 80Z"/><path d="M50 20L88 50L50 80Z"/>'),
  next: I('<path d="M14 36H54V16L90 50L54 84V64H14Z"/>'),
  back: I('<path d="M86 36H46V16L10 50L46 84V64H86Z"/>'),
  sound: I('<path d="M12 38H30L52 18V82L30 62H12Z"/><path d="M64 36Q76 50 64 64M74 26Q94 50 74 74" fill="none" stroke-width="7" stroke-linecap="round"/>'),
  soundOff: I('<path d="M12 38H30L52 18V82L30 62H12Z"/><path d="M66 38L90 62M90 38L66 62" fill="none" stroke-width="8" stroke-linecap="round"/>'),
  voice: I('<path d="M16 18H84V66H54L34 86V66H16Z"/><path d="M30 34H70M30 48H58" class="hole" stroke-width="5" fill="none" stroke-linecap="round"/>'),
  voiceOff: I('<path d="M16 18H84V66H54L34 86V66H16Z"/><path d="M34 30L66 54M66 30L34 54" class="hole" stroke-width="6" fill="none" stroke-linecap="round"/>'),
  more: I('<path d="M50 14A36 36 0 1 0 50 86A36 36 0 1 0 50 14Z" fill="none" stroke-width="9"/><path d="M50 30V70M30 50H70" stroke-width="10" stroke-linecap="round" fill="none"/>'),
  keep: I('<path d="M24 10H76V90L50 70L24 90Z"/><path d="M38 38L48 48L64 30" class="hole" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'),
  shelf: I('<path d="M10 80H90V90H10Z"/><path d="M16 30H34V80H16Z"/><path d="M38 18H56V80H38Z"/><path d="M60 38H78V80H60Z"/>'),
  speaker: I('<path d="M14 38H32L56 18V82L32 62H14Z"/><path d="M68 36Q80 50 68 64" fill="none" stroke-width="7" stroke-linecap="round"/>'),
  banner: I('<path d="M44 8H56V20H44Z"/><path d="M14 18H86" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M22 24H78V70L50 86L22 70Z"/><path d="M50 30V74" class="hole" stroke-width="5" fill="none"/>'),
  tome: I('<path d="M20 10H78Q84 10 84 16V84Q84 90 78 90H20Z"/><path d="M28 10V90" class="hole" stroke-width="5" fill="none"/><path d="M44 32H70M44 46H70" class="hole" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M80 44H92V58H80Z"/>'),
  hand: I('<path d="M26 56V30Q26 24 32 24Q38 24 38 30V50M38 46V18Q38 12 44 12Q50 12 50 18V46M50 46V16Q50 10 56 10Q62 10 62 16V48M62 48V26Q62 20 68 20Q74 20 74 26V62Q74 86 52 90Q34 90 26 72L16 52Q12 44 20 42Q26 42 30 52" /><path d="M26 56V70" class="hole" fill="none" stroke-width="0"/>'),
  close: I('<path d="M22 22L78 78M78 22L22 78" fill="none" stroke-width="13" stroke-linecap="round"/>'),
  brush: I('<path d="M80 10L88 18L44 62L36 54Z"/><path d="M36 56C24 56 16 66 14 86C34 86 46 78 44 64Z"/>'),
  castle: I('<path d="M14 84V36H26V28H38V36H46V24H54V36H62V28H74V36H86V84H60V62A10 10 0 0 0 40 62V84Z"/>'),
  leaf: I('<path d="M24 12H76V88H24Z"/><path d="M34 30H66M34 44H66M34 58H54" class="hole" stroke-width="4" fill="none"/>'),
  fill: I('<path d="M20 44L50 14L82 46L52 76Z"/><path d="M84 54C90 66 90 72 84 76C78 72 78 66 84 54Z"/><path d="M14 84H62" stroke-width="7" stroke-linecap="round" fill="none"/>'),
  size1: I('<circle cx="50" cy="50" r="12"/>'), size2: I('<circle cx="50" cy="50" r="22"/>'), size3: I('<circle cx="50" cy="50" r="34"/>'),
  sticker: I('<path d="M50 10L61 38L90 40L68 60L76 88L50 72L24 88L32 60L10 40L39 38Z"/>'),
  key: I('<circle cx="34" cy="34" r="20" fill="none" stroke-width="10"/><path d="M48 48L84 84M70 70L82 58M80 80L92 68" fill="none" stroke-width="10" stroke-linecap="round"/>'),
  wand: I('<path d="M16 84L58 42" stroke-width="12" stroke-linecap="round" fill="none"/><path d="M66 12L72 28L88 30L74 40L78 56L66 46L52 54L58 40L46 28L60 28Z"/>'),
  pattern: I('<path d="M14 14H46V46H14Z"/><path d="M54 54H86V86H54Z"/><circle cx="70" cy="30" r="16"/><circle cx="30" cy="70" r="16"/>'),
  eye: I('<path d="M8 50Q50 8 92 50Q50 92 8 50Z"/><circle cx="50" cy="50" r="14" class="hole"/>'),
  grownups: I('<circle cx="36" cy="26" r="13"/><path d="M12 84V56Q12 42 36 42Q60 42 60 56V84Z"/><circle cx="72" cy="46" r="10"/><path d="M58 84V68Q58 56 72 56Q88 56 88 68V84Z"/>'),
  heart: I('<path d="M50 86C20 62 10 42 22 26C34 12 46 20 50 32C54 20 66 12 78 26C90 42 80 62 50 86Z"/>'),
  look: I('<circle cx="42" cy="42" r="26" fill="none" stroke-width="10"/><path d="M62 62L88 88" stroke-width="12" stroke-linecap="round" fill="none"/>'),
  gift: I('<path d="M14 40H86V88H14Z"/><path d="M10 28H90V42H10Z"/><path d="M50 28V88" class="hole" stroke-width="7" fill="none"/><path d="M50 28C30 8 14 20 26 28ZM50 28C70 8 86 20 74 28Z"/>'),
  again: I('<path d="M50 16A34 34 0 1 0 84 50" fill="none" stroke-width="10" stroke-linecap="round"/><path d="M92 28L72 34L80 12Z"/>'),
};
const ICON_FILL = 'url(#t-gold)';
/** A gilded icon: dark offset, light offset, then the leaf. Colours "hole" shapes in ink for details. */
export function iconSvg(name, { size = 40, cls = '' } = {}) {
  const body = ICONS[name] || ICONS.castle;
  const layer = (dx, dy, color, opacity) => `<g transform="translate(${dx} ${dy})" fill="${color}" stroke="${color}" stroke-linejoin="round" opacity="${opacity}">${body.replace(/class="hole"/g, 'class="hole" stroke="none"')}</g>`;
  const main = `<g fill="${ICON_FILL}" stroke="${ICON_FILL}" stroke-linejoin="round">${body.replace(/class="hole"/g, `fill="none" stroke="#5A3A0A"`)}</g>`;
  return `<svg class="ico ${cls}" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">${layer(1.6, 1.6, '#5A3A0A', 0.6)}${layer(-1.2, -1.2, '#FFF3B0', 0.8)}${main}</svg>`;
}
/** A wax blob around the origin: r (1 + .06 sin(5t + phi) + .04 sin(9t)). */
export function waxPath(r, phi = 0, n = 48) {
  let d = ''; for (let i = 0; i < n; i++) { const t = (i / n) * Math.PI * 2; const rr = r * (1 + 0.06 * Math.sin(5 * t + phi) + 0.04 * Math.sin(9 * t)); d += `${i ? 'L' : 'M'}${f1(rr * Math.cos(t))} ${f1(rr * Math.sin(t))}`; }
  return d + 'Z';
}
let sealCount = 0;
/** The round wax seal button. word is part of the button (the tag under the seal). */
export function sealHtml({ icon, word, test, size = 64, w, cls = '', label, pressed }) {
  const phi = (sealCount++ % 7) * 0.9; const slot = w || (size >= 84 ? 96 : 76);
  const d = waxPath(48, phi);
  return `<button class="seal ${cls}" style="--sz:${size}px;--w:${slot}px" data-test="${test}" aria-label="${esc(label || word)}" ${pressed !== undefined ? `aria-pressed="${pressed}"` : ''}>
<svg class="wax" viewBox="-56 -56 112 112" aria-hidden="true"><ellipse cx="2" cy="52" rx="42" ry="7" fill="${INK}" opacity=".32"/><path d="${d}" fill="#A3220F"/><path d="${waxPath(43, phi + 0.5)}" fill="#D9381E"/><path d="${waxPath(43, phi + 0.5)}" fill="url(#t-grain)" opacity=".3" style="mix-blend-mode:multiply"/><path d="M-30 -22Q-12 -40 12 -38" stroke="#F0765A" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/><circle cx="0" cy="0" r="36" fill="none" stroke="#A3220F" stroke-width="2" opacity=".6"/></svg>
<span class="gi">${iconSvg(icon, { size: Math.round(size * 0.55) })}</span><span class="tag"><span>${esc(word)}</span></span></button>`;
}
/** A wide plaque: lapis border, vellum, gold line and studs. primary has the vermilion wax stripe. */
export function plaqueHtml({ word, icon, test, primary = false, caption = '', cls = '', small = false, label }) {
  return `<button class="plaque ${primary ? 'primary' : ''} ${small ? 'small' : ''} ${cls}" data-test="${test}" aria-label="${esc(label || (caption ? `${word}, ${caption}` : word))}"><span class="in">${icon ? `<span class="pi">${iconSvg(icon, { size: small ? 28 : 40 })}</span>` : ''}<span class="pt"><span class="w">${esc(word)}</span>${caption ? `<span class="c">${esc(caption)}</span>` : ''}</span></span></button>`;
}
