import {
  archDoor,
  archTower,
  balloonGores,
  butterflyBody,
  butterflySide,
  cloud,
  dome,
  face,
  flowerCenter,
  grass,
  heartPath,
  hit,
  leaf,
  petals,
  rainbowBand,
  sparkles,
  starPath,
  stems,
  sunFace,
} from './art-kit.js';
import { morePages } from './pages-more.js';
import { extraPages } from './pages-extra.js';
import { INK } from './paints.js';

function castlePage() {
  const winL = { cx: 304, cy: 468, r: 38 };
  const winR = { cx: 696, cy: 484, r: 38 };
  const heart = heartPath(500, 352, 78);
  return {
    id: 'castle',
    dots: {
      sky: 'sky', sun: 'sun', cloudL: 'blush', cloudR: 'lilac', wall: 'glitter', towerL: 'blush', towerR: 'peach',
      towerC: 'lilac', roofL: 'lilac', roofR: 'rose', roofC: 'sun', door: 'rose', winL: 'sky', winR: 'sky',
      heartWin: 'rose', flag: 'rose', hill: 'mint', path: 'peach', bushL: 'mint', bushR: 'mint', flowerL: 'rose',
      flowerR: 'lilac', leaves: 'mint', wingL: 'sky', wingR: 'sky', dress: 'rose', skin: 'peach', hair: 'sun', star: 'sun',
    },
    regions: [
      { id: 'sky', tag: 'rect', attrs: { x: 0, y: 0, width: 1000, height: 750 }, line: false, backdrop: true },
      { id: 'sun', tag: 'circle', attrs: { cx: 862, cy: 118, r: 68 } },
      { id: 'cloudL', tag: 'path', attrs: { d: cloud(168, 132, 1) } },
      { id: 'cloudR', tag: 'path', attrs: { d: cloud(690, 86, 0.82) } },
      { id: 'wall', tag: 'path', attrs: { d: 'M 348 800 V 430 H 652 V 800 Z' } },
      { id: 'towerL', tag: 'path', attrs: { d: 'M 214 800 V 348 H 394 V 800 Z' } },
      { id: 'towerR', tag: 'path', attrs: { d: 'M 606 800 V 364 H 786 V 800 Z' } },
      { id: 'towerC', tag: 'path', attrs: { d: 'M 424 458 V 228 H 576 V 458 Z' } },
      { id: 'roofL', tag: 'polygon', attrs: { points: '186,372 304,148 422,372' } },
      { id: 'roofR', tag: 'polygon', attrs: { points: '578,388 696,164 814,388' } },
      { id: 'roofC', tag: 'polygon', attrs: { points: '392,248 500,58 608,248' } },
      { id: 'door', tag: 'path', attrs: { d: archDoor(458, 500, 100, 800) } },
      { id: 'winL', tag: 'circle', attrs: winL, small: true, hit: hit(winL.cx, winL.cy, 56) },
      { id: 'winR', tag: 'circle', attrs: winR, small: true, hit: hit(winR.cx, winR.cy, 56) },
      { id: 'heartWin', tag: 'path', attrs: { d: heart }, small: true, hit: hit(500, 340, 52) },
      { id: 'flag', tag: 'path', attrs: { d: 'M 500 104 C 540 90 566 116 604 100 C 568 122 546 148 500 134 Z' }, small: true, hit: hit(552, 116, 46) },
      { id: 'hill', tag: 'ellipse', attrs: { cx: 500, cy: 1040, rx: 900, ry: 420 }, backdrop: true },
      { id: 'path', tag: 'polygon', attrs: { points: '458,600 558,600 660,750 360,750' } },
      { id: 'bushL', tag: 'ellipse', attrs: { cx: 360, cy: 648, rx: 58, ry: 32 } },
      { id: 'bushR', tag: 'ellipse', attrs: { cx: 650, cy: 656, rx: 64, ry: 34 } },
      { id: 'flowerL', parts: petals(132, 628, 42) },
      { id: 'flowerR', parts: petals(868, 640, 40) },
      { id: 'leaves', parts: [leaf(168, 668, -40), leaf(104, 676, 36), leaf(834, 684, 32), leaf(902, 676, -28)] },
      { id: 'wingL', parts: [
        { tag: 'ellipse', attrs: { cx: 62, cy: 318, rx: 46, ry: 24, transform: 'rotate(-32 62 318)' } },
        { tag: 'ellipse', attrs: { cx: 54, cy: 366, rx: 38, ry: 20, transform: 'rotate(22 54 366)' } },
      ] },
      { id: 'wingR', parts: [
        { tag: 'ellipse', attrs: { cx: 168, cy: 314, rx: 46, ry: 24, transform: 'rotate(32 168 314)' } },
        { tag: 'ellipse', attrs: { cx: 176, cy: 362, rx: 38, ry: 20, transform: 'rotate(-20 176 362)' } },
      ] },
      { id: 'dress', tag: 'path', attrs: { d: 'M 78 332 C 78 312 146 312 146 332 L 168 430 C 146 454 78 454 56 430 Z' } },
      { id: 'skin', tag: 'circle', attrs: { cx: 112, cy: 292, r: 34 } },
      { id: 'hair', tag: 'path', attrs: { d: 'M 80 300 C 74 246 112 228 154 250 C 166 272 148 292 136 284 C 150 258 112 250 92 276 C 84 288 80 300 80 300 Z' } },
      { id: 'star', tag: 'path', attrs: { d: starPath(196, 214, 28, 12) }, small: true, hit: hit(196, 214, 44) },
    ],
    faces: `
      ${sunFace(862, 118)}
      <path d="M 500 58 V 150" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <path d="M 274 468 H 334 M 304 438 V 498" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M 666 484 H 726 M 696 454 V 514" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M 478 630 V 530 M 538 630 V 530 M 508 630 V 545" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="508" cy="575" r="7" fill="#ffd56a" stroke="${INK}" stroke-width="4"/>
      <path d="${heartPath(508, 600, 22)}" fill="#ff6ea8" stroke="${INK}" stroke-width="4"/>
      ${face(112, 298, 1.05)}
      <path d="M 150 360 Q 176 300 196 230" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="148" cy="258" r="11" fill="#ff6ea8" stroke="#fff" stroke-width="4"/>
      <circle cx="148" cy="258" r="4" fill="#ffe56a"/>
      ${stems([[132, 668, 760], [868, 678, 760]])}
      ${flowerCenter(132, 628)}
      ${flowerCenter(868, 640)}
      ${grass(700, 40, 340)}
      ${grass(710, 680, 980)}
      ${sparkles([[40, 70, 14], [240, 70, 10], [960, 200, 12], [20, 220, 8]])}
    `,
  };
}

