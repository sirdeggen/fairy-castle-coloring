// Voronoi cells by half-plane clipping, with the neighbour each edge belongs to. Used only to make map puzzles.
export function cells(seeds, W = 1000, H = 750) {
  return seeds.map(([x, y], i) => {
    let poly = [[0, 0, -1], [W, 0, -2], [W, H, -3], [0, H, -4]]; // [x, y, label of edge starting here]
    for (let j = 0; j < seeds.length; j++) {
      if (j === i) continue; const [qx, qy] = seeds[j]; const nx = qx - x, ny = qy - y; const c = (nx * (x + qx) + ny * (y + qy)) / 2;
      const f = (p) => nx * p[0] + ny * p[1] - c; const out = [];
      for (let k = 0; k < poly.length; k++) {
        const a = poly[k], b = poly[(k + 1) % poly.length]; const fa = f(a), fb = f(b);
        if (fa <= 0) { out.push(a.slice()); if (fb > 0) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, j]); } }
        else if (fb <= 0) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2]]); }
      }
      poly = out;
    }
    return poly;
  });
}
export function adjacency(polys, minLen = 14) {
  const edges = new Set();
  polys.forEach((poly, i) => poly.forEach((a, k) => { const b = poly[(k + 1) % poly.length]; if (a[2] >= 0 && Math.hypot(b[0] - a[0], b[1] - a[1]) >= minLen) edges.add(i < a[2] ? `${i},${a[2]}` : `${a[2]},${i}`); }));
  return [...edges].map((e) => e.split(',').map(Number));
}
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
