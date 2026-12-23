// Pots, shells, the scroll and the chip: the pieces of the desk that are not the leaf.
import { INK, esc, f1 } from './art/svg.js';
import { iconSvg } from './art/ui.js';
import { hex, mixRGB } from './mix.js';

export const POT_HEX = { V: '#D9381E', O: '#E3AC1E', L: '#1F3FA8', C: '#F7F1E3', K: '#231F1C', M: '#2E8B5B', G: '#D9A93A' };
export const POT_NAME = { V: 'Vermilion', O: 'Ochre', L: 'Lapis', C: 'Chalk', K: 'Soot', M: 'Malachite', G: 'Gold' };
export const POT_IDX = { V: 0, O: 1, L: 2, C: 3, K: 4 };
const MOUND_TILE = { M: 'url(#t-mal-s)', G: 'url(#t-gold)' };
let pid = 0;
/** A glazed lapis bowl seen from above with a heaped mound of pigment. */
export function potSvg(code, { supply = null } = {}) {
  const n = ++pid; const c = POT_HEX[code]; const dark = code === 'K' || code === 'L';
  const dabs = supply === null ? '' : Array.from({ length: supply }, (_, i) => `<ellipse cx="${f1(-8 + i * 12)}" cy="${f1(2 + (i % 2) * 6)}" rx="9" ry="6" fill="url(#t-gold)" stroke="${INK}" stroke-width="1.6"/>`).join('');
  return `<svg viewBox="-40 -40 80 80" class="potsvg" aria-hidden="true"><defs><radialGradient id="pg${n}" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff" stop-opacity="${dark ? 0.32 : 0.55}"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></radialGradient></defs>
<ellipse cx="2" cy="33" rx="30" ry="5" fill="${INK}" opacity=".35"/>
<circle r="36" fill="url(#t-lapis)" stroke="${INK}" stroke-width="2.6"/><circle r="33" fill="none" stroke="url(#t-gold)" stroke-width="4"/><circle r="30" fill="#0C1A4A"/>
<circle r="25" cy="1" fill="${MOUND_TILE[code] || c}" stroke="${INK}" stroke-width="2"/><circle r="25" cy="1" fill="${code === 'C' ? '#fff' : c}" opacity="${MOUND_TILE[code] ? 0.0 : 0}"/><circle r="25" cy="1" fill="url(#pg${n})"/>
${[[-8, -6, 1.8], [6, -10, 1.4], [10, 2, 1.7], [-12, 6, 1.4], [0, 10, 1.6], [-2, -14, 1.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${dark ? '#fff' : '#000'}" opacity=".18"/>`).join('')}
${dabs}<path d="M-26 -18Q-14 -30 4 -30" stroke="#fff" stroke-width="3.4" fill="none" opacity=".5" stroke-linecap="round"/></svg>`;
}
export function potHtml(code, i, cell, { test = `pot:${code}`, supply = null, infoTest = `info:${code}` } = {}) {
  return `<button class="pot" data-test="${test}" data-pot="${code}" style="left:${cell.pot[0]}px;top:${cell.pot[1]}px" aria-label="${POT_NAME[code]} pot">${potSvg(code, { supply })}</button>`
    + `<button class="potname" data-test="${infoTest}" style="left:${cell.tag[0]}px;top:${cell.tag[1]}px" aria-label="About ${POT_NAME[code].toLowerCase()}"><span>${POT_NAME[code]}</span><i aria-hidden="true">i</i></button>`;
}
const BEADS = [[0, -2], [-11, -8], [11, -8], [-14, 6], [14, 6], [-3, 12], [5, -15], [-6, -17]];
/** A mother-of-pearl scallop with its pool and one bead for each drop. */
export function shellSvg(recipe, active) {
  const drops = []; if (recipe) ['V', 'O', 'L', 'C', 'K'].forEach((code, k) => { for (let j = 0; j < recipe[k]; j++) drops.push(code); });
  const lobes = Array.from({ length: 7 }, (_, k) => { const a0 = Math.PI + (k * Math.PI) / 7, a1 = Math.PI + ((k + 1) * Math.PI) / 7, am = (a0 + a1) / 2; return { a0, a1, am }; });
  let d = `M0 34`; for (const { a0, a1, am } of lobes) d += `L${f1(30 * Math.cos(a0))} ${f1(-4 + 30 * Math.sin(a0) * -1 * -1)}`;
  const rim = `M-30 6C-38 -14 -30 -36 -8 -38C-4 -40 4 -40 8 -38C30 -36 38 -14 30 6C26 28 10 36 0 36C-10 36 -26 28 -30 6Z`;
  const pool = recipe ? hex(mixRGB(recipe)) : null;
  return `<svg viewBox="-40 -42 80 84" class="shellsvg" aria-hidden="true"><ellipse cx="2" cy="38" rx="30" ry="4.5" fill="${INK}" opacity=".3"/>
<path d="${rim}" fill="url(#g-pearl)" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
${Array.from({ length: 8 }, (_, k) => { const a = Math.PI * (1.1 + k * 0.114); return `<path d="M0 36L${f1(34 * Math.cos(a))} ${f1(36 + 80 * Math.sin(a) * 0.5)}" stroke="#A59AC8" stroke-width="1.4" opacity=".6" fill="none" stroke-linecap="round"/>`; }).join('')}
<ellipse cx="0" cy="4" rx="22" ry="20" fill="#E9E3F6" stroke="${INK}" stroke-width="1.6"/>${pool ? `<ellipse cx="0" cy="5" rx="19" ry="17" fill="${pool}"/><ellipse cx="0" cy="5" rx="19" ry="17" fill="url(#t-grain)" opacity=".25" style="mix-blend-mode:multiply"/><path d="M-12 -4Q-4 -11 6 -9" stroke="#fff" stroke-width="3" fill="none" opacity=".45" stroke-linecap="round"/>` : ''}
${drops.map((code, k) => `<circle cx="${BEADS[k][0] * 0.78}" cy="${BEADS[k][1] * 0.78 + 4}" r="7" fill="${POT_HEX[code]}" stroke="${INK}" stroke-width="1.6"/><circle cx="${BEADS[k][0] * 0.78 - 2}" cy="${BEADS[k][1] * 0.78 + 2}" r="2" fill="#fff" opacity=".6"/>`).join('')}
${active ? `<path d="${rim}" fill="none" stroke="#F8E7A0" stroke-width="3.4" opacity=".95"/><path d="${rim}" fill="none" stroke="${INK}" stroke-width="1" transform="translate(0 0)" opacity=".4"/>` : ''}</svg>`;
}
export const shellHtml = (i, cell, recipe, active) => `<button class="shell${active ? ' on' : ''}" data-test="shell:${i}" style="left:${cell[0]}px;top:${cell[1]}px" aria-label="Shell ${i + 1}${recipe ? ', ' + recipe.reduce((a, b) => a + b, 0) + ' drops' : ', empty'}">${shellSvg(recipe, active)}</button>`;
export const scrollHtml = ({ rect, who = 'Gilda' }) => `<div class="scroll" data-test="scroll" style="left:${rect[0]}px;width:${rect[2]}px;bottom:${rect.bottom}px;min-height:${rect[3]}px"><span class="who">${esc(who)}</span><button class="spk" data-test="speak" aria-label="Hear it again"><span class="spkw">${iconSvg('speaker', { size: 30 })}<i>Hear</i></span></button><p class="line" aria-live="polite"></p></div>`;
export { esc };