function unicornPage() {
  const bands = [
    [376, 338],
    [334, 296],
    [292, 254],
    [250, 212],
    // The last band tucks its inner edge under the body, so no sliver shows between them.
    [208, 158],
  ];
  return {
    id: 'unicorn',
    dots: {
      sky: 'sky', sun: 'sun', cloud: 'blush', band1: 'rose', band2: 'peach', band3: 'sun', band4: 'mint', band5: 'sky',
      hill: 'mint', tail: 'rainbow', legs: 'glitter', hooves: 'lilac', body: 'glitter', neck: 'glitter', mane: 'rainbow',
      head: 'glitter', snout: 'blush', ear: 'blush', horn: 'sun', flowerL: 'rose', flowerR: 'lilac', leaves: 'mint',
      wingL: 'lilac', wingR: 'lilac',
    },
    regions: [
      { id: 'sky', tag: 'rect', attrs: { x: 0, y: 0, width: 1000, height: 750 }, line: false, backdrop: true },
      { id: 'sun', tag: 'circle', attrs: { cx: 140, cy: 120, r: 64 } },
      { id: 'cloud', tag: 'path', attrs: { d: cloud(820, 120, 0.95) } },
      ...bands.map(([outer, inner], index) => ({
        id: `band${index + 1}`,
        tag: 'path',
        attrs: { d: rainbowBand(500, 560, outer, inner) },
      })),
      { id: 'hill', tag: 'ellipse', attrs: { cx: 500, cy: 980, rx: 920, ry: 360 }, backdrop: true },
      { id: 'tail', tag: 'path', attrs: { d: 'M 318 470 C 230 450 196 530 250 575 C 210 620 290 655 348 600 C 318 555 390 530 360 485 Z' } },
      { id: 'legs', parts: [
        { tag: 'rect', attrs: { x: 348, y: 520, width: 46, height: 180, rx: 22 } },
        { tag: 'rect', attrs: { x: 420, y: 530, width: 46, height: 170, rx: 22 } },
        { tag: 'rect', attrs: { x: 530, y: 525, width: 46, height: 175, rx: 22 } },
        { tag: 'rect', attrs: { x: 600, y: 515, width: 46, height: 180, rx: 22 } },
      ] },
      { id: 'hooves', parts: [
        { tag: 'rect', attrs: { x: 344, y: 650, width: 54, height: 42, rx: 16 } },
        { tag: 'rect', attrs: { x: 416, y: 652, width: 54, height: 42, rx: 16 } },
        { tag: 'rect', attrs: { x: 526, y: 650, width: 54, height: 42, rx: 16 } },
        { tag: 'rect', attrs: { x: 596, y: 646, width: 54, height: 42, rx: 16 } },
      ] },
      { id: 'body', tag: 'ellipse', attrs: { cx: 470, cy: 490, rx: 168, ry: 96 } },
      { id: 'neck', tag: 'path', attrs: { d: 'M 560 450 C 620 420 675 360 710 318 L 754 348 C 710 400 650 455 590 500 Z' } },
      { id: 'mane', tag: 'path', attrs: { d: 'M 575 490 C 545 450 590 430 600 385 C 565 350 620 325 655 295 C 625 255 690 270 705 236 C 675 275 650 310 668 350 C 640 385 655 430 640 470 C 620 505 600 515 575 490 Z' } },
      { id: 'head', tag: 'ellipse', attrs: { cx: 748, cy: 318, rx: 72, ry: 52 } },
      { id: 'snout', tag: 'ellipse', attrs: { cx: 820, cy: 338, rx: 36, ry: 26 } },
      { id: 'ear', tag: 'polygon', attrs: { points: '700,292 724,214 762,300' } },
      { id: 'horn', tag: 'polygon', attrs: { points: '735,268 792,168 755,286' } },
      { id: 'flowerL', parts: petals(150, 640, 40) },
      { id: 'flowerR', parts: petals(900, 655, 36) },
      { id: 'leaves', parts: [leaf(190, 688, -36), leaf(112, 700, 30), leaf(860, 700, 40)] },
      { id: 'wingL', parts: butterflySide(250, 210, 46, -1) },
      { id: 'wingR', parts: butterflySide(250, 210, 46, 1) },
    ],
    faces: `
      ${sunFace(140, 120)}
      ${face(760, 322, 1.15)}
      <path d="M 792 188 Q 804 230 770 262" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
      <path d="M 792 206 Q 786 232 768 250" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <path d="M 724 250 Q 736 268 748 258" fill="#ffb3c7" stroke="${INK}" stroke-width="5"/>
      <ellipse cx="836" cy="332" rx="7" ry="5" fill="#ffb3c7"/>
      <path d="M 808 346 Q 822 356 834 346" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      ${butterflyBody(250, 210)}
      ${stems([[150, 678, 760], [900, 688, 760]])}
      ${flowerCenter(150, 640)}
      ${flowerCenter(900, 655)}
      ${grass(730, 30, 320)}
      ${grass(735, 700, 980)}
      ${sparkles([[400, 80, 16], [620, 60, 11], [300, 120, 9]])}
    `,
  };
}

