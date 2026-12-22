import {
  archDoor,
  blob,
  butterflyBody,
  butterflySide,
  cloud,
  crescent,
  dome,
  drop,
  face,
  flowerCenter,
  grass,
  heartPath,
  hit,
  leaf,
  petals,
  rainbowBand,
  ring,
  scallopBand,
  snowflakes,
  sparkles,
  starPath,
  stems,
  sunFace,
  twinkles,
  wedge,
} from './art-kit.js';
import { INK } from './paints.js';

const SKY = { id: 'sky', tag: 'rect', attrs: { x: 0, y: 0, width: 1000, height: 750 }, line: false, backdrop: true };
const r0 = (value) => Math.round(value);

function capsule(x0, y0, x1, y1, w) {
  const a = Math.atan2(y1 - y0, x1 - x0);
  const r = w / 2;
  const pts = [];
  for (let i = 0; i <= 6; i += 1) {
    const t = a + Math.PI / 2 + (i / 6) * Math.PI;
    pts.push(`${r0(x0 + Math.cos(t) * r)} ${r0(y0 + Math.sin(t) * r)}`);
  }
  for (let i = 0; i <= 6; i += 1) {
    const t = a - Math.PI / 2 + (i / 6) * Math.PI;
    pts.push(`${r0(x1 + Math.cos(t) * r)} ${r0(y1 + Math.sin(t) * r)}`);
  }
  return `M ${pts.join(' L ')} Z`;
}

function spokes(cx, cy, from, to, count = 8) {
  let d = '';
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2 + Math.PI / count;
    d += `M ${r0(cx + Math.cos(a) * from)} ${r0(cy + Math.sin(a) * from)} L ${r0(cx + Math.cos(a) * to)} ${r0(cy + Math.sin(a) * to)} `;
  }
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
}

function bumpyTop(x0, x1, base, top, count) {
  const w = (x1 - x0) / count;
  let d = `M ${r0(x0)} ${r0(base)} L ${r0(x0)} ${r0(top + 30)}`;
  for (let i = 0; i < count; i += 1) {
    const xa = x0 + w * i;
    const xb = xa + w;
    const lift = i % 2 ? 0 : 22;
    d += ` Q ${r0(xa + w / 2)} ${r0(top - lift - 26)} ${r0(xb)} ${r0(top + 30 - (i % 2 ? 8 : 0))}`;
  }
  return `${d} L ${r0(x1)} ${r0(base)} Z`;
}

function carriagePage() {
  return {
    id: 'carriage',
    regions: [
      SKY,
      { id: 'sun', tag: 'circle', attrs: { cx: 880, cy: 110, r: 60 } },
      { id: 'cloud', tag: 'path', attrs: { d: cloud(540, 110, 0.8) } },
      { id: 'hill', tag: 'ellipse', attrs: { cx: 500, cy: 1010, rx: 1000, ry: 400 }, backdrop: true },
      { id: 'road', tag: 'path', attrs: { d: 'M -20 700 Q 500 650 1020 700 V 780 H -20 Z' }, backdrop: true },
      { id: 'coachL', tag: 'ellipse', attrs: { cx: 530, cy: 420, rx: 110, ry: 140 } },
      { id: 'coachR', tag: 'ellipse', attrs: { cx: 750, cy: 420, rx: 110, ry: 140 } },
      { id: 'coachC', tag: 'ellipse', attrs: { cx: 640, cy: 410, rx: 125, ry: 158 } },
      { id: 'window', tag: 'path', attrs: { d: archDoor(590, 400, 100, 480) } },
      { id: 'crown', tag: 'path', attrs: { d: 'M 588 264 L 576 204 L 614 234 L 640 188 L 666 234 L 704 204 L 692 264 Z' } },
      { id: 'base', tag: 'rect', attrs: { x: 450, y: 540, width: 400, height: 44, rx: 22 } },
      { id: 'wheelB', tag: 'circle', attrs: { cx: 780, cy: 612, r: 80 } },
      { id: 'wheelF', tag: 'circle', attrs: { cx: 520, cy: 622, r: 68 } },
      { id: 'hubB', tag: 'path', attrs: { d: heartPath(780, 618, 68) } },
      { id: 'hubF', tag: 'path', attrs: { d: heartPath(520, 628, 58) } },
      { id: 'tail', tag: 'path', attrs: { d: 'M 136 444 C 84 426 60 486 92 520 C 62 566 118 600 140 548 C 128 512 156 482 146 454 Z' } },
      { id: 'legs', parts: [
        { tag: 'rect', attrs: { x: 158, y: 490, width: 36, height: 150, rx: 17 } },
        { tag: 'rect', attrs: { x: 206, y: 496, width: 36, height: 144, rx: 17 } },
        { tag: 'rect', attrs: { x: 296, y: 490, width: 36, height: 150, rx: 17 } },
        { tag: 'rect', attrs: { x: 342, y: 484, width: 36, height: 156, rx: 17 } },
      ] },
      { id: 'hooves', parts: [
        { tag: 'rect', attrs: { x: 152, y: 618, width: 48, height: 36, rx: 12 } },
        { tag: 'rect', attrs: { x: 200, y: 620, width: 48, height: 36, rx: 12 } },
        { tag: 'rect', attrs: { x: 290, y: 618, width: 48, height: 36, rx: 12 } },
        { tag: 'rect', attrs: { x: 336, y: 618, width: 48, height: 36, rx: 12 } },
      ] },
      { id: 'pony', tag: 'ellipse', attrs: { cx: 262, cy: 468, rx: 130, ry: 66 } },
      { id: 'blanket', tag: 'path', attrs: { d: 'M 206 414 Q 262 396 318 414 L 306 472 Q 262 490 218 472 Z' } },
      { id: 'neck', tag: 'path', attrs: { d: 'M 334 450 C 354 400 362 360 366 318 L 424 330 C 418 382 404 432 376 482 Z' } },
      { id: 'mane', tag: 'path', attrs: { d: 'M 336 456 C 304 424 334 398 328 370 C 312 340 338 308 360 294 C 376 288 394 294 398 306 C 376 318 376 340 384 362 C 366 392 372 422 360 452 Z' } },
      { id: 'head', tag: 'ellipse', attrs: { cx: 404, cy: 312, rx: 60, ry: 46 } },
      { id: 'snout', tag: 'ellipse', attrs: { cx: 458, cy: 334, rx: 34, ry: 27 } },
      { id: 'ear', tag: 'polygon', attrs: { points: '368,286 380,220 420,278' } },
      { id: 'flower', parts: petals(70, 640, 32) },
      { id: 'leaves', parts: [leaf(104, 684, -30), leaf(36, 688, 30)] },
    ],
    dots: {
      sky: 'sky', sun: 'sun', cloud: 'blush', hill: 'mint', road: 'peach', coachL: 'rose', coachR: 'rose',
      coachC: 'blush', window: 'sky', crown: 'sun', base: 'lilac', wheelB: 'lilac', wheelF: 'lilac', hubB: 'rose',
      hubF: 'rose', tail: 'rainbow', legs: 'glitter', hooves: 'lilac', pony: 'glitter', blanket: 'sky', neck: 'glitter',
      mane: 'rainbow', head: 'glitter', snout: 'blush', ear: 'blush', flower: 'rose', leaves: 'mint',
    },
    faces: `
      ${sunFace(880, 110)}
      ${spokes(780, 612, 50, 74)}
      ${spokes(520, 622, 42, 62)}
      <path d="M 380 482 L 456 556" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      <path d="M 380 482 L 456 556" fill="none" stroke="#ffd56a" stroke-width="4" stroke-linecap="round"/>
      <path d="M 640 330 V 480 M 590 414 H 690" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="640" cy="232" r="9" fill="#ff6ea8" stroke="#fff" stroke-width="3"/>
      ${face(398, 306, 0.78)}
      <ellipse cx="468" cy="330" rx="5" ry="4" fill="${INK}"/>
      <path d="M 444 348 Q 458 356 472 346" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path d="${heartPath(262, 442, 30)}" fill="#fff" opacity="0.85"/>
      ${stems([[70, 670, 760]])}
      ${flowerCenter(70, 640)}
      ${grass(690, 880, 990)}
      ${sparkles([[380, 60, 14], [720, 60, 10], [960, 260, 12], [40, 330, 10]])}
    `,
  };
}

