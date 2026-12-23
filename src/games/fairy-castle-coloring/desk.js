// The puzzle scene: the leaf, the shelf of pots, the shells, the scroll, the seals. One puzzle at a time (DESIGN.md sections 3 and 4).
import { PUZZLE_BY_ID } from './puzzles.js';
import { LINES } from './lines.js';
import { evaluate, hint, ids as regionIds, given as givenOf } from './rules.js';
import { createBoard, isColourKind, colourOf } from './board.js';
import { deskRects, potCell, shellCell, fitBoard } from './layout.js';
import { potHtml, shellHtml, scrollHtml, POT_NAME, POT_IDX, POT_HEX } from './deskui.js';
import { sealHtml, plaqueHtml } from './art/ui.js';
import { leafFrame } from './art/parts.js';
import { gildHtml } from './art/gild.js';
import { trayHtml, propsSvg, quillJarSvg } from './art/scriptorium.js';
import { figure, gilda } from './art/figures.js';
import { chapterOf, advance } from './story.js';
import { makeControls } from './controls.js';
import { hex, mixRGB, labOf, warmth } from './mix.js';
import { bindPress } from '../../press.js';

const START = { p01: ['p01.ask'], p02: ['p02.ask', 'p02.shell'], p03: ['p03.ask'], p04: ['p04.ask', 'p04.tags'], p05: ['p05.spill', 'p05.ask', 'p05.tags'], p06: ['p06.ask'], p07: ['p07.ask'], p08: ['p08.ask'], p09: ['p09.ask', 'p09.tip'], p10: ['p10.ask', 'p10.use'], p11: ['p11.ask', 'p11.use'], p12: ['p12.ask', 'p12.ask2', 'p12.use'], p13: ['p13.ask', 'p13.use'], p14: ['p14.ask', 'p14.use'], p15: ['p15.ask'], p16: ['p16.ask', 'p16.tip'], p17: ['p17.ask'], p18: ['p18.ask', 'p18.supply'] };
const ASKER = (p) => LINES[`${p.id}.ask`]?.who || 'narrator';
const clone = (v) => (Array.isArray(v) ? v.slice() : v);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const EMPTY = [0, 0, 0, 0, 0];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const reduce = (r) => { const d = r.reduce(gcd, 0) || 1; return r.map((x) => x / d); };

