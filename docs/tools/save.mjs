// Reference save reader. src/games/fairy-castle-coloring/save.js is a port of this file.
// Run: node docs/tools/save.mjs   (prints the cases listed in DESIGN.md section 8)
import fs from 'node:fs';
export const KEY = 'sparkle-games:fairy-castle-coloring';
export const BACKUP_KEY = `${KEY}:backup`;
export const VERSION = 2;

const doc = fs.readFileSync(new URL('../DESIGN.md', import.meta.url), 'utf8');
const block = doc.slice(doc.indexOf('<!-- puzzle-data:start -->'), doc.indexOf('<!-- puzzle-data:end -->')).replace(/```json|```|<!--.*-->/g, '').trim();
export const PUZZLES = block.split('\n').filter(Boolean).map((l) => JSON.parse(l));
const byId = new Map(PUZZLES.map((p) => [p.id, p]));

// ----- free play part: the old payload, with the old rules, and the extended paint set
const OLD_PAINTS = ['paper', 'blush', 'rose', 'peach', 'sun', 'mint', 'sky', 'lilac', 'glitter', 'rainbow', 'gold', 'hearts', 'night', 'stripes', 'polka', 'sunset'];
const NEW_PAINTS = ['vermilion', 'ochre', 'lapis', 'chalk', 'soot', 'malachite'];
export const FREE_PAINTS = new Set([...OLD_PAINTS, ...NEW_PAINTS]);
export const PAGE_IDS = ['castle', 'unicorn', 'cafe', 'garden', 'palace', 'balloon', 'carriage', 'tea', 'carousel', 'bunny', 'puppy', 'owl', 'rocket', 'snow', 'train', 'mermaid', 'mushroom', 'icecream', 'leaf', 'border'];
export const BOOK_IDS = ['kingdom', 'friends', 'magic'];
const STICKERS = new Set(['star', 'heart', 'crown', 'unicorn', 'cupcake', 'rainbow', 'flower', 'butterfly', 'moon', 'snail', 'rabbit', 'tower']);
const REGION_ID = /^[a-zA-Z][a-zA-Z0-9]{0,23}$/;
const MIX = /^m:([0-8])\.([0-8])\.([0-8])\.([0-8])\.([0-8])$/;
export const freePaint = (v) => typeof v === 'string' && (FREE_PAINTS.has(v) || (MIX.test(v) && v.slice(2).split('.').reduce((s, x) => s + +x, 0) <= 8 && /[1-9]/.test(v.slice(2))));
const LIMITS = { strokes: 400, points: 160, stickers: 60 };
const list = (v, ok) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string' && ok(x)))] : []);

export function sanitizeFree(raw) {
  const out = { pageId: 'castle', pages: {}, done: [], dotted: [], dots: false, book: 'kingdom' };
  if (!raw || typeof raw !== 'object') return out;
  if (PAGE_IDS.includes(raw.pageId)) out.pageId = raw.pageId;
  out.done = list(raw.done, (x) => PAGE_IDS.includes(x)); out.dotted = list(raw.dotted, (x) => PAGE_IDS.includes(x));
  out.dots = raw.dots === true; if (BOOK_IDS.includes(raw.book)) out.book = raw.book;
  const src = raw.pages && typeof raw.pages === 'object' ? raw.pages : {};
  for (const id of PAGE_IDS) {
    const page = src[id]; if (!page || typeof page !== 'object') continue; const fills = {}, strokes = [], stickers = [];
    if (page.fills && typeof page.fills === 'object') for (const [r, p] of Object.entries(page.fills)) if (REGION_ID.test(r) && freePaint(p)) fills[r] = p;
    if (Array.isArray(page.strokes)) for (const s of page.strokes) {
      if (!s || !freePaint(s.paint) || !['s', 'm', 'l'].includes(s.size) || !Array.isArray(s.pts) || s.pts.length < 2 || s.pts.length % 2) continue;
      const pts = s.pts.slice(0, LIMITS.points * 2).map(Number); if (pts.some((n) => !Number.isFinite(n))) continue;
      strokes.push({ paint: s.paint, size: s.size, pts: pts.map((n) => Math.max(-80, Math.min(1100, Math.round(n)))) });
    }
    if (Array.isArray(page.stickers)) for (const s of page.stickers) { if (!s || !STICKERS.has(s.kind)) continue; const x = +s.x, y = +s.y, rot = +s.rot; if (![x, y, rot].every(Number.isFinite)) continue; stickers.push({ kind: s.kind, x: Math.max(0, Math.min(1000, x)), y: Math.max(0, Math.min(750, y)), rot: Math.max(-35, Math.min(35, rot)) }); }
    out.pages[id] = { fills, strokes: strokes.slice(-LIMITS.strokes), stickers: stickers.slice(-LIMITS.stickers) };
  }
  return out;
}

