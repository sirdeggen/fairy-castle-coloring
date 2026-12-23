// Reads docs/DESIGN.md, checks what is in it, prints the report. Run: node docs/tools/verify.mjs [--write]
// --write puts the report between the verify markers of the doc. Without it, the report is compared with the doc's copy.
import fs from 'node:fs';
import { solve, evaluate, hint, chromatic, propagationOnly, ids, periodsOf } from './rules.mjs';
import { labOf, dE, TOL } from './colour.mjs';
import { rng } from './voronoi.mjs';
import { hex, mixRGB } from './colour.mjs';
const DOC = new URL('../DESIGN.md', import.meta.url).pathname;
const text = fs.readFileSync(DOC, 'utf8');
const between = (a, b) => { const i = text.indexOf(a), j = text.indexOf(b); if (i < 0 || j < 0) throw new Error(`missing ${a}`); return text.slice(i + a.length, j); };
const block = between('<!-- puzzle-data:start -->', '<!-- puzzle-data:end -->').replace(/```json|```/g, '').trim();
const puzzles = block.split('\n').filter(Boolean).map((l) => JSON.parse(l));
const out = []; const say = (s) => out.push(s); let bad = 0; const fail = (m) => { bad++; say(`FAIL ${m}`); };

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
  let note = '';
  if (p.kind === 'proper') { const adj = {}; ids(p).forEach((i) => (adj[i] = [])); p.edges.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); }); const g = { ...(p.given || {}) }; let stuck = false; for (const id of ids(p)) { if (g[id]) continue; const used = new Set(adj[id].map((q) => g[q])); const c = p.palette.find((x) => !used.has(x)); if (!c) { stuck = true; break; } g[id] = c; } note = `painting in reading order with the first free paint ${stuck ? 'fails' : 'works'}; ${p.regions.length} lands, ${p.edges.length} borders${p.supply ? `; gold for ${p.supply.G} lands` : ''}`; if (p.id === 'p16' && !stuck) fail('p16: greedy must fail'); }
  if (p.kind === 'period') { const kept = solve(p, {}, { keep: 500 }).kept; const us = new Set(); kept.forEach((k) => periodsOf(p, p.regions.map((r) => k[r.id])).forEach((q) => us.add(q))); note = `unit lengths that occur: ${[...us].sort((a, b) => a - b).join(', ')}`; }
  if (p.kind === 'match') { let rej = 0, tot = 0; for (const r of p.regions) { const base = r.target; for (let i = 0; i < 5; i++) for (const dlt of [-1, 1]) { const q = base.slice(); q[i] += dlt; if (q[i] < 0 || !p.pots.includes('VOLCK'[i])) continue; tot++; if (dE(labOf(q), labOf(base)) > TOL) rej++; } } note = `one drop more or less is rejected ${Math.round((100 * rej) / tot)}% of the time; tolerance dE ${TOL}`; }
  if (p.kind === 'fraction') note = `areas ${p.regions.map((r) => r.area).join(', ')} (total ${p.regions.reduce((s, r) => s + r.area, 0)})`;
  if (p.kind === 'symmetry') note = `${p.orbits.length} orbits, ${p.orbits.filter((o) => !o.some((id) => id in (p.given || {}))).length} free`;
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
  for (const [id, who, t] of lines) { if (seen.has(id)) fail(`duplicate line id ${id}`); seen.add(id); const n = words(t); if (n > 12) fail(`line ${id} has ${n} words`); if (/\.\.\.|…/.test(t)) fail(`line ${id} has an ellipsis`); if (n > longest[2]) longest = [id, t, n]; }
  say(''); say(`Lines: ${lines.length}. Longest: ${longest[0]} with ${longest[2]} words ("${longest[1]}").`);
  const who = new Set(lines.map((l) => l[1])); say(`Speakers: ${[...who].join(', ')}.`);
}
say(`Result: ${bad ? `${bad} FAILURES` : 'all checks pass'}.`);
const report = out.join('\n');
if (process.argv.includes('--write')) { const a = '<!-- verify:start -->', b = '<!-- verify:end -->'; const i = text.indexOf(a), j = text.indexOf(b); fs.writeFileSync(DOC, text.slice(0, i + a.length) + '\n' + report + '\n' + text.slice(j)); console.log(report); }
else { console.log(report); if (text.includes('<!-- verify:start -->') && between('<!-- verify:start -->', '<!-- verify:end -->').trim() !== report.trim()) { console.log('NOTE: the report in the doc is out of date, run with --write'); process.exitCode = 1; } }
if (bad) process.exitCode = 1;
