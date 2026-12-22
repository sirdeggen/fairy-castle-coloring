import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addSticker,
  addStroke,
  addStrokes,
  blankPage,
  dotsFor,
  dotsRemaining,
  fitBudget,
  justFinished,
  magicUnlocked,
  pageProgress,
  paintRegion,
  pipsFor,
  pushHistory,
  sanitizeStore,
  settleDone,
  simplifyPts,
  soundForPaint,
  storeToSave,
  undoHistory,
  unpaintedRegions,
  LIMITS,
} from '../src/games/fairy-castle-coloring/logic.js';
import { BOOKS, bookOf } from '../src/games/fairy-castle-coloring/books.js';
import { pages } from '../src/games/fairy-castle-coloring/pages.js';
import { MAGIC_IDS, PAINT_IDS, STICKERS, fillFor, paintDefs } from '../src/games/fairy-castle-coloring/paints.js';

test('a fill can be undone back to the blank page', () => {
  const start = blankPage();
  const painted = paintRegion(start, 'sky', 'rose');
  assert.equal(painted.changed, true);
  assert.equal(painted.page.fills.sky, 'rose');
  const history = pushHistory([], start);
  const undone = undoHistory(history);
  assert.equal(undone.changed, true);
  assert.deepEqual(undone.page.fills, {});
});

test('painting the same color twice does not count as a change', () => {
  const once = paintRegion(blankPage(), 'sky', 'mint');
  const twice = paintRegion(once.page, 'sky', 'mint');
  assert.equal(twice.changed, false);
  assert.equal(twice.page, once.page);
});

test('strokes and stickers stay within the saved caps', () => {
  let page = blankPage();
  for (let i = 0; i < LIMITS.strokes + 4; i += 1) {
    page = addStroke(page, { paint: 'sky', size: 'm', pts: [i, i, i + 1, i + 2] });
  }
  assert.equal(page.strokes.length, LIMITS.strokes);
  assert.equal(page.strokes[0].pts[0], 4);
  for (let i = 0; i < LIMITS.stickers + 3; i += 1) {
    page = addSticker(page, { kind: 'star', x: i, y: 10, rot: 0 });
  }
  assert.equal(page.stickers.length, LIMITS.stickers);
  assert.equal(page.stickers[0].x, 3);
});

test('saved pictures ignore broken storage', () => {
  const clean = sanitizeStore(
    {
      pageId: 'unicorn',
      pages: {
        unicorn: {
          fills: { sky: 'rose', nope: 'nope', '': 'mint' },
          strokes: [
            { paint: 'glitter', size: 'l', pts: [1, 2, 3, 4] },
            { paint: 'rose', size: 'xl', pts: [1, 2] },
            { paint: 'rose', size: 's', pts: [1] },
          ],
          stickers: [
            { kind: 'crown', x: 20, y: 30, rot: 80 },
            { kind: 'logo', x: 1, y: 1, rot: 0 },
          ],
        },
        missing: { fills: { sky: 'rose' } },
      },
    },
    pages.map((item) => item.id),
  );
  assert.equal(clean.pageId, 'unicorn');
  assert.deepEqual(clean.pages.unicorn.fills, { sky: 'rose' });
  assert.equal(clean.pages.unicorn.strokes.length, 1);
  assert.equal(clean.pages.unicorn.stickers.length, 1);
  assert.equal(clean.pages.unicorn.stickers[0].rot, 35);
  assert.equal(clean.pages.castle, undefined);
  const empty = sanitizeStore('nope', ['castle']);
  assert.equal(empty.pageId, 'castle');
  assert.deepEqual(empty.pages, {});
});

