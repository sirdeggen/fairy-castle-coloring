// Makes the puzzle data block of DESIGN.md. Run: node docs/tools/gen.mjs (it rewrites the block in place), then node docs/tools/verify.mjs --write.
import fs from 'node:fs';
import { solve } from './rules.mjs';
import { cells, adjacency, rng } from './voronoi.mjs';
const r1 = (x) => Math.round(x * 10) / 10;
const P = [];
const M = (id, label, target, shapes) => ({ id, label, target, shapes });
const rect = (x, y, w, h) => ({ t: 'rect', x, y, w, h });
const circ = (cx, cy, r) => ({ t: 'circle', cx, cy, r });
const ell = (cx, cy, rx, ry) => ({ t: 'ellipse', cx, cy, rx, ry });
const path = (d) => ({ t: 'path', d });
const poly = (pts) => ({ t: 'poly', pts });
const SCENE = { w: 600, h: 450 };
const SQ = { w: 600, h: 600 };

// ---------- chapter 1: mixing. Colour kinds use recipes [V,O,L,C,K] = vermilion, ochre, lapis, chalk, soot drops.
P.push({ id: 'p01', ch: 1, d: 1, title: "Hugh's Banner", idea: 'tap a pot, tap the shape', kind: 'match', board: SCENE, pots: ['V', 'O', 'L'], shells: 0, element: 'banner',
  regions: [M('red', 'red band', [1, 0, 0, 0, 0], [rect(90, 70, 140, 310)]), M('gold', 'yellow band', [0, 1, 0, 0, 0], [rect(230, 70, 140, 310)]), M('blue', 'blue band', [0, 0, 1, 0, 0], [rect(370, 70, 140, 310)])] });
P.push({ id: 'p02', ch: 1, d: 2, title: 'Dawn Over the Hills', idea: 'no green pot: blue and yellow make green; chalk makes a pale tint', kind: 'match', board: SCENE, pots: ['V', 'O', 'L', 'C'], shells: 1, element: 'miniature',
  regions: [M('sky', 'pale blue sky', [0, 0, 1, 2, 0], [rect(0, 0, 600, 450)]), M('sun', 'orange sun', [1, 1, 0, 0, 0], [circ(410, 170, 50)]), M('hill', 'green hill', [0, 1, 1, 0, 0], [path('M0 300 C120 240 260 330 420 280 C500 255 560 270 600 280 L600 450 L0 450 Z')])] });
P.push({ id: 'p03', ch: 1, d: 3, title: "Hugh's Sheep", idea: 'three pots together make brown; read a colour as a recipe', kind: 'match', board: SCENE, pots: ['V', 'O', 'L', 'C'], shells: 1, element: 'miniature',
  regions: [M('sky', 'pink dawn sky', [1, 0, 0, 3, 0], [rect(0, 0, 600, 450)]), M('far', 'lilac far hills', [1, 0, 2, 2, 0], [path('M0 250 C80 190 170 230 260 205 C360 175 450 235 600 200 L600 450 L0 450 Z')]), M('field', 'olive field', [0, 2, 1, 0, 0], [path('M0 320 C150 290 330 330 600 300 L600 450 L0 450 Z')]),
    M('wool', 'cream wool', [0, 1, 0, 4, 0], [ell(290, 340, 100, 54), circ(235, 305, 30), circ(295, 290, 34), circ(355, 305, 30)]), M('face', 'brown face', [1, 1, 1, 0, 0], [ell(405, 335, 30, 26)])] });

// ---------- chapter 2: warm and cool. recede = layers listed near to far. shade = boxes lit from the lantern at the top left.
const band = (i, n) => { const y0 = 150 + (i * 230) / n; const pts = []; for (let x = 0; x <= 600; x += 50) pts.push([x, Math.round(y0 + 16 * Math.sin((x / 600) * 6.28 * (1 + (i % 2) * 0.5) + i * 1.7))]); pts.push([600, 450], [0, 450]); return poly(pts); };
const layersOf = (names) => names.slice().reverse().map((id, k) => ({ id, label: id, shapes: [band(k, names.length)] })); // drawn far to near
const bandRegions = (names) => layersOf(names).reverse(); // regions listed near to far
P.push({ id: 'p04', ch: 2, d: 3, title: 'Rain on the Beds', idea: 'far things look cooler and paler', kind: 'recede', board: SCENE, pots: ['V', 'O', 'L', 'C', 'K'], shells: 3, element: 'miniature',
  layers: ['bed', 'hedge', 'hills'], pins: { hills: { cool: true } }, regions: bandRegions(['bed', 'hedge', 'hills']) });
