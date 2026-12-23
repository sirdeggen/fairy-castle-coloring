// Soft secondary motion for each place: mist, rain, snow, dust in a shaft of light, a flickering fire, twinkling stars, drifting clouds.
// Only transforms and opacity move, on a few small layers, and CSS pauses them with the page (DESIGN.md 6.3 and 6.9).
const mk = (cls, style = '', inner = '') => `<div class="${cls}" style="${style}">${inner}</div>`;
const rnd = (seed) => { let a = seed; return () => { a = (a * 1664525 + 1013904223) % 4294967296; return a / 4294967296; }; };
export function fxHtml(n, W, H, { portrait = false } = {}) {
  const R = rnd(n * 31 + 7); let s = '';
  if (n === 1) s += mk('mist', `top:${H * 0.5}px;height:110px;animation-duration:46s`) + mk('mist', `top:${H * 0.62}px;height:90px;animation-duration:61s;animation-delay:-20s;opacity:.7`) + mk('glowfx', `left:${W * 0.02}px;top:${H * 0.18}px;width:260px;height:260px;animation-duration:1.7s`);
  if (n === 2) s += mk('rain', '') + mk('rain r2', '') + mk('mist', `top:${H * 0.58}px;height:90px;animation-duration:52s;opacity:.5`);
  if (n === 3) s += [0, 1, 2].map((i) => mk('cloudfx', `top:${24 + i * 40}px;animation-duration:${90 + i * 40}s;animation-delay:-${i * 31}s;width:${150 + i * 40}px`)).join('');
  if (n === 4) s += mk('shaft', `left:${W * 0.3}px;top:0;width:${W * 0.5}px;height:${H}px`) + Array.from({ length: 22 }, (_, i) => `<i class="mote" style="left:${W * (0.34 + R() * 0.3)}px;top:${H * (0.2 + R() * 0.7)}px;animation-duration:${14 + R() * 14}s;animation-delay:-${R() * 20}s"></i>`).join('');
  if (n === 5) s += Array.from({ length: 36 }, (_, i) => `<i class="flake" style="left:${R() * 100}%;animation-duration:${9 + R() * 9}s;animation-delay:-${R() * 16}s;width:${3 + R() * 3}px;height:${3 + R() * 3}px"></i>`).join('') + mk('glowfx fire', `left:${W * 0.62}px;top:${H * 0.5}px;width:${W * 0.3}px;height:${H * 0.4}px;animation-duration:1.1s`);
  if (n === 6) s += [0, 1, 2].map((g) => Array.from({ length: 9 }, () => `<i class="twink g${g}" style="left:${R() * 100}%;top:${R() * 50}%"></i>`).join('')).join('') + mk('mist', `top:${H * 0.8}px;height:90px;animation-duration:70s;opacity:.35`);
  if (n === 7) s += Array.from({ length: 3 }, (_, i) => `<i class="birdfx" style="top:${H * (0.12 + i * 0.07)}px;animation-duration:${34 + i * 9}s;animation-delay:-${i * 12}s"></i>`).join('') + mk('mist', `top:${H * 0.5}px;height:100px;animation-duration:50s;opacity:.6`);
  return `<div class="fx" aria-hidden="true">${s}</div>`;
}
