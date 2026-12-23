import test from 'node:test';
import assert from 'node:assert/strict';
import { mixRGB, hex, toLab, dE, labOf } from '../src/games/fairy-castle-coloring/mix.js';

test('every pure pot is its swatch', () => {
  assert.equal(hex(mixRGB([1, 0, 0, 0, 0])), '#d9381e');
  assert.equal(hex(mixRGB([0, 1, 0, 0, 0])), '#e3ac1e');
  assert.equal(hex(mixRGB([0, 0, 1, 0, 0])), '#1f3fa8');
});
test('colour depends on the ratio, not the number of drops', () => {
  assert.deepEqual(mixRGB([1, 1, 0, 0, 0]), mixRGB([2, 2, 0, 0, 0]));
  assert.deepEqual(mixRGB([0, 1, 1, 0, 0]), mixRGB([3, 3, 3, 0, 0].map((x, i) => (i === 0 ? 0 : x))));
});
test('blue and yellow make green, red and blue make violet, chalk lightens, soot darkens', () => {
  const green = labOf([0, 1, 1, 0, 0]); assert.ok(green[1] < -10, 'green has a negative a*');
  const violet = labOf([1, 0, 1, 0, 0]); assert.ok(violet[1] > 10 && violet[2] < 5);
  assert.ok(labOf([0, 0, 1, 2, 0])[0] > labOf([0, 0, 1, 0, 0])[0] + 20);
  assert.ok(labOf([0, 1, 0, 0, 1])[0] < labOf([0, 1, 0, 0, 0])[0] - 10);
});
test('one drop more or less is usually seen as a different colour at tolerance 9', () => {
  const a = labOf([1, 1, 0, 0, 0]), b = labOf([2, 1, 0, 0, 0]);
  assert.ok(dE(a, b) > 9);
  assert.ok(dE(toLab([10, 20, 30]), toLab([10, 20, 30])) === 0);
});
