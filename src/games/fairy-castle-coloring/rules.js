// Rules, solvers and the hint ladder (a port of docs/tools/rules.mjs). A puzzle is plain data (docs/DESIGN.md, section 4).
// state = { [regionId]: value }. Colour kinds: a recipe [V,O,L,C,K]. Discrete kinds: a paint id G, L, V or M.
//   colour kinds (match, recede, shade): value is a recipe [V,O,L,C,K]
//   discrete kinds (fraction, symmetry, period, proper): value is a paint id 'G' 'L' 'V' 'M'
// Completion always means "the rules hold". It never means "equals the stored solution".
import { classes, labOf, dE, warmth, hueDeg, farness, TOL, MARGIN as DEFAULT_MARGIN } from './mix.js';

const cache = new Map();
const cls = (pots) => { const k = pots.join(''); if (!cache.has(k)) cache.set(k, classes(pots).map((r) => ({ r, lab: labOf(r) }))); return cache.get(k); };
const pureOf = (pots) => pots.map((q) => { const r = [0, 0, 0, 0, 0]; r['VOLCK'.indexOf(q)] = 1; return { r, lab: labOf(r) }; });
const hdist = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const marginOf = (p) => p.margin || DEFAULT_MARGIN;
/** A layer sits behind another only when it is cooler and paler by the margin AND at least 4 L lighter (the ground never gets darker as it goes back). */
export const LIGHT_STEP = 4;
export const recedes = (near, far, mg) => farness(far) - farness(near) >= mg && far[0] >= near[0] + LIGHT_STEP;
export const ids = (p) => (p.layers ? p.layers : p.objects ? p.objects.flatMap((o) => ['top', 'left', 'right'].map((f) => `${o.id}.${f}`)) : p.regions.map((r) => r.id));
export const given = (p) => p.given || {};

// ---------- colour kinds: candidate sets
const matchOK = (p, id, recipe) => dE(labOf(recipe), labOf(p.regions.find((r) => r.id === id).target)) <= TOL;
export const chroma = (lab) => Math.hypot(lab[1], lab[2]);
// pins: a layer carries a flame tag (warm) or a snowflake tag (cool) that she can see on its flat
function pinOK(pin, lab) { if (!pin) return true; const w = warmth(lab); return (pin.warm ? w >= 0.45 : true) && (pin.cool ? w <= 0.0 : true); }
// shade rule for one object, faces are recipes
export function shadeOK(base, f, tol = 12) {
  const [t, l, r] = [labOf(f.top), labOf(f.left), labOf(f.right)]; const b = labOf(base);
  return dE(l, b) <= tol && t[0] >= l[0] + 8 && l[0] >= r[0] + 8 && warmth(r) <= warmth(l) - 0.15;
}

