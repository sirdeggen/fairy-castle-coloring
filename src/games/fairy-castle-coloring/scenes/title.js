// The title: Castle Larkspur at dawn, the name lettered on a gold banner, Begin or Continue.
import { figure, gilda, pip } from '../art/figures.js';
import { bannerHtml } from '../art/banner.js';
import { sealHtml, plaqueHtml } from '../art/ui.js';
import { LINES } from '../lines.js';
import { PUZZLE_BY_ID } from '../puzzles.js';
import { resumeLabel } from '../story.js';

export function show(ctx) {
  const { box, save } = ctx;
  ctx.backdrop('title');
  const has = save.story;
  const s = save.settings;
  box.innerHTML = [
    `<div class="tl-audrey">${figure('audrey', 'gaze', { prop: 'brush' })}</div>`,
    `<div class="tl-pip">${pip('idle')}</div>`,
    `<div class="tl-banner">${bannerHtml(LINES['t.title1'].text, LINES['t.title2'].text)}</div>`,
    `<div class="tl-gilda">${gilda('idle')}</div>`,
    `<div class="tl-plaques">${has
      ? plaqueHtml({ word: 'New game', test: 'new-game', icon: 'again' }) + plaqueHtml({ word: 'Continue', test: 'continue', icon: 'next', primary: true, cls: 'wide', caption: resumeLabel(save), label: `Continue, ${resumeLabel(save, true)}` }) + plaqueHtml({ word: 'Free play', test: 'free-play', icon: 'brush' })
      : plaqueHtml({ word: 'Begin', test: 'begin', icon: 'next', primary: true }) + plaqueHtml({ word: 'Free play', test: 'free-play', icon: 'brush' })}</div>`,
  ].join('');
  ctx.chrome({ home: true, sound: true, voice: true, grownups: true });
  ctx.press('begin', () => ctx.beginStory());
  ctx.press('continue', () => ctx.continueStory());
  ctx.press('new-game', () => ctx.go('confirm'));
  ctx.press('free-play', () => ctx.go('free'));
  ctx.press('grownups', () => ctx.go('grownups'));
  return { destroy() {}, state: () => ({}), next: () => { const e = box.querySelector('[data-test=continue]') || box.querySelector('[data-test=begin]'); const r = e.getBoundingClientRect(); return { do: 'tap', from: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, why: 'begin or continue' }; } };
}
