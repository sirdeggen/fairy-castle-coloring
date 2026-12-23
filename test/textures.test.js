import test from 'node:test';
import assert from 'node:assert/strict';
import { noiseField, fbm, mulberry } from '../src/games/fairy-castle-coloring/art/textures.js';

test('the noise tiles: the column after the last equals the first', () => {
  for (const cell of [128, 64, 32, 16, 8, 4]) {
    const f = noiseField(256, cell, 3);
    for (let y = 0; y < 256; y += 17) { assert.ok(Math.abs(f(0, y) - f(256 - 1e-9, y)) < 1e-3, `x wraps at ${cell}`); assert.ok(Math.abs(f(y, 0) - f(y, 256 - 1e-9)) < 1e-3, `y wraps at ${cell}`); }
  }
  const g = fbm(256, 11); assert.ok(g(3, 4) >= 0 && g(3, 4) <= 1);
});
test('the seeded random is repeatable', () => { const a = mulberry(7), b = mulberry(7); for (let i = 0; i < 5; i++) assert.equal(a(), b()); });
