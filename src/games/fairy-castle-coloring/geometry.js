// Pure page geometry: the same shapes the SVG draws, flattened to polygons.
// Tap targeting at runtime and the page lint in the tests both use it.

import { BRUSH_WIDTH } from './paints.js';

export const FRAME = { w: 1000, h: 750 };

const CURVE_STEPS = 10;
const ROUND_STEPS = 32;
const CORNER_STEPS = 4;
const TOKEN = /[MLHVCQZmlhvcqz]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?|[^\s,]/g;
const ARGS = { M: 2, L: 2, H: 1, V: 1, C: 6, Q: 4, Z: 0 };

export function parsePath(d) {
  const tokens = String(d).match(TOKEN) || [];
  const rings = [];
  let ring = null;
  let x = 0;
  let y = 0;
  let startX = 0;
  let startY = 0;
  let cmd = '';
  let i = 0;
  const close = () => {
    if (ring && ring.length >= 6) rings.push(ring);
    ring = null;
  };
  const lineTo = (nx, ny) => {
    if (!ring) ring = [x, y];
    ring.push(nx, ny);
    x = nx;
    y = ny;
  };
  while (i < tokens.length) {
    const token = tokens[i];
    if (/^[A-Za-z]$/.test(token)) {
      if (!(token.toUpperCase() in ARGS)) throw new Error(`Unsupported path command ${token}`);
      cmd = token;
      i += 1;
      if (cmd === 'Z' || cmd === 'z') {
        close();
        x = startX;
        y = startY;
        continue;
      }
    } else if (!cmd) {
      throw new Error(`Path must start with a command: ${d}`);
    }
    const upper = cmd.toUpperCase();
    const rel = cmd !== upper;
    const count = ARGS[upper];
    const nums = [];
    for (let k = 0; k < count; k += 1) {
      const value = Number(tokens[i + k]);
      if (!Number.isFinite(value)) throw new Error(`Bad path number near ${tokens[i + k]} in ${d}`);
      nums.push(value);
    }
    i += count;
    const ox = rel ? x : 0;
    const oy = rel ? y : 0;
    if (upper === 'M') {
      close();
      x = nums[0] + ox;
      y = nums[1] + oy;
      startX = x;
      startY = y;
      ring = [x, y];
      cmd = rel ? 'l' : 'L';
    } else if (upper === 'L') {
      lineTo(nums[0] + ox, nums[1] + oy);
    } else if (upper === 'H') {
      lineTo(nums[0] + ox, y);
    } else if (upper === 'V') {
      lineTo(x, nums[0] + (rel ? y : 0));
    } else if (upper === 'C') {
      const [x1, y1, x2, y2, x3, y3] = [nums[0] + ox, nums[1] + oy, nums[2] + ox, nums[3] + oy, nums[4] + ox, nums[5] + oy];
      const x0 = x;
      const y0 = y;
      for (let s = 1; s <= CURVE_STEPS; s += 1) {
        const t = s / CURVE_STEPS;
        const u = 1 - t;
        lineTo(
          u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3,
          u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3,
        );
      }
    } else if (upper === 'Q') {
      const [x1, y1, x2, y2] = [nums[0] + ox, nums[1] + oy, nums[2] + ox, nums[3] + oy];
      const x0 = x;
      const y0 = y;
      for (let s = 1; s <= CURVE_STEPS; s += 1) {
        const t = s / CURVE_STEPS;
        const u = 1 - t;
        lineTo(u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2);
      }
    }
  }
  close();
  return rings;
}

function roundRing(cx, cy, rx, ry) {
  const ring = [];
  for (let s = 0; s < ROUND_STEPS; s += 1) {
    const a = (s / ROUND_STEPS) * Math.PI * 2;
    ring.push(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry);
  }
  return ring;
}