// ---------- evaluation: returns { done, open: [region ids still wanting a colour or off], gaps }
export function evaluate(p, state) {
  const out = { done: false, off: [], missing: [], gaps: null };
  const painted = (id) => state[id] !== undefined && state[id] !== null;
  const rid = ids(p);
  if (p.kind === 'match') {
    for (const r of p.regions) { if (!painted(r.id)) out.missing.push(r.id); else if (!matchOK(p, r.id, state[r.id])) out.off.push(r.id); }
  } else if (p.kind === 'recede') {
    const L = p.layers; out.gaps = [];
    L.forEach((id, i) => { if (!painted(id)) out.missing.push(id); else if (!pinOK(p.pins?.[id], labOf(state[id]))) out.off.push(id); });
    for (let i = 0; i + 1 < L.length; i++) if (painted(L[i]) && painted(L[i + 1])) { const near = labOf(state[L[i]]), far = labOf(state[L[i + 1]]); const g = farness(far) - farness(near); out.gaps.push(g); if (!recedes(near, far, marginOf(p))) { out.off.push(L[i + 1]); } } else out.gaps.push(null);
  } else if (p.kind === 'shade') {
    for (const o of p.objects) {
      const fs = ['top', 'left', 'right'].map((f) => `${o.id}.${f}`); const ps = fs.filter(painted); fs.filter((x) => !painted(x)).forEach((x) => out.missing.push(x));
      if (ps.length === 3 && !shadeOK(o.base, { top: state[fs[0]], left: state[fs[1]], right: state[fs[2]] })) out.off.push(...fs);
    }
  } else if (p.kind === 'fraction') {
    const tot = p.regions.reduce((s, r) => s + r.area, 0); const used = {};
    for (const r of p.regions) { if (!painted(r.id)) out.missing.push(r.id); else used[state[r.id]] = (used[state[r.id]] || 0) + r.area; }
    out.used = used; out.want = Object.fromEntries(Object.entries(p.demand).map(([k, [n, d]]) => [k, (tot * n) / d]));
    for (const k of new Set([...Object.keys(used), ...Object.keys(out.want)])) if ((used[k] || 0) !== (out.want[k] || 0)) out.off.push(k);
    if (out.missing.length) out.off = out.off.filter(() => true);
  } else if (p.kind === 'symmetry') {
    for (const id of rid) if (!painted(id)) out.missing.push(id);
    for (const orb of p.orbits) { const vs = new Set(orb.filter(painted).map((id) => state[id])); if (vs.size > 1) out.off.push(...orb); }
    const used = new Set(rid.map((id) => state[id]).filter(Boolean)); if (!out.missing.length && used.size < (p.minColours || 1)) out.off.push('*');
  } else if (p.kind === 'period') {
    for (const id of rid) if (!painted(id)) out.missing.push(id);
    if (!out.missing.length) { const seq = rid.map((id) => state[id]); if (!periodsOf(p, seq).length || new Set(seq).size < (p.minColours || 1)) out.off.push('*'); }
  } else if (p.kind === 'proper') {
    for (const id of rid) if (!painted(id)) out.missing.push(id);
    for (const [a, b] of p.edges) if (painted(a) && painted(b) && state[a] === state[b]) out.off.push(a, b);
    if (p.supply) { const n = {}; for (const id of rid) if (painted(id)) n[state[id]] = (n[state[id]] || 0) + 1; for (const [k, m] of Object.entries(p.supply)) if ((n[k] || 0) > m) out.off.push('*' + k); }
  }
  for (const [id, v] of Object.entries(given(p))) if (state[id] !== undefined && JSON.stringify(state[id]) !== JSON.stringify(v)) out.off.push(id);
  out.done = !out.missing.length && !out.off.length;
  return out;
}
export function periodsOf(p, seq) {
  const n = seq.length; const res = [];
  for (let q = 2; q <= p.maxUnit; q++) {
    if (p.ring && n % q) continue; let ok = true;
    for (let i = 0; i + q < n && ok; i++) if (seq[i] !== seq[i + q]) ok = false;
    if (ok) res.push(q);
  }
  return res;
}

