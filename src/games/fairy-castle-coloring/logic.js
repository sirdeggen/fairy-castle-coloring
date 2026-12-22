import { MAGIC_IDS, PAINT_IDS, SIZES, STICKER_IDS } from './paints.js';

export const LIMITS = {
  history: 30,
  strokes: 400,
  points: 160,
  pagePoints: 6000,
  stickers: 60,
};

const SIMPLIFY_STEPS = [2, 4, 8, 16];

const REGION_ID = /^[a-zA-Z][a-zA-Z0-9]{0,23}$/;

export function blankPage() {
  return { fills: {}, strokes: [], stickers: [] };
}

export function clonePage(page) {
  return {
    fills: { ...page.fills },
    strokes: page.strokes.map((stroke) => ({
      paint: stroke.paint,
      size: stroke.size,
      pts: stroke.pts.slice(),
    })),
    stickers: page.stickers.map((sticker) => ({ ...sticker })),
  };
}

export function paintRegion(page, regionId, paintId) {
  if (!REGION_ID.test(regionId) || !PAINT_IDS.has(paintId)) {
    return { page, changed: false };
  }
  const prev = page.fills[regionId] ?? null;
  if (prev === paintId) return { page, changed: false };
  const next = clonePage(page);
  next.fills[regionId] = paintId;
  return { page: next, changed: true };
}

export function addStroke(page, stroke) {
  return addStrokes(page, [stroke]);
}

/** One scribble can arrive as several chunks. They commit as one undo step. */
export function addStrokes(page, strokes) {
  const next = clonePage(page);
  for (const stroke of strokes) {
    if (!stroke || !stroke.pts || stroke.pts.length < 2) continue;
    next.strokes.push({
      paint: stroke.paint,
      size: stroke.size,
      pts: stroke.pts.slice(0, LIMITS.points * 2),
    });
  }
  next.strokes = fitBudget(next.strokes);
  return next;
}

export function addSticker(page, sticker) {
  const next = clonePage(page);
  next.stickers.push({ ...sticker });
  next.stickers = next.stickers.slice(-LIMITS.stickers);
  return next;
}

function perpDistance(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = Math.hypot(dx, dy);
  if (!len) return Math.hypot(px - ax, py - ay);
  return Math.abs(dy * px - dx * py + bx * ay - by * ax) / len;
}

/** Ramer-Douglas-Peucker on a flat [x, y, x, y, ...] list. Ends always stay. */
export function simplifyPts(pts, tolerance = 2.5) {
  const count = pts.length / 2;
  if (count <= 2) return pts.slice();
  const keep = new Uint8Array(count);
  keep[0] = 1;
  keep[count - 1] = 1;
  const stack = [[0, count - 1]];
  while (stack.length) {
    const [first, last] = stack.pop();
    let worst = 0;
    let at = -1;
    for (let i = first + 1; i < last; i += 1) {
      const d = perpDistance(pts[i * 2], pts[i * 2 + 1], pts[first * 2], pts[first * 2 + 1], pts[last * 2], pts[last * 2 + 1]);
      if (d > worst) {
        worst = d;
        at = i;
      }
    }
    if (at >= 0 && worst > tolerance) {
      keep[at] = 1;
      stack.push([first, at], [at, last]);
    }
  }
  const out = [];
  for (let i = 0; i < count; i += 1) {
    if (keep[i]) out.push(pts[i * 2], pts[i * 2 + 1]);
  }
  return out;
}

function pointCount(strokes) {
  let total = 0;
  for (const stroke of strokes) total += stroke.pts.length / 2;
  return total;
}

/**
 * Keeps a page's brush work inside the saved budget without losing strokes:
 * older strokes are smoothed a little more each pass, and only if that is
 * still not enough do the very oldest go. Saving and loading share this rule,
 * so a picture reloads exactly as it was painted.
 */
export function fitBudget(strokes) {
  let list = strokes.slice(-LIMITS.strokes);
  let total = pointCount(list);
  if (total <= LIMITS.pagePoints) return list;
  list = list.slice();
  for (const tolerance of SIMPLIFY_STEPS) {
    for (let i = 0; i < list.length - 1 && total > LIMITS.pagePoints; i += 1) {
      const before = list[i].pts.length / 2;
      const pts = simplifyPts(list[i].pts, tolerance);
      if (pts.length / 2 === before) continue;
      list[i] = { paint: list[i].paint, size: list[i].size, pts };
      total -= before - pts.length / 2;
    }
    if (total <= LIMITS.pagePoints) return list;
  }
  while (total > LIMITS.pagePoints && list.length > 1) {
    total -= list[0].pts.length / 2;
    list = list.slice(1);
  }
  return list;
}

export function pushHistory(history, page) {
  const stack = history.concat(clonePage(page));
  if (stack.length > LIMITS.history) stack.shift();
  return stack;
}

export function undoHistory(history) {
  if (!history.length) return { history, page: null, changed: false };
  const page = clonePage(history[history.length - 1]);
  return { history: history.slice(0, -1), page, changed: true };
}

function sanitizePoints(pts) {
  if (!Array.isArray(pts) || pts.length < 2 || pts.length % 2 !== 0) return null;
  const clean = [];
  const cap = Math.min(pts.length, LIMITS.points * 2);
  for (let i = 0; i < cap; i += 1) {
    const value = Number(pts[i]);
    if (!Number.isFinite(value)) return null;
    clean.push(Math.max(-80, Math.min(1100, Math.round(value))));
  }
  return clean;
}

function pageList(value, allowed) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id) => typeof id === 'string' && allowed.has(id)))];
}

