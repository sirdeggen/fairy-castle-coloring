// Fairy Castle Coloring: the shell. One stage, one design box scaled to fit it, one scene at a time.
import './game.css';
import { bindPress, hushPointers } from '../../press.js';
import { installDefs } from './art/defs.js';
import { textures } from './art/textures.js';
import { bakeScene } from './art/scenes.js';
import { BLEED } from './art/parts.js';
import { sealHtml } from './art/ui.js';
import { fxHtml } from './art/fx.js';
import { loadSave, storeSave, fresh } from './save.js';
import { createScore } from './score.js';
import { resumePoint, afterRest, advance, chapterOf } from './story.js';
import * as title from './scenes/title.js';
import * as desk from './desk.js';
import * as prologue from './scenes/prologue.js';
import * as card from './scenes/card.js';
import * as ritual from './scenes/ritual.js';
import * as tilebox from './scenes/tilebox.js';
import * as choice from './scenes/choice.js';
import * as gift from './scenes/gift.js';
import * as rest from './scenes/rest.js';
import * as epilogue from './scenes/epilogue.js';
import * as book from './scenes/book.js';
import * as free from './scenes/free.js';
import * as grownups from './scenes/grownups.js';
import * as confirm from './scenes/confirm.js';
import * as fact from './scenes/fact.js';

const SCENES = { title, desk, prologue, card, ritual, tilebox, choice, gift, rest, epilogue, book, free, grownups, confirm, fact };
export function registerScene(name, mod) { SCENES[name] = mod; }

