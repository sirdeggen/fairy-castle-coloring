// The acceptance gate's play script (docs/DESIGN.md section 9.3). It plays with the real pointer through window.__sparkleTest:
// begin, skip the opening, solve two puzzles, reload in the middle of a third, continue, then start the story again.
// It never presses Home (that leaves the page for the hub).
export async function play({ page, shot, reload, assert, tap, drag }) {
  const st = () => page.evaluate(() => window.__sparkleTest.state());
  const rect = (n) => page.evaluate((n) => window.__sparkleTest.rect(n), n);
  const plan = () => page.evaluate(() => window.__sparkleTest.plan());
  const next = () => page.evaluate(() => window.__sparkleTest.next());
  const press = async (name) => { const r = await rect(name); assert(r, `no ${name}`); await tap(r.cx, r.cy); await page.waitForTimeout(300); };
  const done = new Set(); let continued = false; let reset = false; let s = await st();
  assert(s.screen === 'title' && !s.hasSave, 'a fresh title with no save'); await shot('title');
  for (let guard = 0; guard < 400 && done.size < 3; guard++) {
    s = await st();
    if (s.screen === 'desk' && s.solved && !done.has(s.puzzle)) { done.add(s.puzzle); await shot(`solved-${s.puzzle}`); if (done.size >= 2 && continued) break; }
    if (s.screen === 'desk' && !s.solved) {
      if (done.size === 1 && !continued && Object.keys(s.painted).length >= 2) { // Continue, proven in the middle of the second puzzle
        const before = Object.keys(s.painted).sort().join(); await page.waitForTimeout(250); await reload(); s = await st();
        assert(s.screen === 'title' && s.hasSave, 'reload shows Continue'); await press('continue'); await page.waitForTimeout(900);
        s = await st(); assert(s.screen === 'desk' && Object.keys(s.painted).sort().join() === before, 'the puzzle and its paint came back'); continued = true; await shot('continued'); continue;
      }
      const steps = await plan(); assert(steps.length, `a plan for ${s.puzzle}`);
      const k = steps[0]; if (k.do === 'drag') await drag(k.from.x, k.from.y, k.to.x, k.to.y); else await tap(k.from.x, k.from.y);
      await page.waitForTimeout(k.wait || 140); continue;
    }
    const n = await next(); assert(n, `nothing to press on ${s.screen}`);
    if (n.do === 'wait') { await page.waitForTimeout(n.ms || 400); continue; }
    if (n.do === 'drag') await drag(n.from.x, n.from.y, n.to.x, n.to.y); else await tap(n.from.x, n.from.y);
    await page.waitForTimeout(320);
  }
  assert(done.size >= 2, 'solved two puzzles'); assert(continued, 'continued mid-puzzle');
  await page.waitForTimeout(300); await reload(); s = await st(); assert(s.screen === 'title' && s.hasSave, 'title with a save');
  await press('new-game'); s = await st(); assert(s.screen === 'confirm', 'the New game card'); await shot('confirm'); await press('confirm-yes'); await page.waitForTimeout(500);
  s = await st(); assert(s.screen === 'title' && !s.hasSave && (await rect('begin')), 'back to Begin: the story was reset'); reset = true; await shot('reset');
  return { solved: done.size, continued, reset };
}
