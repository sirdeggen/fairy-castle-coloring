import { wobblePath, dabRadius } from './crayon.js';
import { BRUSH_WIDTH, RAINBOW_STOPS, paintColor } from './paints.js';
import { textures } from './art/textures.js';

// Brush paint on canvas. Special paints are page-anchored patterns, so a long
// scribble that arrives in pieces joins up seamlessly and looks the same when
// it is redrawn later or shrunk into a Book preview.
//
// A stroke is wax on paper: a soft edge, the color, then a tooth that breaks
// the fill. It is not a chain of identical stamps.

const tiles = new Map();
const cache = new WeakMap();
const grains = new WeakMap();

function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function cycleTile(size, stops) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const image = ctx.createImageData(size, size);
  const rgb = stops.map(hexRgb);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const t = (((x + y) % size) / size) * rgb.length;
      const i = Math.floor(t);
      const f = t - i;
      const a = rgb[i % rgb.length];
      const b = rgb[(i + 1) % rgb.length];
      const k = (y * size + x) * 4;
      image.data[k] = a[0] + (b[0] - a[0]) * f;
      image.data[k + 1] = a[1] + (b[1] - a[1]) * f;
      image.data[k + 2] = a[2] + (b[2] - a[2]) * f;
      image.data[k + 3] = 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
}

function drawnTile(size, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  draw(canvas.getContext('2d'), size);
  return canvas;
}

function sparkle(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x, y, x + s, y);
  ctx.quadraticCurveTo(x, y, x, y + s);
  ctx.quadraticCurveTo(x, y, x - s, y);
  ctx.quadraticCurveTo(x, y, x, y - s);
  ctx.fill();
}

export function drawHeart(ctx, x, y, r) {
  ctx.beginPath();
  ctx.moveTo(x, y + r * 0.35);
  ctx.bezierCurveTo(x - r, y - r * 0.2, x - r * 0.2, y - r, x, y - r * 0.35);
  ctx.bezierCurveTo(x + r * 0.2, y - r, x + r, y - r * 0.2, x, y + r * 0.35);
  ctx.fill();
}

export function drawStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(angle) * rad;
    const py = y + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

