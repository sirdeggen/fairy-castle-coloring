import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PUZZLES } from '../src/games/fairy-castle-coloring/puzzles.js';
import { ids } from '../src/games/fairy-castle-coloring/rules.js';
import { parsePath } from '../src/games/fairy-castle-coloring/geometry.js';

const doc = fs.readFileSync(new URL('../docs/DESIGN.md', import.meta.url), 'utf8');
const block = doc.slice(doc.indexOf('<!-- puzzle-data:start -->'), doc.indexOf('<!-- puzzle-data:end -->')).replace(/```json|```|<!--.*-->/g, '').trim();

test('puzzles.js is the block of DESIGN.md', () => {
  assert.deepEqual(PUZZLES, block.split('\n').filter(Boolean).map((l) => JSON.parse(l)));
});
test('ids are unique, six chapters of three, difficulty never falls inside a chapter', () => {
  assert.equal(new Set(PUZZLES.map((p) => p.id)).size, 18);
  for (let ch = 1; ch <= 6; ch++) {
    const list = PUZZLES.filter((p) => p.ch === ch); assert.equal(list.length, 3, `chapter ${ch}`);
    for (let i = 1; i < 3; i++) assert.ok(list[i].d >= list[i - 1].d);
  }
  const top = [1, 2, 3, 4, 5, 6].map((c) => Math.max(...PUZZLES.filter((p) => p.ch === c).map((p) => p.d)));
  assert.deepEqual(top, [3, 5, 6, 7, 7, 10]);
});
test('region ids are unique inside a puzzle and every shape parses', () => {
  for (const p of PUZZLES) {
    const rid = ids(p); assert.equal(new Set(rid).size, rid.length, p.id);
    for (const r of p.regions || []) for (const s of r.shapes || []) {
      if (s.t === 'path') assert.ok(parsePath(s.d).length, `${p.id} ${r.id}`);
      else assert.ok(['rect', 'circle', 'ellipse', 'poly'].includes(s.t));
    }
  }
});
test('every puzzle but p01 has two or more solutions (Try another way)', () => {
  for (const p of PUZZLES) assert.ok(p.id === 'p01' ? p.solutions === 1 : p.solutions >= 2, p.id);
});
test('every element named in the Book plan exists', () => {
  const elements = new Set(PUZZLES.map((p) => p.element));
  for (const e of ['banner', 'miniature', 'shield', 'border', 'initial', 'window', 'floor', 'map']) assert.ok(elements.has(e), e);
});