test('coloring pages are original scenes with tappable regions', () => {
  assert.equal(pages.length, 18);
  assert.equal(pages[0].id, 'castle');
  assert.deepEqual(pages.slice(0, 6).map((page) => page.id), ['castle', 'unicorn', 'cafe', 'garden', 'palace', 'balloon']);
  const ids = new Set(pages.map((page) => page.id));
  assert.equal(ids.size, pages.length);
  assert.ok(ids.has('castle'));
  assert.ok(ids.has('unicorn'));
  assert.ok(ids.has('cafe'));
  assert.ok(ids.has('garden'));
  assert.ok(ids.has('palace'));
  for (const page of pages) {
    assert.equal(page.faces.includes('<'), true);
    assert.ok(page.faces.includes('fc-face'), `${page.id} needs a friendly face`);
    const seen = new Set();
    assert.ok(page.regions.length >= 8);
    for (const region of page.regions) {
      assert.equal(seen.has(region.id), false);
      seen.add(region.id);
      assert.match(region.id, /^[a-zA-Z][a-zA-Z0-9]{0,23}$/);
      const parts = region.parts || [{ tag: region.tag, attrs: region.attrs }];
      for (const part of parts) {
        assert.ok(part.tag);
        assert.equal(JSON.stringify(part.attrs).includes('NaN'), false);
        assert.equal(JSON.stringify(part.attrs).includes('undefined'), false);
      }
    }
  }
});