function cafePage() {
  const stripes = [150, 310, 470, 630, 790];
  const stripePaths = stripes.slice(0, -1).map((x0, index) => {
    const x1 = stripes[index + 1];
    const mid = Math.round((x0 + x1) / 2);
    return `M ${x0} 292 H ${x1} V 352 Q ${mid} 412 ${x0} 352 Z`;
  });
  return {
    id: 'cafe',
    dots: {
      sky: 'sky', sun: 'sun', cloud: 'lilac', walls: 'peach', roof: 'rose', chimney: 'lilac', stripe1: 'rose',
      stripe2: 'blush', stripe3: 'rose', stripe4: 'blush', sign: 'sun', window: 'sky', door: 'lilac', hill: 'mint',
      table: 'blush', leg: 'blush', wrapper: 'sky', frost: 'rose', cherry: 'rose', tail: 'lilac', kitBody: 'lilac',
      kitHead: 'lilac', box: 'peach', pansies: 'sun',
    },
    regions: [
      { id: 'sky', tag: 'rect', attrs: { x: 0, y: 0, width: 1000, height: 750 }, line: false, backdrop: true },
      { id: 'sun', tag: 'circle', attrs: { cx: 880, cy: 100, r: 58 } },
      { id: 'cloud', tag: 'path', attrs: { d: cloud(140, 110, 0.9) } },
      { id: 'walls', tag: 'path', attrs: { d: 'M 168 800 V 300 H 792 V 800 Z' } },
      { id: 'roof', tag: 'polygon', attrs: { points: '120,318 480,132 840,318' } },
      { id: 'chimney', tag: 'rect', attrs: { x: 600, y: 150, width: 46, height: 90, rx: 8 } },
      ...stripePaths.map((d, index) => ({ id: `stripe${index + 1}`, tag: 'path', attrs: { d } })),
      { id: 'sign', tag: 'circle', attrs: { cx: 196, cy: 196, r: 54 } },
      { id: 'window', tag: 'rect', attrs: { x: 214, y: 430, width: 210, height: 168, rx: 28 } },
      { id: 'door', tag: 'path', attrs: { d: archDoor(520, 500, 130, 800) } },
      { id: 'hill', tag: 'ellipse', attrs: { cx: 500, cy: 1080, rx: 980, ry: 460 }, backdrop: true },
      { id: 'table', tag: 'ellipse', attrs: { cx: 300, cy: 668, rx: 150, ry: 28 } },
      { id: 'leg', tag: 'rect', attrs: { x: 276, y: 668, width: 48, height: 70, rx: 12 } },
      { id: 'wrapper', tag: 'polygon', attrs: { points: '214,560 386,560 360,690 240,690' } },
      { id: 'frost', tag: 'ellipse', attrs: { cx: 300, cy: 545, rx: 112, ry: 62 } },
      { id: 'cherry', tag: 'circle', attrs: { cx: 300, cy: 478, r: 26 }, small: true, hit: hit(300, 474, 36) },
      { id: 'tail', tag: 'path', attrs: { d: 'M 690 640 C 760 630 790 560 730 540 C 800 520 770 470 720 500 C 760 470 700 450 680 500 C 650 470 640 540 690 640 Z' } },
      { id: 'kitBody', tag: 'ellipse', attrs: { cx: 690, cy: 640, rx: 78, ry: 52 } },
      { id: 'kitHead', parts: [
        { tag: 'circle', attrs: { cx: 690, cy: 575, r: 52 } },
        { tag: 'polygon', attrs: { points: '650,555 642,500 684,538' } },
        { tag: 'polygon', attrs: { points: '730,555 738,500 696,538' } },
      ] },
      { id: 'box', tag: 'rect', attrs: { x: 230, y: 598, width: 180, height: 36, rx: 12 } },
      { id: 'pansies', parts: petals(320, 590, 32) },
    ],
    faces: `
      ${sunFace(880, 100)}
      <path d="M 360 210 Q 280 160 196 150" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="${heartPath(196, 196, 36)}" fill="none" stroke="${INK}" stroke-width="6"/>
      <circle cx="300" cy="478" r="8" fill="#fff" opacity="0.8"/>
      <path d="M 300 500 V 520" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M 248 575 H 352 M 256 610 H 346 M 264 645 H 338" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" opacity="0.7"/>
      <path d="M 250 455 H 390 M 320 430 V 575" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <path d="M 250 500 H 390" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M 545 700 V 545 M 625 700 V 545 M 585 700 V 560" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <circle cx="585" cy="640" r="8" fill="#ffd56a" stroke="${INK}" stroke-width="4"/>
      ${face(690, 582, 1.2)}
      <path d="M 690 598 L 682 610 L 698 610 Z" fill="#ff8eb8"/>
      <path d="M 640 588 H 600 M 642 602 H 596 M 734 588 H 774 M 732 602 H 778" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path d="M 655 545 L 648 575 M 725 545 L 732 575" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="664" cy="548" rx="8" ry="6" fill="#ffb3c7"/>
      <ellipse cx="716" cy="548" rx="8" ry="6" fill="#ffb3c7"/>
      <path d="M 660 630 Q 690 650 730 625" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" opacity="0.65"/>
      <path d="M 675 655 Q 690 668 720 652" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" opacity="0.65"/>
      ${flowerCenter(320, 590)}
      ${sparkles([[40, 200, 12], [960, 220, 10], [430, 80, 12]])}
    `,
  };
}

