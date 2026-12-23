import test from 'node:test';
import assert from 'node:assert/strict';
import { readSave, writeText, loadSave, storeSave, KEY, BACKUP_KEY } from '../src/games/fairy-castle-coloring/save.js';

const memory = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };

test('nothing saved is a new game', () => {
  const r = readSave(null); assert.equal(r.how, 'new'); assert.equal(r.save.story, false); assert.equal(r.save.chapter, 1); assert.equal(r.backup, null);
});
test('the gate payloads never throw and keep the broken text as a backup', () => {
  const a = readSave('{"v":99,"x":[1,'); assert.equal(a.how, 'unreadable'); assert.ok(a.backup);
  const b = readSave('{"v":2,"chapter":"zz","done":7,"progress":null}');
  assert.equal(b.how, 'v2'); assert.equal(b.save.chapter, 1); assert.deepEqual(b.save.done, []); assert.equal(b.save.progress, null);
  const c = readSave('[1,2]'); assert.equal(c.how, 'not an object'); assert.ok(c.backup);
  assert.equal(readSave('null').how, 'not an object');
});
test('a save from the future is kept as a backup and never used', () => {
  const r = readSave('{"v":99,"chapter":5,"done":["p01"]}'); assert.match(r.how, /unknown version 99/); assert.equal(r.save.chapter, 1); assert.ok(r.backup);
});
test('the old colouring save moves into free play with its fills kept', () => {
  const old = { pageId: 'palace', pages: { palace: { fills: { sky: 'sky', door: 'rose', wall: 'hearts', bad: 'nope', x: 'sunset' }, strokes: [{ paint: 'rainbow', size: 'm', pts: [1, 2, 3, 4] }, { paint: 'zzz', size: 'm', pts: [1, 2] }], stickers: [{ kind: 'crown', x: 10, y: 20, rot: 3 }, { kind: 'dragon', x: 1, y: 1, rot: 0 }] } }, done: ['castle', 'palace', 'nope'], dotted: ['castle'], dots: true, book: 'kingdom' };
  const r = readSave(JSON.stringify(old));
  assert.equal(r.how, 'migrated from colouring'); assert.ok(r.backup);
  assert.deepEqual(r.save.free.pages.palace.fills, { sky: 'sky', door: 'rose', wall: 'hearts', x: 'sunset' });
  assert.equal(r.save.free.pages.palace.strokes.length, 1); assert.equal(r.save.free.pages.palace.stickers.length, 1);
  assert.deepEqual(r.save.free.done, ['castle', 'palace']); assert.equal(r.save.free.pageId, 'palace'); assert.equal(r.save.story, false);
});
test('a mid-puzzle save round-trips and drops what is invalid', () => {
  const mid = { v: 2, chapter: 1, at: { scene: 'desk', chapter: 1, puzzle: 'p03' }, done: ['p01', 'p02'], works: { p01: { red: [1, 0, 0, 0, 0], gold: [0, 1, 0, 0, 0], blue: [0, 0, 1, 0, 0], bogus: [9] }, p02: { sky: [0, 0, 1, 2, 0], sun: [1, 1, 0, 0, 0], hill: [0, 1, 1, 0, 0] } }, progress: { puzzle: 'p03', state: { sky: [1, 0, 0, 3, 0], face: [1, 1, 1, 0, 0], wool: 'oops' }, shells: [[1, 1, 0, 0, 0], null, [2, 0, 0, 0, 0]], undo: [{ t: 'paint' }, { t: 'zap' }] }, choices: { spill: 'left', gold: 'nope' }, seen: { rituals: { lapis: 1 } } };
  const r = readSave(JSON.stringify(mid)); const s = r.save;
  assert.equal(s.story, true); assert.equal(s.progress.puzzle, 'p03'); assert.deepEqual(s.progress.state, { sky: [1, 0, 0, 3, 0], face: [1, 1, 1, 0, 0] });
  assert.equal(s.progress.undo.length, 1); assert.deepEqual(s.choices, { spill: 'left', gold: null, smudge: null });
  assert.deepEqual(Object.keys(s.works.p01).sort(), ['blue', 'gold', 'red']);
  const again = readSave(writeText(s)).save; assert.deepEqual({ ...again, story: 0 }, { ...s, story: 0 });
});
test('storage that throws never stops the game', () => {
  const bad = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); }, removeItem() { throw new Error('blocked'); } };
  assert.equal(loadSave(bad).chapter, 1); assert.equal(storeSave(loadSave(bad), bad), false);
});
test('loadSave stores the backup once, and writing uses the existing key', () => {
  const st = memory(); st.setItem(KEY, '{"v":99,"x":[1,');
  loadSave(st); assert.equal(st.getItem(BACKUP_KEY), '{"v":99,"x":[1,');
  st.setItem(KEY, '{"v":98'); loadSave(st); assert.equal(st.getItem(BACKUP_KEY), '{"v":99,"x":[1,', 'the first backup stays');
  assert.equal(KEY, 'sparkle-games:fairy-castle-coloring');
});

test('a retry of a finished puzzle is restored after a reload and the first answer is kept', () => {
  const first = { sky: [0, 0, 1, 2, 0], sun: [1, 1, 0, 0, 0], hill: [0, 1, 1, 0, 0] };
  const raw = { v: 2, chapter: 1, done: ['p01', 'p02'], works: { p01: { red: [1, 0, 0, 0, 0], gold: [0, 1, 0, 0, 0], blue: [0, 0, 1, 0, 0] }, p02: first }, delivered: [], progress: { puzzle: 'p02', state: { sun: [1, 0, 0, 0, 0] }, shells: [null, null, null], undo: [], brush: null }, at: { scene: 'desk', chapter: 1, puzzle: 'p02' } };
  const r = readSave(JSON.stringify(raw)).save;
  assert.equal(r.progress?.puzzle, 'p02'); assert.deepEqual(r.progress.state.sun, [1, 0, 0, 0, 0]); assert.deepEqual(r.works.p02, first);
});
