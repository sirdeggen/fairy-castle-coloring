// Free play: the colouring shelf, kept and re-skinned. Open from the first minute, nothing locked, every picture saved.
import { pages } from '../pages.js';
import { BOOKS, bookOf } from '../books.js';
import { regionsMarkup, linesMarkup, glowMarkup, keptMarkup } from '../markup.js';
import { regionAt, regionAnchors } from '../geometry.js';
import { blankPage, paintRegion, addStrokes, addSticker, pushHistory, undoHistory, simplifyPts, unpaintedRegions, dotsFor, clonePage } from '../logic.js';
import { traceStroke } from '../ink.js';
import { paintDefs, POT_PAINTS, PATTERN_PAINTS, STICKERS, BRUSH_WIDTH, mixId, paintColor, swatchCss, PAPER } from '../paints.js';
import { stickerMarkup, stickerIcon } from '../stickers.js';
import { trayHtml } from '../art/scriptorium.js';
import { potSvg, shellSvg, POT_NAME } from '../deskui.js';
import { potCell, shellCell, fitBoard, deskRects } from '../layout.js';
import { sealHtml, iconSvg } from '../art/ui.js';
import { leafFrame } from '../art/parts.js';
import { mulberry } from '../art/svg.js';

const CODE = { vermilion: 'V', ochre: 'O', lapis: 'L', chalk: 'C', soot: 'K', malachite: 'M', gold: 'G' };
const IDX = { V: 0, O: 1, L: 2, C: 3, K: 4 };
const ARIA = { dots: 'Colour key', wand: 'Show a part' };
const TOOLS = [['fill', 'Fill', 'fill'], ['s', 'Small', 'size1'], ['m', 'Medium', 'size2'], ['l', 'Large', 'size3'], ['sticker', 'Stickers', 'sticker'], ['dots', 'Key', 'key'], ['wand', 'Part', 'wand']];
const byId = Object.fromEntries(pages.map((p) => [p.id, p]));