// ----- story part
export function validValue(puzzle, regionId, v) {
  if (puzzle.kind === 'match' || puzzle.kind === 'recede' || puzzle.kind === 'shade') {
    return Array.isArray(v) && v.length === 5 && v.every((n) => Number.isInteger(n) && n >= 0 && n <= 8) && v.reduce((a, b) => a + b, 0) >= 1 && v.reduce((a, b) => a + b, 0) <= 8 && ['V', 'O', 'L', 'C', 'K'].every((p, i) => v[i] === 0 || puzzle.pots.includes(p));
  }
  return typeof v === 'string' && puzzle.palette.includes(v);
}
export const regionIds = (p) => (p.layers ? p.layers : p.objects ? p.objects.flatMap((o) => ['top', 'left', 'right'].map((f) => `${o.id}.${f}`)) : p.regions.map((r) => r.id));
function values(puzzle, raw) { const out = {}; if (raw && typeof raw === 'object') for (const id of regionIds(puzzle)) if (id in raw && !(puzzle.given && id in puzzle.given) && validValue(puzzle, id, raw[id])) out[id] = raw[id]; return out; }
const CHOICES = { spill: ['helped', 'left', 'mended'], gold: ['banner', 'cover', 'mended'], smudge: ['mended', 'left'] };
const UNDO_KINDS = ['paint', 'drop', 'wipe', 'pick', 'lift'];
export const fresh = () => ({ v: VERSION, chapter: 1, at: { scene: 'title', chapter: 1, puzzle: null }, done: [], works: {}, progress: null, delivered: [], choices: { spill: null, gold: null, smudge: null }, seen: { facts: {}, rituals: {}, events: {} }, settings: { voice: true, sound: true, ambient: true }, story: false, free: sanitizeFree(null) });

export function sanitizeStory(raw) {
  const s = fresh(); if (!raw || typeof raw !== 'object') return s;
  const ch = Number.isInteger(raw.chapter) ? raw.chapter : 1; s.chapter = Math.max(1, Math.min(7, ch));
  s.done = list(raw.done, (x) => byId.has(x)); // a number or anything else becomes []
  s.delivered = Array.isArray(raw.delivered) ? [...new Set(raw.delivered.filter((n) => Number.isInteger(n) && n >= 1 && n <= 6))] : [];
  if (raw.works && typeof raw.works === 'object') for (const id of s.done) { const p = byId.get(id); const v = values(p, raw.works[id]); if (Object.keys(v).length) s.works[id] = v; }
  for (const id of s.done) if (!s.works[id]) s.done = s.done.filter((x) => x !== id); // a finished puzzle with no usable work is not finished
  const at = raw.at && typeof raw.at === 'object' ? raw.at : {};
  s.at = { scene: ['title', 'prologue', 'card', 'ritual', 'desk', 'tilebox', 'choice', 'gift', 'rest', 'book', 'epilogue'].includes(at.scene) ? at.scene : 'title', chapter: Number.isInteger(at.chapter) ? Math.max(1, Math.min(7, at.chapter)) : s.chapter, puzzle: byId.has(at.puzzle) ? at.puzzle : null };
  const pr = raw.progress && typeof raw.progress === 'object' ? raw.progress : null;
  if (pr && byId.has(pr.puzzle) && !s.done.includes(pr.puzzle)) { const p = byId.get(pr.puzzle);
    const shells = Array.isArray(pr.shells) ? pr.shells.slice(0, 3).map((r) => (validValue({ kind: 'match', pots: ['V', 'O', 'L', 'C', 'K'] }, '', r) ? r : null)) : [];
    const undo = Array.isArray(pr.undo) ? pr.undo.filter((u) => u && UNDO_KINDS.includes(u.t)).slice(-60) : [];
    s.progress = { puzzle: p.id, state: values(p, pr.state), shells: [0, 1, 2].map((i) => shells[i] ?? null), undo };
  }
  const c = raw.choices && typeof raw.choices === 'object' ? raw.choices : {}; for (const [k, ok] of Object.entries(CHOICES)) s.choices[k] = ok.includes(c[k]) ? c[k] : null;
  const seen = raw.seen && typeof raw.seen === 'object' ? raw.seen : {}; for (const g of ['facts', 'rituals', 'events']) if (seen[g] && typeof seen[g] === 'object') for (const [k, v] of Object.entries(seen[g])) if (/^[a-z0-9.]{1,24}$/.test(k) && v) s.seen[g][k] = 1;
  const st = raw.settings && typeof raw.settings === 'object' ? raw.settings : {}; for (const k of ['voice', 'sound', 'ambient']) s.settings[k] = st[k] !== false;
  s.story = s.done.length > 0 || s.delivered.length > 0 || s.progress !== null || s.chapter > 1 || s.at.scene !== 'title';
  s.free = sanitizeFree(raw.free);
  return s;
}

