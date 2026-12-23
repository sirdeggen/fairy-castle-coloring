import test from 'node:test';
import assert from 'node:assert/strict';
import { CHAPTERS, stepsOf, nextStep, resumePoint, advance, afterRest, resumeLabel, stepDone, chapterStarted, wiggleDue } from '../src/games/fairy-castle-coloring/story.js';
import { fresh, readSave, writeText } from '../src/games/fairy-castle-coloring/save.js';
import { PUZZLES } from '../src/games/fairy-castle-coloring/puzzles.js';
import { LINES } from '../src/games/fairy-castle-coloring/lines.js';

test('six chapters of three puzzles, a different person each, a gift at the end', () => {
  assert.equal(CHAPTERS.length, 6);
  assert.equal(new Set(CHAPTERS.map((c) => c.person)).size, 6);
  for (const c of CHAPTERS) {
    assert.equal(c.puzzles.length, 3); assert.deepEqual(c.puzzles.map((id) => PUZZLES.find((p) => p.id === id).ch), [c.n, c.n, c.n]);
    assert.deepEqual(stepsOf(c.n).at(-1), ['gift', String(c.n)]);
    for (const l of c.intro) assert.ok(LINES[l], l);
  }
});
test('the three choices come at the right places', () => {
  const at = (n, kind, id) => stepsOf(n).findIndex(([k, i]) => k === kind && i === id);
  assert.ok(at(2, 'choice', 'spill') > at(2, 'puzzle', 'p05') && at(2, 'choice', 'spill') < at(2, 'puzzle', 'p06'), 'spill sits between p05 and p06');
  assert.ok(at(3, 'choice', 'gold') > at(3, 'puzzle', 'p09') && at(3, 'choice', 'gold') < at(3, 'gift', '3'));
  assert.ok(at(5, 'choice', 'smudge') > at(5, 'puzzle', 'p15') && at(5, 'choice', 'smudge') < at(5, 'gift', '5'));
});
test('Next alone leads from a fresh save to the epilogue, and nothing starts by itself', () => {
  const save = fresh(); let scene = { scene: 'prologue', chapter: 1 }; const seen = []; let guard = 0;
  while (scene.scene !== 'epilogue' && guard++ < 200) {
    seen.push(scene.scene);
    if (scene.scene === 'prologue') scene = { scene: 'card', chapter: 1 };
    else if (scene.scene === 'card') scene = advance(save, scene.chapter);
    else if (scene.scene === 'ritual') { save.seen.rituals[scene.ritual] = 1; scene = advance(save, scene.chapter); }
    else if (scene.scene === 'tilebox') { save.seen.rituals.tiles = 1; scene = advance(save, scene.chapter); }
    else if (scene.scene === 'desk') { save.done.push(scene.puzzle); scene = advance(save, scene.chapter); }
    else if (scene.scene === 'choice') { save.choices[scene.choice] = 'left'; scene = advance(save, scene.chapter); }
    else if (scene.scene === 'gift') { save.delivered.push(scene.chapter); scene = advance(save, scene.chapter); }
    else if (scene.scene === 'rest') scene = afterRest(scene.chapter);
  }
  assert.equal(scene.scene, 'epilogue'); assert.equal(save.done.length, 18); assert.deepEqual(save.delivered, [1, 2, 3, 4, 5, 6]);
  assert.equal(seen.filter((s) => s === 'card').length, 6); assert.equal(seen.filter((s) => s === 'rest').length, 6);
});
test('Continue goes where she was, and a reload mid-puzzle goes to that puzzle', () => {
  const s = fresh(); s.story = true; s.at = { scene: 'prologue', chapter: 1, puzzle: null }; assert.equal(resumePoint(s).scene, 'prologue');
  s.at = { scene: 'card', chapter: 2, puzzle: null }; s.done = ['p01', 'p02', 'p03']; s.delivered = [1]; assert.equal(resumePoint(s).scene, 'card');
  s.progress = { puzzle: 'p04', state: {}, shells: [null, null, null], undo: [] }; const r = resumePoint(s); assert.deepEqual([r.scene, r.puzzle, r.chapter], ['desk', 'p04', 2]);
  assert.equal(resumeLabel(s), 'Rain on the Beds'); assert.match(resumeLabel(s, true), /^Chapter 2: /);
  s.progress = null; s.at = { scene: 'desk', chapter: 2, puzzle: 'p04' }; assert.equal(resumePoint(s).scene, 'ritual', 'the soot ritual is next');
});
test('a saved story survives a write and a read', () => {
  const s = fresh(); s.story = true; s.done = ['p01']; s.works.p01 = { red: [1, 0, 0, 0, 0], gold: [0, 1, 0, 0, 0], blue: [0, 0, 1, 0, 0] }; s.delivered = [];
  const back = readSave(writeText(s)).save; assert.deepEqual(back.done, ['p01']); assert.ok(stepDone(back, ['puzzle', 'p01'])); assert.ok(chapterStarted(back, 1));
});

test('a retry in progress on a finished puzzle resumes on that desk, and leaving it by Next clears it', () => {
  const s = fresh(); s.story = true; s.done = ['p01', 'p02']; s.works.p01 = { red: [1, 0, 0, 0, 0], gold: [0, 1, 0, 0, 0], blue: [0, 0, 1, 0, 0] };
  s.progress = { puzzle: 'p02', state: {}, shells: [null, null, null], undo: [], brush: null };
  assert.equal(resumePoint(s).scene, 'desk'); assert.equal(resumePoint(s).puzzle, 'p02');
  s.progress = null; s.seen.rituals.lapis = 1; assert.equal(resumePoint(s).puzzle, 'p03');
});

test('the first idle wiggle comes 25 s after the last touch, even in the first minute of a session', () => {
  assert.equal(wiggleDue(20000, 0, -Infinity), false); assert.equal(wiggleDue(26000, 0, -Infinity), true);
  assert.equal(wiggleDue(26000, 0, 0), false, 'the old start value of 0 made the first wiggle wait for 60 s of page time');
  assert.equal(wiggleDue(80000, 30000, 26000), false); assert.equal(wiggleDue(90000, 30000, 26000), true); assert.equal(wiggleDue(90000, 30000, 26000, true), false);
});