function rectRing(x, y, w, h, r) {
  if (!(r > 0)) return [x, y, x + w, y, x + w, y + h, x, y + h];
  const rr = Math.min(r, w / 2, h / 2);
  const corners = [
    [x + w - rr, y + rr, -Math.PI / 2],
    [x + w - rr, y + h - rr, 0],
    [x + rr, y + h - rr, Math.PI / 2],
    [x + rr, y + rr, Math.PI],
  ];
  const ring = [];
  for (const [cx, cy, start] of corners) {
    for (let s = 0; s <= CORNER_STEPS; s += 1) {
      const a = start + (s / CORNER_STEPS) * (Math.PI / 2);
      ring.push(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
  }
  return ring;
}

function rotateRings(rings, transform) {
  if (!transform) return rings;
  const match = /^\s*rotate\(\s*([-+\d.eE]+)(?:[\s,]+([-+\d.eE]+)[\s,]+([-+\d.eE]+))?\s*\)\s*$/.exec(transform);
  if (!match) throw new Error(`Unsupported transform ${transform}`);
  const a = (Number(match[1]) * Math.PI) / 180;
  const cx = Number(match[2] || 0);
  const cy = Number(match[3] || 0);
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  return rings.map((ring) => {
    const out = [];
    for (let k = 0; k < ring.length; k += 2) {
      const dx = ring[k] - cx;
      const dy = ring[k + 1] - cy;
      out.push(cx + dx * cos - dy * sin, cy + dx * sin + dy * cos);
    }
    return out;
  });
}

export function partRings(part) {
  const a = part.attrs || {};
  let rings;
  if (part.tag === 'rect') {
    rings = [rectRing(Number(a.x) || 0, Number(a.y) || 0, Number(a.width), Number(a.height), Number(a.rx) || 0)];
  } else if (part.tag === 'circle') {
    rings = [roundRing(Number(a.cx), Number(a.cy), Number(a.r), Number(a.r))];
  } else if (part.tag === 'ellipse') {
    rings = [roundRing(Number(a.cx), Number(a.cy), Number(a.rx), Number(a.ry))];
  } else if (part.tag === 'polygon') {
    const nums = String(a.points).trim().split(/[\s,]+/).map(Number);
    if (nums.length < 6 || nums.length % 2 || nums.some((n) => !Number.isFinite(n))) {
      throw new Error(`Bad polygon ${a.points}`);
    }
    rings = [nums];
  } else if (part.tag === 'path') {
    rings = parsePath(a.d);
  } else {
    throw new Error(`Unsupported shape ${part.tag}`);
  }
  for (const ring of rings) {
    if (ring.some((n) => !Number.isFinite(n))) throw new Error(`Shape has a bad number: ${JSON.stringify(a)}`);
  }
  return rotateRings(rings, a.transform);
}

function boxOf(rings) {
  const box = [Infinity, Infinity, -Infinity, -Infinity];
  for (const ring of rings) {
    for (let k = 0; k < ring.length; k += 2) {
      if (ring[k] < box[0]) box[0] = ring[k];
      if (ring[k + 1] < box[1]) box[1] = ring[k + 1];
      if (ring[k] > box[2]) box[2] = ring[k];
      if (ring[k + 1] > box[3]) box[3] = ring[k + 1];
    }
  }
  return box;
}

export function regionParts(region) {
  return region.parts || [{ tag: region.tag, attrs: region.attrs }];
}

export function hitCircles(region) {
  if (region.hit) return Array.isArray(region.hit) ? region.hit : [region.hit];
  if (!region.small) return [];
  const circles = [];
  for (const part of regionParts(region)) {
    if (part.tag !== 'circle' && part.tag !== 'ellipse') continue;
    const pad = Math.max(Number(part.attrs.r) || 0, Number(part.attrs.rx) || 0, 24) + 18;
    circles.push({ cx: Number(part.attrs.cx), cy: Number(part.attrs.cy), r: pad });
  }
  return circles;
}

const compiled = new WeakMap();

export function compilePage(page) {
  const cached = compiled.get(page);
  if (cached) return cached;
  const regions = page.regions.map((region, index) => {
    const parts = regionParts(region).map((part) => {
      const rings = partRings(part);
      return { rings, box: boxOf(rings) };
    });
    return {
      id: region.id,
      index,
      backdrop: Boolean(region.backdrop),
      optional: Boolean(region.optional),
      parts,
      box: boxOf(parts.flatMap((part) => part.rings)),
      hits: hitCircles(region),
    };
  });
  const result = { page, regions, byId: new Map(regions.map((region) => [region.id, region])) };
  compiled.set(page, result);
  return result;
}

function winding(ring, x, y) {
  let wn = 0;
  const n = ring.length;
  for (let k = 0; k < n; k += 2) {
    const x0 = ring[k];
    const y0 = ring[k + 1];
    const x1 = ring[(k + 2) % n];
    const y1 = ring[(k + 3) % n];
    if (y0 <= y) {
      if (y1 > y && (x1 - x0) * (y - y0) - (x - x0) * (y1 - y0) > 0) wn += 1;
    } else if (y1 <= y && (x1 - x0) * (y - y0) - (x - x0) * (y1 - y0) < 0) {
      wn -= 1;
    }
  }
  return wn;
}

function inBox(box, x, y) {
  return x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3];
}

function partContains(part, x, y) {
  if (!inBox(part.box, x, y)) return false;
  let wn = 0;
  for (const ring of part.rings) wn += winding(ring, x, y);
  return wn !== 0;
}

export function shapeContains(shape, x, y) {
  if (!inBox(shape.box, x, y)) return false;
  return shape.parts.some((part) => partContains(part, x, y));
}

export function regionContains(page, regionId, x, y) {
  const shape = compilePage(page).byId.get(regionId);
  return Boolean(shape && shapeContains(shape, x, y));
}

/** The region whose paint is on top at a point (no hit circles, no magnet). */
export function topRegionAt(page, x, y) {
  const { regions } = compilePage(page);
  if (x < 0 || y < 0 || x > FRAME.w || y > FRAME.h) return null;
  for (let index = regions.length - 1; index >= 0; index -= 1) {
    if (shapeContains(regions[index], x, y)) return regions[index];
  }
  return null;
}

/**
 * The region a finger at (x, y) paints. Small parts keep their generous hit
 * circles. A tap on an open backdrop (sky, water, hill) goes to a foreground
 * shape only when that shape's outline is right beside the finger, so the
 * child paints what they see.
 */
export function regionAt(page, x, y, magnet = 12) {
  const { regions } = compilePage(page);
  const px = Math.min(FRAME.w - 0.5, Math.max(0.5, x));
  const py = Math.min(FRAME.h - 0.5, Math.max(0.5, y));
  const top = topRegionAt(page, px, py);
  for (let index = regions.length - 1; index >= 0; index -= 1) {
    const region = regions[index];
    if (top && !top.backdrop && top.index > region.index) continue;
    for (const circle of region.hits) {
      if (Math.hypot(px - circle.cx, py - circle.cy) <= circle.r) return region.id;
    }
  }
  if (top && !top.backdrop) return top.id;
  const step = Math.max(4, magnet / 2);
  for (let ring = step; ring <= magnet + 0.01; ring += step) {
    for (let k = 0; k < 8; k += 1) {
      const a = (k / 8) * Math.PI * 2;
      const near = topRegionAt(page, px + Math.cos(a) * ring, py + Math.sin(a) * ring);
      if (near && !near.backdrop) return near.id;
    }
  }
  return top ? top.id : null;
}

function gridFor(step) {
  const cols = Math.floor(FRAME.w / step);
  const rows = Math.floor(FRAME.h / step);
  return { cols, rows, step, at: (c, r) => [c * step + step / 2, r * step + step / 2] };
}

const gridCache = new WeakMap();

/**
 * Which region is on top at every grid cell centre, painted back to front one
 * scanline at a time (the same nonzero rule as topRegionAt, far fewer tests).
 * The result is shared per page and step, so callers must not change it.
 */
export function ownerGrid(page, step = 10) {
  let byStep = gridCache.get(page);
  if (!byStep) {
    byStep = new Map();
    gridCache.set(page, byStep);
  }
  if (!byStep.has(step)) byStep.set(step, buildOwnerGrid(page, step));
  return byStep.get(step);
}

function buildOwnerGrid(page, step) {
  const { regions } = compilePage(page);
  const { cols, rows } = gridFor(step);
  const owner = new Int16Array(cols * rows).fill(-1);
  const hits = [];
  for (const region of regions) {
    for (const part of region.parts) {
      const r0 = Math.max(0, Math.ceil((part.box[1] - step / 2) / step));
      const r1 = Math.min(rows - 1, Math.floor((part.box[3] - step / 2) / step));
      for (let r = r0; r <= r1; r += 1) {
        const y = r * step + step / 2;
        hits.length = 0;
        for (const ring of part.rings) {
          const n = ring.length;
          for (let k = 0; k < n; k += 2) {
            const x0 = ring[k];
            const y0 = ring[k + 1];
            const x1 = ring[(k + 2) % n];
            const y1 = ring[(k + 3) % n];
            if (y0 <= y && y1 > y) hits.push([x0 + ((y - y0) * (x1 - x0)) / (y1 - y0), 1]);
            else if (y1 <= y && y0 > y) hits.push([x0 + ((y - y0) * (x1 - x0)) / (y1 - y0), -1]);
          }
        }
        if (!hits.length) continue;
        hits.sort((a, b) => a[0] - b[0]);
        // Winding at x counts the crossings to its right, as the point test does.
        let wind = 0;
        for (const [, dir] of hits) wind += dir;
        let h = 0;
        const c0 = Math.max(0, Math.ceil((hits[0][0] - step / 2) / step));
        const c1 = Math.min(cols - 1, Math.floor((hits[hits.length - 1][0] - step / 2) / step));
        for (let c = c0; c <= c1; c += 1) {
          const x = c * step + step / 2;
          while (h < hits.length && hits[h][0] <= x) {
            wind -= hits[h][1];
            h += 1;
          }
          if (wind !== 0) owner[r * cols + c] = region.index;
        }
      }
    }
  }
  return { owner, cols, rows };
}

/** How many grid samples each region is the visible top shape for. */
export function visibleCounts(page, step = 10) {
  const { regions } = compilePage(page);
  const { owner } = ownerGrid(page, step);
  const counts = {};
  for (const index of owner) {
    if (index >= 0) counts[regions[index].id] = (counts[regions[index].id] || 0) + 1;
  }
  return counts;
}

/**
 * The parts brush paint has covered: most of what can be seen of the part
 * lies under a stroke. The newest stroke on a spot wins, so paper paint rubs
 * a part out again. Brush colouring then counts toward a finished picture.
 */
export function brushedRegions(page, strokes, { step = 10, share = 0.75 } = {}) {
  if (!strokes || !strokes.length) return [];
  const { regions } = compilePage(page);
  const { owner, cols, rows } = ownerGrid(page, step);
  const paint = new Uint8Array(cols * rows);
  for (const stroke of strokes) {
    const half = (BRUSH_WIDTH[stroke.size] || 0) / 2;
    const value = stroke.paint === 'paper' ? 2 : 1;
    const { pts } = stroke;
    const n = Math.floor(pts.length / 2);
    for (let j = 0; j < Math.max(1, n - 1); j += 1) {
      const k = Math.min(j + 1, n - 1);
      const ax = pts[j * 2];
      const ay = pts[j * 2 + 1];
      const dx = pts[k * 2] - ax;
      const dy = pts[k * 2 + 1] - ay;
      const len2 = dx * dx + dy * dy;
      const c0 = Math.max(0, Math.ceil((Math.min(ax, ax + dx) - half) / step - 0.5));
      const c1 = Math.min(cols - 1, Math.floor((Math.max(ax, ax + dx) + half) / step - 0.5));
      const r0 = Math.max(0, Math.ceil((Math.min(ay, ay + dy) - half) / step - 0.5));
      const r1 = Math.min(rows - 1, Math.floor((Math.max(ay, ay + dy) + half) / step - 0.5));
      for (let r = r0; r <= r1; r += 1) {
        const y = r * step + step / 2;
        for (let c = c0; c <= c1; c += 1) {
          const x = c * step + step / 2;
          let t = len2 ? ((x - ax) * dx + (y - ay) * dy) / len2 : 0;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const ex = ax + dx * t - x;
          const ey = ay + dy * t - y;
          if (ex * ex + ey * ey <= half * half) paint[r * cols + c] = value;
        }
      }
    }
  }
  const seen = new Uint32Array(regions.length);
  const covered = new Uint32Array(regions.length);
  for (let i = 0; i < owner.length; i += 1) {
    const index = owner[i];
    if (index < 0) continue;
    seen[index] += 1;
    if (paint[i] === 1) covered[index] += 1;
  }
  return regions
    .filter((region) => seen[region.index] && covered[region.index] >= share * seen[region.index])
    .map((region) => region.id);
}

/** How many grid samples a tap paints each region from. */
export function reachableCounts(page, step = 10, magnet = 12) {
  const counts = {};
  const grid = gridFor(step);
  for (let r = 0; r < grid.rows; r += 1) {
    for (let c = 0; c < grid.cols; c += 1) {
      const [x, y] = grid.at(c, r);
      const id = regionAt(page, x, y, magnet);
      if (id) counts[id] = (counts[id] || 0) + 1;
    }
  }
  return counts;
}

/** Magic Dot sizes, in picture units: the coloured disc, its white ring and the clear gap kept around it. */
export const DOT = { min: 9, max: 18, halo: 4, gap: 2 };

// The widest outline magnet a tap ever gets (see magnet() in game.js).
const MAGNET_MAX = 18;
// Past this much clear room a spot is comfy enough; nearer the middle wins.
const COMFY = 32;

/** The coloured disc radius for a dot with `room` units clear around its centre. */
export function dotRadius(room) {
  return Math.max(DOT.min, Math.min(DOT.max, Math.floor(room - DOT.halo - DOT.gap)));
}

function attrNumbers(tag) {
  const out = {};
  for (const [, key, value] of tag.matchAll(/([a-z]+)="([^"]*)"/g)) out[key] = Number(value);
  return out;
}

/**
 * The boxes the friendly faces' features cover (eyes, cheeks, smiles), read
 * from the page's face markup. Dots keep off them.
 */
export function faceBoxes(page, pad = 6) {
  const boxes = [];
  for (const [, inner] of String(page.faces || '').matchAll(/<g class="fc-face"[^>]*>([\s\S]*?)<\/g>/g)) {
    for (const [tag, kind] of inner.matchAll(/<(circle|ellipse|path)\b[^>]*>/g)) {
      const a = attrNumbers(tag);
      let box = null;
      if (kind === 'path') {
        const d = /\sd="([^"]*)"/.exec(tag);
        const nums = d ? (d[1].match(/-?\d+(?:\.\d+)?/g) || []).map(Number) : [];
        if (nums.length < 2) continue;
        box = [Infinity, Infinity, -Infinity, -Infinity];
        for (let k = 0; k + 1 < nums.length; k += 2) {
          box = [Math.min(box[0], nums[k]), Math.min(box[1], nums[k + 1]), Math.max(box[2], nums[k]), Math.max(box[3], nums[k + 1])];
        }
      } else {
        const rx = kind === 'circle' ? a.r : a.rx;
        const ry = kind === 'circle' ? a.r : a.ry;
        if (![a.cx, a.cy, rx, ry].every(Number.isFinite)) continue;
        box = [a.cx - rx, a.cy - ry, a.cx + rx, a.cy + ry];
      }
      boxes.push([box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad]);
    }
  }
  return boxes;
}

