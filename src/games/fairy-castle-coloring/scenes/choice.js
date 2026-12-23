// The three choices: real, safe, and mendable later in the Book (DESIGN.md section 2.5).
import { chapterOf, advance } from '../story.js';
import { placed, footer, speak, swap } from './stage.js';
import { plaqueHtml, sealHtml } from '../art/ui.js';
import { potSvg } from '../deskui.js';
import { INK } from '../art/svg.js';

const CFG = {
  spill: { q: ['c2.q'], a: ['Help Pip', 'again', 'helped', ['c2.help']], b: ['Paint on', 'brush', 'left', ['c2.left']], pose: 'sorry' },
  gold: { q: ['c3.q0', 'c3.q'], a: ['Gild the banner', 'banner', 'banner', ['c3.gave']], b: ['Gild the cover', 'tome', 'cover', ['c3.kept']] },
  smudge: { q: ['c5.q'], a: ['Mend it', 'brush', 'mended', ['c5.mended']], b: ['Leave it', 'hand', 'left', ['c5.left']] },
};
/** A small wooden trestle table for the thing the choice is about: top, apron, legs, a gold line. */
const tableHtml = (x, y, w, h) => `<svg class="demotable" style="position:absolute;left:${x}px;top:${y}px" width="${w}" height="${h}" viewBox="0 0 320 ${h}" aria-hidden="true"><ellipse cx="160" cy="${h - 2}" rx="150" ry="6" fill="#000" opacity=".28"/><path d="M34 22H62V${h - 6}H34ZM258 22H286V${h - 6}H258Z" fill="#6B4426" stroke="${INK}" stroke-width="3"/><path d="M40 22V${h - 6}M264 22V${h - 6}" stroke="#A8723E" stroke-width="3"/><rect x="14" y="14" width="292" height="14" rx="3" fill="#7A4E2B" stroke="${INK}" stroke-width="3"/><rect x="0" y="0" width="320" height="18" rx="5" fill="#C48A52" stroke="${INK}" stroke-width="3.4"/><path d="M10 6H310" stroke="#F0C98C" stroke-width="2.4" opacity=".7"/><path d="M22 12H300" stroke="url(#t-gold)" stroke-width="2"/><path d="M60 3q30 4 60 0M170 4q40 -3 80 1" stroke="#8B5E34" stroke-width="1.4" fill="none" opacity=".7"/></svg>`;
/** The two things the gold could go on, drawn small on the table: the banner on a stand, and the book's lapis cover. cx is the centre, y the table top. */
const bannerMini = (cx, y) => `<svg class="demoitem" style="position:absolute;left:${cx - 52}px;top:${y - 116}px" width="104" height="120" viewBox="0 0 104 120" aria-hidden="true"><path d="M52 8V114M30 114H74" stroke="${INK}" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M52 8V114M30 114H74" stroke="#A8723E" stroke-width="4.5" stroke-linecap="round" fill="none"/><rect x="6" y="10" width="92" height="9" rx="4" fill="url(#t-gold)" stroke="${INK}" stroke-width="2.6"/><path d="M12 19H92V84L52 98L12 84Z" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M12 19H37V90L12 84ZM67 19H92V84L67 90Z" fill="#D9381E"/><path d="M37 19H67V94L52 98L37 94Z" fill="#E3AC1E"/><path d="M12 19H92V84L52 98L12 84Z" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M37 19V94M67 19V94" stroke="${INK}" stroke-width="2"/></svg>`;
const coverMini = (cx, y) => `<svg class="demoitem" style="position:absolute;left:${cx - 56}px;top:${y - 124}px" width="112" height="128" viewBox="0 0 112 128" aria-hidden="true"><path d="M8 122L104 122L100 114H12Z" fill="#fff" opacity=".7"/><rect x="10" y="10" width="92" height="108" rx="6" fill="#1D3A8C" stroke="${INK}" stroke-width="3.4"/><rect x="18" y="18" width="76" height="92" rx="3" fill="none" stroke="url(#t-gold)" stroke-width="3"/><path d="M10 10H34L10 34ZM102 10H78L102 34ZM10 118H34L10 94ZM102 118H78L102 94Z" fill="url(#t-gold)" stroke="${INK}" stroke-width="2"/><circle cx="56" cy="64" r="20" fill="none" stroke="url(#t-gold)" stroke-width="4"/><path d="M56 48V80M44 58H68" stroke="url(#t-gold)" stroke-width="4"/><rect x="96" y="54" width="12" height="20" rx="3" fill="url(#t-gold)" stroke="${INK}" stroke-width="2.4"/></svg>`;
export function show(ctx, { choice = 'spill', chapter = 2 } = {}) {
  const cfg = CFG[choice] || CFG.spill; const n = choice === 'spill' ? 2 : choice === 'gold' ? 3 : 5; const C = chapterOf(n); const { box, save, portrait } = ctx; const W = ctx.BW, H = ctx.BH;
  ctx.at('choice', n); ctx.backdrop(`room${n}`);
  const pw = portrait ? 330 : 270, py = portrait ? 120 : 60;
  const demo = choice === 'spill' ? `<div class="spillpot" style="left:${W / 2 - 60}px;top:${H * 0.5 - 40}px;width:120px;height:120px">${potSvg('O')}<svg class="spill" viewBox="0 0 160 70"><path d="M10 60C20 30 50 20 80 28C120 20 150 40 154 62C120 70 50 72 10 60Z" fill="#E3AC1E" stroke="${INK}" stroke-width="2.4"/></svg></div>` : choice === 'gold' ? `${bannerMini(W / 2 - 120, H * 0.5 + 88)}${coverMini(W / 2 + 120, H * 0.5 + 88)}<div class="goldleaf" style="left:${W / 2 - 60}px;top:${H * 0.46 - 20}px;width:120px;height:120px"><svg viewBox="0 0 120 120"><rect x="16" y="16" width="88" height="88" transform="rotate(8 60 60)" fill="url(#t-gold)" stroke="${INK}" stroke-width="3"/></svg></div>` : `<div class="smudgepage" style="left:${W / 2 - 70}px;top:${H * 0.4}px;width:140px;height:180px"><svg viewBox="0 0 140 180"><rect x="4" y="4" width="132" height="172" fill="url(#t-vellum)" stroke="${INK}" stroke-width="3"/><rect x="20" y="30" width="100" height="40" fill="#C9484A" opacity=".85"/><rect x="20" y="82" width="100" height="40" fill="#F7F1E3" stroke="${INK}"/><ellipse cx="108" cy="150" rx="22" ry="17" fill="#6B4630" opacity=".5"/><ellipse cx="108" cy="150" rx="13" ry="10" fill="#4A3524" opacity=".4"/></svg></div>`;
  const pwide = portrait ? 380 : 340; const px1 = portrait ? (W - pwide) / 2 : W / 2 - pwide - 14; const px2 = portrait ? px1 : W / 2 + 14; const py1 = portrait ? H * 0.68 : H * 0.71; const py2 = portrait ? py1 + 96 : py1;
  const pq = (a, test, x, y) => plaqueHtml({ word: a[0], icon: a[1], test }).replace('class="plaque', `style="left:${x}px;top:${y}px;width:${pwide}px;height:${portrait ? 88 : 80}px;min-width:0" class="plaque`);
  const feet = portrait ? 0.62 : 0.69; const tableTop = H * 0.5 + 88; const table = choice === 'smudge' ? '' : tableHtml(W / 2 - 160, tableTop, 320, Math.max(46, H * feet - tableTop));
  box.innerHTML = table + demo + placed(ctx, 'person', C.person, cfg.pose === 'sorry' ? 'idle' : 'thinking', 0.78, feet, 0.42) + placed(ctx, 'pip', 'pip', cfg.pose === 'sorry' ? 'sorry' : 'idle', portrait ? 0.22 : 0.24, feet, 0.2)
    + footer(ctx, { next: null }) + pq(cfg.a, 'choice:a', px1, py1) + pq(cfg.b, 'choice:b', px2, py2);
  ctx.fx(n);
  ctx.chrome({ home: true, sound: true, voice: true, at: 'desk' });
  let stop = speak(ctx, cfg.q); let chosen = false; ctx.score.prepare(cfg.q);
  let scooping = false; let scooped = false;
  const choose = (opt) => {
    if (choice === 'spill' && opt[2] === 'helped' && !scooping && !scooped) {
      scooping = true; box.querySelectorAll('[data-test^="choice:"]').forEach((e) => { e.style.display = 'none'; }); stop(); stop = speak(ctx, ['c2.sweep']);
      box.insertAdjacentHTML('beforeend', `<div class="scoopzone" style="left:${W / 2 - 150}px;top:${H * 0.5 - 60}px;width:300px;height:200px"></div><div class="hintdot" style="left:${W / 2 + 80}px;top:${H * 0.5 + 40}px"></div>` + sealHtml({ icon: 'skip', word: 'Skip', test: 'skip' }).replace('style="', `style="left:${W - 24 - 76}px;top:12px;`));
      const z = box.querySelector('.scoopzone'); const spill = box.querySelector('.spill'); let acc = 0, last = null, down = false;
      const done = () => { z.remove(); box.querySelector('.hintdot')?.remove(); box.querySelector('[data-test=skip]')?.remove(); scooping = false; scooped = true; choose(opt); };
      const need = () => 900 * (box.getBoundingClientRect().width / W || 1); // the same effort on every screen size
      z.addEventListener('pointerdown', (e) => { down = true; last = [e.clientX, e.clientY]; z.setPointerCapture?.(e.pointerId); }); z.addEventListener('pointerup', () => { down = false; });
      z.addEventListener('pointermove', (e) => { if (!down) return; acc += Math.hypot(e.clientX - last[0], e.clientY - last[1]); last = [e.clientX, e.clientY]; const q = Math.min(1, acc / need()); spill.style.transformOrigin = '0% 60%'; spill.style.transform = `translateX(${-q * 18}px) scale(${1 - 0.45 * q})`; spill.style.opacity = Math.max(0, 1 - q * q * 1.1); ctx.score.event('fff'); if (q >= 1) done(); });
      ctx.press('skip', done); return;
    }
    if (chosen) return; chosen = true; save.choices[choice] = opt[2]; ctx.flush(); stop(); stop = speak(ctx, opt[3]); ctx.score.event('settle');
    box.querySelectorAll('[data-test^="choice:"]').forEach((e) => { e.style.display = 'none'; });
    if (choice === 'spill') { swap(box, 'pip', 'pip', opt[2] === 'helped' ? 'glad' : 'tired'); box.querySelector('.spill').style.transition = 'opacity 1.6s'; box.querySelector('.spill').style.opacity = opt[2] === 'helped' ? 0 : 1; }
    if (choice === 'gold') box.querySelector('.goldleaf').classList.add(opt[2] === 'banner' ? 'to-banner' : 'to-cover');
    if (choice === 'smudge' && opt[2] === 'mended') box.querySelector('.smudgepage svg').insertAdjacentHTML('beforeend', `<g transform="translate(108 150)" fill="url(#t-gold)" stroke="${INK}" stroke-width="1.6">${Array.from({ length: 6 }, (_, i) => `<ellipse rx="5" ry="10" cy="-9" transform="rotate(${i * 60})"/>`).join('')}<circle r="5" fill="#D9381E"/></g>`);
    box.insertAdjacentHTML('beforeend', plaqueHtml({ word: 'Next', icon: 'next', test: 'next', primary: true }).replace('class="plaque', `style="left:744px;top:656px;width:264px;height:84px;min-width:0${portrait ? ';left:528px;width:224px;top:816px' : ''}" class="plaque`)); ctx.press('next', () => { const r = advance(save, n); ctx.go(r.scene, r); });
  };
  ctx.press('choice:a', () => choose(cfg.a)); ctx.press('choice:b', () => choose(cfg.b));
  return { destroy: () => stop(), state: () => ({ choice, chosen }), next: () => { const z = box.querySelector('.scoopzone'); if (z) { const q = z.getBoundingClientRect(); return { do: 'drag', from: { x: q.left + 20, y: q.top + q.height / 2 }, to: { x: q.right - 20, y: q.top + q.height / 2 }, why: 'scoop the powder' }; } const e = box.querySelector(chosen ? '[data-test=next]' : '[data-test="choice:a"]'); const r = e.getBoundingClientRect(); return { do: 'tap', from: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, why: 'choose' }; } };
}