function seeded(seed) {
  let value = seed >>> 0;
  return () => {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function wobbly(rand, count) {
  const pts = [];
  let x = 500;
  let y = 375;
  for (let i = 0; i < count; i += 1) {
    x = Math.round(Math.max(0, Math.min(1000, x + rand() * 40 - 20)));
    y = Math.round(Math.max(0, Math.min(750, y + rand() * 40 - 20)));
    pts.push(x, y);
  }
  return pts;
}

test('smoothing keeps the ends of a stroke and drops straight-line points', () => {
  const line = [];
  for (let i = 0; i < 100; i += 1) line.push(i * 5, 300);
  assert.deepEqual(simplifyPts(line, 2.5), [0, 300, 495, 300]);
  const zig = [0, 0, 50, 40, 100, 0];
  assert.deepEqual(simplifyPts(zig, 2.5), zig);
  assert.deepEqual(simplifyPts([4, 4], 2.5), [4, 4]);
});

test('a busy page smooths old strokes instead of losing them', () => {
  const rand = seeded(7);
  let page = blankPage();
  for (let i = 0; i < 60; i += 1) {
    page = addStroke(page, { paint: 'rose', size: 'm', pts: wobbly(rand, LIMITS.points) });
  }
  const total = page.strokes.reduce((sum, stroke) => sum + stroke.pts.length / 2, 0);
  assert.equal(page.strokes.length, 60);
  assert.ok(total <= LIMITS.pagePoints);
  assert.equal(page.strokes[59].pts.length, LIMITS.points * 2);
  for (const stroke of page.strokes) {
    assert.ok(stroke.pts.length >= 4);
  }
  assert.deepEqual(fitBudget(page.strokes), page.strokes);
});

test('saving and loading keep exactly the same strokes', () => {
  const rand = seeded(11);
  let page = blankPage();
  for (let i = 0; i < 70; i += 1) {
    page = addStroke(page, { paint: 'mint', size: 's', pts: wobbly(rand, 120) });
  }
  const loaded = sanitizeStore(JSON.parse(JSON.stringify({ pageId: 'castle', pages: { castle: page } })), ['castle']);
  assert.deepEqual(loaded.pages.castle.strokes, page.strokes);
  const oversized = [];
  for (let i = 0; i < 80; i += 1) oversized.push({ paint: 'sky', size: 'l', pts: wobbly(rand, 150) });
  const fromDisk = sanitizeStore({ pages: { castle: { strokes: oversized } } }, ['castle']);
  assert.deepEqual(fromDisk.pages.castle.strokes, fitBudget(fromDisk.pages.castle.strokes));
  assert.deepEqual(fromDisk.pages.castle.strokes, addStrokes(blankPage(), oversized).strokes);
});

test('one long scribble arrives in pieces and undoes in one step', () => {
  const start = blankPage();
  const pieces = [
    { paint: 'rose', size: 'l', pts: [0, 0, 10, 10] },
    { paint: 'rose', size: 'l', pts: [10, 10, 20, 30] },
    { paint: 'rose', size: 'l', pts: [20, 30, 40, 30] },
  ];
  const next = addStrokes(start, pieces);
  assert.equal(next.strokes.length, 3);
  const history = pushHistory([], start);
  const undone = undoHistory(history);
  assert.deepEqual(undone.page.strokes, []);
  assert.equal(undone.history.length, 0);
});

test('the old pictures keep every part a saved picture may have painted', () => {
  const expected = {
    castle: 'sky sun cloudL cloudR wall towerL towerR towerC roofL roofR roofC door winL winR heartWin flag hill path bushL bushR flowerL flowerR leaves wingL wingR dress skin hair star',
    unicorn: 'sky sun cloud band1 band2 band3 band4 band5 hill tail legs hooves body neck mane head snout ear horn flowerL flowerR leaves wingL wingR',
    cafe: 'sky sun cloud walls roof chimney stripe1 stripe2 stripe3 stripe4 sign window door hill table leg wrapper frost cherry tail kitBody kitHead box pansies',
    garden: 'sky sun cloud band1 band2 band3 band4 band5 hill stem cap bush flowerA flowerB flowerC leaves flyL flyR fly2L fly2R',
    palace: 'water hall towerL towerR dome door winL winR winC sand coralL coralR weedL weedR fish1 fish2 seahorse star shell bubbles chest lid',
    balloon: 'sky sun cloudL cloudR gore1 gore2 gore3 gore4 heart knot basket kitHead hill hill2 flowerL flowerR leaves bird1 bird2',
  };
  for (const [id, list] of Object.entries(expected)) {
    const page = pages.find((item) => item.id === id);
    assert.deepEqual(page.regions.map((region) => region.id), list.split(' '));
  }
});

test('three picture books hold every page exactly once', () => {
  assert.equal(BOOKS.length, 3);
  const seen = [];
  for (const book of BOOKS) {
    assert.equal(book.pageIds.length, 6);
    assert.ok(book.icon.includes('<svg'));
    seen.push(...book.pageIds);
  }
  assert.deepEqual([...seen].sort(), pages.map((page) => page.id).sort());
  assert.equal(bookOf('carousel').id, 'kingdom');
  assert.equal(bookOf('owl').id, 'friends');
  assert.equal(bookOf('icecream').id, 'magic');
  assert.equal(bookOf('nope').id, 'kingdom');
});

test('every part of every page has a magic dot in an everyday paint', () => {
  const everyday = new Set([...PAINT_IDS].filter((id) => !MAGIC_IDS.includes(id) && id !== 'paper'));
  for (const page of pages) {
    const dots = dotsFor(page);
    assert.equal(dots.length, page.regions.filter((region) => !region.optional).length, `${page.id} is missing dots`);
    for (const dot of dots) assert.ok(everyday.has(dot.paint), `${page.id}/${dot.regionId} dot ${dot.paint}`);
    for (const id of Object.keys(page.dots)) assert.ok(page.regions.some((region) => region.id === id), `${page.id} dot for ${id}`);
  }
});

test('a picture is finished when every part has paint', () => {
  const page = pages.find((item) => item.id === 'garden');
  const all = Object.fromEntries(page.regions.map((region) => [region.id, 'mint']));
  assert.deepEqual(pageProgress(page, {}), { painted: 0, total: page.regions.length, ratio: 0, done: false });
  assert.equal(pageProgress(page, all).done, true);
  const papered = { ...all, sky: 'paper' };
  assert.equal(pageProgress(page, papered).done, false);
  assert.deepEqual(unpaintedRegions(page, papered), ['sky']);
  assert.equal(pageProgress(page, { ...all, ghost: 'rose' }).painted, page.regions.length);
  assert.equal(justFinished(page, papered, all), true);
  assert.equal(justFinished(page, all, { ...all, sky: 'rose' }), false);
  assert.equal(justFinished(page, {}, papered), false);
  const withOptional = { ...page, regions: [...page.regions, { id: 'tiny', tag: 'circle', attrs: { cx: 1, cy: 1, r: 1 }, optional: true }] };
  assert.equal(pageProgress(withOptional, all).done, true);
});

test('magic dots stay until their own paint arrives, and wrong paint still counts', () => {
  const page = pages.find((item) => item.id === 'castle');
  const start = dotsRemaining(page, {});
  assert.equal(start.length, page.regions.length);
  const wrong = paintRegion(blankPage(), 'sky', 'rose').page;
  assert.equal(dotsRemaining(page, wrong.fills).length, start.length);
  assert.equal(pageProgress(page, wrong.fills).painted, 1);
  const right = paintRegion(wrong, 'sky', page.dots.sky).page;
  assert.equal(dotsRemaining(page, right.fills).length, start.length - 1);
});

test('progress pips fill gently and the last one waits for the finish', () => {
  assert.equal(pipsFor({ painted: 0, total: 20, ratio: 0, done: false }), 0);
  assert.equal(pipsFor({ painted: 1, total: 20, ratio: 0.05, done: false }), 1);
  assert.equal(pipsFor({ painted: 19, total: 20, ratio: 0.95, done: false }), 4);
  assert.equal(pipsFor({ painted: 20, total: 20, ratio: 1, done: true }), 5);
});

test('magic paints open two at a time then one per finished picture', () => {
  assert.deepEqual(magicUnlocked(0), MAGIC_IDS.slice(0, 2));
  let prev = magicUnlocked(0);
  for (let done = 1; done <= 20; done += 1) {
    const now = magicUnlocked(done);
    assert.deepEqual(now.slice(0, prev.length), prev);
    assert.ok(now.length <= MAGIC_IDS.length);
    prev = now;
  }
  assert.equal(magicUnlocked(18).length, 6);
  assert.deepEqual(magicUnlocked(-3), MAGIC_IDS.slice(0, 2));
  assert.deepEqual(magicUnlocked('junk'), MAGIC_IDS.slice(0, 2));
});

test('every paint has a fill and every pattern has its defs', () => {
  const defs = paintDefs(false) + paintDefs(false, '-t');
  for (const id of PAINT_IDS) {
    const fill = fillFor(id);
    assert.ok(fill.startsWith('#') || fill.startsWith('url(#fc-'), id);
    const ref = /url\(#(fc-[a-z]+)\)/.exec(fill);
    if (ref) {
      assert.ok(defs.includes(`id="${ref[1]}"`), ref[1]);
      assert.ok(defs.includes(`id="${ref[1]}-t"`), `${ref[1]}-t`);
    }
    assert.ok(['pop', 'chime', 'golden'].includes(soundForPaint(id)));
  }
  assert.equal(paintDefs(false).includes('<animate'), false);
  assert.equal(STICKERS.length, 9);
});

test('old saves load with friendly defaults and new fields survive a save', () => {
  const ids = pages.map((page) => page.id);
  const old = sanitizeStore({ pageId: 'palace', pages: { palace: { fills: { shell: 'rose' } } } }, ids, ['kingdom', 'friends', 'magic']);
  assert.equal(old.pageId, 'palace');
  assert.deepEqual(old.pages.palace.fills, { shell: 'rose' });
  assert.deepEqual(old.done, []);
  assert.deepEqual(old.dotted, []);
  assert.equal(old.dots, false);
  assert.equal(old.book, null);
  const messy = sanitizeStore({
    pageId: 'owl',
    done: ['owl', 'owl', 'nope', 7, null, 'castle'],
    dotted: 'castle',
    dots: 'yes',
    book: 'dragons',
    pages: {},
  }, ids, ['kingdom', 'friends', 'magic']);
  assert.deepEqual(messy.done, ['owl', 'castle']);
  assert.deepEqual(messy.dotted, []);
  assert.equal(messy.dots, false);
  assert.equal(messy.book, null);
  const saved = JSON.parse(JSON.stringify(storeToSave({ ...messy, dots: true, book: 'magic', dotted: ['owl'] })));
  const again = sanitizeStore(saved, ids, ['kingdom', 'friends', 'magic']);
  assert.deepEqual(again.done, ['owl', 'castle']);
  assert.deepEqual(again.dotted, ['owl']);
  assert.equal(again.dots, true);
  assert.equal(again.book, 'magic');
  assert.deepEqual(Object.keys(saved).sort(), ['book', 'done', 'dots', 'dotted', 'pageId', 'pages']);
});

test('a page far over budget drops its oldest strokes but keeps the newest', () => {
  const rand = seeded(23);
  const strokes = [];
  for (let i = 0; i < LIMITS.strokes; i += 1) {
    const pts = [];
    for (let k = 0; k < LIMITS.points; k += 1) pts.push(Math.round(rand() * 1000), Math.round(rand() * 750));
    strokes.push({ paint: 'rose', size: 'm', pts });
  }
  const kept = fitBudget(strokes);
  const total = kept.reduce((sum, stroke) => sum + stroke.pts.length / 2, 0);
  assert.ok(total <= LIMITS.pagePoints);
  assert.ok(kept.length < strokes.length);
  assert.deepEqual(kept[kept.length - 1], strokes[strokes.length - 1]);
  const loaded = sanitizeStore({ pages: { castle: { strokes } } }, ['castle']);
  assert.deepEqual(loaded.pages.castle.strokes, kept);
});

test('the Book remembers the shelf being browsed apart from the page being painted', () => {
  const ids = pages.map((page) => page.id);
  const store = sanitizeStore({ pageId: 'owl', book: 'magic', pages: {} }, ids, BOOKS.map((book) => book.id));
  assert.equal(store.pageId, 'owl');
  assert.equal(store.book, 'magic');
  const lost = sanitizeStore({ pageId: 'owl', book: 'nope', pages: {} }, ids, BOOKS.map((book) => book.id));
  assert.equal(lost.book, null);
  assert.equal(bookOf(lost.pageId).id, 'friends');
});

test('a picture finished in an old save earns its star when loaded', () => {
  const castle = pages.find((page) => page.id === 'castle');
  const fills = Object.fromEntries(castle.regions.map((region) => [region.id, 'rose']));
  const ids = pages.map((page) => page.id);
  const store = sanitizeStore({ pageId: 'castle', pages: { castle: { fills }, unicorn: { fills: { sky: 'rose' } } } }, ids);
  assert.deepEqual(store.done, []);
  assert.deepEqual(settleDone(store, pages), ['castle']);
  assert.deepEqual(store.done, ['castle']);
  assert.deepEqual(settleDone(store, pages), []);
  assert.deepEqual(magicUnlocked(store.done.length), MAGIC_IDS.slice(0, 3));
});

test('brushed parts count toward a finished picture', () => {
  const page = pages.find((item) => item.id === 'garden');
  const ids = page.regions.map((region) => region.id);
  const fills = Object.fromEntries(ids.slice(1).map((id) => [id, 'mint']));
  assert.equal(pageProgress(page, fills).done, false);
  assert.equal(pageProgress(page, fills, [ids[0]]).done, true);
  assert.deepEqual(unpaintedRegions(page, fills, [ids[0]]), []);
  assert.equal(justFinished(page, fills, fills, [], [ids[0]]), true);
  assert.equal(justFinished(page, fills, fills, [ids[0]]), false);
});