function gardenPage() {
  const bands = [
    [300, 262],
    [258, 220],
    [216, 180],
    [176, 142],
    [138, 104],
  ];
  return {
    id: 'garden',
    dots: {
      sky: 'sky', sun: 'sun', cloud: 'blush', band1: 'rose', band2: 'peach', band3: 'sun', band4: 'mint', band5: 'lilac',
      hill: 'mint', stem: 'blush', cap: 'rose', bush: 'mint', flowerA: 'rose', flowerB: 'lilac', flowerC: 'peach',
      leaves: 'mint', flyL: 'sky', flyR: 'sky', fly2L: 'rose', fly2R: 'rose',
    },
    regions: [
      { id: 'sky', tag: 'rect', attrs: { x: 0, y: 0, width: 1000, height: 750 }, line: false, backdrop: true },
      { id: 'sun', tag: 'circle', attrs: { cx: 860, cy: 110, r: 60 } },
      { id: 'cloud', tag: 'path', attrs: { d: cloud(180, 100, 0.85) } },
      ...bands.map(([outer, inner], index) => ({
        id: `band${index + 1}`,
        tag: 'path',
        attrs: { d: rainbowBand(500, 500, outer, inner) },
      })),
      { id: 'hill', tag: 'ellipse', attrs: { cx: 520, cy: 980, rx: 980, ry: 430 }, backdrop: true },
      { id: 'stem', tag: 'rect', attrs: { x: 156, y: 520, width: 56, height: 200, rx: 26 } },
      { id: 'cap', tag: 'ellipse', attrs: { cx: 184, cy: 505, rx: 108, ry: 58 } },
      { id: 'bush', tag: 'ellipse', attrs: { cx: 840, cy: 600, rx: 110, ry: 70 } },
      { id: 'flowerA', parts: petals(430, 600, 48) },
      { id: 'flowerB', parts: petals(620, 640, 44) },
      { id: 'flowerC', parts: petals(780, 590, 36) },
      { id: 'leaves', parts: [leaf(390, 660, -42), leaf(470, 675, 30), leaf(670, 700, -28), leaf(740, 640, 36)] },
      { id: 'flyL', parts: butterflySide(390, 250, 52, -1) },
      { id: 'flyR', parts: butterflySide(390, 250, 52, 1) },
      { id: 'fly2L', parts: butterflySide(700, 210, 40, -1) },
      { id: 'fly2R', parts: butterflySide(700, 210, 40, 1) },
    ],
    faces: `
      ${sunFace(860, 110)}
      <circle cx="150" cy="485" r="18" fill="#fff" stroke="${INK}" stroke-width="6"/>
      <circle cx="210" cy="500" r="14" fill="#fff" stroke="${INK}" stroke-width="6"/>
      <circle cx="184" cy="455" r="12" fill="#fff" stroke="${INK}" stroke-width="6"/>
      ${butterflyBody(390, 250)}
      ${butterflyBody(700, 210)}
      ${stems([[430, 646, 760], [620, 682, 760], [780, 626, 740]])}
      ${flowerCenter(430, 600)}
      ${flowerCenter(620, 640)}
      ${flowerCenter(780, 590)}
      ${grass(720, 250, 760)}
      ${sparkles([[40, 180, 12], [960, 60, 14], [500, 80, 12]])}
    `,
  };
}