P.push({ id: 'p05', ch: 2, d: 4, title: 'The Long Garden', idea: 'five steps of distance with the ochre pot spilled', kind: 'recede', margin: 0.15, board: SCENE, pots: ['V', 'L', 'C', 'K'], shells: 3, element: 'miniature',
  layers: ['roses', 'path', 'orchard', 'wall', 'hills'], pins: { roses: { warm: true, maxF: 0.3 }, hills: { cool: true, minF: 0.62 } }, regions: bandRegions(['roses', 'path', 'orchard', 'wall', 'hills']) });
const cube = (cx, cy, w, h, H) => ({ top: poly([[cx, cy], [cx + w, cy + h], [cx, cy + 2 * h], [cx - w, cy + h]]), left: poly([[cx - w, cy + h], [cx, cy + 2 * h], [cx, cy + 2 * h + H], [cx - w, cy + h + H]]), right: poly([[cx, cy + 2 * h], [cx + w, cy + h], [cx + w, cy + h + H], [cx, cy + 2 * h + H]]) });
const c1 = cube(170, 120, 100, 58, 120), c2 = cube(430, 160, 90, 52, 110);
P.push({ id: 'p06', ch: 2, d: 5, title: 'The Lantern in the Shed', idea: 'light makes three tones; shadows lean cool and are never black', kind: 'shade', board: SCENE, pots: ['V', 'O', 'L', 'C', 'K'], shells: 3, element: 'miniature',
  lantern: [40, 40], objects: [{ id: 'clay', label: 'clay crate', base: [3, 1, 0, 1, 0] }, { id: 'moss', label: 'green chest', base: [0, 1, 1, 0, 0] }],
  regions: [['clay', c1], ['moss', c2]].flatMap(([id, c]) => ['top', 'left', 'right'].map((f) => ({ id: `${id}.${f}`, label: `${id} ${f}`, shapes: [c[f]] }))) });

// ---------- chapter 3: fractions with the four noble paints G L V M (gold, lapis, vermilion, malachite)
const NOBLE = ['G', 'L', 'V', 'M'];
P.push({ id: 'p07', ch: 3, d: 4, title: 'Quarters', idea: 'a half is two quarters', kind: 'fraction', board: SQ, palette: NOBLE, unit: { cols: 2, rows: 2, size: 150, x: 150, y: 150 }, element: 'banner',
  demand: { G: [1, 2], L: [1, 4], V: [1, 4] }, regions: [[0, 0], [1, 0], [0, 1], [1, 1]].map(([c, r], i) => ({ id: `q${i}`, area: 1, cells: [[c, r]] })) });
const wedge = (cx, cy, R, a0, a1) => { const p = (a) => [r1(cx + R * Math.cos(a)), r1(cy + R * Math.sin(a))]; const [x0, y0] = p(a0), [x1, y1] = p(a1); return `M${cx} ${cy} L${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1} Z`; };
P.push({ id: 'p08', ch: 3, d: 5, title: 'Eighths of the Shield', idea: 'a half is four eighths, a quarter is two', kind: 'fraction', board: SQ, palette: NOBLE, element: 'shield',
  demand: { G: [1, 2], L: [1, 4], M: [1, 8], V: [1, 8] }, regions: Array.from({ length: 8 }, (_, i) => ({ id: `w${i}`, area: 1, shapes: [path(wedge(300, 300, 240, -Math.PI / 2 + (i * Math.PI) / 4, -Math.PI / 2 + ((i + 1) * Math.PI) / 4))] })) });
