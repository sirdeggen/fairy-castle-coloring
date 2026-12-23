import test from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLES } from '../src/games/fairy-castle-coloring/puzzles.js';
import { labOf } from '../src/games/fairy-castle-coloring/mix.js';
import { evaluate, solve, hint, chromatic, propagationOnly, ids, given } from '../src/games/fairy-castle-coloring/rules.js';

const by = Object.fromEntries(PUZZLES.map((p) => [p.id, p]));

test('every stored solution settles its puzzle', () => {
  for (const p of PUZZLES) assert.ok(evaluate(p, p.solution).done, `${p.id} stored solution`);
});
test('the solution counts in the data are the solver counts', () => {
  for (const p of PUZZLES) { if (p.solutions > 2e6) continue; assert.equal(solve(p, {}, { limit: 1e9 }).count, p.solutions, p.id); }
});
test('a puzzle with fewer paints than the stored solution is not done', () => {
  const p = by.p16; const s = { ...p.solution }; s.m0 = s.m1;
  assert.ok(!evaluate(p, s).done);
});
test('the maps need three, four and four paints and cannot be done by propagation alone', () => {
  assert.equal(chromatic(by.p16), 3); assert.equal(chromatic(by.p17), 4); assert.equal(chromatic(by.p18), 4);
  for (const id of ['p15', 'p16', 'p17', 'p18']) assert.equal(propagationOnly(by[id]), false, id);
});
test('p17: the one gold leaf can only go to two lands', () => {
  const lands = new Set();
  for (const s of solve(by.p17, {}, { keep: 20 }).kept) for (const [id, v] of Object.entries(s)) if (v === 'G') lands.add(id);
  assert.deepEqual([...lands].sort(), ['m2', 'm6']);
});
test('only the stored colours of a given region count: a given cannot be changed', () => {
  const p = by.p18; assert.ok(evaluate(p, { ...p.solution, m0: 'L' }).off.includes('m0'));
});

function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
test('the hint ladder always finishes, every step is legal, from random and blocked colourings', () => {
  for (const p of PUZZLES) {
    const R = rng(p.d * 977 + 13);
    for (let trial = 0; trial < 12; trial++) {
      const free = ids(p).filter((id) => !(id in given(p)));
      const state = { ...given(p) };
      for (const id of free) if (R() < 0.35) state[id] = p.solution[id];
      for (const id of free) if (R() < 0.12) { const other = free[Math.floor(R() * free.length)]; state[id] = p.solution[other]; }
      let steps = 0;
      while (!evaluate(p, state).done && steps++ < 120) {
        const h = hint(p, state, 3);
        if (h.assign) for (const [id, v] of Object.entries(h.assign)) { assert.ok(!(id in given(p)) && state[id] === undefined, `${p.id} assigns a free region`); state[id] = v; }
        else if (h.lift) { assert.ok(h.lift.length, `${p.id} lifts something`); for (const id of h.lift) { assert.ok(state[id] !== undefined && !(id in given(p))); delete state[id]; } }
        else assert.fail(`${p.id}: empty hint`);
      }
      assert.ok(evaluate(p, state).done, `${p.id} finished from trial ${trial}`);
    }
  }
});

test('"Let me do this one" on a symmetry page fills the whole orbit, and the page can still be finished', async () => {
  const { PUZZLE_BY_ID } = await import('../src/games/fairy-castle-coloring/puzzles.js');
    for (const id of ['p10', 'p11', 'p12']) {
    const p = PUZZLE_BY_ID[id]; let state = { ...given(p) }; let presses = 0;
    for (; presses < 80 && !evaluate(p, state).done; presses++) { const h = hint(p, state, 3, {}); assert.ok(h.assign, id); const ids = Object.keys(h.assign); const orbit = p.orbits.find((o) => o.includes(ids[0])); assert.ok(ids.length >= 1 && ids.every((x) => orbit.includes(x))); Object.assign(state, h.assign); }
    assert.ok(evaluate(p, state).done, id); assert.ok(presses <= p.orbits.length, `${id}: ${presses} presses for ${p.orbits.length} orbits`);
  }
});

test('far layers are cooler AND paler: a dark cool layer behind a bright warm one is not accepted', () => {
  const p = by.p04; const lab = (r) => labOf(r);
  const dark = { bed: [0, 3, 0, 0, 5], hedge: [0, 0, 3, 0, 0], hills: [0, 0, 0, 1, 0] }; // bright warm bed, near-black cool hedge and hills
  assert.ok(!evaluate(p, dark).done);
  for (const id of ['p04', 'p05']) { const q = by[id]; const s = q.solution; for (let i = 0; i + 1 < q.layers.length; i++) assert.ok(lab(s[q.layers[i + 1]])[0] >= lab(s[q.layers[i]])[0] + 4, `${id} layer ${i}`); }
  const h = hint(p, {}, 3); assert.ok(evaluate(p, { ...h.assign }).off.length === 0);
});

test('the hint for a receding picture shows a real distance: from empty, three hints per layer end with pale far layers', () => {
  for (const id of ['p04', 'p05']) {
    const p = by[id]; const state = {};
    for (let g = 0; g < 8 && !evaluate(p, state).done; g++) { const h = hint(p, state, 3); Object.assign(state, h.assign); }
    assert.ok(evaluate(p, state).done, id);
    const Ls = p.layers.map((l) => labOf(state[l])[0]);
    for (let i = 0; i + 1 < Ls.length; i++) assert.ok(Ls[i + 1] >= Ls[i] + 4, `${id} layer ${i}: ${Ls.map((x) => x.toFixed(0))}`);
    assert.ok(Ls.at(-1) >= 65, `${id}: the farthest layer is pale (L* ${Ls.at(-1).toFixed(0)})`); assert.ok(Ls[0] <= 55, `${id}: the nearest layer is not washed out (L* ${Ls[0].toFixed(0)})`);
  }
});
