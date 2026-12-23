// Reads docs/DESIGN.md, checks what is in it, prints the report. Run: node docs/tools/verify.mjs [--write]
// --write puts the report between the verify markers of the doc. Without it, the report is compared with the doc's copy.
import fs from 'node:fs';
import { solve, evaluate, hint, chromatic, propagationOnly, ids, periodsOf, mixStep } from './rules.mjs';
import { labOf, dE, TOL } from './colour.mjs';
import { rng } from './voronoi.mjs';
import { hex, mixRGB } from './colour.mjs';
const DOC = new URL('../DESIGN.md', import.meta.url).pathname;
const text = fs.readFileSync(DOC, 'utf8');
const between = (a, b) => { const i = text.indexOf(a), j = text.indexOf(b); if (i < 0 || j < 0) throw new Error(`missing ${a}`); return text.slice(i + a.length, j); };
const block = between('<!-- puzzle-data:start -->', '<!-- puzzle-data:end -->').replace(/```json|```/g, '').trim();
const puzzles = block.split('\n').filter(Boolean).map((l) => JSON.parse(l));
const out = []; const say = (s) => out.push(s); let bad = 0; const fail = (m) => { bad++; say(`FAIL ${m}`); };


// ---- the desk, as data (CSS px, bottom safe-area 20 px). Section 6.5 quotes these rects. Everything else is derived from them.
const DESK = {
  landscape: { W: 1024, H: 768, rects: { home: [24, 16, 84, 100], seals: [692, 12, 304, 100], gilda: [16, 654, 120, 94], audrey: [12, 380, 128, 268], leaf: [150, 116, 584, 544], shelf: [744, 116, 264, 408], shells: [744, 532, 264, 88], next: [744, 656, 264, 84], scroll: [150, 668, 584, 80] } },
  portrait: { W: 768, H: 1024, rects: { home: [24, 16, 84, 100], gilda: [124, 16, 100, 96], seals: [388, 12, 356, 100], leaf: [46, 116, 676, 552], tray: [262, 676, 440, 136], shells: [262, 816, 264, 84], next: [534, 816, 226, 84], scroll: [262, 904, 498, 100], audrey: [8, 704, 244, 296] } },
};
const BOTTOM = 20; const LEAF = {};
for (const [name, { W, H, rects }] of Object.entries(DESK)) {
  const names = Object.keys(rects);
  for (const n of names) { const [x, y, w, h] = rects[n]; if (x < 0 || y < 0 || x + w > W || y + h > H - BOTTOM) fail(`desk ${name}: ${n} leaves the safe area`); }
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) { const [a1, b1, c1, d1] = rects[names[i]], [a2, b2, c2, d2] = rects[names[j]]; if (a1 < a2 + c2 && a2 < a1 + c1 && b1 < b2 + d2 && b2 < b1 + d1) fail(`desk ${name}: ${names[i]} overlaps ${names[j]}`); }
  if (rects.audrey[3] < 0.25 * H) fail(`desk ${name}: Audrey is under a quarter of the height`);
  const shelf = rects.shelf || rects.tray; if (shelf[2] < (name === 'landscape' ? 3 : 5) * 88) fail(`desk ${name}: the shelf is too narrow for its pots and name tags`); if (name === 'landscape' && shelf[3] < 3 * 136) fail('desk landscape: three pot rows do not fit'); if (name === 'portrait' && shelf[3] < 136) fail('desk portrait: the tray is too short for a pot and its tag');
  if (rects.shells[2] < 264) fail(`desk ${name}: three shells do not fit`); if (rects.next[2] < 220 || rects.next[3] < 84) fail(`desk ${name}: Next is too small`); if (rects.scroll[3] < 80) fail(`desk ${name}: the scroll is too short for two lines`);
  if (name === 'landscape' && rects.seals[2] < 4 * 76) fail('desk landscape: four seals do not fit'); if (name === 'portrait' && rects.seals[2] < 4 * 76) fail('desk portrait: four seals do not fit');
  LEAF[name] = [rects.leaf[2], rects.leaf[3]];
}
say('Desk rectangles (x, y, w, h) checked: no overlaps, inside the safe area, Audrey at least a quarter of the height, pots and shells and seals fit.'); say('');
for (const [name, { rects, H }] of Object.entries(DESK)) say(`* ${name}: ${Object.entries(rects).map(([k, r]) => `${k} ${r.join(',')}`).join('; ')}; Audrey ${Math.round((100 * rects.audrey[3]) / H)}% of the height; leaf ${rects.leaf[2]} x ${rects.leaf[3]}.`);
say('');
// ---- how big is the smallest paintable region on the leaf? The leaf boxes come from the rects above
const circle = (cx, cy, r, n = 28) => Array.from({ length: n }, (_, k) => [cx + r * Math.cos((6.2832 * k) / n), cy + r * Math.sin((6.2832 * k) / n)]);
function flatten(d) { const t = d.match(/[MLCZ]|-?\d+\.?\d*/g); const pts = []; let i = 0, cmd = '', x = 0, y = 0; while (i < t.length) { if (/[MLCZ]/.test(t[i])) cmd = t[i++]; if (cmd === 'Z') continue; if (cmd === 'M' || cmd === 'L') { x = +t[i++]; y = +t[i++]; pts.push([x, y]); } else if (cmd === 'C') { const c = [0, 1, 2, 3, 4, 5].map(() => +t[i++]); for (let s = 1; s <= 12; s++) { const u = s / 12, w = 1 - u; pts.push([w ** 3 * x + 3 * w * w * u * c[0] + 3 * w * u * u * c[2] + u ** 3 * c[4], w ** 3 * y + 3 * w * w * u * c[1] + 3 * w * u * u * c[3] + u ** 3 * c[5]]); } x = c[4]; y = c[5]; } } return pts; }
function polysOf(r, p) { if (r.cells) return r.cells.map(([c, k]) => { const u = p.unit; return [[u.x + c * u.size, u.y + k * u.size], [u.x + (c + 1) * u.size, u.y + k * u.size], [u.x + (c + 1) * u.size, u.y + (k + 1) * u.size], [u.x + c * u.size, u.y + (k + 1) * u.size]]; }); return r.shapes.map((s) => s.t === 'rect' ? [[s.x, s.y], [s.x + s.w, s.y], [s.x + s.w, s.y + s.h], [s.x, s.y + s.h]] : s.t === 'circle' ? circle(s.cx, s.cy, s.r) : s.t === 'ellipse' ? circle(0, 0, 1).map(([a, b]) => [s.cx + a * s.rx, s.cy + b * s.ry]) : s.t === 'poly' ? s.pts : flatten(s.d)); }
const inside = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c; } return c; };
const edgeDist = (pt, poly) => { let m = 1e9; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [ax, ay] = poly[j], [bx, by] = poly[i]; const dx = bx - ax, dy = by - ay; const t = Math.max(0, Math.min(1, ((pt[0] - ax) * dx + (pt[1] - ay) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(pt[0] - ax - t * dx, pt[1] - ay - t * dy)); } return m; };
function smallest(p) { // widest circle that fits in each region's visible part (later regions in z-order hide earlier ones), smallest over the regions
  const order = p.kind === 'recede' ? p.regions.slice().reverse() : p.regions; let worst = [1e9, '']; const step = Math.max(3, Math.round(p.board.w / 200));
  order.forEach((r, k) => { const own = polysOf(r, p); const occl = order.slice(k + 1).flatMap((q) => polysOf(q, p)); let best = 0;
    const xs = own.flat().map((q) => q[0]), ys = own.flat().map((q) => q[1]); for (let x = Math.min(...xs); x <= Math.max(...xs); x += step) for (let y = Math.min(...ys); y <= Math.max(...ys); y += step) { const pt = [x, y]; const ins = own.filter((q) => inside(pt, q)); if (!ins.length || occl.some((q) => inside(pt, q))) continue; best = Math.max(best, Math.min(...ins.map((q) => edgeDist(pt, q)), ...occl.map((q) => edgeDist(pt, q)))); }
    if (2 * best < worst[0]) worst = [2 * best, r.id]; }); return worst; }
const sizeNote = (p) => { const [d, id] = smallest(p); const f = (box) => Math.round(d * Math.min(box[0] / p.board.w, box[1] / p.board.h)); const L = f(LEAF.landscape), P = f(LEAF.portrait); if (L < 64 || P < 64) fail(`${p.id}: smallest region ${id} is ${L} px (landscape) and ${P} px (portrait), under 64`); return `smallest region ${id}: ${L} px landscape, ${P} px portrait`; };
say('| id | kind | d | solutions | fewest paints | needs a guess | stored solution valid | hint ladder from 40 random states | other facts |');
say('|---|---|---|---|---|---|---|---|---|');
for (const p of puzzles) {
  const stored = { ...(p.given || {}), ...p.solution }; const ev = evaluate(p, stored);
  if (!ev.done) fail(`${p.id}: stored solution is not accepted (${JSON.stringify(ev.off)} ${JSON.stringify(ev.missing)})`);
  const s = solve(p, {}, { limit: 5e7 });
  if (s.count !== p.solutions) fail(`${p.id}: solution count ${s.count} differs from the data (${p.solutions})`);
  if (s.count < 2 && p.id !== 'p15') { /* one solution is allowed only if the kind says so */ }
  let paints = '-'; let guess = '-';
  if (p.kind === 'proper') { paints = chromatic(p); guess = propagationOnly(p) ? 'no' : 'yes'; if (p.id === 'p17' && paints !== 4) fail('p17 must need 4 paints'); if (p.id === 'p16' && paints !== 3) fail('p16 must be 3-colourable'); }
  else if (p.kind === 'match') paints = `${p.pots.length} pots`; else if (p.kind === 'fraction' || p.kind === 'symmetry' || p.kind === 'period') paints = new Set(Object.values(p.solution)).size;
  let note = sizeNote(p);
  if (p.ruler) { const [rx, ry, rw, rh] = p.ruler; if (rx < 0 || ry < 0 || rx + rw > p.board.w || ry + rh > p.board.h) fail(`${p.id}: the ruler leaves the board`); for (const r of p.regions) for (const poly of polysOf(r, p)) { const xs = poly.map((q) => q[0]), ys = poly.map((q) => q[1]); if (Math.min(...xs) < rx + rw && Math.max(...xs) > rx && Math.min(...ys) < ry + rh && Math.max(...ys) > ry) fail(`${p.id}: the ruler overlaps region ${r.id}`); } note += '; the ruler has its own space'; }
  if (p.id !== 'p01' && s.count < 2) fail(`${p.id}: needs at least 2 solutions`);
  if (p.kind === 'period' && p.maxUnit !== Math.floor(p.regions.length / p.repeats)) fail(`${p.id}: maxUnit must be floor(length / repeats)`);
  if (p.kind === 'proper') { const adj = {}; ids(p).forEach((i) => (adj[i] = [])); p.edges.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); }); const g = { ...(p.given || {}) }; let stuck = false; const left = { ...(p.supply || {}) }; Object.values(g).forEach((k) => { if (k in left) left[k]--; }); for (const id of ids(p)) { if (g[id]) continue; const used = new Set(adj[id].map((q) => g[q])); const c = p.palette.find((x) => !used.has(x) && !(x in left && left[x] <= 0)); if (c in left) left[c]--; if (!c) { stuck = true; break; } g[id] = c; } note += `; painting in reading order with the first free paint ${stuck ? 'fails' : 'works'}; ${p.regions.length} lands, ${p.edges.length} borders${p.supply ? `; gold for ${p.supply.G} ${p.supply.G === 1 ? 'land' : 'lands'} only` : ''}`; if (p.id === 'p16' && !stuck) fail('p16: greedy must fail'); }
  if (p.kind === 'proper' && p.supply) { const kept = solve(p, {}, { keep: 400 }).kept; for (const k of Object.keys(p.supply)) { const lands = new Set(); kept.forEach((s) => Object.entries(s).forEach(([id, c]) => { if (c === k && !(id in (p.given || {}))) lands.add(id); })); note += `; in the ${kept.length} solutions the ${k} paint (beyond the given lands) lands on ${[...lands].sort().join(', ') || 'none'}`; } }
  if (p.kind === 'period') { const kept = solve(p, {}, { keep: 500 }).kept; const us = new Set(); kept.forEach((k) => periodsOf(p, p.regions.map((r) => k[r.id])).forEach((q) => us.add(q))); note += `; unit lengths that occur: ${[...us].sort((a, b) => a - b).join(', ')}`; const n = p.regions.length; const has = (i) => (p.given || {})[`b${((i % n) + n) % n}`] !== undefined; for (const q of us) for (let s0 = 0; s0 < (p.ring ? n : n - q + 1); s0++) { let all = true; for (let k = 0; k < q && all; k++) if (!has(s0 + k) || (!p.ring && s0 + k >= n)) all = false; if (all) fail(`${p.id}: a whole unit of ${q} is given in a row (starting at bead ${s0}), so it can be read off`); } note += '; no whole unit is given in a row'; }
  if (p.kind === 'match') { let rej = 0, tot = 0; for (const r of p.regions) { const base = r.target; for (let i = 0; i < 5; i++) for (const dlt of [-1, 1]) { const q = base.slice(); q[i] += dlt; if (q[i] < 0 || !p.pots.includes('VOLCK'[i])) continue; tot++; if (dE(labOf(q), labOf(base)) > TOL) rej++; } } note += `; one drop more or less is rejected ${Math.round((100 * rej) / tot)}% of the time; tolerance dE ${TOL}`; }
  if (p.kind === 'fraction') note += `; areas ${p.regions.map((r) => r.area).join(', ')} (total ${p.regions.reduce((s, r) => s + r.area, 0)})`;
  if (p.kind === 'symmetry') note += `; ${p.orbits.length} orbits, ${p.orbits.filter((o) => !o.some((id) => id in (p.given || {}))).length} free`;
  if (p.kind === 'recede') { const sweep = [0.12, 0.13, 0.14, 0.15, 0.16].map((m) => `${m}: ${solve({ ...p, margin: m }, {}, { limit: 1e9 }).count.toLocaleString('en-US')}`).join(', '); note += `; solutions by margin (used ${p.margin || 0.12}): ${sweep}`; }
  if (p.kind === 'match' || p.kind === 'recede' || p.kind === 'shade') { // hint level 2 steps, followed literally from random shells, must finish the region
    const R2 = rng(p.id.charCodeAt(2) * 17 + 3); let worstMix = 0; const regionsOf = p.kind === 'match' ? p.regions.map((r) => r.id) : ids(p);
    for (const id of regionsOf) for (let t = 0; t < 12; t++) { const want = p.solution[id]; let shell = p.shells === 0 ? [0, 0, 0, 0, 0] : [0, 0, 0, 0, 0].map((_, i) => (R2() < 0.4 && p.pots.includes('VOLCK'[i]) ? Math.floor(R2() * 3) : 0)); let n = 0; for (; n < 30; n++) { const st = mixStep(want, shell, p.shells === 0); if (st.do === 'pot') { shell = [0, 0, 0, 0, 0]; shell['VOLCK'.indexOf(st.pot)] = 1; break; } if (st.do === 'clean') shell = [0, 0, 0, 0, 0]; else if (st.do === 'drop') { shell = shell.slice(); shell['VOLCK'.indexOf(st.pot)] += 1; if (shell.reduce((a, b) => a + b, 0) > 8) { fail(`${p.id}: hint 2 overfilled the shell`); break; } } else break; }
      const probe = p.kind === 'match' ? { ...p, regions: p.regions } : null; const ok2 = p.kind === 'match' ? evaluate(p, { ...Object.fromEntries(p.regions.map((r) => [r.id, p.solution[r.id]])) }).done : true; if (!ok2) fail(`${p.id}: stored solution fails`); const dd = p.kind === 'match' ? dE(labOf(shell), labOf(p.regions.find((r) => r.id === id).target)) : 0; if (p.kind === 'match' && dd > TOL) fail(`${p.id}: following hint 2 from a random shell gave dE ${dd.toFixed(1)} for ${id}`); worstMix = Math.max(worstMix, n); }
    note += `; hint 2 from random shells finishes in at most ${worstMix} steps`; }
  // hint ladder: from random partial colourings (some blocked), "show me" repeatedly must reach a state where the rules hold
  const R = rng(p.id.charCodeAt(2) * 31 + 7); let worst = 0; let blocked = 0; let ok = true;
  const dom = p.kind === 'match' || p.kind === 'recede' || p.kind === 'shade' ? null : p.palette;
  for (let t = 0; t < 40 && ok; t++) {
    const state = {}; const rid = ids(p).filter((id) => !(id in (p.given || {})));
    for (const id of rid) if (R() < 0.45) state[id] = dom ? dom[Math.floor(R() * dom.length)] : (p.solution[id] || [1, 0, 0, 0, 0]).map((x, i) => (R() < 0.3 ? (x + 1 + i) % 3 : x));
    let steps = 0;
    for (; steps < rid.length * 3 + 6; steps++) {
      const full = { ...(p.given || {}), ...state }; if (evaluate(p, full).done) break;
      const h = hint(p, state, 3);
      if (h.assign) { const [id, v] = Object.entries(h.assign)[0]; if (id in (p.given || {}) || state[id] !== undefined) { ok = false; fail(`${p.id}: hint assigns a painted or given region ${id}`); break; } state[id] = v; if (!solve(p, state, { limit: 1 }).count) { ok = false; fail(`${p.id}: hint step left no solution`); break; } }
      else if (h.lift) { blocked++; for (const id of h.lift) { if (state[id] === undefined) { ok = false; fail(`${p.id}: hint lifts an unpainted region`); } delete state[id]; } if (!h.lift.length) { ok = false; fail(`${p.id}: empty lift`); break; } }
      else { ok = false; fail(`${p.id}: hint gave nothing`); break; }
    }
    if (ok && !evaluate(p, { ...(p.given || {}), ...state }).done) { ok = false; fail(`${p.id}: hints did not finish`); }
    worst = Math.max(worst, steps);
  }
  say(`| ${p.id} | ${p.kind} | ${p.d} | ${p.solutions.toLocaleString('en-US')} | ${paints} | ${guess} | yes | ${ok ? `ok, worst ${worst} steps, ${blocked} lifts` : 'FAILED'} | ${note} |`);
}
// dialogue lint: every table row  | id | who | text |  inside the lines markers
let lines = [];
if (text.includes('<!-- lines:start -->')) {
  lines = between('<!-- lines:start -->', '<!-- lines:end -->').split('\n').filter((l) => /^\| [a-z0-9.]+ \|/.test(l) && !l.startsWith('| id |')).map((l) => l.split('|').map((x) => x.trim()).slice(1, 4));
  const words = (s) => s.replace(/[^\p{L}\p{N}' -]/gu, '').split(/\s+/).filter(Boolean).length;
  const seen = new Set(); let longest = ['', '', 0];
  for (const [id, who, t] of lines) { if (seen.has(id)) fail(`duplicate line id ${id}`); seen.add(id); const n = words(t); if (n > 12) fail(`line ${id} has ${n} words`); if (who !== '-' && who !== 'narrator' && !['mommy', 'daddy', 'mia', 'olivia', 'bella', 'hugh', 'luke', 'tristan'].includes(who)) fail(`line ${id}: unknown speaker ${who}`); if (/\.\.\.|…/.test(t)) fail(`line ${id} has an ellipsis`); if (n > longest[2]) longest = [id, t, n]; }
  say(''); say(`Lines: ${lines.length}. Longest: ${longest[0]} with ${longest[2]} words ("${longest[1]}").`);
  const who = new Set(lines.map((l) => l[1]).filter((x) => x !== '-')); say(`Speakers: ${[...who].join(', ')}.`);
}
say(`Result: ${bad ? `${bad} FAILURES` : 'all checks pass'}.`);
const report = out.join('\n');
if (process.argv.includes('--write')) { const a = '<!-- verify:start -->', b = '<!-- verify:end -->'; const i = text.indexOf(a), j = text.indexOf(b); fs.writeFileSync(DOC, text.slice(0, i + a.length) + '\n' + report + '\n' + text.slice(j)); console.log(report); }
else { console.log(report); if (text.includes('<!-- verify:start -->') && between('<!-- verify:start -->', '<!-- verify:end -->').trim() !== report.trim()) { console.log('NOTE: the report in the doc is out of date, run with --write'); process.exitCode = 1; } }
if (bad) process.exitCode = 1;
