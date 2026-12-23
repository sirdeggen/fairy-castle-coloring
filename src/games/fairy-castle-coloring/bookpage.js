// The pages of the Book of Larkspur Hill, composed from what she made (DESIGN.md section 5.1). A page is 600 x 800 units of HTML and SVG;
// the Book, the resting scene and the gift scene scale it with CSS. Her own recipes and paints are drawn by the same board renderer as the desk.
import { PUZZLE_BY_ID } from './puzzles.js';
import { createBoard } from './board.js';
import { leafFrame } from './art/parts.js';
import { LINES } from './lines.js';
import { chapterOf, CHAPTERS } from './story.js';
import { gilda } from './art/figures.js';
import { INK } from './art/svg.js';

const PLAN = { 1: ['p03', 'p02', 'p01'], 2: ['p05', 'p04', 'p06'], 3: ['p08', 'p07', 'p09'], 4: ['p12', 'p10', 'p11'], 5: ['p15', 'p13', 'p14'], 6: ['p18', 'p16', 'p17'] };
export const PERSON_NAME = { hugh: 'Hugh', bella: 'Bella', daddy: 'Daddy', mia: 'Mia', olivia: 'Olivia', luke: 'Luke' };
export function boardSvg(p, values, { gildG = false } = {}) {
  const host = document.createElement('div'); const b = createBoard(host, p, { readonly: true }); b.setAll(values);
  if (gildG) for (const [id, rg] of Object.entries(b.regs)) if (values[id] === 'G') rg.fill.setAttribute('fill', 'url(#t-gold)');
  const svg = host.querySelector('svg'); svg.setAttribute('class', 'board pageboard'); svg.removeAttribute('style'); svg.querySelectorAll('.over').forEach((e) => e.remove());
  return svg.outerHTML;
}
const box = (x, y, w, h, inner, cls = '') => `<div class="bp-el ${cls}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px">${inner}</div>`;
/** The page for chapter n (1 to 6), from the save. Boards of puzzles not yet done are left out. */
export function pageHtml(save, n) {
  const C = chapterOf(n); const who = PERSON_NAME[C.person]; const [hero, left, right] = PLAN[n];
  const draw = (id) => { const p = PUZZLE_BY_ID[id]; const v = save.works[id]; if (!p || !v) return ''; const g = id === 'p09' && ['banner', 'mended'].includes(save.choices.gold); return boardSvg(p, { ...(p.given || {}), ...v }, { gildG: g }); };
  let s = box(0, 0, 600, 800, leafFrame(600, 800), 'bp-frame');
  s += box(50, 50, 126, 126, `<div class="bp-initial"><span>${who[0]}</span></div>`);
  s += box(196, 70, 360, 60, `<div class="bp-for" data-test="page-for">${LINES[`bk.for.${C.person}`].text}</div>`);
  s += box(198, 128, 340, 56, `<div class="bp-place">${LINES[`bk.c${n}`].text}</div>`);
  s += box(70, 210, 460, 345, draw(hero), 'bp-hero') + box(70, 580, 220, 165, draw(left), 'bp-side') + box(310, 580, 220, 165, draw(right), 'bp-side');
  s += box(260, 742, 90, 64, gilda('idle').replace('class="fig', 'class="fig bp-gil').replace('<svg', '<svg width="100%" height="100%"'), 'bp-snail');
  if (n === 2) { const c = save.choices.spill; if (c === 'left') s += box(34, 220, 40, 330, `<svg viewBox="0 0 40 330" width="100%" height="100%">${Array.from({ length: 7 }, (_, i) => `<g transform="translate(${i % 2 ? 22 : 12} ${20 + i * 46}) rotate(${i % 2 ? 12 : -12})" fill="#E3AC1E" stroke="${INK}" stroke-width="1.6"><ellipse rx="7" ry="9"/><circle cx="-7" cy="-12" r="2.8"/><circle cx="0" cy="-14" r="2.8"/><circle cx="7" cy="-12" r="2.8"/></g>`).join('')}</svg>`, 'bp-paws'); else if (c) s += box(430, 150, 130, 60, `<svg viewBox="0 0 130 60" width="100%" height="100%"><ellipse cx="40" cy="40" rx="30" ry="14" fill="#E3AC1E" stroke="${INK}" stroke-width="2"/><circle cx="96" cy="26" r="12" fill="#F2EEE8" stroke="${INK}" stroke-width="2"/><path d="M92 14l-4 -12M100 14l4 -12" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><circle cx="60" cy="14" r="9" fill="#F2D0B1" stroke="${INK}" stroke-width="2"/></svg>`, 'bp-help'); }
  if (n === 5) { const c = save.choices.smudge; if (c === 'left') s += box(470, 190, 70, 60, `<svg viewBox="0 0 70 60" width="100%" height="100%"><ellipse cx="35" cy="30" rx="26" ry="20" fill="#6B4630" opacity=".45"/><ellipse cx="35" cy="30" rx="16" ry="12" fill="#4A3524" opacity=".35"/></svg>`, 'bp-smudge'); else if (c === 'mended') s += box(470, 190, 70, 60, `<svg viewBox="-35 -30 70 60" width="100%" height="100%"><g fill="url(#t-gold)" stroke="${INK}" stroke-width="1.6">${Array.from({ length: 6 }, (_, i) => `<ellipse rx="7" ry="13" cy="-12" transform="rotate(${i * 60})"/>`).join('')}<circle r="6" fill="#D9381E"/></g></svg>`, 'bp-flower'); }
  return `<div class="bpage" data-page="${n}">${s}</div>`;
}
/** The cover: lapis leather with clasps; the title is leaf gold only if the gold went to the cover. */
export function coverHtml(save) {
  // she gilded the cover, or she gilded the banner later with a second leaf and so never gave the cover up
  const leafCover = ['cover', 'mended'].includes(save.choices.gold);
  const title = LINES['bk.cover'].text;
  return `<div class="bpage cover${leafCover ? ' gilded' : ''}" data-page="cover"><div class="bp-el" style="left:0;top:0;width:600px;height:800px"><svg viewBox="0 0 600 800" width="100%" height="100%" aria-hidden="true"><rect width="600" height="800" rx="10" fill="url(#t-lapis)" stroke="${INK}" stroke-width="5"/><rect x="26" y="26" width="548" height="748" rx="6" fill="none" stroke="${leafCover ? 'url(#t-gold)' : '#E3AC1E'}" stroke-width="${leafCover ? 12 : 6}"/><rect x="48" y="48" width="504" height="704" fill="none" stroke="${INK}" stroke-width="2" opacity=".7"/>${[[48, 48], [552, 48], [48, 752], [552, 752]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="30" fill="url(#t-gold)" stroke="${INK}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="10" fill="#D9381E" stroke="${INK}" stroke-width="2"/>`).join('')}<path d="M300 650L318 678L300 706L282 678Z" fill="${leafCover ? 'url(#t-gold)' : 'none'}" stroke="${leafCover ? INK : '#E3AC1E'}" stroke-width="3"/><circle cx="300" cy="440" r="140" fill="none" stroke="${leafCover ? 'url(#t-gold)' : '#E3AC1E'}" stroke-width="${leafCover ? 8 : 4}"/><path d="M200 700H400" stroke="${leafCover ? 'url(#t-gold)' : '#E3AC1E'}" stroke-width="6"/><g transform="translate(300 440)" stroke="${INK}" stroke-width="3" fill="${leafCover ? 'url(#t-gold)' : '#E3AC1E'}"><path d="M-50 60V-10L-30 -40V-10H-14V-60L0 -80L14 -60V-10H30V-40L50 -10V60Z"/></g>
