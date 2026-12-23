# Fairy Castle Coloring

An illuminator's story for a five-year-old on an iPad (a home-screen web app). Castle Larkspur has no book. Audrey, the new illuminator,
grinds real pigments, mixes them, and paints one page for each person in the village. The book is finished when she gives it away.

The look is a medieval illuminated manuscript: bright vellum, burnished gold leaf that catches the light, lapis, vermilion and malachite,
vine borders and marginal snails and rabbits, all drawn in code (no images are downloaded or shipped).

## What is in it

* A title with **Begin**, **Continue** and **New game** (which asks once), a spoken prologue, and six chapters, each in its own place and hour:
  the scriptorium at dawn, the rain garden, the gatehouse at noon, the chapel in late light, the weaver's hall in snow, the bell tower at night.
* **Eighteen designed puzzles**, each isolating one idea: mixing pigments by ratio (with chalk and soot), warm and cool and distance,
  light and shade, fractions as area, mirror and turning symmetry, repeating borders and tessellation, and map colouring with a scarce gold.
  The material shows what is wrong (a sample dot, depth flats that stay stuck, a ruler, fold stripes, a fraying thread, a melting border).
  There is no buzzer, no score, no timer. Every puzzle has at least two answers except the first; all are proved solvable by tests.
* **The Book of Larkspur Hill**: every page she delivers is composed from exactly what she painted, and can be visited at any time.
  Three choices (help Pip, gild the banner or the cover, mend a smudge) show in the world and can be mended later.
* **Free play**: the old colouring shelf with all its pictures, three brush sizes, stickers, a colour key, saved pictures, and the pigments and mixes.
* Hints in three steps (look here, a partial step, show me), Gilda the snail's voice for every line, a grown-ups note on the title.

## Develop

```bash
npm install
npm run dev        # the game, with a small dev hook (window.__fcGo)
npm test           # logic, solvability, save migration, layout, story flow
npm run build      # vite build and the service worker stamp
node docs/tools/verify.mjs   # re-proves every puzzle claim in docs/DESIGN.md
npm run icons      # renders public/favicon.svg into the app icons (needs sharp)
```

`docs/DESIGN.md` is the design document: story bible, every spoken line, the 18 puzzles as data, the art spec and the notes on where the build
changed the design. `docs/tools/` holds the reference colour model, rules, save reader, texture recipes and the verifier; `src/games/fairy-castle-coloring/`
contains their ports (`mix.js`, `rules.js`, `save.js`, `art/textures.js`), checked against the same data by the tests.
`scripts/export-puzzles.mjs` copies the puzzle block and the line table of the design document into `puzzles.js` and `lines.js`.

`scripts/play.mjs` is the acceptance gate's play script: it plays through real pointer input using `window.__sparkleTest`
(`state()`, `rect(name)`, `plan()`, `next()`), which never changes the game.

## Credits

Fonts: MedievalSharp (Wojciech Kalinowski) and Andika (SIL International), both under the SIL Open Font License; the licence texts are in `public/fonts/`.
All pictures and sounds are drawn and made by the program. The voices are made by a computer (Supertonic 3).