function teaPage() {
  return {
    id: 'tea',
    regions: [
      { id: 'wall', tag: 'rect', attrs: { x: 0, y: 0, width: 1000, height: 750 }, line: false, backdrop: true },
      { id: 'floor', tag: 'rect', attrs: { x: -20, y: 590, width: 1040, height: 200 }, backdrop: true },
      { id: 'rug', tag: 'ellipse', attrs: { cx: 530, cy: 694, rx: 400, ry: 50 } },
      { id: 'window', tag: 'rect', attrs: { x: 60, y: 160, width: 180, height: 220, rx: 28 } },
      { id: 'curtain', parts: [
        { tag: 'path', attrs: { d: 'M 40 146 H 110 C 100 220 80 300 110 392 H 40 Z' } },
        { tag: 'path', attrs: { d: 'M 190 146 H 260 V 392 H 190 C 220 300 200 220 190 146 Z' } },
      ] },
      { id: 'flag1', tag: 'polygon', attrs: { points: '72,46 168,52 120,132' } },
      { id: 'flag2', tag: 'polygon', attrs: { points: '252,58 348,64 300,146' } },
      { id: 'flag3', tag: 'polygon', attrs: { points: '432,66 528,66 480,150' } },
      { id: 'flag4', tag: 'polygon', attrs: { points: '612,64 708,60 660,146' } },
      { id: 'flag5', tag: 'polygon', attrs: { points: '792,54 888,48 840,134' } },
      { id: 'ears', parts: [
        { tag: 'ellipse', attrs: { cx: 546, cy: 222, rx: 30, ry: 76, transform: 'rotate(-12 546 222)' } },
        { tag: 'ellipse', attrs: { cx: 626, cy: 220, rx: 30, ry: 76, transform: 'rotate(14 626 220)' } },
      ] },
      { id: 'earIn', parts: [
        { tag: 'ellipse', attrs: { cx: 546, cy: 226, rx: 14, ry: 52, transform: 'rotate(-12 546 226)' } },
        { tag: 'ellipse', attrs: { cx: 626, cy: 224, rx: 14, ry: 52, transform: 'rotate(14 626 224)' } },
      ] },
      { id: 'body', tag: 'ellipse', attrs: { cx: 584, cy: 500, rx: 132, ry: 112 } },
      { id: 'head', tag: 'circle', attrs: { cx: 584, cy: 334, r: 84 } },
      { id: 'cloth', tag: 'path', attrs: { d: scallopBand(170, 890, 470, 630, 12, 16) } },
      { id: 'top', tag: 'ellipse', attrs: { cx: 530, cy: 474, rx: 370, ry: 28 } },
      { id: 'handle', tag: 'path', attrs: { d: ring(248, 420, 52, 54, 28, 30) } },
      { id: 'teapot', tag: 'ellipse', attrs: { cx: 330, cy: 418, rx: 92, ry: 70 } },
      { id: 'spout', tag: 'path', attrs: { d: 'M 404 420 C 444 410 456 378 482 350 L 502 366 C 478 398 466 446 412 468 Z' } },
      { id: 'lid', parts: [
        { tag: 'path', attrs: { d: dome(330, 326, 64, 30) } },
        { tag: 'circle', attrs: { cx: 330, cy: 320, r: 17 } },
      ] },
      { id: 'saucer', tag: 'ellipse', attrs: { cx: 584, cy: 470, rx: 84, ry: 18 } },
      { id: 'cup', parts: [
        { tag: 'path', attrs: { d: ring(640, 428, 26, 24, 12, 11) } },
        { tag: 'path', attrs: { d: 'M 532 398 H 636 L 624 456 Q 584 476 544 456 Z' } },
      ] },
      { id: 'stand', parts: [
        { tag: 'ellipse', attrs: { cx: 790, cy: 474, rx: 40, ry: 11 } },
        { tag: 'rect', attrs: { x: 778, y: 438, width: 24, height: 36 } },
        { tag: 'ellipse', attrs: { cx: 790, cy: 438, rx: 96, ry: 16 } },
      ] },
      { id: 'cakeLow', tag: 'rect', attrs: { x: 714, y: 356, width: 152, height: 72, rx: 14 } },
      { id: 'icing', tag: 'path', attrs: { d: scallopBand(714, 866, 356, 372, 5, 9) } },
      { id: 'cakeTop', tag: 'rect', attrs: { x: 740, y: 290, width: 100, height: 68, rx: 14 } },
      { id: 'cherry', tag: 'circle', attrs: { cx: 790, cy: 274, r: 22 }, small: true, hit: hit(790, 268, 32) },
    ],
    dots: {
      wall: 'blush', floor: 'peach', rug: 'lilac', window: 'sky', curtain: 'rose', flag1: 'rose', flag2: 'sun',
      flag3: 'mint', flag4: 'sky', flag5: 'lilac', ears: 'glitter', earIn: 'rose', body: 'glitter', head: 'glitter',
      cloth: 'sky', top: 'blush', handle: 'lilac', teapot: 'lilac', spout: 'lilac', lid: 'sun', saucer: 'mint',
      cup: 'rose', stand: 'sun', cakeLow: 'blush', icing: 'glitter', cakeTop: 'rose', cherry: 'rose',
    },
    faces: `
      <path d="M 0 40 Q 500 110 1000 40" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M 150 170 V 370 M 70 270 H 230" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M 96 250 Q 110 262 124 250 M 176 232 Q 190 244 204 232" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      ${face(584, 340, 1.2)}
      <path d="M 578 362 L 584 370 L 590 362 Z" fill="#ff8eb8"/>
      <path d="M 546 360 H 510 M 548 372 H 514 M 622 360 H 658 M 620 372 H 654" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <path d="M 564 416 Q 572 398 566 384 M 590 414 Q 598 396 592 382" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.9"/>
      <path d="${heartPath(584, 430, 32)}" fill="#fff" opacity="0.85"/>
      <path d="${heartPath(330, 420, 44)}" fill="#fff" opacity="0.7"/>
      <path d="M 784 256 Q 788 240 800 234" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="782" cy="268" r="6" fill="#fff" opacity="0.8"/>
      <path d="M 740 400 H 866 M 740 330 H 840" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
      ${sparkles([[930, 220, 14], [380, 200, 10], [960, 420, 10]])}
    `,
  };
}

function conePanel(apexX, apexY, cx, cy, rx, ry, x0, x1) {
  const pts = [`${apexX},${apexY}`];
  for (let i = 0; i <= 6; i += 1) {
    const x = x0 + ((x1 - x0) * i) / 6;
    const nx = (x - cx) / rx;
    pts.push(`${r0(x)},${r0(cy + ry * Math.sqrt(Math.max(0, 1 - nx * nx)))}`);
  }
  return pts.join(' ');
}

function carouselPony(prefix, cx, cy, dir) {
  const P = (dx, dy) => `${r0(cx + dx * dir)} ${r0(cy + dy)}`;
  const X = (dx) => r0(cx + dx * dir);
  const Y = (dy) => r0(cy + dy);
  const leg = (ax, ay, bx, by) => ({ tag: 'path', attrs: { d: capsule(X(ax), Y(ay), X(bx), Y(by), 26) } });
  return {
    regions: [
      { id: `${prefix}Body`, parts: [
        leg(-40, 18, -36, 96),
        leg(-62, 14, -92, 84),
        leg(40, 22, 44, 98),
        leg(64, 12, 104, 56),
        { tag: 'ellipse', attrs: { cx: X(0), cy: Y(0), rx: 96, ry: 44 } },
      ] },
      { id: `${prefix}Head`, parts: [
        { tag: 'path', attrs: { d: `M ${P(40, -22)} C ${P(70, -52)} ${P(92, -80)} ${P(104, -104)} L ${P(140, -86)} C ${P(124, -54)} ${P(104, -18)} ${P(86, 14)} Z` } },
        { tag: 'polygon', attrs: { points: `${X(104)},${Y(-124)} ${X(110)},${Y(-162)} ${X(128)},${Y(-126)}` } },
        { tag: 'ellipse', attrs: { cx: X(126), cy: Y(-102), rx: 44, ry: 30, transform: `rotate(${22 * dir} ${X(126)} ${Y(-102)})` } },
        { tag: 'ellipse', attrs: { cx: X(158), cy: Y(-84), rx: 22, ry: 19 } },
      ] },
      { id: `${prefix}Hair`, parts: [
        { tag: 'path', attrs: { d: `M ${P(32, -26)} C ${P(34, -62)} ${P(66, -98)} ${P(96, -130)} C ${P(108, -140)} ${P(122, -136)} ${P(120, -126)} C ${P(98, -102)} ${P(80, -64)} ${P(66, -22)} Z` } },
        { tag: 'path', attrs: { d: `M ${P(-86, -8)} C ${P(-132, -22)} ${P(-152, 30)} ${P(-122, 50)} C ${P(-148, 82)} ${P(-104, 104)} ${P(-94, 62)} C ${P(-100, 40)} ${P(-84, 20)} ${P(-86, -8)} Z` } },
      ] },
      { id: `${prefix}Saddle`, tag: 'path', attrs: { d: `M ${P(-34, -38)} Q ${P(0, -54)} ${P(34, -38)} L ${P(28, -2)} Q ${P(0, 8)} ${P(-28, -2)} Z` } },
    ],
    faces: `
      ${face(X(122), Y(-106), 0.55)}
      <ellipse cx="${X(168)}" cy="${Y(-86)}" rx="4" ry="3" fill="${INK}"/>
      <path d="${heartPath(X(0), Y(-18), 26)}" fill="#fff" opacity="0.85"/>
    `,
  };
}

