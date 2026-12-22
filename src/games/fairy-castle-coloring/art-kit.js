import { INK } from './paints.js';

// Shared drawing helpers for the coloring pages. Everything returns plain
// data or SVG markup, so the pages stay importable in node for the tests.

export function attrs(obj) {
  return Object.entries(obj)
    .map(([key, value]) => `${key}="${value}"`)
    .join(' ');
}

export function cloud(x, y, s = 1) {
  const p = (dx, dy) => `${Math.round(x + dx * s)} ${Math.round(y + dy * s)}`;
  return `M ${p(-78, 10)}
    C ${p(-118, 8)} ${p(-116, -46)} ${p(-68, -40)}
    C ${p(-72, -86)} ${p(-10, -92)} ${p(2, -46)}
    C ${p(28, -88)} ${p(92, -64)} ${p(78, -22)}
    C ${p(122, -18)} ${p(118, 28)} ${p(70, 30)}
    C ${p(74, 54)} ${p(8, 62)} ${p(-16, 36)}
    C ${p(-48, 60)} ${p(-96, 48)} ${p(-78, 10)} Z`;
}

export function heartPath(cx, cy, s) {
  const x = (v) => Math.round(cx + v * s);
  const y = (v) => Math.round(cy + v * s);
  return `M ${x(0)} ${y(0.36)}
    C ${x(-0.62)} ${y(0.02)} ${x(-0.58)} ${y(-0.46)} ${x(-0.28)} ${y(-0.5)}
    C ${x(-0.08)} ${y(-0.54)} ${x(0)} ${y(-0.34)} ${x(0)} ${y(-0.34)}
    C ${x(0)} ${y(-0.34)} ${x(0.08)} ${y(-0.54)} ${x(0.28)} ${y(-0.5)}
    C ${x(0.58)} ${y(-0.46)} ${x(0.62)} ${y(0.02)} ${x(0)} ${y(0.36)} Z`;
}

export function starPath(cx, cy, r, inner) {
  let d = '';
  for (let i = 0; i < 10; i += 1) {
    const rad = i % 2 === 0 ? r : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = Math.round(cx + Math.cos(a) * rad);
    const y = Math.round(cy + Math.sin(a) * rad);
    d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
  }
  return `${d} Z`;
}

export function dome(cx, top, rx, ry) {
  const steps = 16;
  let d = '';
  for (let i = 0; i <= steps; i += 1) {
    const a = Math.PI - (i * Math.PI) / steps;
    const x = Math.round(cx + Math.cos(a) * rx);
    const y = Math.round(top + ry - Math.sin(a) * ry);
    d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
  }
  return `${d} Z`;
}

export function archTower(x, top, w, bottom) {
  const r = w / 2;
  const cx = x + r;
  const steps = 14;
  let d = `M ${Math.round(x)} ${bottom} L ${Math.round(x)} ${Math.round(top + r)}`;
  for (let i = 0; i <= steps; i += 1) {
    const a = Math.PI - (i * Math.PI) / steps;
    const px = Math.round(cx + Math.cos(a) * r);
    const py = Math.round(top + r - Math.sin(a) * r);
    d += ` L ${px} ${py}`;
  }
  return `${d} L ${Math.round(x + w)} ${bottom} Z`;
}

export function archDoor(x, spring, w, bottom) {
  const r = w / 2;
  const cx = x + r;
  const steps = 12;
  let d = `M ${Math.round(x)} ${bottom} L ${Math.round(x)} ${spring}`;
  for (let i = 0; i <= steps; i += 1) {
    const a = Math.PI - (i * Math.PI) / steps;
    const px = Math.round(cx + Math.cos(a) * r);
    const py = Math.round(spring - Math.sin(a) * r);
    d += ` L ${px} ${py}`;
  }
  return `${d} L ${Math.round(x + w)} ${bottom} Z`;
}

export function petals(cx, cy, s) {
  const parts = [];
  for (let i = 0; i < 5; i += 1) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    const px = Math.round(cx + Math.cos(a) * s * 0.78);
    const py = Math.round(cy + Math.sin(a) * s * 0.78);
    const deg = Math.round((a * 180) / Math.PI + 90);
    parts.push({
      tag: 'ellipse',
      attrs: {
        cx: px,
        cy: py,
        rx: Math.round(s * 0.58),
        ry: Math.round(s * 0.4),
        transform: `rotate(${deg} ${px} ${py})`,
      },
    });
  }
  return parts;
}

