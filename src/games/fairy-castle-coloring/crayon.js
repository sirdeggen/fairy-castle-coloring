// A crayon stroke is a soft, slightly uneven wax line. The ends stay put so a
// saved scribble redraws the same shape; the middle wanders by a hair so it
// never looks like a rubber stamp of perfect circles.

const buf = [];

function unit(n) {
  let h = n | 0;
  h = Math.imul(h ^ (h >>> 16), 2246822519);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

/**
 * Nudge points sideways to the stroke. `amount` is in picture pixels.
 * The returned array is reused on the next call.
 */
export function wobblePath(pts, amount = 1.2) {
  buf.length = 0;
  if (!pts || pts.length < 2) return buf;
  buf.push(pts[0], pts[1]);
  if (pts.length < 6) {
    for (let i = 2; i < pts.length; i += 1) buf.push(pts[i]);
    return buf;
  }
  const amp = Number.isFinite(amount) ? amount : 1.2;
  for (let i = 2; i < pts.length - 2; i += 2) {
    const x = pts[i];
    const y = pts[i + 1];
    const px = pts[i - 2];
    const py = pts[i - 1];
    const nx = pts[i + 2];
    const ny = pts[i + 3];
    let dx = nx - px;
    let dy = ny - py;
    const len = Math.hypot(dx, dy) || 1;
    dx /= len;
    dy /= len;
    const n = unit(Math.round(x) * 19 + Math.round(y) * 7) * 2 - 1;
    const mag = amp * (0.45 + unit(Math.round(y) * 3 + Math.round(x)));
    buf.push(x - dy * n * mag, y + dx * n * mag);
  }
  buf.push(pts[pts.length - 2], pts[pts.length - 1]);
  return buf;
}

/** Irregular radius for a single crayon dab. Stable for the same point. */
export function dabRadius(x, y, r, step) {
  const j = 0.78 + unit(Math.round(x) * 13 + Math.round(y) * 17 + step * 29) * 0.34;
  return r * j;
}
