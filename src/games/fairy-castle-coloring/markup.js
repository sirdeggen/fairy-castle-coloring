import { attrs } from './art-kit.js';
import { regionParts } from './geometry.js';
import { INK, PAPER, fillFor } from './paints.js';

const HALO = 20;
const LINE = 10;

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