// 6x4 ruled banner cut into six pieces of area 8,6,4,3,2,1 (connected), found by search below
function carve(areas, W, Hh, seed) {
  const R = rng(seed);
  for (let tries = 0; tries < 20000; tries++) {
    const owner = Array(W * Hh).fill(-1); const seeds = []; const idx = (c, r) => r * W + c; let ok = true;
    const order = areas.map((a, i) => i);
    for (const i of order) { let s; for (let k = 0; k < 50; k++) { s = Math.floor(R() * W * Hh); if (owner[s] < 0) break; } if (owner[s] >= 0) { ok = false; break; } owner[s] = i; seeds.push(s); }
    if (!ok) continue; const size = areas.map(() => 1);
    let stuck = false; for (let step = 0; step < W * Hh && !stuck; step++) {
      const open = order.filter((i) => size[i] < areas[i]); if (!open.length) break;
      const i = open[Math.floor(R() * open.length)]; const cand = [];
      owner.forEach((o, s) => { if (o === i) { const c = s % W, r = Math.floor(s / W); for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nc = c + dc, nr = r + dr; if (nc >= 0 && nr >= 0 && nc < W && nr < Hh && owner[idx(nc, nr)] < 0) cand.push(idx(nc, nr)); } } });
      if (!cand.length) { stuck = true; break; } const s = cand[Math.floor(R() * cand.length)]; owner[s] = i; size[i]++;
    }
    if (!stuck && owner.every((o) => o >= 0)) return areas.map((a, i) => owner.map((o, s) => (o === i ? [s % W, Math.floor(s / W)] : null)).filter(Boolean));
  }
}
const pieces9 = carve([8, 6, 4, 3, 2, 1], 6, 4, 11);
P.push({ id: 'p09', ch: 3, d: 6, title: 'Pieces That Are Not Alike', idea: 'a fraction is an amount of area; a half need not be one piece', kind: 'fraction', board: SQ, palette: NOBLE, unit: { cols: 6, rows: 4, size: 88, x: 36, y: 124 }, element: 'banner',
  demand: { G: [3, 8], L: [1, 3], V: [1, 4], M: [1, 24] }, regions: pieces9.map((cs, i) => ({ id: `s${i}`, area: cs.length, cells: cs })) });

// ---------- chapter 4: symmetry. orbits are the groups of cells that must share one paint.
const gridIds = (w, h) => { const o = []; for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) o.push(`c${c}r${r}`); return o; };
const cidOf = (c, r) => `c${c}r${r}`;
function orbitsOf(w, h, f) { const seen = new Set(), out = []; for (const id of gridIds(w, h)) { if (seen.has(id)) continue; const [c, r] = id.slice(1).split('r').map(Number); const set = [...new Set(f(c, r).map(([a, b]) => cidOf(a, b)))]; set.forEach((x) => seen.add(x)); out.push(set.sort()); } return out; }
function reveal(orbits, colourOf, freeOrbits, seed) { const R = rng(seed); const given = {}; orbits.forEach((o, i) => { if (freeOrbits.includes(i)) return; const id = o[Math.floor(R() * o.length)]; given[id] = colourOf(o); }); return given; }
const gridRegions = (w, h, size, x0, y0) => gridIds(w, h).map((id) => { const [c, r] = id.slice(1).split('r').map(Number); return { id, shapes: [rect(x0 + c * size, y0 + r * size, size, size)] }; });
const o10 = orbitsOf(6, 6, (c, r) => [[c, r], [5 - c, r]]);
const col10 = (o) => { const [c, r] = o[0].slice(1).split('r').map(Number); return ['L', 'G', 'V'][(Math.min(c, 5 - c) + r) % 3]; };
P.push({ id: 'p10', ch: 4, d: 5, title: 'Fold the Page', idea: 'a mirror line; the fold shows what does not match', kind: 'symmetry', board: SQ, palette: NOBLE, minColours: 4, axis: 'vertical', element: 'border',
  regions: gridRegions(6, 6, 84, 48, 48), orbits: o10, given: reveal(o10, col10, [4, 9, 14], 5) });
const o11 = orbitsOf(8, 8, (c, r) => [[c, r], [7 - c, r], [c, 7 - r], [7 - c, 7 - r]]);
const col11 = (o) => { const [c, r] = o[0].slice(1).split('r').map(Number); const x = Math.min(c, 7 - c), y = Math.min(r, 7 - r); return ['L', 'V', 'G'][(x * y + x + y) % 3]; };
P.push({ id: 'p11', ch: 4, d: 6, title: 'Four Folds', idea: 'two mirror lines at once make four copies', kind: 'symmetry', board: SQ, palette: NOBLE, minColours: 4, axis: 'both', element: 'initial',
  regions: gridRegions(8, 8, 64, 44, 44), orbits: o11, given: reveal(o11, col11, [5, 10], 3) });