export function show(ctx, { back = null } = {}) {
  const { box, save, portrait } = ctx; const W = ctx.BW, H = ctx.BH; const R = deskRects(portrait); const store = save.free;
  ctx.backdrop('desk1');
  let page = byId[store.pageId] || pages[0]; let cur = store.pages[page.id] ? clonePage(store.pages[page.id]) : blankPage(); let history = [];
  let tool = 'fill'; let paint = 'vermilion'; let sticker = 'star'; let mixing = -1; const shells = [null, null, null]; let dotsOn = !!store.dots; let wandId = null; let stickerCount = cur.stickers.length;
  const fb = fitBoard(portrait, 1000, 750, 24);
  // layout of the free desk
  const toolPos = (i) => (portrait ? [24 + i * 98, 684] : [24, 124 + i * 80]);
  const potPos = (i) => (portrait ? { pot: [24 + i * 100 + 6, 770], tag: [24 + i * 100 - 2, 842], x: 24 + i * 100 } : potCell(false, i));
  const shellPos = (i) => (portrait ? [24 + i * 92, 918] : shellCell(false, i));
  let h = portrait ? trayHtml(12, 758, 744, 246) : trayHtml(738, 106, 276, 420) + trayHtml(738, 524, 276, 104);
  h += `<div class="leaf" style="left:${R.leaf[0]}px;top:${R.leaf[1]}px;width:${R.leaf[2]}px;height:${R.leaf[3]}px">${leafFrame(R.leaf[2], R.leaf[3])}</div>`;
  h += `<div class="fp-board" style="left:${fb.x}px;top:${fb.y}px;width:${fb.w}px;height:${fb.h}px"><svg class="fp-fills" viewBox="0 0 1000 750"></svg><canvas class="fp-ink"></canvas><svg class="fp-lines" viewBox="0 0 1000 750"></svg><svg class="fp-top" viewBox="0 0 1000 750"></svg></div>`;
  h += TOOLS.map(([id, word, icon], i) => { const [x, y] = toolPos(i); return `<button class="tool" data-test="tool:${id}" style="left:${x}px;top:${y}px" aria-label="${ARIA[id] || word}" aria-pressed="false">${iconSvg(icon, { size: 36 })}<span>${word}</span></button>`; }).join('');
  h += POT_PAINTS.map((pp, i) => { const c = CODE[pp.id]; const pos = potPos(i); const cell = { pot: pos.pot, tag: pos.tag }; return `<button class="pot" data-test="pot:${c}" data-paint="${pp.id}" style="left:${cell.pot[0]}px;top:${cell.pot[1]}px" aria-label="${pp.name} pot">${potSvg(c)}</button><button class="potname" data-test="info:${c}" style="left:${cell.tag[0]}px;top:${cell.tag[1]}px" aria-label="About ${pp.name.toLowerCase()}"><span>${pp.name}</span><i aria-hidden="true">i</i></button>`; }).join('');
  h += [0, 1, 2].map((i) => `<button class="shell" data-test="shell:${i}" style="left:${shellPos(i)[0]}px;top:${shellPos(i)[1]}px" aria-label="Shell ${i + 1}">${shellSvg(null, false)}</button>`).join('');
  h += `<div class="toast" data-test="scroll"><p class="line" aria-live="polite"></p></div>`;
  box.innerHTML = h;
  ctx.chrome({ home: true, sound: true, voice: true, at: 'desk' });
  // a way out that is not Home: Back returns to where free play was opened (the title, a resting scene, the epilogue)
  box.insertAdjacentHTML('beforeend', sealHtml({ icon: 'back', word: 'Back', test: 'back' }).replace('style="', 'style="left:124px;top:12px;'));
  for (const [name, x] of [['sound', 200], ['voice', 276]]) { const e = box.querySelector(`[data-test="${name}"]`); if (e) e.style.left = `${x}px`; }
  ctx.press('back', () => { persist(); if (back && back.scene) ctx.go(back.scene, back); else ctx.go('title'); });
  const seal = (icon, word, test, x, y) => box.insertAdjacentHTML('beforeend', sealHtml({ icon, word, test }).replace('style="', `style="left:${x}px;top:${y}px;`));
  const sx = portrait ? 388 : 692; seal('undo', 'Undo', 'undo', sx, 12); seal('keep', 'Keep it', 'keep', sx + 76, 12); seal('shelf', 'Shelf', 'shelf', sx + 152, 12); seal('pattern', 'Patterns', 'patterns', sx + 228, 12);
  seal('clean', 'Clean', 'clean', portrait ? 300 : 760, portrait ? 912 : 646); seal('book', 'Book', 'book', portrait ? 392 : 850, portrait ? 912 : 646);
  const $ = (s) => box.querySelector(s); const $$ = (s) => [...box.querySelectorAll(s)];
  const fills = $('.fp-fills'); const lines = $('.fp-lines'); const top = $('.fp-top'); const canvas = $('.fp-ink'); const cx = canvas.getContext('2d'); const boardEl = $('.fp-board'); const defsHtml = `<defs>${paintDefs(false)}</defs>`;
  const dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(fb.w * dpr); canvas.height = Math.round(fb.h * dpr);
  const base = document.createElement('canvas'); base.width = canvas.width; base.height = canvas.height; const bx = base.getContext('2d');
  const sx2 = canvas.width / 1000; const toast = $('.toast .line');
  function note(id) { const { line } = ctx.score.say(id, { force: true }); if (!line) return; toast.textContent = line.text; $('.toast').classList.add('on'); ctx.timer(() => $('.toast').classList.remove('on'), 3800); }
  function drawStrokes(c, upto) { c.setTransform(sx2, 0, 0, sx2, 0, 0); for (const s of cur.strokes) traceStroke(c, s); c.setTransform(1, 0, 0, 1, 0, 0); }
  function render() {
    fills.innerHTML = defsHtml + regionsMarkup(page, cur.fills, { lines: false });
    lines.innerHTML = linesMarkup(page, 'fc-linemask') + (page.faces || '');
    cx.clearRect(0, 0, canvas.width, canvas.height); drawStrokes(cx); bx.clearRect(0, 0, base.width, base.height); bx.drawImage(canvas, 0, 0);
    top.innerHTML = cur.stickers.map((s) => `<g transform="translate(${s.x} ${s.y}) rotate(${s.rot}) scale(1.1)">${stickerMarkup(s.kind)}</g>`).join('') + (wandId ? glowMarkup(page, [wandId], 'fc-glowmask') : '') + (dotsOn ? dotMarks() : '');
  }
  function dotMarks() { const A = regionAnchors(page); return dotsFor(page).filter((d) => !cur.fills[d.regionId] && A[d.regionId]).map((d) => { const a = A[d.regionId]; return `<g class="kdot"><circle cx="${a.x}" cy="${a.y}" r="${a.r + 5}" fill="#F4E8CC" stroke="#2B1D14" stroke-width="3"/><circle cx="${a.x}" cy="${a.y}" r="${a.r}" fill="${paintColor(d.paint)}"/></g>`; }).join(''); }
  function persist() { store.pageId = page.id; store.pages[page.id] = clonePage(cur); store.dots = dotsOn; store.book = bookOf(page.id).id; ctx.flush(); }
  function commit(next) { history = pushHistory(history, cur); cur = next; persist(); render(); }
  function setTool(t) { tool = t; $$('.tool').forEach((e) => { const on = e.dataset.test === `tool:${t}`; e.classList.toggle('on', on); e.setAttribute('aria-pressed', String(on)); }); if (t !== 'wand') wandId = null; if (t === 'dots') { dotsOn = true; } else if (tool !== 'dots') dotsOn = false; render(); }
  function selectPaint(p2) { paint = p2; $$('.pot').forEach((e) => e.classList.toggle('sel', e.dataset.paint === p2)); $$('.shell').forEach((e, i) => e.classList.toggle('sel', mixId(shells[i] || [0, 0, 0, 0, 0]) === p2 && !!shells[i])); }
  function boardPt(e) { const r = boardEl.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 1000, ((e.clientY - r.top) / r.height) * 750]; }
  // pointer on the picture: tap fills, drag draws, tap places a sticker
  let stroke = null;
  boardEl.addEventListener('pointerdown', (e) => {
    e.preventDefault(); const [x, y] = boardPt(e); boardEl.setPointerCapture?.(e.pointerId);
    if (tool === 'fill' || tool === 'dots' || tool === 'wand') { const id = regionAt(page, x, y, 14); if (id) { const res = paintRegion(cur, id, paint); if (res.changed) { ctx.score.event('bloom', stickerCount); wandId = null; commit(res.page); } } return; }
    if (tool === 'sticker') { const R2 = mulberry(stickerCount + 5); stickerCount++; ctx.score.event('seal'); commit(addSticker(cur, { kind: sticker, x: Math.round(x), y: Math.round(y), rot: Math.round((R2() - 0.5) * 30) })); return; }
    stroke = { paint, size: tool, pts: [x, y] };
  });
  boardEl.addEventListener('pointermove', (e) => {
    if (!stroke) return; const [x, y] = boardPt(e); const n = stroke.pts.length; if (Math.hypot(x - stroke.pts[n - 2], y - stroke.pts[n - 1]) < 4) return; stroke.pts.push(x, y);
    cx.clearRect(0, 0, canvas.width, canvas.height); cx.drawImage(base, 0, 0); cx.setTransform(sx2, 0, 0, sx2, 0, 0); traceStroke(cx, stroke); cx.setTransform(1, 0, 0, 1, 0, 0);
  });
  const end = () => { if (!stroke) return; const s = stroke; stroke = null; if (s.pts.length < 4) s.pts.push(s.pts[0] + 0.5, s.pts[1] + 0.5); s.pts = simplifyPts(s.pts); commit(addStrokes(cur, [{ paint: s.paint, size: s.size, pts: s.pts.map((v) => Math.round(v)) }])); };
  boardEl.addEventListener('pointerup', end); boardEl.addEventListener('pointercancel', end);
  // tools, pots, shells
  $$('.tool').forEach((e) => ctx.press(e.dataset.test, () => { const t = e.dataset.test.slice(5); if (t === 'sticker') { openStickers(); setTool('sticker'); } else if (t === 'wand') { const left = unpaintedRegions(page, cur.fills); wandId = left[0] || null; setTool('wand'); wandId = left[0] || null; render(); } else setTool(t); }));
  $$('.pot').forEach((e) => { const c = e.dataset.test.slice(4); ctx.press(e.dataset.test, () => { if (mixing >= 0 && IDX[c] !== undefined) { const r = (shells[mixing] || [0, 0, 0, 0, 0]).slice(); if (r.reduce((a, b) => a + b, 0) < 8) { r[IDX[c]]++; shells[mixing] = r; refreshShells(); } return; } selectPaint(e.dataset.paint); if (tool === 'sticker' || tool === 'wand') setTool('fill'); }, { repeat: true }); });
  $$('.potname').forEach((e) => ctx.press(e.dataset.test, () => ctx.go('fact', { pot: e.dataset.test.slice(5), back: { scene: 'free', back } })));
  function refreshShells() { $$('.shell').forEach((e, i) => { e.innerHTML = shellSvg(shells[i], mixing === i); e.classList.toggle('on', mixing === i); }); }
  $$('.shell').forEach((e, i) => ctx.press(e.dataset.test, () => { if (mixing === i) { mixing = -1; if (shells[i]) selectPaint(mixId(shells[i])); if (tool === 'sticker' || tool === 'wand') setTool('fill'); } else { mixing = i; if (!ctx.save.seen.events.fpmix) { ctx.save.seen.events.fpmix = 1; ctx.flush(); note('fp.mix'); } } refreshShells(); }));
  ctx.press('clean', () => { if (mixing >= 0) { shells[mixing] = null; refreshShells(); } });
  ctx.press('undo', () => { const u = undoHistory(history); if (!u.changed) return; history = u.history; cur = u.page; persist(); render(); note('u.undo'); }, { repeat: true });
  ctx.press('keep', () => { if (!store.done.includes(page.id)) store.done.push(page.id); persist(); ctx.score.event('gold'); note('fp.keep'); });
  ctx.press('book', () => ctx.go('book', { from: 'free', back }));
  // drawers: stickers, patterns, the shelf of pictures
  let drawer = null; const closeDrawer = () => { drawer?.remove(); drawer = null; };
  const open = (html, x, y, w) => { closeDrawer(); drawer = document.createElement('div'); drawer.className = 'drawer'; drawer.style.cssText = `left:${x}px;top:${y}px;width:${w}px`; drawer.innerHTML = html; box.appendChild(drawer); return drawer; };
  function openStickers() { const d = open(STICKERS.map((s) => `<button class="dbtn" data-s="${s}" aria-label="${s} sticker">${stickerIcon(s)}</button>`).join(''), portrait ? 24 : 24, portrait ? 520 : 150, portrait ? 700 : 520); d.querySelectorAll('.dbtn').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); sticker = b.dataset.s; closeDrawer(); })); }
  ctx.press('patterns', () => { if (drawer) return closeDrawer(); const d = open(PATTERN_PAINTS.map((p2) => `<button class="dbtn pat" data-p="${p2.id}" aria-label="${p2.name}"><i style="background:${swatchCss(p2.id)}"></i><span>${p2.name}</span></button>`).join(''), portrait ? 40 : 290, portrait ? 110 : 140, portrait ? 690 : 450); d.querySelectorAll('.dbtn').forEach((b) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); selectPaint(b.dataset.p); if (tool === 'sticker' || tool === 'wand') setTool('fill'); closeDrawer(); })); });
  ctx.press('shelf', () => { if (drawer) return closeDrawer(); let bk = bookOf(page.id).id; const draw = () => { const b = BOOKS.find((x) => x.id === bk); const d = open(`<div class="svgdefs"><svg width="0" height="0">${`<defs>${paintDefs(false, '-t')}</defs>`}</svg></div><div class="booktabs">${BOOKS.map((x) => `<button class="dbtn bt ${x.id === bk ? 'on' : ''}" data-b="${x.id}" aria-label="${x.id} book">${x.icon}</button>`).join('')}</div>` + b.pageIds.map((id) => `<button class="dbtn thumb ${id === page.id ? 'on' : ''}" data-id="${id}" aria-label="${id}"><svg viewBox="0 0 1000 750">${regionsMarkup(byId[id], store.pages[id]?.fills || {}, { lines: false, suffix: '-t' })}${store.pages[id] ? keptMarkup(store.pages[id]) : ''}${linesMarkup(byId[id], `tm-${id}`)}${byId[id].faces || ''}</svg>${store.done.includes(id) ? '<b class="kept">' + iconSvg('keep', { size: 22 }) + '</b>' : ''}</button>`).join(''), portrait ? 30 : 160, portrait ? 130 : 130, portrait ? 710 : 560); d.classList.add('shelfd');
    d.querySelectorAll('.bt').forEach((x) => x.addEventListener('pointerdown', (e) => { e.preventDefault(); bk = x.dataset.b; draw(); }));
    d.querySelectorAll('.thumb').forEach((x) => x.addEventListener('pointerdown', (e) => { e.preventDefault(); persist(); page = byId[x.dataset.id]; cur = store.pages[page.id] ? clonePage(store.pages[page.id]) : blankPage(); history = []; wandId = null; closeDrawer(); persist(); render(); })); }; draw(); });
  const closeOutside = (e) => { if (drawer && !drawer.contains(e.target) && !e.target.closest('[data-test=patterns],[data-test=shelf],[data-test="tool:sticker"]')) closeDrawer(); };
  box.addEventListener('pointerdown', closeOutside);
  selectPaint('vermilion'); setTool('fill'); render(); note('fp.1'); ctx.score.prepare(['fp.1', 'fp.keep', 'fp.mix']);
  return { destroy() { box.removeEventListener('pointerdown', closeOutside); persist(); }, state: () => ({ tool, paint, page: page.id }), next: () => null, regionRect: null };
}
