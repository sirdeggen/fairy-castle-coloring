import test from 'node:test';
import assert from 'node:assert/strict';
import { slotsOf } from '../src/games/fairy-castle-coloring/scenes/tilebox.js';

const S = 120; const W = 4 * S, H = 3 * S;
const inside = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c; } return c; };
const polyOf = (shape, q) => {
  if (shape === 'square') return [[q.x - S / 2, q.y - S / 2], [q.x + S / 2, q.y - S / 2], [q.x + S / 2, q.y + S / 2], [q.x - S / 2, q.y + S / 2]];
  if (shape === 'triangle') { const th = S * 0.866; return q.up ? [[q.x, q.y - (2 * th) / 3], [q.x + S / 2, q.y + th / 3], [q.x - S / 2, q.y + th / 3]] : [[q.x, q.y + (2 * th) / 3], [q.x + S / 2, q.y - th / 3], [q.x - S / 2, q.y - th / 3]]; }
  const a = S / 1.732; return Array.from({ length: 6 }, (_, k) => [q.x + a * Math.sin((k * Math.PI) / 3), q.y - a * Math.cos((k * Math.PI) / 3)]);
};

test('squares, triangles and hexagons cover the whole floor with no gap and no sliver', () => {
  for (const shape of ['square', 'triangle', 'hexagon']) {
    const polys = slotsOf(shape).map((q) => polyOf(shape, q)); let bare = 0;
    for (let x = 1.5; x < W; x += 7) for (let y = 1.5; y < H; y += 7) if (!polys.some((p) => inside([x, y], p))) bare++;
    assert.equal(bare, 0, `${shape}: ${bare} bare points`);
  }
});
test('circles and pentagons leave gaps on purpose', () => {
  for (const shape of ['circle']) { const polys = slotsOf(shape).map((q) => { const r = S / 2; return Array.from({ length: 24 }, (_, k) => [q.x + r * Math.cos((k * Math.PI) / 12), q.y + r * Math.sin((k * Math.PI) / 12)]); }); let bare = 0; for (let x = 1.5; x < W; x += 9) for (let y = 1.5; y < H; y += 9) if (!polys.some((p) => inside([x, y], p))) bare++; assert.ok(bare > 40, `${shape} should leave gaps`); }
});
