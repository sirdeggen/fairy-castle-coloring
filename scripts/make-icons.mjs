// Renders public/favicon.svg into the app icons: node scripts/make-icons.mjs
// sharp is a devDependency only (nothing ships). In the studio checkout it is found in sparkle-studio/qa.
import fs from 'node:fs';
import path from 'node:path';
import { homedir } from 'node:os';
import { pathToFileURL } from 'node:url';

const root = path.resolve(import.meta.dirname, '..');
async function loadSharp() {
  try { return (await import('sharp')).default; } catch {}
  return (await import(pathToFileURL(path.join(homedir(), 'git/sparkle-studio/qa/node_modules/sharp/dist/index.cjs')).href)).default;
}
const sharp = await loadSharp();
const svg = fs.readFileSync(path.join(root, 'public/favicon.svg'));
const out = (name, buf) => { fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true }); fs.writeFileSync(path.join(root, name), buf); console.log('wrote', name); };
const png = (size) => sharp(svg, { density: Math.ceil((72 * size) / 64) * 2 }).resize(size, size).png().toBuffer();
out('public/apple-touch-icon.png', await png(180));
out('public/icons/icon-192.png', await png(192));
out('public/icons/icon-512.png', await png(512));
// maskable: the art at 80% on a lapis field, so the safe zone keeps it whole
const art = await sharp(svg, { density: 800 }).resize(410, 410).png().toBuffer();
out('public/icons/icon-maskable-512.png', await sharp({ create: { width: 512, height: 512, channels: 4, background: '#1F3FA8' } }).composite([{ input: art, left: 51, top: 51 }]).png().toBuffer());