function carouselPage() {
  const apex = [500, 96];
  const rim = { cx: 500, cy: 250, rx: 300, ry: 40 };
  const edges = [200, 300, 400, 500, 600, 700, 800];
  const panels = edges.slice(0, -1).map((x0, index) => ({
    id: `roof${index + 1}`,
    tag: 'polygon',
    attrs: { points: conePanel(apex[0], apex[1], rim.cx, rim.cy, rim.rx, rim.ry, x0, edges[index + 1]) },
  }));
  const rimY = (x) => rim.cy + rim.ry * Math.sqrt(Math.max(0, 1 - ((x - rim.cx) / rim.rx) ** 2));
  let valance = `M 200 ${r0(rimY(200))}`;
  for (let x = 220; x <= 800; x += 20) valance += ` L ${x} ${r0(rimY(x))}`;
  valance += ` L 800 ${r0(rimY(800) + 40)}`;
  for (let x = 800; x > 200; x -= 50) {
    valance += ` Q ${x - 25} ${r0(rimY(x - 25) + 70)} ${x - 50} ${r0(rimY(x - 50) + 40)}`;
  }
  valance += ' Z';
  const left = carouselPony('pony1', 290, 484, 1);
  const right = carouselPony('pony2', 710, 500, -1);
  return {
    id: 'carousel',
    regions: [
      SKY,
      { id: 'cloudL', tag: 'path', attrs: { d: cloud(130, 150, 0.66) } },
      { id: 'cloudR', tag: 'path', attrs: { d: cloud(880, 130, 0.7) } },
      { id: 'ground', tag: 'ellipse', attrs: { cx: 500, cy: 1000, rx: 1040, ry: 380 }, backdrop: true },
      { id: 'pole', tag: 'rect', attrs: { x: 480, y: 260, width: 40, height: 360 } },
      { id: 'skirt', tag: 'ellipse', attrs: { cx: 500, cy: 640, rx: 336, ry: 54 } },
      { id: 'deck', tag: 'ellipse', attrs: { cx: 500, cy: 606, rx: 336, ry: 48 } },
      ...panels,
      { id: 'valance', tag: 'path', attrs: { d: valance } },
      { id: 'flag', tag: 'path', attrs: { d: 'M 500 30 C 532 18 552 42 580 30 C 558 50 536 66 500 56 Z' } },
      ...left.regions,
      ...right.regions,
    ],
    dots: {
      sky: 'sky', cloudL: 'blush', cloudR: 'lilac', ground: 'mint', pole: 'sun', skirt: 'rose', deck: 'lilac',
      roof1: 'rose', roof2: 'blush', roof3: 'rose', roof4: 'blush', roof5: 'rose', roof6: 'blush', valance: 'sun',
      flag: 'rose', pony1Body: 'glitter', pony1Head: 'glitter', pony1Hair: 'rainbow', pony1Saddle: 'sky',
      pony2Body: 'peach', pony2Head: 'peach', pony2Hair: 'lilac', pony2Saddle: 'mint',
    },
    faces: `
      <path d="M 500 96 V 30" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="500" cy="96" r="12" fill="#ffd56a" stroke="${INK}" stroke-width="5"/>
      <g fill="none" stroke-linecap="round">
        <path d="M 290 300 V 590 M 710 300 V 600" stroke="${INK}" stroke-width="18"/>
        <path d="M 290 300 V 590 M 710 300 V 600" stroke="#ffd56a" stroke-width="9"/>
        <path d="M 290 300 V 590 M 710 300 V 600" stroke="#fff" stroke-width="9" stroke-dasharray="10 18"/>
      </g>
      ${left.faces}
      ${right.faces}
      ${[250, 330, 410, 500, 590, 670, 750].map((x) => `<circle cx="${x}" cy="${r0(282 + 28 * Math.sqrt(Math.max(0, 1 - ((x - 500) / 300) ** 2)))}" r="7" fill="#fff6c8" stroke="${INK}" stroke-width="3"/>`).join('')}
      ${grass(700, 30, 150)}
      ${grass(700, 860, 980)}
      ${sparkles([[330, 70, 14], [680, 60, 12], [60, 330, 10], [940, 330, 12]])}
    `,
  };
}

function bunnyPage() {
  const pickets = [];
  for (let x = 10; x < 1000; x += 90) {
    pickets.push({ tag: 'polygon', attrs: { points: `${x},560 ${x},400 ${x + 25},372 ${x + 50},400 ${x + 50},560` } });
  }
  return {
    id: 'bunny',
    regions: [
      SKY,
      { id: 'sun', tag: 'circle', attrs: { cx: 130, cy: 110, r: 60 } },
      { id: 'cloud', tag: 'path', attrs: { d: cloud(760, 110, 0.8) } },
      { id: 'fence', parts: [
        { tag: 'rect', attrs: { x: -20, y: 420, width: 1040, height: 24 } },
        { tag: 'rect', attrs: { x: -20, y: 480, width: 1040, height: 24 } },
        ...pickets,
      ] },
      { id: 'hill', tag: 'ellipse', attrs: { cx: 500, cy: 1070, rx: 1060, ry: 540 }, backdrop: true },
      { id: 'soil', tag: 'ellipse', attrs: { cx: 370, cy: 664, rx: 220, ry: 58 } },
      { id: 'tops', parts: [leaf(248, 600, -62), leaf(272, 600, 62), leaf(348, 600, -62), leaf(372, 600, 62), leaf(448, 600, -62), leaf(472, 600, 62)] },
      { id: 'carrots', parts: [
        { tag: 'path', attrs: { d: dome(260, 612, 36, 30) } },
        { tag: 'path', attrs: { d: dome(360, 618, 36, 30) } },
        { tag: 'path', attrs: { d: dome(460, 614, 36, 30) } },
      ] },
      { id: 'can', tag: 'path', attrs: { d: 'M 40 548 L 204 548 L 192 690 Q 122 708 52 690 Z' } },
      { id: 'handle', tag: 'path', attrs: { d: 'M 64 550 C 64 470 180 470 180 550 L 156 550 C 156 502 88 502 88 550 Z' } },
      { id: 'spout', parts: [
        { tag: 'path', attrs: { d: 'M 186 640 L 292 540 L 310 558 L 194 672 Z' } },
        { tag: 'polygon', attrs: { points: '286,534 312,496 350,528 314,566' } },
      ] },
      { id: 'drops', parts: [
        { tag: 'path', attrs: { d: drop(382, 514, 22) } },
        { tag: 'path', attrs: { d: drop(420, 548, 20) } },
        { tag: 'path', attrs: { d: drop(362, 552, 20) } },
      ] },
      { id: 'tail', tag: 'circle', attrs: { cx: 800, cy: 600, r: 44 } },
      { id: 'ears', parts: [
        { tag: 'ellipse', attrs: { cx: 604, cy: 240, rx: 34, ry: 92, transform: 'rotate(-14 604 240)' } },
        { tag: 'ellipse', attrs: { cx: 700, cy: 236, rx: 34, ry: 92, transform: 'rotate(12 700 236)' } },
      ] },
      { id: 'earIn', parts: [
        { tag: 'ellipse', attrs: { cx: 604, cy: 246, rx: 15, ry: 62, transform: 'rotate(-14 604 246)' } },
        { tag: 'ellipse', attrs: { cx: 700, cy: 242, rx: 15, ry: 62, transform: 'rotate(12 700 242)' } },
      ] },
      { id: 'body', tag: 'ellipse', attrs: { cx: 660, cy: 550, rx: 134, ry: 118 } },
      { id: 'belly', tag: 'ellipse', attrs: { cx: 660, cy: 580, rx: 80, ry: 78 } },
      { id: 'feet', parts: [
        { tag: 'ellipse', attrs: { cx: 590, cy: 662, rx: 56, ry: 28 } },
        { tag: 'ellipse', attrs: { cx: 730, cy: 662, rx: 56, ry: 28 } },
      ] },
      { id: 'head', tag: 'circle', attrs: { cx: 652, cy: 372, r: 98 } },
      { id: 'bigTop', parts: [
        { tag: 'ellipse', attrs: { cx: 638, cy: 494, rx: 13, ry: 32, transform: 'rotate(-24 638 494)' } },
        { tag: 'ellipse', attrs: { cx: 682, cy: 494, rx: 13, ry: 32, transform: 'rotate(24 682 494)' } },
        { tag: 'ellipse', attrs: { cx: 660, cy: 484, rx: 13, ry: 36 } },
      ] },
      { id: 'bigCarrot', tag: 'path', attrs: { d: 'M 626 526 Q 660 508 694 526 L 670 650 Q 660 664 650 650 Z' } },
      { id: 'paws', parts: [
        { tag: 'ellipse', attrs: { cx: 622, cy: 566, rx: 28, ry: 21 } },
        { tag: 'ellipse', attrs: { cx: 698, cy: 566, rx: 28, ry: 21 } },
      ] },
      { id: 'flyL', parts: butterflySide(420, 250, 42, -1) },
      { id: 'flyR', parts: butterflySide(420, 250, 42, 1) },
      { id: 'flower', parts: petals(910, 630, 36) },
    ],
    dots: {
      sky: 'sky', sun: 'sun', cloud: 'lilac', fence: 'blush', hill: 'mint', soil: 'peach', tops: 'mint', carrots: 'peach',
      can: 'sky', handle: 'lilac', spout: 'sky', drops: 'sky', tail: 'glitter', ears: 'glitter', earIn: 'rose',
      body: 'glitter', belly: 'blush', feet: 'blush', head: 'glitter', bigTop: 'mint', bigCarrot: 'peach', paws: 'blush',
      flyL: 'rose', flyR: 'lilac', flower: 'sun',
    },
    faces: `
      ${sunFace(130, 110)}
      ${face(652, 376, 1.3)}
      <path d="M 644 398 L 652 408 L 660 398 Z" fill="#ff8eb8"/>
      <path d="M 610 396 H 568 M 612 410 H 572 M 694 396 H 736 M 692 410 H 732" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <path d="M 646 544 H 664 M 652 592 H 668 M 654 620 H 664" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity="0.6"/>
      <path d="M 90 590 H 170" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.8"/>
      ${butterflyBody(420, 250)}
      ${stems([[910, 666, 760]])}
      ${flowerCenter(910, 630)}
      ${grass(730, 440, 540)}
      ${sparkles([[330, 70, 12], [520, 130, 10], [960, 260, 12]])}
    `,
  };
}

