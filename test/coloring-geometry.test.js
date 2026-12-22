import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DOT,
  FRAME,
  brushedRegions,
  compilePage,
  faceBoxes,
  ownerGrid,
  parsePath,
  reachableCounts,
  regionAnchors,
  regionAt,
  topRegionAt,
  visibleCounts,
} from '../src/games/fairy-castle-coloring/geometry.js';
import { pages } from '../src/games/fairy-castle-coloring/pages.js';

const byId = (id) => pages.find((page) => page.id === id);
const lint = new Map(pages.map((page) => [page.id, { visible: visibleCounts(page, 10), reach: reachableCounts(page, 10, 12) }]));

test('the path reader follows the commands the pictures use', () => {
  const [square] = parsePath('M 0 0 H 10 V 10 L 0 10 Z');
  assert.deepEqual(square, [0, 0, 10, 0, 10, 10, 0, 10]);
  const [curve] = parsePath('M 0 0 C 0 10 10 10 10 0 Q 5 -5 0 0 Z');
  assert.ok(curve.length > 20);
  const [rel] = parsePath('m 10 10 l 5 0 v 5 h -5 z');
  assert.deepEqual(rel, [10, 10, 15, 10, 15, 15, 10, 15]);
  assert.throws(() => parsePath('M 0 0 A 5 5 0 0 1 10 10'));
});

test('every part of every picture can be seen and tapped', () => {
  for (const page of pages) {
    const { visible, reach } = lint.get(page.id);
    for (const region of page.regions) {
      if (region.optional) continue;
      const where = `${page.id}/${region.id}`;
      assert.ok((visible[region.id] || 0) >= 8, `${where} is hidden (${visible[region.id] || 0} visible samples)`);
      assert.ok((reach[region.id] || 0) >= 20, `${where} is hard to tap (${reach[region.id] || 0} samples)`);
    }
  }
});

test('sky, hills, water and sand are easy to paint', () => {
  for (const page of pages) {
    const { visible, reach } = lint.get(page.id);
    const backdrops = page.regions.filter((region) => region.backdrop);
    assert.ok(backdrops.length >= 1, `${page.id} has no backdrop`);
    for (const region of backdrops) {
      const share = (reach[region.id] || 0) / (visible[region.id] || 1);
      assert.ok(share >= 0.6, `${page.id}/${region.id} paints only ${Math.round(share * 100)}% of its taps`);
    }
  }
});

test('no part of a picture sits outside the paper', () => {
  for (const page of pages) {
    for (const region of page.regions) {
      const { visible } = lint.get(page.id);
      if (region.optional) continue;
      assert.ok(visible[region.id] > 0, `${page.id}/${region.id} is off the page`);
    }
  }
});

test('a tap paints what the finger is on', () => {
  const castle = byId('castle');
  assert.equal(regionAt(castle, 200, 730), 'hill');
  assert.equal(regionAt(castle, 40, 520), 'sky');
  assert.equal(regionAt(castle, 304, 468), 'winL');
  // Right beside a tower wall the outline magnet still helps.
  assert.equal(regionAt(castle, 206, 560), 'towerL');
  const palace = byId('palace');
  assert.equal(regionAt(palace, 500, 700), 'sand');
  assert.equal(regionAt(palace, 590, 705), 'shell');
  // Taps just outside the paper edge still land on the picture.
  assert.equal(regionAt(palace, -20, 400), 'water');
});

test('each part has a comfy spot inside what can be seen of it', () => {
  for (const page of pages) {
    const anchors = regionAnchors(page);
    for (const region of page.regions) {
      if (region.optional) continue;
      const spot = anchors[region.id];
      assert.ok(spot, `${page.id}/${region.id} has no spot`);
      assert.ok(spot.x >= 0 && spot.x <= FRAME.w && spot.y >= 0 && spot.y <= FRAME.h);
      assert.equal(topRegionAt(page, spot.x, spot.y)?.id, region.id, `${page.id}/${region.id} spot is covered`);
      assert.equal(regionAt(page, spot.x, spot.y), region.id, `${page.id}/${region.id} spot paints something else`);
    }
  }
});

test('the fast visibility grid agrees with the point test everywhere', () => {
  for (const page of pages) {
    const { owner, cols, rows } = ownerGrid(page, 10);
    let differ = 0;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const top = topRegionAt(page, c * 10 + 5, r * 10 + 5);
        if ((top ? top.index : -1) !== owner[r * cols + c]) differ += 1;
      }
    }
    assert.equal(differ, 0, `${page.id} differs in ${differ} cells`);
  }
});

