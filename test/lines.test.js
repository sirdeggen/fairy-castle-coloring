import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LINES } from '../src/games/fairy-castle-coloring/lines.js';
import { PUZZLES } from '../src/games/fairy-castle-coloring/puzzles.js';
import { SPEAKERS } from '../src/voice/speakers.js';

const doc = fs.readFileSync(new URL('../docs/DESIGN.md', import.meta.url), 'utf8');
const rows = doc.slice(doc.indexOf('<!-- lines:start -->'), doc.indexOf('<!-- lines:end -->')).split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| id ') && !l.startsWith('|---'));

test('lines.js is the table of DESIGN.md', () => {
  const want = {}; for (const r of rows) { const [id, who, text] = r.split('|').slice(1, 4).map((c) => c.trim()); want[id] = { who, text }; }
  assert.deepEqual(Object.fromEntries(Object.entries(LINES).map(([k, v]) => [k, { who: v.who, text: v.text }])), want);
});
test('at most 12 words, no ellipsis, every speaker is known', () => {
  for (const [id, l] of Object.entries(LINES)) {
    if (l.who === '-') continue;
    assert.ok(l.text.split(/\s+/).length <= 12, id); assert.ok(!/\.\.\.|\u2026/.test(l.text), id);
    assert.ok(l.who === 'narrator' || SPEAKERS.includes(l.who), `${id}: ${l.who}`);
  }
});
test('every puzzle has an ask line and a done line', () => {
  for (const p of PUZZLES) { assert.ok(LINES[`${p.id}.ask`], p.id); assert.ok(LINES[`${p.id}.done`], p.id); }
});
