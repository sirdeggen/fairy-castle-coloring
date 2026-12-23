import { attrs } from './art-kit.js';
import { regionParts } from './geometry.js';
import { INK, PAPER, fillFor, paintColor, BRUSH_WIDTH } from './paints.js';
import { stickerMarkup } from './stickers.js';

const HALO = 16;
const LINE = 6.5; // a pen line, not a brush line: the free pages are manuscript line-art

/**
 * Region fills in z-order. With `lines`, each part also carries its outline
 * (used by the Book previews). The live page leaves the outlines to
 * linesMarkup so brush paint never covers them.
 */
export function regionsMarkup(page, fills = {}, { popId = '', lines = true, suffix = '' } = {}) {
  const shapes = [];
  shapes.push(`<rect class="fc-paper" x="0" y="0" width="1000" height="750" fill="url(#fc-paper${suffix})" pointer-events="none"/>`);
  for (const region of page.regions) {
    const fill = fillFor(fills[region.id], suffix);
    const pop = region.id === popId ? ' is-pop' : '';
    for (const part of regionParts(region)) {
      const attr = attrs(part.attrs);
      if (region.line === false) {
        shapes.push(`<${part.tag} class="fc-shape${pop}" data-region="${region.id}" ${attr} fill="${fill}" stroke="none"/>`);
        continue;
      }
      const halo = region.halo || HALO;
      shapes.push(`<${part.tag} class="fc-shape${pop}" data-region="${region.id}" ${attr} fill="${fill}" stroke="${PAPER}" stroke-width="${halo}" stroke-linejoin="round" stroke-linecap="round"/>`);
      if (lines) {
        const ink = region.ink || LINE;
        shapes.push(`<${part.tag} ${attr} fill="none" stroke="${INK}" stroke-width="${ink}" stroke-linejoin="round" stroke-linecap="round"/>`);
      }
    }
  }
  shapes.push(`<rect class="fc-tooth" x="0" y="0" width="1000" height="750" fill="url(#fc-tooth${suffix})" opacity=".22" style="mix-blend-mode:multiply" pointer-events="none"/>`);
  return shapes.join('');
}

/**
 * The outlines alone, as one ink rect seen through a mask. Each region first
 * blacks out the lines it covers (fill plus halo), then adds its own line, so
 * hidden outlines stay hidden exactly as in the fills layer.
 */
export function linesMarkup(page, maskId = 'fc-linemask') {
  const inside = [];
  for (const region of page.regions) {
    for (const part of regionParts(region)) {
      const attr = attrs(part.attrs);
      if (region.line === false) {
        inside.push(`<${part.tag} ${attr} fill="#000"/>`);
        continue;
      }
      const halo = region.halo || HALO;
      const ink = region.ink || LINE;
      inside.push(`<${part.tag} ${attr} fill="#000" stroke="#000" stroke-width="${halo}" stroke-linejoin="round"/>`);
      inside.push(`<${part.tag} ${attr} fill="none" stroke="#fff" stroke-width="${ink}" stroke-linejoin="round" stroke-linecap="round"/>`);
    }
  }
  return `
    <defs>
      <mask id="${maskId}" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="750">
        <rect x="0" y="0" width="1000" height="750" fill="#000"/>
        ${inside.join('')}
      </mask>
    </defs>
    <rect x="0" y="0" width="1000" height="750" fill="${INK}" opacity=".4" mask="url(#${maskId})" transform="translate(2.2 2.2)"/>
    <rect x="0" y="0" width="1000" height="750" fill="${INK}" mask="url(#${maskId})"/>
    ${pageBorder()}
  `;
}

/** A soft glow over just the visible parts of some regions (the hint wand). */
export function glowMarkup(page, ids, maskId = 'fc-glowmask', color = '#fff3a6') {
  const wanted = new Set(ids);
  const inside = [];
  for (const region of page.regions) {
    const on = wanted.has(region.id);
    for (const part of regionParts(region)) {
      const attr = attrs(part.attrs);
      if (on) inside.push(`<${part.tag} ${attr} fill="#fff" stroke="#000" stroke-width="${region.line === false ? 0 : 12}"/>`);
      else inside.push(`<${part.tag} ${attr} fill="#000" stroke="#000" stroke-width="${region.line === false ? 0 : region.halo || HALO}"/>`);
    }
  }
  return `
    <defs>
      <mask id="${maskId}" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="750">
        <rect x="0" y="0" width="1000" height="750" fill="#000"/>
        ${inside.join('')}
      </mask>
    </defs>
    <rect x="0" y="0" width="1000" height="750" fill="${color}" mask="url(#${maskId})"/>
  `;
}

/** The ruled margin of a manuscript leaf: a double rule in the ink, a gold fillet, and a small flower and vine in each corner. Never takes a tap. */
export function pageBorder() {
  const corner = (x, y, sx, sy) => `<g transform="translate(${x} ${y}) scale(${sx} ${sy})"><path d="M0 0Q34 4 52 30Q30 22 0 34" fill="none" stroke="#2E8B5B" stroke-width="3.6" stroke-linecap="round"/><path d="M8 8Q18 26 42 34" fill="none" stroke="#2E8B5B" stroke-width="2.4" stroke-linecap="round"/><circle cx="52" cy="32" r="6" fill="#D9381E" stroke="${INK}" stroke-width="1.6"/><circle cx="12" cy="12" r="8" fill="#D6A435" stroke="${INK}" stroke-width="1.8"/><circle cx="12" cy="12" r="3" fill="#F8E7A0"/></g>`;
  return `<g class="pageborder" pointer-events="none"><rect x="10" y="10" width="980" height="730" fill="none" stroke="${INK}" stroke-width="2.4" stroke-opacity=".75"/><rect x="18" y="18" width="964" height="714" fill="none" stroke="${INK}" stroke-width="1.2" stroke-opacity=".6"/><rect x="14" y="14" width="972" height="722" fill="none" stroke="#D6A435" stroke-width="2.4" stroke-opacity=".8"/>${corner(22, 22, 1, 1)}${corner(978, 22, -1, 1)}${corner(22, 728, 1, -1)}${corner(978, 728, -1, -1)}</g>`;
}

/** What was kept besides the fills, for the Shelf's small pictures: the brush strokes as pen paths in their paint, then the stickers. */
export function keptMarkup(cur) {
  const strokes = (cur.strokes || []).map((st) => { const p = st.pts || []; if (p.length < 2) return ''; let d = `M${p[0]} ${p[1]}`; for (let i = 2; i + 1 < p.length; i += 2) d += `L${p[i]} ${p[i + 1]}`; if (p.length === 2) d += 'l.5 .5'; return `<path d="${d}" fill="none" stroke="${paintColor(st.paint)}" stroke-width="${BRUSH_WIDTH[st.size] || 34}" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/>`; }).join('');
  const stickers = (cur.stickers || []).map((k) => `<g transform="translate(${k.x} ${k.y}) rotate(${k.rot || 0}) scale(1.1)">${stickerMarkup(k.kind)}</g>`).join('');
  return strokes + stickers;
}
