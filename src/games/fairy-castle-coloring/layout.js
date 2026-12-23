// The desk rectangles of DESIGN.md section 6.5 (x, y, w, h in design-box pixels) and the pure layout functions built on them.
export const DESK = {
  landscape: { W: 1024, H: 768, home: [24, 16, 84, 100], seals: [692, 12, 304, 100], gilda: [16, 654, 120, 94], audrey: [12, 380, 128, 268], leaf: [150, 116, 584, 544], shelf: [744, 116, 264, 408], shells: [744, 532, 264, 88], next: [744, 656, 264, 84], scroll: [150, 668, 584, 80], tool: [24, 12] },
  portrait: { W: 768, H: 1024, home: [24, 16, 84, 100], gilda: [124, 16, 100, 96], seals: [388, 12, 356, 100], leaf: [46, 116, 676, 552], tray: [262, 676, 440, 136], shells: [262, 816, 264, 84], next: [528, 816, 224, 84], scroll: [262, 912, 490, 92], audrey: [8, 704, 244, 296] },
};
export const deskRects = (portrait) => (portrait ? DESK.portrait : DESK.landscape);
/** Where pot i of n sits: the pot (72 px) and its name tag (88 x 64) in a cell 88 wide. */
export function potCell(portrait, i, n = 0) {
  const R = deskRects(portrait);
  if (portrait) { const [x, y] = R.tray; return { x: x + i * 88, y, pot: [x + i * 88 + 8, y], tag: [x + i * 88, y + 72] }; }
  // four pots stand two by two, centred in the panel, so the panel is full and not three plus one
  const [x, y] = R.shelf; const two = n === 4; const col = two ? i % 2 : i % 3, row = Math.floor(i / (two ? 2 : 3)); const x0 = two ? 44 : 0;
  return { x: x + x0 + col * 88, y: y + row * 136, pot: [x + x0 + col * 88 + 8, y + row * 136], tag: [x + x0 + col * 88, y + row * 136 + 72] };
}
export function shellCell(portrait, i) { const [x, y] = deskRects(portrait).shells; return [x + 4 + i * 88, y + 4]; }
/** Fit a board of bw x bh into the leaf's inner box (the leaf minus its vine band and a margin). */
export function fitBoard(portrait, bw, bh, pad = 26) {
  const [x, y, w, h] = deskRects(portrait).leaf; const iw = w - pad * 2, ih = h - pad * 2; const s = Math.min(iw / bw, ih / bh);
  return { x: x + (w - bw * s) / 2, y: y + (h - bh * s) / 2, w: bw * s, h: bh * s, s };
}
export const intersects = (a, b) => a[0] < b[0] + b[2] && b[0] < a[0] + a[2] && a[1] < b[1] + b[3] && b[1] < a[1] + a[3];
