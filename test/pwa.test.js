import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const sw = fs.readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
test('every font the service worker requires is shipped', () => {
  const required = [...sw.matchAll(/'(\/fonts\/[^']+)'/g)].map((m) => m[1]); assert.equal(required.length, 3);
  for (const f of required) assert.ok(fs.existsSync(new URL(`../public${f}`, import.meta.url)), f);
  assert.ok(!/fredoka/i.test(sw));
});
test('the licence of each font is shipped with it', () => { for (const f of ['OFL-medievalsharp.txt', 'OFL-andika.txt']) assert.ok(fs.existsSync(new URL(`../public/fonts/${f}`, import.meta.url)), f); });
test('the manifest and the page carry the castle colours and name', () => {
  const m = JSON.parse(fs.readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
  assert.equal(m.name, 'Fairy Castle Coloring'); assert.equal(m.short_name, 'Castle'); assert.equal(m.theme_color, '#1F3FA8'); assert.equal(m.background_color, '#0C1A4A');
  const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8'); assert.ok(html.includes('#1F3FA8') && html.includes('#0C1A4A') && !/F5EFE4|E6D5B8/.test(html));
});
test('no source file draws the old wooden-toy look or reaches for the network', () => {
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));
  for (const f of walk(new URL('../src/games', import.meta.url).pathname).filter((x) => x.endsWith('.js') || x.endsWith('.css'))) { const t = fs.readFileSync(f, 'utf8'); assert.ok(!/matter-js|Fredoka|fetch\(|XMLHttpRequest|https?:\/\/(?!www\.w3\.org)/.test(t), f); }
});