function puppyPage() {
  return {
    id: 'puppy',
    regions: [
      { id: 'wall', tag: 'rect', attrs: { x: 0, y: 0, width: 1000, height: 750 }, line: false, backdrop: true },
      { id: 'tiles', tag: 'path', attrs: { d: 'M -20 250 Q 40 226 100 250 Q 160 226 220 250 Q 280 226 340 250 Q 400 226 460 250 Q 520 226 580 250 Q 640 226 700 250 Q 760 226 820 250 Q 880 226 940 250 Q 1000 226 1060 250 V 620 H -20 Z' } },
      { id: 'floor', tag: 'rect', attrs: { x: -20, y: 600, width: 1040, height: 190 }, backdrop: true },
      { id: 'window', tag: 'circle', attrs: { cx: 140, cy: 130, r: 72 } },
      { id: 'towel', tag: 'path', attrs: { d: 'M 830 150 H 950 V 420 Q 890 440 830 420 Z' } },
      { id: 'stripe', tag: 'rect', attrs: { x: 830, y: 340, width: 120, height: 34 } },
      { id: 'plant', tag: 'path', attrs: { d: blob(96, 520, 70, 60, 7, 0.3, 0.4) } },
      { id: 'pot', tag: 'polygon', attrs: { points: '40,560 152,560 138,668 54,668' } },
      { id: 'mat', tag: 'ellipse', attrs: { cx: 520, cy: 700, rx: 290, ry: 40 } },
      { id: 'feet', parts: [
        { tag: 'ellipse', attrs: { cx: 300, cy: 650, rx: 40, ry: 30 } },
        { tag: 'ellipse', attrs: { cx: 720, cy: 650, rx: 40, ry: 30 } },
      ] },
      { id: 'tub', tag: 'path', attrs: { d: 'M 210 420 H 810 C 810 560 730 646 510 646 C 290 646 210 560 210 420 Z' } },
      { id: 'head', tag: 'circle', attrs: { cx: 470, cy: 250, r: 92 } },
      { id: 'earL', tag: 'path', attrs: { d: 'M 398 186 C 336 186 312 270 330 336 C 344 376 392 356 400 306 Z' } },
      { id: 'earR', tag: 'path', attrs: { d: 'M 542 186 C 604 186 628 270 610 336 C 596 376 548 356 540 306 Z' } },
      { id: 'spot', tag: 'ellipse', attrs: { cx: 500, cy: 232, rx: 34, ry: 30 } },
      { id: 'muzzle', tag: 'ellipse', attrs: { cx: 470, cy: 292, rx: 50, ry: 36 } },
      { id: 'foam', tag: 'path', attrs: { d: bumpyTop(230, 790, 420, 330, 8) } },
      { id: 'rim', tag: 'rect', attrs: { x: 186, y: 404, width: 648, height: 40, rx: 20 } },
      { id: 'duck', parts: [
        { tag: 'ellipse', attrs: { cx: 700, cy: 316, rx: 62, ry: 40 } },
        { tag: 'circle', attrs: { cx: 734, cy: 262, r: 34 } },
      ] },
      { id: 'wing', tag: 'ellipse', attrs: { cx: 682, cy: 318, rx: 40, ry: 25, transform: 'rotate(-14 682 318)' } },
      { id: 'beak', tag: 'polygon', attrs: { points: '756,246 818,262 756,288' }, hit: hit(784, 266, 30) },
      { id: 'bubbles', parts: [
        { tag: 'circle', attrs: { cx: 270, cy: 250, r: 30 } },
        { tag: 'circle', attrs: { cx: 320, cy: 170, r: 20 } },
        { tag: 'circle', attrs: { cx: 620, cy: 140, r: 26 } },
        { tag: 'circle', attrs: { cx: 580, cy: 70, r: 16 } },
        { tag: 'circle', attrs: { cx: 900, cy: 520, r: 24 } },
      ], small: true },
    ],
    dots: {
      wall: 'sky', tiles: 'mint', floor: 'lilac', window: 'sun', towel: 'rose', stripe: 'sun', plant: 'mint', pot: 'peach',
      mat: 'blush', feet: 'sun', tub: 'glitter', head: 'peach', earL: 'lilac', earR: 'lilac', spot: 'lilac', muzzle: 'blush',
      foam: 'glitter', rim: 'sky', duck: 'sun', wing: 'sun', beak: 'peach', bubbles: 'rainbow',
    },
    faces: `
      <path d="M 140 60 V 200 M 70 130 H 210" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M 104 100 Q 116 88 130 92" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
      <path d="M 814 140 H 966" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      <circle cx="890" cy="130" r="10" fill="#ffd56a" stroke="${INK}" stroke-width="4"/>
      <path d="M 70 522 L 60 482 M 112 518 L 124 474" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <g class="fc-face">
        <ellipse cx="412" cy="264" rx="11" ry="7" fill="#ffb3c7"/>
        <ellipse cx="530" cy="264" rx="11" ry="7" fill="#ffb3c7"/>
        <circle cx="444" cy="242" r="7" fill="${INK}"/>
        <circle cx="498" cy="242" r="7" fill="${INK}"/>
        <circle cx="446.5" cy="239.5" r="2.4" fill="#fff"/>
        <circle cx="500.5" cy="239.5" r="2.4" fill="#fff"/>
        <ellipse cx="470" cy="280" rx="14" ry="10" fill="${INK}"/>
        <path d="M 470 290 V 300 M 452 300 Q 470 316 488 300" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
        <path d="M 462 306 Q 470 324 478 306 Z" fill="#ff8eb8"/>
      </g>
      <circle cx="744" cy="254" r="5" fill="${INK}"/>
      <circle cx="746" cy="252" r="1.8" fill="#fff"/>
      <path d="M 262 238 Q 270 232 278 236 M 612 130 Q 620 124 628 128" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <path d="M 300 480 Q 350 470 380 490 M 620 500 Q 670 486 700 500" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.8"/>
      ${sparkles([[360, 80, 12], [940, 60, 12], [980, 300, 10]])}
    `,
  };
}