test('every magic dot is drawn inside the part it paints', () => {
  for (const page of pages) {
    const anchors = regionAnchors(page);
    for (const region of page.regions) {
      if (region.optional) continue;
      const spot = anchors[region.id];
      const outer = spot.r + DOT.halo;
      assert.ok(spot.r >= DOT.min && spot.r <= DOT.max, `${page.id}/${region.id} dot size ${spot.r}`);
      let own = 0;
      let all = 0;
      for (let dy = -outer; dy <= outer; dy += 1.5) {
        for (let dx = -outer; dx <= outer; dx += 1.5) {
          if (dx * dx + dy * dy > outer * outer) continue;
          all += 1;
          if (regionAt(page, spot.x + dx, spot.y + dy) === region.id) own += 1;
        }
      }
      assert.ok(own / all >= 0.9, `${page.id}/${region.id} dot paints its own part from only ${Math.round((own / all) * 100)}% of its disc`);
    }
  }
});

test('magic dots never overlap each other', () => {
  for (const page of pages) {
    const anchors = regionAnchors(page);
    const spots = page.regions.filter((region) => !region.optional).map((region) => [region.id, anchors[region.id]]);
    for (let i = 0; i < spots.length; i += 1) {
      for (let j = i + 1; j < spots.length; j += 1) {
        const [idA, a] = spots[i];
        const [idB, b] = spots[j];
        const apart = Math.hypot(a.x - b.x, a.y - b.y);
        assert.ok(apart >= a.r + b.r + 2 * DOT.halo, `${page.id} dots ${idA} and ${idB} overlap`);
      }
    }
  }
});

test('magic dots keep off the friendly faces', () => {
  for (const page of pages) {
    const anchors = regionAnchors(page);
    const boxes = faceBoxes(page, 0);
    for (const region of page.regions) {
      if (region.optional || page.dotAt?.[region.id]) continue;
      const spot = anchors[region.id];
      for (const box of boxes) {
        const inside = spot.x >= box[0] && spot.x <= box[2] && spot.y >= box[1] && spot.y <= box[3];
        assert.equal(inside, false, `${page.id}/${region.id} dot sits on a face`);
      }
    }
  }
});

// Windows are meant to win taps all around them on their towers.
const GENEROUS = new Set(['castle/winL', 'castle/winR', 'castle/heartWin', 'palace/winL', 'palace/winR', 'palace/winC']);

test('small parts\' tap circles leave their neighbours paintable', () => {
  for (const page of pages) {
    const { regions } = compilePage(page);
    const { owner, cols, rows } = ownerGrid(page, 10);
    const { visible } = lint.get(page.id);
    const taken = {};
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const index = owner[r * cols + c];
        if (index < 0 || regions[index].backdrop) continue;
        const got = regionAt(page, c * 10 + 5, r * 10 + 5);
        if (got === regions[index].id || GENEROUS.has(`${page.id}/${got}`)) continue;
        const key = `${got} over ${regions[index].id}`;
        taken[key] = (taken[key] || 0) + 1;
      }
    }
    for (const [key, count] of Object.entries(taken)) {
      const victim = key.split(' over ')[1];
      assert.ok(count <= visible[victim] * 0.1, `${page.id}: ${key} takes ${count} of ${visible[victim]} samples`);
    }
  }
});

test('the owl\'s tummy paints the tummy, not its feet', () => {
  const owl = byId('owl');
  assert.equal(regionAt(owl, 530, 400), 'belly');
  assert.equal(regionAt(owl, 544, 440), 'feet');
});

test('brush paint that covers most of a part counts as painting it', () => {
  const castle = byId('castle');
  const scrub = [];
  for (let y = 150; y <= 750; y += 30) scrub.push(0, y, 1000, y);
  const strokes = [{ paint: 'rose', size: 'l', pts: scrub }];
  const all = brushedRegions(castle, strokes);
  assert.ok(all.includes('sky') && all.includes('wall') && all.includes('hill'));
  // A small dab does not count, and paper rubs paint out again.
  assert.deepEqual(brushedRegions(castle, [{ paint: 'rose', size: 's', pts: [500, 600] }]), []);
  const rubbed = brushedRegions(castle, [...strokes, { paint: 'paper', size: 'l', pts: scrub }]);
  assert.deepEqual(rubbed, []);
  assert.deepEqual(brushedRegions(castle, []), []);
});
