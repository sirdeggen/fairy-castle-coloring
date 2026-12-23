// Copies the puzzle block and the line table of docs/DESIGN.md into src/games/fairy-castle-coloring/puzzles.js and lines.js.
// Run: node scripts/export-puzzles.mjs   (test/puzzles.test.js and test/lines.test.js fail if the copies drift)
import fs from 'node:fs';
const doc = fs.readFileSync(new URL('../docs/DESIGN.md', import.meta.url), 'utf8');
const between = (a, b) => doc.slice(doc.indexOf(a) + a.length, doc.indexOf(b));
const puzzles = between('<!-- puzzle-data:start -->', '<!-- puzzle-data:end -->').replace(/```json|```/g, '').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
const dir = new URL('../src/games/fairy-castle-coloring/', import.meta.url);
fs.writeFileSync(new URL('puzzles.js', dir), `// Generated from docs/DESIGN.md section 4.8 by scripts/export-puzzles.mjs. Do not edit by hand.\nexport const PUZZLES = [\n${puzzles.map((p) => `  ${JSON.stringify(p)},`).join('\n')}\n];\nexport const PUZZLE_BY_ID = Object.fromEntries(PUZZLES.map((p) => [p.id, p]));\n`);
const rows = between('<!-- lines:start -->', '<!-- lines:end -->').split('\n').filter((l) => l.startsWith('| ') && !l.startsWith('| id ') && !l.startsWith('|---'));
const lines = {};
for (const row of rows) { const [id, who, text, when] = row.split('|').slice(1, 5).map((c) => c.trim()); lines[id] = { who, text, when }; }
fs.writeFileSync(new URL('lines.js', dir), `// Generated from docs/DESIGN.md section 2.8 by scripts/export-puzzles.mjs. Do not edit by hand.\n// who is a speaker id for voice.speak, or '-' for text that is only shown.\nexport const LINES = {\n${Object.entries(lines).map(([id, l]) => `  ${JSON.stringify(id)}: ${JSON.stringify(l)},`).join('\n')}\n};\n`);
console.log(puzzles.length, 'puzzles', Object.keys(lines).length, 'lines');