function owlPage() {
  return {
    id: 'owl',
    regions: [
      SKY,
      { id: 'moon', tag: 'path', attrs: { d: crescent(830, 130, 76) } },
      { id: 'stars', parts: [
        { tag: 'path', attrs: { d: starPath(560, 90, 30, 13) } },
        { tag: 'path', attrs: { d: starPath(700, 220, 26, 11) } },
        { tag: 'path', attrs: { d: starPath(950, 330, 24, 10) } },
        { tag: 'path', attrs: { d: starPath(420, 180, 22, 10) } },
      ] },
      { id: 'cloud', tag: 'path', attrs: { d: cloud(860, 440, 0.6) } },
      { id: 'hill', tag: 'ellipse', attrs: { cx: 500, cy: 1010, rx: 1040, ry: 360 }, backdrop: true },
      { id: 'trunk', tag: 'path', attrs: { d: 'M 140 780 C 172 620 182 420 170 250 L 290 250 C 280 420 292 620 340 780 Z' } },
      { id: 'branch', tag: 'path', attrs: { d: 'M 270 424 C 400 404 560 414 790 386 L 794 418 C 560 452 400 450 272 466 Z' } },
      { id: 'leaves', tag: 'path', attrs: { d: blob(210, 150, 200, 120, 9, 0.24) } },
      { id: 'hole', tag: 'ellipse', attrs: { cx: 224, cy: 572, rx: 32, ry: 46 } },
      { id: 'tufts', parts: [
        { tag: 'polygon', attrs: { points: '490,236 476,166 530,214' } },
        { tag: 'polygon', attrs: { points: '650,236 664,166 610,214' } },
      ] },
      { id: 'body', tag: 'ellipse', attrs: { cx: 570, cy: 318, rx: 104, ry: 122 } },
      { id: 'wingL', tag: 'ellipse', attrs: { cx: 474, cy: 344, rx: 38, ry: 82, transform: 'rotate(14 474 344)' } },
      { id: 'wingR', tag: 'ellipse', attrs: { cx: 666, cy: 344, rx: 38, ry: 82, transform: 'rotate(-14 666 344)' } },
      { id: 'belly', tag: 'ellipse', attrs: { cx: 570, cy: 366, rx: 64, ry: 70 } },
      { id: 'eyes', parts: [
        { tag: 'circle', attrs: { cx: 530, cy: 264, r: 36 } },
        { tag: 'circle', attrs: { cx: 610, cy: 264, r: 36 } },
      ] },
      { id: 'beak', tag: 'polygon', attrs: { points: '570,282 594,306 570,340 546,306' }, hit: hit(570, 308, 30) },
      { id: 'feet', parts: [
        { tag: 'ellipse', attrs: { cx: 544, cy: 438, rx: 22, ry: 13 } },
        { tag: 'ellipse', attrs: { cx: 596, cy: 438, rx: 22, ry: 13 } },
      ], hit: [hit(542, 446, 30), hit(598, 446, 30)] },
      { id: 'mushStem', tag: 'rect', attrs: { x: 836, y: 640, width: 48, height: 70, rx: 14 } },
      { id: 'mushCap', tag: 'path', attrs: { d: dome(860, 590, 78, 58) } },
      { id: 'bush', tag: 'path', attrs: { d: blob(560, 700, 150, 56, 9, 0.28) } },
    ],
    dots: {
      sky: 'lilac', moon: 'sun', stars: 'sun', cloud: 'sky', hill: 'mint', trunk: 'peach', branch: 'peach', leaves: 'mint',
      hole: 'lilac', tufts: 'lilac', body: 'lilac', wingL: 'rose', wingR: 'rose', belly: 'blush', eyes: 'sun',
      beak: 'peach', feet: 'peach', mushStem: 'blush', mushCap: 'rose', bush: 'mint',
    },
    dotAt: { eyes: [530, 240, 11] },
    faces: `
      <g class="fc-face">
        <circle cx="534" cy="268" r="15" fill="${INK}"/>
        <circle cx="606" cy="268" r="15" fill="${INK}"/>
        <circle cx="539" cy="262" r="5" fill="#fff"/>
        <circle cx="611" cy="262" r="5" fill="#fff"/>
        <ellipse cx="506" cy="316" rx="12" ry="7" fill="#ffb3c7"/>
        <ellipse cx="634" cy="316" rx="12" ry="7" fill="#ffb3c7"/>
      </g>
      <path d="M 540 378 Q 552 368 564 378 M 576 378 Q 588 368 600 378 M 556 404 Q 568 394 580 404" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity="0.6"/>
      <path d="M 818 100 Q 812 120 822 136" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
      <path d="M 200 360 Q 214 380 204 404 M 250 640 Q 262 666 256 690" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" opacity="0.5"/>
      <circle cx="840" cy="608" r="10" fill="#fff" opacity="0.9"/>
      <circle cx="884" cy="620" r="8" fill="#fff" opacity="0.9"/>
      ${twinkles([[380, 60, 12], [100, 330, 10], [930, 460, 12], [760, 520, 9], [300, 330, 8]])}
      <g fill="#ffe56a" opacity="0.9">
        <circle cx="380" cy="560" r="6"/><circle cx="740" cy="600" r="5"/><circle cx="930" cy="520" r="6"/>
      </g>
    `,
  };
}

function rocketPage() {
  return {
    id: 'rocket',
    regions: [
      { id: 'space', tag: 'rect', attrs: { x: 0, y: 0, width: 1000, height: 750 }, line: false, backdrop: true },
      { id: 'planet', tag: 'circle', attrs: { cx: 800, cy: 180, r: 92 } },
      { id: 'ring', tag: 'path', attrs: { d: ring(800, 180, 156, 38, 112, 20), transform: 'rotate(-16 800 180)' } },
      { id: 'moonlet', tag: 'circle', attrs: { cx: 150, cy: 150, r: 56 } },
      { id: 'comet', tag: 'path', attrs: { d: starPath(330, 110, 36, 16) } },
      { id: 'ground', tag: 'ellipse', attrs: { cx: 500, cy: 1030, rx: 1100, ry: 390 }, backdrop: true },
      { id: 'craters', parts: [
        { tag: 'ellipse', attrs: { cx: 170, cy: 700, rx: 70, ry: 20 } },
        { tag: 'ellipse', attrs: { cx: 830, cy: 690, rx: 56, ry: 18 } },
        { tag: 'ellipse', attrs: { cx: 620, cy: 730, rx: 48, ry: 13 } },
      ] },
      { id: 'starFriend', tag: 'path', attrs: { d: starPath(190, 560, 86, 40) } },
      { id: 'flag', tag: 'path', attrs: { d: 'M 866 480 H 962 L 938 512 L 962 544 H 866 Z' } },
      { id: 'flame', tag: 'path', attrs: { d: 'M 430 578 C 438 640 468 680 480 724 C 492 680 522 640 530 578 Z' } },
      { id: 'flameIn', tag: 'path', attrs: { d: 'M 454 578 C 460 620 474 650 480 682 C 486 650 500 620 506 578 Z' } },
      { id: 'finL', tag: 'path', attrs: { d: 'M 406 466 C 360 488 336 540 344 596 L 420 566 Z' } },
      { id: 'finR', tag: 'path', attrs: { d: 'M 554 466 C 600 488 624 540 616 596 L 540 566 Z' } },
      { id: 'nozzle', tag: 'rect', attrs: { x: 424, y: 552, width: 112, height: 34, rx: 12 } },
      { id: 'body', tag: 'path', attrs: { d: 'M 402 560 C 390 440 400 300 480 196 C 560 300 570 440 558 560 Z' } },
      { id: 'nose', tag: 'path', attrs: { d: 'M 424 284 C 442 248 458 222 480 196 C 502 222 518 248 536 284 Z' } },
      { id: 'band', tag: 'path', attrs: { d: 'M 398 470 H 562 L 562 506 H 398 Z' } },
      { id: 'window', tag: 'circle', attrs: { cx: 480, cy: 372, r: 52 } },
      { id: 'kitten', parts: [
        { tag: 'circle', attrs: { cx: 480, cy: 384, r: 32 } },
        { tag: 'polygon', attrs: { points: '452,370 452,338 476,356' } },
        { tag: 'polygon', attrs: { points: '508,370 508,338 484,356' } },
      ] },
    ],
    dots: {
      space: 'lilac', planet: 'peach', ring: 'sun', moonlet: 'sky', comet: 'sun', ground: 'mint', craters: 'blush',
      starFriend: 'sun', flag: 'rose', flame: 'peach', flameIn: 'sun', finL: 'rose', finR: 'rose', nozzle: 'lilac',
      body: 'glitter', nose: 'rose', band: 'sky', window: 'sky', kitten: 'blush',
    },
    faces: `
      ${twinkles([[60, 60, 12], [260, 240, 10], [620, 80, 14], [950, 60, 10], [960, 400, 12], [640, 330, 9], [80, 400, 10], [700, 470, 8]])}
      <circle cx="132" cy="136" r="10" fill="none" stroke="${INK}" stroke-width="4" opacity="0.5"/>
      <circle cx="170" cy="170" r="7" fill="none" stroke="${INK}" stroke-width="4" opacity="0.5"/>
      <path d="M 296 128 Q 250 150 200 150 M 300 100 Q 250 110 210 100" fill="none" stroke="#fff6c8" stroke-width="7" stroke-linecap="round" opacity="0.8"/>
      <path d="M 866 480 V 640" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <path d="${heartPath(906, 516, 30)}" fill="#fff" opacity="0.9"/>
      ${face(190, 572, 1.1)}
      ${face(480, 390, 0.62)}
      <path d="M 450 392 H 432 M 450 400 H 434 M 510 392 H 528 M 510 400 H 526" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
      <path d="M 448 346 Q 462 330 480 330" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity="0.8"/>
      <circle cx="420" cy="520" r="4" fill="${INK}"/><circle cx="540" cy="520" r="4" fill="${INK}"/>
    `,
  };
}

