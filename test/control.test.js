import test from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLES } from '../src/games/fairy-castle-coloring/puzzles.js';
import { dotGap, flatOffsets, shadeEdges, rulerLanes, foldMap, foldStripes, periodModel } from '../src/games/fairy-castle-coloring/controls.js';
import { dE, labOf } from '../src/games/fairy-castle-coloring/mix.js';

const P = Object.fromEntries(PUZZLES.map((p) => [p.id, p]));
test('the sample dot: no gap at dE 9, five pixels at dE 39', () => { assert.equal(dotGap(9), 0); assert.equal(dotGap(3), 0); assert.equal(dotGap(39), 5); assert.ok(dotGap(24) > 2 && dotGap(24) < 3); assert.equal(dotGap(99), 5); });
test('depth flats separate only as the colours really recede', () => {
  const p = P.p04; const flat = { bed: [1, 0, 0, 0, 0], hedge: [1, 0, 0, 0, 0], hills: [1, 0, 0, 0, 0] }; assert.deepEqual(flatOffsets(p, flat), [0, 0, 0]);
  const open = flatOffsets(p, p.solution); assert.ok(open[0] > open[1] && open[1] > open[2] - 1e-9 && open[0] > 20);
});
test('a box looks solid only when the top is lighter than the left and the left lighter than the right', () => {
  const v = P.p06.solution; const e = shadeEdges(v, 'clay'); assert.equal(e.topLeft, true); assert.equal(e.leftRight, true);
  const flat = { 'clay.top': [3, 1, 0, 1, 0], 'clay.left': [3, 1, 0, 1, 0], 'clay.right': [3, 1, 0, 1, 0] }; const f = shadeEdges(flat, 'clay'); assert.equal(f.topLeft, false); assert.equal(f.leftRight, false);
});
test('the ruler fills each paint from the area painted and seals at the exact fraction', () => {
  const p = P.p09; const lanes = rulerLanes(p, p.solution); for (const l of lanes) assert.ok(l.sealed, l.paint);
  const lanes2 = rulerLanes(p, { ...p.solution, s5: 'G' }); assert.ok(lanes2.find((l) => l.paint === 'G').over); assert.ok(!lanes2.find((l) => l.paint === 'M').sealed);
});
test('fold stripes show only where a pair disagrees or one side is bare', () => {
  const p = P.p10; const map = foldMap(p, 'v'); assert.equal(map.c0r0, 'c5r0'); assert.equal(map.c5r5, 'c0r5');
  assert.deepEqual(foldStripes(p, p.solution, 'v'), []);
  const bad = { ...p.solution, c0r0: 'V' }; assert.deepEqual(foldStripes(p, bad, 'v').sort(), ['c0r0', 'c5r0'].sort());
  const bare = { ...p.solution }; delete bare.c1r1; assert.ok(foldStripes(p, bare, 'v').includes('c4r1'));
});
test('the turn and the flip map the rose window onto itself', () => {
  const p = P.p12; const t = foldMap(p, 'turn'), f = foldMap(p, 'flip'); assert.equal(t.k0s0, 'k0s4'); assert.equal(f.k0s0, 'k0s11'); assert.equal(t.hub, 'hub');
  assert.deepEqual(foldStripes(p, p.solution, 'turn'), []); assert.deepEqual(foldStripes(p, p.solution, 'flip'), []);
  assert.ok(foldStripes(p, { ...p.solution, k0s0: 'V' }, 'turn').length > 0);
});
test('the thread frays at the first bead that breaks every unit; the bracket glows when the unit repeats enough', () => {
  const p = P.p13; const ok = periodModel(p, p.solution); assert.equal(ok.unit, 3); assert.equal(ok.glow, true); assert.equal(ok.fray, null);
  const bad = periodModel(p, { b0: 'G', b1: 'M', b2: 'L', b3: 'V', b4: 'L', b5: 'G', b6: 'M' }); assert.equal(bad.unit, null); assert.ok(bad.fray !== null && bad.fray <= 5);
  const ring = periodModel(P.p14, { b0: 'G', b1: 'M', b2: 'L', b3: 'G', b4: 'M', b5: 'L' }); assert.equal(ring.unit, 3);
  const four = periodModel(P.p14, Object.fromEntries(Array.from({ length: 18 }, (_, i) => [`b${i}`, ['G', 'M', 'L', 'V'][i % 4]]))); assert.equal(four.unit, null, 'a unit of 4 never closes the ring of 18');
});
test('the stored colours dE are small enough to melt for every match puzzle', () => {
  for (const id of ['p01', 'p02', 'p03']) for (const r of P[id].regions) assert.ok(dE(labOf(P[id].solution[r.id]), labOf(r.target)) <= 9, `${id} ${r.id}`);
});
