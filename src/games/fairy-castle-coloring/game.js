import './game.css';
import { portrait } from '../../kit/wood.js';
import { clampFrame } from '../../kit/motion.js';
import { bindPress } from '../../press.js';
import { createBook } from './book.js';
import { BOOKS, bookOf } from './books.js';
import { DOT, brushedRegions, regionAnchors, regionAt } from './geometry.js';
import {
  BOOK,
  BUCKET,
  CONFIRM_ART,
  DOTS,
  DROP,
  FRESH,
  FRESH_ART,
  GIFT,
  HOME,
  KEEP_ART,
  MAGIC,
  PALETTE,
  STAR,
  UNDO,
  WAND,
} from './icons.js';
import { drawHeart, drawStar, traceStroke } from './ink.js';
import {
  LIMITS,
  addSticker,
  addStrokes,
  blankPage,
  dotsRemaining,
  justFinished,
  magicUnlocked,
  pageProgress,
  paintRegion,
  pipsFor,
  pushHistory,
  sanitizeStore,
  settleDone,
  soundForPaint,
  storeToSave,
  undoHistory,
  unpaintedRegions,
} from './logic.js';
import { glowMarkup, linesMarkup, regionsMarkup } from './markup.js';
import { pages } from './pages.js';
import {
  BASE_PAINTS,
  INK,
  MAGIC_PAINTS,
  STICKERS,
  fillFor,
  paintColor,
  paintDefs,
  swatchCss,
} from './paints.js';
import { stickerBody, stickerIcon, stickerMarkup } from './stickers.js';
import { createTable } from './table.js';
import { createScore } from './tones.js';

const KEY = 'sparkle-games:fairy-castle-coloring';
const VB = { w: 1000, h: 750 };
const PAGE_IDS = pages.map((item) => item.id);
const BOOK_IDS = BOOKS.map((book) => book.id);
const PIPS = 5;
const PIP_COLORS = ['#C98A6A', '#D4A857', '#E6D5B8', '#9DB08F', '#93AAB7'];
const MAX_PARTICLES = 140;
const STICKER_SCALE = 1.25;

