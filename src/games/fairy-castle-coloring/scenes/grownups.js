// The grown-ups' note: what this teaches, one question, one thing to do away from the screen, and the credits.
import { sealHtml } from '../art/ui.js';
import { VOICE_CREDIT } from '../../../sound.js';

export function show(ctx) {
  const { box } = ctx; ctx.backdrop('title');
  box.innerHTML = `<div class="dim"></div><section class="card note" role="dialog" aria-label="A note for grown-ups"><h2>For grown-ups</h2>
<h3>What this teaches</h3><p>Mixing real pigments from three colours, chalk and soot; warm and cool, and how they make distance; fractions as area; mirror and turning symmetry; repeating borders and tessellation; the four-colour idea of maps. And a habit: patient, careful work that is given away.</p>
<h3>A question to talk about</h3><p>If you could give someone a page, who would it be, and what would be on it?</p>
<h3>Something to do away from the screen</h3><p>Squeeze two poster paints onto a paper plate and mix them. What did you make? Now add a little white. What happened?</p>
<h3>Credits</h3><p>Fonts: MedievalSharp by Wojciech Kalinowski and Andika by SIL International, both under the SIL Open Font License. All pictures and sounds are drawn and made by the program. ${VOICE_CREDIT}</p></section>` + sealHtml({ icon: 'close', word: 'Close', test: 'close', size: 72, w: 84 }).replace('style="', 'style="left:850px;top:50px;');
  const close = box.querySelector('[data-test=close]'); if (ctx.portrait) close.style.left = '650px';
  ctx.chrome({ home: true });
  ctx.press('close', () => ctx.go('title'));
  return { destroy() {}, state: () => ({}), next: () => null };
}