function snowPage() {
  const tree = (x, s) => [
    { tag: 'polygon', attrs: { points: `${x},${r0(420 - 170 * s)} ${r0(x - 60 * s)},${r0(420 - 60 * s)} ${r0(x + 60 * s)},${r0(420 - 60 * s)}` } },
    { tag: 'polygon', attrs: { points: `${x},${r0(420 - 120 * s)} ${r0(x - 80 * s)},${r0(420 + 20 * s)} ${r0(x + 80 * s)},${r0(420 + 20 * s)}` } },
    { tag: 'polygon', attrs: { points: `${x},${r0(420 - 50 * s)} ${r0(x - 100 * s)},${r0(420 + 110 * s)} ${r0(x + 100 * s)},${r0(420 + 110 * s)}` } },
  ];
  return {
    id: 'snow',
    regions: [
      SKY,
      { id: 'sun', tag: 'circle', attrs: { cx: 880, cy: 100, r: 56 } },
      { id: 'hillBack', tag: 'ellipse', attrs: { cx: 260, cy: 720, rx: 540, ry: 250 }, backdrop: true },
      { id: 'treeL', parts: tree(110, 1.05) },
      { id: 'treeR', parts: tree(930, 0.8) },
      { id: 'chimney', tag: 'rect', attrs: { x: 760, y: 262, width: 44, height: 90 } },
      { id: 'walls', tag: 'rect', attrs: { x: 580, y: 384, width: 240, height: 230 } },
      { id: 'roof', tag: 'polygon', attrs: { points: '548,404 700,252 852,404' } },
      { id: 'roofSnow', tag: 'path', attrs: { d: 'M 700 236 L 796 334 Q 774 354 752 336 Q 730 360 704 338 Q 678 360 654 336 Q 630 354 604 332 Z' } },
      { id: 'door', tag: 'path', attrs: { d: archDoor(612, 520, 72, 620) } },
      { id: 'window', tag: 'rect', attrs: { x: 720, y: 440, width: 72, height: 68, rx: 10 } },
      { id: 'snow', tag: 'path', attrs: { d: 'M -20 580 Q 250 540 500 580 Q 760 620 1020 570 V 780 H -20 Z' }, backdrop: true },
      { id: 'snowBottom', tag: 'circle', attrs: { cx: 330, cy: 604, r: 104 } },
      { id: 'snowMid', tag: 'circle', attrs: { cx: 330, cy: 462, r: 76 } },
      { id: 'snowHead', tag: 'circle', attrs: { cx: 330, cy: 340, r: 60 } },
      { id: 'mittens', parts: [
        { tag: 'ellipse', attrs: { cx: 196, cy: 396, rx: 26, ry: 22 } },
        { tag: 'ellipse', attrs: { cx: 466, cy: 388, rx: 26, ry: 22 } },
      ], small: true },
      { id: 'scarf', parts: [
        { tag: 'path', attrs: { d: 'M 272 392 Q 330 418 388 392 L 392 422 Q 330 448 268 422 Z' } },
        { tag: 'path', attrs: { d: 'M 346 424 L 392 500 L 362 510 L 328 432 Z' } },
      ] },
      { id: 'hat', parts: [
        { tag: 'rect', attrs: { x: 270, y: 276, width: 120, height: 20, rx: 10 } },
        { tag: 'rect', attrs: { x: 292, y: 202, width: 76, height: 80, rx: 10 } },
      ] },
      { id: 'hatBand', tag: 'rect', attrs: { x: 292, y: 244, width: 76, height: 32 } },
      { id: 'nose', tag: 'polygon', attrs: { points: '330,334 404,352 330,370' }, hit: hit(366, 352, 22) },
    ],
    dots: {
      sky: 'sky', sun: 'sun', hillBack: 'lilac', treeL: 'mint', treeR: 'mint', chimney: 'rose', walls: 'peach',
      roof: 'rose', roofSnow: 'glitter', door: 'lilac', window: 'sun', snow: 'glitter', snowBottom: 'blush',
      snowMid: 'blush', snowHead: 'blush', mittens: 'rose', scarf: 'rose', hat: 'lilac', hatBand: 'sun', nose: 'peach',
    },
    dotAt: { snowHead: [278, 326, 9] },
    faces: `
      ${sunFace(880, 100)}
      <path d="M 196 396 L 262 440 M 466 388 L 400 436" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <path d="M 756 440 V 508 M 720 474 H 792" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="660" cy="580" r="6" fill="#ffd56a" stroke="${INK}" stroke-width="4"/>
      <g class="fc-face">
        <circle cx="310" cy="322" r="6.5" fill="${INK}"/>
        <circle cx="350" cy="322" r="6.5" fill="${INK}"/>
        <circle cx="312" cy="320" r="2.2" fill="#fff"/>
        <circle cx="352" cy="320" r="2.2" fill="#fff"/>
        <ellipse cx="296" cy="352" rx="10" ry="6" fill="#ffb3c7"/>
        <ellipse cx="364" cy="366" rx="10" ry="6" fill="#ffb3c7"/>
        <path d="M 308 376 Q 330 390 352 376" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      </g>
      <g fill="${INK}"><circle cx="330" cy="456" r="7"/><circle cx="330" cy="490" r="7"/><circle cx="330" cy="580" r="8"/><circle cx="330" cy="620" r="8"/></g>
      <path d="M 766 250 Q 790 230 774 206 Q 800 188 790 160" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity="0.9"/>
      ${snowflakes([[60, 60, 14], [230, 150, 12], [470, 80, 16], [600, 190, 12], [960, 250, 12], [520, 300, 10], [60, 580, 12]])}
    `,
  };
}

function trainPage() {
  const bands = [
    [440, 400],
    [396, 356],
    [352, 312],
  ];
  return {
    id: 'train',
    regions: [
      SKY,
      { id: 'sun', tag: 'circle', attrs: { cx: 880, cy: 100, r: 56 } },
      ...bands.map(([outer, inner], index) => ({
        id: `band${index + 1}`,
        tag: 'path',
        attrs: { d: rainbowBand(560, 580, outer, inner) },
      })),
      { id: 'puffs', parts: [
        { tag: 'path', attrs: { d: cloud(210, 330, 0.42) } },
        { tag: 'path', attrs: { d: cloud(150, 230, 0.5) } },
        { tag: 'path', attrs: { d: cloud(250, 140, 0.56) } },
      ] },
      { id: 'hill', tag: 'ellipse', attrs: { cx: 500, cy: 1000, rx: 1060, ry: 420 }, backdrop: true },
      { id: 'track', tag: 'rect', attrs: { x: -20, y: 640, width: 1040, height: 26 } },
      { id: 'front', tag: 'polygon', attrs: { points: '76,646 146,566 150,646' } },
      { id: 'chimney', parts: [
        { tag: 'path', attrs: { d: 'M 186 494 L 174 404 H 256 L 244 494 Z' } },
        { tag: 'rect', attrs: { x: 160, y: 386, width: 110, height: 26, rx: 12 } },
      ] },
      { id: 'boiler', tag: 'rect', attrs: { x: 136, y: 486, width: 214, height: 116, rx: 38 } },
      { id: 'dome', tag: 'path', attrs: { d: dome(292, 450, 34, 40) } },
      { id: 'cab', tag: 'rect', attrs: { x: 330, y: 396, width: 152, height: 208, rx: 16 } },
      { id: 'cabRoof', tag: 'rect', attrs: { x: 314, y: 372, width: 184, height: 36, rx: 16 } },
      { id: 'cabWindow', tag: 'rect', attrs: { x: 360, y: 420, width: 94, height: 84, rx: 16 } },
      { id: 'driver', parts: [
        { tag: 'circle', attrs: { cx: 407, cy: 472, r: 28 } },
        { tag: 'polygon', attrs: { points: '384,462 384,432 402,448' } },
        { tag: 'polygon', attrs: { points: '430,462 430,432 412,448' } },
      ] },
      { id: 'car1', tag: 'rect', attrs: { x: 514, y: 452, width: 190, height: 150, rx: 18 } },
      { id: 'gift', tag: 'rect', attrs: { x: 560, y: 376, width: 94, height: 80, rx: 10 } },
      { id: 'car2', tag: 'rect', attrs: { x: 734, y: 452, width: 190, height: 150, rx: 18 } },
      { id: 'balloons', parts: [
        { tag: 'ellipse', attrs: { cx: 790, cy: 316, rx: 40, ry: 50 } },
        { tag: 'ellipse', attrs: { cx: 872, cy: 290, rx: 40, ry: 50 } },
      ] },
      { id: 'wheels', parts: [
        { tag: 'circle', attrs: { cx: 186, cy: 612, r: 40 } },
        { tag: 'circle', attrs: { cx: 298, cy: 612, r: 40 } },
        { tag: 'circle', attrs: { cx: 424, cy: 616, r: 34 } },
        { tag: 'circle', attrs: { cx: 564, cy: 616, r: 34 } },
        { tag: 'circle', attrs: { cx: 656, cy: 616, r: 34 } },
        { tag: 'circle', attrs: { cx: 784, cy: 616, r: 34 } },
        { tag: 'circle', attrs: { cx: 876, cy: 616, r: 34 } },
      ] },
      { id: 'flower', parts: petals(560, 704, 28) },
    ],
    dots: {
      sky: 'sky', sun: 'sun', band1: 'rose', band2: 'sun', band3: 'sky', puffs: 'lilac', hill: 'mint', track: 'lilac',
      front: 'sun', chimney: 'lilac', boiler: 'rose', dome: 'sun', cab: 'blush', cabRoof: 'lilac', cabWindow: 'sky',
      driver: 'peach', car1: 'mint', gift: 'rose', car2: 'sun', balloons: 'rainbow', wheels: 'lilac', flower: 'rose',
    },
    faces: `
      ${sunFace(880, 100)}
      <path d="M 350 540 H 334 M 500 540 H 514 M 704 540 H 734" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      <g fill="${INK}"><rect x="40" y="664" width="30" height="12" rx="4"/><rect x="150" y="664" width="30" height="12" rx="4"/><rect x="260" y="664" width="30" height="12" rx="4"/><rect x="370" y="664" width="30" height="12" rx="4"/><rect x="480" y="664" width="30" height="12" rx="4"/><rect x="590" y="664" width="30" height="12" rx="4"/><rect x="700" y="664" width="30" height="12" rx="4"/><rect x="810" y="664" width="30" height="12" rx="4"/><rect x="920" y="664" width="30" height="12" rx="4"/></g>
      ${[186, 298, 424, 564, 656, 784, 876].map((x) => `<circle cx="${x}" cy="${x < 400 ? 612 : 616}" r="9" fill="#ffd56a" stroke="${INK}" stroke-width="4"/>`).join('')}
      <path d="M 607 376 V 456 M 560 414 H 654" fill="none" stroke="#fff" stroke-width="12"/>
      <path d="M 607 376 V 456 M 560 414 H 654" fill="none" stroke="${INK}" stroke-width="4"/>
      <path d="M 607 376 C 580 340 560 360 586 376 M 607 376 C 634 340 654 360 628 376" fill="#ff8eb8" stroke="${INK}" stroke-width="5"/>
      <path d="M 790 366 Q 800 410 800 456 M 872 340 Q 860 400 866 456" fill="none" stroke="${INK}" stroke-width="4"/>
      <path d="${heartPath(609, 530, 40)}" fill="#fff" opacity="0.85"/>
      <path d="${starPath(829, 530, 30, 14)}" fill="#fff" opacity="0.85"/>
      ${face(407, 478, 0.55)}
      <path d="M 200 520 H 320" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.8"/>
      ${stems([[560, 730, 760]])}
      ${flowerCenter(560, 704)}
      ${grass(716, 40, 300)}
      ${grass(716, 700, 980)}
    `,
  };
}