<rect x="580" y="340" width="26" height="120" rx="6" fill="url(#t-gold)" stroke="${INK}" stroke-width="3"/></svg></div>
<div class="bp-el bp-title ${leafCover ? 'leaf' : 'plain'}" style="left:60px;top:92px;width:480px;height:150px"><span>${title}</span></div></div>`;
}
export function colophonHtml() {
  return `<div class="bpage colophon" data-page="colophon">${box(0, 0, 600, 800, leafFrame(600, 800), 'bp-frame')}${box(80, 250, 440, 160, `<div class="bp-colo">${LINES['bk.colophon'].text}</div>`)}${box(180, 450, 240, 160, `<svg viewBox="0 0 240 160" width="100%" height="100%"><circle cx="120" cy="60" r="44" fill="url(#t-gold)" stroke="${INK}" stroke-width="3"/><circle cx="120" cy="60" r="32" fill="none" stroke="#5A3A0A" stroke-width="2"/><path d="M100 70L120 30L140 70Z" fill="#D9381E" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/><rect x="104" y="70" width="32" height="14" fill="#1F3FA8" stroke="${INK}" stroke-width="2"/></svg>`)}${box(220, 640, 160, 100, gilda('glad'))}</div>`;
}
export const PAGE_PLAN = PLAN;
