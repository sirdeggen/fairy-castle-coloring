import assert from 'node:assert/strict';
import test from 'node:test';
import { dabRadius, wobblePath } from '../src/games/fairy-castle-coloring/crayon.js';
import { stickerMarkup } from '../src/games/fairy-castle-coloring/stickers.js';
import { createTable } from '../src/games/fairy-castle-coloring/table.js';
import { paintDefs } from '../src/games/fairy-castle-coloring/paints.js';
import { regionsMarkup } from '../src/games/fairy-castle-coloring/markup.js';
import { pages } from '../src/games/fairy-castle-coloring/pages.js';

test('a crayon stroke keeps its ends and is not a ruler line', () => {
  const pts = [0, 0, 20, 0, 40, 0, 60, 2];
  const once = wobblePath(pts, 2.2).slice();
  const twice = wobblePath(pts, 2.2).slice();
  assert.deepEqual(once.slice(0, 2), [0, 0]);
  assert.deepEqual(once.slice(-2), [60, 2]);
  assert.deepEqual(once, twice);
  assert.ok(once[2] !== 20 || once[3] !== 0);
});

test('a crayon dab is uneven and stable', () => {
  const a = dabRadius(12, 40, 30, 1);
  const b = dabRadius(12, 40, 30, 1);
  const c = dabRadius(12, 40, 30, 4);
  assert.equal(a, b);
  assert.ok(a > 20 && a < 36);
  assert.notEqual(a, c);
});

test('stickers carry a shadow and walnut ink', () => {
  for (const kind of ['star', 'heart', 'crown', 'unicorn']) {
    const art = stickerMarkup(kind);
    assert.ok(art.includes('#5E4632'), kind);
    assert.ok(art.includes('<ellipse'), kind);
  }
});

test('fills sit on textured paper', () => {
  const defs = paintDefs(false);
  assert.ok(defs.includes('id="fc-paper"'));
  assert.ok(defs.includes('id="fc-tooth"'));
  const page = pages[0];
  const markup = regionsMarkup(page, { sky: 'rose' });
  assert.ok(markup.includes('url(#fc-paper)'));
  assert.ok(markup.includes('url(#fc-tooth)'));
  assert.ok(markup.includes('#F5EFE4'));
});

test('a dropped sticker falls onto the spot it was let go', () => {
  const table = createTable();
  const drop = table.drop({ x: 400, y: 320, angle: 0.1, vx: 40, vy: 80 });
  let resting = null;
  for (let i = 0; i < 200 && !resting?.resting; i += 1) {
    table.step(1000 / 60);
    resting = table.sample(drop);
  }
  assert.equal(resting.resting, true);
  assert.ok(Math.abs(resting.x - 400) < 48, `x ${resting.x}`);
  assert.ok(Math.abs(resting.y - 320) < 24, `y ${resting.y}`);
  table.destroy();
});