export function leaf(cx, cy, rot) {
  return {
    tag: 'ellipse',
    attrs: { cx, cy, rx: 26, ry: 12, transform: `rotate(${rot} ${cx} ${cy})` },
  };
}

export function rainbowBand(cx, cy, outer, inner) {
  const steps = 20;
  let d = '';
  for (let i = 0; i <= steps; i += 1) {
    const a = Math.PI - (i * Math.PI) / steps;
    const x = Math.round(cx + Math.cos(a) * outer);
    const y = Math.round(cy - Math.sin(a) * outer);
    d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
  }
  for (let i = steps; i >= 0; i -= 1) {
    const a = Math.PI - (i * Math.PI) / steps;
    const x = Math.round(cx + Math.cos(a) * inner);
    const y = Math.round(cy - Math.sin(a) * inner);
    d += ` L ${x} ${y}`;
  }
  return `${d} Z`;
}

export function balloonGores(cx, cy, rx, ry, count) {
  const gores = [];
  const steps = 12;
  for (let i = 0; i < count; i += 1) {
    const x0 = cx - rx + (2 * rx * i) / count;
    const x1 = cx - rx + (2 * rx * (i + 1)) / count;
    const at = (x) => {
      const nx = (x - cx) / rx;
      const sy = Math.sqrt(Math.max(0, 1 - nx * nx));
      return { top: cy - ry * sy, bot: cy + ry * sy * 0.8 };
    };
    let d = '';
    for (let s = 0; s <= steps; s += 1) {
      const x = x0 + ((x1 - x0) * s) / steps;
      d += s === 0 ? `M ${Math.round(x)} ${Math.round(at(x).top)}` : ` L ${Math.round(x)} ${Math.round(at(x).top)}`;
    }
    for (let s = steps; s >= 0; s -= 1) {
      const x = x0 + ((x1 - x0) * s) / steps;
      d += ` L ${Math.round(x)} ${Math.round(at(x).bot)}`;
    }
    gores.push(`${d} Z`);
  }
  return gores;
}

export function butterflySide(cx, cy, s, dir) {
  const ux = Math.round(cx + dir * s * 0.72);
  const uy = Math.round(cy - s * 0.12);
  const lx = Math.round(cx + dir * s * 0.5);
  const ly = Math.round(cy + s * 0.48);
  return [
    {
      tag: 'ellipse',
      attrs: {
        cx: ux,
        cy: uy,
        rx: Math.round(s * 0.86),
        ry: Math.round(s * 0.56),
        transform: `rotate(${dir * -26} ${ux} ${uy})`,
      },
    },
    {
      tag: 'ellipse',
      attrs: {
        cx: lx,
        cy: ly,
        rx: Math.round(s * 0.64),
        ry: Math.round(s * 0.44),
        transform: `rotate(${dir * 24} ${lx} ${ly})`,
      },
    },
  ];
}

export function face(x, y, scale = 1) {
  const g = Math.round(15 * scale);
  const r = +(5.2 * scale).toFixed(1);
  const smile = Math.round(16 * scale);
  const blush = Math.round(10 * scale);
  return `
    <g class="fc-face">
      <ellipse cx="${x - g - blush}" cy="${y + Math.round(7 * scale)}" rx="${Math.round(9 * scale)}" ry="${Math.round(6 * scale)}" fill="#C98A6A" opacity="0.45"/>
      <ellipse cx="${x + g + blush}" cy="${y + Math.round(7 * scale)}" rx="${Math.round(9 * scale)}" ry="${Math.round(6 * scale)}" fill="#C98A6A" opacity="0.45"/>
      <circle cx="${x - g}" cy="${y}" r="${r}" fill="${INK}"/>
      <circle cx="${x + g}" cy="${y}" r="${r}" fill="${INK}"/>
      <circle cx="${x - g + Math.round(2 * scale)}" cy="${y - Math.round(2 * scale)}" r="${+(1.7 * scale).toFixed(1)}" fill="#fff"/>
      <circle cx="${x + g + Math.round(2 * scale)}" cy="${y - Math.round(2 * scale)}" r="${+(1.7 * scale).toFixed(1)}" fill="#fff"/>
      <path d="M ${x - Math.round(g * 0.65)} ${y + Math.round(smile * 0.45)} Q ${x} ${y + smile} ${x + Math.round(g * 0.65)} ${y + Math.round(smile * 0.45)}" fill="none" stroke="${INK}" stroke-width="${Math.max(4, Math.round(4 * scale))}" stroke-linecap="round"/>
    </g>
  `;
}