/**
 * Which region a tap at every grid cell centre paints: the visible owner,
 * then the small parts' hit circles, and open backdrop within the outline
 * magnet of a foreground shape marked -2 (it belongs to no part's dot).
 */
export function tapOwnerGrid(page, step = 5, magnet = MAGNET_MAX) {
  const { regions } = compilePage(page);
  const { owner, cols, rows } = ownerGrid(page, step);
  const tap = Int16Array.from(owner);
  const fore = (index) => index >= 0 && !regions[index].backdrop;
  const far = 1e6;
  const near = new Float64Array(cols * rows).fill(far);
  for (let i = 0; i < owner.length; i += 1) if (fore(owner[i])) near[i] = 0;
  chamfer(near, cols, rows);
  for (let i = 0; i < owner.length; i += 1) {
    if (!fore(owner[i]) && near[i] * step - step / 2 <= magnet) tap[i] = -2;
  }
  for (const region of regions) {
    for (const circle of region.hits) {
      const c0 = Math.max(0, Math.ceil((circle.cx - circle.r) / step - 0.5));
      const c1 = Math.min(cols - 1, Math.floor((circle.cx + circle.r) / step - 0.5));
      const r0 = Math.max(0, Math.ceil((circle.cy - circle.r) / step - 0.5));
      const r1 = Math.min(rows - 1, Math.floor((circle.cy + circle.r) / step - 0.5));
      for (let r = r0; r <= r1; r += 1) {
        for (let c = c0; c <= c1; c += 1) {
          const i = r * cols + c;
          const x = c * step + step / 2;
          const y = r * step + step / 2;
          if (Math.hypot(x - circle.cx, y - circle.cy) > circle.r) continue;
          if (fore(owner[i]) && owner[i] > region.index) continue;
          tap[i] = region.index;
        }
      }
    }
  }
  return { tap, cols, rows, step };
}