// ---------- solving: enumerate completions of a partial state. Returns { count, first, all? }
export function solve(p, partial = {}, { limit = 1e7, keep = 0 } = {}) {
  const start = { ...given(p), ...partial }; const res = { count: 0, first: null, kept: [] };
  const add = (s) => { res.count++; if (!res.first) res.first = { ...s }; if (res.kept.length < keep) res.kept.push({ ...s }); };
  const rid = ids(p);
  if (p.kind === 'match') {
    const per = {}; let n = 1; let first = {};
    for (const r of p.regions) {
      const pool = start[r.id] !== undefined ? (matchOK(p, r.id, start[r.id]) ? [start[r.id]] : []) : (p.shells === 0 ? pureOf(p.pots) : cls(p.pots)).filter((c) => dE(c.lab, labOf(r.target)) <= TOL).map((c) => c.r);
      per[r.id] = pool.length; n *= pool.length; first[r.id] = pool.slice().sort((a, b) => a.reduce((x, y) => x + y, 0) - b.reduce((x, y) => x + y, 0))[0];
    }
    return { count: n, first: n ? first : null, per, kept: [] };
  }
  if (p.kind === 'recede') {
    const pool = cls(p.pots); const L = p.layers; const mg = marginOf(p);
    const dom = L.map((id) => (start[id] ? [{ r: start[id], lab: labOf(start[id]) }] : pool).filter((c) => pinOK(p.pins?.[id], c.lab)).sort((a, b) => farness(a.lab) - farness(b.lab)));
    // counts[i][j]: ways to colour layers 0..i with layer i taking candidate j (layers run near to far)
    const counts = [dom[0].map(() => 1)];
    for (let i = 1; i < L.length; i++) {
      const prev = counts[i - 1]; const cur = new Array(dom[i].length).fill(0);
      for (let j = 0; j < dom[i].length; j++) { const far = dom[i][j].lab; let n = 0; for (let k = 0; k < dom[i - 1].length; k++) if (prev[k] && recedes(dom[i - 1][k].lab, far, mg)) n += prev[k]; cur[j] = n; }
      counts.push(cur);
    }
    const last = counts[L.length - 1]; const n = last.reduce((a, b) => a + b, 0);
    if (!n) return { count: 0, first: null, kept: [] };
    // the example the hint shows: near layers mid-dark and warm, far layers pale, spread evenly (target L* from 40 near to 85 far), never the darkest valid recipe
    const tgt = (i) => 40 + (45 * i) / Math.max(1, L.length - 1);
    const pickBy = (arr, ok, t) => { let bj = -1, bd = 1e9; arr.forEach((c, k) => { if (ok(k)) { const d = Math.abs(c.lab[0] - t); if (d < bd) { bd = d; bj = k; } } }); return bj; };
    let j = pickBy(dom[L.length - 1], (k) => last[k] > 0, tgt(L.length - 1)); const first = {};
    for (let i = L.length - 1; i >= 0; i--) { first[L[i]] = dom[i][j].r; if (i) { const far = dom[i][j].lab; j = pickBy(dom[i - 1], (k) => counts[i - 1][k] > 0 && recedes(dom[i - 1][k].lab, far, mg), tgt(i - 1)); } }
    return { count: n, first, kept: [] };
  }
  if (p.kind === 'shade') {
    const pool = cls(p.pots); let n = 1; const first = {}; const fx = (v) => (v ? [{ r: v, lab: labOf(v) }] : null);
    for (const o of p.objects) {
      const key = (f) => `${o.id}.${f}`; const base = labOf(o.base);
      const lefts = (fx(start[key('left')]) || pool).filter((c) => dE(c.lab, base) <= 12); let cnt = 0;
      for (const l of lefts) {
        const T = (fx(start[key('top')]) || pool).filter((t) => t.lab[0] >= l.lab[0] + 8);
        const R = (fx(start[key('right')]) || pool).filter((r) => l.lab[0] >= r.lab[0] + 8 && warmth(r.lab) <= warmth(l.lab) - 0.15);
        if (T.length && R.length) { cnt += T.length * R.length; if (!first[key('top')]) { first[key('top')] = T[0].r; first[key('left')] = l.r; first[key('right')] = R[0].r; } }
      }
      n *= cnt;
    }
    return { count: n, first: n ? first : null, kept: [] };
  }
  const dom = p.palette;
  if (p.kind === 'fraction') {
    const tot = p.regions.reduce((s, r) => s + r.area, 0); const want = Object.fromEntries(dom.map((k) => [k, p.demand[k] ? (tot * p.demand[k][0]) / p.demand[k][1] : 0]));
    const left = { ...want }; const s0 = {};
    for (const r of p.regions) if (start[r.id]) { s0[r.id] = start[r.id]; left[start[r.id]] -= r.area; }
    if (Object.values(left).some((v) => v < 0)) return res;
    const rest = p.regions.filter((r) => !start[r.id]).sort((a, b) => b.area - a.area);
    const rec2 = (i, s) => { if (res.count >= limit) return; if (i === rest.length) { if (Object.values(left).every((v) => v === 0)) add({ ...s0, ...s }); return; } const r = rest[i]; for (const k of dom) if (left[k] >= r.area) { left[k] -= r.area; s[r.id] = k; rec2(i + 1, s); delete s[r.id]; left[k] += r.area; } };
    rec2(0, {}); return res;
  }
  if (p.kind === 'symmetry') {
    // each orbit takes one paint; givens fix some; then require minColours distinct overall
    const orbs = p.orbits; const fixed = []; const free = [];
    for (const o of orbs) { const g = o.map((id) => start[id]).filter(Boolean); const set = new Set(g); if (set.size > 1) return res; (set.size ? fixed : free).push({ o, k: [...set][0] }); }
    // count by DP over free orbits with a bitmask of used paints
    const bit = (k) => 1 << dom.indexOf(k); let dp = new Map([[fixed.reduce((m, f) => m | bit(f.k), 0), 1]]);
    for (let i = 0; i < free.length; i++) { const nx = new Map(); for (const [m, c] of dp) for (const k of dom) nx.set(m | bit(k), (nx.get(m | bit(k)) || 0) + c); dp = nx; }
    for (const [m, c] of dp) if (popcount(m) >= (p.minColours || 1)) res.count += c;
    // one example
    const s = {}; fixed.forEach((f) => f.o.forEach((id) => (s[id] = f.k))); const need = Math.max(0, (p.minColours || 1) - new Set(fixed.map((f) => f.k)).size); const used = new Set(fixed.map((f) => f.k)); const spare = dom.filter((k) => !used.has(k));
    free.forEach((f, i) => { const k = i < need ? spare[i] : dom[i % dom.length]; f.o.forEach((id) => (s[id] = k)); }); res.first = res.count ? s : null; return res;
  }
  if (p.kind === 'period') {
    const seen = new Set(); const n = rid.length;
    for (let q = 2; q <= p.maxUnit; q++) { if (p.ring && n % q) continue;
      const forced = Array(q).fill(null); let clash = false;
      rid.forEach((id, i) => { if (start[id]) { const j = i % q; if (forced[j] && forced[j] !== start[id]) clash = true; forced[j] = start[id]; } });
      if (clash) continue;
      const rec = (j, unit) => { if (j === q) { const seq = rid.map((_, i) => unit[i % q]); if (new Set(seq).size < (p.minColours || 1)) return; const key = seq.join(''); if (!seen.has(key)) { seen.add(key); add(Object.fromEntries(rid.map((id, i) => [id, seq[i]]))); } return; }
        for (const k of forced[j] ? [forced[j]] : dom) rec(j + 1, [...unit, k]); };
      rec(0, []); }
    return res;
  }
  if (p.kind === 'proper') {
    const adj = Object.fromEntries(rid.map((id) => [id, []])); for (const [a, b] of p.edges) { adj[a].push(b); adj[b].push(a); }
    const s = { ...start }; const cnt = {}; for (const id of rid) if (s[id]) cnt[s[id]] = (cnt[s[id]] || 0) + 1;
    for (const [a, b] of p.edges) if (s[a] && s[a] === s[b]) return res;
    if (p.supply && Object.entries(p.supply).some(([k, m]) => (cnt[k] || 0) > m)) return res;
    const ok = (id, k) => !adj[id].some((q) => s[q] === k) && (!p.supply || p.supply[k] === undefined || (cnt[k] || 0) < p.supply[k]);
    const rec = () => { if (res.count >= limit) return; // pick the most constrained unpainted region
      let best = null, bd = null; for (const id of rid) if (!s[id]) { const d = dom.filter((k) => ok(id, k)); if (!best || d.length < bd.length) { best = id; bd = d; if (!d.length) return; } }
      if (!best) { add(s); return; }
      for (const k of bd) { s[best] = k; cnt[k] = (cnt[k] || 0) + 1; rec(); cnt[k]--; delete s[best]; } };
    rec(); return res;
  }
  throw new Error('unknown kind ' + p.kind);
}
const popcount = (m) => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };

