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
  ctx.fx(7);
  const sunC = ctx.portrait ? [130, 396, 52] : [250, 416, 60]; const vis = sunC[2] - 4; // only the part of the sun above the hills glints
  box.insertAdjacentHTML('beforeend', `<svg class="sunglint" style="left:${sunC[0] - sunC[2]}px;top:${sunC[1] - sunC[2]}px;width:${sunC[2] * 2}px;height:${vis}px" viewBox="0 0 ${sunC[2] * 2} ${vis}" aria-hidden="true"><clipPath id="sg"><circle cx="${sunC[2]}" cy="${sunC[2]}" r="${sunC[2] - 2}"/></clipPath><g clip-path="url(#sg)"><rect class="glint" x="-120" y="-10" width="90" height="${sunC[2] * 2 + 20}" fill="url(#g-glint)" transform="skewX(-18)"/></g></svg>`);
  ctx.chrome({ home: true, sound: true, voice: true, grownups: true });
  if (save.delivered.length) { // the Book can be visited from the title once there is a page in it
    const snd = box.querySelector('[data-test=sound]'); const x = parseFloat(snd.style.left) - 80;
    box.insertAdjacentHTML('beforeend', sealHtml({ icon: 'book', word: 'Book', test: 'book' }).replace('style="', `style="left:${x}px;top:12px;`));
    ctx.press('book', () => ctx.go('book', { from: 'title' }));
  }
  ctx.press('begin', () => ctx.beginStory());
  ctx.press('continue', () => ctx.continueStory());
  ctx.press('new-game', () => ctx.go('confirm'));
  ctx.press('free-play', () => ctx.go('free'));
  ctx.press('grownups', () => ctx.go('grownups'));
  return { destroy() {}, state: () => ({}), next: () => { const e = box.querySelector('[data-test=continue]') || box.querySelector('[data-test=begin]'); const r = e.getBoundingClientRect(); return { do: 'tap', from: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, why: 'begin or continue' }; } };
}