function palacePage() {
  return {
    id: 'palace',
    dots: {
      water: 'sky', hall: 'lilac', towerL: 'blush', towerR: 'blush', dome: 'rose', door: 'peach', winL: 'sun', winR: 'sun',
      winC: 'sun', sand: 'peach', coralL: 'rose', coralR: 'lilac', weedL: 'mint', weedR: 'mint', fish1: 'sun',
      fish2: 'peach', seahorse: 'lilac', star: 'sun', shell: 'blush', bubbles: 'glitter', chest: 'peach', lid: 'sun',
    },
    regions: [
      { id: 'water', tag: 'rect', attrs: { x: 0, y: 0, width: 1000, height: 750 }, line: false, backdrop: true },
      { id: 'hall', tag: 'path', attrs: { d: 'M 390 800 V 360 H 610 V 800 Z' } },
      { id: 'towerL', tag: 'path', attrs: { d: archTower(250, 300, 150, 800) } },
      { id: 'towerR', tag: 'path', attrs: { d: archTower(600, 300, 150, 800) } },
      { id: 'dome', tag: 'path', attrs: { d: dome(500, 230, 150, 150) } },
      { id: 'door', tag: 'path', attrs: { d: archDoor(462, 520, 76, 800) } },
      { id: 'winL', tag: 'circle', attrs: { cx: 325, cy: 470, r: 32 }, small: true, hit: hit(325, 470, 50) },
      { id: 'winR', tag: 'circle', attrs: { cx: 675, cy: 470, r: 32 }, small: true, hit: hit(675, 470, 50) },
      { id: 'winC', tag: 'circle', attrs: { cx: 500, cy: 430, r: 34 }, small: true, hit: hit(500, 430, 52) },
      { id: 'sand', tag: 'ellipse', attrs: { cx: 500, cy: 980, rx: 980, ry: 420 }, backdrop: true },
      { id: 'coralL', tag: 'path', attrs: { d: 'M 70 760 C 40 680 20 640 60 580 C 30 530 70 490 100 530 C 120 490 170 510 150 560 C 190 530 210 600 160 650 C 200 700 140 750 90 760 Z' } },
      { id: 'coralR', tag: 'path', attrs: { d: 'M 900 750 C 860 690 940 640 900 580 C 950 540 980 490 940 470 C 990 500 970 560 930 560 C 960 620 1000 650 940 700 C 980 730 940 760 900 750 Z' } },
      { id: 'weedL', tag: 'path', attrs: { d: 'M 210 760 C 180 690 230 660 200 600 C 160 540 220 520 210 460 C 240 530 270 560 240 630 C 280 680 250 740 210 760 Z' } },
      { id: 'weedR', tag: 'path', attrs: { d: 'M 800 760 C 770 700 830 650 790 590 C 760 530 820 500 830 450 C 850 520 890 560 850 630 C 900 680 840 740 800 760 Z' } },
      { id: 'fish1', parts: [
        { tag: 'ellipse', attrs: { cx: 150, cy: 180, rx: 78, ry: 40 } },
        { tag: 'polygon', attrs: { points: '80,180 28,140 36,180 28,222' } },
        { tag: 'ellipse', attrs: { cx: 165, cy: 158, rx: 26, ry: 14, transform: 'rotate(-24 165 158)' } },
      ] },
      { id: 'fish2', parts: [
        { tag: 'ellipse', attrs: { cx: 860, cy: 250, rx: 64, ry: 34 } },
        { tag: 'polygon', attrs: { points: '918,250 968,214 960,250 968,286' } },
        { tag: 'ellipse', attrs: { cx: 845, cy: 232, rx: 20, ry: 12, transform: 'rotate(20 845 232)' } },
      ] },
      { id: 'seahorse', parts: [
        { tag: 'circle', attrs: { cx: 190, cy: 430, r: 36 } },
        { tag: 'ellipse', attrs: { cx: 230, cy: 438, rx: 22, ry: 14 } },
        { tag: 'path', attrs: { d: 'M 170 455 C 150 500 210 510 190 555 C 170 600 230 620 210 660 C 250 630 250 580 220 550 C 260 530 240 470 200 470 Z' } },
      ] },
      { id: 'star', tag: 'path', attrs: { d: starPath(390, 660, 54, 24) } },
      { id: 'shell', parts: [
        { tag: 'ellipse', attrs: { cx: 590, cy: 708, rx: 40, ry: 22 } },
        { tag: 'path', attrs: { d: dome(590, 672, 40, 32) } },
      ] },
      { id: 'bubbles', parts: [
        { tag: 'circle', attrs: { cx: 120, cy: 80, r: 18 } },
        { tag: 'circle', attrs: { cx: 160, cy: 120, r: 10 } },
        { tag: 'circle', attrs: { cx: 90, cy: 140, r: 8 } },
        { tag: 'circle', attrs: { cx: 420, cy: 150, r: 14 } },
        { tag: 'circle', attrs: { cx: 470, cy: 110, r: 22 } },
        { tag: 'circle', attrs: { cx: 740, cy: 90, r: 16 } },
      ], hit: [hit(120, 80, 40), hit(160, 116, 26), hit(88, 136, 24), hit(420, 150, 38), hit(470, 110, 42), hit(740, 90, 40)] },
      { id: 'chest', tag: 'path', attrs: { d: 'M 690 600 H 860 V 700 H 690 Z' } },
      { id: 'lid', tag: 'path', attrs: { d: dome(775, 545, 90, 62) } },
    ],
    faces: `
      <g stroke="#fff4c8" stroke-width="16" stroke-linecap="round" opacity="0.45" fill="none">
        <path d="M 180 0 L 250 260"/>
        <path d="M 360 0 L 400 220"/>
        <path d="M 700 0 L 660 240"/>
      </g>
      <path d="M 293 470 H 357 M 325 438 V 502" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M 643 470 H 707 M 675 438 V 502" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M 468 430 H 532 M 500 398 V 462" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M 500 250 V 300" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="500" cy="236" r="10" fill="#ffd56a" stroke="${INK}" stroke-width="5"/>
      <circle cx="175" cy="172" r="6" fill="${INK}"/>
      <circle cx="178" cy="169" r="2" fill="#fff"/>
      <path d="M 155 190 Q 175 200 195 188" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path d="M 120 168 Q 150 160 175 166" fill="none" stroke="${INK}" stroke-width="4" opacity="0.6"/>
      <circle cx="830" cy="242" r="5" fill="${INK}"/>
      <circle cx="833" cy="239" r="1.8" fill="#fff"/>
      <path d="M 845 258 Q 828 268 812 256" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      ${face(190, 428, 0.85)}
      <path d="M 214 430 H 248" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
      <path d="M 150 470 Q 120 500 150 520" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M 590 716 L 566 686 M 590 716 L 590 678 M 590 716 L 614 686" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <path d="M 690 600 H 860" fill="none" stroke="${INK}" stroke-width="8"/>
      <rect x="768" y="630" width="22" height="18" rx="4" fill="#ffd56a" stroke="${INK}" stroke-width="5"/>
      <path d="M 120 70 H 150 M 135 55 V 85" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.8"/>
      ${sparkles([[560, 160, 12], [40, 300, 10], [960, 180, 11]])}
    `,
  };
}