export function sunFace(x, y) {
  return `
    ${face(x, y + 6, 1.35)}
    <g stroke="#f2c14d" stroke-width="8" stroke-linecap="round" fill="none">
      <path d="M ${x} ${y - 96} V ${y - 78}"/>
      <path d="M ${x} ${y + 96} V ${y + 78}"/>
      <path d="M ${x - 96} ${y} H ${x - 78}"/>
      <path d="M ${x + 96} ${y} H ${x + 78}"/>
      <path d="M ${x - 68} ${y - 68} L ${x - 56} ${y - 56}"/>
      <path d="M ${x + 68} ${y - 68} L ${x + 56} ${y - 56}"/>
      <path d="M ${x - 68} ${y + 68} L ${x - 56} ${y + 56}"/>
      <path d="M ${x + 68} ${y + 68} L ${x + 56} ${y + 56}"/>
    </g>
  `;
}

export function sparkles(spots) {
  return spots
    .map(([x, y, s]) => {
      const inner = Math.round(s * 0.42);
      return `<path d="${starPath(x, y + 2, s, inner)}" fill="#A8885E"/>
        <path d="${starPath(x, y, s, inner)}" fill="#D4A857" stroke="#5E4632" stroke-width="2" stroke-linejoin="round"/>`;
    })
    .join('');
}

export function flowerCenter(cx, cy) {
  return `<circle cx="${cx}" cy="${cy}" r="15" fill="#D4A857" stroke="${INK}" stroke-width="6"/>
    <ellipse cx="${cx - 4}" cy="${cy - 4}" rx="4" ry="2.4" fill="#fff" opacity="0.35"/>`;
}

export function stems(items) {
  const d = items.map(([x, y1, y2]) => `M ${x} ${y1} V ${y2}`).join(' ');
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>`;
}

export function grass(y, from, to) {
  let d = '';
  for (let x = from; x < to; x += 28) {
    d += `M ${x} ${y} q 8 -20 16 0 `;
  }
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" opacity="0.85"/>`;
}

export function butterflyBody(cx, cy) {
  return `
    <ellipse cx="${cx}" cy="${cy + 6}" rx="9" ry="28" fill="${INK}"/>
    <circle cx="${cx}" cy="${cy - 28}" r="11" fill="${INK}"/>
    <circle cx="${cx - 4}" cy="${cy - 30}" r="1.8" fill="#fff"/>
    <circle cx="${cx + 4}" cy="${cy - 30}" r="1.8" fill="#fff"/>
    <path d="M ${cx - 4} ${cy - 22} Q ${cx} ${cy - 16} ${cx + 4} ${cy - 22}" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
    <path d="M ${cx - 6} ${cy - 36} Q ${cx - 20} ${cy - 58} ${cx - 28} ${cy - 50}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <path d="M ${cx + 6} ${cy - 36} Q ${cx + 20} ${cy - 58} ${cx + 28} ${cy - 50}" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="${cx - 28}" cy="${cy - 50}" r="4" fill="#ffd56a"/>
    <circle cx="${cx + 28}" cy="${cy - 50}" r="4" fill="#ffd56a"/>
    <circle cx="${cx - 34}" cy="${cy - 8}" r="7" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <circle cx="${cx + 34}" cy="${cy - 6}" r="6" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <circle cx="${cx - 30}" cy="${cy + 22}" r="5" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <circle cx="${cx + 28}" cy="${cy + 24}" r="5" fill="#fff" stroke="${INK}" stroke-width="4"/>
  `;
}

export const hit = (cx, cy, r) => ({ cx, cy, r });


const r0 = (value) => Math.round(value);

function ellipsePoints(cx, cy, rx, ry, steps, reverse = false) {
  const pts = [];
  for (let i = 0; i < steps; i += 1) {
    const k = reverse ? steps - i : i;
    const a = (k / steps) * Math.PI * 2;
    pts.push(`${r0(cx + Math.cos(a) * rx)} ${r0(cy + Math.sin(a) * ry)}`);
  }
  return pts;
}

/** A donut: outer ellipse one way round, the hole the other way. */
export function ring(cx, cy, rx, ry, irx, iry) {
  const outer = ellipsePoints(cx, cy, rx, ry, 28);
  const inner = ellipsePoints(cx, cy, irx, iry, 28, true);
  return `M ${outer.join(' L ')} Z M ${inner.join(' L ')} Z`;
}