export function mount(root, { audio, onHome }) {
  installDefs();
  const T = textures();
  root.innerHTML = '<div class="fc"><div class="bgwrap"><img alt="" class="bg"><img alt="" class="bg"></div><div class="box"></div></div>';
  const fc = root.querySelector('.fc'); const box = fc.querySelector('.box'); const bgwrap = fc.querySelector('.bgwrap'); const bgs = [...bgwrap.querySelectorAll('img')];
  for (const [k, v] of Object.entries({ vellum: T.urls.vellum, lapis: T.urls.lapis, gold: T.urls.gold, mal: T.urls.mal, grain: T.urls.grain })) fc.style.setProperty(`--${k}`, v ? `url("${v}")` : 'none');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)'); const setReduce = () => fc.classList.toggle('reduce', reduce.matches); setReduce(); reduce.addEventListener?.('change', setReduce);

  let save = loadSave();
  const score = createScore(audio, save.settings);
  const timers = new Set(); let scene = null; let portrait = false; let size = { s: 1, ox: 0, oy: 0, BW: 1024, BH: 768 }; let bgKey = ''; let bgOn = 0; let alive = true; let sceneName = 'title'; let sceneParams = {};
  let sitting = 0; // chapters finished in this page load, for the one soft pause

  const ctx = {
    box, fc, audio, onHome, score, get save() { return save; }, get portrait() { return portrait; }, get BW() { return size.BW; }, get BH() { return size.BH; },
    sitting: () => sitting, addSitting() { sitting += 1; },
    flush() { storeSave(save); },
    timer(fn, ms) { const id = setTimeout(() => { timers.delete(id); if (alive) fn(); }, ms); timers.add(id); return id; },
    clearTimer(id) { clearTimeout(id); timers.delete(id); },
    at(sc, chapter, puzzle = null) { save.at = { scene: sc, chapter, puzzle }; if (chapter > save.chapter && chapter <= 7) save.chapter = chapter; save.story = true; storeSave(save); },
    go(name, params = {}) { show(name, params); },
    backdrop(id) { setBackdrop(id); },
    /** Atmosphere layers behind the scene's own pieces (the scene calls this after it has filled the box). */
    fx(n) { score.setAmbient(n); box.insertAdjacentHTML('afterbegin', fxHtml(n, size.BW, size.BH, { portrait })); },
    press(name, fn, opts) { box.querySelectorAll(`[data-test="${name}"]`).forEach((el) => bindPress(el, (e) => { score.event('seal'); fn(e); }, opts)); },
    chrome(o = {}) {
      const s = save.settings; let h = '';
      const right = o.at === 'desk' ? null : true;
      if (o.home) h += sealHtml({ icon: 'home', word: 'Home', test: 'home', size: 72, w: 84 }).replace('class="seal ', 'class="seal tl-home ');
      let x = size.BW - 24;
      const place = (html, w) => { x -= w; h += html.replace('style="', `style="left:${x}px;top:12px;`); x -= 0; };
      if (o.at === 'desk') {
        let dx = portrait ? 232 : 124;
        if (o.sound) { h += sealHtml({ icon: s.sound ? 'sound' : 'soundOff', word: 'Sound', test: 'sound', pressed: s.sound }).replace('style="', `style="left:${dx}px;top:12px;`); dx += 76; }
        if (o.voice) h += sealHtml({ icon: s.voice ? 'voice' : 'voiceOff', word: 'Voice', test: 'voice', pressed: s.voice }).replace('style="', `style="left:${dx}px;top:12px;`);
      } else {
        if (o.grownups) place(sealHtml({ icon: 'grownups', word: 'Grown-ups', test: 'grownups', w: 96 }), 96);
        if (o.voice) place(sealHtml({ icon: s.voice ? 'voice' : 'voiceOff', word: 'Voice', test: 'voice', pressed: s.voice }), 80);
        if (o.sound) place(sealHtml({ icon: s.sound ? 'sound' : 'soundOff', word: 'Sound', test: 'sound', pressed: s.sound }), 80);
      }
      box.insertAdjacentHTML('beforeend', h);
      ctx.press('home', () => { score.cancel(); onHome(); });
      ctx.press('sound', () => { s.sound = !s.sound; storeSave(save); score.refreshAmbient(); swapToggle('sound', s.sound, 'sound', 'soundOff'); });
      ctx.press('voice', () => { s.voice = !s.voice; if (!s.voice) score.cancel(); storeSave(save); swapToggle('voice', s.voice, 'voice', 'voiceOff'); });
    },
    /** Show lines one after another in a scroll element, speaking each; stops when the scene is left. Returns a cancel function. */
    read(ids, el, { onLine = null, gap = 350 } = {}) {
      let dead = false; const list = ids.slice(); const who = el.closest?.('.scroll')?.querySelector('.who');
      const next = () => {
        if (dead || !alive) return; const id = list.shift(); if (!id) return;
        const { line, done } = score.say(id, { force: true }); if (!line) return next();
        el.innerHTML = line.text.replace(/^(.*?)$/, (t) => t); if (who) who.textContent = line.who === 'narrator' || line.who === '-' ? 'Gilda' : ({ mommy: 'Mommy', hugh: 'Hugh', bella: 'Bella', daddy: 'Daddy', mia: 'Mia', olivia: 'Olivia', luke: 'Luke', tristan: 'Tristan' })[line.who] || 'Gilda'; ctx.lastLine = id; onLine?.(id, line);
        const read = Math.max(1800, line.text.split(/\s+/).length * 380);
        Promise.race([done.then(() => new Promise((r) => setTimeout(r, gap))), new Promise((r) => setTimeout(r, 9000))]).then(() => new Promise((r) => setTimeout(r, save.settings.voice ? 200 : read))).then(next);
      };
      next(); return () => { dead = true; };
    },
    beginStory() { save.story = true; ctx.at('prologue', 1); show('prologue', { panel: 0 }); },
    continueStory() { const r = resumePoint(save); open(r); },
    open: (r) => open(r),
    newGame() { const keep = { free: save.free, settings: save.settings }; save = { ...fresh(), ...keep }; storeSave(save); show('title'); },
    afterRest, advance, chapterOf,
    shot: () => null,
  };
  function swapToggle(name, on, a, b) {
    const el = box.querySelector(`[data-test="${name}"]`); if (!el) return; el.setAttribute('aria-pressed', String(on));
    const gi = el.querySelector('.gi'); import('./art/ui.js').then((m) => { gi.innerHTML = m.iconSvg(on ? a : b, { size: Math.round(64 * 0.55) }); });
  }
  function open(r) {
    if (r.scene === 'desk') show('desk', { puzzle: r.puzzle, chapter: r.chapter });
    else show(SCENES[r.scene] ? r.scene : 'title', r);
  }
  function layout() {
    const r = fc.getBoundingClientRect(); const W = r.width || innerWidth, H = r.height || innerHeight;
    const p = H > W; const BW = p ? 768 : 1024, BH = p ? 1024 : 768; let s = Math.min(W / BW, H / BH);
    // a stage up to 6% narrower than the box (744 wide iPad mini) crops the box's 24 px margin instead of shrinking every target below 64 px
    if (s < 1 && s > 0.94 && s === W / BW && H >= BH) s = 1;
    const ox = (W - BW * s) / 2, oy = (H - BH * s) / 2; size = { s, ox, oy, BW, BH };
    box.style.width = `${BW}px`; box.style.height = `${BH}px`; box.style.transform = `translate(${ox}px, ${oy}px) scale(${s})`;
    bgwrap.style.left = `${ox - BW * s * BLEED}px`; bgwrap.style.top = `${oy - BH * s * BLEED}px`; bgwrap.style.width = `${BW * s * (1 + 2 * BLEED)}px`; bgwrap.style.height = `${BH * s * (1 + 2 * BLEED)}px`;
    if (p !== portrait) { portrait = p; return true; }
    return false;
  }
  /** A narrow stage (a phone) leaves bands above and below the box: fill them with the colour of the picture's own top and bottom edge. */
  function edgeColours(img) {
    try {
      const c = document.createElement('canvas'); c.width = 8; c.height = 64; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, 8, 64);
      const row = (y) => { const d = g.getImageData(0, y, 8, 1).data; let r = 0, gr = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 40) continue; r += d[i]; gr += d[i + 1]; b += d[i + 2]; n++; } return n ? `rgb(${Math.round(r / n)},${Math.round(gr / n)},${Math.round(b / n)})` : null; };
      const f = (BLEED * 64) / (1 + 2 * BLEED); const top = Math.min(30, Math.round(f * 64 / 64 + 64 * 0.04 + BLEED * 64 / (1 + 2 * BLEED))); const bot = 63 - Math.min(30, Math.round(64 * 0.04 + BLEED * 64 / (1 + 2 * BLEED)));
      const a = row(top), b = row(bot); if (a) fc.style.setProperty('--edge-top', a); if (b) fc.style.setProperty('--edge-bot', b);
    } catch { /* the bands stay the default colour */ }
  }
  function setBackdrop(id) {
    const key = `${id}:${portrait ? 'p' : 'l'}`; if (key === bgKey) return; bgKey = key;
    bakeScene(id, portrait).then((url) => { if (key !== bgKey || !alive) return; const next = bgs[bgOn ^ 1]; next.onload = () => { next.classList.add('on'); bgs[bgOn].classList.remove('on'); bgOn ^= 1; next.onload = null; edgeColours(next); }; next.src = url; if (next.complete && next.naturalWidth) next.onload?.(); }).catch(() => {});
  }
  function show(name, params = {}) {
    if (!alive) return;
    for (const t of timers) clearTimeout(t); timers.clear(); scene?.destroy?.(); score.cancel();
    sceneName = name; sceneParams = params; box.className = portrait ? 'box p' : 'box'; box.innerHTML = '';
    ctx.lastLine = null; ctx.replayLines = null; const mod = SCENES[name] || title; scene = mod.show(ctx, params) || {};
    ctx.sceneName = name;
    // a double tap on Next must not skip the scene that Next just opened
    hushPointers(450);
    // tap the text or the speaker to hear a line again (every scene with a scroll)
    const lineEl = box.querySelector('.scroll .line');
    if (lineEl && !box.querySelector('.hiddenline')) { const again = () => { const list = ctx.replayLines || (ctx.lastLine ? [ctx.lastLine] : null); if (!list) return; score.cancel(); ctx.read(list, lineEl); }; box.querySelectorAll('[data-test=speak]').forEach((e) => bindPress(e, () => { score.event('seal'); again(); })); lineEl.addEventListener('pointerdown', again); }
  }
  const ro = new ResizeObserver(() => { const flipped = layout(); if (flipped && scene) { bgKey = ''; show(sceneName, sceneParams); } });
  ro.observe(fc);
  const onResize = () => { const flipped = layout(); if (flipped) { bgKey = ''; show(sceneName, sceneParams); } };
  addEventListener('resize', onResize); addEventListener('orientationchange', onResize);
  const flushHidden = () => { fc.classList.toggle('paused', document.visibilityState === 'hidden'); if (document.visibilityState === 'hidden') storeSave(save); };
  document.addEventListener('visibilitychange', flushHidden); addEventListener('pagehide', flushHidden);
  layout();
  const rect = (name) => {
    if (name.startsWith('region:') && scene?.regionRect) { const a = scene.regionRect(name.slice(7)); return a ? { x: a.x - 1, y: a.y - 1, w: 2, h: 2, cx: a.x, cy: a.y } : null; }
    const el = box.querySelector(`[data-test="${name}"]`) || fc.querySelector(`[data-test="${name}"]`); if (!el) return null; const q = el.getBoundingClientRect(); if (!q.width && !q.height) return null;
    return { x: q.left, y: q.top, w: q.width, h: q.height, cx: q.left + q.width / 2, cy: q.top + q.height / 2 };
  };
  const hook = {
    version: 1,
    state() { const extra = scene?.state?.() || {}; return { screen: sceneName, chapter: save.chapter, puzzle: null, kind: null, solved: false, painted: {}, shells: [], hasSave: save.story, savedAt: save.story ? { chapter: save.at?.chapter, puzzle: save.at?.puzzle } : null, done: save.done.slice(), voice: save.settings.voice, sound: save.settings.sound, viewport: { w: innerWidth, h: innerHeight, orientation: portrait ? 'portrait' : 'landscape' }, ...extra }; },
    rect,
    plan() { return scene?.plan?.() || []; },
    next() { const n = scene?.next?.(); if (n) return n; return null; },
  };
  window.__sparkleTest = hook;
  if (import.meta.env?.DEV) window.__fcGo = (n, p) => show(n, p);
  show('title');
  return { destroy() { alive = false; ro.disconnect(); removeEventListener('resize', onResize); removeEventListener('orientationchange', onResize); document.removeEventListener('visibilitychange', flushHidden); removeEventListener('pagehide', flushHidden); for (const t of timers) clearTimeout(t); scene?.destroy?.(); score.destroy(); root.innerHTML = ''; } };
}