export function mount(root, { audio, onHome }) {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.innerHTML = `
    <section class="screen fc" data-game="fairy-castle-coloring">
      <div class="fc-top">
        <button class="home-btn" type="button" aria-label="Home">${HOME}</button>
        <button class="fc-iconbtn fc-bookbtn" type="button" aria-label="Picture book">${BOOK}</button>
        <div class="fc-pips" aria-hidden="true">
          ${Array.from({ length: PIPS }, (_, index) => `<span class="fc-pip" style="--pip-on: ${PIP_COLORS[index]}">${DROP}</span>`).join('')}
          <span class="fc-pipstar">${STAR}</span>
        </div>
        <button class="fc-iconbtn fc-undo" type="button" aria-label="Undo">${UNDO}</button>
        <button class="fc-iconbtn fc-fresh" type="button" aria-label="Start fresh">${FRESH}</button>
        <button class="fc-tada" type="button">Ta-da!</button>
      </div>
      <div class="fc-stage">
        <svg class="fc-fills" viewBox="0 0 1000 750" preserveAspectRatio="xMidYMid meet">
          <defs></defs>
          <g class="fc-regions" clip-path="url(#fc-clip)"></g>
        </svg>
        <canvas class="fc-ink" aria-hidden="true"></canvas>
        <svg class="fc-glow" viewBox="0 0 1000 750" preserveAspectRatio="xMidYMid meet" aria-hidden="true"></svg>
        <svg class="fc-lines" viewBox="0 0 1000 750" preserveAspectRatio="xMidYMid meet" aria-hidden="true"></svg>
        <svg class="fc-faces" viewBox="0 0 1000 750" preserveAspectRatio="xMidYMid meet" aria-hidden="true"></svg>
        <svg class="fc-dotlayer" viewBox="0 0 1000 750" preserveAspectRatio="xMidYMid meet" aria-hidden="true"></svg>
        <svg class="fc-stickers" viewBox="0 0 1000 750" preserveAspectRatio="xMidYMid meet" aria-hidden="true"></svg>
        <canvas class="fc-fx" aria-hidden="true"></canvas>
        <div class="fc-frame" hidden></div>
      </div>
      <button class="fc-audrey" type="button" aria-label="Audrey">${portrait('audrey', { id: 'fc-audrey' })}</button>
      <div class="fc-tools">
        <button class="fc-tool" type="button" data-tool="bucket" aria-label="Fill">
          <span class="fc-bucket">${BUCKET}</span>
        </button>
        <button class="fc-tool" type="button" data-size="s" aria-label="Small brush"><i class="fc-dot" data-size="s"></i></button>
        <button class="fc-tool" type="button" data-size="m" aria-label="Medium brush"><i class="fc-dot" data-size="m"></i></button>
        <button class="fc-tool" type="button" data-size="l" aria-label="Large brush"><i class="fc-dot" data-size="l"></i></button>
        <button class="fc-tool fc-stickerbtn" type="button" data-tool="sticker" aria-label="Stickers"></button>
        <button class="fc-tool fc-dotsbtn" type="button" data-tool="dots" aria-label="Magic dots">${DOTS}</button>
        <button class="fc-tool fc-wand" type="button" data-tool="wand" aria-label="Show a part">${WAND}</button>
      </div>
      <div class="fc-paints" data-tray="base"></div>
      <div class="fc-confirm" hidden>
        <div class="fc-confirm-card">
          <div class="fc-confirm-art" aria-hidden="true">${CONFIRM_ART}</div>
          <div class="fc-choices">
            <button class="fc-choice" type="button" data-choice="keep" aria-label="Keep picture">${KEEP_ART}</button>
            <button class="fc-choice is-yes" type="button" data-choice="fresh" aria-label="Start fresh">${FRESH_ART}</button>
          </div>
        </div>
      </div>
      <div class="fc-drawer" hidden>
        <div class="fc-drawer-card">
          ${STICKERS.map((kind) => `<button class="fc-sticker" type="button" data-sticker="${kind}" aria-label="${kind} sticker">${stickerIcon(kind)}</button>`).join('')}
        </div>
      </div>
    </section>
  `;

  const screen = root.querySelector('.fc');
  const stage = screen.querySelector('.fc-stage');
  const fillsSvg = screen.querySelector('.fc-fills');
  const defs = fillsSvg.querySelector('defs');
  const regions = fillsSvg.querySelector('.fc-regions');
  const glowSvg = screen.querySelector('.fc-glow');
  const linesSvg = screen.querySelector('.fc-lines');
  const faces = screen.querySelector('.fc-faces');
  const dotLayer = screen.querySelector('.fc-dotlayer');
  const stickersSvg = screen.querySelector('.fc-stickers');
  const placedG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  const ghostsG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  stickersSvg.append(placedG, ghostsG);
  const ink = screen.querySelector('.fc-ink');
  const fx = screen.querySelector('.fc-fx');
  const frame = screen.querySelector('.fc-frame');
  const inkCtx = ink.getContext('2d');
  const fxCtx = fx.getContext('2d');
  const paintsEl = screen.querySelector('.fc-paints');
  const pipsEl = screen.querySelector('.fc-pips');
  const bucket = screen.querySelector('.fc-bucket');
  const bucketBtn = screen.querySelector('[data-tool="bucket"]');
  const stickerBtn = screen.querySelector('[data-tool="sticker"]');
  const dotsBtn = screen.querySelector('[data-tool="dots"]');
  const wandBtn = screen.querySelector('[data-tool="wand"]');
  const bookBtn = screen.querySelector('.fc-bookbtn');
  const undoBtn = screen.querySelector('.fc-undo');
  const freshBtn = screen.querySelector('.fc-fresh');
  const tadaBtn = screen.querySelector('.fc-tada');
  const homeBtn = screen.querySelector('.home-btn');
  const confirm = screen.querySelector('.fc-confirm');
  const drawer = screen.querySelector('.fc-drawer');
  const audreyBtn = screen.querySelector('.fc-audrey');
  const score = createScore(audio);
  const table = createTable();
  const falls = [];
  const AUDREY_LINES = [
    'The paints are on the table.',
    'A big brush, or a little one.',
    'Stickers sit where you leave them.',
  ];
  let audreyLine = 0;
  let saidHello = false;

  fillSvg(defs, `${paintDefs(!reduceMotion)}<clipPath id="fc-clip"><rect width="1000" height="750"/></clipPath>`);

  const { store, firstVisit } = readStore();
  if (!store.book) store.book = bookOf(store.pageId).id;
  // Pictures an older save already finished get their star and party when
  // they are next shown; the magic paints they earn open with that party.
  const owed = new Set(settleDone(store, pages));
  const histories = new Map();
  const drawing = new Map();
  const placing = new Map();
  const particles = [];
  const timers = new Set();
  const flyers = new Set();

  let page = pages[0];
  let state = blankPage();
  let mode = 'fill';
  let lastTool = 'fill';
  let paintId = 'rose';
  let brushSize = 'm';
  let stickerKind = 'star';
  let unlocked = magicUnlocked(store.done.length - owed.size);
  let brushed = [];
  let alive = true;
  let raf = 0;
  let last = 0;
  let cssW = 1;
  let cssH = 1;
  let dpr = 1;
  let saveTimer = 0;
  let framed = false;
  let frameTimer = 0;
  let glowTimer = 0;
  let quietUntil = 0;
  let partyOwed = false;

  // Overlays open and close on pointerdown, so the click that trails the same
  // tap lands on whatever is underneath by then. A click only counts on the
  // button its own finger pressed. The hub tile's tap began before this
  // screen existed, so it starts out as a finger with nothing pressed.
  const presses = [{ id: null, target: null, at: performance.now() }];
  const pressTarget = (node) => (node && node.closest && node.closest('button')) || node;
  function prunePresses(now) {
    for (let i = presses.length - 1; i >= 0; i -= 1) {
      if (now - presses[i].at > 800) presses.splice(i, 1);
    }
  }
  function onPressDown(event) {
    const now = performance.now();
    prunePresses(now);
    presses.push({ id: event.pointerId, target: pressTarget(event.target), at: now });
  }
  function onPressUp(event) {
    const now = performance.now();
    const mine = presses.filter((press) => press.id === event.pointerId);
    if (!mine.length) presses.push({ id: event.pointerId, target: null, at: now });
    for (const press of mine) press.at = now;
  }
  function onPressClick(event) {
    prunePresses(performance.now());
    if (!presses.length) return;
    const target = pressTarget(event.target);
    if (presses.some((press) => press.target === target)) return;
    event.stopPropagation();
    if (event.cancelable) event.preventDefault();
  }
  screen.addEventListener('pointerdown', onPressDown, true);
  screen.addEventListener('pointerup', onPressUp, true);
  screen.addEventListener('pointercancel', onPressUp, true);
  screen.addEventListener('click', onPressClick, true);

  const book = createBook(screen, {
    pages,
    audio,
    getStore: () => store,
    onPick(id) {
      store.book = bookOf(id).id;
      book.close();
      if (id !== page.id) showPage(id, true);
      else save();
    },
    onClose() {
      bookBtn.classList.remove('is-on');
      screen.classList.remove('is-covered');
      payOwed();
      hello();
      // A double tap on a picture should not also paint it.
      quietUntil = performance.now() + 500;
    },
    onTab(id) {
      store.book = id;
      save();
    },
    play() {
      score.soft();
    },
  });

  // Paints: the ten everyday paints, then the magic tray behind the star.
  for (const paint of [...BASE_PAINTS, ...MAGIC_PAINTS]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `fc-swatch ${paint.kind === 'magic' ? 'is-magic' : 'is-base'}`;
    button.dataset.paint = paint.id;
    button.setAttribute('aria-label', `${paint.id} paint`);
    if (paint.id === 'paper') button.classList.add('is-paper');
    button.innerHTML = paint.kind === 'magic' ? `<span class="fc-gift">${GIFT}</span>` : '';
    button.style.setProperty('--swatch', swatchCss(paint.id));
    bindPress(button, () => {
      audio.unlockFromGesture();
      if (paint.kind === 'magic' && !unlocked.includes(paint.id)) {
        wiggle(button);
        score.locked();
        return;
      }
      paintId = paint.id;
      if (mode === 'sticker') mode = lastTool;
      updateTools();
      score.paint(paint.kind === 'magic' ? 'golden' : 'pop');
    });
    paintsEl.appendChild(button);
  }
  const trayBtn = document.createElement('button');
  trayBtn.type = 'button';
  trayBtn.className = 'fc-swatch fc-traybtn';
  trayBtn.setAttribute('aria-label', 'Magic paints');
  trayBtn.innerHTML = `<span class="fc-tray-magic">${MAGIC}</span><span class="fc-tray-base">${PALETTE}</span>`;
  bindPress(trayBtn, () => {
    audio.unlockFromGesture();
    const magic = paintsEl.dataset.tray !== 'magic';
    paintsEl.dataset.tray = magic ? 'magic' : 'base';
    trayBtn.setAttribute('aria-label', magic ? 'Everyday paints' : 'Magic paints');
    if (magic) trayBtn.classList.remove('is-new');
    score.soft();
  });
  paintsEl.appendChild(trayBtn);

  for (const button of drawer.querySelectorAll('[data-sticker]')) {
    bindPress(button, () => {
      audio.unlockFromGesture();
      stickerKind = button.dataset.sticker;
      mode = 'sticker';
      drawer.hidden = true;
      updateTools();
      score.soft();
    });
  }

  bindPress(audreyBtn, () => {
    audio.unlockFromGesture();
    saidHello = true;
    score.say(AUDREY_LINES[audreyLine % AUDREY_LINES.length]);
    audreyLine += 1;
  });
  bindPress(homeBtn, () => {
    audio.unlockFromGesture();
    onHome();
  });
  bindPress(bookBtn, () => {
    audio.unlockFromGesture();
    openBook();
    score.soft();
  });
  bindPress(undoBtn, () => {
    audio.unlockFromGesture();
    doUndo();
  }, { repeat: true });
  bindPress(freshBtn, () => {
    audio.unlockFromGesture();
    confirm.hidden = false;
  });
  bindPress(tadaBtn, () => {
    audio.unlockFromGesture();
    party({ star: false });
  });
  bindPress(bucketBtn, () => {
    audio.unlockFromGesture();
    mode = 'fill';
    lastTool = 'fill';
    updateTools();
  });
  bindPress(stickerBtn, () => {
    audio.unlockFromGesture();
    drawer.hidden = false;
    score.soft();
  });
  bindPress(dotsBtn, () => {
    audio.unlockFromGesture();
    store.dots = !store.dots;
    save();
    renderDots(true);
    updateTools();
    if (store.dots) score.paint('golden');
    else score.soft();
  });
  bindPress(wandBtn, () => {
    audio.unlockFromGesture();
    hint();
  });
  bindPress(screen.querySelector('[data-choice="keep"]'), () => {
    audio.unlockFromGesture();
    confirm.hidden = true;
  });
  bindPress(screen.querySelector('[data-choice="fresh"]'), () => {
    audio.unlockFromGesture();
    confirm.hidden = true;
    score.soft();
    commit(blankPage());
    brushed = [];
    unframe();
    paintPicture();
    redrawInk();
    renderStickers();
    afterPaint();
  });

  for (const button of screen.querySelectorAll('.fc-tools button[data-size]')) {
    bindPress(button, () => {
      audio.unlockFromGesture();
      mode = 'brush';
      lastTool = 'brush';
      brushSize = button.dataset.size;
      updateTools();
    });
  }

  for (const overlay of [confirm, drawer]) {
    overlay.addEventListener('pointerdown', (event) => {
      if (event.target !== overlay) return;
      if (event.cancelable) event.preventDefault();
      overlay.hidden = true;
    });
  }

  function overlayOpen() {
    return !confirm.hidden || !drawer.hidden || book.isOpen;
  }

  function openBook() {
    unframe();
    // The Book covers everything, so the picture underneath can stop painting.
    screen.classList.add('is-covered');
    book.open(store.book || bookOf(page.id).id, page.id);
    bookBtn.classList.add('is-on');
  }

  function onDown(event) {
    if (overlayOpen()) return;
    if (event.cancelable) event.preventDefault();
    // Compare when the finger landed, not when a slow page switch let us look.
    const at = event.timeStamp > 0 && event.timeStamp < 1e12 ? event.timeStamp : performance.now();
    if (at < quietUntil) return;
    audio.unlockFromGesture();
    const greeted = hello();
    const point = clientToVb(event.clientX, event.clientY);
    if (point.x < -40 || point.y < -40 || point.x > 1040 || point.y > 790) return;
    try {
      stage.setPointerCapture(event.pointerId);
    } catch {
      // Some iPad browsers reject capture. Moves still arrive while the finger stays over the page.
    }
    if (mode === 'brush') {
      drawing.set(event.pointerId, {
        paint: paintId,
        size: brushSize,
        pts: [Math.round(point.x), Math.round(point.y)],
        chunks: [],
      });
      if (!greeted) score.tap();
      redrawInk();
      return;
    }
    if (mode === 'sticker') {
      const ghost = {
        kind: stickerKind,
        x: clamp(point.x, 62, 938),
        y: clamp(point.y, 62, 688),
        rot: Math.round(Math.random() * 24 - 12),
        el: null,
        held: null,
        shadow: null,
        px: 0,
        py: 0,
        pt: performance.now(),
        vx: 0,
        vy: 0,
      };
      placing.set(event.pointerId, ghost);
      addGhost(ghost);
      if (!greeted) score.place();
      return;
    }
    const regionId = (store.dots && dotUnder(point)) || regionAt(page, point.x, point.y, magnet());
    if (!regionId) return;
    const prev = { fills: state.fills, brushed };
    const matched = store.dots && page.dots?.[regionId] === paintId && prev.fills[regionId] !== paintId;
    const result = paintRegion(state, regionId, paintId);
    if (!greeted) {
      if (matched) score.paint('golden');
      else playPaint(paintId);
    }
    burst(point.x, point.y, paintColor(paintId), reduceMotion ? 5 : 14, 110);
    if (!result.changed) {
      popRegion(regionId);
      return;
    }
    commit(result.page);
    setRegionFill(regionId);
    popRegion(regionId);
    if (matched) dotPop(regionId);
    afterPaint(prev);
  }

  function onMove(event) {
    const ghost = placing.get(event.pointerId);
    if (ghost) {
      const point = clientToVb(event.clientX, event.clientY);
      const x = clamp(point.x, 62, 938);
      const y = clamp(point.y, 62, 688);
      const at = performance.now();
      const dt = Math.max(16, at - ghost.pt);
      ghost.vx = ((x - ghost.px) / dt) * 1000;
      ghost.vy = ((y - ghost.py) / dt) * 1000;
      ghost.px = x;
      ghost.py = y;
      ghost.pt = at;
      ghost.x = x;
      ghost.y = y;
      placeGhost(ghost, 28);
      return;
    }
    const stroke = drawing.get(event.pointerId);
    if (!stroke) return;
    const coalesced = event.getCoalescedEvents?.() || [];
    const samples = coalesced.length ? coalesced : [event];
    let grew = false;
    for (const sample of samples) {
      const point = clientToVb(sample.clientX, sample.clientY);
      const x = Math.round(point.x);
      const y = Math.round(point.y);
      const px = stroke.pts[stroke.pts.length - 2];
      const py = stroke.pts[stroke.pts.length - 1];
      if (Math.hypot(x - px, y - py) < 4) continue;
      if (stroke.pts.length >= LIMITS.points * 2) {
        // A long scribble keeps going: park this piece and start the next from here.
        stroke.chunks.push({ paint: stroke.paint, size: stroke.size, pts: stroke.pts });
        stroke.pts = [px, py];
      }
      stroke.pts.push(x, y);
      grew = true;
    }
    if (grew) redrawInk();
  }

  function onUp(event) {
    const ghost = placing.get(event.pointerId);
    if (ghost) {
      placing.delete(event.pointerId);
      if (reduceMotion) {
        ghost.el.remove();
        commit(addSticker(state, { kind: ghost.kind, x: Math.round(ghost.x), y: Math.round(ghost.y), rot: ghost.rot }));
        renderStickers();
        score.land();
        return;
      }
      const drop = table.drop({
        x: ghost.x,
        y: ghost.y,
        angle: (ghost.rot * Math.PI) / 180,
        vx: ghost.vx,
        vy: Math.max(80, ghost.vy),
      });
      falls.push({ drop, kind: ghost.kind, el: ghost.el, held: ghost.held, shadow: ghost.shadow });
      kick();
      return;
    }
    const stroke = drawing.get(event.pointerId);
    if (!stroke) return;
    drawing.delete(event.pointerId);
    const pieces = [...stroke.chunks, { paint: stroke.paint, size: stroke.size, pts: stroke.pts }];
    const prev = { fills: state.fills, brushed };
    commit(addStrokes(state, pieces));
    brushed = brushedRegions(page, state.strokes);
    redrawInk();
    afterPaint(prev);
  }

  function onVisibility() {
    if (document.hidden) {
      flushSave();
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    } else if (alive && (particles.length || falls.length) && !raf) {
      raf = requestAnimationFrame(loop);
    }
  }

  stage.addEventListener('pointerdown', onDown, { passive: false });
  stage.addEventListener('pointermove', onMove, { passive: false });
  stage.addEventListener('pointerup', onUp);
  stage.addEventListener('pointercancel', onUp);
  stage.addEventListener('lostpointercapture', onUp);
  // If capture was refused, a finger lifted off the stage still ends its stroke.
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('pagehide', flushSave);

  function showPage(id, sound) {
    settleFalls();
    page = pages.find((item) => item.id === id) || pages[0];
    if (!store.pages[page.id]) store.pages[page.id] = blankPage();
    state = store.pages[page.id];
    if (!histories.has(page.id)) histories.set(page.id, []);
    drawing.clear();
    placing.clear();
    ghostsG.replaceChildren();
    store.pageId = page.id;
    brushed = brushedRegions(page, state.strokes);
    if (!store.done.includes(page.id) && pageProgress(page, state.fills, brushed).done) {
      store.done.push(page.id);
      owed.add(page.id);
    }
    unframe();
    clearGlow();
    paintPicture();
    fillSvg(linesSvg, linesMarkup(page));
    fillSvg(faces, page.faces);
    redrawInk();
    renderStickers();
    renderDots();
    updateTools();
    renderPips();
    save();
    if (sound) score.soft();
    payOwed();
  }

  // An already finished picture from an older save gets its party now.
  function payOwed() {
    if (!owed.has(page.id) || book.isOpen) return;
    owed.delete(page.id);
    partyOwed = true;
    const id = page.id;
    later(() => {
      partyOwed = false;
      if (page.id !== id || book.isOpen) owed.add(id);
      else finishPicture();
    }, reduceMotion ? 200 : 700);
  }

  function paintPicture() {
    fillSvg(regions, regionsMarkup(page, state.fills, { lines: false }));
  }

  function setRegionFill(regionId) {
    const fill = fillFor(state.fills[regionId]);
    for (const shape of regions.querySelectorAll(`[data-region="${regionId}"]`)) shape.setAttribute('fill', fill);
  }

  function popRegion(regionId) {
    if (reduceMotion) return;
    for (const shape of regions.querySelectorAll(`[data-region="${regionId}"]`)) {
      shape.classList.remove('is-pop');
      void shape.getBoundingClientRect();
      shape.classList.add('is-pop');
    }
  }

  function playPaint(id) {
    const sound = soundForPaint(id);
    score.paint(sound);
  }

  function commit(next) {
    const stack = histories.get(page.id) || [];
    histories.set(page.id, pushHistory(stack, state));
    state = next;
    store.pages[page.id] = state;
    save();
  }

  function doUndo() {
    const stack = histories.get(page.id) || [];
    const result = undoHistory(stack);
    if (!result.changed) {
      wiggle(undoBtn);
      return;
    }
    histories.set(page.id, result.history);
    state = result.page;
    store.pages[page.id] = state;
    brushed = brushedRegions(page, state.strokes);
    save();
    unframe();
    paintPicture();
    redrawInk();
    renderStickers();
    renderDots();
    renderPips();
    score.undo();
  }

  function hello() {
    if (saidHello || book.isOpen) return false;
    saidHello = true;
    score.say('The paints are on the table.');
    return true;
  }

  function settleFalls() {
    if (!falls.length) return;
    for (const fall of falls.splice(0)) {
      const sample = table.sample(fall.drop);
      table.remove(fall.drop);
      fall.el.remove();
      commit(addSticker(state, {
        kind: fall.kind,
        x: Math.round(clamp(sample.x, 40, 960)),
        y: Math.round(clamp(fall.drop.y, 40, 710)),
        rot: clamp(Math.round((sample.angle * 180) / Math.PI), -35, 35),
      }));
    }
    renderStickers();
  }

  // After any change to the fills: progress pips, dots, and the finish party.
  function afterPaint(prev = null) {
    renderPips();
    renderDots();
    if (!prev) return;
    if (justFinished(page, prev.fills, state.fills, prev.brushed, brushed)) {
      finishPicture();
      return;
    }
    if (store.dots && dotsRemaining(page, prev.fills).length && !dotsRemaining(page, state.fills).length) {
      markDotted();
      party({ star: false });
    }
  }

  function markDotted() {
    if (!store.dotted.includes(page.id)) store.dotted.push(page.id);
    save();
  }

  function finishPicture() {
    const first = !store.done.includes(page.id);
    if (first) store.done.push(page.id);
    if (store.dots && !dotsRemaining(page, state.fills).length) markDotted();
    save();
    renderPips();
    party({ star: true });
    const next = magicUnlocked(store.done.length);
    if (next.length > unlocked.length) {
      const fresh = next.filter((id) => !unlocked.includes(id));
      unlocked = next;
      later(() => unlockMagic(fresh), reduceMotion ? 300 : 1500);
    }
  }

  function updateTools() {
    const swatch = swatchCss(paintId);
    bucket.style.setProperty('--swatch', paintColor(paintId));
    for (const dot of screen.querySelectorAll('.fc-dot')) dot.style.background = swatch;
    bucketBtn.classList.toggle('is-on', mode === 'fill');
    for (const button of paintsEl.querySelectorAll('[data-paint]')) {
      const locked = button.classList.contains('is-magic') && !unlocked.includes(button.dataset.paint);
      button.classList.toggle('is-locked', locked);
      button.classList.toggle('is-on', mode !== 'sticker' && button.dataset.paint === paintId);
      button.setAttribute('aria-pressed', button.classList.contains('is-on') ? 'true' : 'false');
    }
    for (const button of screen.querySelectorAll('.fc-tools button[data-size]')) {
      button.classList.toggle('is-on', mode === 'brush' && button.dataset.size === brushSize);
      button.setAttribute('aria-pressed', button.classList.contains('is-on') ? 'true' : 'false');
    }
    stickerBtn.innerHTML = stickerIcon(stickerKind);
    stickerBtn.classList.toggle('is-on', mode === 'sticker');
    stickerBtn.setAttribute('aria-pressed', mode === 'sticker' ? 'true' : 'false');
    for (const button of drawer.querySelectorAll('[data-sticker]')) {
      button.classList.toggle('is-on', button.dataset.sticker === stickerKind);
    }
    dotsBtn.classList.toggle('is-on', store.dots);
    dotsBtn.setAttribute('aria-pressed', store.dots ? 'true' : 'false');
  }

  function renderPips() {
    const progress = pageProgress(page, state.fills, brushed);
    const filled = pipsFor(progress, PIPS);
    pipsEl.querySelectorAll('.fc-pip').forEach((pip, index) => pip.classList.toggle('is-on', index < filled));
    pipsEl.classList.toggle('is-full', progress.done);
    pipsEl.querySelector('.fc-pipstar').classList.toggle('is-on', store.done.includes(page.id));
  }

  // Glitter is a pattern too fine to show in a small disc, so its dot wears one big sparkle instead.
  function dotFace(paint, r) {
    if (paint === 'glitter') {
      const s = +(r * 0.78).toFixed(1);
      return `
        <circle r="${r}" fill="#f7d4ff" stroke="${INK}" stroke-width="3"/>
        <path d="M 0 ${-s} Q 0 0 ${s} 0 Q 0 0 0 ${s} Q 0 0 ${-s} 0 Q 0 0 0 ${-s} Z" fill="#fff"/>
        <circle cx="${+(r * 0.42).toFixed(1)}" cy="${+(-r * 0.42).toFixed(1)}" r="${+(r * 0.17).toFixed(1)}" fill="#ffd13d"/>
      `;
    }
    return `
      <circle r="${r}" fill="${fillFor(paint)}" stroke="${INK}" stroke-width="3"/>
      <circle cx="${-r * 0.34}" cy="${-r * 0.34}" r="${r * 0.26}" fill="#fff" opacity="0.75"/>
    `;
  }

  // While Magic Dots is on, a finger on a dot paints the part that dot belongs to.
  function dotUnder(point) {
    const anchors = regionAnchors(page);
    let found = null;
    let nearest = Infinity;
    for (const dot of dotsRemaining(page, state.fills)) {
      const spot = anchors[dot.regionId];
      if (!spot) continue;
      const d = Math.hypot(point.x - spot.x, point.y - spot.y);
      if (d <= spot.r + DOT.halo && d < nearest) {
        nearest = d;
        found = dot.regionId;
      }
    }
    return found;
  }

  function renderDots(fresh = false) {
    if (!store.dots) {
      dotLayer.replaceChildren();
      return;
    }
    const anchors = regionAnchors(page);
    const markup = dotsRemaining(page, state.fills)
      .map((dot) => {
        const spot = anchors[dot.regionId];
        if (!spot) return '';
        return `
          <g data-region="${dot.regionId}" transform="translate(${spot.x} ${spot.y})">
            <g class="fc-mdot">
              <circle r="${spot.r + DOT.halo}" fill="#fff"/>
              ${dotFace(dot.paint, spot.r)}
            </g>
          </g>
        `;
      })
      .join('');
    fillSvg(dotLayer, markup);
    if (fresh && !reduceMotion) {
      dotLayer.classList.remove('is-arrive');
      void dotLayer.getBoundingClientRect();
      dotLayer.classList.add('is-arrive');
    }
  }

  function dotPop(regionId) {
    const spot = regionAnchors(page)[regionId];
    if (!spot) return;
    const color = paintColor(page.dots[regionId]);
    burst(spot.x, spot.y, color, reduceMotion ? 3 : 6, 70, 'dot');
  }

  function hint() {
    const targets = store.dots
      ? dotsRemaining(page, state.fills).map((dot) => dot.regionId)
      : unpaintedRegions(page, state.fills, brushed);
    if (!targets.length) {
      party({ star: false });
      return;
    }
    score.hint();
    fillSvg(glowSvg, glowMarkup(page, targets));
    glowSvg.classList.remove('is-on');
    void glowSvg.getBoundingClientRect();
    glowSvg.classList.add('is-on');
    if (glowTimer) clearTimer(glowTimer);
    glowTimer = later(clearGlow, 1800);
    if (store.dots) {
      dotLayer.classList.remove('is-hint');
      void dotLayer.getBoundingClientRect();
      dotLayer.classList.add('is-hint');
    }
  }

  function clearGlow() {
    if (glowTimer) clearTimer(glowTimer);
    glowTimer = 0;
    glowSvg.classList.remove('is-on');
    glowSvg.replaceChildren();
  }

  function party({ star }) {
    if (star) score.say('That one can go in the book.');
    else score.soft();
    placeFrame();
    frame.hidden = false;
    framed = true;
    stage.classList.remove('is-party');
    void stage.getBoundingClientRect();
    stage.classList.add('is-party');
    if (frameTimer) clearTimer(frameTimer);
    frameTimer = later(unframe, 6000);
    const bits = ['#C9A77C', '#E6D5B8', '#D4A857', '#9DB08F', '#C98A6A', '#93AAB7'];
    const count = reduceMotion ? 6 : 14;
    for (let i = 0; i < count; i += 1) {
      spawn({
        x: 80 + Math.random() * 840,
        y: -20 - Math.random() * 80,
        vx: Math.random() * 36 - 18,
        vy: 70 + Math.random() * 50,
        color: bits[i % bits.length],
        r: 6 + Math.random() * 5,
        decay: reduceMotion ? 0.05 : 0.008 + Math.random() * 0.004,
        kind: 'dot',
      });
    }
    if (star) flyStar();
  }

  function unframe() {
    if (frameTimer) clearTimer(frameTimer);
    frameTimer = 0;
    framed = false;
    frame.hidden = true;
    stage.classList.remove('is-party');
  }

  function placeFrame() {
    const { scale, ox, oy } = view();
    frame.style.left = `${ox}px`;
    frame.style.top = `${oy}px`;
    frame.style.width = `${VB.w * scale}px`;
    frame.style.height = `${VB.h * scale}px`;
  }

  // A gold star flies from the picture into the Book button.
  function flyStar() {
    const from = stage.getBoundingClientRect();
    const to = bookBtn.getBoundingClientRect();
    const host = screen.getBoundingClientRect();
    const star = document.createElement('div');
    star.className = 'fc-flystar';
    star.innerHTML = STAR;
    const size = 120;
    const sx = from.left + from.width / 2 - host.left - size / 2;
    const sy = from.top + from.height / 2 - host.top - size / 2;
    const tx = to.left + to.width / 2 - host.left - size / 2;
    const ty = to.top + to.height / 2 - host.top - size / 2;
    star.style.left = `${sx}px`;
    star.style.top = `${sy}px`;
    screen.appendChild(star);
    flyers.add(star);
    const land = () => {
      star.remove();
      flyers.delete(star);
      if (!alive) return;
      score.land();
      bounce(bookBtn);
    };
    if (reduceMotion || typeof star.animate !== 'function') {
      later(land, 500);
      return;
    }
    const anim = star.animate(
      [
        { transform: 'translate(0, 0) scale(0.2) rotate(0deg)', opacity: 0 },
        { transform: 'translate(0, -40px) scale(1.4) rotate(40deg)', opacity: 1, offset: 0.3 },
        { transform: `translate(${tx - sx}px, ${ty - sy}px) scale(0.5) rotate(200deg)`, opacity: 1 },
      ],
      { duration: 1300, easing: 'cubic-bezier(.45,.05,.4,1)', fill: 'forwards' },
    );
    anim.onfinish = land;
  }

  function unlockMagic(ids) {
    if (!alive) return;
    updateTools();
    // The ring asks the child to look in the magic tray, unless it is already open.
    if (paintsEl.dataset.tray !== 'magic') trayBtn.classList.add('is-new');
    bounce(trayBtn);
    score.soft();
    const to = trayBtn.getBoundingClientRect();
    const from = stage.getBoundingClientRect();
    const host = screen.getBoundingClientRect();
    ids.forEach((id, index) => {
      const chip = document.createElement('div');
      chip.className = 'fc-flychip';
      chip.style.setProperty('--swatch', swatchCss(id));
      const sx = from.left + from.width / 2 - host.left - 40;
      const sy = from.top + from.height / 2 - host.top - 40;
      chip.style.left = `${sx}px`;
      chip.style.top = `${sy}px`;
      screen.appendChild(chip);
      flyers.add(chip);
      const done = () => {
        chip.remove();
        flyers.delete(chip);
      };
      if (reduceMotion || typeof chip.animate !== 'function') {
        later(done, 400);
        return;
      }
      const anim = chip.animate(
        [
          { transform: 'translate(0, 0) scale(0.3)', opacity: 0 },
          { transform: 'translate(0, -30px) scale(1.3)', opacity: 1, offset: 0.35 },
          { transform: `translate(${to.left - host.left - sx}px, ${to.top - host.top - sy}px) scale(0.8)`, opacity: 1 },
        ],
        { duration: 1100, delay: index * 200, easing: 'ease-in-out', fill: 'forwards' },
      );
      anim.onfinish = done;
    });
  }

  function save() {
    if (saveTimer) return;
    saveTimer = setTimeout(flushSave, 300);
  }

  function flushSave() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = 0;
    try {
      localStorage.setItem(KEY, JSON.stringify(storeToSave({ ...store, pageId: page.id })));
    } catch {
      // Private mode or a full disk: the picture still stays for this visit.
    }
  }

  function resize() {
    cssW = Math.max(1, stage.clientWidth);
    cssH = Math.max(1, stage.clientHeight);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (const canvas of [ink, fx]) {
      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssH * dpr));
    }
    if (framed) placeFrame();
    seatAudrey();
    redrawInk();
    redrawFx();
    book.refresh();
  }

  function seatAudrey() {
    const screenRect = screen.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    const { ox } = view();
    const w = 72;
    const h = 96;
    audreyBtn.style.width = `${w}px`;
    audreyBtn.style.height = `${h}px`;
    if (ox >= w + 16) {
      const left = stageRect.left - screenRect.left + ox - w - 8;
      const top = stageRect.bottom - screenRect.top - h - 14;
      audreyBtn.style.left = `${Math.round(Math.max(4, left))}px`;
      audreyBtn.style.top = `${Math.round(Math.max(4, top))}px`;
      return;
    }
    const tools = screen.querySelector('.fc-tools');
    const toolsRect = tools.getBoundingClientRect();
    const gap = toolsRect.left - screenRect.left;
    if (gap >= w + 6) {
      audreyBtn.style.left = `${Math.round(gap - w - 4)}px`;
      audreyBtn.style.top = `${Math.round(toolsRect.top - screenRect.top + (toolsRect.height - h) / 2)}px`;
      return;
    }
    audreyBtn.style.left = `${Math.round(stageRect.left - screenRect.left + 8)}px`;
    audreyBtn.style.top = `${Math.round(stageRect.bottom - screenRect.top - h - 8)}px`;
  }

  function view() {
    // The layers fill the stage inside its border, so map against that box.
    const rect = stage.getBoundingClientRect();
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const scale = Math.min(width / VB.w, height / VB.h) || 1;
    return {
      left: rect.left + stage.clientLeft,
      top: rect.top + stage.clientTop,
      scale,
      ox: (width - VB.w * scale) / 2,
      oy: (height - VB.h * scale) / 2,
    };
  }

  function clientToVb(clientX, clientY) {
    const { left, top, scale, ox, oy } = view();
    return {
      x: (clientX - left - ox) / scale,
      y: (clientY - top - oy) / scale,
    };
  }

  function magnet() {
    // A small finger's near miss, still inside the outline budget the pages were drawn for.
    return clamp(14 / view().scale, 12, 18);
  }

  function withPage(ctx, draw) {
    const { scale, ox, oy } = view();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
    ctx.beginPath();
    ctx.rect(0, 0, VB.w, VB.h);
    ctx.clip();
    draw(ctx);
    ctx.restore();
  }

  function redrawInk() {
    withPage(inkCtx, (ctx) => {
      for (const stroke of state.strokes) traceStroke(ctx, stroke);
      for (const stroke of drawing.values()) {
        for (const chunk of stroke.chunks) traceStroke(ctx, chunk);
        traceStroke(ctx, stroke);
      }
    });
  }

  // Placed stickers redraw only when they change. A sticker being dragged is
  // its own group, and a finger move just shifts it.
  function renderStickers() {
    const markup = state.stickers.map((sticker) => `
      <g transform="translate(${Math.round(sticker.x)} ${Math.round(sticker.y)}) rotate(${sticker.rot}) scale(${STICKER_SCALE})">
        ${stickerMarkup(sticker.kind)}
      </g>
    `).join('');
    fillSvg(placedG, markup);
  }

  function addGhost(ghost) {
    fillSvg(ghostsG, `
      <g class="fc-ghost">
        <ellipse class="fc-shadow" cx="0" cy="6" rx="34" ry="8" fill="#5E4632" opacity="0.16"/>
        <g class="fc-held">${stickerBody(ghost.kind)}</g>
      </g>
    `, true);
    ghost.el = ghostsG.lastElementChild;
    ghost.held = ghost.el.querySelector('.fc-held');
    ghost.shadow = ghost.el.querySelector('.fc-shadow');
    ghost.px = ghost.x;
    ghost.py = ghost.y;
    placeGhost(ghost, 28);
  }

  function placeGhost(ghost, lift) {
    ghost.el.setAttribute('transform', `translate(${ghost.x.toFixed(1)} ${ghost.y.toFixed(1)})`);
    ghost.held.setAttribute('transform', `translate(0 ${(-lift).toFixed(1)}) rotate(${ghost.rot}) scale(${STICKER_SCALE})`);
  }

  function kick() {
    if (!raf && alive && !document.hidden) raf = requestAnimationFrame(loop);
  }

  function spawn(particle) {
    if (particles.length >= MAX_PARTICLES) return;
    particles.push({ life: 1, r: 5 + Math.random() * 8, ...particle });
    if (!raf && alive && !document.hidden) raf = requestAnimationFrame(loop);
  }

  function burst(x, y, color, count, spread, only = '') {
    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = spread * (0.35 + Math.random() * 0.75);
      spawn({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - spread * 0.15,
        decay: reduceMotion ? 0.08 : 0.018 + Math.random() * 0.02,
        color,
        kind: only || (i % 3 === 0 ? 'star' : i % 3 === 1 ? 'heart' : 'dot'),
      });
    }
  }

  function loop(now) {
    const dtMs = clampFrame(last ? now - last : 16);
    const dt = dtMs / 1000;
    last = now;
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const particle = particles[i];
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      particle.vy += 420 * dt;
      particle.life -= particle.decay * (dtMs / 16.7);
      if (particle.life <= 0 || particle.y > VB.h + 40) particles.splice(i, 1);
    }
    if (falls.length) {
      table.step(dtMs);
      for (let i = falls.length - 1; i >= 0; i -= 1) {
        const fall = falls[i];
        const sample = table.sample(fall.drop);
        const deg = clamp((sample.angle * 180) / Math.PI, -28, 28);
        const lift = Math.max(0, sample.lift);
        fall.el.setAttribute('transform', `translate(${sample.x.toFixed(1)} ${fall.drop.y.toFixed(1)})`);
        fall.held.setAttribute('transform', `translate(0 ${(-lift).toFixed(1)}) rotate(${deg.toFixed(1)}) scale(${STICKER_SCALE})`);
        const shade = Math.max(0.08, 0.22 - lift / 380);
        fall.shadow.setAttribute('opacity', shade.toFixed(3));
        fall.shadow.setAttribute('rx', (30 + Math.min(16, lift * 0.12)).toFixed(1));
        if (!sample.resting) continue;
        const rot = clamp(Math.round(deg), -35, 35);
        const x = Math.round(clamp(sample.x, 40, 960));
        const y = Math.round(clamp(fall.drop.y, 40, 710));
        table.remove(fall.drop);
        fall.el.remove();
        falls.splice(i, 1);
        commit(addSticker(state, { kind: fall.kind, x, y, rot }));
        renderStickers();
        score.land();
      }
    }
    redrawFx();
    if (alive && (particles.length || falls.length) && !document.hidden) raf = requestAnimationFrame(loop);
    else {
      raf = 0;
      last = 0;
    }
  }

  function redrawFx() {
    withPage(fxCtx, (ctx) => {
      for (const particle of particles) {
        ctx.globalAlpha = Math.max(0, Math.min(1, particle.life));
        ctx.fillStyle = particle.color;
        if (particle.kind === 'star') drawStar(ctx, particle.x, particle.y, particle.r);
        else if (particle.kind === 'heart') drawHeart(ctx, particle.x, particle.y, particle.r);
        else {
          ctx.beginPath();
          ctx.arc(particle.x, particle.y, particle.r * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    });
  }

  function later(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      if (alive) fn();
    }, ms);
    timers.add(id);
    return id;
  }

  function clearTimer(id) {
    clearTimeout(id);
    timers.delete(id);
  }

  const observer = new ResizeObserver(() => resize());
  observer.observe(stage);
  let startPage = store.pageId;
  if (import.meta.env.DEV) {
    const wanted = new URLSearchParams(location.search).get('page');
    if (PAGE_IDS.includes(wanted)) startPage = wanted;
  }
  showPage(startPage, false);
  // Paints earned by pictures that are not being celebrated right now just open.
  if (!partyOwed && unlocked.length < magicUnlocked(store.done.length).length) {
    unlocked = magicUnlocked(store.done.length);
    updateTools();
  }
  resize();
  if (firstVisit) openBook();

  if (import.meta.env.DEV) {
    window.__fc = {
      get page() {
        return page.id;
      },
      get state() {
        return state;
      },
      get store() {
        return store;
      },
      get mode() {
        return mode;
      },
      showPage,
      openBook,
      party,
      hint,
      // Paint every part with its dot colour, leaving `leave` parts blank.
      fillAll(leave = 0) {
        const prev = { fills: state.fills, brushed };
        const fills = { ...state.fills };
        const ids = page.regions.filter((region) => !region.optional).map((region) => region.id);
        ids.forEach((id, index) => {
          if (index < ids.length - leave) fills[id] = page.dots?.[id] || 'lilac';
        });
        commit({ ...state, fills });
        paintPicture();
        afterPaint(prev);
      },
    };
  }

  return {
    destroy() {
      alive = false;
      settleFalls();
      table.destroy();
      score.destroy();
      flushSave();
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      for (const id of timers) clearTimeout(id);
      timers.clear();
      for (const flyer of flyers) flyer.remove();
      flyers.clear();
      observer.disconnect();
      stage.removeEventListener('pointerdown', onDown);
      stage.removeEventListener('pointermove', onMove);
      stage.removeEventListener('pointerup', onUp);
      stage.removeEventListener('pointercancel', onUp);
      stage.removeEventListener('lostpointercapture', onUp);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pagehide', flushSave);
      screen.removeEventListener('pointerdown', onPressDown, true);
      screen.removeEventListener('pointerup', onPressUp, true);
      screen.removeEventListener('pointercancel', onPressUp, true);
      screen.removeEventListener('click', onPressClick, true);
      if (import.meta.env.DEV) delete window.__fc;
      if (screen.isConnected) screen.remove();
    },
  };
}

function readStore() {
  let raw = null;
  try {
    raw = JSON.parse(localStorage.getItem(KEY) || 'null');
  } catch {
    raw = null;
  }
  return { store: sanitizeStore(raw, PAGE_IDS, BOOK_IDS), firstVisit: !raw || typeof raw !== 'object' };
}

function fillSvg(el, markup, append = false) {
  const host = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  host.innerHTML = markup;
  if (append) el.append(...Array.from(host.childNodes));
  else el.replaceChildren(...Array.from(host.childNodes));
}

function wiggle(el) {
  el.classList.remove('fc-wiggle');
  void el.offsetWidth;
  el.classList.add('fc-wiggle');
}

function bounce(el) {
  el.classList.remove('fc-bounce');
  void el.offsetWidth;
  el.classList.add('fc-bounce');
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