/** A soft bumpy blob (bushes, bubble foam, tree tops, scoops). */
export function blob(cx, cy, rx, ry, bumps = 8, puff = 0.22, turn = 0) {
  const at = (a, grow) => [cx + Math.cos(a) * rx * grow, cy + Math.sin(a) * ry * grow];
  let d = '';
  for (let i = 0; i < bumps; i += 1) {
    const a0 = turn + (i / bumps) * Math.PI * 2;
    const a1 = turn + ((i + 1) / bumps) * Math.PI * 2;
    const [x0, y0] = at(a0, 1);
    const [x1, y1] = at(a1, 1);
    const [qx, qy] = at((a0 + a1) / 2, 1 + puff);
    if (i === 0) d += `M ${r0(x0)} ${r0(y0)}`;
    d += ` Q ${r0(qx)} ${r0(qy)} ${r0(x1)} ${r0(y1)}`;
  }
  return `${d} Z`;
}

/** A pie slice or umbrella panel, as a polygon. */
export function wedge(cx, cy, r, from, to, ry = r) {
  const pts = [`${r0(cx)},${r0(cy)}`];
  const steps = 8;
  for (let i = 0; i <= steps; i += 1) {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    pts.push(`${r0(cx + Math.cos(a) * r)},${r0(cy + Math.sin(a) * ry)}`);
  }
  return pts.join(' ');
}

/** A crescent moon facing right. */
export function crescent(cx, cy, r, bite = 0.62) {
  const pts = [];
  const steps = 20;
  for (let i = 0; i <= steps; i += 1) {
    const a = Math.PI / 2 + (i / steps) * Math.PI;
    pts.push(`${r0(cx + Math.cos(a) * r)} ${r0(cy + Math.sin(a) * r)}`);
  }
  const ir = r * 0.86;
  const ox = cx - r * (1 - bite) - ir * 0.2;
  for (let i = steps; i >= 0; i -= 1) {
    const a = Math.PI / 2 + (i / steps) * Math.PI;
    const x = ox + Math.cos(a) * ir * 0.62 + r * 0.38;
    const y = cy + Math.sin(a) * r;
    pts.push(`${r0(x)} ${r0(y)}`);
  }
  return `M ${pts.join(' L ')} Z`;
}

/** A rain or water drop pointing up. */
export function drop(cx, cy, s) {
  return `M ${cx} ${r0(cy - s)} C ${r0(cx + s * 0.2)} ${r0(cy - s * 0.5)} ${r0(cx + s * 0.62)} ${r0(cy - s * 0.1)} ${r0(cx + s * 0.62)} ${r0(cy + s * 0.3)} C ${r0(cx + s * 0.62)} ${r0(cy + s * 0.72)} ${r0(cx - s * 0.62)} ${r0(cy + s * 0.72)} ${r0(cx - s * 0.62)} ${r0(cy + s * 0.3)} C ${r0(cx - s * 0.62)} ${r0(cy - s * 0.1)} ${r0(cx - s * 0.2)} ${r0(cy - s * 0.5)} ${cx} ${r0(cy - s)} Z`;
}

/** A band whose bottom edge is a row of scallops (tablecloths, awnings). */
export function scallopBand(x0, x1, top, bottom, count, depth = 22) {
  const w = (x1 - x0) / count;
  let d = `M ${r0(x0)} ${r0(top)} H ${r0(x1)} V ${r0(bottom)}`;
  for (let i = count; i > 0; i -= 1) {
    const xa = x0 + w * i;
    const xb = x0 + w * (i - 1);
    d += ` Q ${r0((xa + xb) / 2)} ${r0(bottom + depth * 2)} ${r0(xb)} ${r0(bottom)}`;
  }
  return `${d} Z`;
}

export function snowflakes(spots) {
  return spots
    .map(([x, y, s]) => {
      const arms = [0, 60, 120].map((deg) => {
        const a = (deg * Math.PI) / 180;
        const dx = r0(Math.cos(a) * s);
        const dy = r0(Math.sin(a) * s);
        return `M ${x - dx} ${y - dy} L ${x + dx} ${y + dy}`;
      });
      return `<path d="${arms.join(' ')}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
        <path d="${arms.join(' ')}" fill="none" stroke="#9fd3ff" stroke-width="2" stroke-linecap="round"/>`;
    })
    .join('');
}

export function twinkles(spots, color = '#fff6c8') {
  return spots
    .map(([x, y, s]) => `<path d="M ${x} ${y - s} Q ${x} ${y} ${x + s} ${y} Q ${x} ${y} ${x} ${y + s} Q ${x} ${y} ${x - s} ${y} Q ${x} ${y} ${x} ${y - s} Z" fill="${color}"/>`)
    .join('');
}
