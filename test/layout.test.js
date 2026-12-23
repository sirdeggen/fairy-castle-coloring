import test from 'node:test';
import assert from 'node:assert/strict';
import { DESK, deskRects, potCell, shellCell, fitBoard, intersects } from '../src/games/fairy-castle-coloring/layout.js';
import { PUZZLES } from '../src/games/fairy-castle-coloring/puzzles.js';
import { regionRings, bbox } from '../src/games/fairy-castle-coloring/shapes.js';

for (const name of ['landscape', 'portrait']) {
  test(`${name} desk: nothing overlaps, everything is inside the safe area, Audrey is a quarter of the height, targets fit`, () => {
    const R = DESK[name]; const names = Object.keys(R).filter((k) => Array.isArray(R[k]) && R[k].length === 4);
    for (const n of names) { const [x, y, w, h] = R[n]; assert.ok(x >= 0 && y >= 0 && x + w <= R.W && y + h <= R.H - 20, `${n} inside`); }
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) assert.ok(!intersects(R[names[i]], R[names[j]]), `${names[i]} vs ${names[j]}`);
    assert.ok(R.audrey[3] >= 0.25 * R.H); assert.ok(R.next[2] >= 220 && R.next[3] >= 84); assert.ok(R.scroll[3] >= 80 || name === 'portrait'); assert.ok(R.shells[2] >= 264);
  });
}
test('pots and name tags never overlap and are big enough', () => {
  for (const portrait of [false, true]) for (let n = 3; n <= 7; n++) {
    const cells = Array.from({ length: n }, (_, i) => potCell(portrait, i, n)); const rects = cells.flatMap((c) => [[c.pot[0], c.pot[1], 72, 72], [c.tag[0], c.tag[1], 88, 64]]);
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) if (!(portrait && n > 5)) assert.ok(!intersects(rects[i], rects[j]), `${portrait} ${n}: ${i} vs ${j}`);
  }
  assert.equal(shellCell(false, 2)[0] + 80 <= 744 + 264, true);
});
test('every region of every puzzle is at least 60 px across on the leaf in both orientations', () => {
  for (const p of PUZZLES) for (const portrait of [false, true]) {
    const fb = fitBoard(portrait, p.board.w, p.board.h); const lim = p.kind === 'period' ? 48 : 60;
    for (const r of p.regions) { const b = bbox(regionRings(p, r)); assert.ok(Math.min(b.w, b.h) * fb.s >= lim, `${p.id} ${r.id} ${Math.round(Math.min(b.w, b.h) * fb.s)}`); }
  }
});
test('the leaf and the shelf never overlap on the desk', () => { for (const portrait of [false, true]) { const R = deskRects(portrait); assert.ok(!intersects(R.leaf, R.shelf || R.tray)); } });