// fewest paints that can finish a proper-colouring puzzle (ignores supply)
export function chromatic(p) { for (let k = 1; k <= 6; k++) { const q = { ...p, palette: 'GLVMXY'.slice(0, k).split(''), supply: null, given: {} }; if (solve(q, {}, { limit: 1 }).count) return k; } return 7; }
// does naked-single propagation alone finish it? (false = she must think ahead and try)
export function propagationOnly(p) {
  const rid = ids(p); const dom = Object.fromEntries(rid.map((id) => [id, given(p)[id] ? [given(p)[id]] : p.palette.slice()])); const adj = Object.fromEntries(rid.map((id) => [id, []]));
  for (const [a, b] of p.edges) { adj[a].push(b); adj[b].push(a); }
  let changed = true; while (changed) { changed = false; for (const id of rid) for (const q of adj[id]) if (dom[q].length === 1) { const i = dom[id].indexOf(dom[q][0]); if (i >= 0 && dom[id].length > 1) { dom[id].splice(i, 1); changed = true; } } }
  return rid.every((id) => dom[id].length === 1);
}

// ---------- the hint ladder. One function, three levels. It reads her current colouring and never her history.
//  level 1 "look here": { focus: [ids] }              the region (or orbit, or layer) to look at
//  level 2 "a partial step": { focus, value }         the paint (or the next drop, for mixing) that belongs there
//  level 3 "show me": { assign: {id: value} }  or  { lift: [ids] } when her own paint blocks every solution
// Rule: a hint extends her colouring if any completion exists; otherwise it names the fewest of her own regions to lift.
export function hint(p, state, level, ctx = {}) {
  const mine = Object.fromEntries(Object.entries(state).filter(([id, v]) => v !== undefined && v !== null && !(id in given(p))));
  const all = solve(p, mine, { limit: 1 });
  if (all.count > 0) {
    const sol = all.first; const todo = ids(p).filter((id) => mine[id] === undefined && !(id in given(p)));
    // match / recede / shade: paint the region that is hardest first; discrete kinds: the one with the fewest options
    const pick = pickRegion(p, mine, todo, sol); const val = sol[pick];
    if (level === 1) return { focus: [pick] };
    if (level === 2) return mixing(p) ? { focus: [pick], value: val, step: mixStep(val, ctx.shell || [0, 0, 0, 0, 0], p.shells === 0) } : { focus: [pick], value: val };
    // the twins of a mirrored or turned region are decided too: show the whole orbit, not one square of it
    if (p.kind === 'symmetry') { const assign = {}; for (const id of p.orbits.find((o) => o.includes(pick)) || [pick]) if (mine[id] === undefined && !(id in given(p))) assign[id] = val; return { assign }; }
    return { assign: { [pick]: val } };
  }
  // blocked: lift as few of her own regions as we can find. One, then two, then greedy from the ones in conflict.
  const painted = Object.keys(mine); const free = (set) => { const rest = { ...mine }; set.forEach((id) => delete rest[id]); return solve(p, rest, { limit: 1 }).count > 0; };
  for (const size of [1, 2]) for (const set of combos(painted, size)) if (free(set)) return level === 3 ? { lift: set } : { focus: set };
  const bad = new Set(evaluate(p, { ...given(p), ...mine }).off); const order = painted.slice().sort((x, y) => (bad.has(y) ? 1 : 0) - (bad.has(x) ? 1 : 0));
  const lifted = []; for (const id of order) { lifted.push(id); if (free(lifted)) break; }
  for (const id of lifted.slice()) { const without = lifted.filter((x) => x !== id); if (without.length && free(without)) lifted.splice(lifted.indexOf(id), 1); }
  return level === 3 ? { lift: lifted } : { focus: lifted };
}
const mixing = (p) => p.kind === 'match' || p.kind === 'recede' || p.kind === 'shade';
// What to do next to get the recipe `target` into the shell: tap a pot, clean, or load the brush. Works from whatever is in the shell now.
export function mixStep(target, shell, noShell = false, cap = 8) {
  const g = (a, b) => (b ? g(b, a % b) : a); const d = target.reduce(g, 0) || 1; const need = target.map((x) => x / d); const POT = 'VOLCK';
  if (noShell) return { do: 'pot', pot: POT[need.findIndex((n) => n > 0)] }; // p01: a tap on a pot loads the brush
  if (!shell.some((x) => x)) return { do: 'drop', pot: POT[need.findIndex((n) => n > 0)] };
  const sn = need.reduce((a, b) => a + b, 0);
  for (let k = 1; k * sn <= cap; k++) if (shell.every((x, i) => x <= k * need[i])) { const def = need.map((n, i) => k * n - shell[i]); const m = Math.max(...def); return m > 0 ? { do: 'drop', pot: POT[def.indexOf(m)] } : { do: 'load' }; }
  return { do: 'clean' };
}
function pickRegion(p, mine, todo, sol) {
  if (p.kind === 'symmetry') return todo.slice().sort((a, b) => p.orbits.find((o) => o.includes(a)).filter((x) => mine[x]).length < p.orbits.find((o) => o.includes(b)).filter((x) => mine[x]).length ? 1 : -1)[0];
  return todo[0];
}
function* combos(a, k, s = 0, cur = []) { if (cur.length === k) { yield cur.slice(); return; } for (let i = s; i < a.length; i++) { cur.push(a[i]); yield* combos(a, k, i + 1, cur); cur.pop(); } }