export function show(ctx, { puzzle: id }) {
  const p = PUZZLE_BY_ID[id] || PUZZLE_BY_ID.p01; const { box, save } = ctx; const portrait = ctx.portrait; const R = deskRects(portrait);
  const ch = p.ch; ctx.at('desk', ch, p.id); ctx.backdrop(`desk${ch}`);
  const colour = isColourKind(p); const nShells = colour ? p.shells : 0; const pots = colour ? p.pots : p.palette; const G = givenOf(p);
  const resume = save.progress && save.progress.puzzle === p.id ? save.progress : null;
  let values = { ...G }; let shells = [null, null, null]; let active = 0; let brush = null; let undo = [];
  if (resume) { Object.assign(values, resume.state); shells = resume.shells.map(clone); undo = resume.undo.map((u) => ({ ...u })); brush = clone(resume.brush ?? null); }
  let solved = false; let hintLevel = 0; let tries = {}; let idleAt = performance.now(); let stopRead = () => {}; let lastWig = -Infinity; let destroyed = false;
  const supply = p.supply || null; const supplyLeft = (code) => (supply && supply[code] !== undefined ? supply[code] - Object.entries(values).filter(([k, v]) => v === code && !(k in G)).length - Object.keys(G).filter((k) => G[k] === code).length : Infinity);

  // ---------- DOM
  const fb = fitBoard(portrait, p.board.w, p.board.h);
  const potCells = pots.map((_, i) => potCell(portrait, i, pots.length));
  const scrollRect = { ...R.scroll, bottom: R.H - (R.scroll[1] + R.scroll[3]) };
  let html = '';
  // the pots stand in a wooden tray as big as they are; the rest of the right-hand desk holds the inkwell, a candle and the chapter's trinket
  const rows = portrait ? 1 : Math.ceil(pots.length / 3); const tray = portrait ? [254, 664, pots.length * 88 + 24, 142] : [738, 106, 276, rows * 136 + 26];
  html += trayHtml(...tray); if (nShells) html += trayHtml(...(portrait ? [254, 810, 284, 98] : [738, 524, 276, 104]), 'shelltray');
  const crowded = p.kind === 'symmetry' || p.kind === 'period'; // the fold seals and the variety rings use the right-hand desk
  if (!portrait) { const top = Math.max(tray[1] + tray[3] + 10, crowded ? 548 : 0), bottom = nShells || !crowded ? 516 : 646, k = Math.min(1.1, (bottom - top) / 250); if (k >= 0.5) html += `<div class="propsbox" style="left:${744 + (264 - 264 * k) / 2}px;top:${bottom - 250 * k}px;width:${264 * k}px;height:${250 * k}px">${propsSvg(ch, { w: 264 * k, h: 250 * k })}</div>`; }
  else if (!crowded && tray[0] + tray[2] + 64 <= 768) html += `<div class="propsbox" style="left:${tray[0] + tray[2] + 2}px;top:${tray[1] + 30}px;width:64px;height:104px">${quillJarSvg()}</div>`;
  html += `<div class="leaf" style="left:${R.leaf[0]}px;top:${R.leaf[1]}px;width:${R.leaf[2]}px;height:${R.leaf[3]}px">${leafFrame(R.leaf[2], R.leaf[3])}</div>`;
  html += `<div class="boardhost" style="left:${fb.x}px;top:${fb.y}px;width:${fb.w}px;height:${fb.h}px"></div>`;
  html += `<div class="fx-audrey" style="left:${R.audrey[0]}px;top:${R.audrey[1]}px;width:${R.audrey[2]}px;height:${R.audrey[3]}px"></div>`;
  html += `<div class="fx-gilda" style="left:${R.gilda[0]}px;top:${R.gilda[1]}px;width:${R.gilda[2]}px;height:${R.gilda[3]}px"></div>`;
  html += pots.map((code, i) => potHtml(code, i, potCells[i], { supply: supply && supply[code] !== undefined ? supply[code] : null })).join('');
  html += Array.from({ length: nShells }, (_, i) => shellHtml(i, shellCell(portrait, i), shells[i], i === active)).join('');
  html += `<div class="chip" data-test="chip" style="left:${R.leaf[0] + 2}px;top:${R.leaf[1] + 2}px"></div>`;
  html += scrollHtml({ rect: scrollRect, who: ASKER(p) === 'narrator' ? 'Gilda' : 'Gilda' });
  html += plaqueHtml({ word: 'Next', icon: 'next', test: 'next', primary: true, cls: 'hid' });
  html += plaqueHtml({ word: 'Try another way', icon: 'again', test: 'another', small: true, cls: 'hid' });
  box.innerHTML = html;
  const $ = (sel) => box.querySelector(sel); const $$ = (sel) => [...box.querySelectorAll(sel)];
  const place = (el, r) => { el.style.left = `${r[0]}px`; el.style.top = `${r[1]}px`; el.style.width = `${r[2]}px`; el.style.height = `${r[3]}px`; };
  place($('[data-test=next]'), R.next); $('[data-test=next]').style.minWidth = '0';
  const anotherR = portrait ? R.shells : [R.shells[0], R.shells[1] + 20, R.shells[2], 64]; place($('[data-test=another]'), anotherR); $('[data-test=another]').style.minWidth = '0'; if (!portrait) $('[data-test=another]').style.height = '64px';
  $('.boardhost').parentNode.querySelectorAll('.hid').forEach((e) => { e.style.display = 'none'; });
  const board = createBoard($('.boardhost'), p); board.setAll(values);
  const audrey = $('.fx-audrey'); const gil = $('.fx-gilda');
  const setAudrey = (pose) => { audrey.innerHTML = figure('audrey', pose, { prop: pose === 'showing' ? 'page' : 'brush' }); updateBrushTip(); };
  const setGilda = (pose) => { gil.innerHTML = gilda(pose); };
  // seals: Hint, Undo, Book (and Clean when there are shells)
  const sealX = portrait ? 388 : 692; let sx = sealX;
  let seals = sealHtml({ icon: 'hint', word: 'Hint', test: 'hint' }) + sealHtml({ icon: 'undo', word: 'Undo', test: 'undo' }) + sealHtml({ icon: 'book', word: 'Book', test: 'book' }) + (nShells ? sealHtml({ icon: 'clean', word: 'Clean', test: 'clean' }) : '');
  box.insertAdjacentHTML('beforeend', seals);
  $$('.seal').filter((e) => ['hint', 'undo', 'book', 'clean'].includes(e.dataset.test)).forEach((e) => { e.style.left = `${sx}px`; e.style.top = '12px'; sx += 76; });
  ctx.chrome({ home: true, sound: true, voice: true, at: 'desk' });
  const ctl = makeControls(p, { box, board, ctx, portrait, values: () => values, fb, shellsOf: () => shells, say: (lid) => say([lid]), supplyChanged: (code, left) => refreshSupply(code, left) });
  setAudrey('idle'); setGilda('idle');

  // ---------- helpers
  function refreshSupply(code, left) { const pot = $(`[data-test="pot:${code}"]`); if (!pot || pot.dataset.left === String(left)) return; pot.dataset.left = String(left); import('./deskui.js').then((m) => { pot.innerHTML = m.potSvg(code, { supply: Math.max(0, left) }); }); }
  const say = (list) => { stopRead(); stopRead = ctx.read(list, $('.scroll .line')); };
  ctx.replayLines = START[p.id];
  // the instruction is never lost: a while after an event or a hint line the scroll shows the ask again (silently)
  let askTimer = null;
  const backToAsk = () => { if (destroyed || solved) return; const l = LINES[START[p.id][0]]; const line = $('.scroll .line'); if (line && l) { line.textContent = l.text; ctx.lastLine = START[p.id][0]; } };
  const sayThenAsk = (list, ms = 7000) => { say(list); ctx.clearTimer(askTimer); askTimer = ctx.timer(backToAsk, ms); };
  const once = (key, lineId) => { if (save.seen.events[key]) return; save.seen.events[key] = 1; ctx.flush(); sayThenAsk([lineId]); };
  const persist = () => { const st = {}; for (const [k, v] of Object.entries(values)) if (!(k in G) && v !== undefined && v !== null) st[k] = v; save.progress = solved && save.done.includes(p.id) ? null : { puzzle: p.id, state: st, shells: shells.map(clone), undo: undo.slice(-60), brush: clone(brush) }; ctx.flush(); };
  function brushColour() { return brush === null ? null : colourOf(p, brush); }
  function updateBrushTip() { const c = brushColour(); const tip = audrey.querySelector('svg'); if (tip) tip.style.setProperty('--bt', c || '#D9381E'); $('.chip').style.background = c || '#EDDFB6'; $('.chip').classList.toggle('empty', !c); }
  function refreshShells() { $$('.shell').forEach((el, i) => { const t = shellHtml(i, shellCell(portrait, i), shells[i], i === active); const tmp = document.createElement('div'); tmp.innerHTML = t; el.className = tmp.firstChild.className; el.innerHTML = tmp.firstChild.innerHTML; el.setAttribute('aria-label', tmp.firstChild.getAttribute('aria-label')); }); }
  function touch() { idleAt = performance.now(); hintLevel = 0; clearHintVisuals(); }
  function drops(r) { return r ? r.reduce((a, b) => a + b, 0) : 0; }

  // ---------- actions
  function addDrop(code) {
    touch(); ctx.score.event('pot');
    if (!nShells) { brush = clone(EMPTY.map((_, i) => (i === POT_IDX[code] ? 1 : 0))); setAudrey('working'); updateBrushTip(); settleAudreyLater(); persist(); return; }
    const cur = shells[active] || EMPTY.slice(); const prev = shells[active] ? cur.slice() : null;
    if (drops(cur) >= 8) { const el = $(`[data-test="shell:${active}"]`); el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); return; }
    const next = cur.slice(); next[POT_IDX[code]] += 1; shells[active] = next; undo.push({ t: 'drop', s: active, prev });
    const potEl = $(`[data-test="pot:${code}"]`); potEl.classList.add('dip'); ctx.timer(() => potEl.classList.remove('dip'), 180); ctx.timer(() => { ctx.score.event('drop'); refreshShells(); }, 200); setAudrey('mixing'); settleAudreyLater();
    brush = null; updateBrushTip(); eventsFor(next); persist();
  }
  function eventsFor(r) {
    const [v, o, l, c, k] = r;
    if (c > 0) once('tint', 'e.tint'); if (k > 0) once('shade', 'e.shade');
    if (l && o && !v && !c && !k) once('green', 'e.green'); else if (v && o && !l && !c && !k) once('orange', 'e.orange'); else if (v && l && !o && !c && !k) once('violet', 'e.violet'); else if (v && o && l) once('brown', 'e.brown');
  }
  function loadShell(i) {
    touch(); ctx.score.event('seal'); active = i;
    if (shells[i]) { brush = clone(shells[i]); const e = $(`[data-test="shell:${i}"]`); e.classList.add('on'); if (p.id === 'p02' && !save.seen.events.shell2) { save.seen.events.shell2 = 1; say(['p02.shell2']); } } else brush = null;
    refreshShells(); updateBrushTip(); setAudrey(brush ? 'working' : 'idle'); settleAudreyLater(); persist();
  }
  function settleAudreyLater() { ctx.clearTimer(settleAudreyLater.t); settleAudreyLater.t = ctx.timer(() => setAudrey(solved ? 'showing' : 'idle'), 2600); }
  function paint(id, value, from) {
    if (id in G) { const pin = board.regs[id].el; pin.classList.add('wob'); ctx.timer(() => pin.classList.remove('wob'), 400); return false; }
    if (!Array.isArray(value) && supplyLeft(value) <= 0 && values[id] !== value) { const bowl = $(`[data-test="pot:${value}"]`); bowl.classList.remove('shake'); void bowl.offsetWidth; bowl.classList.add('shake'); return false; }
    if (same(values[id], value)) return false;
    touch(); const prev = values[id] === undefined ? null : clone(values[id]); undo.push({ t: 'paint', id, prev }); values[id] = clone(value); tries[id] = (tries[id] || 0) + 1;
    board.setValue(id, value, from); ctx.score.event('bloom', Object.keys(values).length); board.updateMelts(values);
    setAudrey('working'); settleAudreyLater(); after(); return true;
  }
  function after() {
    const ev = evaluate(p, values); const before = solved;
    ctl.update(ev);
    solved = ev.done;
    if (solved && !before) finish(); else if (!solved && before) unsolve();
    persist();
  }
  function finish() {
    ctx.score.event('complete'); setAudrey('showing'); setGilda('glad');
    const w = {}; for (const [k, v] of Object.entries(values)) if (!(k in G) && v !== undefined && v !== null) w[k] = clone(v);
    if (!save.done.includes(p.id)) save.done.push(p.id); save.works[p.id] = w; save.progress = null; ctx.flush();
    box.classList.add('solved'); box.querySelector('.leaf').classList.add('glow'); gild();
    for (const e of $$('[data-test=next],[data-test=another]')) e.style.display = ''; if (p.solutions < 2) $('[data-test=another]').style.display = 'none';
    $$('.shell,.shelltray').forEach((e) => { e.style.visibility = p.solutions >= 2 ? 'hidden' : ''; }); toolSeals().forEach((e) => { e.style.display = 'none'; });
    say([`${p.id}.done`]);
   
  }
  function gild() { if (box.querySelector('.gild')) return; box.insertAdjacentHTML('beforeend', `<div class="gild" style="left:${R.leaf[0]}px;top:${R.leaf[1]}px;width:${R.leaf[2]}px;height:${R.leaf[3]}px">${gildHtml(chapterOf(ch).person[0].toUpperCase(), R.leaf[2], R.leaf[3], p.kind === 'period' && p.ring)}</div>`); }
  const toolSeals = () => $$('[data-test=fold],[data-test=fold2],[data-test=turn],[data-test=flip]');
  function unsolve() { box.classList.remove('solved'); box.querySelector('.leaf').classList.remove('glow'); box.querySelectorAll('.gild').forEach((e) => e.remove()); const kept = save.done.includes(p.id); $('[data-test=next]').style.display = kept ? '' : 'none'; $('[data-test=another]').style.display = 'none'; $$('.shell,.shelltray').forEach((e) => { e.style.visibility = ''; }); toolSeals().forEach((e) => { e.style.display = ''; }); setAudrey('idle'); }
  function tapRegion(id, from) {
    if (brush !== null) { paint(id, brush, from); return; }
    if (values[id] !== undefined && values[id] !== null && !(id in G)) {
      touch(); brush = clone(values[id]); ctx.score.event('seal');
      if (nShells && !shells[active] && Array.isArray(brush)) { undo.push({ t: 'pick', s: active, prev: null }); shells[active] = clone(brush); refreshShells(); persist(); }
      updateBrushTip(); setAudrey('working'); settleAudreyLater(); persist();
    }
  }
  function doUndo() {
    const u = undo.pop(); if (!u) return; touch(); ctx.score.event('wipe');
    if (u.t === 'paint') { if (u.prev === null) delete values[u.id]; else values[u.id] = u.prev; board.setValue(u.id, u.prev === null ? null : u.prev); board.updateMelts(values); }
    else if (u.t === 'drop' || u.t === 'wipe' || u.t === 'pick') { shells[u.s] = u.prev ? clone(u.prev) : null; refreshShells(); }
    else if (u.t === 'lift') { for (const [k, v] of Object.entries(u.prev)) { values[k] = v; board.setValue(k, v); } board.updateMelts(values); }
    if (!save.seen.events.undone) { save.seen.events.undone = 1; say(['u.undo']); }
    after();
  }
  function clean() { const prev = shells[active] ? clone(shells[active]) : null; if (!prev) return; touch(); ctx.score.event('wipe'); undo.push({ t: 'wipe', s: active, prev }); shells[active] = null; brush = null; refreshShells(); updateBrushTip(); persist(); }

  // ---------- hints
  function clearHintVisuals() { $$('.hintglow').forEach((e) => e.classList.remove('hintglow')); $$('.pulse').forEach((e) => e.classList.remove('pulse')); $$('.ghostchip').forEach((e) => e.remove()); board.overlay.querySelectorAll('.hghost').forEach((e) => e.remove()); $$('.lifting').forEach((e) => e.classList.remove('lifting')); }
  function matchWords(id) {
    const reg = p.regions.find((r) => r.id === id); const v = values[id]; if (!reg || !Array.isArray(v)) return null; const a = labOf(v), b = labOf(reg.target); const dl = b[0] - a[0], dw = warmth(b) - warmth(a);
    return Math.abs(dl) * 0.7 >= Math.abs(dw) * 60 * 0.5 ? (dl > 0 ? 'm.light' : 'm.dark') : (dw > 0 ? 'm.warm' : 'm.cool');
  }
  function pressHint() {
    hintLevel = Math.min(3, hintLevel + 1); const level = hintLevel; ctx.score.event('hint'); clearHintVisuals(); setAudrey(level === 2 ? 'pointing' : 'thinking'); settleAudreyLater();
    const wet = { ...values }; const h = hint(p, wet, level, { shell: shells[active] || EMPTY.slice() });
    if (h.lift || (h.focus && Object.keys(values).some((k) => !(k in G)) && !evaluateSolvable())) { return blockedHint(h, level); }
    if (level === 1) { (h.focus || []).forEach((f) => glow(f)); sayThenAsk(['h.1']); if (p.kind === 'match') { const w = matchWords((h.focus || [])[0]); if (w && values[h.focus[0]]) ctx.timer(() => sayThenAsk([w]), 1800); } return; }
    if (level === 2) { const f = h.focus[0]; glow(f); ghostChip(f, h.value); sayThenAsk([`h.2.${p.kind === 'match' && p.shells === 0 ? 'pot' : p.kind === 'match' ? 'match' : p.kind === 'recede' ? 'recede' : p.kind === 'shade' ? 'shade' : p.kind === 'fraction' ? 'fraction' : p.kind === 'symmetry' ? 'symmetry' : p.kind === 'period' ? 'period' : 'proper'}`]); if (h.step) pulseStep(h.step); return; }
    const entries = Object.entries(h.assign || {}); say(['h.3']);
    for (const [rid, val] of entries) { const v = Array.isArray(val) ? reduce(val) : val; const a = board.anchorClient(rid); const from = a ? board.toBoard(a.x, a.y) : null; paint(rid, v, from); }
    hintLevel = 0;
  }
  const evaluateSolvable = () => { const h = hint(p, values, 3, {}); return !h.lift; };
  function blockedHint(h, level) {
    const list = h.lift || h.focus || []; list.forEach((f) => glow(f));
    if (level === 1) { say(['h.b1']); return; }
    if (level === 2) { list.forEach((f) => board.regs[f]?.layer.classList.add('lifting')); say(['h.b1']); return; }
    const prev = {}; for (const f of list) { prev[f] = clone(values[f]); delete values[f]; board.setValue(f, null); } undo.push({ t: 'lift', ids: list, prev }); board.updateMelts(values); say(['h.b3']); hintLevel = 0; after();
  }
  function glow(id) { board.regs[id]?.el.classList.add('hintglow'); }
  function ghostChip(id, value) { const a = board.info[id].anchor; const c = colourOf(p, value); const ns = 'http://www.w3.org/2000/svg'; const g = document.createElementNS(ns, 'g'); g.setAttribute('class', 'hghost'); g.innerHTML = `<circle cx="${a.x}" cy="${a.y}" r="${Math.min(30, Math.max(14, a.r * 0.45))}" fill="${c}" stroke="#2B1D14" stroke-width="3"/><circle cx="${a.x}" cy="${a.y}" r="${Math.min(30, Math.max(14, a.r * 0.45)) + 5}" fill="none" stroke="#F8E7A0" stroke-width="3" class="ring-glow"/>`; board.overlay.appendChild(g); }
  function pulseStep(step) {
    if (step.do === 'drop' || step.do === 'pot') $(`[data-test="pot:${step.pot}"]`)?.classList.add('pulse'); else if (step.do === 'clean') $('[data-test=clean]')?.classList.add('pulse'); else if (step.do === 'load') $(`[data-test="shell:${active}"]`)?.classList.add('pulse');
  }

  // ---------- pointer: tap and drag for pots, shells and regions
  let drag = null; const ghost = document.createElement('div'); ghost.className = 'ghost'; ghost.hidden = true; document.body.appendChild(ghost);
  const sourceOf = (el) => { const pot = el.closest('.pot'); if (pot) return { kind: 'pot', code: pot.dataset.pot }; const sh = el.closest('.shell'); if (sh) return { kind: 'shell', i: +sh.dataset.test.split(':')[1] }; return null; };
  function onDown(e) {
    if (e.button > 0) return; const src = sourceOf(e.target); if (!src) return; e.preventDefault();
    drag = { src, x0: e.clientX, y0: e.clientY, moved: false, id: e.pointerId };
    try { box.setPointerCapture?.(e.pointerId); } catch { /* ignore */ }
  }
  function onMove(e) {
    if (!drag || e.pointerId !== drag.id) return; const d = Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0);
    if (!drag.moved && d > 10) { drag.moved = true; ghost.hidden = false; const c = drag.src.kind === 'pot' ? POT_HEX[drag.src.code] : (shells[drag.src.i] ? hex(mixRGB(shells[drag.src.i])) : '#C9C2E2'); ghost.style.background = c; }
    if (drag.moved) { ghost.style.left = `${e.clientX - 40}px`; ghost.style.top = `${e.clientY - 40}px`; }
  }
  function targetAt(x, y) {
    for (const [px, py] of [[x, y], [x - 40, y - 40]]) {
      const el = document.elementFromPoint(px, py); if (!el) continue;
      const sh = el.closest?.('.shell'); if (sh) return { kind: 'shell', i: +sh.dataset.test.split(':')[1] };
      const rid = board.regionAt(px, py, 14); if (rid) return { kind: 'region', id: rid, x: px, y: py };
    }
    return null;
  }
  function onUp(e) {
    if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; ghost.hidden = true;
    if (!d.moved) { // a tap
      if (d.src.kind === 'pot') { pressPot(d.src.code); } else loadShell(d.src.i); return;
    }
    const t = targetAt(e.clientX, e.clientY); if (!t) return; // let go anywhere else: nothing is spent
    if (d.src.kind === 'pot') {
      if (t.kind === 'shell' && nShells) { active = t.i; addDrop(d.src.code); }
      else if (t.kind === 'region') { const value = nShells || !colour ? (colour ? EMPTY.map((_, i) => (i === POT_IDX[d.src.code] ? 1 : 0)) : d.src.code) : EMPTY.map((_, i) => (i === POT_IDX[d.src.code] ? 1 : 0)); const a = board.toBoard(t.x, t.y); paint(t.id, value, a); }
    } else if (t.kind === 'region') { if (shells[d.src.i]) { active = d.src.i; refreshShells(); const a = board.toBoard(t.x, t.y); paint(t.id, clone(shells[d.src.i]), a); } }
  }
  function pressPot(code) {
    if (colour) { addDrop(code); return; }
    touch(); ctx.score.event('pot'); brush = code; updateBrushTip(); setAudrey('working'); settleAudreyLater(); persist();
    const potEl = $(`[data-test="pot:${code}"]`); potEl.classList.add('dip'); ctx.timer(() => potEl.classList.remove('dip'), 180);
  }
  const onCancel = () => { drag = null; ghost.hidden = true; };
  box.addEventListener('pointerdown', onDown); box.addEventListener('pointermove', onMove); box.addEventListener('pointerup', onUp); box.addEventListener('pointercancel', onCancel);
  // taps on the board (regions)
  const host = $('.boardhost');
  // a big grid (p11: 64 cells) can be painted by dragging a loaded brush across it: every new cell the finger crosses is painted like a tap
  const sweepable = !colour && p.regions.length >= 24; let sweep = null;
  host.addEventListener('pointerdown', (e) => { if (e.button > 0) return; const id = board.regionAt(e.clientX, e.clientY, 14); if (id) { e.preventDefault(); if (sweepable) { sweep = { id: e.pointerId, last: id }; try { host.setPointerCapture?.(e.pointerId); } catch { /* ignore */ } } tapRegion(id, board.toBoard(e.clientX, e.clientY)); } else ctl.tapEmpty?.(e); });
  host.addEventListener('pointermove', (e) => { if (!sweep || e.pointerId !== sweep.id || solved) return; const id = board.regionAt(e.clientX, e.clientY, 0); if (id && id !== sweep.last) { sweep.last = id; tapRegion(id, board.toBoard(e.clientX, e.clientY)); } });
  const endSweep = (e) => { if (sweep && e.pointerId === sweep.id) sweep = null; }; host.addEventListener('pointerup', endSweep); host.addEventListener('pointercancel', endSweep);
  // keyboard / switch access: Enter on a pot adds a drop, on a shell loads the brush
  $$('.pot').forEach((el) => el.addEventListener('click', (e) => { if (!e.detail) pressPot(el.dataset.pot); }));
  $$('.shell').forEach((el, i) => el.addEventListener('click', (e) => { if (!e.detail) loadShell(i); }));
  ctx.press('hint', pressHint, { repeat: true }); ctx.press('undo', doUndo, { repeat: true }); ctx.press('clean', clean); ctx.press('book', () => { persist(); ctx.go('book', { from: 'desk' }); });
  $$('.potname').forEach((el) => bindPress(el, () => { ctx.score.event('seal'); ctx.go('fact', { pot: el.dataset.test.split(':')[1], back: { scene: 'desk', puzzle: p.id } }); }));
  ctx.press('next', () => { if (save.progress && save.progress.puzzle === p.id) { save.progress = null; ctx.flush(); } const n = advance(save, ch); ctx.go(n.scene === 'desk' ? 'desk' : n.scene, n); });
  ctx.press('another', () => { // empty the regions she may change, ready for another answer; her first answer stays in the book
    ctx.score.event('wipe'); for (const rid of regionIds(p)) if (!(rid in G)) { delete values[rid]; board.setValue(rid, null); } undo = []; board.updateMelts(values); tries = {}; solved = false; unsolve(); ctl.update(evaluate(p, values)); persist(); say([START[p.id][0]]);
  });
  // ---------- idle help: a soft wiggle after about 25 quiet seconds, never more than once a minute
  const idle = setInterval(() => { if (destroyed || document.hidden || drag) return; const now = performance.now(); if (!solved && now - idleAt > 25000 && now - lastWig > 60000) { lastWig = now; gil.firstElementChild?.classList.add('gilda-wig'); $('[data-test=hint]')?.classList.add('pulse'); ctx.timer(() => { gil.firstElementChild?.classList.remove('gilda-wig'); $('[data-test=hint]')?.classList.remove('pulse'); }, 1600); } }, 2000);

  // ---------- first state
  ctl.update(evaluate(p, values));
  if (solved === false && evaluate(p, values).done && resume) { solved = true; finish(); } else if (save.done.includes(p.id) && !resume) { /* revisited: show it settled */ values = { ...G, ...save.works[p.id] }; board.setAll(values); solved = evaluate(p, values).done; if (solved) { ctl.update(evaluate(p, values)); box.classList.add('solved'); gild(); for (const e of $$('[data-test=next],[data-test=another]')) e.style.display = ''; if (p.solutions < 2) $('[data-test=another]').style.display = 'none'; $$('.shell,.shelltray').forEach((e) => { e.style.visibility = p.solutions >= 2 ? 'hidden' : ''; }); } }
  // a retry in progress on a page she has already given: Next stays available, so a reload never traps her in the retry
  if (resume && !solved && save.done.includes(p.id)) $('[data-test=next]').style.display = '';
  refreshShells(); updateBrushTip();
  if (!resume && !solved) { ctx.score.prepare(START[p.id]); stopRead = ctx.read(START[p.id], $('.scroll .line')); } else if (resume) { $('.scroll .line').textContent = LINES[START[p.id][0]].text; ctx.lastLine = START[p.id][0]; }
  box.classList.toggle('shells', nShells > 0);
  ctx.fx(ch);

  // ---------- the test hook
  const centre = (el) => { const q = el.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; };
  const potPoint = (code) => centre($(`[data-test="pot:${code}"]`));
  const shellPoint = (i) => centre($(`[data-test="shell:${i}"]`));
  const regionPoint = (rid) => { const a = board.anchorClient(rid); return a ? { x: a.x, y: a.y } : null; };
  function plan() {
    if (solved) return [];
    const steps = []; const work = { ...values }; const wshell = (shells[active] || EMPTY.slice()).slice(); let wb = brush === null ? null : clone(brush);
    let n = 0;
    // the first thing to do is what the live state needs: continue a recipe already in the shell, or paint with the brush
    for (let guard = 0; guard < 6 && !evaluate(p, work).done; guard++) {
      const h = hint(p, work, 3, {}); if (h.lift) { steps.push({ do: 'tap', from: centre($('[data-test=undo]')), why: 'undo' }); break; }
      for (const [rid, val] of Object.entries(h.assign)) {
        const rp = regionPoint(rid);
        if (colour && nShells) {
          const need = reduce(val); const sameShell = same(wshell, need) ;
          if (!sameShell) { if (wshell.some((x) => x) && !need.every((x, i) => x >= wshell[i])) { steps.push({ do: 'tap', from: centre($('[data-test=clean]')), why: 'clean', wait: 200 }); wshell.fill(0); } for (let k = 0; k < 5; k++) for (let d = wshell[k]; d < need[k]; d++) { steps.push({ do: 'tap', from: potPoint('VOLCK'[k]), why: `pot ${'VOLCK'[k]}`, wait: 260 }); wshell[k]++; } }
          if (!same(wb, need)) { steps.push({ do: 'tap', from: shellPoint(active), why: 'shell', wait: 200 }); wb = need.slice(); }
          steps.push({ do: 'tap', from: rp, why: `region ${rid}`, wait: 520 }); work[rid] = need;
        } else if (colour) {
          const need = reduce(val); const code = 'VOLCK'[need.findIndex((x) => x > 0)];
          if (!same(wb, need)) { const pp = potPoint(code); if (n++ % 2) steps.push({ do: 'drag', from: pp, to: rp, why: `drag ${code}`, wait: 560 }); else { steps.push({ do: 'tap', from: pp, why: `pot ${code}`, wait: 200 }); wb = need; steps.push({ do: 'tap', from: rp, why: `region ${rid}`, wait: 520 }); } if (steps[steps.length - 1].do === 'drag') { work[rid] = need; continue; } }
          else steps.push({ do: 'tap', from: rp, why: `region ${rid}`, wait: 520 });
          work[rid] = need;
        } else {
          if (wb !== val) { steps.push({ do: 'tap', from: potPoint(val), why: `pot ${val}`, wait: 200 }); wb = val; }
          steps.push({ do: 'tap', from: rp, why: `region ${rid}`, wait: 520 }); work[rid] = val;
        }
      }
      if (steps.length) break;
    }
    return steps;
  }
  const api = {
    destroy() { destroyed = true; clearInterval(idle); stopRead(); ghost.remove(); ctl.destroy?.(); box.removeEventListener('pointerdown', onDown); box.removeEventListener('pointermove', onMove); box.removeEventListener('pointerup', onUp); box.removeEventListener('pointercancel', onCancel); },
    state: () => ({ puzzle: p.id, kind: p.kind, solved, painted: Object.fromEntries(Object.entries(values).filter(([k, v]) => !(k in G) && v !== undefined && v !== null)), shells: shells.map(clone), brush: clone(brush), hintLevel }),
    plan,
    next() { if (solved) { const r = $('[data-test=next]').getBoundingClientRect(); return { do: 'tap', from: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, why: 'next' }; } const s = plan(); return s[0] || null; },
    regionRect: (rid) => regionPoint(rid),
  };
  return api;
}