const MAKERS = {
  rainbow: () => cycleTile(240, ['#F0A0A8', '#F2D27A', '#9FD6B0', '#8FB0E8', '#C0A0E0']),
  gold: () => textures().canvases.gold || drawnTile(8, (ctx, size) => { ctx.fillStyle = '#D6A435'; ctx.fillRect(0, 0, size, size); }),
  glitter: () => drawnTile(256, (ctx, size) => { ctx.drawImage(textures().canvases.gold, 0, 0); for (let i = 0; i < 34; i += 1) { ctx.fillStyle = i % 2 ? '#FFF6C8' : '#fff'; ctx.beginPath(); ctx.arc((i * 97) % size, (i * 61) % size, 1.2 + (i % 3) * 0.6, 0, Math.PI * 2); ctx.fill(); } }),
  stripes: () => drawnTile(56, (ctx, size) => {
    ctx.fillStyle = '#D9381E';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#D6A435';
    for (const shift of [-size, 0, size]) {
      ctx.beginPath();
      ctx.moveTo(shift, 0);
      ctx.lineTo(shift + size / 2, 0);
      ctx.lineTo(shift + size / 2 - size, size);
      ctx.lineTo(shift - size, size);
      ctx.closePath();
      ctx.fill();
    }
  }),
  polka: () => drawnTile(44, (ctx, size) => {
    ctx.fillStyle = '#2E8B5B';
    ctx.fillRect(0, 0, size, size);
    for (const [x, y] of [[11, 11], [33, 33]]) {
      ctx.fillStyle = '#F4E8CC';
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#D9381E';
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }),
  hearts: () => drawnTile(60, (ctx, size) => {
    ctx.fillStyle = '#F4E8CC';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#D9381E';
    drawHeart(ctx, 15, 17, 13);
    drawHeart(ctx, 45, 47, 13);
  }),
  night: () => drawnTile(80, (ctx, size) => {
    ctx.fillStyle = '#14286E';
    ctx.fillRect(0, 0, size, size);
    sparkle(ctx, 20, 22, 9, '#F8E7A0');
    sparkle(ctx, 62, 62, 7, '#D6A435');
    ctx.fillStyle = '#F8E7A0';
    for (const [x, y, r] of [[58, 18, 2.6], [16, 60, 2.2], [40, 42, 1.6]]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }),
};

let toothTile = null;

function toothCanvas() {
  if (toothTile) return toothTile;
  toothTile = textures().canvases.grain;
  return toothTile;
}

function grainStyle(ctx) {
  if (grains.has(ctx)) return grains.get(ctx);
  const pattern = ctx.createPattern(toothCanvas(), 'repeat');
  grains.set(ctx, pattern);
  return pattern;
}

function styleFor(ctx, paint) {
  if (paint === 'sunset') {
    let own = cache.get(ctx);
    if (!own) cache.set(ctx, (own = new Map()));
    if (!own.has(paint)) {
      const grad = ctx.createLinearGradient(0, 0, 0, 750);
      grad.addColorStop(0, '#F7C98B');
      grad.addColorStop(0.45, '#F0A58A');
      grad.addColorStop(1, '#7A6FB8');
      own.set(paint, grad);
    }
    return own.get(paint);
  }
  if (!MAKERS[paint]) return paintColor(paint);
  let own = cache.get(ctx);
  if (!own) cache.set(ctx, (own = new Map()));
  if (!own.has(paint)) {
    if (!tiles.has(paint)) tiles.set(paint, MAKERS[paint]());
    own.set(paint, ctx.createPattern(tiles.get(paint), 'repeat') || paintColor(paint));
  }
  return own.get(paint);
}

function dab(ctx, x, y, r) {
  ctx.beginPath();
  const steps = 10;
  for (let i = 0; i <= steps; i += 1) {
    const a = (i / steps) * Math.PI * 2;
    const rad = dabRadius(x, y, r, i);
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad * 0.92;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawCrayon(ctx, pts, width) {
  if (pts.length <= 2) {
    dab(ctx, pts[0], pts[1], width / 2);
    return;
  }
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  if (pts.length === 4) {
    ctx.lineTo(pts[2], pts[3]);
    ctx.stroke();
    return;
  }
  for (let i = 2; i < pts.length - 2; i += 2) {
    const mx = (pts[i] + pts[i + 2]) / 2;
    const my = (pts[i + 1] + pts[i + 3]) / 2;
    ctx.quadraticCurveTo(pts[i], pts[i + 1], mx, my);
  }
  const n = pts.length;
  ctx.lineTo(pts[n - 2], pts[n - 1]);
  ctx.stroke();
}

function sprinkle(ctx, pts, width) {
  let carry = 0;
  let prevX = pts[0];
  let prevY = pts[1];
  for (let i = 2; i < pts.length; i += 2) {
    const x = pts[i];
    const y = pts[i + 1];
    carry += Math.hypot(x - prevX, y - prevY);
    if (carry > 34) {
      carry = 0;
      ctx.fillStyle = '#FFF6C8';
      ctx.globalAlpha = 0.7;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(2, width * 0.08), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    prevX = x;
    prevY = y;
  }
}

/** Draws one saved or live stroke in picture units. */
export function traceStroke(ctx, stroke) {
  const width = BRUSH_WIDTH[stroke.size] || BRUSH_WIDTH.m;
  const pts = stroke.pts;
  if (!pts || pts.length < 2) return;
  const path = wobblePath(pts, Math.min(2.4, width * 0.028)).slice();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (stroke.paint === 'paper') {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.strokeStyle = '#000';
    ctx.fillStyle = '#000';
    ctx.lineWidth = width;
    drawCrayon(ctx, path, width);
    ctx.restore();
    return;
  }
  const color = paintColor(stroke.paint);
  const style = styleFor(ctx, stroke.paint);
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = width * 1.22;
  drawCrayon(ctx, path, width * 1.22);
  ctx.restore();
  ctx.save();
  ctx.globalAlpha = 0.92;
  ctx.strokeStyle = style;
  ctx.fillStyle = style;
  ctx.lineWidth = width * 0.94;
  drawCrayon(ctx, path, width * 0.94);
  ctx.restore();
  const grain = grainStyle(ctx);
  if (grain) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.3;
    ctx.strokeStyle = grain;
    ctx.fillStyle = grain;
    ctx.lineWidth = width * 0.9;
    drawCrayon(ctx, path, width * 0.9);
    ctx.restore();
  }
  if (stroke.paint === 'glitter') sprinkle(ctx, path, width);
}