// Two-pass chamfer distance (in cells). With `label`, only cells of the same
// label pass distance along.
function chamfer(dist, cols, rows, label = null) {
  const diag = Math.SQRT2;
  const joins = (i, j) => !label || label[i] === label[j];
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const i = r * cols + c;
      let v = dist[i];
      if (v <= 1) continue;
      if (c > 0 && joins(i, i - 1)) v = Math.min(v, dist[i - 1] + 1);
      if (r > 0) {
        const j = i - cols;
        if (joins(i, j)) v = Math.min(v, dist[j] + 1);
        if (c > 0 && joins(i, j - 1)) v = Math.min(v, dist[j - 1] + diag);
        if (c < cols - 1 && joins(i, j + 1)) v = Math.min(v, dist[j + 1] + diag);
      }
      dist[i] = v;
    }
  }
  for (let r = rows - 1; r >= 0; r -= 1) {
    for (let c = cols - 1; c >= 0; c -= 1) {
      const i = r * cols + c;
      let v = dist[i];
      if (v <= 1) continue;
      if (c < cols - 1 && joins(i, i + 1)) v = Math.min(v, dist[i + 1] + 1);
      if (r < rows - 1) {
        const j = i + cols;
        if (joins(i, j)) v = Math.min(v, dist[j] + 1);
        if (c < cols - 1 && joins(i, j + 1)) v = Math.min(v, dist[j + 1] + diag);
        if (c > 0 && joins(i, j - 1)) v = Math.min(v, dist[j - 1] + diag);
      }
      dist[i] = v;
    }
  }
}

