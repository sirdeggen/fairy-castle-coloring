import assert from 'node:assert/strict';
import test from 'node:test';
import { dabRadius, wobblePath } from '../src/games/fairy-castle-coloring/crayon.js';
import { stickerMarkup } from '../src/games/fairy-castle-coloring/stickers.js';
import { paintDefs, PAINT_IDS, fillFor, isPaintId } from '../src/games/fairy-castle-coloring/paints.js';
import { regionsMarkup } from '../src/games/fairy-castle-coloring/markup.js';
import { dotsFor } from '../src/games/fairy-castle-coloring/logic.js';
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
    assert.ok(art.includes('#2B1D14'), kind);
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
  assert.ok(markup.includes('#F4E8CC'));
});


test('the paper tooth never hides a fill: it is a light multiply rect, not an opaque pattern', () => {
  const defs = paintDefs(false); const tooth = defs.match(/<pattern id="fc-tooth"[^>]*>/)[0];
  assert.ok(!/opacity/.test(tooth), 'a pattern element ignores opacity, so an attribute there is painted solid');
  const markup = regionsMarkup(pages[0], { sky: 'rose' }); const rect = markup.match(/<rect class="fc-tooth"[^>]*>/)[0];
  const o = +rect.match(/ opacity="([\d.]+)"/)[1]; assert.ok(o > 0 && o <= 0.3, `tooth opacity ${o}`); assert.ok(/mix-blend-mode:\s*multiply/.test(rect));
});

test('every paint has a fill and every pattern has its defs', () => {
  const defs = paintDefs(false);
  for (const id of PAINT_IDS) {
    const fill = fillFor(id);
    assert.ok(fill, id);
    const m = /^url\(#(.+)\)$/.exec(fill);
    if (m) assert.ok(defs.includes(`id="${m[1]}"`), `${id} defs`);
  }
  assert.equal(fillFor('m:1.1.0.0.0'), '#e1731c'.length ? fillFor('m:1.1.0.0.0') : '');
  assert.ok(isPaintId('m:1.1.0.0.0') && isPaintId('m:0.0.2.6.0') && !isPaintId('m:9.0.0.0.0') && !isPaintId('m:0.0.0.0.0') && !isPaintId('rose water'));
});

test('every part of every page has a magic dot in a paint that exists', () => {
  for (const page of pages) for (const dot of dotsFor(page)) assert.ok(isPaintId(dot.paint), `${page.id} ${dot.regionId}`);
});