// rose window: centre disc (id 'hub'), then rings 0..2 of 12 sectors. Turn by 4 sectors (a third of a turn) and flip across the line between sectors 11 and 0.
const RINGS = [[60, 125], [125, 195], [195, 270]];
const sector = (cx, cy, r0, r1, a0, a1) => { const p = (R, a) => [r1_(cx + R * Math.cos(a)), r1_(cy + R * Math.sin(a))]; const [ax, ay] = p(r1, a0), [bx, by] = p(r1, a1), [cx2, cy2] = p(r0, a1), [dx, dy] = p(r0, a0); return `M${ax} ${ay} A${r1} ${r1} 0 0 1 ${bx} ${by} L${cx2} ${cy2} A${r0} ${r0} 0 0 0 ${dx} ${dy} Z`; };
function r1_(x) { return Math.round(x * 10) / 10; }
const roseIds = ['hub']; for (let k = 0; k < 3; k++) for (let s = 0; s < 12; s++) roseIds.push(`k${k}s${s}`);
const roseOrbits = [['hub']]; for (let k = 0; k < 3; k++) { const seen = new Set(); for (let s = 0; s < 12; s++) { if (seen.has(s)) continue; const o = new Set(); for (const t of [0, 4, 8]) { o.add((s + t) % 12); o.add((11 - s + t + 12) % 12); } o.forEach((x) => seen.add(x)); roseOrbits.push([...o].sort((a, b) => a - b).map((x) => `k${k}s${x}`)); } }
const roseCol = ['L', 'G', 'V', 'L', 'M', 'G', 'V']; // by orbit index: hub, ring0 a,b, ring1 a,b, ring2 a,b
P.push({ id: 'p12', ch: 4, d: 7, title: "Mia's Rose Window", idea: 'turning symmetry: it looks the same when turned a third of the way round, and when flipped', kind: 'symmetry', board: SQ, palette: NOBLE, minColours: 4, axis: 'turn3', element: 'window',
  regions: roseIds.map((id) => id === 'hub' ? { id, shapes: [circ(300, 300, 60)] } : { id, shapes: [path(sector(300, 300, RINGS[+id[1]][0], RINGS[+id[1]][1], -Math.PI / 2 + (+id.slice(3) * Math.PI) / 6, -Math.PI / 2 + ((+id.slice(3) + 1) * Math.PI) / 6))] }),
  orbits: roseOrbits, given: (() => { const g = {}; const free = [3, 6]; const R = rng(8); roseOrbits.forEach((o, i) => { if (free.includes(i)) return; g[o[Math.floor(R() * o.length)]] = roseCol[i]; }); return g; })() });

// ---------- chapter 5: patterns
const strip = (n, size, x0, y0) => Array.from({ length: n }, (_, i) => ({ id: `b${i}`, shapes: [rect(x0 + i * size, y0, size, size)] }));
P.push({ id: 'p13', ch: 5, d: 6, title: "Olivia's Border", idea: 'a border repeats one unit; the unit may be found more than one way', kind: 'period', board: SQ, palette: NOBLE, maxUnit: 4, ring: false, minColours: 3, element: 'border',
  regions: strip(10, 58, 10, 270), given: { b0: 'G', b1: 'L', b2: 'V', b3: 'G' } });
const frameCells = []; { const W = 6, H = 5; for (let c = 0; c < W; c++) frameCells.push([c, 0]); for (let r = 1; r < H; r++) frameCells.push([W - 1, r]); for (let c = W - 2; c >= 0; c--) frameCells.push([c, H - 1]); for (let r = H - 2; r >= 1; r--) frameCells.push([0, r]); }
P.push({ id: 'p14', ch: 5, d: 7, title: 'Round the Corners', idea: 'a border that closes on itself needs a unit that fits a whole number of times', kind: 'period', board: SQ, palette: NOBLE, maxUnit: 6, ring: true, minColours: 3, element: 'border',
  regions: frameCells.map(([c, r], i) => ({ id: `b${i}`, shapes: [rect(26 + c * 92, 66 + r * 92, 92, 92)] })), given: { b0: 'L', b1: 'G', b2: 'V', b3: 'L', b6: 'L', b17: 'V' } });