/**
 * Everything read back from storage goes through here. Old saves only have
 * { pageId, pages }; the newer fields get friendly defaults.
 */
export function sanitizeStore(raw, pageIds, bookIds = []) {
  const pages = {};
  const allowed = new Set(pageIds);
  let pageId = pageIds[0] || 'castle';
  const store = { pageId, pages, done: [], dotted: [], dots: false, book: null };
  if (!raw || typeof raw !== 'object') return store;
  if (typeof raw.pageId === 'string' && allowed.has(raw.pageId)) pageId = raw.pageId;
  store.pageId = pageId;
  store.done = pageList(raw.done, allowed);
  store.dotted = pageList(raw.dotted, allowed);
  store.dots = raw.dots === true;
  if (typeof raw.book === 'string' && bookIds.includes(raw.book)) store.book = raw.book;
  const source = raw.pages && typeof raw.pages === 'object' ? raw.pages : {};
  for (const id of pageIds) {
    const page = source[id];
    if (!page || typeof page !== 'object') continue;
    const fills = {};
    if (page.fills && typeof page.fills === 'object') {
      for (const [regionId, paintId] of Object.entries(page.fills)) {
        if (REGION_ID.test(regionId) && PAINT_IDS.has(paintId)) fills[regionId] = paintId;
      }
    }
    const strokes = [];
    if (Array.isArray(page.strokes)) {
      for (const stroke of page.strokes) {
        if (!stroke || !PAINT_IDS.has(stroke.paint) || !SIZES.has(stroke.size)) continue;
        const pts = sanitizePoints(stroke.pts);
        if (!pts) continue;
        strokes.push({ paint: stroke.paint, size: stroke.size, pts });
      }
    }
    const stickers = [];
    if (Array.isArray(page.stickers)) {
      for (const sticker of page.stickers) {
        if (!sticker || !STICKER_IDS.has(sticker.kind)) continue;
        const x = Number(sticker.x);
        const y = Number(sticker.y);
        const rot = Number(sticker.rot);
        if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(rot)) continue;
        stickers.push({
          kind: sticker.kind,
          x: Math.max(0, Math.min(1000, x)),
          y: Math.max(0, Math.min(750, y)),
          rot: Math.max(-35, Math.min(35, rot)),
        });
      }
    }
    pages[id] = { fills, strokes: fitBudget(strokes), stickers: stickers.slice(-LIMITS.stickers) };
  }
  return store;
}

/** What save() writes. Keep in step with sanitizeStore. */
export function storeToSave(store) {
  return {
    pageId: store.pageId,
    pages: store.pages,
    done: store.done,
    dotted: store.dotted,
    dots: store.dots,
    book: store.book,
  };
}

export function isPainted(paintId) {
  return Boolean(paintId) && paintId !== 'paper';
}

/** The parts a picture needs for "finished" (tiny optional bits don't count). */
export function countableRegions(page) {
  return page.regions.filter((region) => !region.optional).map((region) => region.id);
}

/**
 * A part counts as painted when it has a fill, or when brush paint covers
 * most of it (`brushed`, from brushedRegions in geometry.js).
 */
export function pageProgress(page, fills = {}, brushed = []) {
  const ids = countableRegions(page);
  const brush = new Set(brushed);
  const painted = ids.filter((id) => isPainted(fills[id]) || brush.has(id)).length;
  const total = ids.length;
  return { painted, total, ratio: total ? painted / total : 0, done: total > 0 && painted === total };
}

/** True only on the change that turns a picture from not finished to finished. */
export function justFinished(page, prevFills, nextFills, prevBrushed = [], nextBrushed = prevBrushed) {
  return !pageProgress(page, prevFills, prevBrushed).done && pageProgress(page, nextFills, nextBrushed).done;
}

export function unpaintedRegions(page, fills = {}, brushed = []) {
  const brush = new Set(brushed);
  return countableRegions(page).filter((id) => !isPainted(fills[id]) && !brush.has(id));
}

/**
 * Pictures finished before stars existed (or in an older save) still earn
 * theirs: every page whose parts all have paint joins `done`. Returns the
 * page ids that were added.
 */
export function settleDone(store, pageList) {
  const added = [];
  for (const page of pageList) {
    const saved = store.pages[page.id];
    if (!saved || store.done.includes(page.id)) continue;
    if (pageProgress(page, saved.fills).done) added.push(page.id);
  }
  store.done.push(...added);
  return added;
}

/** Magic Dots: one suggested paint per part. */
export function dotsFor(page) {
  const dots = page.dots || {};
  return countableRegions(page)
    .filter((id) => PAINT_IDS.has(dots[id]))
    .map((id) => ({ regionId: id, paint: dots[id] }));
}

export function dotsRemaining(page, fills = {}) {
  return dotsFor(page).filter((dot) => fills[dot.regionId] !== dot.paint);
}

/** Two magic paints to start with, one more for every finished picture. */
export function magicUnlocked(doneCount) {
  const count = Math.max(0, Math.floor(Number(doneCount) || 0));
  return MAGIC_IDS.slice(0, Math.min(MAGIC_IDS.length, 2 + count));
}

/**
 * Filled progress pips. The first shows up with the first paint and the last
 * only when the picture is finished, so the row never looks done too early.
 */
export function pipsFor(progress, count = 5) {
  if (progress.done) return count;
  if (!progress.painted) return 0;
  return Math.min(count - 1, Math.max(1, Math.floor(progress.ratio * count)));
}

export function soundForPaint(paintId) {
  if (paintId === 'glitter') return 'chime';
  if (paintId === 'rainbow' || MAGIC_IDS.includes(paintId)) return 'golden';
  return 'pop';
}