function mermaidPage() {
  return {
    id: 'mermaid',
    regions: [
      { id: 'water', tag: 'rect', attrs: { x: 0, y: 0, width: 1000, height: 750 }, line: false, backdrop: true },
      { id: 'sand', tag: 'ellipse', attrs: { cx: 500, cy: 1010, rx: 1060, ry: 360 }, backdrop: true },
      { id: 'weedL', tag: 'path', attrs: { d: 'M 60 770 C 30 690 90 650 60 570 C 30 510 90 470 80 400 C 124 470 112 520 122 580 C 152 640 112 700 122 770 Z' } },
      { id: 'weedR', tag: 'path', attrs: { d: 'M 930 770 C 900 700 960 650 930 580 C 900 520 950 470 960 420 C 990 480 1000 540 980 590 C 1010 650 970 710 980 770 Z' } },
      { id: 'coral', tag: 'path', attrs: { d: 'M 820 700 C 810 640 780 610 790 560 C 800 530 824 540 820 570 C 830 540 850 520 866 540 C 876 560 856 580 850 600 C 870 580 894 590 890 614 C 884 640 860 650 856 700 Z' } },
      { id: 'rock', tag: 'path', attrs: { d: blob(560, 620, 236, 104, 9, 0.12, 0.3) } },
      { id: 'hair', tag: 'path', attrs: { d: 'M 452 300 C 420 220 480 186 532 196 C 594 204 620 252 598 320 C 620 384 600 424 584 446 C 572 404 580 364 568 334 L 472 334 C 462 364 472 404 452 446 C 430 414 424 364 452 300 Z' } },
      { id: 'fin', tag: 'path', attrs: { d: 'M 744 574 C 780 516 852 516 872 540 C 842 560 824 576 852 612 C 820 632 768 624 744 574 Z' } },
      { id: 'tail', tag: 'path', attrs: { d: 'M 446 452 C 432 560 520 648 640 640 C 700 636 740 616 768 588 L 742 556 C 712 584 682 596 642 598 C 566 602 540 540 560 452 Z' } },
      { id: 'skin', parts: [
        { tag: 'path', attrs: { d: capsule(484, 366, 428, 440, 28) } },
        { tag: 'path', attrs: { d: capsule(556, 366, 612, 436, 28) } },
        { tag: 'path', attrs: { d: 'M 462 462 C 452 404 472 356 500 344 L 540 344 C 570 356 590 404 580 462 Z' } },
        { tag: 'circle', attrs: { cx: 520, cy: 290, r: 60 } },
      ] },
      { id: 'top', tag: 'path', attrs: { d: 'M 470 402 Q 494 376 520 400 Q 546 376 570 402 L 574 424 Q 520 440 466 424 Z' } },
      { id: 'bangs', tag: 'path', attrs: { d: 'M 462 286 C 456 234 500 216 530 222 C 566 228 584 254 580 288 C 566 262 546 256 530 264 C 514 250 488 256 462 286 Z' } },
      { id: 'tiara', tag: 'polygon', attrs: { points: '484,240 490,194 510,220 524,184 538,220 558,194 564,240' } },
      { id: 'fish1', parts: [
        { tag: 'ellipse', attrs: { cx: 200, cy: 230, rx: 70, ry: 40 } },
        { tag: 'polygon', attrs: { points: '138,230 90,192 98,230 90,268' } },
      ] },
      { id: 'fish2', parts: [
        { tag: 'ellipse', attrs: { cx: 810, cy: 200, rx: 58, ry: 34 } },
        { tag: 'polygon', attrs: { points: '862,200 906,170 900,200 906,230' } },
      ] },
      { id: 'starfish', tag: 'path', attrs: { d: starPath(230, 668, 58, 26) } },
      { id: 'shell', parts: [
        { tag: 'ellipse', attrs: { cx: 400, cy: 718, rx: 42, ry: 20 } },
        { tag: 'path', attrs: { d: dome(400, 680, 42, 36) } },
      ] },
      { id: 'bubbles', parts: [
        { tag: 'circle', attrs: { cx: 640, cy: 220, r: 22 } },
        { tag: 'circle', attrs: { cx: 680, cy: 150, r: 16 } },
        { tag: 'circle', attrs: { cx: 650, cy: 90, r: 12 } },
        { tag: 'circle', attrs: { cx: 360, cy: 120, r: 18 } },
      ], small: true },
    ],
    dots: {
      water: 'sky', sand: 'sun', weedL: 'mint', weedR: 'mint', coral: 'rose', rock: 'lilac', hair: 'rose', fin: 'mint',
      tail: 'mint', skin: 'peach', top: 'lilac', bangs: 'rose', tiara: 'sun', fish1: 'sun', fish2: 'peach',
      starfish: 'rose', shell: 'blush', bubbles: 'glitter',
    },
    dotAt: { rock: [360, 640] },
    faces: `
      <g stroke="#fff4c8" stroke-width="18" stroke-linecap="round" opacity="0.4" fill="none">
        <path d="M 250 0 L 320 220"/><path d="M 420 0 L 440 160"/><path d="M 760 0 L 700 200"/>
      </g>
      ${face(520, 300, 0.92)}
      <circle cx="524" cy="214" r="7" fill="#ff6ea8" stroke="#fff" stroke-width="3"/>
      <circle cx="216" cy="222" r="6" fill="${INK}"/><circle cx="218" cy="220" r="2" fill="#fff"/>
      <path d="M 232 242 Q 246 250 256 240" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="790" cy="194" r="5" fill="${INK}"/><circle cx="788" cy="192" r="1.8" fill="#fff"/>
      <path d="M 778 214 Q 766 220 758 212" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path d="M 620 610 Q 640 596 660 610 M 680 602 Q 700 588 720 600" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity="0.5"/>
      <path d="M 400 730 L 376 694 M 400 730 L 400 686 M 400 730 L 424 694" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <g fill="${INK}"><circle cx="214" cy="662" r="4.5"/><circle cx="246" cy="662" r="4.5"/></g>
      <path d="M 220 678 Q 230 686 240 678" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
      ${sparkles([[80, 90, 12], [930, 330, 12], [300, 420, 10]])}
    `,
  };
}

