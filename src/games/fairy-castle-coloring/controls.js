// The control of error: what the material itself shows (DESIGN.md section 3.6). Each kind draws into the board's overlay.
import { evaluate } from './rules.js';
import { labOf, dE, TOL } from './mix.js';
import { colourOf } from './board.js';

export function makeControls(p, api) {
  const { board } = api; const ns = 'http://www.w3.org/2000/svg';
  const dots = {};
  if (p.kind === 'match') for (const r of p.regions) {
    const a = board.info[r.id].anchor; const rad = Math.min(15, Math.max(9, a.r * 0.5)); const g = document.createElementNS(ns, 'g'); g.setAttribute('class', 'sdot');
    g.innerHTML = `<circle class="ringo" cx="${a.x}" cy="${a.y}" r="${rad + 5}" fill="#F4E8CC" stroke="#2B1D14" stroke-width="1.6"/><circle cx="${a.x}" cy="${a.y}" r="${rad}" fill="${colourOf(p, r.target)}" stroke="#2B1D14" stroke-width="1.6"/>`;
    board.overlay.appendChild(g); dots[r.id] = { g, ring: g.firstChild, rad, target: labOf(r.target) };
  }
  const settled = (ev, values) => {
    const ok = new Set();
    if (p.kind === 'match') { for (const r of p.regions) if (values[r.id] && dE(labOf(values[r.id]), dots[r.id].target) <= TOL) ok.add(r.id); }
    else for (const [id, v] of Object.entries(values)) if (v !== undefined && !ev.off.includes(id) && !ev.off.includes(v) && !ev.off.includes('*')) ok.add(id);
    return ok;
  };
  return {
    update(ev) {
      const values = api.values(); const ok = settled(ev, values);
      for (const [id, rg] of Object.entries(board.regs)) rg.el.classList.toggle('ok', ok.has(id));
      if (p.kind === 'match') for (const r of p.regions) { const d = dots[r.id]; const v = values[r.id]; const diff = v ? dE(labOf(v), d.target) : 99; const gap = 5 * Math.max(0, Math.min(1, (diff - TOL) / 30)); d.ring.setAttribute('r', d.rad + gap); d.g.classList.toggle('melted', diff <= TOL); }
    },
    destroy() {},
  };
}