/**
 * Clear room (in units) around every grid cell: how far a finger can move
 * from its centre and still paint the same part. The paper's edge counts
 * as a border too.
 */
export function roomGrid(page, step = 5) {
  const { tap, cols, rows } = tapOwnerGrid(page, step);
  const far = 1e6;
  const dist = new Float64Array(cols * rows).fill(far);
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const i = r * cols + c;
      if (tap[i] < 0) {
        dist[i] = 0;
        continue;
      }
      const edge = r === 0 || c === 0 || r === rows - 1 || c === cols - 1;
      if (edge || tap[i - 1] !== tap[i] || tap[i + 1] !== tap[i] || tap[i - cols] !== tap[i] || tap[i + cols] !== tap[i]) {
        dist[i] = 1;
      }
    }
  }
  chamfer(dist, cols, rows, tap);
  const room = new Float64Array(cols * rows);
  for (let i = 0; i < room.length; i += 1) room[i] = tap[i] < 0 ? 0 : Math.max(step / 2, dist[i] * step - step / 2);
  return { tap, room, cols, rows, step };
}

const anchorCache = new WeakMap();

/**
 * One comfortable visible spot per region for its Magic Dot, well inside
 * what a tap paints, off the friendly faces and clear of the other dots.
 * `page.dotAt` places a spot by hand ([x, y] or [x, y, maxRoom]); its room
 * is still measured there. Returns { [regionId]: { x, y, room, r } }: room
 * is the clear radius and r the dot's coloured disc (drawn with a DOT.halo
 * white ring).
 */
