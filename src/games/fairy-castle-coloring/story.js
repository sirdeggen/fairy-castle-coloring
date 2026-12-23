// The story as data and a small state machine (no DOM): six chapters, what happens in each and in which order,
// where Continue goes, and what Next does on every screen.
import { PUZZLE_BY_ID } from './puzzles.js';
import { LINES } from './lines.js';

export const CHAPTERS = [
  { n: 1, person: 'hugh', puzzles: ['p01', 'p02', 'p03'], steps: [['ritual', 'lapis'], ['puzzle', 'p01'], ['puzzle', 'p02'], ['puzzle', 'p03']], intro: ['c1.intro1', 'c1.intro2', 'c1.intro3'], pre: [] },
  { n: 2, person: 'bella', puzzles: ['p04', 'p05', 'p06'], steps: [['ritual', 'soot'], ['puzzle', 'p04'], ['puzzle', 'p05'], ['choice', 'spill'], ['puzzle', 'p06']], intro: ['c2.intro1', 'c2.intro2'] },
  { n: 3, person: 'daddy', puzzles: ['p07', 'p08', 'p09'], steps: [['ritual', 'malachite'], ['ritual', 'gold'], ['puzzle', 'p07'], ['puzzle', 'p08'], ['puzzle', 'p09'], ['choice', 'gold']], intro: ['c3.intro1', 'c3.intro2', 'c3.herald', 'c3.herald2'] },
  { n: 4, person: 'mia', puzzles: ['p10', 'p11', 'p12'], steps: [['puzzle', 'p10'], ['puzzle', 'p11'], ['puzzle', 'p12']], intro: ['c4.intro1', 'c4.intro2', 'c4.rose'] },
  { n: 5, person: 'olivia', puzzles: ['p13', 'p14', 'p15'], steps: [['tilebox', 'tiles'], ['puzzle', 'p13'], ['puzzle', 'p14'], ['puzzle', 'p15'], ['choice', 'smudge']], intro: ['c5.intro1', 'c5.intro2'] },
  { n: 6, person: 'luke', puzzles: ['p16', 'p17', 'p18'], steps: [['puzzle', 'p16'], ['puzzle', 'p17'], ['puzzle', 'p18']], intro: ['c6.intro1', 'c6.intro2', 'c6.rule', 'c6.four'] },
];
export const chapterOf = (n) => CHAPTERS[Math.max(1, Math.min(6, n)) - 1];
/** All steps of a chapter in order, ending with the gift. */
export const stepsOf = (n) => [...chapterOf(n).steps, ['gift', String(n)]];

// what the chapter's new pigment rituals teach: the pot ids that appear on the shelf from then on
export const POTS_BY_CHAPTER = { 1: ['V', 'O', 'L', 'C'], 2: ['V', 'O', 'L', 'C', 'K'], 3: ['V', 'O', 'L', 'C', 'K', 'M', 'G'] };

export function stepDone(save, [kind, id]) {
  switch (kind) {
    case 'ritual': case 'tilebox': return !!save.seen.rituals[id];
    case 'puzzle': return save.done.includes(id);
    case 'choice': return save.choices[id] !== null && save.choices[id] !== undefined;
    case 'gift': return save.delivered.includes(+id);
    default: return true;
  }
}
/** The first step of the chapter that is not finished, or null when the page has been given. */
export function nextStep(save, n) { return stepsOf(n).find((s) => !stepDone(save, s)) || null; }
/** Has she begun this chapter's work (any puzzle or choice or gift done)? Then Continue skips the chapter card. */
export const chapterStarted = (save, n) => stepsOf(n).some((s) => s[0] !== 'ritual' && stepDone(save, s)) || (save.progress && chapterOf(n).puzzles.includes(save.progress.puzzle));

/** The scene Continue opens. Returns { scene, chapter, puzzle? }. */
export function resumePoint(save) {
  const at = save.at || {}; const n = Math.max(1, Math.min(6, at.chapter || save.chapter || 1));
  if (save.progress) return { scene: 'desk', chapter: chapterIndexOf(save.progress.puzzle), puzzle: save.progress.puzzle };
  if (at.scene === 'epilogue') return { scene: 'epilogue', chapter: 7 };
  if (at.scene === 'prologue' || (!save.done.length && !save.delivered.length && at.scene === 'title')) return { scene: 'prologue', chapter: 1 };
  if (at.scene === 'card' && !chapterStarted(save, n)) return { scene: 'card', chapter: n };
  const step = nextStep(save, n);
  if (!step) return { scene: 'rest', chapter: n };
  return sceneForStep(step, n);
}
export function chapterIndexOf(puzzleId) { return PUZZLE_BY_ID[puzzleId]?.ch || 1; }
export function sceneForStep([kind, id], n) {
  if (kind === 'puzzle') return { scene: 'desk', chapter: n, puzzle: id };
  if (kind === 'ritual') return { scene: 'ritual', chapter: n, ritual: id };
  if (kind === 'tilebox') return { scene: 'tilebox', chapter: n };
  if (kind === 'choice') return { scene: 'choice', chapter: n, choice: id };
  return { scene: 'gift', chapter: n };
}
/** Where Next goes after a settled puzzle (or any finished step) in chapter n. */
export function advance(save, n) {
  const step = nextStep(save, n);
  return step ? sceneForStep(step, n) : { scene: 'rest', chapter: n };
}
/** After the resting scene: the next chapter's card, or the epilogue after chapter 6. */
export const afterRest = (n) => (n >= 6 ? { scene: 'epilogue', chapter: 7 } : { scene: 'card', chapter: n + 1 });

/** The words under Continue: the puzzle she was on, or the chapter she is in. */
export function resumeLabel(save, plain = false) {
  const r = resumePoint(save); const ch = r.chapter;
  const name = r.puzzle ? PUZZLE_BY_ID[r.puzzle]?.title : ch === 7 ? LINES['t.ep'].text : r.scene === 'prologue' ? 'The story begins' : LINES[`t.c${ch}`]?.text || '';
  return plain ? (ch >= 1 && ch <= 6 ? `Chapter ${ch}: ${name}` : name) : name;
}
/** Chapters she has entered, for the Book and the resting scenes. */
export const pageGiven = (save, n) => save.delivered.includes(n);
export const bookWordsLines = (n) => ({ for: LINES[`bk.for.${chapterOf(n).person}`].text, place: LINES[`bk.c${n}`].text });

/** The quiet helper wiggles softly after 25 s without a touch, then at most once a minute. lastWig starts at minus infinity, so the first wiggle never waits for the page to be a minute old. */
export const wiggleDue = (now, idleAt, lastWig, solved = false) => !solved && now - idleAt > 25000 && now - lastWig > 60000;