function balloonPage() {
  const gores = balloonGores(500, 270, 188, 220, 4);
  return {
    id: 'balloon',
    dots: {
      sky: 'sky', sun: 'sun', cloudL: 'blush', cloudR: 'lilac', gore1: 'rose', gore2: 'sun', gore3: 'mint', gore4: 'sky',
      heart: 'rose', knot: 'lilac', basket: 'peach', kitHead: 'lilac', hill: 'mint', hill2: 'lilac', flowerL: 'rose',
      flowerR: 'sun', leaves: 'mint', bird1: 'sky', bird2: 'blush',
    },
    regions: [
      { id: 'sky', tag: 'rect', attrs: { x: 0, y: 0, width: 1000, height: 750 }, line: false, backdrop: true },
      { id: 'sun', tag: 'circle', attrs: { cx: 120, cy: 110, r: 60 } },
      { id: 'cloudL', tag: 'path', attrs: { d: cloud(300, 90, 0.7) } },
      { id: 'cloudR', tag: 'path', attrs: { d: cloud(860, 140, 0.9) } },
      ...gores.map((d, index) => ({ id: `gore${index + 1}`, tag: 'path', attrs: { d } })),
      { id: 'heart', tag: 'path', attrs: { d: heartPath(500, 265, 90) } },
      { id: 'knot', tag: 'ellipse', attrs: { cx: 500, cy: 438, rx: 28, ry: 17 }, small: true, hit: hit(500, 438, 40) },
      { id: 'basket', tag: 'polygon', attrs: { points: '448,500 552,500 534,640 466,640' } },
      { id: 'kitHead', parts: [
        { tag: 'circle', attrs: { cx: 500, cy: 500, r: 40 } },
        { tag: 'polygon', attrs: { points: '468,488 462,446 498,476' } },
        { tag: 'polygon', attrs: { points: '532,488 538,446 502,476' } },
      ] },
      { id: 'hill', tag: 'ellipse', attrs: { cx: 500, cy: 1040, rx: 1000, ry: 420 }, backdrop: true },
      { id: 'hill2', tag: 'ellipse', attrs: { cx: 160, cy: 970, rx: 420, ry: 320 }, backdrop: true },
      { id: 'flowerL', parts: petals(150, 640, 40) },
      { id: 'flowerR', parts: petals(860, 655, 38) },
      { id: 'leaves', parts: [leaf(190, 690, -30), leaf(820, 700, 34)] },
      { id: 'bird1', parts: [
        { tag: 'ellipse', attrs: { cx: 230, cy: 200, rx: 36, ry: 24 } },
        { tag: 'ellipse', attrs: { cx: 214, cy: 190, rx: 28, ry: 16, transform: 'rotate(-28 214 190)' } },
        { tag: 'polygon', attrs: { points: '262,200 300,186 300,214' } },
      ] },
      { id: 'bird2', parts: [
        { tag: 'ellipse', attrs: { cx: 760, cy: 210, rx: 30, ry: 20 } },
        { tag: 'ellipse', attrs: { cx: 776, cy: 200, rx: 24, ry: 14, transform: 'rotate(30 776 200)' } },
        { tag: 'polygon', attrs: { points: '734,210 700,198 700,224' } },
      ] },
    ],
    faces: `
      ${sunFace(120, 110)}
      <path d="M 455 448 L 470 500 M 545 448 L 530 500" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      <path d="M 466 540 H 534 M 470 575 H 530 M 474 610 H 526" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
      ${face(500, 505, 0.95)}
      <ellipse cx="478" cy="478" rx="7" ry="5" fill="#ffb3c7"/>
      <ellipse cx="522" cy="478" rx="7" ry="5" fill="#ffb3c7"/>
      <path d="M 486 492 L 480 478 M 514 492 L 520 478" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="214" cy="196" r="3.2" fill="${INK}"/>
      <circle cx="216" cy="195" r="1.2" fill="#fff"/>
      <circle cx="776" cy="206" r="3" fill="${INK}"/>
      <circle cx="774" cy="205" r="1.2" fill="#fff"/>
      ${stems([[150, 678, 760], [860, 690, 760]])}
      ${flowerCenter(150, 640)}
      ${flowerCenter(860, 655)}
      ${grass(730, 40, 400)}
      ${grass(735, 620, 980)}
      ${sparkles([[400, 40, 12], [640, 70, 10], [20, 300, 9]])}
    `,
  };
}

// The first six keep their order and ids: saved pictures are keyed by them,
// and the castle is the page a brand new player starts on.
export const pages = [
  castlePage(),
  unicornPage(),
  cafePage(),
  gardenPage(),
  palacePage(),
  balloonPage(),
  ...morePages,
  ...extraPages,
];