export function regionAnchors(page, step = 5) {
  const cached = anchorCache.get(page);
  if (cached && cached.step === step) return cached.anchors;
  const { regions, byId } = compilePage(page);
  const { tap, room, cols, rows } = roomGrid(page, step);
  const { owner } = ownerGrid(page, step);
  const boxes = faceBoxes(page);
  const cells = regions.map(() => []);
  const clear = new Float64Array(tap.length);
  for (let i = 0; i < tap.length; i += 1) {
    const index = tap[i];
    // A dot sits on paint the child can see, not just inside a hit circle.
    if (index < 0 || owner[i] !== index) continue;
    const x = (i % cols) * step + step / 2;
    const y = Math.floor(i / cols) * step + step / 2;
    let value = room[i];
    for (const box of boxes) {
      const dx = Math.max(box[0] - x, 0, x - box[2]);
      const dy = Math.max(box[1] - y, 0, y - box[3]);
      if (dx < value && dy < value) value = Math.min(value, Math.sqrt(dx * dx + dy * dy));
    }
    clear[i] = value;
    cells[index].push(i);
  }
  const anchors = {};
  const placed = [];
  const place = (id, x, y, value) => {
    const r = dotRadius(value);
    anchors[id] = { x, y, room: Math.max(step / 2, value), r };
    placed.push([x, y, r + DOT.halo]);
  };
  for (const [id, spot] of Object.entries(page.dotAt || {})) {
    const region = byId.get(id);
    if (!region) continue;
    const c = Math.min(cols - 1, Math.max(0, Math.floor(spot[0] / step)));
    const r = Math.min(rows - 1, Math.max(0, Math.floor(spot[1] / step)));
    const i = r * cols + c;
    const measured = tap[i] === region.index ? room[i] : step / 2;
    place(id, spot[0], spot[1], spot[2] ? Math.min(spot[2], measured) : measured);
  }
  // Tight parts choose first; roomy ones then fit around them.
  const most = regions.map((region) => cells[region.index].reduce((top, i) => Math.max(top, clear[i]), 0));
  const order = regions.filter((region) => cells[region.index].length && !anchors[region.id]);
  order.sort((a, b) => most[a.index] - most[b.index] || a.index - b.index);
  for (const region of order) {
    const list = cells[region.index];
    let mx = 0;
    let my = 0;
    for (const i of list) {
      mx += (i % cols) * step + step / 2;
      my += Math.floor(i / cols) * step + step / 2;
    }
    mx /= list.length;
    my /= list.length;
    let best = null;
    for (const i of list) {
      if (best && Math.min(clear[i], COMFY) * 10000 < best.score) continue;
      const x = (i % cols) * step + step / 2;
      const y = Math.floor(i / cols) * step + step / 2;
      let value = clear[i];
      for (const [px, py, pr] of placed) {
        const gap = Math.sqrt((x - px) * (x - px) + (y - py) * (y - py)) - pr;
        if (gap < value) value = Math.max(0, gap);
      }
      const score = Math.min(value, COMFY) * 10000 - Math.sqrt((x - mx) * (x - mx) + (y - my) * (y - my));
      if (!best || score > best.score) best = { x, y, value, score };
    }
    place(region.id, best.x, best.y, best.value);
  }
  anchorCache.set(page, { step, anchors });
  return anchors;
}