const hexes = []; for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++) if (Math.abs(q + r) <= 2) hexes.push([q, r]);
const hid = ([q, r]) => `h${q + 2}${r + 2}`; const HX = 56; // pointy-top hex radius; centre of board 300,300
const hexPts = (q, r) => { const cx = 300 + HX * Math.sqrt(3) * (q + r / 2), cy = 300 + HX * 1.5 * r; return Array.from({ length: 6 }, (_, k) => { const a = (Math.PI / 180) * (60 * k - 30); return [r1(cx + (HX - 1.5) * Math.cos(a)), r1(cy + (HX - 1.5) * Math.sin(a))]; }); };
const hedges = []; for (const [q, r] of hexes) for (const [dq, dr] of [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]]) { const n = [q + dq, r + dr]; if (hexes.some((h) => h[0] === n[0] && h[1] === n[1]) && hid([q, r]) < hid(n)) hedges.push([hid([q, r]), hid(n)]); }
P.push({ id: 'p15', ch: 5, d: 7, title: 'The Honeycomb Floor', idea: 'a tessellation: shapes with no gaps; three paints and no two touching hexagons alike', kind: 'proper', board: SQ, palette: ['G', 'L', 'V'], element: 'floor',
  regions: hexes.map((h) => ({ id: hid(h), shapes: [poly(hexPts(...h))] })), edges: hedges, given: { [hid([0, 0])]: 'G', [hid([2, -1])]: 'G' } });

// ---------- chapter 6: maps
const jitterGrid = (cols, rows, seed, jit) => { const R = rng(seed); const pts = []; const cw = 1000 / cols, ch = 750 / rows; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) pts.push([Math.round((c + 0.5 + (R() - 0.5) * 2 * jit) * cw), Math.round((r + 0.5 + (R() - 0.5) * 2 * jit) * ch)]); return pts; };
function mapOf(seeds) { const polys = cells(seeds); return { regions: polys.map((pl, i) => ({ id: `m${i}`, seed: seeds[i], shapes: [poly(pl.map((p) => [r1(p[0]), r1(p[1])]))] })), edges: adjacency(polys).map(([a, b]) => [`m${a}`, `m${b}`]) }; }
const SEA = { w: 1000, h: 750 };
P.push({ id: 'p16', ch: 6, d: 8, title: 'Nine Fields, Three Paints', idea: 'no two neighbouring lands alike; look ahead', kind: 'proper', board: SEA, palette: ['G', 'L', 'V'], element: 'map', ...mapOf(jitterGrid(3, 3, 10, 0.45)), given: { m4: 'G' } });
P.push({ id: 'p17', ch: 6, d: 9, title: 'The Priory Ring', idea: 'some maps cannot be done with three paints', kind: 'proper', board: SEA, palette: NOBLE, element: 'map', ...mapOf(jitterGrid(4, 3, 1, 0.45)), given: { m6: 'G' }, note: 'm6 is the Priory: five fields surround it in a ring. An odd ring plus its centre needs four paints.' });
{ const m = mapOf(jitterGrid(4, 4, 167, 0.42)); P.push({ id: 'p18', ch: 6, d: 10, title: "Luke's Night Map", idea: 'four paints, a little gold, three lands already painted', kind: 'proper', board: SEA, palette: NOBLE, element: 'map', ...m, given: { m1: 'G', m8: 'L', m0: 'V' }, supply: { G: 3, L: 5, V: 5, M: 5 } }); }

// stored solutions: one example each. Completion never means "equals the stored one".
for (const p of P) { const s = solve(p, {}, { limit: 2e6 }); p.solution = s.first; p.solutions = s.count; }
export default P;
if (process.argv[1].endsWith('gen.mjs')) {
  const doc = new URL('../DESIGN.md', import.meta.url).pathname;
  const block = P.map((p) => JSON.stringify(p)).join('\n');
  const START = '<!-- puzzle-data:start -->', END = '<!-- puzzle-data:end -->';
  if (fs.existsSync(doc)) { const t = fs.readFileSync(doc, 'utf8'); if (t.includes(START)) { const a2 = t.indexOf(START), b2 = t.indexOf(END); fs.writeFileSync(doc, t.slice(0, a2) + START + '\n```json\n' + block + '\n```\n' + t.slice(b2)); console.log('block written', block.length); } else console.log('no markers in doc'); }
}