// ----- the one door. text is localStorage.getItem(KEY) (or null). Returns { save, backup } where backup is a string to keep under BACKUP_KEY if none exists yet.
export function readSave(text) {
  if (text === null || text === undefined || text === '') return { save: fresh(), backup: null, how: 'new' };
  let raw; try { raw = JSON.parse(text); } catch { return { save: fresh(), backup: String(text).slice(0, 200000), how: 'unreadable' }; }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { save: fresh(), backup: String(text).slice(0, 200000), how: 'not an object' };
  if (raw.v === undefined || raw.v === 1) { // the colouring game as it shipped: { pageId, pages, done, dotted, dots, book }
    const s = fresh(); s.free = sanitizeFree(raw); return { save: s, backup: String(text).slice(0, 200000), how: 'migrated from colouring' };
  }
  if (raw.v === VERSION) return { save: sanitizeStory(raw), backup: null, how: 'v2' };
  return { save: fresh(), backup: String(text).slice(0, 200000), how: `unknown version ${raw.v}` }; // 0, 3, 99, "x": play fresh, keep the old text
}
export const writeText = (save) => JSON.stringify({ ...save, story: undefined, v: VERSION });
// Storage can throw (private mode, quota, blocked): wrap every getItem/setItem/removeItem in try/catch and keep the live state in memory.

// ----- cases
if (process.argv[1].endsWith('save.mjs')) {
  const show = (name, text) => { const r = readSave(text); const s = r.save; console.log(`${name.padEnd(34)} -> ${r.how}; chapter ${s.chapter}, done ${JSON.stringify(s.done)}, progress ${s.progress ? s.progress.puzzle : null}, story ${s.story}, free page ${s.free.pageId}, backup ${r.backup ? 'kept' : 'none'}`); return r; };
  show('nothing saved', null);
  show('gate: truncated {"v":99,"x":[1,', '{"v":99,"x":[1,');
  show('gate: v2 with chapter zz, done 7', '{"v":2,"chapter":"zz","done":7,"progress":null}');
  show('valid but from the future', '{"v":99,"chapter":5,"done":["p01"]}');
  const old = { pageId: 'palace', pages: { palace: { fills: { sky: 'sky', door: 'rose', wall: 'hearts', bad: 'nope', x: 'sunset' }, strokes: [{ paint: 'rainbow', size: 'm', pts: [1, 2, 3, 4] }, { paint: 'zzz', size: 'm', pts: [1, 2] }], stickers: [{ kind: 'crown', x: 10, y: 20, rot: 3 }, { kind: 'dragon', x: 1, y: 1, rot: 0 }] } }, done: ['castle', 'palace', 'nope'], dotted: ['castle'], dots: true, book: 'kingdom' };
  const r = show('old colouring save', JSON.stringify(old));
  console.log('   old fills kept:', JSON.stringify(r.save.free.pages.palace.fills), 'strokes', r.save.free.pages.palace.strokes.length, 'stickers', r.save.free.pages.palace.stickers.length, 'done', JSON.stringify(r.save.free.done));
  const mid = { v: 2, chapter: 1, at: { scene: 'desk', chapter: 1, puzzle: 'p03' }, done: ['p01', 'p02'], works: { p01: { red: [1, 0, 0, 0, 0], gold: [0, 1, 0, 0, 0], blue: [0, 0, 1, 0, 0], bogus: [9] }, p02: { sky: [0, 0, 1, 2, 0], sun: [1, 1, 0, 0, 0], hill: [0, 1, 1, 0, 0] } }, progress: { puzzle: 'p03', state: { sky: [1, 0, 0, 3, 0], face: [1, 1, 1, 0, 0], wool: 'oops' }, shells: [[1, 1, 0, 0, 0], null, [2, 0, 0, 0, 0]], undo: [{ t: 'paint' }, { t: 'zap' }] }, choices: { spill: 'left', gold: 'nope' }, seen: { rituals: { lapis: 1 } } };
  const m = show('mid-puzzle save (round trip)', JSON.stringify(mid)); console.log('   progress state:', JSON.stringify(m.save.progress.state), 'shells', JSON.stringify(m.save.progress.shells), 'undo', m.save.progress.undo.length, 'choices', JSON.stringify(m.save.choices));
  const again = readSave(writeText(m.save)).save; console.log('   writes and reads back equal:', JSON.stringify({ ...again, story: 0 }) === JSON.stringify({ ...m.save, story: 0 }));
}
