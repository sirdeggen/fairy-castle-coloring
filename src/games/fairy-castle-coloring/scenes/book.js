// The Book of Larkspur Hill: every page she has delivered, exactly as she made it. Visiting is free; nothing here starts anything.
import { pageHtml, coverHtml, colophonHtml, PERSON_NAME } from '../bookpage.js';
import { chapterOf, CHAPTERS } from '../story.js';
import { LINES } from '../lines.js';
import { sealHtml } from '../art/ui.js';
import { speak } from './stage.js';
import { scrollHtml } from '../deskui.js';

export function show(ctx, { from = 'title', chapter = 1, page = null, back = null } = {}) {
  const { box, save, portrait } = ctx; const W = ctx.BW, H = ctx.BH; ctx.backdrop('room1');
  const pages = ['cover', ...[1, 2, 3, 4, 5, 6].filter((n) => save.delivered.includes(n)), ...(save.seen.events.gave ? ['colophon'] : [])];
  let at = Math.max(0, pages.indexOf(page === 'colophon' ? 'colophon' : page === 'cover' ? 'cover' : (typeof chapter === 'number' && from === 'rest' ? chapter : 'cover')));
  const ph = portrait ? 0.66 * H : 0.7 * H; const pw = ph * 0.75; const py = 0.135 * H; // below the row of seals
  const html = (k) => (k === 'cover' ? coverHtml(save) : k === 'colophon' ? colophonHtml() : pageHtml(save, k));
  const leftX = portrait ? (W - pw) / 2 : W / 2 - pw - 6; const rightX = portrait ? (W - pw) / 2 : W / 2 + 6;
  box.innerHTML = `<div class="bookwrap"><div class="bk left" style="left:${leftX}px;top:${py}px;width:${pw}px;height:${ph}px"><div class="bpscale" style="transform:scale(${pw / 600})"></div></div><div class="bk right" style="left:${rightX}px;top:${py}px;width:${pw}px;height:${ph}px"><div class="bpscale" style="transform:scale(${pw / 600})"></div></div></div>`
    + `<div class="tabs" data-test="tabs"></div>` + scrollHtml({ rect: Object.assign([portrait ? 60 : 150, 0, portrait ? 648 : 724, 76], { bottom: portrait ? H * 0.18 + 8 : 101 }) }).replace('class="scroll"', 'class="scroll bookscroll"');
  ctx.chrome({ home: true, sound: true, voice: true, at: 'desk' });
  const add = (icon, word, test, x, y) => box.insertAdjacentHTML('beforeend', sealHtml({ icon, word, test, size: test === 'prev' || test === 'nextpage' ? 72 : 64, w: test === 'prev' || test === 'nextpage' ? 84 : 76 }).replace('style="', `style="left:${x}px;top:${y}px;`));
  add('back', 'Back', 'prev', portrait ? 22 : 18, H * 0.4); add('next', 'Next page', 'nextpage', W - (portrait ? 106 : 102), H * 0.4); add('brush', 'Free play', 'free', W - 24 - 76 - 160, 12); add('close', 'Close', 'close', W - 24 - 76, 12);
  const wraps = [...box.querySelectorAll('.bk .bpscale')]; const tabs = box.querySelector('.tabs'); box.insertAdjacentHTML('beforeend', '<div class="ledge" aria-hidden="true"></div>'); const ledge = box.querySelector('.ledge'); box.insertBefore(ledge, tabs); const bookEl = box.querySelector('.bookwrap'); let mendSeals = [];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function spread() { // landscape: left page and right page; the cover stands alone on the right
    if (portrait) return [null, at]; if (at === 0) return [null, 0]; const l = at % 2 === 1 ? at : at - 1; return [l, l + 1 < pages.length ? l + 1 : null];
  }
  function draw() {
    const [l, r] = spread(); wraps[0].innerHTML = l !== null ? html(pages[l]) : ''; wraps[1].innerHTML = r !== null ? html(pages[r]) : '';
    box.querySelector('.bk.right').style.left = `${!portrait && l === null ? (W - pw) / 2 : rightX}px`; // the closed cover stands alone in the middle of the room
    box.querySelector('.bk.left').style.display = l === null ? 'none' : ''; box.querySelector('.bk.right').style.display = r === null ? 'none' : '';
    tabs.innerHTML = pages.map((k, i) => `<button class="pagetab ${(l === i || r === i || (portrait && at === i)) ? 'on' : ''}" data-i="${i}" data-test="tab:${i}" aria-label="${k === 'cover' ? 'Cover' : k === 'colophon' ? 'The last page' : 'Page for ' + PERSON_NAME[chapterOf(k).person]}"><span>${k === 'cover' ? '<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><rect x="3" y="2" width="18" height="20" rx="2" fill="#1F3FA8" stroke="#2B1D14" stroke-width="1.8"/><path d="M12 6L15 12L12 18L9 12Z" fill="#F8D870" stroke="#2B1D14" stroke-width="1.2"/></svg>' : k === 'colophon' ? '*' : PERSON_NAME[chapterOf(k).person][0]}</span></button>`).join('');
    const tw = pages.length * 68; tabs.style.cssText = `left:${(W - tw) / 2}px;top:${portrait ? H * 0.82 : H * 0.88}px;width:${tw}px`; ledge.style.cssText = `left:${(W - tw) / 2 - 22}px;top:${(portrait ? H * 0.82 : H * 0.88) - 12}px;width:${tw + 44}px;height:92px`;
    tabs.querySelectorAll('.pagetab').forEach((b) => ctx.press(`tab:${b.dataset.i}`, () => go(+b.dataset.i)));
    box.querySelector('[data-test=prev]').style.visibility = at > 0 ? '' : 'hidden'; box.querySelector('[data-test=nextpage]').style.visibility = at < pages.length - 1 ? '' : 'hidden';
    mendSeals.forEach((e) => e.remove()); mendSeals = []; const shown = [l, r].filter((v) => v !== null).map((i) => pages[i]);
    const seals = [];
    if (shown.includes(2) && save.choices.spill === 'left') seals.push(['heart', 'Thank Pip', 'mend:spill']);
    if (shown.includes(3) && save.choices.gold === 'cover' && save.delivered.includes(5)) seals.push(['gift', 'Gild the banner', 'mend:gold']);
    if (shown.includes(5) && save.choices.smudge === 'left') seals.push(['brush', 'Mend the smudge', 'mend:smudge']);
    for (const [,, test] of seals) if (!offered.has(test)) { offered.add(test); stop(); stop = speak(ctx, [test === 'mend:spill' ? 'c2.offer' : test === 'mend:gold' ? 'c3.mend' : 'c5.offer']); break; } // each mend is offered once, in words, the first time its seal shows
    seals.forEach(([icon, word, test], i) => { box.insertAdjacentHTML('beforeend', sealHtml({ icon, word, test, w: 112 }).replace('style="', `style="left:${W - 24 - 112 - i * 120}px;top:${H * (portrait ? 0.56 : 0.7)}px;`)); const el = box.querySelector(`[data-test="${test}"]`); mendSeals.push(el); ctx.press(test, () => mend(test)); });
    box.querySelectorAll('.bpage').forEach((pg) => { pg.addEventListener('pointerdown', () => { const n = +pg.dataset.page; if (n >= 1 && n <= 6) { stop(); stop = speak(ctx, [`c${n}.${chapterOf(n).person}`]); } }); });
  }
  function mend(test) {
    ctx.score.event('gold'); stop();
    if (test === 'mend:spill') { save.choices.spill = 'mended'; stop = speak(ctx, ['c2.thanks']); } else if (test === 'mend:gold') { save.choices.gold = 'mended'; stop = speak(ctx, ['c3.mended']); } else { save.choices.smudge = 'mended'; stop = speak(ctx, ['c5.mended']); }
    ctx.flush(); draw();
  }
  function go(i) { if (i < 0 || i >= pages.length || i === at) return; const dir = i > at ? -1 : 1; at = i; ctx.score.event('page'); if (reduce) { draw(); return; } bookEl.animate([{ transform: 'perspective(1600px) rotateY(0deg)' }, { transform: `perspective(1600px) rotateY(${dir * 70}deg)`, opacity: 0.4 }], { duration: 300, easing: 'ease-in' }).onfinish = () => { draw(); bookEl.animate([{ transform: `perspective(1600px) rotateY(${-dir * 70}deg)`, opacity: 0.4 }, { transform: 'perspective(1600px) rotateY(0deg)', opacity: 1 }], { duration: 400, easing: 'ease-out' }); }; }
  let stop = () => {}; const offered = new Set(); draw();
  const step = portrait ? 1 : 2; ctx.press('prev', () => go(Math.max(0, portrait ? at - 1 : (at <= 1 ? 0 : at % 2 === 1 ? at - 2 : at - 1))), { repeat: true }); ctx.press('nextpage', () => go(Math.min(pages.length - 1, portrait ? at + 1 : (at === 0 ? 1 : at % 2 === 1 ? at + 2 : at + 1))), { repeat: true }); void step;
  ctx.press('free', () => ctx.go('free', { back: { scene: 'book', from, chapter } })); ctx.press('close', () => leave());
  function leave() { if (from === 'desk') ctx.go('desk', { puzzle: save.at.puzzle || save.progress?.puzzle || 'p01' }); else if (from === 'rest') ctx.go('rest', { chapter }); else if (from === 'epilogue') ctx.go('epilogue', { given: !!save.seen.events.gave }); else if (from === 'free') ctx.go('free', back || {}); else ctx.go('title'); }
  return { destroy: () => stop(), state: () => ({ pages: pages.length, at }), next: () => null };
}