function mushroomPage() {
  return {
    id: 'mushroom',
    regions: [
      SKY,
      { id: 'sun', tag: 'circle', attrs: { cx: 110, cy: 110, r: 56 } },
      { id: 'cloud', tag: 'path', attrs: { d: cloud(880, 110, 0.72) } },
      { id: 'hill', tag: 'ellipse', attrs: { cx: 500, cy: 1040, rx: 1100, ry: 440 }, backdrop: true },
      { id: 'path', tag: 'path', attrs: { d: 'M 440 770 C 460 710 500 684 516 640 L 588 640 C 588 690 630 716 676 770 Z' } },
      { id: 'stem', tag: 'path', attrs: { d: 'M 400 644 C 410 560 400 460 420 380 L 640 380 C 660 460 650 560 664 644 Z' } },
      { id: 'cap', tag: 'path', attrs: { d: 'M 240 404 C 240 204 400 116 530 116 C 660 116 820 204 820 404 C 700 436 360 436 240 404 Z' } },
      { id: 'spots', parts: [
        { tag: 'circle', attrs: { cx: 370, cy: 262, r: 38 } },
        { tag: 'circle', attrs: { cx: 530, cy: 192, r: 32 } },
        { tag: 'circle', attrs: { cx: 690, cy: 268, r: 42 } },
        { tag: 'circle', attrs: { cx: 470, cy: 350, r: 26 } },
        { tag: 'circle', attrs: { cx: 610, cy: 356, r: 28 } },
      ] },
      { id: 'door', tag: 'path', attrs: { d: archDoor(508, 540, 80, 644) } },
      { id: 'window', tag: 'circle', attrs: { cx: 454, cy: 474, r: 32 } },
      { id: 'box', tag: 'rect', attrs: { x: 406, y: 508, width: 96, height: 30, rx: 9 } },
      { id: 'smallStem', tag: 'rect', attrs: { x: 796, y: 596, width: 40, height: 74, rx: 12 } },
      { id: 'smallCap', tag: 'path', attrs: { d: dome(816, 556, 64, 48) } },
      { id: 'snailBody', tag: 'path', attrs: { d: 'M 100 696 C 110 664 200 664 250 672 C 266 650 290 640 304 660 C 302 694 256 704 100 696 Z' } },
      { id: 'snailShell', tag: 'circle', attrs: { cx: 176, cy: 640, r: 50 } },
      { id: 'flower', parts: petals(930, 646, 30) },
      { id: 'leaves', parts: [leaf(900, 690, -30), leaf(960, 690, 30), leaf(384, 690, -24)] },
      { id: 'flyL', parts: butterflySide(150, 290, 36, -1) },
      { id: 'flyR', parts: butterflySide(150, 290, 36, 1) },
    ],
    dots: {
      sky: 'sky', sun: 'sun', cloud: 'lilac', hill: 'mint', path: 'peach', stem: 'blush', cap: 'rose', spots: 'glitter',
      door: 'lilac', window: 'sun', box: 'peach', smallStem: 'blush', smallCap: 'lilac', snailBody: 'mint',
      snailShell: 'sun', flower: 'rose', leaves: 'mint', flyL: 'sky', flyR: 'blush',
    },
    faces: `
      ${sunFace(110, 110)}
      <path d="M 454 446 V 502 M 426 474 H 482" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <circle cx="560" cy="600" r="7" fill="#ffd56a" stroke="${INK}" stroke-width="4"/>
      <g stroke="${INK}" stroke-width="4">
        <circle cx="426" cy="504" r="8" fill="#ff6ea8"/><circle cx="454" cy="500" r="8" fill="#ffe56a"/><circle cx="482" cy="504" r="8" fill="#c9b0ff"/>
      </g>
      <path d="M 176 640 m -30 0 a 30 30 0 1 1 30 30 a 20 20 0 1 1 -20 -20 a 10 10 0 1 1 10 10" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M 280 654 L 272 614 M 294 656 L 300 618" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="272" cy="612" r="5" fill="#ffd56a"/><circle cx="300" cy="616" r="5" fill="#ffd56a"/>
      ${face(276, 674, 0.55)}
      ${butterflyBody(150, 290)}
      ${stems([[930, 676, 760]])}
      ${flowerCenter(930, 646)}
      ${grass(720, 690, 780)}
      ${sparkles([[330, 70, 12], [700, 60, 12], [900, 320, 10], [60, 420, 10]])}
    `,
  };
}

function icecreamPage() {
  return {
    id: 'icecream',
    regions: [
      SKY,
      { id: 'sun', tag: 'circle', attrs: { cx: 880, cy: 96, r: 54 } },
      { id: 'cloud', tag: 'path', attrs: { d: cloud(170, 110, 0.78) } },
      { id: 'ground', tag: 'rect', attrs: { x: -20, y: 620, width: 1040, height: 170 }, backdrop: true },
      { id: 'balloon', tag: 'ellipse', attrs: { cx: 120, cy: 300, rx: 52, ry: 64 } },
      { id: 'u1', tag: 'polygon', attrs: { points: wedge(460, 250, 290, 180, 225, 160) } },
      { id: 'u2', tag: 'polygon', attrs: { points: wedge(460, 250, 290, 225, 270, 160) } },
      { id: 'u3', tag: 'polygon', attrs: { points: wedge(460, 250, 290, 270, 315, 160) } },
      { id: 'u4', tag: 'polygon', attrs: { points: wedge(460, 250, 290, 315, 360, 160) } },
      { id: 'pole', parts: [
        { tag: 'rect', attrs: { x: 450, y: 250, width: 20, height: 190 } },
        { tag: 'circle', attrs: { cx: 460, cy: 84, r: 16 } },
      ] },
      { id: 'bowl', tag: 'path', attrs: { d: 'M 270 360 H 410 C 410 414 378 424 340 424 C 302 424 270 414 270 360 Z' } },
      { id: 'wafer', tag: 'polygon', attrs: { points: '372,300 396,232 414,238 390,306' } },
      { id: 'sundae', tag: 'path', attrs: { d: blob(340, 336, 64, 34, 8, 0.3, 3.4) } },
      { id: 'cart', tag: 'rect', attrs: { x: 240, y: 440, width: 460, height: 170, rx: 24 } },
      { id: 'counter', tag: 'rect', attrs: { x: 222, y: 416, width: 496, height: 38, rx: 18 } },
      { id: 'panel', tag: 'rect', attrs: { x: 286, y: 478, width: 250, height: 104, rx: 18 } },
      { id: 'heart', tag: 'path', attrs: { d: heartPath(411, 540, 86) } },
      { id: 'wheels', parts: [
        { tag: 'circle', attrs: { cx: 330, cy: 634, r: 58 } },
        { tag: 'circle', attrs: { cx: 610, cy: 634, r: 58 } },
      ] },
      { id: 'cone', tag: 'polygon', attrs: { points: '752,420 888,420 820,652' } },
      { id: 'scoop1', tag: 'path', attrs: { d: blob(820, 404, 82, 50, 9, 0.2) } },
      { id: 'scoop2', tag: 'path', attrs: { d: blob(820, 320, 66, 46, 8, 0.22) } },
      { id: 'cherry', tag: 'circle', attrs: { cx: 820, cy: 256, r: 24 }, small: true, hit: hit(820, 252, 40) },
    ],
    dots: {
      sky: 'sky', sun: 'sun', cloud: 'blush', ground: 'lilac', balloon: 'rose', u1: 'rose', u2: 'glitter', u3: 'rose',
      u4: 'glitter', pole: 'sun', bowl: 'sky', wafer: 'peach', sundae: 'blush', cart: 'mint', counter: 'rose',
      panel: 'glitter', heart: 'rose', wheels: 'lilac', cone: 'peach', scoop1: 'blush', scoop2: 'mint', cherry: 'rose',
    },
    faces: `
      ${sunFace(880, 96)}
      <path d="M 120 364 Q 150 440 240 470" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path d="M 100 270 Q 106 256 120 252" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity="0.8"/>
      <path d="M 700 470 H 740 M 740 440 V 500" fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      <circle cx="330" cy="634" r="12" fill="#ffd56a" stroke="${INK}" stroke-width="4"/>
      <circle cx="610" cy="634" r="12" fill="#ffd56a" stroke="${INK}" stroke-width="4"/>
      <path d="M 776 468 L 850 542 M 800 440 L 870 510 M 768 510 L 834 576 M 864 468 L 790 542 M 876 500 L 804 572" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" opacity="0.45"/>
      ${face(820, 486, 0.92)}
      <g stroke-width="6" stroke-linecap="round">
        <path d="M 780 390 l 10 -6" stroke="#ff6ea8"/><path d="M 836 380 l 12 4" stroke="#7ec8ff"/><path d="M 806 420 l 8 8" stroke="#ffe56a"/>
        <path d="M 862 410 l 10 -4" stroke="#c9b0ff"/><path d="M 800 316 l 10 -6" stroke="#ff8eb8"/><path d="M 840 330 l 10 6" stroke="#7ee0b8"/>
        <path d="M 312 330 l 10 -6" stroke="#ff6ea8"/><path d="M 350 344 l 10 4" stroke="#7ec8ff"/>
      </g>
      <path d="M 826 234 Q 830 216 844 210" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      ${sparkles([[640, 60, 12], [980, 250, 12], [40, 460, 10], [940, 580, 10]])}
    `,
  };
}

export const morePages = [
  carriagePage(),
  teaPage(),
  carouselPage(),
  bunnyPage(),
  puppyPage(),
  owlPage(),
  rocketPage(),
  snowPage(),
  trainPage(),
  mermaidPage(),
  mushroomPage(),
  icecreamPage(),
];
