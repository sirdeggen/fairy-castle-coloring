# Fairy Castle Coloring: design

Lead design and art direction document. Binding inputs: `sparkle-studio/docs/BIBLE.md` and the `fairy-castle-coloring` brief in `BRIEFS.md`. One strong engineer builds the whole game from this file and `docs/tools/`. Everything is chosen; nothing is left as an option.

The player is Audrey, a very bright five-year-old and early reader, on an iPad (Safari, home-screen PWA), often beside a grown-up. British spelling is used in all words the player sees and hears.

## 0. The game in one page

**Name.** Fairy Castle Coloring (manifest name, title, hub tile "Castle"). The title is lettered into the picture as a gold-leaf banner.

**Pitch.** Castle Larkspur has no book. Audrey is its new illuminator. She makes real pigments, mixes them, and paints one page for each person in the village: a shepherd, a gardener, a gatekeeper, a girl by the chapel, a weaver, a bell-ringer. Each page is built from three things she solved. A snail called Gilda, who lives in the margin of the first page, keeps her company. When the book is finished she gives it away.

**Virtue.** Doing beautiful work with patience, and giving it away. It shows in what she does, never in a lecture: she grinds paint slowly with her own hand, she can redo anything, she chooses to mend a mistake or to give the gold away, and every page is delivered to a person who is glad of it.

**Structure.**

| Ch | Place, hour, weather | Person who asks | The one new idea | Puzzles (difficulty 1 to 10) |
|---|---|---|---|---|
| prologue | the hill and the scriptorium, first light | Mommy, the steward | the job, the tools, Gilda | none (four panels) |
| 1 First Light | scriptorium, dawn, mist at the window, a candle | Hugh, the shepherd | mixing real pigments | p01 (1), p02 (2), p03 (3) |
| 2 The Rain Garden | pigment garden and tool shed, afternoon, warm rain | Bella, the gardener | warm and cool, distance, light and shadow | p04 (3), p05 (4), p06 (5) |
| 3 The Gatehouse | castle gate, noon, bright wind, flags | Daddy, the gatekeeper | fractions, on heraldic shields | p07 (4), p08 (5), p09 (6) |
| 4 The Chapel Window | chapel, late afternoon, low gold light | Mia, who lives by the chapel | symmetry: mirror and turn | p10 (5), p11 (6), p12 (7) |
| 5 The Weaver's Hall | great hall, evening, firelight, first snow outside | Olivia, the weaver | repeating borders and tessellation | p13 (6), p14 (7), p15 (7) |
| 6 The Bell Tower | bell tower and roofs, night, frost, stars | Luke, the bell-ringer | map colouring, "no two neighbours alike" | p16 (8), p17 (9), p18 (10) |
| epilogue The Gift | village green, the next dawn | Tristan brings the cart; everyone | giving it away | none |

18 designed puzzles in 6 chapters, each chapter at a different place, hour and weather. Chapter 1 is within a four-year-old's reach beside a grown-up, chapters 5 and 6 need a bright seven-year-old to think, and p17 and p18 are written to make an adult pause.

**Words used in this file.** *Region*: a shape she can paint. *Recipe*: five drop counts `[V,O,L,C,K]` for vermilion, ochre, lapis, chalk, soot. *Noble paints*: gold `G`, lapis `L`, vermilion `V`, malachite `M`, the four ready paints of chapters 3 to 6. *Leaf*: the vellum page she paints on. *Shell*: the dish where drops are mixed. *Settled*: a region (or a whole puzzle) whose rules hold. *Melt*: the ink line between two regions fading because they look alike. *Control of error*: the material itself shows what is wrong; there is no buzzer, red X, "wrong", score, life or lost progress anywhere.

## 1. Audit of the current build

I built and played the current game at 1024x768 and 768x1024 and read every file in `src/games/fairy-castle-coloring/`. It is a good colouring app and a poor story game. It opens straight on a book of 18 pictures. Its look is the beige wooden toy: a walnut table, peg-doll Audrey, rounded cream buttons, Fredoka type. There is no title, no story, no puzzle, no building and no voice beyond four lines.

**Stays (the engine is sound and tested).**

| Keep | File | Why |
|---|---|---|
| Path parsing, hit testing, region anchors, brush coverage | `geometry.js` (686 lines, `coloring-geometry.test.js`) | Region painting for free play and the shared painter for every puzzle. |
| Page state, undo history, stroke budget, save sanitiser pattern | `logic.js` (`coloring.test.js`) | Free play keeps all its drawing ability. The sanitiser pattern is reused for the new save. |
| Brush canvas | `ink.js` | Three brush sizes, special paints as page-anchored patterns. Re-skinned (section 6.4). |
| 18 outline pages as data | `pages.js`, `pages-more.js`, `art-kit.js` | Become the Colouring Shelf of free play (section 5.2), so every old picture still opens. Re-inked, faces simplified to ink dots. |
| Bucket, brushes S/M/L, undo, stickers, "show a part" wand, magic dots | `game.js` | "Keep all present drawing ability." Re-labelled with icon and word, re-drawn. Dots become the "colour key". |
| Ghost-click guard | `press.js`, `bindPress` | Fixes real iPad double-tap trouble. Unchanged. |
| Voice plumbing | `tones.js` uses `createVoice` | Kept, rewritten as `score.js` with the new lines and tones. |

**Goes.**

| Remove | Why |
|---|---|
| Beige wood look: `kit/wood.js`, `kit/physics.js`, `table.js`, `art/friends.js`, `matter-js` (the only runtime dependency), Fredoka and `public/fonts/fredoka-700.woff2` | Peg people and walnut table are the look we are leaving. The physics table is decoration only. |
| `test/kit-wood.test.js`, `test/kit-physics.test.js` | Dead tests for dead code. |
| Droplet pips and the finished-picture star (`fc-pips`, `pipsFor`, `settleDone` as a reward) | Stars and progress ratings are forbidden. |
| Locked magic paints behind gift icons (`GIFT`, `magicUnlocked`, `fc-gift`, wiggle and "locked" tone) | Locked-thing teasing. All paints are open from the first minute. `magicUnlocked` and its tests go. |
| "Ta-da!" party with 140 confetti particles | Confetti storms. Replaced by a quiet "Keep it" that puts the picture on the shelf, with at most 24 slow gold dust motes. |
| Opening directly on a picture book | There was no title. A proper title scene is added (section 6.5). |
| Cream rounded buttons, wooden tool tiles, `PIP_COLORS`, the `HOME` icon in a cream tile | One look per game. New seals and plaques (section 6.7). |
| The 4-line `LINES` list | Replaced by the full line table of section 2. |

**Changes.**

| Change | Why |
|---|---|
| Colouring is free play, not the game. The game is the story with 18 puzzles. | Bible: story in chapters, designed puzzles, something she builds. |
| Fill values become pot ids or mix recipes. | Real pigments, mixing. Old ids stay valid (section 8). |
| Save payload gets a version and a story part. Same key. | Bible: keep the key, version it, sanitise old saves. |
| `meta.js`, `favicon.svg`, manifest, `index.html`, icons script, README | Bible "Update" list (section 6.12). |
| `main.js` starts through `whenStyled` and `ready.js` | Start guard. |

**Audit against the Montessori rules.**

| Rule | Today | New |
|---|---|---|
| Self-chosen work | She may pick any page, any time. Good. | Free play stays open from the first minute. The story is chosen by Begin or Continue. |
| One difficulty at a time | None isolated: colour, brush, sticker all at once. | Each puzzle isolates one new idea (table in section 4). |
| Concrete before abstract | Colours are chosen from a list. | Pigments are stone and earth she grinds, drops she counts, shells she mixes in, flats she slides apart, a page she folds. |
| Control of error in the material | None, because nothing can be wrong. | Each kind of puzzle has its own: sample dot, depth flats, melting lines, fraction ruler, fold stripes, fraying thread (section 3.6). |
| No buzzer, X, lives, lost progress | Good. | Kept. Undo everywhere, nothing is ever locked, nothing is lost. |

**Audit against the calm rules.** No timers, streaks, daily rewards, random rewards, currencies, stars, scores, leaderboards, confetti, notifications or autoplay anywhere. The next chapter never starts by itself. After three chapters in one sitting Gilda offers one soft pause (section 2.6). The only counted resource is the gold pot in p18, and it is a rule of the puzzle, not a currency.

## 2. Story bible

### 2.1 The people

All voices come from `src/voice/speakers.js`. Names, pronouns and hair come from `src/cast.js`. No personal details about real people are added: each person gets only a trade and a manner.

| Who | Cast id | Trade | Voice | Manner |
|---|---|---|---|---|
| Gilda the snail | none | lives in the margin of page one, teacher | the narrator: new entry `'fairy-castle-coloring': { voice: 'F3', speed: 0.78, pitch: 1 }` in `NARRATORS` | slow, dry, kind, a little witty |
| Pip the rabbit | none | carries the finished pages | silent: ear and nose acting only | eager, clumsy, sorry quickly |
| Audrey | `audrey` | the new illuminator | never speaks aloud; she is the player | |
| Mommy | `mommy` | steward of the castle, keeps the keys | `CAST_VOICES.mommy` | calm, brisk |
| Hugh | `hugh` | shepherd | `CAST_VOICES.hugh` | shy, up before dawn |
| Bella | `bella` | gardener | `CAST_VOICES.bella` | practical, cheerful |
| Daddy | `daddy` | gatekeeper | `CAST_VOICES.daddy` | proud of the gate |
| Mia | `mia` | lives by the chapel, looks after its candles | `CAST_VOICES.mia` | thoughtful |
| Olivia | `olivia` | weaver | `CAST_VOICES.olivia` | exact, warm |
| Luke | `luke` | bell-ringer | `CAST_VOICES.luke` | quiet, loves the night |
| Tristan | `tristan` | miller's boy, drives the cart | `CAST_VOICES.tristan` | cheerful |

Place names: Castle Larkspur on Larkspur Hill. The book is "The Book of Larkspur Hill".

### 2.2 Prologue: A Book for Everyone

Four full-screen illustrated panels, each with a Next plaque (84 px) and a Skip seal. Voice reads each line when its panel appears; tapping the text or the speaker repeats it.

1. *The castle.* Castle Larkspur on its green hill at first light, mist in the valley, no book anywhere in the picture. Lines `pr.1`, `pr.2`.
2. *The key.* Mommy and Audrey on the stair, Mommy holding out a quill and a key. Lines `pr.3`, `pr.4`.
3. *The scriptorium.* The empty desk: pots, a shell, a candle, a blank leaf. Lines `pr.5`, `pr.6`.
4. *The margin.* A gold snail shell on the edge of the leaf; Gilda's eyestalks rise. Lines `pr.7`, `pr.8`, `pr.9`.

### 2.3 Chapter flow (the same for all six)

1. **Chapter card** (4 s, or tap): place and hour painted full-bleed, the title lettered on a gold ribbon, the line `cN.card`.
2. **Arrival**: the person arrives or is found, asks for a page (`cN.intro1`, `cN.intro2`).
3. **Ritual** (only when a new pigment arrives, first time only, skippable): grind, beat gold, or catch soot (section 3.8).
4. **Three puzzles**. Each puzzle has an ask line, a few event lines that fire once, and a done line. Each puzzle makes one *element* of the page (a border, an initial, a miniature, a banner, a shield, a window, a floor, a map). The element is kept exactly as she painted it.
5. **Choice** (chapters 2, 3 and 5 only): a real, safe choice (section 2.5). `spill` comes in the middle of chapter 2, straight after p05, before p06; `gold` comes after p09 and `smudge` after p15, both before the gift, because the gift scene shows their result.
6. **Gift scene**: Pip carries the page to the person, the person speaks (the line depends on the choice), the page is bound into the book with "For <name>" lettered on it.
7. **Resting scene**: quiet picture of the finished page on the lectern, the person, Gilda and Pip. Three equal plaques: **Stay and look**, **Next chapter**, **Free play**. Nothing starts by itself.

### 2.4 How the virtue shows in play

* *Patience.* Pigments are made by hand, slowly (rituals). Mixing is drop by drop; nothing is rushed or timed. Gilda: "Slowly is a speed too."
* *Beautiful work.* Every puzzle can be done many ways and every region can be repainted. After a puzzle is settled she may press **Try another way** (puzzles with 2 or more solutions) and her new answer replaces the page element. Her own solution is what appears in the book.
* *Giving it away.* Every chapter ends with a delivery to a person who is glad. Chapter 3 asks whether the scarce gold goes to Daddy's banner or to her own cover. The ending is not a prize: she gives the book away.
* *Mending.* A spilled pot, a smudge, a banner left plain: each can be mended later, and mending is rewarded with a small true gesture, not points.

### 2.5 The three choices

Equal-weight picture plaques, each with a voiced question. Either answer is kind or fair; neither is "wrong", and any can be mended later in the Book.

| Id | After | Question | A | B | World shows | Mend |
|---|---|---|---|---|---|---|
| `spill` | p05 | Pip spilled the ochre. | **Help Pip**: sweep the yellow powder back into the pot with a finger (8 s, tactile). | **Paint on**: Pip scoops it alone while she works. | Helped: a marginal drawing of Audrey and Pip scooping together appears in Bella's page. Left: Pip's yellow paw prints cross the margin of Bella's page. | In the Book, tap the paw prints: Audrey says thank you, the prints turn into the helping drawing. |
| `gold` | p09, before the gift | One leaf of gold leaf is left. The gate banner is p09's banner. Gild the banner or the book's cover? | **Gild the banner** | **Gild the cover** | Banner: Daddy's p09 banner is laid with leaf gold (gold tile, relief, glint) and the cover is lapis with plain ochre lettering and a small gold corner. Cover: the cover is full leaf gold and Daddy's p09 banner keeps its shell-gold paint, plain yellow. | From chapter 5 on, Gilda finds one more leaf: in the Book, tap the plain banner and gild it. |
| `smudge` | p15 | Her thumb smudged one corner of Olivia's page. | **Mend it**: tap the smudge, a tiny gold flower grows over it. | **Leave it** | Mended: gold flower in the corner. Left: the smudge stays, a small thumb mark. | In the Book, tap the smudge any time and mend it. |

**Which gold is which.** Inside puzzles gold means *shell gold*, powdered gold painted like ink (the scraps left from beating the leaf, line `c3.rit5`): a warm, flat `#D9A93A` with a soft sheen gradient and no seams, no relief and no glint. *Leaf gold* (the baked gold tile with seams, relief and the moving glint) appears only in scenery and ornament (frames, initials, seals, the banner pole) and in the one thing she gilds in the `gold` choice. So the p07, p08 and p09 gold regions are shell gold when she paints them, and the gate banner (p09) turns to leaf gold only if she gilds it. In the Book Daddy's page shows p07 and p08 as painted and p09 in whichever state the choice left it.

Each choice is stored in `choices` (section 8). The choice plaques are at least 84 px high, side by side (landscape) or stacked (portrait).

### 2.6 One soft pause

After chapter 3 is finished in one sitting, and only then, once: the resting scene shows Gilda yawning and says `pz.1`. The three plaques are the same (**Stay and look**, **Next chapter**, **Free play**) plus nothing else. "In one sitting" means in this page load. Choosing Next chapter works at once. It is never shown again until the page is reloaded and three more chapters are done.

### 2.7 Ending: The Gift

Dawn again, mirroring chapter 1: the village green below the castle in pink-gold light. The book lies bound on a lectern, gold clasps shut. Tristan arrives with the cart. Mommy asks whose book it is. Plaques: **One last look** (turn the pages, nothing else), **Give the book**, **Free play**. Giving: Pip and Tristan carry it; everyone arrives on the green; each finds their page and says one short line (`ep.hugh` to `ep.tristan`); the last page, the colophon, is lettered "Made by Audrey, and given away." The scene ends at the Library (section 5.1) with the book open on the colophon. Nothing follows.

### 2.8 Every line

The table below is the complete spoken and shown text of the game. Every line is spoken by `createVoice` as well as shown (tap the text or the speaker to repeat). `who` is the speaker id for `voice.speak(text, { who })`: `narrator` is Gilda; `-` marks text that is only shown (titles, lettering, captions), never spoken. Facts carry a check in section 2.9. The pot fact cards (`f.*`), the chapter titles and subtitles (`t.*`, `bk.cN`), the Book lettering (`bk.*`) and the title banner are in the table too, so the lint sees every word. A script (`docs/tools/verify.mjs`) reads this table: no line may exceed 12 words or contain an ellipsis, ids are unique. Labels (button words, pot names) are not lines; they are listed in section 6.7.

<!-- lines:start -->
| id | who | text | when |
|---|---|---|---|
| pr.1 | narrator | Castle Larkspur sat on a green hill. It had no book. | prologue panel 1 |
| pr.2 | mommy | I keep the castle keys. I have a job for Audrey. | panel 1 |
| pr.3 | mommy | Audrey, you are our new illuminator. | panel 2 |
| pr.4 | mommy | Make a book for the village. One page for each person. | panel 2 |
| pr.5 | narrator | An illuminator paints with gold and colour. | panel 3 |
| pr.6 | narrator | Her pages seem to light up. | panel 3 |
| pr.7 | narrator | I am Gilda. I live in the margin of the first page. | panel 4 |
| pr.8 | narrator | Beautiful work takes patience. Slowly is a speed too. | panel 4 |
| pr.9 | narrator | And a book is not finished until it is given away. | panel 4 |
| c1.card | narrator | Chapter one. First light. | chapter card |
| c1.intro1 | narrator | Mist lay on the hills. The candle was nearly out. | arrival |
| c1.intro2 | narrator | Hugh the shepherd climbed up before his sheep woke. | arrival |
| c1.intro3 | hugh | Please, a page for my sheep, and for the dawn. | arrival |
| c1.rit1 | narrator | Paint begins as stone. Grind the blue stone round and round. | lapis ritual start |
| c1.rit2 | narrator | That is lapis lazuli. Ultramarine means from beyond the sea. | lapis ritual end |
| c1.rit3 | narrator | Red and yellow are made the same way. Chalk makes pale. | after lapis |
| p01.ask | narrator | Hugh wants a banner. Tap a pot, then tap a band. | p01 start |
| t.drag | narrator | You can also drag the brush to the shape. | p01, after her first tap-paint |
| p01.done | narrator | The banner is bright. Hugh will like it. | p01 settled |
| p02.ask | narrator | Hugh wants the dawn. Match each little colour sample. | p02 start |
| p02.shell | narrator | Tap a pot to drop paint in the shell. Mix there. | p02, shell appears |
| p02.shell2 | narrator | Tap the shell to fill your brush. Then tap the shape. | p02, after her first drop |
| e.green | narrator | Blue and yellow make green. | first time a green mix is made |
| e.orange | narrator | Red and yellow make orange. | first orange |
| e.violet | narrator | Red and blue make violet. | first violet |
| e.brown | narrator | Red, yellow and blue together make brown. | first brown |
| e.tint | narrator | Chalk makes any colour paler. | first chalk drop |
| e.shade | narrator | Soot makes a colour darker. Use only a drop. | first soot drop |
| p02.done | narrator | The hills are green and the sky is pale. | p02 settled |
| p03.ask | narrator | Five colours for Hugh's sheep. Read each sample, then mix it. | p03 start |
| p03.done | narrator | The sheep are cream and the dawn is pink. | p03 settled |
| c1.give1 | narrator | Pip carried the page across the room to Hugh. | gift |
| c1.hugh | hugh | That is my hill! And my sheep! | gift |
| c1.rest | narrator | One page given. Stay and look, or go on. | rest |
| c2.card | narrator | Chapter two. The rain garden. | chapter card |
| c2.intro1 | narrator | Warm rain fell on the garden. The paint pots stayed dry. | arrival |
| c2.intro2 | bella | My garden goes back and back. Can you paint how far? | arrival |
| c2.rit1 | narrator | Hold the dish over the flame. Soot is black paint. | soot ritual |
| c2.rit2 | narrator | Soot makes colours darker. Use only a drop. | soot ritual end |
| p04.ask | narrator | Far things look cooler and paler. Paint three steps of distance. | p04 start |
| p04.tags | narrator | The snowflake wants cool. | p04 start, after the ask |
| p05.tags | narrator | The flame wants warm. The snowflake wants cool. | p05 start, after the ask |
| e.depth | narrator | Warm colours come forward. Cool colours go back. | first time two layers separate |
| p04.done | narrator | The hills are far away now. | p04 settled |
| p05.spill | narrator | Pip knocked over the ochre. He is very sorry. | p05 start |
| p05.ask | narrator | The ochre is spilled. Make five steps of distance without it. | p05 start |
| p05.done | narrator | The garden goes back and back. | p05 settled |
| c2.q | narrator | Pip is sorry about the ochre. What will you do? | choice spill |
| c2.sweep | narrator | Sweep the powder into the pot with your finger. | spill, helped, before the scoop |
| c2.help | narrator | Together they scooped it back. Pip's paws turned yellow. | spill, helped |
| c2.left | narrator | Pip scooped it alone. His paws turned very yellow. | spill, left |
| c2.offer | narrator | Pip still feels bad about the ochre. Thank him? | Book, page for Bella, after Paint on |
| c2.thanks | narrator | Audrey thanked Pip. His ears stood up. | spill, mended |
| p06.ask | narrator | Bella's crates stand in lantern light. Paint three tones on each. | p06 start |
| p06.idea | narrator | Light makes three tones. Shadows lean cool. | first time a box has all three faces |
| p06.done | narrator | The crates look solid, and the light looks warm. | p06 settled |
| c2.give1 | narrator | Pip carried the page to Bella, between the raindrops. | gift |
| c2.bella | bella | Now my garden goes on for ever. | gift |
| c2.rest | narrator | Two pages given. The rain is easing. | rest |
| c3.card | narrator | Chapter three. The gatehouse. | chapter card |
| c3.intro1 | narrator | Flags snapped in the wind above the gate. | arrival |
| c3.intro2 | daddy | The gate banner has faded. Could you paint a new one? | arrival |
| c3.herald | narrator | Heralds have their own names. Gold is or. Red is gules. | arrival |
| c3.herald2 | narrator | Blue is azure. Green is vert. | after c3.herald |
| c3.rit1 | narrator | Now the green stone. Grind it round and round. | malachite ritual |
| c3.rit2 | narrator | Malachite is a green stone full of copper. | malachite ritual end |
| c3.rit3 | narrator | Tap, tap, tap. Gold spreads thin as a petal. | gold ritual |
| c3.rit4 | narrator | Rub it gently with the stone. Watch it shine. | gold ritual end |
| c3.rit5 | narrator | The scraps become shell gold, for painting. | after the gold ritual |
| p07.ask | daddy | Half gold, a quarter blue, a quarter red. | p07 start |
| e.half | narrator | Two quarters make a half. | first time gold covers two quarters |
| p07.done | narrator | The banner is half gold and quite grand. | p07 settled |
| p08.ask | daddy | Half gold. A quarter blue. One eighth green, one eighth red. | p08 start |
| e.eighths | narrator | Four eighths make a half. | first time gold covers four eighths |
| p08.done | narrator | Every eighth is in its place. | p08 settled |
| p09.ask | daddy | Gold three eighths. Blue one third. Red one quarter. One square green. | p09 start |
| p09.tip | narrator | Count the squares. A half need not be one piece. | p09 start, after the ask |
| p09.done | narrator | Every piece has found its paint. | p09 settled |
| c3.q0 | narrator | The gate banner is ready. So is one leaf of gold. | choice gold, before the question |
| c3.q | narrator | Gold enough for one. Daddy's banner, or the book's cover? | choice gold |
| c3.gave | narrator | The gate banner shone in the sun. | gold, banner |
| c3.kept | narrator | The cover shone. The banner stayed plain yellow. | gold, cover |
| c3.daddy.a | daddy | It is the finest banner on the hill! | gift, banner |
| c3.daddy.b | daddy | Yellow is cheerful too. | gift, cover |
| c3.mend | narrator | Gilda found one more leaf of gold. Gild the banner? | Book, from chapter 5 |
| c3.mended | daddy | Now it is the finest on the hill! | gold, mended |
| c3.give1 | narrator | Pip carried the page up to the gatehouse. | gift |
| c3.rest | narrator | Three pages given. The wind is dropping. | rest |
| pz.1 | narrator | Three pages are given. Shall we rest our eyes? | the one soft pause |
| c4.card | narrator | Chapter four. The chapel window. | chapter card |
| c4.intro1 | narrator | Gold light slanted across the chapel floor. | arrival |
| c4.intro2 | mia | Our round window lost its glass. Can you paint it back? | arrival |
| c4.rose | narrator | A round window with petals of glass is a rose window. | arrival |
| p10.ask | mia | Paint the other half to match. Fold the page to check. | p10 start |
| p10.use | narrator | Use all four paints somewhere. | p10 start, after the ask |
| p10.fold | narrator | Where colours do not match, you see stripes. | first fold |
| p10.idea | narrator | A mirror line makes two halves alike. | p10 settled |
| p10.done | narrator | Both halves match. The fold shows no stripes. | p10 settled |
| p11.ask | mia | Two mirror lines this time. Paint all four corners alike. | p11 start |
| p11.use | narrator | Use all four paints again. | p11 start, after the ask |
| p11.done | narrator | All four corners match. | p11 settled |
| p12.ask | mia | Make it look the same turned a third of the way round. | p12 start |
| p12.ask2 | mia | It must look the same flipped, too. | p12 start, after the ask |
| p12.use | narrator | Use all four paints in the window. | p12 start, after the ask |
| p12.turn | narrator | Turn the ghost window. Stripes show where it does not match. | first Turn |
| p12.done | narrator | The window turns and flips, and never changes. | p12 settled |
| c4.give1 | narrator | Pip carried the page down to the chapel. | gift |
| c4.mia | mia | Now the light comes in as petals. | gift |
| c4.rest | narrator | Four pages given. The light is turning amber. | rest |
| c5.card | narrator | Chapter five. The weaver's hall. | chapter card |
| c5.intro1 | narrator | Snow began to fall. The hall glowed by firelight. | arrival |
| c5.intro2 | olivia | I need borders for my cloth, and a new floor. | arrival |
| c5.tile1 | narrator | Which tiles fit with no gaps? Try them on the floor. | tile box start |
| c5.tile2 | narrator | Squares fit. Triangles fit. Hexagons fit. | after each of the three has been tried |
| c5.tile3 | narrator | Circles leave gaps. | first circle stamped |
| c5.tile4 | narrator | Regular pentagons leave gaps. | first pentagon stamped |
| c5.bees | narrator | Bees build with hexagons. They leave no gaps. | after the three fitting tiles |
| p13.ask | olivia | Continue my border. One unit repeats at least twice. | p13 start |
| p13.use | narrator | Use at least three paints. | p13 start, after the ask |
| p13.two | narrator | There is another way too. Can you find it? | p13 settled, offered once |
| p13.done | narrator | The border repeats all the way along. | p13 settled |
| p14.ask | olivia | Join the border up. The unit repeats three times or more. | p14 start |
| p14.use | narrator | Use at least three paints. | p14 start, after the ask |
| p14.idea | narrator | The unit must fit a whole number of times around. | after her first frayed seam |
| p14.done | narrator | It joins up where it began. | p14 settled |
| p15.ask | olivia | Three paints. No two touching hexagons the same. | p15 start |
| p15.idea | narrator | The colours make a pattern that repeats. | p15 settled |
| p15.done | narrator | The floor is done. No gaps, and no two alike. | p15 settled |
| c5.q | narrator | Your thumb smudged one corner. Mend it, or leave it? | choice smudge |
| c5.offer | narrator | The smudge is still there. Mend it with gold? | Book, page for Olivia, after Leave it |
| c5.mended | narrator | A tiny gold flower hides the smudge. | smudge, mended |
| c5.left | narrator | The smudge stays, a small mark of your thumb. | smudge, left |
| c5.give1 | narrator | Pip carried the page through the snow to Olivia. | gift |
| c5.olivia | olivia | Warm feet and a handsome hall. Thank you. | gift |
| c5.rest | narrator | Five pages given. Snow lay on the sill. | rest |
| c6.card | narrator | Chapter six. The bell tower. | chapter card |
| c6.intro1 | narrator | Frost lay on the roofs. Stars hung over Larkspur Hill. | arrival |
| c6.intro2 | luke | I ring the bell at night. I need a map. | arrival |
| c6.rule | narrator | A map is the same, with crooked fields. | arrival |
| c6.four | narrator | Four paints are enough for any flat map. | arrival, after c6.rule |
| p16.ask | luke | Three paints for nine fields. Touching fields must differ. | p16 start |
| p16.melt | narrator | Same colours melt together. The border is lost. | first melted border |
| p16.tip | narrator | Think ahead before you paint. | p16 start, after the ask |
| p16.done | narrator | Nine fields, three paints, and every border shows. | p16 settled |
| p17.ask | luke | The Priory has five fields round it. Gold for one land only. | p17 start |
| p17.four | narrator | Perhaps one land needs the gold. | p17, idle with melted borders and the gold not yet used |
| p17.done | narrator | Four paints, one gold, and every border shows. | p17 settled |
| p18.ask | luke | The last map. Gold is scarce: only three lands may have it. | p18 start |
| p18.supply | narrator | The gold pot shows how much is left. | p18 start, after the ask |
| p18.done | narrator | The whole valley is on the map. | p18 settled |
| c6.give1 | narrator | Pip carried the map up the tower stairs. | gift |
| c6.luke | luke | Now I can find every road in the dark. | gift |
| c6.rest | narrator | Six pages given. One thing is left. | rest |
| ep.1 | narrator | Dawn came again. The book was bound with gold clasps. | epilogue |
| ep.2 | tristan | I have the cart. Where shall we take it? | epilogue |
| ep.3 | mommy | Whose book is it, Audrey? | epilogue, before the plaques |
| ep.4 | narrator | Everyone came to the green. Each found their page. | give the book |
| ep.hugh | hugh | My sheep! | give the book |
| ep.bella | bella | My garden! | give the book |
| ep.daddy | daddy | My gate! | give the book |
| ep.mia | mia | My window! | give the book |
| ep.olivia | olivia | My floor! | give the book |
| ep.luke | luke | My map! | give the book |
| ep.tristan | tristan | And my cart ride! | give the book |
| ep.5 | narrator | A book is not finished until it is given away. | give the book |
| ep.6 | narrator | The last page says: made by Audrey, and given away. | give the book |
| h.1 | narrator | Look at the glowing part. | hint level 1 |
| h.2.pot | narrator | Tap this pot. | hint level 2, a puzzle with no shell (p01) |
| h.2.match | narrator | Try a drop of this pot. | hint level 2, match |
| h.2.recede | narrator | This one wants to sit farther back. | hint level 2, recede |
| h.2.shade | narrator | This face wants this tone. | hint level 2, shade |
| h.2.fraction | narrator | This piece wants this paint. | hint level 2, fraction |
| h.2.symmetry | narrator | Its twin on the other side is this colour. | hint level 2, symmetry |
| h.2.period | narrator | The border goes on with this paint. | hint level 2, period |
| h.2.proper | narrator | Its neighbours already use the other paints. | hint level 2, proper |
| h.3 | narrator | Let me do this one. | hint level 3 |
| h.b1 | narrator | Something you painted is in the way. | blocked, level 1 |
| h.b3 | narrator | Let us lift it and try again. | blocked, level 3 |
| m.light | narrator | The sample is lighter. | match, asked for help, too dark |
| m.dark | narrator | The sample is darker. | match, asked for help, too light |
| m.warm | narrator | The sample is warmer. | match, asked for help, too cool |
| m.cool | narrator | The sample is cooler. | match, asked for help, too warm |
| n.ask | narrator | Start again? The Book empties. Free pictures stay. | New game card |
| fp.mix | narrator | Drop paint in the shell. Tap the shell again to paint. | first tap of a shell in free play |
| r.grind | narrator | Grind it round and round. | ritual for vermilion, ochre and chalk: start |
| r.done | narrator | A fine powder, ready for the pot. | the same, finished |
| fp.1 | narrator | Any colour you like. The leaf is yours. | free play opens |
| fp.keep | narrator | Kept on the shelf. | free play, Keep |
| u.undo | narrator | Undone. Nothing is lost. | first Undo |
| f.lapis.1 | narrator | Lapis lazuli is a deep blue stone from far mountains. | lapis pot card |
| f.lapis.2 | narrator | Long ago it cost as much as gold. | lapis pot card |
| f.verm.1 | narrator | Vermilion is made from a red mineral called cinnabar. | vermilion pot card |
| f.verm.2 | narrator | Ground fine, it makes the brightest red. | vermilion pot card |
| f.ochre.1 | narrator | Ochre is earth coloured yellow by rust. | ochre pot card |
| f.ochre.2 | narrator | People have painted with it for thousands of years. | ochre pot card |
| f.chalk.1 | narrator | Chalk is soft white rock from old seas. | chalk pot card |
| f.chalk.2 | narrator | A little chalk makes any colour paler. | chalk pot card |
| f.soot.1 | narrator | Soot from a candle flame makes black paint. | soot pot card |
| f.soot.2 | narrator | It is strong, so use only a drop. | soot pot card |
| f.mal.1 | narrator | Malachite is a green stone full of copper. | malachite pot card |
| f.mal.2 | narrator | Ground fine, it makes a deep green. | malachite pot card |
| f.gold.1 | narrator | Gold is beaten into leaves thin enough to see through. | gold pot card |
| f.gold.2 | narrator | A smooth stone polishes it until it shines. | gold pot card |
| f.shell.1 | narrator | Shell gold is gold ground to powder, kept in a shell. | gold pot card, after the leaf lines |
| f.shell.2 | narrator | It paints like ink. Leaf gold is laid on and polished. | gold pot card |
| bk.cover | - | The Book of Larkspur Hill | cover lettering |
| bk.colophon | - | Made by Audrey, and given away. | colophon lettering |
| bk.c1 | - | The hill, at dawn | chapter card subtitle; page caption |
| bk.c2 | - | The rain garden, in the afternoon | chapter card subtitle; page caption |
| bk.c3 | - | The gatehouse, at noon | chapter card subtitle; page caption |
| bk.c4 | - | The chapel, in late light | chapter card subtitle; page caption |
| bk.c5 | - | The weaver's hall, at evening | chapter card subtitle; page caption |
| bk.c6 | - | The bell tower, at night | chapter card subtitle; page caption |
| bk.for.hugh | - | For Hugh | page 1 lettering |
| bk.for.bella | - | For Bella | page 2 lettering |
| bk.for.daddy | - | For Daddy | page 3 lettering |
| bk.for.mia | - | For Mia | page 4 lettering |
| bk.for.olivia | - | For Olivia | page 5 lettering |
| bk.for.luke | - | For Luke | page 6 lettering |
| t.c1 | - | First Light | chapter card title |
| t.c2 | - | The Rain Garden | chapter card title |
| t.c3 | - | The Gatehouse | chapter card title |
| t.c4 | - | The Chapel Window | chapter card title |
| t.c5 | - | The Weaver's Hall | chapter card title |
| t.c6 | - | The Bell Tower | chapter card title |
| t.ep | - | The Gift | epilogue card title |
| t.title1 | - | Fairy Castle | title banner |
| t.title2 | - | Coloring | title banner |
<!-- lines:end -->

**Lint note (from `verify.mjs`):** the report in section 4.9 gives the line count, the longest line, and the speaker list.

### 2.9 Facts taught and how each was checked

Every claim the game makes. Anything I could not confirm was cut.

| Where | Claim (wording used) | Check |
|---|---|---|
| fact card lapis | deep blue stone from far mountains | Lapis lazuli for medieval ultramarine came from the mines of Badakhshan, Afghanistan. True. |
| `c1.rit2`, lapis card | "Ultramarine means from beyond the sea" | Latin *ultramarinus*, brought across the sea from Asia. True. |
| lapis card | "Long ago it cost as much as gold" | Ultramarine was often priced at or above gold by weight in medieval and Renaissance contracts. True ("as much as" is safe). |
| vermilion card | made from the red mineral cinnabar | True. |
| ochre card | earth coloured yellow by rust, painted with for thousands of years | Ochre is iron oxide clay; ochre use is tens of thousands of years old. True. |
| chalk card | soft white rock from old seas | Chalk is a marine limestone. True. |
| soot, `c2.rit1` | soot from a flame is black paint | Lamp black. True. |
| malachite, `c3.rit2` | green stone full of copper | Copper carbonate hydroxide. True. |
| gold card, `c3.rit3` | gold leaf is beaten thin enough to see through; thin as a petal | Gold leaf is about 0.1 micrometre and translucent. True. |
| `c3.rit4` | rub gently with a smooth stone to make it shine | Burnishing with agate or a polished stone. True. |
| `pr.5` | an illuminator paints with gold and colour | Illuminated manuscripts. True. |
| `e.green`, `e.orange`, `e.violet`, `e.brown` | blue+yellow=green, red+yellow=orange, red+blue=violet, all three=brown | Subtractive pigment mixing with red, yellow and blue pigments. True (and the mixing model of section 3.2 follows it). |
| `e.tint`, `e.shade` | chalk makes paler; soot makes darker | True. |
| `e.depth`, `p04.ask` | far things look cooler and paler; warm colours come forward | Atmospheric perspective: air scatters blue light. True. |
| `p06.idea` | light makes three tones; shadows lean cool | A cube lit from one side shows three values. In warm light (a lantern) the shadow side reads cooler, a long-standing painters' observation (the cooler shadow is the clause the puzzle enforces). Stated as a painter's lesson, not as physics. |
| `c3.rit5`, `f.shell.1`, `f.shell.2` | scraps of gold become shell gold, gold ground to powder and kept in a shell, painted like ink; leaf gold is laid on and polished | Shell gold (powdered gold in a mussel shell with gum) and burnished leaf gold are the two medieval gold techniques. True. |
| `c3.herald`, `c3.herald2` | or = gold, gules = red, azure = blue, vert = green | Heraldic tinctures. True. |
| `e.half`, `e.eighths` | two quarters = a half; four eighths = a half | True. |
| `c4.rose` | a round window with petals of glass is a rose window | True. |
| p10 to p12 | mirror line; same when turned a third of the way round | Reflection and rotation symmetry of order 3. True. |
| `c5.tile2` | squares, triangles, hexagons fit with no gaps | Regular polygons that tile the plane. True. |
| `c5.tile3`, `c5.tile4` | circles leave gaps; regular pentagons leave gaps | Regular pentagons (equal sides and equal corners) do not tile. True; some irregular pentagons do, which is why the line says "regular". |
| `c5.bees` | bees build with hexagons, no gaps | Honeycomb cells are hexagonal. True. |
| `p14.idea` | the unit must fit a whole number of times around | Period divides the ring length. True. |
| `c6.rule`, `c6.four` | crooked fields, same rule; four paints are enough for any flat map | Four colour theorem. True. |
| `p17` | some maps cannot be done with three paints | A land with an odd ring of five neighbours needs four paints. `verify.mjs` proves the fewest paints for p17 is 4. |
| grown-ups note | scribes ruled faint lines; vellum is calf skin | True. Used only in the note. |

## 3. Core interaction

### 3.1 The desk

Every puzzle happens at one desk: the **leaf** (vellum page with the puzzle painted on it) in the middle, the **shelf** of pigment pots to one side (below in portrait), up to three **shells** for mixing, and the person's request in a **scroll** at the foot. A brush is the only tool. Hands-on first: a pot is something she taps or drags from, a drop is something she can count and pick back out, a region is something she brushes.

Layout rules (sizes in CSS px at 1024x768; they scale with the stage, minimums are hard):

* **The scriptorium (round 2).** The desk is a wooden writing desk, the same in every chapter but in that hour's wood and light. The top 104 px is clean wall for the seals; the view of the chapter shows in a tall window over Audrey and two low windows in the clear middle of the wall (portrait: the wall carries a gilded rail and pennants). The leaf is pinned to a darker slanted board with brass pins. The pots stand in a lapis-lined wooden **tray** as big as the pots (rows of three), the shells in a second small tray; the rest of the right-hand desk holds loose vellum, a scroll, an inkwell with two quills and the chapter's own trinket (rain jar, sand shaker, dividers, a spool of thread; a lit candle in chapters 1 and 6). Gilda sits at the desk edge, nothing covers her. `art/scriptorium.js` draws all of it.
* Home seal: top-left, 84 px, always, with the word "Home".
* Top-right row of seals, 64 px minimum with a word under each: **Hint**, **Undo**, **Book** (opens the Library), and on mixing puzzles **Clean** (empty the active shell).
* Leaf: a square or 4:3 board in a box of **584 x 544 px landscape and 676 x 552 px portrait** (at 1024x768 and 768x1024; other sizes scale these), centred, framed by the vine border (section 6.7). `verify.mjs` fits every puzzle board into those two boxes and reports the smallest paintable region (4.9); every one is at least 64 px in both.
* Shelf: pots are 72 px circles, laid out three to a row. Under each pot hangs its **name tag**, 88 px wide and 64 px tall (name in Andika 700, 16 px), and the tag is the button that opens the pot's fact card; nothing overlaps the pot. A row is therefore 136 px tall, and the free-play shelf (seven pots, three rows) fits the 522 px shelf with the three 80 px shells beneath. Shells are 80 px.
* Scroll: Andika 24 px, speaker seal 64 px at its left; the line is never cut or ellipsised (the longest line by characters is `p09.ask`, 70; the scroll grows upward to four lines at 390 px wide; test it at every viewport).
* Safe-area insets respected on all four sides. No page scrolling. Targets are 64 px or more on every iPad size (84 for Home, Next and the main plaques). On a phone 390 px wide the same layout stacks like portrait and targets may shrink to 56 px at the very smallest; the bible asks only that the game be usable there.

### 3.2 Pigments and mixing (chapters 1 and 2, free play)

Pots hold real pigments: vermilion `V`, ochre `O`, lapis `L`, chalk `C`, soot `K`. A **drop** is one tap on a pot with a shell active. A shell holds 8 drops. The mixture's colour depends on the **ratio**, not on the number of drops: two vermilion and two ochre is the same orange as one and one (so a single drop of each is enough, and more drops only matter for lightness and darkness balance). The reference implementation is `docs/tools/colour.mjs`; `mix.js` is a straight port.

* Pigment part: let `np = V+O+L`. If `np > 0`, take the fractions `f = [V,O,L] / max(V,O,L)` and interpolate trilinearly between the eight corners of the RYB cube (white, red, yellow, blue, orange, violet, green, brown, listed in the file) to get the base colour.
* Chalk: tint in OKLab, `t = C / (C + np)`, lightness moves toward chalk white by `t` and chroma is kept to `1 - 0.45 t`.
* Soot: shade in OKLab, `t = K / (K + np + C)`, lightness moves toward soot by `t` and chroma is kept to `1 - 0.35 t`.
* Only chalk and soot: a grey ramp.
* Compare colours with CIE76 ΔE in Lab. **Match tolerance 9.** Warmth `W = 0.7 (a* + b*) / 60`. Farness `F = 0.55 (1 - clamp(W,-1,1)) / 2 + 0.45 L* / 100`. Landscape margin 0.12 (0.13 in p05), and a far layer must also be at least 4 L* lighter than the one in front of it. All other numbers are in `rules.mjs`.

Because many recipes give the same colour, **every puzzle that uses mixing has many solutions** and completion always means the rules hold (section 3.7).

Drops are drawn as 14 px round beads that settle into a soft swirl; the pool colour of the shell is the true mix at every moment. Tap a bead: it is lifted out with tweezers (a drop removed). **Clean** empties the active shell with a cloth.

### 3.3 Painting a region

1. **Tap pot** (puzzles with shells): a drop flies in a short arc into the active shell (200 ms).
2. **Tap shell**: it becomes the active shell and the brush loads with its mixture (the brush tip shows a bead of the true colour; the loaded colour also shows in a 40 px chip beside the brush rest). In puzzle p01 (no shell) a tap on a pot loads the brush directly.
3. **Tap a region with a loaded brush**: the paint blooms from the touch point across the region over 450 ms and stays. Her recipe is stored on the region. The brush stays loaded, so she can paint many regions with one tap each.
4. **Drag works for all three steps**: drag from a pot to a shell (drops), from a shell or pot to a region (paints; a pot straight to a region paints the pure pigment), from a bead out of the shell (removes it). The brush follows the finger with a 40 px offset up and left so the fingertip never hides the tip. Letting go anywhere else returns the brush to its rest; nothing is spent.
5. **Tap a painted region with an empty brush**: lifts a sample, loading the brush and copying the recipe into the active shell if it is empty ("take a little of this").
6. **Generous targets**: a region takes a tap if the finger is within 14 px of it (magnet via `geometry.regionAt`). Small regions get an invisible hit circle of at least 40 px radius in board units scaled to the screen.

For ready-paint puzzles (chapters 3 to 6) there are no shells: pots hold the noble paints that puzzle uses (gold there is shell gold, section 2.5) and tap pot, tap region (or drag) paints. In p17 and p18 the gold pot is a small bowl that visibly empties.

### 3.4 Feedback

* Every action has a soft sound (section 7) and a visible reply within 100 ms.
* A region that satisfies its rule **settles**: a fine gold keyline draws around it (400 ms) and a few gold motes rise.
* When the whole puzzle is settled the leaf glows, a scroll line states the effect ("The hills are far away now"), a **Next** plaque (84 px, bottom-right) appears and **waits**. Nothing advances by itself.
* If a puzzle has two or more solutions, a second small plaque **Try another way** sits beside Next. It does not undo her work: it empties the regions she may change, ready for another answer, and keeps her first answer as the book element until she settles a new one.
* Praise is for the effect or the effort, never for her.

### 3.5 Forgiveness

* Everything is repaintable and undoable. Undo is unlimited within a puzzle (60 steps), one action per step, and survives a reload.
* No two paints are "forbidden". A conflicting paint is simply shown.
* Dropping a pot back or releasing outside the leaf costs nothing.
* A full shell shakes slightly and its rim glows; nothing is lost.

### 3.6 Control of error, by kind

Each kind has its own material that shows the fault. None uses red, buzzers or counts. **Every clause of `evaluate()` has a cue she can see or a line she hears**; the second table lists each clause with its cue, so no rule is hidden.

| Kind | What shows | Exact behaviour |
|---|---|---|
| match (p01 to p03) | **Sample dot.** Each region carries a 26 px inlaid dot of its target colour. | While the paint is not close, the dot stands out with a thin vellum ring. As the difference falls the ring narrows (`gap = 5 px * clamp((dE - 9) / 30, 0, 1)`). At dE 9 or less the dot melts into the paint (600 ms) and the region settles. |
| recede (p04, p05) | **Depth flats.** The layers are cut-paper flats in grooves, like a toy theatre. A flat may carry a **flame tag** (wants warm) or a **snowflake tag** (wants cool). | The offset between flat k and flat k+1 grows with the real gap: `offset = 14 px * clamp(min(gap / margin, lightness gap / 4), 0, 1.3)`; the flats part about their middle (the near ones come down, the far ones go up) so the near band is never pushed off the leaf, with soft parallax. Layers whose colours do not recede stay stuck together. A tagged flat whose paint has the wrong temperature stays unlined (no gold keyline). When all gaps reach the margin and tags agree, the scene opens like a pop-up and a light shaft (lightly) crosses it. |
| shade (p06) | **Sample dot, melting edges, snowflake tag.** The left face carries a sample dot; the right face carries a snowflake tag. | The left face settles when it matches its dot. The ink edge between two faces fades when their lightness differs by under 8 L (the box looks flat) and draws crisp when top is lighter than left and left lighter than right by 8 L or more (the box looks solid, the top takes a pale highlight). The right face stays unlined until it is cooler than the left face. |
| fraction (p07 to p09) | **The ruler.** A gold ruler beside the leaf has one column of tiny squares per paint. The shelf shows only the paints the shield asks for. | Her area fills each paint's column from the bottom. A dashed notch marks the wanted fraction with its symbol (1/2, 1/4, 1/8, 1/3, 3/8, 1/24) beside the column. When a column's fill equals its notch it is sealed with a gold cap. A column above its notch gets a gentle overfill tint. |
| symmetry (p10 to p12) | **The fold, the turn, the variety rings.** Press and hold **Fold** (p10, p11: a second **Fold** across the other way in p11), or tap **Turn** and **Flip** in p12. A plain tap on any of these keeps the stripes for 1.4 s (a long press holds them while the finger is down), and the mirror line is always drawn faintly on the leaf, so she can see where the page will fold. A row of **variety rings**, one per paint she must use, sits under the pots. | The leaf folds along the axis with a 3D hinge (600 ms) and a translucent copy lies on the other half. Where two colours differ (or one is unpainted) the cell shows diagonal stripes of both colours; matched cells show nothing. Release: it unfolds. A variety ring fills with gold the first time its paint is used; the puzzle settles only when every cell matches and every ring is gold. |
| period (p13, p14) | **The thread and the bracket.** A gold thread runs under the beads in order. A **unit bracket** floats above them. | While all painted beads agree with at least one allowed unit length the thread is whole. At the first bead that breaks every unit the thread frays (a short tassel) at that bead. The bracket spans the shortest unit that explains what she has painted; it glows gold when that unit repeats at least as often as the puzzle asks (twice in p13, three times in p14) and stays pale otherwise. In the ring (p14) a seam tassel shows where the last bead meets the first if the pattern does not join. Variety rings as in symmetry (three). |
| proper (p15 to p18) | **Melting borders and the gold bowl.** | The ink border between two touching regions with the same paint fades to nothing over 500 ms and their shading joins into one land. Fix one of the two and the border redraws. A paint with a supply shows its pot as a bowl with that many dabs; each land painted with it takes one, and the bowl is empty when the supply is used (tapping it then wobbles the bowl). Lifting a land's paint puts the dab back. Given lands carry a gold pin and cannot be repainted. |

| Rule clause in `rules.mjs` | Its cue |
|---|---|
| match: colour within dE 9 | sample dot, ring and melt |
| recede: each layer 0.12 (p04) or 0.13 (p05) farther than the one in front | depth flats separate; stuck together otherwise |
| recede pin `warm` or `cool` | flame or snowflake tag on that flat; unlined until it agrees; lines `p04.tags`, `p05.tags` (p04 has only the snowflake, on the hills; p05 has both) |
| shade: left within dE 12 of the ordinary colour | sample dot on the left face |
| shade: top 8 L lighter, right 8 L darker than left | edges draw crisp or melt |
| shade: right face 0.15 cooler than left | snowflake tag on the right face |
| fraction: exact area of each paint | the ruler, the notches, the gold caps |
| fraction: a paint nobody asked for is not used | its pot is not on the shelf |
| symmetry: an orbit is one paint; all painted | fold stripes and the turn ghost |
| symmetry and period: at least N different paints | variety rings and the lines `p10.use`, `p11.use`, `p12.use`, `p13.use`, `p14.use` |
| period: some unit length repeats the colours | the thread, the bracket |
| period: the unit repeats at least twice or three times | the bracket glows only then; lines `p13.ask`, `p14.ask` |
| proper: touching regions differ | melting borders |
| proper: a supply of a paint | the bowl with its dabs; lines `p17.ask`, `p18.ask`, `p18.supply` |
| given regions are fixed | gold pin; they cannot be repainted |

### 3.7 What "done" means (many solutions)

A puzzle is settled when `evaluate(puzzle, state).done` is true (`rules.mjs`). That means the rules hold, never that she matches the stored solution. The stored solution in the data exists for the tests, the hint "show me", and `plan()` in `__sparkleTest`.

### 3.8 Rituals: making the paint

Rituals are short, tactile and skippable (a **Skip** seal, 64 px, reads "Skip"). Each plays once, the first time a pigment is met. Afterwards tapping a pot's small "i" opens its fact card (two lines, voiced) and a **Make more** seal that repeats the ritual for the pleasure of it.

* **Grind** (lapis, ochre, vermilion, malachite; chalk is crumbled the same way): a stone on a slab with a muller. Drag round in circles; progress is accumulated angle, `2.5 turns = 100%`; the powder pile grows and its colour deepens. Faster does nothing extra: it is slow by design. A grinding sound follows the speed. At 100% the powder pours into the pot.
* **Gold**: a small gold block under a leather pouch. Tap six times, gently (a tap at the same place within 300 ms is ignored). It spreads under the beater into a thin square. Then **Rub** with a smooth stone: drag across the leaf; a glint passes with each rub; three passes finish.
* **Soot**: drag the dish back and forth three times above a candle flame; a black bloom grows on its underside; tap to scrape it into the pot.
* **Scoop** (the `spill` choice): drag a finger across the yellow powder; it gathers toward the pot; 8 s.

### 3.9 The hint ladder

The **Hint** seal (lantern, "Hint", 64 px) always works and costs nothing. Each press goes one level up for the current situation; any paint action resets to level 1. The same function serves all kinds (`hint(puzzle, state, level)` in `rules.mjs`). It reads only her current colouring, never her history.

| Level | Voice | What she sees |
|---|---|---|
| 1 look here | `h.1` | A soft glow (gold, breathing) on one region (or a whole orbit, or one layer). Which, exactly as `pickRegion()` in `rules.mjs`: the first unpainted region in the puzzle's own order; in symmetry puzzles the unpainted cell whose orbit already has the most painted twins. A region she painted off-colour is not unpainted: it takes the blocked path below, which glows it first. |
| 2 a partial step | `h.2.<kind>` | The answer for that one region shown but not applied: a ghost chip of the paint beside it. In mixing puzzles the step is worked out from what is **in the shell now** (`mixStep()` in `rules.mjs`): if the shell is empty, or can still become the recipe by adding drops, the pot with the biggest shortfall pulses; if it holds something that cannot (a wrong drop is in), the **Clean** seal pulses; if the shell already holds the recipe, the shell pulses (tap it to load the brush), then the region. In p01 (no shell) the pot to tap pulses. `verify.mjs` follows these steps literally from 12 random shells for every colour region and checks the region ends within tolerance and no shell ever overflows. |
| 3 show me | `h.3` | Gilda does that one region, with a visible bloom, and the move goes on the undo stack. |

**Hints extend her colouring, or point at the part that blocks it.** If any solution contains everything she has painted (non-given regions), the hint is about an unpainted region of such a solution. If none does (her own paint is in the way), then:

* level 1 glows the smallest set of her own painted regions whose removal makes a solution possible (`h.b1`),
* level 2 shows those regions lifting slightly,
* level 3 lifts them (`h.b3`); paint lifts away as thin vapour and the move is undoable.
* on a symmetry page level 3 (`h.3`) fills the whole orbit of the region it picks (every mirror twin that is not given), so p11 needs about sixteen presses, not fifty.

The set is found by trying one region, then two, then a greedy removal from the regions in conflict, then pruning (see `hint()`). `verify.mjs` runs the ladder from 40 random partial colourings per puzzle (many of them blocked) and checks that every step is legal and the puzzle is always finished (section 4.9).

**Idle help.** After about 25 s without a touch, Gilda wiggles her eyestalks and the Hint seal pulses once. It never nags: at most once per minute, never when she is dragging, never in rituals.

**Match feedback words.** After three attempts on one region without settling, or whenever she presses Hint on a match puzzle, Gilda may say one of `m.light`, `m.dark`, `m.warm`, `m.cool`: the biggest remaining difference between her colour and the sample, in plain words.

## 4. The puzzles

### 4.1 How puzzles are stored

All 18 puzzles are in the block of section 4.8, one JSON object per line. `docs/tools/gen.mjs` made it; `docs/tools/verify.mjs` reads it back **out of this file** and proves the claims of section 4.9. `src/games/fairy-castle-coloring/puzzles.js` is that block copied as `export const PUZZLES = [...]` (a one-time script `scripts/export-puzzles.mjs` does it, and `test/puzzles.test.js` asserts the two are equal). The rules and solvers are `docs/tools/rules.mjs` and `colour.mjs`; `rules.js` and `mix.js` are straight ports and `test/rules.test.js` reruns the same checks on the real code.

Fields every puzzle has: `id`, `ch` (chapter), `d` (difficulty 1 to 10), `title`, `idea` (the one new idea), `kind`, `board {w,h}` (the coordinate space of its shapes; scale to fit, keep aspect), `element` (what page piece it makes), `regions[]`, `solution` (one stored full solution; includes givens), `solutions` (exact number of distinct solutions), optional `given` (regions fixed from the start, shown with a small gold pin, cannot be changed).

Shapes (z-order is list order; hit-test top-most first): `{t:'rect',x,y,w,h}`, `{t:'circle',cx,cy,r}`, `{t:'ellipse',cx,cy,rx,ry}`, `{t:'path',d}` (SVG path using only M L H V C Q Z, which the existing `geometry.parsePath` already reads; used for the hills of p02 and p03), `{t:'poly',pts}` (wedges and petals are polygons with 16 points per arc, which is smooth at this size).

Per kind:

* **match** `{pots, shells, regions:[{id,label,target:[V,O,L,C,K],shapes}]}`: regions are matched to their `target` recipe within ΔE 9. `shells` is the number of shells shown (0 means pots load the brush).
* **recede** `{pots, shells, margin?, layers:[ids near to far], pins?:{id:{warm,cool}}, regions}`: regions are listed near to far and drawn far to near. Rule: `farness(layer i+1) - farness(layer i) >= margin` (0.12 default, 0.13 in p05) **and** `L*(layer i+1) >= L*(layer i) + 4` (a far layer is paler as well as cooler: the second clause was added after a review found a dark cool layer passing behind a bright warm one), and pins: `warm` is W at least 0.45, `cool` is W at most 0 (shown as flame and snowflake tags). No other clause.
* **shade** `{pots, shells, lantern, objects:[{id,label,base}], regions: id.top, id.left, id.right}`: lit from the lantern at the top left. Per object: left is within ΔE 12 of `base` (the "ordinary colour", shown as a sample dot); top at least 8 L lighter than left; right at least 8 L darker than left and cooler by at least 0.15 W (snowflake tag). No other clause.
* **fraction** `{palette, demand:{paint:[n,d]}, regions:[{id,area,cells|shapes}], unit?}`: every region gets one paint; the total area painted with each paint is exactly `demand` of the whole. `palette` is exactly the paints that have a demand (the shelf shows only those). `unit` is the ruled grid under the leaf (`cols,rows,size,x,y`): pieces list the `cells [col,row]` they cover.
* **symmetry** `{palette, minColours, axis, orbits:[[ids]], given, regions}`: all regions in an orbit take the same paint; every region is painted; at least `minColours` different paints are used. `axis`: `vertical` (mirror left and right), `both` (two mirror lines), `turn3` (turning by 120 degrees and flipping). p12's `hub` is the middle disc; ring `kK` sector `sS` is the id `kKsS`; sector 0 starts at twelve o'clock and they run clockwise, 30 degrees each.
* **period** `{palette, maxUnit, repeats, ring, minColours, regions in order, given}`: the colours, in region order, repeat with some unit length `q` with `2 <= q <= maxUnit` (and `q` divides the length if `ring`): colour i equals colour i+q wherever both exist. `maxUnit = floor(length / repeats)`: the unit repeats at least `repeats` times (2 in p13, 3 in p14), which is what the bracket shows. At least `minColours` paints used.
* **proper** `{palette, edges:[[a,b]], given, supply?}`: touching regions take different paints (edges are the touching pairs); every region painted; `supply` caps how many regions the listed paints can colour (a paint that is not listed has no cap). In map puzzles `regions[].seed` is the point the land grew from (for placing its name or flag).

### 4.2 The list

| id | Ch | d | Title | Makes | New idea | What she does |
|---|---|---|---|---|---|---|
| p01 | 1 | 1 | Hugh's Banner | banner | tap a pot, tap the shape | Three bands, each with a sample dot: red, yellow, blue. Three pots; no mixing. |
| p02 | 1 | 2 | Dawn Over the Hills | miniature | blue and yellow make green; chalk makes pale | Pale blue sky, orange sun, green hill. One shell appears; no green pot exists, so she discovers it. |
| p03 | 1 | 3 | Hugh's Sheep | miniature | a colour is a recipe; three together make brown | Pink sky, lilac far hills, olive field, cream wool, brown face: five recipes to read off five samples. |
| p04 | 2 | 3 | Rain on the Beds | miniature | far is cooler and paler | Three layers (beds, hedge, hills); hills must be cool. Depth flats open as she gets it right. |
| p05 | 2 | 4 | The Long Garden | miniature | five steps of distance, ochre spilled | Five layers with pots V, L, C, K only; the roses carry a flame tag, the hills a snowflake tag. Margin 0.13. |
| p06 | 2 | 5 | The Lantern in the Shed | miniature | light makes three tones; shadows lean cool | Two crates lit from a lantern: a clay crate and a green chest, three faces each. |
| p07 | 3 | 4 | Quarters | banner | a half is two quarters | A 2 by 2 banner: half gold, a quarter lapis, a quarter vermilion. |
| p08 | 3 | 5 | Eighths of the Shield | shield | four eighths are a half | A round shield in 8 wedges: half gold, a quarter lapis, one eighth malachite, one eighth vermilion. |
| p09 | 3 | 6 | Pieces That Are Not Alike | banner | a fraction is area; a half need not be one piece | A ruled 6 by 4 banner in six pieces of area 8, 6, 4, 3, 2, 1: gold 3/8, lapis 1/3, vermilion 1/4, malachite 1/24. |
| p10 | 4 | 5 | Fold the Page | border | the fold shows what does not match | A 6 by 6 chevron border, left and right mirrored; use all four paints. |
| p11 | 4 | 6 | Four Folds | initial | two mirror lines make four copies | An 8 by 8 square mirrored both ways; use all four paints. |
| p12 | 4 | 7 | Mia's Rose Window | window | it looks the same when turned a third of the way round and when flipped | A round window: a centre and two rings of twelve petals. Exactly 2 solutions. |
| p13 | 5 | 6 | Olivia's Border | border | a border repeats one unit; two units can fit | A strip of eight beads with four given, scattered so that no whole unit shows in a row; the unit repeats at least twice, so it may have 3 or 4 beads, and she finds both. |
| p14 | 5 | 7 | Round the Corners | border | a closed border needs a unit that fits a whole number of times | A frame of eighteen beads round a leaf, six given (gold on every third bead, then lapis and malachite far apart); the unit repeats three times or more, so units of 3 or 6 fit and 4 never closes. |
| p15 | 5 | 7 | The Honeycomb Floor | floor | a tessellation; three paints, no touching hexagons alike | Nineteen hexagons; two golds, two steps apart, are given. |
| p16 | 6 | 8 | Nine Fields, Three Paints | map | no two neighbours alike; look ahead | A map of nine fields, three paints, one field given. Greedy painting fails. |
| p17 | 6 | 9 | The Priory Ring | map | some maps need a fourth paint, and the gold is scarce | Twelve lands; the Priory (`m6`) has five fields round it. There is gold for one land only: which land needs it? Three paints cannot do it (proved), and exactly two lands can take the gold: the Priory itself (`m6`) or the field `m2` (the report lists them). |
| p18 | 6 | 10 | Luke's Night Map | map | four paints with a small supply of gold | Sixteen lands, four already painted (one in each paint), gold for three lands only. |

Tessellation also has a small warm-up in chapter 5, the **tile box** (section 4.10).

**Why each is interesting, and what makes the later ones hard.**

* p01 to p03 are discovery of what pigments do. p03 is the first puzzle in which reading a colour as a *recipe* is the skill; the brown face (all three pigments) is the surprise.
* p04 to p06 teach seeing, not computing: a colour has a temperature and a distance. In p05 she has no yellow, so the warm front needs vermilion, and the cool far hills need lapis and chalk. It has 176,179 solutions at its margin of 0.13 (and the lightness clause of 4.2), and none at 0.16, so five steps use nearly the whole range of the colours she can mix (the margin sweep in 4.9 shows 0.12, 0.13, 0.14, 0.15, 0.16).
* p07 to p09 move from counting equal pieces (p07) to renaming (p08: a half is four eighths) to unequal pieces (p09), where a half is made of several pieces and the squares must be counted. p09 has exactly two solutions and needs thirds and eighths at once (the ruled grid has 24 squares because 24 = 3 x 8).
* p10 to p12 move from one fold, to two, to turning: she must find which cells belong together. In p12 she must satisfy a turn and a flip at once.
* p13 shows that more than one unit can fit (3 or 4 beads); p14 shows that on a closed border the unit must divide the length (units of 3 or 6 work, a unit of 4 never closes, and a unit of 9 repeats only twice); p15 shows that a plane pattern appears from the rule: the three colours form a repeating pattern of their own.
* p16 can be solved only by thinking ahead (painting in reading order with the first free paint fails: the report confirms). p17 cannot be done with three paints (the report proves four are needed) and the single gold leaf makes it a search for the one place the fourth paint must go: of its 12 solutions only two lands can hold the gold (`m2` or the Priory `m6`). p18 adds a supply of gold, four fixed lands, and needs a guess or case split (naked-single propagation does not finish it).

### 4.3 Solutions, difficulty, and honesty about the numbers

Difficulty is my judgement of how much a bright five-year-old must hold in mind, calibrated by the solver numbers of section 4.9:

* d1 to d3: one idea, one step, a pot or two; solutions in the tens to thousands because tolerances are generous.
* d4 to d6: a rule across several regions (a ladder, a ruler, a mirror). p09 has 2 solutions; p13 has 2.
* d7 to d10: global reasoning. p12, p15 and p16 have 2 solutions each and p15 and p16 require lookahead; p17 has 12 solutions and needs a fourth paint placed in the one right spot (gold for one land); p18 has 7 solutions under a gold cap of 3 with 4 givens.

### 4.4 Stored solutions (tests and "show me")

`solution` in each line is one full solution that `evaluate()` accepts. It is used by tests, by hint level 3 when it is the first completion found, and by `plan()` in `window.__sparkleTest`. It is never shown as "the answer".

### 4.5 Try another way

Offered when `solutions >= 2`. Every puzzle except p01 has at least 2 (p01 has exactly one, because with no shell only pure pots exist; its Next plaque stands alone and the verifier fails any other puzzle with fewer than 2). p09, p12, p13, p15 and p16 are the tightest, with exactly 2. After settling, **Try another way** (a plaque next to **Next**) unpaints the regions she is allowed to change, so she can find a second answer. Her first answer stays as the page element until a new one settles.

### 4.6 Hint legality

All three levels use the single function `hint()`. The claims in section 4.9 are checked from the real data, not assumed.

### 4.7 Supplies and pins

Two puzzles have a supply of gold, and only gold: p17 (1 land) and p18 (3 lands). In the UI the gold pot is a small bowl drawn with N dabs of gold paint; each gold land takes one visibly; lifting that paint puts the dab back. Other paints have no cap. Pins (the gold pin on given lands, the flame and snowflake tags on flats) are drawn on the board and listed in the table of 3.6.

### 4.8 The data

One puzzle per line. Do not edit by hand: run `node docs/tools/gen.mjs` then `node docs/tools/verify.mjs --write`.

<!-- puzzle-data:start -->
```json
{"id":"p01","ch":1,"d":1,"title":"Hugh's Banner","idea":"tap a pot, tap the shape","kind":"match","board":{"w":600,"h":450},"pots":["V","O","L"],"shells":0,"element":"banner","regions":[{"id":"red","label":"red band","target":[1,0,0,0,0],"shapes":[{"t":"rect","x":90,"y":70,"w":140,"h":310}]},{"id":"gold","label":"yellow band","target":[0,1,0,0,0],"shapes":[{"t":"rect","x":230,"y":70,"w":140,"h":310}]},{"id":"blue","label":"blue band","target":[0,0,1,0,0],"shapes":[{"t":"rect","x":370,"y":70,"w":140,"h":310}]}],"solution":{"red":[1,0,0,0,0],"gold":[0,1,0,0,0],"blue":[0,0,1,0,0]},"solutions":1}
{"id":"p02","ch":1,"d":2,"title":"Dawn Over the Hills","idea":"no green pot: blue and yellow make green; chalk makes a pale tint","kind":"match","board":{"w":600,"h":450},"pots":["V","O","L","C"],"shells":1,"element":"miniature","regions":[{"id":"sky","label":"pale blue sky","target":[0,0,1,2,0],"shapes":[{"t":"rect","x":0,"y":0,"w":600,"h":450}]},{"id":"sun","label":"orange sun","target":[1,1,0,0,0],"shapes":[{"t":"circle","cx":410,"cy":170,"r":50}]},{"id":"hill","label":"green hill","target":[0,1,1,0,0],"shapes":[{"t":"path","d":"M0 300 C120 240 260 330 420 280 C500 255 560 270 600 280 L600 450 L0 450 Z"}]}],"solution":{"sky":[0,0,1,2,0],"sun":[1,1,0,0,0],"hill":[0,1,1,0,0]},"solutions":30}
{"id":"p03","ch":1,"d":3,"title":"Hugh's Sheep","idea":"three pots together make brown; read a colour as a recipe","kind":"match","board":{"w":600,"h":450},"pots":["V","O","L","C"],"shells":1,"element":"miniature","regions":[{"id":"sky","label":"pink dawn sky","target":[1,0,0,3,0],"shapes":[{"t":"rect","x":0,"y":0,"w":600,"h":450}]},{"id":"far","label":"lilac far hills","target":[1,0,2,2,0],"shapes":[{"t":"path","d":"M0 250 C80 190 170 230 260 205 C360 175 450 235 600 200 L600 450 L0 450 Z"}]},{"id":"field","label":"olive field","target":[0,2,1,0,0],"shapes":[{"t":"path","d":"M0 320 C150 290 330 330 600 300 L600 450 L0 450 Z"}]},{"id":"wool","label":"cream wool","target":[0,1,0,4,0],"shapes":[{"t":"ellipse","cx":290,"cy":340,"rx":100,"ry":54},{"t":"circle","cx":235,"cy":305,"r":30},{"t":"circle","cx":295,"cy":290,"r":34},{"t":"circle","cx":355,"cy":305,"r":30}]},{"id":"face","label":"brown face","target":[1,1,1,0,0],"shapes":[{"t":"ellipse","cx":405,"cy":335,"rx":44,"ry":37}]}],"solution":{"sky":[1,0,0,2,0],"far":[1,0,2,2,0],"field":[0,2,1,0,0],"wool":[0,1,0,2,0],"face":[1,1,1,0,0]},"solutions":1960}
{"id":"p04","ch":2,"d":3,"title":"Rain on the Beds","idea":"far things look cooler and paler","kind":"recede","board":{"w":600,"h":450},"pots":["V","O","L","C","K"],"shells":3,"element":"miniature","layers":["bed","hedge","hills"],"pins":{"hills":{"cool":true}},"regions":[{"id":"bed","label":"bed","shapes":[{"t":"poly","pts":[[0,372],[50,368],[100,366],[150,366],[200,368],[250,372],[300,376],[350,380],[400,382],[450,382],[500,380],[550,376],[600,372],[600,450],[0,450]]}]},{"id":"hedge","label":"hedge","shapes":[{"t":"poly","pts":[[0,230],[50,227],[100,221],[150,216],[200,214],[250,217],[300,223],[350,228],[400,230],[450,227],[500,221],[550,216],[600,214],[600,450],[0,450]]}]},{"id":"hills","label":"hills","shapes":[{"t":"poly","pts":[[0,70],[50,74],[100,77],[150,78],[200,77],[250,74],[300,70],[350,66],[400,63],[450,62],[500,63],[550,66],[600,70],[600,450],[0,450]]}]}],"solution":{"hills":[0,0,1,4,0],"hedge":[0,3,0,2,2],"bed":[4,0,1,1,2]},"solutions":3480278}
{"id":"p05","ch":2,"d":4,"title":"The Long Garden","idea":"five steps of distance with the ochre pot spilled","kind":"recede","margin":0.13,"board":{"w":600,"h":450},"pots":["V","L","C","K"],"shells":3,"element":"miniature","layers":["roses","path","orchard","wall","hills"],"pins":{"roses":{"warm":true},"hills":{"cool":true}},"regions":[{"id":"roses","label":"roses","shapes":[{"t":"poly","pts":[[0,378],[50,381],[100,382],[150,381],[200,378],[250,374],[300,370],[350,367],[400,366],[450,367],[500,370],[550,374],[600,378],[600,450],[0,450]]}]},{"id":"path","label":"path","shapes":[{"t":"poly","pts":[[0,291],[50,295],[100,301],[150,305],[200,305],[250,301],[300,295],[350,291],[400,291],[450,295],[500,301],[550,305],[600,305],[600,450],[0,450]]}]},{"id":"orchard","label":"orchard","shapes":[{"t":"poly","pts":[[0,220],[50,216],[100,214],[150,214],[200,216],[250,220],[300,224],[350,228],[400,230],[450,230],[500,228],[550,224],[600,220],[600,450],[0,450]]}]},{"id":"wall","label":"wall","shapes":[{"t":"poly","pts":[[0,154],[50,151],[100,145],[150,140],[200,138],[250,141],[300,147],[350,152],[400,154],[450,151],[500,145],[550,140],[600,138],[600,450],[0,450]]}]},{"id":"hills","label":"hills","shapes":[{"t":"poly","pts":[[0,70],[50,74],[100,77],[150,78],[200,77],[250,74],[300,70],[350,66],[400,63],[450,62],[500,63],[550,66],[600,70],[600,450],[0,450]]}]}],"solution":{"hills":[0,0,1,7,0],"wall":[0,0,0,5,2],"orchard":[1,0,0,5,2],"path":[3,0,1,2,1],"roses":[5,0,1,0,1]},"solutions":176179}
{"id":"p06","ch":2,"d":5,"title":"The Lantern in the Shed","idea":"light makes three tones; shadows lean cool","kind":"shade","board":{"w":600,"h":450},"pots":["V","O","L","C","K"],"shells":3,"element":"miniature","lantern":[40,40],"objects":[{"id":"clay","label":"clay crate","base":[3,1,0,1,0]},{"id":"moss","label":"green chest","base":[0,1,1,0,0]}],"regions":[{"id":"clay.top","label":"clay top","shapes":[{"t":"poly","pts":[[170,120],[270,178],[170,236],[70,178]]}]},{"id":"clay.left","label":"clay left","shapes":[{"t":"poly","pts":[[70,178],[170,236],[170,356],[70,298]]}]},{"id":"clay.right","label":"clay right","shapes":[{"t":"poly","pts":[[170,236],[270,178],[270,298],[170,356]]}]},{"id":"moss.top","label":"moss top","shapes":[{"t":"poly","pts":[[430,160],[520,212],[430,264],[340,212]]}]},{"id":"moss.left","label":"moss left","shapes":[{"t":"poly","pts":[[340,212],[430,264],[430,374],[340,322]]}]},{"id":"moss.right","label":"moss right","shapes":[{"t":"poly","pts":[[430,264],[520,212],[520,322],[430,374]]}]}],"solution":{"clay.top":[0,0,0,1,0],"clay.left":[2,0,0,1,0],"clay.right":[0,0,0,0,1],"moss.top":[0,0,0,1,0],"moss.left":[0,1,1,0,0],"moss.right":[0,0,1,0,0]},"solutions":1604519701056}
{"id":"p07","ch":3,"d":4,"title":"Quarters","idea":"a half is two quarters","kind":"fraction","board":{"w":600,"h":600},"palette":["G","L","V"],"unit":{"cols":2,"rows":2,"size":150,"x":60,"y":150},"ruler":[420,120,150,360],"element":"banner","demand":{"G":[1,2],"L":[1,4],"V":[1,4]},"regions":[{"id":"q0","area":1,"cells":[[0,0]]},{"id":"q1","area":1,"cells":[[1,0]]},{"id":"q2","area":1,"cells":[[0,1]]},{"id":"q3","area":1,"cells":[[1,1]]}],"solution":{"q0":"G","q1":"G","q2":"L","q3":"V"},"solutions":12}
  {"id":"p08","ch":3,"d":5,"title":"Eighths of the Shield","idea":"a half is four eighths, a quarter is two","kind":"fraction","board":{"w":600,"h":600},"palette":["G","L","V","M"],"element":"shield","demand":{"G":[1,2],"L":[1,4],"M":[1,8],"V":[1,8]},"regions":[{"id":"w0","area":1,"shapes":[{"t":"poly","pts":[[230,300],[230,85],[240.5,85.3],[251.1,86],[261.5,87.3],[271.9,89.1],[282.2,91.4],[292.4,94.3],[302.4,97.6],[312.3,101.4],[321.9,105.6],[331.4,110.4],[340.5,115.6],[349.4,121.2],[358.1,127.3],[366.4,133.8],[374.4,140.7],[382,148]]}]},{"id":"w1","area":1,"shapes":[{"t":"poly","pts":[[230,300],[382,148],[389.3,155.6],[396.2,163.6],[402.7,171.9],[408.8,180.6],[414.4,189.5],[419.6,198.6],[424.4,208.1],[428.6,217.7],[432.4,227.6],[435.7,237.6],[438.6,247.8],[440.9,258.1],[442.7,268.5],[444,278.9],[444.7,289.5],[445,300]]}]},{"id":"w2","area":1,"shapes":[{"t":"poly","pts":[[230,300],[445,300],[444.7,310.5],[444,321.1],[442.7,331.5],[440.9,341.9],[438.6,352.2],[435.7,362.4],[432.4,372.4],[428.6,382.3],[424.4,391.9],[419.6,401.4],[414.4,410.5],[408.8,419.4],[402.7,428.1],[396.2,436.4],[389.3,444.4],[382,452]]}]},{"id":"w3","area":1,"shapes":[{"t":"poly","pts":[[230,300],[382,452],[374.4,459.3],[366.4,466.2],[358.1,472.7],[349.4,478.8],[340.5,484.4],[331.4,489.6],[321.9,494.4],[312.3,498.6],[302.4,502.4],[292.4,505.7],[282.2,508.6],[271.9,510.9],[261.5,512.7],[251.1,514],[240.5,514.7],[230,515]]}]},{"id":"w4","area":1,"shapes":[{"t":"poly","pts":[[230,300],[230,515],[219.5,514.7],[208.9,514],[198.5,512.7],[188.1,510.9],[177.8,508.6],[167.6,505.7],[157.6,502.4],[147.7,498.6],[138.1,494.4],[128.6,489.6],[119.5,484.4],[110.6,478.8],[101.9,472.7],[93.6,466.2],[85.6,459.3],[78,452]]}]},{"id":"w5","area":1,"shapes":[{"t":"poly","pts":[[230,300],[78,452],[70.7,444.4],[63.8,436.4],[57.3,428.1],[51.2,419.4],[45.6,410.5],[40.4,401.4],[35.6,391.9],[31.4,382.3],[27.6,372.4],[24.3,362.4],[21.4,352.2],[19.1,341.9],[17.3,331.5],[16,321.1],[15.3,310.5],[15,300]]}]},{"id":"w6","area":1,"shapes":[{"t":"poly","pts":[[230,300],[15,300],[15.3,289.5],[16,278.9],[17.3,268.5],[19.1,258.1],[21.4,247.8],[24.3,237.6],[27.6,227.6],[31.4,217.7],[35.6,208.1],[40.4,198.6],[45.6,189.5],[51.2,180.6],[57.3,171.9],[63.8,163.6],[70.7,155.6],[78,148]]}]},{"id":"w7","area":1,"shapes":[{"t":"poly","pts":[[230,300],[78,148],[85.6,140.7],[93.6,133.8],[101.9,127.3],[110.6,121.2],[119.5,115.6],[128.6,110.4],[138.1,105.6],[147.7,101.4],[157.6,97.6],[167.6,94.3],[177.8,91.4],[188.1,89.1],[198.5,87.3],[208.9,86],[219.5,85.3],[230,85]]}]}],"solution":{"w0":"G","w1":"G","w2":"G","w3":"G","w4":"L","w5":"L","w6":"V","w7":"M"},"solutions":840,"ruler":[470,110,110,290]}
{"id":"p09","ch":3,"d":6,"title":"Pieces That Are Not Alike","idea":"a fraction is an amount of area; a half need not be one piece","kind":"fraction","board":{"w":600,"h":600},"palette":["G","L","V","M"],"unit":{"cols":6,"rows":4,"size":88,"x":36,"y":36},"ruler":[36,410,528,160],"element":"banner","demand":{"G":[3,8],"L":[1,3],"V":[1,4],"M":[1,24]},"regions":[{"id":"s0","area":8,"cells":[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[0,3]]},{"id":"s1","area":6,"cells":[[3,0],[4,0],[5,0],[3,1],[4,1],[5,1]]},{"id":"s2","area":4,"cells":[[2,3],[3,3],[4,3],[5,3]]},{"id":"s3","area":3,"cells":[[1,2],[2,2],[1,3]]},{"id":"s4","area":2,"cells":[[4,2],[5,2]]},{"id":"s5","area":1,"cells":[[3,2]]}],"solution":{"s0":"L","s1":"G","s2":"V","s3":"G","s4":"V","s5":"M"},"solutions":2}
{"id":"p10","ch":4,"d":5,"title":"Fold the Page","idea":"a mirror line; the fold shows what does not match","kind":"symmetry","board":{"w":600,"h":600},"palette":["G","L","V","M"],"minColours":4,"axis":"vertical","element":"border","regions":[{"id":"c0r0","shapes":[{"t":"rect","x":48,"y":48,"w":84,"h":84}]},{"id":"c1r0","shapes":[{"t":"rect","x":132,"y":48,"w":84,"h":84}]},{"id":"c2r0","shapes":[{"t":"rect","x":216,"y":48,"w":84,"h":84}]},{"id":"c3r0","shapes":[{"t":"rect","x":300,"y":48,"w":84,"h":84}]},{"id":"c4r0","shapes":[{"t":"rect","x":384,"y":48,"w":84,"h":84}]},{"id":"c5r0","shapes":[{"t":"rect","x":468,"y":48,"w":84,"h":84}]},{"id":"c0r1","shapes":[{"t":"rect","x":48,"y":132,"w":84,"h":84}]},{"id":"c1r1","shapes":[{"t":"rect","x":132,"y":132,"w":84,"h":84}]},{"id":"c2r1","shapes":[{"t":"rect","x":216,"y":132,"w":84,"h":84}]},{"id":"c3r1","shapes":[{"t":"rect","x":300,"y":132,"w":84,"h":84}]},{"id":"c4r1","shapes":[{"t":"rect","x":384,"y":132,"w":84,"h":84}]},{"id":"c5r1","shapes":[{"t":"rect","x":468,"y":132,"w":84,"h":84}]},{"id":"c0r2","shapes":[{"t":"rect","x":48,"y":216,"w":84,"h":84}]},{"id":"c1r2","shapes":[{"t":"rect","x":132,"y":216,"w":84,"h":84}]},{"id":"c2r2","shapes":[{"t":"rect","x":216,"y":216,"w":84,"h":84}]},{"id":"c3r2","shapes":[{"t":"rect","x":300,"y":216,"w":84,"h":84}]},{"id":"c4r2","shapes":[{"t":"rect","x":384,"y":216,"w":84,"h":84}]},{"id":"c5r2","shapes":[{"t":"rect","x":468,"y":216,"w":84,"h":84}]},{"id":"c0r3","shapes":[{"t":"rect","x":48,"y":300,"w":84,"h":84}]},{"id":"c1r3","shapes":[{"t":"rect","x":132,"y":300,"w":84,"h":84}]},{"id":"c2r3","shapes":[{"t":"rect","x":216,"y":300,"w":84,"h":84}]},{"id":"c3r3","shapes":[{"t":"rect","x":300,"y":300,"w":84,"h":84}]},{"id":"c4r3","shapes":[{"t":"rect","x":384,"y":300,"w":84,"h":84}]},{"id":"c5r3","shapes":[{"t":"rect","x":468,"y":300,"w":84,"h":84}]},{"id":"c0r4","shapes":[{"t":"rect","x":48,"y":384,"w":84,"h":84}]},{"id":"c1r4","shapes":[{"t":"rect","x":132,"y":384,"w":84,"h":84}]},{"id":"c2r4","shapes":[{"t":"rect","x":216,"y":384,"w":84,"h":84}]},{"id":"c3r4","shapes":[{"t":"rect","x":300,"y":384,"w":84,"h":84}]},{"id":"c4r4","shapes":[{"t":"rect","x":384,"y":384,"w":84,"h":84}]},{"id":"c5r4","shapes":[{"t":"rect","x":468,"y":384,"w":84,"h":84}]},{"id":"c0r5","shapes":[{"t":"rect","x":48,"y":468,"w":84,"h":84}]},{"id":"c1r5","shapes":[{"t":"rect","x":132,"y":468,"w":84,"h":84}]},{"id":"c2r5","shapes":[{"t":"rect","x":216,"y":468,"w":84,"h":84}]},{"id":"c3r5","shapes":[{"t":"rect","x":300,"y":468,"w":84,"h":84}]},{"id":"c4r5","shapes":[{"t":"rect","x":384,"y":468,"w":84,"h":84}]},{"id":"c5r5","shapes":[{"t":"rect","x":468,"y":468,"w":84,"h":84}]}],"orbits":[["c0r0","c5r0"],["c1r0","c4r0"],["c2r0","c3r0"],["c0r1","c5r1"],["c1r1","c4r1"],["c2r1","c3r1"],["c0r2","c5r2"],["c1r2","c4r2"],["c2r2","c3r2"],["c0r3","c5r3"],["c1r3","c4r3"],["c2r3","c3r3"],["c0r4","c5r4"],["c1r4","c4r4"],["c2r4","c3r4"],["c0r5","c5r5"],["c1r5","c4r5"],["c2r5","c3r5"]],"given":{"c5r0":"L","c4r0":"G","c2r0":"V","c5r1":"G","c2r1":"L","c5r2":"V","c4r2":"L","c2r2":"G","c4r3":"G","c2r3":"V","c5r4":"G","c4r4":"V","c5r5":"V","c1r5":"L","c2r5":"G"},"solution":{"c0r0":"L","c5r0":"L","c1r0":"G","c4r0":"G","c2r0":"V","c3r0":"V","c0r1":"G","c5r1":"G","c2r1":"L","c3r1":"L","c0r2":"V","c5r2":"V","c1r2":"L","c4r2":"L","c2r2":"G","c3r2":"G","c1r3":"G","c4r3":"G","c2r3":"V","c3r3":"V","c0r4":"G","c5r4":"G","c1r4":"V","c4r4":"V","c0r5":"V","c5r5":"V","c1r5":"L","c4r5":"L","c2r5":"G","c3r5":"G","c1r1":"M","c4r1":"M","c0r3":"L","c5r3":"L","c2r4":"V","c3r4":"V"},"solutions":37}
{"id":"p11","ch":4,"d":6,"title":"Four Folds","idea":"two mirror lines at once make four copies","kind":"symmetry","board":{"w":600,"h":600},"palette":["G","L","V","M"],"minColours":4,"axis":"both","element":"initial","regions":[{"id":"c0r0","shapes":[{"t":"rect","x":4,"y":4,"w":74,"h":74}]},{"id":"c1r0","shapes":[{"t":"rect","x":78,"y":4,"w":74,"h":74}]},{"id":"c2r0","shapes":[{"t":"rect","x":152,"y":4,"w":74,"h":74}]},{"id":"c3r0","shapes":[{"t":"rect","x":226,"y":4,"w":74,"h":74}]},{"id":"c4r0","shapes":[{"t":"rect","x":300,"y":4,"w":74,"h":74}]},{"id":"c5r0","shapes":[{"t":"rect","x":374,"y":4,"w":74,"h":74}]},{"id":"c6r0","shapes":[{"t":"rect","x":448,"y":4,"w":74,"h":74}]},{"id":"c7r0","shapes":[{"t":"rect","x":522,"y":4,"w":74,"h":74}]},{"id":"c0r1","shapes":[{"t":"rect","x":4,"y":78,"w":74,"h":74}]},{"id":"c1r1","shapes":[{"t":"rect","x":78,"y":78,"w":74,"h":74}]},{"id":"c2r1","shapes":[{"t":"rect","x":152,"y":78,"w":74,"h":74}]},{"id":"c3r1","shapes":[{"t":"rect","x":226,"y":78,"w":74,"h":74}]},{"id":"c4r1","shapes":[{"t":"rect","x":300,"y":78,"w":74,"h":74}]},{"id":"c5r1","shapes":[{"t":"rect","x":374,"y":78,"w":74,"h":74}]},{"id":"c6r1","shapes":[{"t":"rect","x":448,"y":78,"w":74,"h":74}]},{"id":"c7r1","shapes":[{"t":"rect","x":522,"y":78,"w":74,"h":74}]},{"id":"c0r2","shapes":[{"t":"rect","x":4,"y":152,"w":74,"h":74}]},{"id":"c1r2","shapes":[{"t":"rect","x":78,"y":152,"w":74,"h":74}]},{"id":"c2r2","shapes":[{"t":"rect","x":152,"y":152,"w":74,"h":74}]},{"id":"c3r2","shapes":[{"t":"rect","x":226,"y":152,"w":74,"h":74}]},{"id":"c4r2","shapes":[{"t":"rect","x":300,"y":152,"w":74,"h":74}]},{"id":"c5r2","shapes":[{"t":"rect","x":374,"y":152,"w":74,"h":74}]},{"id":"c6r2","shapes":[{"t":"rect","x":448,"y":152,"w":74,"h":74}]},{"id":"c7r2","shapes":[{"t":"rect","x":522,"y":152,"w":74,"h":74}]},{"id":"c0r3","shapes":[{"t":"rect","x":4,"y":226,"w":74,"h":74}]},{"id":"c1r3","shapes":[{"t":"rect","x":78,"y":226,"w":74,"h":74}]},{"id":"c2r3","shapes":[{"t":"rect","x":152,"y":226,"w":74,"h":74}]},{"id":"c3r3","shapes":[{"t":"rect","x":226,"y":226,"w":74,"h":74}]},{"id":"c4r3","shapes":[{"t":"rect","x":300,"y":226,"w":74,"h":74}]},{"id":"c5r3","shapes":[{"t":"rect","x":374,"y":226,"w":74,"h":74}]},{"id":"c6r3","shapes":[{"t":"rect","x":448,"y":226,"w":74,"h":74}]},{"id":"c7r3","shapes":[{"t":"rect","x":522,"y":226,"w":74,"h":74}]},{"id":"c0r4","shapes":[{"t":"rect","x":4,"y":300,"w":74,"h":74}]},{"id":"c1r4","shapes":[{"t":"rect","x":78,"y":300,"w":74,"h":74}]},{"id":"c2r4","shapes":[{"t":"rect","x":152,"y":300,"w":74,"h":74}]},{"id":"c3r4","shapes":[{"t":"rect","x":226,"y":300,"w":74,"h":74}]},{"id":"c4r4","shapes":[{"t":"rect","x":300,"y":300,"w":74,"h":74}]},{"id":"c5r4","shapes":[{"t":"rect","x":374,"y":300,"w":74,"h":74}]},{"id":"c6r4","shapes":[{"t":"rect","x":448,"y":300,"w":74,"h":74}]},{"id":"c7r4","shapes":[{"t":"rect","x":522,"y":300,"w":74,"h":74}]},{"id":"c0r5","shapes":[{"t":"rect","x":4,"y":374,"w":74,"h":74}]},{"id":"c1r5","shapes":[{"t":"rect","x":78,"y":374,"w":74,"h":74}]},{"id":"c2r5","shapes":[{"t":"rect","x":152,"y":374,"w":74,"h":74}]},{"id":"c3r5","shapes":[{"t":"rect","x":226,"y":374,"w":74,"h":74}]},{"id":"c4r5","shapes":[{"t":"rect","x":300,"y":374,"w":74,"h":74}]},{"id":"c5r5","shapes":[{"t":"rect","x":374,"y":374,"w":74,"h":74}]},{"id":"c6r5","shapes":[{"t":"rect","x":448,"y":374,"w":74,"h":74}]},{"id":"c7r5","shapes":[{"t":"rect","x":522,"y":374,"w":74,"h":74}]},{"id":"c0r6","shapes":[{"t":"rect","x":4,"y":448,"w":74,"h":74}]},{"id":"c1r6","shapes":[{"t":"rect","x":78,"y":448,"w":74,"h":74}]},{"id":"c2r6","shapes":[{"t":"rect","x":152,"y":448,"w":74,"h":74}]},{"id":"c3r6","shapes":[{"t":"rect","x":226,"y":448,"w":74,"h":74}]},{"id":"c4r6","shapes":[{"t":"rect","x":300,"y":448,"w":74,"h":74}]},{"id":"c5r6","shapes":[{"t":"rect","x":374,"y":448,"w":74,"h":74}]},{"id":"c6r6","shapes":[{"t":"rect","x":448,"y":448,"w":74,"h":74}]},{"id":"c7r6","shapes":[{"t":"rect","x":522,"y":448,"w":74,"h":74}]},{"id":"c0r7","shapes":[{"t":"rect","x":4,"y":522,"w":74,"h":74}]},{"id":"c1r7","shapes":[{"t":"rect","x":78,"y":522,"w":74,"h":74}]},{"id":"c2r7","shapes":[{"t":"rect","x":152,"y":522,"w":74,"h":74}]},{"id":"c3r7","shapes":[{"t":"rect","x":226,"y":522,"w":74,"h":74}]},{"id":"c4r7","shapes":[{"t":"rect","x":300,"y":522,"w":74,"h":74}]},{"id":"c5r7","shapes":[{"t":"rect","x":374,"y":522,"w":74,"h":74}]},{"id":"c6r7","shapes":[{"t":"rect","x":448,"y":522,"w":74,"h":74}]},{"id":"c7r7","shapes":[{"t":"rect","x":522,"y":522,"w":74,"h":74}]}],"orbits":[["c0r0","c0r7","c7r0","c7r7"],["c1r0","c1r7","c6r0","c6r7"],["c2r0","c2r7","c5r0","c5r7"],["c3r0","c3r7","c4r0","c4r7"],["c0r1","c0r6","c7r1","c7r6"],["c1r1","c1r6","c6r1","c6r6"],["c2r1","c2r6","c5r1","c5r6"],["c3r1","c3r6","c4r1","c4r6"],["c0r2","c0r5","c7r2","c7r5"],["c1r2","c1r5","c6r2","c6r5"],["c2r2","c2r5","c5r2","c5r5"],["c3r2","c3r5","c4r2","c4r5"],["c0r3","c0r4","c7r3","c7r4"],["c1r3","c1r4","c6r3","c6r4"],["c2r3","c2r4","c5r3","c5r4"],["c3r3","c3r4","c4r3","c4r4"]],"given":{"c7r0":"L","c1r0":"V","c2r7":"G","c3r0":"L","c7r6":"V","c2r6":"G","c3r6":"V","c0r2":"G","c1r5":"G","c4r2":"G","c0r3":"L","c1r3":"V","c5r3":"G","c3r4":"L"},"solution":{"c0r0":"L","c0r7":"L","c7r0":"L","c7r7":"L","c1r0":"V","c1r7":"V","c6r0":"V","c6r7":"V","c2r0":"G","c2r7":"G","c5r0":"G","c5r7":"G","c3r0":"L","c3r7":"L","c4r0":"L","c4r7":"L","c0r1":"V","c0r6":"V","c7r1":"V","c7r6":"V","c2r1":"G","c2r6":"G","c5r1":"G","c5r6":"G","c3r1":"V","c3r6":"V","c4r1":"V","c4r6":"V","c0r2":"G","c0r5":"G","c7r2":"G","c7r5":"G","c1r2":"G","c1r5":"G","c6r2":"G","c6r5":"G","c3r2":"G","c3r5":"G","c4r2":"G","c4r5":"G","c0r3":"L","c0r4":"L","c7r3":"L","c7r4":"L","c1r3":"V","c1r4":"V","c6r3":"V","c6r4":"V","c2r3":"G","c2r4":"G","c5r3":"G","c5r4":"G","c3r3":"L","c3r4":"L","c4r3":"L","c4r4":"L","c1r1":"M","c1r6":"M","c6r1":"M","c6r6":"M","c2r2":"L","c2r5":"L","c5r2":"L","c5r5":"L"},"solutions":7}
{"id":"p12","ch":4,"d":7,"title":"Mia's Rose Window","idea":"turning symmetry: it looks the same when turned a third of the way round, and when flipped","kind":"symmetry","board":{"w":600,"h":600},"palette":["G","L","V","M"],"minColours":4,"axis":"turn3","element":"window","regions":[{"id":"hub","shapes":[{"t":"circle","cx":300,"cy":300,"r":100}]},{"id":"k0s0","shapes":[{"t":"poly","pts":[[300,110],[309.9,110.3],[319.9,111],[329.7,112.3],[339.5,114.2],[349.2,116.5],[358.7,119.3],[368.1,122.6],[377.3,126.4],[386.3,130.7],[395,135.5],[350,213.4],[345.4,210.9],[340.7,208.6],[335.8,206.6],[330.9,204.9],[325.9,203.4],[320.8,202.2],[315.6,201.2],[310.5,200.5],[305.2,200.1],[300,200]]}]},{"id":"k0s1","shapes":[{"t":"poly","pts":[[395,135.5],[403.5,140.7],[411.7,146.3],[419.6,152.3],[427.1,158.8],[434.4,165.6],[441.2,172.9],[447.7,180.4],[453.7,188.3],[459.3,196.5],[464.5,205],[386.6,250],[383.9,245.5],[380.9,241.2],[377.7,237.1],[374.3,233.1],[370.7,229.3],[366.9,225.7],[362.9,222.3],[358.8,219.1],[354.5,216.1],[350,213.4]]}]},{"id":"k0s2","shapes":[{"t":"poly","pts":[[464.5,205],[469.3,213.7],[473.6,222.7],[477.4,231.9],[480.7,241.3],[483.5,250.8],[485.8,260.5],[487.7,270.3],[489,280.1],[489.7,290.1],[490,300],[400,300],[399.9,294.8],[399.5,289.5],[398.8,284.4],[397.8,279.2],[396.6,274.1],[395.1,269.1],[393.4,264.2],[391.4,259.3],[389.1,254.6],[386.6,250]]}]},{"id":"k0s3","shapes":[{"t":"poly","pts":[[490,300],[489.7,309.9],[489,319.9],[487.7,329.7],[485.8,339.5],[483.5,349.2],[480.7,358.7],[477.4,368.1],[473.6,377.3],[469.3,386.3],[464.5,395],[386.6,350],[389.1,345.4],[391.4,340.7],[393.4,335.8],[395.1,330.9],[396.6,325.9],[397.8,320.8],[398.8,315.6],[399.5,310.5],[399.9,305.2],[400,300]]}]},{"id":"k0s4","shapes":[{"t":"poly","pts":[[464.5,395],[459.3,403.5],[453.7,411.7],[447.7,419.6],[441.2,427.1],[434.4,434.4],[427.1,441.2],[419.6,447.7],[411.7,453.7],[403.5,459.3],[395,464.5],[350,386.6],[354.5,383.9],[358.8,380.9],[362.9,377.7],[366.9,374.3],[370.7,370.7],[374.3,366.9],[377.7,362.9],[380.9,358.8],[383.9,354.5],[386.6,350]]}]},{"id":"k0s5","shapes":[{"t":"poly","pts":[[395,464.5],[386.3,469.3],[377.3,473.6],[368.1,477.4],[358.7,480.7],[349.2,483.5],[339.5,485.8],[329.7,487.7],[319.9,489],[309.9,489.7],[300,490],[300,400],[305.2,399.9],[310.5,399.5],[315.6,398.8],[320.8,397.8],[325.9,396.6],[330.9,395.1],[335.8,393.4],[340.7,391.4],[345.4,389.1],[350,386.6]]}]},{"id":"k0s6","shapes":[{"t":"poly","pts":[[300,490],[290.1,489.7],[280.1,489],[270.3,487.7],[260.5,485.8],[250.8,483.5],[241.3,480.7],[231.9,477.4],[222.7,473.6],[213.7,469.3],[205,464.5],[250,386.6],[254.6,389.1],[259.3,391.4],[264.2,393.4],[269.1,395.1],[274.1,396.6],[279.2,397.8],[284.4,398.8],[289.5,399.5],[294.8,399.9],[300,400]]}]},{"id":"k0s7","shapes":[{"t":"poly","pts":[[205,464.5],[196.5,459.3],[188.3,453.7],[180.4,447.7],[172.9,441.2],[165.6,434.4],[158.8,427.1],[152.3,419.6],[146.3,411.7],[140.7,403.5],[135.5,395],[213.4,350],[216.1,354.5],[219.1,358.8],[222.3,362.9],[225.7,366.9],[229.3,370.7],[233.1,374.3],[237.1,377.7],[241.2,380.9],[245.5,383.9],[250,386.6]]}]},{"id":"k0s8","shapes":[{"t":"poly","pts":[[135.5,395],[130.7,386.3],[126.4,377.3],[122.6,368.1],[119.3,358.7],[116.5,349.2],[114.2,339.5],[112.3,329.7],[111,319.9],[110.3,309.9],[110,300],[200,300],[200.1,305.2],[200.5,310.5],[201.2,315.6],[202.2,320.8],[203.4,325.9],[204.9,330.9],[206.6,335.8],[208.6,340.7],[210.9,345.4],[213.4,350]]}]},{"id":"k0s9","shapes":[{"t":"poly","pts":[[110,300],[110.3,290.1],[111,280.1],[112.3,270.3],[114.2,260.5],[116.5,250.8],[119.3,241.3],[122.6,231.9],[126.4,222.7],[130.7,213.7],[135.5,205],[213.4,250],[210.9,254.6],[208.6,259.3],[206.6,264.2],[204.9,269.1],[203.4,274.1],[202.2,279.2],[201.2,284.4],[200.5,289.5],[200.1,294.8],[200,300]]}]},{"id":"k0s10","shapes":[{"t":"poly","pts":[[135.5,205],[140.7,196.5],[146.3,188.3],[152.3,180.4],[158.8,172.9],[165.6,165.6],[172.9,158.8],[180.4,152.3],[188.3,146.3],[196.5,140.7],[205,135.5],[250,213.4],[245.5,216.1],[241.2,219.1],[237.1,222.3],[233.1,225.7],[229.3,229.3],[225.7,233.1],[222.3,237.1],[219.1,241.2],[216.1,245.5],[213.4,250]]}]},{"id":"k0s11","shapes":[{"t":"poly","pts":[[205,135.5],[213.7,130.7],[222.7,126.4],[231.9,122.6],[241.3,119.3],[250.8,116.5],[260.5,114.2],[270.3,112.3],[280.1,111],[290.1,110.3],[300,110],[300,200],[294.8,200.1],[289.5,200.5],[284.4,201.2],[279.2,202.2],[274.1,203.4],[269.1,204.9],[264.2,206.6],[259.3,208.6],[254.6,210.9],[250,213.4]]}]},{"id":"k1s0","shapes":[{"t":"poly","pts":[[300,10],[315.2,10.4],[330.3,11.6],[345.4,13.6],[360.3,16.3],[375.1,19.9],[389.6,24.2],[403.9,29.3],[418,35.1],[431.7,41.6],[445,48.9],[395,135.5],[386.3,130.7],[377.3,126.4],[368.1,122.6],[358.7,119.3],[349.2,116.5],[339.5,114.2],[329.7,112.3],[319.9,111],[309.9,110.3],[300,110]]}]},{"id":"k1s1","shapes":[{"t":"poly","pts":[[445,48.9],[457.9,56.8],[470.5,65.4],[482.5,74.6],[494,84.5],[505.1,94.9],[515.5,106],[525.4,117.5],[534.6,129.5],[543.2,142.1],[551.1,155],[464.5,205],[459.3,196.5],[453.7,188.3],[447.7,180.4],[441.2,172.9],[434.4,165.6],[427.1,158.8],[419.6,152.3],[411.7,146.3],[403.5,140.7],[395,135.5]]}]},{"id":"k1s2","shapes":[{"t":"poly","pts":[[551.1,155],[558.4,168.3],[564.9,182],[570.7,196.1],[575.8,210.4],[580.1,224.9],[583.7,239.7],[586.4,254.6],[588.4,269.7],[589.6,284.8],[590,300],[490,300],[489.7,290.1],[489,280.1],[487.7,270.3],[485.8,260.5],[483.5,250.8],[480.7,241.3],[477.4,231.9],[473.6,222.7],[469.3,213.7],[464.5,205]]}]},{"id":"k1s3","shapes":[{"t":"poly","pts":[[590,300],[589.6,315.2],[588.4,330.3],[586.4,345.4],[583.7,360.3],[580.1,375.1],[575.8,389.6],[570.7,403.9],[564.9,418],[558.4,431.7],[551.1,445],[464.5,395],[469.3,386.3],[473.6,377.3],[477.4,368.1],[480.7,358.7],[483.5,349.2],[485.8,339.5],[487.7,329.7],[489,319.9],[489.7,309.9],[490,300]]}]},{"id":"k1s4","shapes":[{"t":"poly","pts":[[551.1,445],[543.2,457.9],[534.6,470.5],[525.4,482.5],[515.5,494],[505.1,505.1],[494,515.5],[482.5,525.4],[470.5,534.6],[457.9,543.2],[445,551.1],[395,464.5],[403.5,459.3],[411.7,453.7],[419.6,447.7],[427.1,441.2],[434.4,434.4],[441.2,427.1],[447.7,419.6],[453.7,411.7],[459.3,403.5],[464.5,395]]}]},{"id":"k1s5","shapes":[{"t":"poly","pts":[[445,551.1],[431.7,558.4],[418,564.9],[403.9,570.7],[389.6,575.8],[375.1,580.1],[360.3,583.7],[345.4,586.4],[330.3,588.4],[315.2,589.6],[300,590],[300,490],[309.9,489.7],[319.9,489],[329.7,487.7],[339.5,485.8],[349.2,483.5],[358.7,480.7],[368.1,477.4],[377.3,473.6],[386.3,469.3],[395,464.5]]}]},{"id":"k1s6","shapes":[{"t":"poly","pts":[[300,590],[284.8,589.6],[269.7,588.4],[254.6,586.4],[239.7,583.7],[224.9,580.1],[210.4,575.8],[196.1,570.7],[182,564.9],[168.3,558.4],[155,551.1],[205,464.5],[213.7,469.3],[222.7,473.6],[231.9,477.4],[241.3,480.7],[250.8,483.5],[260.5,485.8],[270.3,487.7],[280.1,489],[290.1,489.7],[300,490]]}]},{"id":"k1s7","shapes":[{"t":"poly","pts":[[155,551.1],[142.1,543.2],[129.5,534.6],[117.5,525.4],[106,515.5],[94.9,505.1],[84.5,494],[74.6,482.5],[65.4,470.5],[56.8,457.9],[48.9,445],[135.5,395],[140.7,403.5],[146.3,411.7],[152.3,419.6],[158.8,427.1],[165.6,434.4],[172.9,441.2],[180.4,447.7],[188.3,453.7],[196.5,459.3],[205,464.5]]}]},{"id":"k1s8","shapes":[{"t":"poly","pts":[[48.9,445],[41.6,431.7],[35.1,418],[29.3,403.9],[24.2,389.6],[19.9,375.1],[16.3,360.3],[13.6,345.4],[11.6,330.3],[10.4,315.2],[10,300],[110,300],[110.3,309.9],[111,319.9],[112.3,329.7],[114.2,339.5],[116.5,349.2],[119.3,358.7],[122.6,368.1],[126.4,377.3],[130.7,386.3],[135.5,395]]}]},{"id":"k1s9","shapes":[{"t":"poly","pts":[[10,300],[10.4,284.8],[11.6,269.7],[13.6,254.6],[16.3,239.7],[19.9,224.9],[24.2,210.4],[29.3,196.1],[35.1,182],[41.6,168.3],[48.9,155],[135.5,205],[130.7,213.7],[126.4,222.7],[122.6,231.9],[119.3,241.3],[116.5,250.8],[114.2,260.5],[112.3,270.3],[111,280.1],[110.3,290.1],[110,300]]}]},{"id":"k1s10","shapes":[{"t":"poly","pts":[[48.9,155],[56.8,142.1],[65.4,129.5],[74.6,117.5],[84.5,106],[94.9,94.9],[106,84.5],[117.5,74.6],[129.5,65.4],[142.1,56.8],[155,48.9],[205,135.5],[196.5,140.7],[188.3,146.3],[180.4,152.3],[172.9,158.8],[165.6,165.6],[158.8,172.9],[152.3,180.4],[146.3,188.3],[140.7,196.5],[135.5,205]]}]},{"id":"k1s11","shapes":[{"t":"poly","pts":[[155,48.9],[168.3,41.6],[182,35.1],[196.1,29.3],[210.4,24.2],[224.9,19.9],[239.7,16.3],[254.6,13.6],[269.7,11.6],[284.8,10.4],[300,10],[300,110],[290.1,110.3],[280.1,111],[270.3,112.3],[260.5,114.2],[250.8,116.5],[241.3,119.3],[231.9,122.6],[222.7,126.4],[213.7,130.7],[205,135.5]]}]}],"orbits":[["hub"],["k0s0","k0s3","k0s4","k0s7","k0s8","k0s11"],["k0s1","k0s2","k0s5","k0s6","k0s9","k0s10"],["k1s0","k1s3","k1s4","k1s7","k1s8","k1s11"],["k1s1","k1s2","k1s5","k1s6","k1s9","k1s10"]],"given":{"hub":"L","k0s7":"G","k1s2":"G"},"solution":{"hub":"L","k0s0":"G","k0s3":"G","k0s4":"G","k0s7":"G","k0s8":"G","k0s11":"G","k1s1":"G","k1s2":"G","k1s5":"G","k1s6":"G","k1s9":"G","k1s10":"G","k0s1":"V","k0s2":"V","k0s5":"V","k0s6":"V","k0s9":"V","k0s10":"V","k1s0":"M","k1s3":"M","k1s4":"M","k1s7":"M","k1s8":"M","k1s11":"M"},"solutions":2}
{"id":"p13","ch":5,"d":6,"title":"Olivia's Border","idea":"a border repeats one unit; the unit may be found more than one way","kind":"period","board":{"w":600,"h":600},"palette":["G","L","V","M"],"maxUnit":4,"repeats":2,"ring":false,"minColours":3,"element":"border","regions":[{"id":"b0","shapes":[{"t":"rect","x":4,"y":263,"w":74,"h":74}]},{"id":"b1","shapes":[{"t":"rect","x":78,"y":263,"w":74,"h":74}]},{"id":"b2","shapes":[{"t":"rect","x":152,"y":263,"w":74,"h":74}]},{"id":"b3","shapes":[{"t":"rect","x":226,"y":263,"w":74,"h":74}]},{"id":"b4","shapes":[{"t":"rect","x":300,"y":263,"w":74,"h":74}]},{"id":"b5","shapes":[{"t":"rect","x":374,"y":263,"w":74,"h":74}]},{"id":"b6","shapes":[{"t":"rect","x":448,"y":263,"w":74,"h":74}]},{"id":"b7","shapes":[{"t":"rect","x":522,"y":263,"w":74,"h":74}]}],"given":{"b0":"G","b2":"L","b5":"L","b7":"M"},"solution":{"b0":"G","b1":"M","b2":"L","b3":"G","b4":"M","b5":"L","b6":"G","b7":"M"},"solutions":2}
{"id":"p14","ch":5,"d":7,"title":"Round the Corners","idea":"a border that closes on itself needs a unit that fits a whole number of times","kind":"period","board":{"w":600,"h":600},"palette":["G","L","V","M"],"maxUnit":6,"repeats":3,"ring":true,"minColours":3,"element":"border","regions":[{"id":"b0","shapes":[{"t":"rect","x":26,"y":66,"w":92,"h":92}]},{"id":"b1","shapes":[{"t":"rect","x":118,"y":66,"w":92,"h":92}]},{"id":"b2","shapes":[{"t":"rect","x":210,"y":66,"w":92,"h":92}]},{"id":"b3","shapes":[{"t":"rect","x":302,"y":66,"w":92,"h":92}]},{"id":"b4","shapes":[{"t":"rect","x":394,"y":66,"w":92,"h":92}]},{"id":"b5","shapes":[{"t":"rect","x":486,"y":66,"w":92,"h":92}]},{"id":"b6","shapes":[{"t":"rect","x":486,"y":158,"w":92,"h":92}]},{"id":"b7","shapes":[{"t":"rect","x":486,"y":250,"w":92,"h":92}]},{"id":"b8","shapes":[{"t":"rect","x":486,"y":342,"w":92,"h":92}]},{"id":"b9","shapes":[{"t":"rect","x":486,"y":434,"w":92,"h":92}]},{"id":"b10","shapes":[{"t":"rect","x":394,"y":434,"w":92,"h":92}]},{"id":"b11","shapes":[{"t":"rect","x":302,"y":434,"w":92,"h":92}]},{"id":"b12","shapes":[{"t":"rect","x":210,"y":434,"w":92,"h":92}]},{"id":"b13","shapes":[{"t":"rect","x":118,"y":434,"w":92,"h":92}]},{"id":"b14","shapes":[{"t":"rect","x":26,"y":434,"w":92,"h":92}]},{"id":"b15","shapes":[{"t":"rect","x":26,"y":342,"w":92,"h":92}]},{"id":"b16","shapes":[{"t":"rect","x":26,"y":250,"w":92,"h":92}]},{"id":"b17","shapes":[{"t":"rect","x":26,"y":158,"w":92,"h":92}]}],"given":{"b0":"G","b3":"G","b6":"G","b10":"M","b14":"L","b17":"L"},"solution":{"b0":"G","b1":"M","b2":"L","b3":"G","b4":"M","b5":"L","b6":"G","b7":"M","b8":"L","b9":"G","b10":"M","b11":"L","b12":"G","b13":"M","b14":"L","b15":"G","b16":"M","b17":"L"},"solutions":4}
{"id":"p15","ch":5,"d":7,"title":"The Honeycomb Floor","idea":"a tessellation: shapes with no gaps; three paints and no two touching hexagons alike","kind":"proper","board":{"w":600,"h":600},"palette":["G","L","V"],"element":"floor","regions":[{"id":"h02","shapes":[{"t":"poly","pts":[[153.2,272.8],[153.2,327.3],[106,354.5],[58.8,327.3],[58.8,272.8],[106,245.5]]}]},{"id":"h03","shapes":[{"t":"poly","pts":[[201.7,356.8],[201.7,411.3],[154.5,438.5],[107.3,411.3],[107.3,356.8],[154.5,329.5]]}]},{"id":"h04","shapes":[{"t":"poly","pts":[[250.2,440.8],[250.2,495.3],[203,522.5],[155.8,495.3],[155.8,440.8],[203,413.5]]}]},{"id":"h11","shapes":[{"t":"poly","pts":[[201.7,188.8],[201.7,243.3],[154.5,270.5],[107.3,243.3],[107.3,188.8],[154.5,161.5]]}]},{"id":"h12","shapes":[{"t":"poly","pts":[[250.2,272.8],[250.2,327.3],[203,354.5],[155.8,327.3],[155.8,272.8],[203,245.5]]}]},{"id":"h13","shapes":[{"t":"poly","pts":[[298.7,356.8],[298.7,411.3],[251.5,438.5],[204.3,411.3],[204.3,356.8],[251.5,329.5]]}]},{"id":"h14","shapes":[{"t":"poly","pts":[[347.2,440.8],[347.2,495.3],[300,522.5],[252.8,495.3],[252.8,440.8],[300,413.5]]}]},{"id":"h20","shapes":[{"t":"poly","pts":[[250.2,104.8],[250.2,159.3],[203,186.5],[155.8,159.3],[155.8,104.8],[203,77.5]]}]},{"id":"h21","shapes":[{"t":"poly","pts":[[298.7,188.8],[298.7,243.3],[251.5,270.5],[204.3,243.3],[204.3,188.8],[251.5,161.5]]}]},{"id":"h22","shapes":[{"t":"poly","pts":[[347.2,272.8],[347.2,327.3],[300,354.5],[252.8,327.3],[252.8,272.8],[300,245.5]]}]},{"id":"h23","shapes":[{"t":"poly","pts":[[395.7,356.8],[395.7,411.3],[348.5,438.5],[301.3,411.3],[301.3,356.8],[348.5,329.5]]}]},{"id":"h24","shapes":[{"t":"poly","pts":[[444.2,440.8],[444.2,495.3],[397,522.5],[349.8,495.3],[349.8,440.8],[397,413.5]]}]},{"id":"h30","shapes":[{"t":"poly","pts":[[347.2,104.8],[347.2,159.3],[300,186.5],[252.8,159.3],[252.8,104.8],[300,77.5]]}]},{"id":"h31","shapes":[{"t":"poly","pts":[[395.7,188.8],[395.7,243.3],[348.5,270.5],[301.3,243.3],[301.3,188.8],[348.5,161.5]]}]},{"id":"h32","shapes":[{"t":"poly","pts":[[444.2,272.8],[444.2,327.3],[397,354.5],[349.8,327.3],[349.8,272.8],[397,245.5]]}]},{"id":"h33","shapes":[{"t":"poly","pts":[[492.7,356.8],[492.7,411.3],[445.5,438.5],[398.3,411.3],[398.3,356.8],[445.5,329.5]]}]},{"id":"h40","shapes":[{"t":"poly","pts":[[444.2,104.8],[444.2,159.3],[397,186.5],[349.8,159.3],[349.8,104.8],[397,77.5]]}]},{"id":"h41","shapes":[{"t":"poly","pts":[[492.7,188.8],[492.7,243.3],[445.5,270.5],[398.3,243.3],[398.3,188.8],[445.5,161.5]]}]},{"id":"h42","shapes":[{"t":"poly","pts":[[541.2,272.8],[541.2,327.3],[494,354.5],[446.8,327.3],[446.8,272.8],[494,245.5]]}]}],"edges":[["h02","h12"],["h02","h11"],["h02","h03"],["h03","h13"],["h03","h12"],["h03","h04"],["h04","h14"],["h04","h13"],["h11","h21"],["h11","h20"],["h11","h12"],["h12","h22"],["h12","h21"],["h12","h13"],["h13","h23"],["h13","h22"],["h13","h14"],["h14","h24"],["h14","h23"],["h20","h30"],["h20","h21"],["h21","h31"],["h21","h30"],["h21","h22"],["h22","h32"],["h22","h31"],["h22","h23"],["h23","h33"],["h23","h32"],["h23","h24"],["h24","h33"],["h30","h40"],["h30","h31"],["h31","h41"],["h31","h40"],["h31","h32"],["h32","h42"],["h32","h41"],["h32","h33"],["h33","h42"],["h40","h41"],["h41","h42"]],"given":{"h22":"G","h41":"G"},"solution":{"h22":"G","h41":"G","h12":"L","h13":"V","h03":"G","h02":"V","h04":"L","h11":"G","h14":"G","h21":"V","h20":"L","h23":"L","h24":"V","h30":"G","h31":"L","h32":"V","h33":"G","h40":"V","h42":"L"},"solutions":2}
{"id":"p16","ch":6,"d":8,"title":"Nine Fields, Three Paints","idea":"no two neighbouring lands alike; look ahead","kind":"proper","board":{"w":1000,"h":750},"palette":["G","L","V"],"element":"map","regions":[{"id":"m0","seed":[167,219],"shapes":[{"t":"poly","pts":[[0,0],[348.3,0],[366.8,278.6],[216.3,387],[0,72.9]]}]},{"id":"m1","seed":[557,193],"shapes":[{"t":"poly","pts":[[348.3,0],[642.6,0],[739.5,319.7],[714.4,422],[632.8,456.8],[366.8,278.6]]}]},{"id":"m2","seed":[821,113],"shapes":[{"t":"poly","pts":[[642.6,0],[1000,0],[1000,117.5],[739.5,319.7]]}]},{"id":"m3","seed":[77,281],"shapes":[{"t":"poly","pts":[[0,459.4],[0,72.9],[216.3,387],[188.1,425.7]]}]},{"id":"m4","seed":[360,487],"shapes":[{"t":"poly","pts":[[307.3,664],[188.1,425.7],[216.3,387],[366.8,278.6],[632.8,456.8],[608.1,505.9]]}]},{"id":"m5","seed":[960,292],"shapes":[{"t":"poly","pts":[[1000,117.5],[1000,556.2],[714.4,422],[739.5,319.7]]}]},{"id":"m6","seed":[134,600],"shapes":[{"t":"poly","pts":[[277.5,750],[0,750],[0,459.4],[188.1,425.7],[307.3,664]]}]},{"id":"m7","seed":[483,721],"shapes":[{"t":"poly","pts":[[631,750],[277.5,750],[307.3,664],[608.1,505.9]]}]},{"id":"m8","seed":[771,694],"shapes":[{"t":"poly","pts":[[1000,556.2],[1000,750],[631,750],[608.1,505.9],[632.8,456.8],[714.4,422]]}]}],"edges":[["m0","m1"],["m0","m4"],["m0","m3"],["m1","m2"],["m1","m5"],["m1","m8"],["m1","m4"],["m2","m5"],["m3","m4"],["m3","m6"],["m4","m6"],["m4","m8"],["m4","m7"],["m5","m8"],["m6","m7"],["m7","m8"]],"given":{"m4":"G"},"solution":{"m4":"G","m0":"L","m1":"V","m3":"V","m6":"L","m7":"V","m8":"L","m5":"G","m2":"L"},"solutions":2}
{"id":"p17","ch":6,"d":9,"title":"The Priory Ring","idea":"some maps need a fourth paint, and gold is scarce","kind":"proper","board":{"w":1000,"h":750},"palette":["G","L","V","M"],"element":"map","regions":[{"id":"m0","seed":[228,225],"shapes":[{"t":"poly","pts":[[0,0],[11.9,0],[376.5,190.6],[285.7,307.5],[0,159.5]]}]},{"id":"m1","seed":[320,49],"shapes":[{"t":"poly","pts":[[11.9,0],[560.1,0],[491.2,167.2],[376.5,190.6]]}]},{"id":"m2","seed":[696,204],"shapes":[{"t":"poly","pts":[[560.1,0],[822.3,0],[782.2,318.1],[650.5,361.1],[550.3,301.5],[491.2,167.2]]}]},{"id":"m3","seed":[894,229],"shapes":[{"t":"poly","pts":[[822.3,0],[1000,0],[1000,411.2],[953.4,402.2],[782.2,318.1]]}]},{"id":"m4","seed":[185,308],"shapes":[{"t":"poly","pts":[[0,528.8],[0,159.5],[285.7,307.5],[250.4,504.6]]}]},{"id":"m5","seed":[380,343],"shapes":[{"t":"poly","pts":[[250.4,504.6],[285.7,307.5],[376.5,190.6],[491.2,167.2],[550.3,301.5],[348.9,534.7],[309.2,529.5]]}]},{"id":"m6","seed":[534,476],"shapes":[{"t":"poly","pts":[[567.2,711.4],[348.9,534.7],[550.3,301.5],[650.5,361.1],[655.9,450.5]]}]},{"id":"m7","seed":[780,461],"shapes":[{"t":"poly","pts":[[784.4,516.3],[655.9,450.5],[650.5,361.1],[782.2,318.1],[953.4,402.2]]}]},{"id":"m8","seed":[224,710],"shapes":[{"t":"poly","pts":[[271.7,750],[0,750],[0,528.8],[250.4,504.6],[309.2,529.5]]}]},{"id":"m9","seed":[330,728],"shapes":[{"t":"poly","pts":[[584.5,750],[271.7,750],[309.2,529.5],[348.9,534.7],[567.2,711.4]]}]},{"id":"m10","seed":[737,545],"shapes":[{"t":"poly","pts":[[794,750],[584.5,750],[567.2,711.4],[655.9,450.5],[784.4,516.3]]}]},{"id":"m11","seed":[834,541],"shapes":[{"t":"poly","pts":[[1000,411.2],[1000,750],[794,750],[784.4,516.3],[953.4,402.2]]}]}],"edges":[["m0","m1"],["m0","m5"],["m0","m4"],["m1","m2"],["m1","m5"],["m2","m3"],["m2","m7"],["m2","m6"],["m2","m5"],["m3","m11"],["m3","m7"],["m4","m5"],["m4","m8"],["m5","m6"],["m5","m9"],["m5","m8"],["m6","m9"],["m6","m7"],["m6","m10"],["m7","m10"],["m7","m11"],["m8","m9"],["m9","m10"],["m10","m11"]],"given":{},"supply":{"G":1},"note":"m6 is the Priory: five fields surround it in a ring. An odd ring plus its centre needs four paints, and there is gold for one land only.","solution":{"m0":"L","m1":"V","m5":"M","m2":"G","m4":"V","m8":"L","m9":"V","m6":"L","m10":"M","m7":"V","m11":"L","m3":"M"},"solutions":12}
{"id":"p18","ch":6,"d":10,"title":"Luke's Night Map","idea":"four paints, a little gold, four lands already painted","kind":"proper","board":{"w":1000,"h":750},"palette":["G","L","V","M"],"element":"map","regions":[{"id":"m0","seed":[62,171],"shapes":[{"t":"poly","pts":[[0,0],[181.3,0],[53.6,317.4],[0,341.6]]}]},{"id":"m1","seed":[413,27],"shapes":[{"t":"poly","pts":[[202,0],[514.7,0],[498.8,112.8],[448.3,143.1],[322.4,177.5]]}]},{"id":"m2","seed":[605,54],"shapes":[{"t":"poly","pts":[[514.7,0],[770.7,0],[763.3,126.5],[712.7,199.6],[498.8,112.8]]}]},{"id":"m3","seed":[929,73],"shapes":[{"t":"poly","pts":[[770.7,0],[1000,0],[1000,183],[763.3,126.5]]}]},{"id":"m4","seed":[149,206],"shapes":[{"t":"poly","pts":[[181.3,0],[202,0],[322.4,177.5],[305.3,279.7],[293.6,293.7],[53.6,317.4]]}]},{"id":"m5","seed":[477,261],"shapes":[{"t":"poly","pts":[[305.3,279.7],[322.4,177.5],[448.3,143.1],[587.2,390.5],[574.4,399.9]]}]},{"id":"m6","seed":[534,229],"shapes":[{"t":"poly","pts":[[587.2,390.5],[448.3,143.1],[498.8,112.8],[712.7,199.6],[705,335.5]]}]},{"id":"m7","seed":[887,249],"shapes":[{"t":"poly","pts":[[1000,183],[1000,387.8],[783.6,393.1],[705,335.5],[712.7,199.6],[763.3,126.5]]}]},{"id":"m8","seed":[169,408],"shapes":[{"t":"poly","pts":[[0,523.4],[0,341.6],[53.6,317.4],[293.6,293.7],[281.3,537.4],[252.5,561]]}]},{"id":"m9","seed":[406,420],"shapes":[{"t":"poly","pts":[[281.3,537.4],[293.6,293.7],[305.3,279.7],[574.4,399.9],[559.6,434.8],[457.8,551.4]]}]},{"id":"m10","seed":[677,535],"shapes":[{"t":"poly","pts":[[706.4,675.4],[559.6,434.8],[574.4,399.9],[587.2,390.5],[705,335.5],[783.6,393.1],[785.5,532.8]]}]},{"id":"m11","seed":[894,532],"shapes":[{"t":"poly","pts":[[1000,387.8],[1000,653.7],[785.5,532.8],[783.6,393.1]]}]},{"id":"m12","seed":[128,683],"shapes":[{"t":"poly","pts":[[259.8,750],[0,750],[0,523.4],[252.5,561]]}]},{"id":"m13","seed":[386,673],"shapes":[{"t":"poly","pts":[[541.4,750],[259.8,750],[252.5,561],[281.3,537.4],[457.8,551.4]]}]},{"id":"m14","seed":[595,585],"shapes":[{"t":"poly","pts":[[693.9,750],[541.4,750],[457.8,551.4],[559.6,434.8],[706.4,675.4]]}]},{"id":"m15","seed":[841,626],"shapes":[{"t":"poly","pts":[[1000,653.7],[1000,750],[693.9,750],[706.4,675.4],[785.5,532.8]]}]}],"edges":[["m0","m4"],["m0","m8"],["m1","m2"],["m1","m6"],["m1","m5"],["m1","m4"],["m2","m3"],["m2","m7"],["m2","m6"],["m3","m7"],["m4","m5"],["m4","m9"],["m4","m8"],["m5","m6"],["m5","m10"],["m5","m9"],["m6","m7"],["m6","m10"],["m7","m11"],["m7","m10"],["m8","m9"],["m8","m13"],["m8","m12"],["m9","m10"],["m9","m14"],["m9","m13"],["m10","m14"],["m10","m11"],["m10","m15"],["m11","m15"],["m12","m13"],["m13","m14"],["m14","m15"]],"given":{"m0":"G","m1":"L","m15":"V","m3":"M"},"supply":{"G":3},"solution":{"m0":"G","m1":"L","m15":"V","m3":"M","m2":"G","m4":"V","m5":"M","m6":"V","m7":"L","m10":"G","m9":"L","m8":"M","m11":"M","m13":"V","m12":"L","m14":"M"},"solutions":7}
```
<!-- puzzle-data:end -->

### 4.9 Verification report (generated)

Produced by `node docs/tools/verify.mjs --write`, which reads the block above. "solutions" is the exact count of distinct complete answers. "fewest paints" is the chromatic number for maps and the number of paints the stored solution uses for the rest. "needs a guess" says whether naked-single propagation alone cannot finish the map. "other facts" gives, per puzzle: the smallest paintable region in CSS pixels on the leaf (landscape 584 x 544 and portrait 676 x 552 boxes; the verifier fails anything under 64), for colour puzzles how often one drop more or less is rejected and whether hint level 2 followed literally from random shells finishes, for landscapes the solution count at five margins, for periods the unit lengths that occur, for maps whether painting in reading order fails and how much gold there is. The hint column runs the ladder (level 3 repeatedly) from 40 random partial colourings per puzzle, many of them blocked by her own wrong paint, and reports the worst number of steps and the number of "lift" steps; every step is checked to be legal (assigns only a free, unpainted region, never a given; the colouring still has a solution afterwards; lifts only painted regions).

<!-- verify:start -->
Desk rectangles (x, y, w, h) checked: no overlaps, inside the safe area, Audrey at least a quarter of the height, pots and shells and seals fit.

* landscape: home 24,16,84,100; seals 692,12,304,100; gilda 16,654,120,94; audrey 12,380,128,268; leaf 150,116,584,544; shelf 744,116,264,408; shells 744,532,264,88; next 744,656,264,84; scroll 150,668,584,80; Audrey 35% of the height; leaf 584 x 544.
* portrait: home 24,16,84,100; gilda 124,16,100,96; seals 388,12,356,100; leaf 46,116,676,552; tray 262,676,440,136; shells 262,816,264,84; next 528,816,224,84; scroll 262,912,490,92; audrey 8,704,244,296; Audrey 29% of the height; leaf 676 x 552.

| id | kind | d | solutions | fewest paints | needs a guess | stored solution valid | hint ladder from 40 random states | other facts |
|---|---|---|---|---|---|---|---|---|
| p01 | match | 1 | 1 | 3 pots | - | yes | ok, worst 4 steps, 26 lifts | smallest region red: 134 px landscape, 155 px portrait; one drop more or less is rejected 75% of the time; tolerance dE 9; hint 2 from random shells finishes in at most 0 steps |
| p02 | match | 2 | 30 | 4 pots | - | yes | ok, worst 4 steps, 29 lifts | smallest region sun: 94 px landscape, 109 px portrait; one drop more or less is rejected 100% of the time; tolerance dE 9; hint 2 from random shells finishes in at most 4 steps |
| p03 | match | 3 | 1,960 | 4 pots | - | yes | ok, worst 6 steps, 37 lifts | smallest region face: 70 px landscape, 81 px portrait; one drop more or less is rejected 78% of the time; tolerance dE 9; hint 2 from random shells finishes in at most 6 steps |
| p04 | recede | 3 | 3,480,278 | - | - | yes | ok, worst 4 steps, 14 lifts | smallest region bed: 82 px landscape, 95 px portrait; solutions by margin (used 0.12): 0.12: 3,480,278, 0.13: 2,953,435, 0.14: 2,488,777, 0.15: 2,067,191, 0.16: 1,677,660; hint 2 from random shells finishes in at most 9 steps |
| p05 | recede | 4 | 176,179 | - | - | yes | ok, worst 6 steps, 29 lifts | smallest region wall: 81 px landscape, 94 px portrait; solutions by margin (used 0.13): 0.12: 619,203, 0.13: 176,179, 0.14: 24,623, 0.15: 1,101, 0.16: 0; hint 2 from random shells finishes in at most 9 steps |
| p06 | shade | 5 | 1,604,519,701,056 | - | - | yes | ok, worst 7 steps, 36 lifts | smallest region moss.top: 86 px landscape, 100 px portrait; hint 2 from random shells finishes in at most 4 steps |
| p07 | fraction | 4 | 12 | 3 | - | yes | ok, worst 4 steps, 12 lifts | smallest region q0: 136 px landscape, 138 px portrait; the ruler has its own space; areas 1, 1, 1, 1 (total 4) |
| p08 | fraction | 5 | 840 | 4 | - | yes | ok, worst 8 steps, 21 lifts | smallest region w0: 106 px landscape, 108 px portrait; the ruler has its own space; areas 1, 1, 1, 1, 1, 1, 1, 1 (total 8) |
| p09 | fraction | 6 | 2 | 4 | - | yes | ok, worst 7 steps, 30 lifts | smallest region s2: 78 px landscape, 79 px portrait; the ruler has its own space; areas 8, 6, 4, 3, 2, 1 (total 24) |
| p10 | symmetry | 5 | 37 | 4 | - | yes | ok, worst 21 steps, 40 lifts | smallest region c0r0: 76 px landscape, 77 px portrait; 18 orbits, 3 free |
| p11 | symmetry | 6 | 7 | 4 | - | yes | ok, worst 48 steps, 40 lifts | smallest region c0r0: 65 px landscape, 66 px portrait; 16 orbits, 2 free |
| p12 | symmetry | 7 | 2 | 4 | - | yes | ok, worst 23 steps, 40 lifts | smallest region k0s2: 69 px landscape, 70 px portrait; 5 orbits, 2 free |
| p13 | period | 6 | 2 | 3 | - | yes | ok, worst 5 steps, 27 lifts | smallest region b0: 65 px landscape, 66 px portrait; unit lengths that occur: 3, 4; no whole unit is given in a row |
| p14 | period | 7 | 4 | 3 | - | yes | ok, worst 13 steps, 37 lifts | smallest region b0: 82 px landscape, 83 px portrait; unit lengths that occur: 3, 6; no whole unit is given in a row |
| p15 | proper | 7 | 2 | 3 | yes | yes | ok, worst 17 steps, 40 lifts | smallest region h03: 84 px landscape, 85 px portrait; painting in reading order with the first free paint fails; 19 lands, 42 borders |
| p16 | proper | 8 | 2 | 3 | yes | yes | ok, worst 9 steps, 35 lifts | smallest region m3: 99 px landscape, 115 px portrait; painting in reading order with the first free paint fails; 9 lands, 16 borders |
| p17 | proper | 9 | 12 | 4 | yes | yes | ok, worst 13 steps, 39 lifts | smallest region m0: 85 px landscape, 99 px portrait; painting in reading order with the first free paint fails; 12 lands, 24 borders; gold for 1 land only; in the 12 solutions the G paint (beyond the given lands) lands on m2, m6 |
| p18 | proper | 10 | 7 | 4 | yes | yes | ok, worst 13 steps, 39 lifts | smallest region m0: 82 px landscape, 95 px portrait; painting in reading order with the first free paint fails; 16 lands, 33 borders; gold for 3 lands only; in the 7 solutions the G paint (beyond the given lands) lands on m10, m13, m2, m7, m9 |

Lines: 228. Longest: pr.7 with 12 words ("I am Gilda. I live in the margin of the first page.").
Speakers: narrator, mommy, hugh, bella, daddy, mia, olivia, luke, tristan.
Result: all checks pass.
<!-- verify:end -->

### 4.10 The tile box (chapter 5 warm-up, not a puzzle)

On the first visit to chapter 5, before p13, the weaver's floor is empty (a 4 by 3 patch of lapis plain floor). On the shelf sit five tile chips: square, triangle, hexagon, pentagon (regular), circle. Tap a chip, then tap the floor: the tile stamps at the nearest slot of its own lattice (square: spacing = side; triangle: alternating up/down rows; hexagon: honeycomb; pentagon and circle: spacing = diameter * 0.95, so gaps remain). Every lattice reaches a tile past the floor's edge and is clipped by it, so a floor of squares, triangles or hexagons has no gap or sliver at all and the circles and pentagons leave their gaps on a dark floor; a finger dragged across the floor stamps every slot it passes. The floor sits in a walnut frame, the chips in a lined tray. Lines `c5.tile1` to `c5.tile4` and `c5.bees` fire as described in the table. A **Next** plaque appears after she has stamped the three fitting shapes; she may also continue at once with **Skip**. Free of any score, state, or solution.


## 5. What she builds, how it is kept, and free play

### 5.1 The Book of Larkspur Hill

The Book is the thing she builds. It is a real bound book she can open at any time from the **Book** seal on every screen, from the title (second row, after the story starts) and from every resting scene.

* **Contents.** Cover, then one page for each person whose page she has delivered, then (after the epilogue) the colophon. Pages that do not exist yet are simply not there: the Book has only what she made. No empty slots, no silhouettes, no counts.
* **A page** is 600 x 800 units (3:4 vellum) and is composed from the three puzzle results of its chapter, exactly as she painted them (her recipes and paints are saved in `works`, section 8, and drawn by the same renderer the desk uses, in a read-only mode):

| Part | Rect (x, y, w, h) | What |
|---|---|---|
| frame | 0, 0, 600, 800 inset 24 | the vine and gold frame (6.7), the same on every page |
| initial | 48, 48, 130, 130 | a gold-leaf square with the first letter of the person's name in lapis (MedievalSharp), a small gold vine behind |
| name | 200, 82 | "For Hugh" in MedievalSharp 44, ink; below it the place in Andika 20 ("The scriptorium, at dawn") |
| hero | 70, 210, 460, 345 | the hero element, fitted to the rect without distortion and centred |
| left | 70, 580, 220, 165 | first side element |
| right | 310, 580, 220, 165 | second side element |
| marginalia | free spots on the frame | the snail Gilda on every page; Pip's paw prints or the helping drawing on Bella's page; the thumb smudge or the gold flower on Olivia's page |

| Chapter | Hero | Left | Right |
|---|---|---|---|
| 1 Hugh | p03 Hugh's Sheep | p02 Dawn Over the Hills | p01 Hugh's Banner |
| 2 Bella | p05 The Long Garden | p04 Rain on the Beds | p06 The Lantern in the Shed |
| 3 Daddy | p08 Eighths of the Shield | p07 Quarters | p09 Pieces That Are Not Alike |
| 4 Mia | p12 Mia's Rose Window | p10 Fold the Page | p11 Four Folds |
| 5 Olivia | p15 The Honeycomb Floor | p13 Olivia's Border | p14 Round the Corners |
| 6 Luke | p18 Luke's Night Map | p16 Nine Fields, Three Paints | p17 The Priory Ring |

* **The cover.** Lapis leather (lapis tile) and clasps. If the `gold` choice was `cover` (or the banner was mended and so the cover was not given up), the border and the title `bk.cover` are laid in leaf gold; if `banner`, the title is plain ochre paint and only one corner roundel is leaf gold. On Daddy's page the p09 banner is in leaf gold only if she gilded it (`gold` is `banner` or `mended`).
* **The colophon** (only after the epilogue): a vellum page lettered "Made by Audrey, and given away." with Gilda, Pip, and a small gold seal. It is the last page; nothing is counted or graded.
* **Visiting.** Tap the right or left edge (84 px wide seals "Next page" and "Back") or drag a page corner: the page turns (section 6.9). A strip of page tabs along the bottom (each at least 64 px, a tiny gold initial) jumps to a page. Tap an element: the person says their gift line again (`cN.<person>`). Seals that appear on a page when relevant: **Thank Pip** (`spill` left), **Gild the banner** (`gold` cover, from chapter 5 on, line `c3.mend`), **Mend the smudge** (`smudge` left). Each mends with a small gesture and the matching line.
* **Home** and **Free play** seals are on the Book too. The Book never starts anything on its own.

### 5.2 Free play: the Colouring Shelf

Free play is open from the first minute (the third plaque on the title: **Free play**) and from every resting scene. It is the current colouring game, kept and reskinned.

* **Pictures.** The 18 existing pages (`pages.js`, `pages-more.js`) in three shelf books (the existing ids `kingdom`, `friends`, `magic`; icons redrawn as a gold castle, a snail and rabbit, and a gold star and quill), plus two new pages: a blank **ruled leaf** (faint dry-point ruling lines as the "outline", region = whole leaf) and a **border leaf** (a vine frame with four corner roundels and a central cartouche, drawn in code with the `art-kit` helpers). The re-ink of old pages: line colour `#2B1D14`, line width 2.6 in page units with the quill double stroke (6.4), faces reduced to two ink dots and a small mouth (no blush), paper fill is vellum.
* **Paints.** All open from the start (nothing locked, no gift icons): the seven pots **vermilion, ochre, lapis, chalk, soot, malachite, gold**; three shells for any mixture (a mix is saved as a recipe `m:V.O.L.C.K`); and the existing special paints kept as **patterns**, re-drawn as manuscript diaper patterns: `glitter` is gold powder (speckled gold), `rainbow` is an iris wash (soft multicolour gradient), `hearts`, `night` (a lapis sky with gold stars), `stripes` (gold and vermilion bends), `polka` (malachite roundels), `sunset` (dawn wash, pink to lapis). Old ids stay valid; their looks change.
* **Tools** (unchanged in behaviour, new look and icon+word labels): **Fill** (bucket), **Small / Medium / Large** brush (34, 58, 90 board units), **Stickers**, **Colour key** (the old magic dots), **Show a part** (the old wand), **Undo**, **Keep it** (replaces Ta-da: puts the picture on the shelf with a small gold seal, no party).
* **Stickers** (old ids kept): `star, heart, crown, unicorn, cupcake, rainbow, flower, butterfly, moon`, redrawn as gold-leaf and gouache marginalia; new: `snail`, `rabbit`, `tower`. They sit where she leaves them and can be undone.
* **Saved creations.** Each picture's fills, strokes and stickers are saved per page id (section 8). The shelf thumbnails show the saved state. There is no "finished" star and no count: **Keep it** just sets a quiet gold seal on the thumbnail.
* Voice: `fp.1` on opening, `fp.keep` on Keep.

### 5.3 The rest of the persistence

The Book and free play are independent. **New game** (from the title) restarts only the story and the Book. Her free pictures stay, and the confirm card says so, and says that the Book empties (`n.ask`).

## 6. Art spec

The look is a medieval illuminated manuscript, as the brief says: burnished gold leaf that catches the light, lapis blue, vermilion and malachite, marginal snails and rabbits, vine borders, historiated initials. The page she paints on is **bright vellum**; everything around it is a **lapis-and-gold scriptorium**, with a painted view of the chapter's place, hour and weather through the arches. No beige wood, no peg people, no cream rounded buttons. Other games' looks that I must stay different from: ukiyo-e print (bridge-builder), blueprint (brick-yard), Morris pattern (greenhouse), stained glass at night (twinkle-tunes), felt (unicorn-stable), cut paper (shape-friends), travel poster (shape-of-the-world), linocut (texas-grit), enamel space (starship), Art Deco (maestro), Mediterranean gouache (lemon-lane), jazz sleeve (band-room), glossy confectionery (bakery), Nordic lacquer (toy-factory), porcelain (music-box), engraved cabinet (memory-match), night gouache (sparkle-pop-sky). Mine is the only one with **metal leaf, mineral pigment texture, vellum and ink keylines**.

### 6.1 Palette

| Name | Hex | Used for |
|---|---|---|
| Vellum | `#F4E8CC` (shade `#E3D0A0`, edge `#C9A66B`) | the leaf, scrolls, plaques |
| Iron-gall ink | `#2B1D14` (faded `#4A3524`) | keylines, text on vellum |
| Lapis | `#1F3FA8` (deep `#14286E`, light `#3E63C9`, night `#0C1A4A`) | frame, cover, pot, sky |
| Gold leaf | base `#D6A435`, high `#F8E7A0`, deep `#8A5A12`, shadow `#5A3A0A` | gilding, banners, lettering, seals' icons |
| Vermilion | `#D9381E` (deep `#A3220F`, pale `#F0765A`) | wax seals, roofs, the red pot |
| Malachite | `#2E8B5B` (deep `#145A3A`, light `#62B98B`) | vines, hills, the green pot |
| Ochre | `#E3AC1E` | the yellow pot, candle glow base |
| Chalk | `#F7F1E3` | the white pot |
| Soot | `#231F1C` | the black pot |
| Candle and fire | `#FFC866` (core), `#F29A3C` (edge) | light sources |
| Dawn | `#F7C98B` to `#F0A58A` to `#C98AB0` | sky glow, rest scenes |
| Rain silver | `#9FB0B8` | chapter 2 |
| Frost | `#DCE8FF` | chapter 6 |
| Skin (cast) | `#F2D0B1` | everyone (`src/cast.js` `SKIN`) |
| Hair (cast) | audrey `#E2BD5F`, mommy `#A57C55`, daddy `#D2AE58`, mia `#211B19`, olivia `#EDCF85`, bella `#6E4128`, hugh `#9C5230`, luke `#4A3224`, tristan `#C29A62` | take from `CAST` |

The pot colours are the **mix model corners** (vermilion `#D9381E`, ochre `#E3AC1E`, lapis `#1F3FA8`, chalk white `#F7F1E3`, soot `#231F1C`) so a pot's swatch is exactly its pure mix.

### 6.2 Type

Two families only, both OFL, Latin subset woff2, from the Fontsource packages (checked with `npm pack` on 2026-12-23):

| Face | Package | Files to copy | Use |
|---|---|---|---|
| MedievalSharp 400 | `@fontsource/medievalsharp@5.3.1` | `files/medievalsharp-latin-400-normal.woff2` (38,788 bytes) as `public/fonts/medievalsharp-400.woff2`; licence text as `public/fonts/OFL-medievalsharp.txt` | titles, banners, button words of 24 px and more, initials, "For Hugh" |
| Andika 400 and 700 | `@fontsource/andika@5.3.1` | `files/andika-latin-400-normal.woff2` (19,208) as `andika-400.woff2`, `files/andika-latin-700-normal.woff2` (19,472) as `andika-700.woff2`; licence as `OFL-andika.txt` | all story and instruction text (24 px 400, key words 700), small labels (16 px 700), fact cards, grown-ups note |

I rejected Cinzel Decorative: in capitals at label size an early reader cannot tell the letters apart. MedievalSharp has real lower case and clear a, e, g, y at 18 px and up (rendered and looked at). Small button labels are Andika 700 at **16 px or more**, never MedievalSharp below 24 px.

Type scale: title 72 (banner), chapter card 56, plaque words 28, story and instruction text 24, labels 16 minimum, fact card 22. Line height 1.35. Remove the `@font-face` for Fredoka in `src/style.css`, add three for the new files (`font-display: block`, since the page waits for the stylesheet anyway through `whenStyled`). In `public/sw.js` `REQUIRED` replace `'/fonts/fredoka-700.woff2'` with the three new paths. `verify`: every `REQUIRED` path must exist in `dist/`.

### 6.3 Rendering: the executable spec

`docs/tools/textures.html` is the reference code for every texture below (open it in a browser). It bakes five 256 px tiles in about 95 ms and composes the swatches I looked at and corrected over three rounds (the first gold looked like camouflage, the malachite had a seam, the glint covered the lettering). Port it to `art/textures.js`. The rules:

* **Bake once, animate cheaply.** Textures, filters, lighting and every static scene layer are rendered once (per scene and per stage size) to canvases or images. **No SVG filter or CSS filter is ever animated, and none sits on a layer that changes.** Safari does not hold those at 60 fps. Allowed per-frame work: CSS transforms and opacity on layers, one 2D canvas for the gold glint and one for particles, both at 30 fps and only while visible.
* The scene bake: build the scene as an SVG string (gradients, shapes, `feTurbulence` plus `feDisplacementMap` for wobbly edges and ornament; filters are allowed here because it is a one-off), turn it into a `Blob` URL, decode it as an `Image`, and `drawImage` it into the scene canvas at `min(devicePixelRatio, 2)`. Cache per `sceneId + width + height`.
* Baked images stay under about 9 MB of pixels in total on screen (stage 2048 x 1536 at the largest: one full-size canvas is 12.6 MB of memory). Canvas memory on iPad Safari is capped, so: **at most one scene bake is alive at a time** (the old scene's bitmaps are released when a page turn ends); **at most eight full-size canvases in the whole game** (the scene bake, the glint canvas, its mask, **one** scratch canvas for the glint that is reused every frame (`textures.html` shows it), the particle canvas, the ink and effects canvases of free play, the Book page); and **canvases are created and sized at mount and on resize, never in the bake**: the bake only paints into canvases that already exist, so the element list and every element's size are the same whether a bake finishes early or late, which is what the gate's late-stylesheet test compares.
* **Probe results (Chrome 159 and WebKit 27.2, run on 2026-12-23).** `docs/tools/bake-probe.html` builds an SVG string with a gradient, a dotted pattern, `feTurbulence` plus `feDisplacementMap` (wobbly edges), a Gaussian blur, and text in the page font, loads it as an image from a Blob, and draws it into a canvas. In **both** engines the gradient, the pattern, the displaced edges and the blur are right (WebKit: bake 67 ms; first Chrome bake about 0.7 s while the image decodes). **The text is not in the page font in either engine**: an SVG used as an image cannot see the page's fonts and falls back to a serif (the probe screenshot shows it, and its ink count differs from the page-font text by 14%). **Rule: no `<text>` inside a baked SVG, ever.** All lettering (titles, banners, "For Hugh", scroll lines, labels, the initial letters) is live DOM text, or canvas `fillText` after `document.fonts.load` of the three faces has resolved (wait at most 1.5 s, then go on with the fallback and re-letter when the fonts arrive). The first bake of a scene shows a static CSS gradient of the scene's sky and ground colours until the image is ready. **Bake time at the largest stage**: the probe with `?big` (the same scene at 2048 x 1536) took 46 ms in Chrome and 66 ms in WebKit on this Mac, and the screenshot shows the wobble filter, the pattern and the gradients intact. An iPad will be several times slower; the budget is 500 ms. `docs/tools/textures.html` was also run in WebKit: the five tiles bake in 96 ms and look the same as in Chrome (the glint included).

#### 6.3.1 The tiles (all 256 x 256, tileable, seeded)

| Tile | Recipe |
|---|---|
| **vellum** | fill `#F4E8CC`; mottle toward `#E3D0A0` by value noise (cells 64, 32, 16, 8 px; amplitudes 0.5, 0.3, 0.15, 0.05; `max(0, (v - 0.35) * 1.6)`); 70 follicle specks, radius 0.5 to 1.6, `rgba(160,125,70,0.28)`. Page edge: a radial gradient from transparent at 70% to `rgba(201,166,107,0.4)` at the corners. |
| **gold** | a gradient index `u = 0.5 + 0.5 sin(2π (x+y)/256 + 2.2 (noise - 0.5))` through the stops `#7C4F0E, #C98F26, #F7E08A, #D6A435, #8A5A12`; noise cells 128, 32, 8, 4 px with amplitudes 0.45, 0.3, 0.15, 0.1; then 46 short dark crackle hairlines (`rgba(70,40,5,0.14..0.28)`). **Leaf seams** are added per large gold shape, never in the tile: overlapped squares of leaf about 90 px apart, jittered, each a 1 px light line `rgba(255,244,190,0.5)` and a 1 px dark line `rgba(60,35,5,0.3)`. |
| **lapis** | `#14286E` to `#3E63C9` by noise (cells 64, 32, 16, 4) mixed with two slanted sine bands; 90 pyrite flecks 1 to 2 px, `rgba(255,214,110,0.55..0.95)`; two calcite veins as thin `rgba(235,240,255,0.22)` zigzags that stay inside the tile (so it tiles). |
| **malachite** | bands: `sin(17 π · noise)` mapped through `#145A3A, #2E8B5B, #62B98B, #2E8B5B`; noise cells 128, 64, 32, 16 px, amplitudes 0.5, 0.3, 0.15, 0.05. This gives the banded rings real malachite has. |
| **grain** | 256 px of random grey 232 to 254, used as a multiply overlay at 0.35 opacity over a whole painted leaf, so vermilion and ochre look like gouache on skin, not flat vector. |

#### 6.3.2 Techniques

* **Quill keyline.** Every outline is drawn twice: width 2.4 at 0.9 alpha, and width 1.2 at 0.6 alpha shifted by 0.6 board unit; points are perturbed by seeded noise of plus or minus 0.7 unit. Thick and thin and a hint of a doubled edge read as ink, not vector. Colour `#2B1D14`; line joins round.
* **Gouache fill.** A region is its colour, plus 12 seeded curved streaks (width 3 to 7 units, alpha 0.10 to 0.18, plus or minus 6% lightness) clipped to it and following its long axis, plus the global grain overlay. Edge pooling: an inner stroke of the deeper tone, 3 units wide, alpha 0.35, clipped. Streaks are baked per region into the region's paint group when it settles and not redrawn.
* **Bloom.** On painting, the paint is a circle growing from the touch point inside the region's clip: radius from 0 to the region's farthest point over 450 ms (ease-out), then swapped for the full shape. One element animates, only `r`.
* **Gold relief.** Any gold shape: the gold tile, then a 1.4 px stroke `rgba(90,58,10,0.55)` offset (+1, +1), and a 1 px stroke `rgba(255,243,176,0.8)` offset (-1, -1), so it reads as raised leaf.
* **The glint (gold catches light), leaf gold only.** One scene-size mask canvas holds every gold shape in white (re-made when the scene or size changes). Every frame at 30 fps: draw a 160 px wide soft diagonal band (`rgba(255,250,220,0.6)` centre, transparent edges, slanted by -0.5) at `x(t)` on a scratch canvas, `destination-in` the mask, and draw the scratch onto the glint canvas that sits over the scene. `x(t)` sweeps across in 5 s, then rests 7 s, so there is a calm moment. The band also nudges toward the finger (plus or minus 30 px) so the gold seems to answer touch. Paused when the page is hidden; with reduced motion the band rests in a fixed place.
* **Shell gold** (the gold of puzzles): fill `#D9A93A` with a soft vertical sheen from `#E6BC52` to `#C9972C`, the gouache streaks and grain; no seams, no relief, no glint.
* **Lapis and malachite fills** in scene art (roofs, hills, cover) use their tiles as `createPattern`/`<pattern>` fills with a deep-tone keyline.
* **Light.** Each scene has one named light source with a colour. Light is two static layers: a radial warm gradient (`screen` blend) around the source, and long soft shadows as baked gradient shapes. A candle or fire flickers by changing the opacity of the glow layer by plus or minus 6% (value noise at 7 Hz); nothing else changes. Light shafts (chapel, window) are baked translucent trapezoids; dust motes are at most 24 particles on the particle canvas, drifting slowly through the shaft.
* **Atmosphere.** Mist, rain, snow, frost: baked layers moved by transforms (mist: two wide translucent bands drifting 4 px/s; rain: 30 diagonal streaks `rgba(159,176,184,0.35)` on a 1.2 px line, a looping transform of 600 ms per tile height; snow: at most 40 flakes on the particle canvas; frost: static hairlines).
* **Margin creatures** (snails, rabbits) appear in every frame, small, in gold and ink, doing something: a snail climbing a vine, a rabbit asleep in a corner. They are baked with the frame.

### 6.4 Brush strokes in free play (`ink.js` re-skin)

Wax crayon becomes gouache: a stroke is a round brush of width 34, 58 or 90 board units, a soft 2-unit edge, the colour, then the grain tile at 0.25 alpha multiplied in, then 6 faint streaks along the path. Gold strokes use the gold tile as a page-anchored pattern (so pieces join) and take the relief offset strokes. `drawHeart` and `drawStar` stay for stickers. `crayon.js` keeps `wobblePath`.

### 6.5 Compositions

All coordinates are percentages of the stage (W by H). Landscape is 1024 x 768, portrait 768 x 1024; the layout also works at 1366 x 1024, 744 x 1133 and usable at 390 x 844 (the desk then stacks like portrait, targets scale down no further than 56 px and the stage scrolls nothing). Every composition has foreground, middle ground, background and a light source; no area larger than 8% of the stage is empty; nothing overlaps the sun, the focal candle, or a face; no text overlaps art.

**Title (landscape)**

```
+--------------------------------------------------------------------------+
| (Home)                    lapis night to dawn sky, gold stars    (Snd)(Voi)|  y 0-13%
|                                  .  *     (gold sun rising, r 9%)         |
|                  towers .  CASTLE LARKSPUR on malachite hill              |  y 20-62%
| Audrey              (vermilion roofs, gold flag, lit windows)   Gilda on  |
| (x 5-24%,          ~~~~~~~~ mist ~~~~~~~~~~~~~~~~~~~~~~~~~~~~    a vine   |
|  y 40-92%)        [  Fairy Castle  /  Coloring  ] gold-leaf banner  (x70-90,|  banner y 62-77%
| Pip (26-33%)      [New game] [ Continue ] [Free play]                 y56-70)|
| vine frame                                                    (Grown-ups) |  plaques y 82-96%
+--------------------------------------------------------------------------+
```

Audrey is 52% of the stage height, looking up at the castle, brush in her right hand. The banner is a gold-leaf scroll with the name lettered in lapis with a gold outline, "Coloring" on a vermilion tail. Plaques sit on the foreground vine border, never over Audrey's face, the sun or the banner text. With no save: **Begin** (primary) and **Free play**. With a save: **Continue** (primary, with the chapter and puzzle name under it in Andika 16), **New game**, **Free play**. **Grown-ups** is a 64 px seal at the bottom right with its word below. The title's DOM is built by one function with no unseeded randomness (`mulberry32(7)` for every scatter), so its element count and sizes are identical in every load and under the gate's delayed-stylesheet test.

**Title (portrait)**

```
+--------------------------+
| (Home)          (S)(V)   |  y 0-11%
|   sky, stars, sun r 10%   |
|     CASTLE LARKSPUR       |  y 14-46%
|  ~~~~~~~ mist ~~~~~~~     |
|  [ Fairy Castle / Coloring ]  banner y 48-60%
| Audrey        Gilda on a   |
| x 3-38%       vine x 62-92%|  y 60-70%
| y 58-96%      [ Continue ] |
|               [ New game ] |  plaques x 42-96%, y 72-96%
| Pip           [ Free play ]|
|                 (Grown-ups)|
+--------------------------+
```

**Prologue panels** (full-bleed illuminated miniatures in a gold frame, text on a scroll at the foot, Next plaque 84 px bottom-right, Skip seal top-right, Home top-left).

| Panel | Landscape | Portrait |
|---|---|---|
| 1 The castle | castle on its hill right of centre (x 45-90%), mist in the valley, a path winding to the gate, pink-gold sky, rooks (two small ink birds), Audrey tiny on the path (never the focal point here) | castle top centre, the path runs down to Audrey at the foot |
| 2 The key | stair in the keep: Mommy (left, tall, 70% H) offers a quill and a brass key to Audrey (right, 45% H); a window with first light | Mommy top, Audrey below, the key between them |
| 3 The scriptorium | the empty desk, centre: five pots (vermilion, ochre, lapis, chalk, soot), a shell, a blank leaf, a candle; arched window with mist | desk centre, window above, the candle left |
| 4 The margin | the blank leaf large and centre; Gilda rising on its gold edge, eyestalks up; Audrey (left) looks on; Pip's ears at the bottom edge | leaf top, Gilda on its lower edge, Audrey below |

**The desk (every puzzle) landscape**

```
+--------------------------------------------------------------------------+
|(Home) lapis-and-gold arch frame (8% top)       (Hint)(Undo)(Book)(Clean)  | y 0-13%
|      +---- view of the chapter's place through the arches ----+          |
| Audrey|  +------------------ THE LEAF (vellum) -----------+   | shelf   |
| x1-14%|  |  vine border, puzzle board, sample dots        |   | pots 3x2 |
| y40-92|  |  (fold / turn / ruler / flats overlay as needed) |  | shells 3 |
|       |  +--------------------------------------------------+ | (ruler)  |
| Pip   |  (Gilda, sc) [ scroll: the line, speaker seal ]       | (Fold)   |
+--------------------------------------------------------------------------+
        exact rectangles in the table below
```

As built (round 2): the wall behind the desk is lapis plaster with a gold-leaf lozenge diaper and a gilded cornice; one tall window stands over Audrey and a gold roundel with the chapter's own object hangs in the middle of the wall (no half-hidden arches behind the seals); the floor in the left strip is slate and gold tile; the desk is dark oak. Rooms (rest, gift, choices, rituals, tile box, fact cards, the Book) use the same wall and floor with two large windows.

**Desk rectangles (the numbers the verifier checks).** CSS pixels at 1024 x 768 and 768 x 1024, bottom safe area 20 px; the rectangles are `x, y, width, height`. Other sizes scale them and then re-run the same rules in `layout.test.js`. No two rectangles overlap, all stay inside the safe area, and Audrey is at least a quarter of the height.

| Part | Landscape | Portrait |
|---|---|---|
| Home seal (with its word) | 24, 16, 84, 100 | 24, 16, 84, 100 |
| Seals row: Hint, Undo, Book, Clean (64 px seals with 76 px slots) | 692, 12, 304, 100 | 388, 12, 356, 100 |
| Gilda | 16, 654, 120, 94 (below Audrey) | 124, 16, 100, 96 (on the frame, beside Home) |
| Audrey | 12, 380, 128, 268 (35% of the height) | 8, 704, 244, 296 (29%) |
| Leaf (the board box) | 150, 116, 584, 544 | 46, 116, 676, 552 |
| Pots | shelf 744, 116, 264, 408: three pots to a row, 88 px cells, three rows | tray 262, 676, 440, 136: one row of up to five (free play uses its own layout) |
| Shells (three, 80 px) | 744, 532, 264, 88 | 262, 816, 264, 84 |
| Next plaque | 744, 656, 264, 84 | 528, 816, 224, 84 |
| Scroll | 150, 668, 584, 80 (two lines; grows upward if a third is needed) | 262, 912, 490, 92 (three lines) |

The fraction ruler is part of the board: the fraction puzzles leave its space free (the `ruler` rectangle in their data: a strip at the right in p07 and p08, a strip under the grid in p09), so the leaf box is the same for every puzzle. Fold, Turn and Flip seals sit on the leaf's lower corners (64 px, over the frame band, never over a region).

**Chapter views** (what the arch frame shows). Each is baked as a full-bleed miniature; its light source, weather and the one thing that moves are fixed here. Palette dominants make each chapter look different from the others.

| Ch | View | Light and hour | Weather and the one moving thing | Dominant colours |
|---|---|---|---|---|
| 1 | scriptorium interior: round-arched window onto misty hills, shelves of books, an astrolabe, a candle on the desk | dawn from the window (pink-gold), candle glow | mist bands drift; candle flickers | lapis, pink-gold, candle ochre |
| 2 | pigment garden: beds of saffron and herbs, a trellis, a tool shed at the right with its door open and a hanging lantern; low hills behind | warm afternoon sun veiled by rain, a faint rainbow appears after p06 | rain streaks, puddle ripples | malachite, silver, ochre |
| 3 | the gate: ramparts, the gatehouse with a portcullis, three flags, a banner pole at the left; a deep blue noon sky with gold-edged clouds | high noon, short vermilion-tinted shadows | wind: flags wave, clouds drift | vermilion, gold, noon blue |
| 4 | chapel nave: stone arches, candles on a stand, the great round window empty of glass | late afternoon, a shaft of amber light across the floor, violet shadows | dust motes in the shaft | amber, violet, lapis |
| 5 | the hall: a hearth with a fire, two looms with warp threads, tapestries, a window with snow falling, the honeycomb floor (empty) | firelight (candle-fire `#FFC866`), blue evening in the window | fire flickers, snow falls | vermilion, ochre, umber, lapis |
| 6 | open belfry: arches, the bell and rope (gold), roofs of the village below with lit windows, a crescent moon of gold leaf | starlight and a lantern on the sill | stars twinkle in three groups, frost hairlines on stone | night lapis, gold, frost |
| epilogue | the village green at dawn: the castle behind, everyone arriving, a cart | dawn, mirrors chapter 1 | birds | pink-gold, malachite |

Portrait: the view is cropped to the bottom 55% of the scene (hills, floor or roofs) with the arch frame's top filling the upper 12%; the light source stays visible.

**Resting scene (landscape / portrait)**

```
landscape                                  portrait
+---------------------------------------+  +-----------------------+
|(Home)                  (Book)         |  |(Home)         (Book)  |
| Audrey   [  the finished page on a  ] |  |  [ finished page, big ]|  y 6-52%
| x2-20%   [  lectern, lit, 46% W x   ] |  |                        |
| y36-92   [  70% H, x 22-68%         ] |  | Audrey      the person|  y 54-86%
| Pip      [                          ] |  | x1-30%       x 60-98% |
| Gilda    [                          ] |  |  Pip, Gilda on lectern |
|            the person x 70-96% y 30-92|  |                        |
| [Stay and look][Next chapter][Free play]|  | [Stay][Next chapter][Free play] |
+---------------------------------------+  +-----------------------+
 plaques 264 x 84, y 87-97%, equal         plaques 224 x 84 in a row, y 88-97%
```

The person is at least 30% of H, Audrey at least 26%. The page on the lectern is the real composed page of section 5.1. After the pause line (`pz.1`) Gilda is drawn asleep-eyed on the lectern. In the epilogue the plaques are **One last look**, **Give the book**, **Free play**.

**Gift scene**: the same room, but Pip leaps across carrying the page on his head to the person (a 2.5 s slow arc), the person's glad pose, the page bound into the book with the "For <name>" lettering drawn stroke by stroke (1.5 s).

**Ritual**: a close desk view: a plum porphyry slab centre (60% W) with a dotted ring and a gold progress arc, the raw stone of the pigment (`scenes/ritual-art.js`: faceted lapis with calcite and pyrite, banded malachite, cinnabar, ochre, chalk) and a glass muller; the pot at the right; Audrey stands clear of the scroll at the lower left. Gold ritual: a gilder's mallet over an ingot on a stone block, a leaf booklet beside it, then the beaten leaf centred and a burnisher. Soot ritual: a brass candlestick at centre, a pewter dish held over the flame.

**Tile box** (chapter 5): the hall floor patch (4 by 3 cells, lapis with a dotted gold grid) filling the middle; one row of five 84 px tile seals with their names under them on a tray below it; Audrey at the right, pointing; scroll at the foot. Choosing a tile lays the whole floor in a one-second sweep (squares first, on their own after 0.9 s), so a fit or a gap is plain to see; circles and pentagons leave visible gaps; tapping the floor lays it again.

**Choice card**: the person and Pip in the middle (each 40% H), two equal plaques side by side below (portrait: stacked), the question on the scroll above them. Each plaque has a picture 56 px and a word.

**Other scenes, landscape and portrait.** All have Home top-left (84 px), the scroll at the foot, a Skip or Next seal where noted, and the chapter's light.

| Scene | Landscape | Portrait |
|---|---|---|
| Chapter card | the chapter's view full-bleed; a small gold-leaf ribbon at the very top (x 15-82%, y 2-15%) lettered with `t.cN` in MedievalSharp; the numeral tile and the subtitle `bk.cN` in Andika 24 on a vellum tab beneath it (y 15-20%), so the place stays clear; the two people staged differently in each chapter (pose, side, depth; only chapter 1 has Pip); Next plaque bottom-right | the view full-bleed; the ribbon x 6-94%, y 30-40%, title wrapping to two lines if needed; subtitle y 42-47%; the person right-lower (x 58-96%, y 54-92%); Audrey left-lower (x 3-38%, y 56-94%, 38% H); Next plaque bottom-right |
| Ritual (grind, gold, soot) | the close desk of the chapter: slab or block centre (x 22-70%, y 24-78%), the pot at the right (x 76-92%, y 36-64%) with its name tag, Audrey at the left (x 2-18%, y 44-92%), Gilda at the lower left of the scroll, Skip seal top-right | slab centre (x 8-92%, y 22-60%), the pot below it at the right (y 62-76%), Audrey at the lower left (x 2-30%, y 64-94%, 30% H), the scroll at the foot |
| Tile box | the hall floor patch (4 by 3 cells, x 21-72%, y 16-65%), five tile seals in a row below it, Audrey right, scroll at the foot, Next plaque after three fitting tiles | patch at the top, chips in a row below, Audrey lower left, scroll at the foot |
| Gift | the page crosses the room: Pip (left, 16% H) leaping toward the person (right, 40% H); the lectern with the empty book at the centre; Audrey at the left watching (x 2-20%, 50% H) | Pip at the top left leaping down to the person at the lower right; the book on its lectern centre; Audrey lower left |
| Epilogue (green at dawn) | the green below the castle at pink-gold dawn; the book on its lectern (x 38-62%, y 40-80%, lit); Tristan and his cart at the left (x 4-26%), Mommy at the right of the lectern (x 66-80%), the villagers arriving along a path from the right edge (each 24% H); Audrey at the lectern's left (x 26-38%, 48% H); plaques at the foot | the castle top, the green below, the lectern centre; Audrey left, Mommy right, Tristan and the cart lower left, villagers filing in from the right; plaques in a row at the foot |

**The Book (landscape / portrait)**

```
landscape                                  portrait
+-----------------------------------+      +--------------------+
|(Home)                (Free play)   |      |(Home)   (Free play)|
|  <(Back)  [ left page ][ right page ]  (Next)>|      |  <   [ one page ]   >  |
|           x 12-88%, y 8-84%        |      |   x 6-94%, y 8-76% |
|  page tabs: 64 px initials, y 87-97% |      | tabs y 80-90%      |
+-----------------------------------+      | scroll y 91-98%    |
```

In portrait the book shows one page at a time. The Book sits on the chapter-1 lectern scene, lit by candle.

**Free play**: the desk of chapter 1 (frame and view), leaf in the middle showing the chosen page, a left column of tools 72 px with words (Fill, Small, Medium, Large, Stickers, Colour key, Show a part), a right shelf of the seven pots and three shells, a **Patterns** drawer seal, top row Undo, Keep it, Shelf (opens the shelf of pictures), Home. Portrait: tools in a row under the leaf, pots in a second row.

**Grown-ups note**: a vellum card with a lapis-and-gold border over the dimmed title; Andika 24 px; close seal 64 px; text of section 6.10.

**New game card**: a drawing of the Book going into a chest beside a free picture that stays on its own table, then "Start again?" and two short lines ("The Book empties." and "Free pictures stay."; the voice `n.ask` says them as one sentence); two plaques **Keep playing** and **Start again**, equal; voice `n.ask`.

### 6.6 Page element renderings

`renderBoard(puzzle, values, {size})` draws any puzzle in static form, from the data of section 4.8 and her saved values, for the desk (with UI around it) and for the Book. Visual treatment per kind, all with the quill keyline and gouache fill:

* match, recede, shade: the shapes as given; shade boxes get the crisp edges when settled. Recede layers are drawn far to near with the scene's own sky; each region gets two or three tiny painted details (a sheep on the hills, a flag on the wall) in ink only, so the picture is illustrated and not just coloured.
* fraction: banners hang from a gold rod with fringed tails (p07, p09: the ruled grid appears as faint dry-point lines); the shield (p08) has a gold rim and a lapis boss.
* symmetry: grids drawn as a woven border or a tiled initial block; p12 is drawn with lead-free stone tracery lines between petals in `#2B1D14` and a gold ring on the outer edge.
* period: beads are round, 74% of their cell, with a gold rim; the thread is a gold line under them.
* proper: p15 hexagons as floor tiles with grout lines; p16 to p18 as a parchment map with a hand-drawn compass rose, the seeds marked with a tiny house, tree or bell; the region borders in ink; rivers are not drawn (they would hide borders).

### 6.7 Buttons, frames, scroll

**Wax seal (round buttons).** An 84 px (Home, Next) or 64 px seal. Shape: a wax blob whose radius is `r (1 + 0.06 sin(5θ + φ) + 0.04 sin(9θ))`, vermilion `#D9381E` with a darker rim `#A3220F`, a gold-leaf embossed icon (the gold tile with relief offsets) 55% of the diameter, and a soft contact shadow (an ellipse `rgba(43,29,20,0.35)` 6 px below). Pressed: the seal moves 4 px down, the shadow shrinks, a gold glint passes. The word sits below the seal on a small vellum tag (cut corners, ink text, Andika 700 at 16 px or more) as wide as the seal at least; **the tag is part of the button**, so the touch target is the seal plus the tag and is at least 64 x 84. Seals: Home, Hint, Undo, Book, Clean, Fold, Turn, Flip, Skip, Sound, Voice, Make more, Keep it, Shelf, speaker (on the scroll).

**Plaque (wide buttons).** A vellum rectangle at least 84 px high and 220 px wide, with a 5 px lapis border (lapis tile), a 2 px gold line inside it, gold corner studs (r 6), the word in MedievalSharp 28 px (ink) and an optional 40 px gold icon at the left. The primary plaque (Begin, Continue, Next) has a vermilion wax stripe across its left end. Pressed: inset shadow plus a glint. Plaques: Begin, Continue, New game, Free play, Grown-ups (small variant 64 px high with a 24 px label), Next, Next chapter, Stay and look, Try another way, the choice plaques, One last look, Give the book, Keep playing, Start again.

**The leaf frame (vine border).** A band 16 px wide round the leaf: malachite vines (a sine with amplitude 7 px and wavelength 90 px, with a spiral tendril at every second crest), gold berries (r 3.5) every 54 px, a gold fillet inside and out, and four corner roundels (r 22, gold, a small vermilion jewel). Baked once per leaf size.

**The scroll (text holder).** An unrolled vellum scroll, lapis cord ends, the line in Andika 24 px at 1.35 line height, a speaker seal (64 px) at the left, the speaker's name on a vermilion tag hanging off the top edge in MedievalSharp 20 px. It grows upward to as many lines as needed (the longest line by characters, `p09.ask` at 70, takes three lines at 390 px wide and two at 768); text never overlaps art and is never cut.

**Pots and shells.** A pot is a small glazed lapis bowl (72 px) seen from above with a heaped mound of its pigment (tile-textured, with a highlight) and, below it, a name tag (88 x 64 px, a tiny "i" at its corner) that opens the fact card. Shells are mother-of-pearl scallops, 80 px, pearly gradient `#F1ECFA` to `#C9C2E2`, with the pool of the mixture inside.

**Gold pot in p18.** A small bowl with N gold leaves floating in it (N = remaining supply).

### 6.8 Characters

Drawn in code (SVG), flat gouache with an ink keyline and gold hem lines, in the manuscript miniature manner but with friendly proportions (about 4.5 heads tall), round faces, round eyes with a highlight and no lashes, small mouths, round cheeks, short necks, visible hands. Skin `#F2D0B1` for all. All clothes are ordinary, fully covering and practical for the weather: sleeves to the wrist, trousers or skirts to the knee or longer over leggings, shoes or boots. Each figure is built from parts (head, hair, body, arms, hands, legs) so states are small transforms and swaps; breathing is a 1.5% vertical scale on the torso at 0.25 Hz.

| Who | Design | Height on screen | States |
|---|---|---|---|
| **Audrey** | golden blonde ponytail (`#E2BD5F`) tied with a vermilion ribbon, clearly a girl of five or six; lapis tunic to the knee with a gold hem and long sleeves, cream apron with dabs of pigment on it, ochre leggings, brown shoes; paint on her fingertips | 52% H on the title, 26% to 40% in play, always at least 25% | idle (breathe, blink every 4 s), thinking (hand to chin, eyes up left), glad (smile, brush raised), working (leaning in, tongue tucked, brush on leaf), carrying (holding the page), waving |
| **Gilda** | a snail with a spiral shell of gold leaf banded in lapis, soft grey-green body, a silver trail along the page edge, small round spectacles; eyestalks | shell 11% H | idle (eyestalks sway), speaking (body bobs with the voice), glad (shell glints), thinking (one eyestalk bends), sleepy (eyes lidded, after `pz.1`), wiggle (the idle help signal) |
| **Pip** | a white-and-grey rabbit with a satchel, long ears, a pink nose, bright round eyes | 14% H | idle (nose twitch), carrying (page on his head, ears flat), sorry (ears down), glad (hop), tired (yellow paws, after the spill) |
| **Mommy** | long light-brown hair, deep malachite gown to the ankle with long sleeves, a ring of keys at her belt | 36% H | idle, glad, thinking |
| **Hugh** | short auburn hair, ochre tunic, brown trousers, boots, a shepherd's crook, a wool scarf | 34% | idle, glad, thinking, receive (holds up the page) |
| **Bella** | chestnut hair in two plaits, green apron over a long russet dress, work gloves, a watering can | 34% | idle, glad, thinking, receive |
| **Daddy** | short blond hair, a vermilion tabard over a long-sleeved tunic, brown trousers and boots, a staff with a gold knob | 38% | idle, glad, thinking, receive |
| **Mia** | long black hair, a lapis cloak over a violet dress to the ankle, a candle in a holder | 34% | idle, glad, thinking, receive |
| **Olivia** | pale blonde hair in a bun, a rose-red dress to the ankle with long sleeves and a cream apron, a spindle | 34% | idle, glad, thinking, receive |
| **Luke** | dark brown swept hair, a brown wool jerkin over a cream shirt with long sleeves, a scarf, boots, a rope in his hand | 34% | idle, glad, thinking, receive |
| **Tristan** | short sandy hair, a flour-dusted brown smock, trousers, boots, a cart | 34% | idle, glad, receive |

Every figure is checked at full size in every state: face visible and uncovered, no bare midriff, no short skirt, no costume of leaves.

### 6.9 Motion, transitions, reduced motion

All slow and physical. Frame budget: at most two animated canvases (glint, particles) at 30 fps; everything else is transform or opacity. Loops pause when `document.hidden` and when the stage is covered by a modal.

| Motion | Duration and easing |
|---|---|
| Pot tap: pot dips 4 px; the drop arcs to the shell | 200 ms, ease-in-out; drop falls with a small bounce |
| Brush follows the finger | direct, with 60 ms smoothing |
| Bloom of paint | 450 ms ease-out |
| Region settles: gold keyline draws; sample dot melts | 400 ms and 600 ms |
| Depth flats open | 700 ms spring (critically damped) |
| Fold | 600 ms hinge, perspective 900 px; unfold 450 ms |
| Turn ghost | 400 ms per step of 30 degrees (the ghost snaps) |
| Melt of a border | 500 ms fade |
| Gilda wiggle (idle help) | eyestalks 900 ms, once |
| Gift hop | 2.5 s arc |
| Page turn in the Book | 700 ms: the page rotates about its spine in 3D (`rotateY` 0 to -180 degrees, `perspective: 1600px`, a moving shadow gradient on the page it uncovers) |
| Scene to scene | the new scene is a "leaf" turned over the old one with the same page-turn (700 ms); the chapter card fades through gold dust (800 ms) |
| Candle and fire flicker | glow opacity by value noise, 7 Hz, plus or minus 6% |
| Glint | 5 s sweep, 7 s rest |
| Gold dust on settle | at most 12 motes, 1.4 s, rising 40 px |
| Mist | two bands, 4 px per second |

**Reduced motion** (`prefers-reduced-motion: reduce`): page turns and scene changes become 250 ms cross-fades; no flicker, glint rests in a fixed position, mist and rain and snow are frozen on a pleasing frame, bloom is instant, flats and folds jump to the end state in 150 ms, Gilda's wiggle becomes a single 600 ms highlight on the Hint seal, gold dust is off. Everything stays playable.

### 6.10 Grown-ups note text

Opened by the **Grown-ups** seal on the title (and by a long press on the title banner). Shown as an overlay with a close seal. Not spoken.

* **What this teaches.** Mixing real pigments from three colours, chalk and soot; warm and cool and how they make distance; fractions as area; mirror and turning symmetry; repeating borders and tessellation; the four-colour idea of maps. And a habit: patient, careful work that is given away.
* **A question to talk about.** If you could give someone a page, who would it be, and what would be on it?
* **One thing to do away from the screen.** Squeeze two poster paints onto a paper plate and mix them. What did you make? Now add a little white. What happened?
* **Credits.** Fonts: MedievalSharp by Wojciech Kalinowski and Andika by SIL International, both under the SIL Open Font License. All pictures and sounds are drawn and made by the program. `{VOICE_CREDIT}` (import it from `src/sound.js`; at present: "The voices are made by a computer (Supertonic 3).").

### 6.11 The icon

`public/favicon.svg` (and `apple-touch-icon.png`, `icons/icon-192.png`, `icon-512.png`, `icon-maskable-512.png` made from it by `scripts/make-icons.mjs`): a lapis rounded square with a gold border, a dawn glow behind a gold-leaf castle with a vermilion roof and a gold flag, a malachite hill, gold stars. I rendered it at 192, 64 and 32 px and looked at it; it reads at every size. `make-icons.mjs` is rewritten to render the SVG with `sharp` (add as a **devDependency** only; nothing ships) at 180, 192 and 512, and 512 with the art at 80% on a lapis field for the maskable icon (the safe zone). It must not draw the old paper-and-wood style any more.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0C1A4A"/><stop offset="0.6" stop-color="#1F3FA8"/><stop offset="1" stop-color="#6C86D8"/></linearGradient>
    <linearGradient id="au" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8E7A0"/><stop offset="0.45" stop-color="#D6A435"/><stop offset="1" stop-color="#8A5A12"/></linearGradient>
  </defs>
  <rect width="64" height="64" rx="14" fill="url(#bg)"/>
  <rect x="2.5" y="2.5" width="59" height="59" rx="12" fill="none" stroke="url(#au)" stroke-width="2"/>
  <circle cx="32" cy="36" r="17" fill="#F7C98B" opacity="0.85"/>
  <circle cx="32" cy="38" r="10.5" fill="url(#au)"/>
  <path d="M0 52 C14 44 26 48 32 46 C42 44 52 48 64 44 V64 H0Z" fill="#2E8B5B"/>
  <path d="M0 57 C16 51 30 56 44 52 C52 50 58 52 64 51 V64 H0Z" fill="#145A3A"/>
  <g fill="url(#au)" stroke="#2B1D14" stroke-width="1.1" stroke-linejoin="round">
    <path d="M24 50 V30 h3 v-3 h3 v3 h4 v-3 h3 v3 h3 V50Z"/>
    <path d="M17 51 V36 h3 v-2 h3 v2 h2 V51Z"/>
    <path d="M39 51 V36 h2 v-2 h3 v2 h3 V51Z"/>
  </g>
  <path d="M24 30 L32 14 L40 30Z" fill="#D9381E" stroke="#2B1D14" stroke-width="1.1" stroke-linejoin="round"/>
  <path d="M32 14 V7" stroke="#2B1D14" stroke-width="1.2"/><path d="M32 7 h8 l-2.5 2.5 L40 12 h-8Z" fill="#D6A435" stroke="#2B1D14" stroke-width="0.9" stroke-linejoin="round"/>
  <path d="M28.5 50 V43 a3.5 3.5 0 0 1 7 0 V50Z" fill="#14286E"/>
  <circle cx="14" cy="14" r="1.4" fill="#F8E7A0"/><circle cx="52" cy="20" r="1.1" fill="#F8E7A0"/><circle cx="9" cy="30" r="0.9" fill="#F8E7A0"/><circle cx="55" cy="36" r="1" fill="#F8E7A0"/>
</svg>
```

The hub tile `meta.js` icon (160 x 150 viewBox) is the same drawing scaled and centred, with unique gradient ids so the hub's inline SVGs do not clash: `<svg viewBox="0 0 160 150" aria-hidden="true"><g transform="translate(9.6 4.6) scale(2.2)">` followed by the SVG body above with `id="bg"` renamed `fcbg` and `id="au"` renamed `fcau` (and their `url(#...)` uses), and `</g></svg>`. `meta.name` stays `'Castle'`, `hue` becomes `'#1F3FA8'`.

### 6.12 Files the art touches (the bible's "Update" list)

`public/favicon.svg`, `public/apple-touch-icon.png`, `public/icons/*`, `scripts/make-icons.mjs`, `public/manifest.webmanifest` (`name` "Fairy Castle Coloring", `short_name` "Castle", `description` "An illuminator's story: mix real pigments, solve eighteen puzzles, paint a book for the village.", `background_color` `#0C1A4A`, `theme_color` `#1F3FA8`), `index.html` (`theme-color` `#1F3FA8`, `html, body { background: #0C1A4A }`, `description` as the manifest, `apple-mobile-web-app-title` "Fairy Castle Coloring"), `src/games/fairy-castle-coloring/meta.js`, `README.md` (what the game is, the story, how to run `npm test`, `npm run build`, `node docs/tools/verify.mjs`, the font credits), `public/sw.js` (fonts), `src/style.css` (fonts and body background `#0C1A4A`), `public/fonts/*`.

## 7. Sound spec

Everything goes through `withMix(audio, (ctx, dest, time) => ...)` and `createVoice` from `src/sound.js`. Nothing in `src/audio.js`, `src/sound.js` or `src/voice/**` is edited, except one new line in `src/voice/speakers.js`: `NARRATORS['fairy-castle-coloring'] = { voice: 'F3', speed: 0.78, pitch: 1 }` (Gilda). Audrey has no spoken lines. People use their `CAST_VOICES` entry (`who: 'hugh'` and so on). Gain values are the peak of each voice node (master is already low). The game is fully playable with voice and sound off.

**Character of the sound.** A scriptorium: dry quill and brush on skin, glazed pots, mother-of-pearl shells, a little lute and a soft organ drone. Mode: D Dorian (`D E F G A B C`, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25 Hz). Nothing is loud, nothing is sharp, nothing sounds like a buzzer.

| Event | Sound |
|---|---|
| Brush stroke on the leaf (free play and puzzle drag) | band-passed noise 1.2 to 2.4 kHz, attack 20 ms, gain 0.02 times pointer speed (clamped), stops when the finger stops |
| Bloom (paint fills a region) | the same noise swelling over 450 ms plus one soft lute pluck (triangle wave, the scale note for the region's index, 0.5 s decay, gain 0.03) |
| Pot tap | wooden `tok`: sine 180 Hz with a 40 ms decay plus a short noise burst, gain 0.03; a tiny glass `clink` (sine 2.4 kHz, 60 ms, gain 0.012) |
| Drop in the shell | `plip`: sine sweeping 900 to 400 Hz in 80 ms, gain 0.03, plus a 200 ms quiet tail |
| Tweezers / Clean | a short cloth rub (noise 800 Hz low-pass, 150 ms) |
| Region settles | two-note pluck, notes `scale[i]` and `scale[i+2]`, 80 ms apart; `i` cycles through the scale so repeated settles make a gentle tune |
| Sample dot melts | a soft rising sigh, sine 392 to 440 Hz over 500 ms, gain 0.015 |
| Depth flats open | low drone fifth (D3 + A3, sine) swelling 600 ms, gain 0.012 |
| Fold / turn | paper `fwip`: band-pass noise sweeping 900 to 2200 Hz over 300 ms |
| Border melts | the sample-dot sigh, falling |
| Puzzle complete | a three-note lute arpeggio D, F, A (the notes of D minor), 120 ms apart, plus a high bell partial 1175 Hz, gain 0.02, decay 1.4 s |
| Gold (ritual and gilding) | bell: sine partials 784, 1175, 1568 Hz, decays 1.6 s, gain 0.02; burnish: high-passed noise swell 5 kHz, 500 ms |
| Grinding (ritual) | looped noise low-passed at 600 Hz; its gain follows the circular speed of the finger, 0 to 0.03 |
| Soot ritual | a soft `fff` of low noise as the flame leans |
| Page turn / scene change | `fwish`: noise swept 900 to 2200 Hz over 300 ms, then a muted thump at the end |
| Chapter card | an organ drone D3 + A3, two sines with a 3 s swell, gain 0.015, plus a lute arpeggio of the chapter's mode |
| Seal press (any button) | a short `tok` at pitch `scale[(i % 5)]`, gain 0.025 |
| Gift delivered | the puzzle-complete arpeggio plus the bell |
| Hint | three rising notes D, F, A, 90 ms apart, gain 0.028 |
| Gilda's wiggle | none (visual only) |

**Ambient bed per chapter** (one at a time, cross-faded over 2 s, quiet and off with the Sound seal; the Voice seal is separate). Each is a few nodes and a slow scheduler, no samples: dawn: low drone plus sparse bird chirps (a sine gliding 3.2 to 4.4 kHz, 90 ms, random every 3 to 9 s); rain garden: pink noise low-passed at 3 kHz, gain 0.008, plus rare water-drop `tik`s; gatehouse: a band-passed noise at 400 Hz with a 0.15 Hz gain swell (wind); chapel: three detuned sines (D4, A4, F5) with a 4 s attack at gain 0.006, a soft choir pad; weaver's hall: fire crackle (noise bursts of 20 to 80 ms low-passed at 1.5 kHz at random intervals); bell tower: crickets (a 4.2 kHz sine pulsed at 9 Hz in groups, gain 0.004) over a low drone, and one soft bell stroke every 40 s. Ambient default level 0.008. The mixer has no mute switch and is not edited: the **Sound seal** sets a flag in `score.js`, and while it is off no sound event calls `withMix` and the ambient bed's own gain node is faded to 0 over 400 ms and disconnected. The **Voice seal** calls `voice.cancel()` and sets a flag so `speak` is not called; lines still show.

**Voice.** Every line of section 2.8 is spoken by `voice.speak(text, { who })` when it appears (text and speaker seal repeat it); lines are queued with `voice.prepare([...])` for the chapter being entered, at the lowest priority. Lines that react to her actions (events, hints) are never spoken while a finger is down (the voice layer already waits). A line is never spoken twice in a row unprompted. `voice.cancel()` on Home, on leaving a scene, and when the Voice seal turns off.

## 8. Save schema and migration

Key: `'sparkle-games:fairy-castle-coloring'` (a string literal in `save.js`, because the gate finds the key by reading source for `sparkle-...` literals and writes broken payloads into it). Backup key: `'sparkle-games:fairy-castle-coloring:backup'`.

**The v2 payload** (`docs/tools/save.mjs` is the reference reader and writer; `save.js` is a port, `test/save.test.js` reruns the cases below):

```
{ v: 2,
  chapter: 1..7,                         furthest chapter she has entered (7 = epilogue)
  at: { scene, chapter, puzzle },        where Continue goes: scene is one of title prologue card ritual desk tilebox choice gift rest book epilogue
  done: ['p01', ...],                    puzzles settled
  works: { p01: { red: [1,0,0,0,0], ... } },   her answer for each settled puzzle (the Book is drawn from this)
  progress: null | { puzzle, state: { regionId: value }, shells: [recipe|null x3], brush: recipe | potCode | null (the paint loaded on the brush; it survives a turn of the iPad), undo: [ {t:'paint'|'drop'|'wipe'|'pick'|'lift', ...} x 60 max ] },
  delivered: [1, 2, ...],                chapters whose page was given
  choices: { spill: null|'helped'|'left'|'mended', gold: null|'banner'|'cover'|'mended', smudge: null|'mended'|'left' },
  seen: { facts: {lapis:1}, rituals: {lapis:1}, events: {green:1} },   what was already said or shown once
  settings: { voice: true, sound: true, ambient: true },
  free: { pageId, pages: { <id>: { fills: {regionId: paint}, strokes: [{paint,size,pts}], stickers: [{kind,x,y,rot}] } }, done: [], dotted: [], dots: false, book: 'kingdom' } }
```

A value is a recipe (`[V,O,L,C,K]`, five integers 0 to 8, total 1 to 8, using only the puzzle's pots) for match, recede and shade puzzles and a paint id for the others. Free-play fills are a paint id or a mix string `m:V.O.L.C.K`.

**Reading** (`readSave(text)`), in this order, never throwing:

1. `null` or empty: new game. (The reference `save.mjs` is deliberately plain; the port routes `free` through the existing `sanitizeStore` in `logic.js`, which also applies `fitBudget`, with `PAINT_IDS` widened by a function `isPaintId` that also accepts `m:V.O.L.C.K` mixes and the six new pot ids.)
2. `JSON.parse` fails (for example the gate's truncated `{"v":99,"x":[1,`): new game, and the unreadable text is kept as the backup.
3. Not a plain object: new game, text kept as backup.
4. No `v` (or `v` is 1): **the colouring game as it shipped**. Migrate: the old `{ pageId, pages, done, dotted, dots, book }` goes into `free` through the same rules as before, widened for the new paint and sticker ids. The story starts new. The old text is kept as the backup.
5. `v === 2`: sanitise each field on its own. A bad field becomes its default and nothing else is lost. The gate's second literal payload `{"v":2,"chapter":"zz","done":7,"progress":null}` gives chapter 1, no done puzzles, no progress, no choices, defaults for the rest, free play new.
6. Any other `v` (0, 3, 99, a string): play new, keep the text as the backup. This means a save from a newer build is never overwritten by an older one's first write: the backup key holds it.

**Writing.** Every puzzle action (a paint, a drop, a wipe, a pick, an undo, a lift, a choice, a puzzle settled, a scene change) calls `flushSave()` **synchronously in the same handler**, so a reload a moment later cannot lose it (`localStorage.setItem` of a few kilobytes is fast). Only free-play brush strokes are debounced (300 ms) and they flush on `pointerup`. `visibilitychange` to hidden and `pagehide` flush as well. The first write of a migrated or backed-up save stores the backup string under the backup key **if the backup key is empty**. All storage calls are wrapped: if `getItem`, `setItem` or `removeItem` throw (private mode, quota, blocked) the game keeps its state in memory and plays on.

**How her pictures survive.** Old paint ids (`paper, blush, rose, peach, sun, mint, sky, lilac, glitter, rainbow, gold, hearts, night, stripes, polka, sunset`), old sticker ids and old page ids stay valid, so every fill, stroke and sticker of every old picture loads unchanged; only how they look changes (6.4). Old `done` and `dotted` are kept as shelf seals. The tests assert the migration of a real old payload (below).

Reference run of the reader (`node docs/tools/save.mjs`), pasted:

```
nothing saved                      -> new; chapter 1, done [], progress null, story false, free page castle, backup none
gate: truncated {"v":99,"x":[1,    -> unreadable; chapter 1, done [], progress null, story false, free page castle, backup kept
gate: v2 with chapter zz, done 7   -> v2; chapter 1, done [], progress null, story false, free page castle, backup none
valid but from the future          -> unknown version 99; chapter 1, done [], progress null, story false, free page castle, backup kept
old colouring save                 -> migrated from colouring; chapter 1, done [], progress null, story false, free page palace, backup kept
   old fills kept: {"sky":"sky","door":"rose","wall":"hearts","x":"sunset"} strokes 1 stickers 1 done ["castle","palace"]
mid-puzzle save (round trip)       -> v2; chapter 1, done ["p01","p02"], progress p03, story true, free page castle, backup none
   progress state: {"sky":[1,0,0,3,0],"face":[1,1,1,0,0]} shells [[1,1,0,0,0],null,[2,0,0,0,0]] undo 1 choices {"spill":"left","gold":null,"smudge":null}
   writes and reads back equal: true
```

Continue is shown when `save.story` is true (she has begun the story); it names the chapter and puzzle in Andika 16 under the plaque, for example "Chapter 3: Pieces That Are Not Alike". **Reload in the middle of a puzzle** restores that puzzle: the desk reopens with `progress.state` painted, the shells filled, the undo stack, and the brush empty. New game replaces only the story and the Book (`chapter`, `at`, `done`, `works`, `progress`, `delivered`, `choices`, `seen`) after the card of section 6.5; `free` and `settings` stay.

## 9. Modules, tests, the play script

### 9.1 Module plan

Vanilla JS and Vite. No new runtime dependency; `matter-js` is removed. One devDependency, `sharp`, for icons only. Everything under `src/games/fairy-castle-coloring/` unless noted. Approximate sizes are guides.

| File | Job | Notes |
|---|---|---|
| `src/ready.js`, `test/ready.test.js` | the start guard | copied from `sparkle-studio/shared/` |
| `src/main.js` | `whenStyled(() => mount(root, { audio, onHome }))`, guards, service worker | keeps `installVoiceInput`, `installGuards`, `registerServiceWorker` |
| `meta.js` | hub tile | section 6.11 |
| `game.js` (about 400 lines) | `mount`: scene router, `destroy`, the `ResizeObserver` on the stage, visibility pause, `__sparkleTest` | the old 1,342-line file is split up |
| `save.js` | KEY, `readSave`, `writeText`, debounce, backup | port of `docs/tools/save.mjs` |
| `story.js` | chapters, which scenes in which order, the three choices, what each puzzle makes | data and a small state machine; no DOM |
| `lines.js` | the table of section 2.8 as `{ id: { who, text } }` | `test/lines.test.js` reads both this and the doc |
| `puzzles.js` | `export const PUZZLES = [...]` | generated from the doc block |
| `mix.js` | `mixRGB`, `toLab`, `warmth`, `farness`, `classes` | port of `colour.mjs` |
| `rules.js` | `evaluate`, `solve`, `hint`, `chromatic`, `propagationOnly` | port of `rules.mjs`; pure |
| `scenes/title.js`, `prologue.js`, `card.js`, `rest.js`, `gift.js`, `choice.js`, `epilogue.js`, `grownups.js`, `confirm.js` | the non-puzzle scenes | each exports `show(stage, ctx)` returning `{ destroy }` |
| `desk.js` | the puzzle scene: leaf, shelf, scroll, seals, the hint button, undo, state restore | owns one puzzle at a time |
| `board.js` | `renderBoard(puzzle, values, opts)`: SVG for the leaf, the Book and the thumbnails; region hit-testing via `geometry.js` | the shared renderer |
| `paint.js` | pots, shells, drops, brush, bloom, sample lift; pointer drag and tap-tap | the interaction of section 3.3 |
| `control/*.js` | `sample.js`, `flats.js`, `edges.js`, `ruler.js`, `fold.js`, `thread.js`, `melt.js`: the control of error of section 3.6, each a function `(puzzle, state) -> overlay model` plus a small renderer | the overlay models are pure and tested |
| `ritual.js` | grind, gold, soot, scoop | section 3.8 |
| `tilebox.js` | the chapter-5 warm-up | section 4.10 |
| `book.js` (rewritten) | the Library | reads `works` and `choices` |
| `free.js` | free play | wraps the kept `geometry.js`, `logic.js`, `ink.js`, `markup.js`, `stickers.js`, `pages*.js`, `art-kit.js`, `paints.js` (extended) |
| `art/textures.js`, `art/gold.js`, `art/frames.js`, `art/scenes.js`, `art/figures.js`, `art/icons.js`, `art/seals.js` | textures (port of `textures.html`), the glint, vine frame, chapter views, characters, icon set, seal and plaque makers | bake caches by scene and size |
| `score.js` | `createScore(audio)`: the sound events of section 7 and the voice | replaces `tones.js` |
| `game.css` | layout, fonts, seals, plaques, safe areas | |

Removed: `table.js`, `crayon.js` is kept only for `wobblePath` (moved into `ink.js`), `tones.js`, `src/kit/wood.js`, `src/kit/physics.js`, `src/art/friends.js`, `public/fonts/fredoka-700.woff2`, `matter-js`.

**Resize.** The stage is observed by a `ResizeObserver` and the scene re-lays out (and re-bakes its backdrop if the size class changed) on every change, as well as on `window` resize and `orientationchange`. Scenes are measured only after `whenStyled`.

**Each scene** is a function that builds its DOM once from seeded data (no `Math.random`), listens to pointer events (`pointerdown` and `pointerup`, with `bindPress`), and returns `destroy()`. `mount` returns `{ destroy }` and cancels voice and timers.

### 9.2 `window.__sparkleTest`

Installed in every build. Read-only: it never changes the game; calling it any number of times changes nothing the player sees.

```js
window.__sparkleTest = {
  version: 1,
  state(),      // plain JSON, see below
  rect(name),   // { x, y, w, h, cx, cy } in client pixels, or null if that thing is not on screen
  plan(),       // the steps still needed to settle the current puzzle: [{ do, from, to?, why, wait? }]
  next(),       // one step that moves any screen forward: a tap on its continue control
};
```

`state()` returns `{ screen, chapter, puzzle, kind, solved, painted, shells, hasSave, savedAt, done, voice, sound, viewport: { w, h, orientation } }` where `screen` is one of `title, prologue, card, ritual, desk, tilebox, choice, gift, rest, book, free, grownups, confirm, epilogue`; `puzzle` is the id on the desk or null; `solved` is true when the current puzzle is settled and the Next plaque is up; `painted` maps region id to value (the live desk state); `hasSave` is whether the title would show Continue; `savedAt` is `{ chapter, puzzle }` or null.

`rect(name)` knows: `begin`, `continue`, `new-game`, `free-play`, `grownups`, `confirm-yes` (Start again), `confirm-no` (Keep playing), `next`, `skip`, `hint`, `undo`, `clean`, `book`, `home`, `pot:<V|O|L|C|K|G|M>`, `shell:0|1|2`, `region:<id>`, `choice:a`, `choice:b`, `rest:stay`, `rest:next`, `rest:free`, `fold`, `turn`, `flip`. The returned rectangle is the element's `getBoundingClientRect()` at call time, so it is right in any orientation.

`plan()` (only on `desk`) works on a **copy** of the live state: it repeats `hint(puzzle, state, 3)` of `rules.js` until `evaluate(...).done`, turning each assignment into steps, then returns them in order:

* colour puzzle with shells: for a region wanting recipe `R` (the first accepted recipe, reduced by its greatest common divisor): `tap clean` if the active shell is not empty and not already `R`; for each pot `X` with drops `n`: `n` times `tap pot:X`; `tap shell:0`; `tap region:<id>`;
* colour puzzle without shells (p01): `tap pot:X`, `tap region:<id>`; `drag` from `pot:X` to `region:<id>` is used for every other band, so both gestures are exercised;
* discrete puzzle: `tap pot:<paint>`, `tap region:<id>` (a pot stays loaded, so the pot tap is skipped when the next region has the same paint);
* a `lift` result becomes `tap undo` steps if the blocker was her last move, otherwise `tap region:<id>` with an empty brush is not used: `plan()` starts from the live state, which in a script is never blocked.

Every step is `{ do: 'tap' | 'drag', from: {x,y}, to?: {x,y}, why: 'pot V' }` with client coordinates, and `wait` (ms) where an animation must finish first (bloom 450, drop 220).

`next()` returns `{ do: 'tap', from: {x,y}, why }` for the continue control of the current screen: title: `continue` if present else `begin`; prologue and card and gift and epilogue: `next`; ritual and tilebox: `skip`; choice: `choice:a`; rest: `rest:next`; desk: `next` if solved, else the first step of `plan()`; book and free: `home` is never returned (it would leave the game); it returns `null`.

### 9.3 `scripts/play.mjs`

The gate calls `play({ page, shot, reload, assert, tap, drag, viewport, browser })` in four cells at the same time (Chrome 1024x768 and 768x1024, WebKit 1024x768 and 768x1024) with mouse-driven `tap(x, y)` and `drag(x1, y1, x2, y2)`. It must return `{ solved: >=2, continued: true, reset: true }`. The plan:

```js
export async function play({ page, shot, reload, assert, tap, drag }) {
  const st = () => page.evaluate(() => window.__sparkleTest.state());
  const rect = (n) => page.evaluate((n) => window.__sparkleTest.rect(n), n);
  const plan = () => page.evaluate(() => window.__sparkleTest.plan());
  const next = () => page.evaluate(() => window.__sparkleTest.next());
  const press = async (name) => { const r = await rect(name); assert(r, `no ${name}`); await tap(r.cx, r.cy); await page.waitForTimeout(260); };
  const done = new Set(); let continued = false; let reset = false;
  let s = await st(); assert(s.screen === 'title' && !s.hasSave, 'a fresh title with no save'); await shot('title');
  // walk the story forward and solve puzzles with real pointer input
  for (let guard = 0; guard < 900 && done.size < 3; guard++) {
    s = await st();
    if (s.screen === 'desk' && s.solved && !done.has(s.puzzle)) { done.add(s.puzzle); await shot(`solved-${s.puzzle}`); }
    if (s.screen === 'desk' && !s.solved) {
      if (done.size === 1 && !continued && Object.keys(s.painted).length >= 2) { // Continue proof, in the middle of the second puzzle
        const before = Object.keys(s.painted).sort().join(); await page.waitForTimeout(250); await reload(); s = await st();
        assert(s.screen === 'title' && s.hasSave, 'reload shows Continue'); await press('continue'); await page.waitForTimeout(900);
        s = await st(); assert(s.screen === 'desk' && Object.keys(s.painted).sort().join() === before, 'the puzzle and its paint came back'); continued = true; await shot('continued'); continue;
      }
      const steps = await plan(); assert(steps.length, 'a plan');
      const k = steps[0]; if (k.do === 'drag') await drag(k.from.x, k.from.y, k.to.x, k.to.y); else await tap(k.from.x, k.from.y);
      await page.waitForTimeout(k.wait || 140); continue;
    }
    const n = await next(); assert(n, `nothing to press on ${s.screen}`); await tap(n.from.x, n.from.y); await page.waitForTimeout(300);
  }
  assert(done.size >= 2, 'solved two puzzles');
  await page.waitForTimeout(250);
  await page.waitForTimeout(250); await reload(); s = await st(); assert(s.screen === 'title' && s.hasSave, 'title with a save');
  await press('new-game'); s = await st(); assert(s.screen === 'confirm', 'the New game card'); await press('confirm-yes'); await page.waitForTimeout(500);
  s = await st(); assert(s.screen === 'title' && !s.hasSave && (await rect('begin')), 'back to Begin: the story was reset'); reset = true; await shot('reset');
  return { solved: done.size, continued, reset };
}
```

Notes for the implementer: (a) `plan()` is recomputed after every step, so animations, scene changes and the hint of a stuck region cannot desynchronise the script; (b) each screen's continue control exists in the DOM only while it is usable (never `visibility:hidden` leftovers, so the gate's off-screen check is quiet); (c) the prologue and ritual have Skip seals precisely so a script and a returning player do not sit through them; (d) the script must finish inside two minutes per cell: p01 and p02 take about 60 steps at 140 ms; (e) it never presses Home (that leaves to the hub).

### 9.4 The gate and its contract (what I read)

`qa/gate.mjs` runs `play.mjs` in four cells, then checks: no page scroll, buttons (warn under 60 px, warn off-screen), no external requests or failed requests or 4xx, broken-JSON and throwing-storage starts (`#app` must hold more than 100 characters of HTML), a delayed stylesheet must change no button, canvas or svg size by more than 12 px in WebKit with reduced motion (so the title has a deterministic element order and count and no animated size), the service worker must activate and the offline reload must not be empty, COEP header. I found nothing wrong with it. One remark: the small-target warning threshold is 60 px while the bible says 64; the game uses 64 (seals 64, plaques 84 high) so it passes either way.

### 9.5 Tests (`npm test` = `node --test`)

Keep and adapt: `coloring-geometry.test.js`, `coloring.test.js` (drop `magicUnlocked`, `pipsFor`, `settleDone`-as-reward tests; add the new paint ids and `m:` mixes), `coloring-craft.test.js`, `press.test.js`, the voice and audio tests untouched. Delete `kit-wood.test.js`, `kit-physics.test.js`. Add:

| Test file | Checks |
|---|---|
| `ready.test.js` | copied |
| `mix.test.js` | `mixRGB` of 12 fixed recipes equals the golden hex list from `colour.mjs`; ratio invariance (`[1,1,0,0,0]` equals `[2,2,0,0,0]`); each pure pot is its swatch; sensitivity table of section 4.9 reproduced for p01 to p03 |
| `rules.test.js` | for all 18 puzzles: stored solution settles; `solve(...).count` equals `solutions`; `chromatic` of p16 is 3 and of p17 and p18 is 4; p16 to p18 `propagationOnly` is false; the hint ladder from 40 seeded random states always finishes and each step is legal (the same code as `verify.mjs`) |
| `puzzles.test.js` | `puzzles.js` equals the doc block; ids unique; region ids unique; every shape parses (`parsePath` handles `A`); within a chapter `d` never decreases, the largest `d` of each chapter never decreases (3, 5, 6, 7, 7, 10), and there are exactly 3 puzzles in each of 6 chapters; every `element` named in section 5.1 exists |
| `save.test.js` | the cases of section 8 (the two gate payloads, the old save with its fills kept, a future version kept as backup, the round trip, throwing storage) |
| `lines.test.js` | `lines.js` equals the doc table; at most 12 words; no ellipsis; every `who` is `narrator` or in `SPEAKERS`; every puzzle has an ask and a done line |
| `story.test.js` | the chapter table (6 chapters, 3 puzzles each, a recipient, a gift, three choices at the right places); the story state machine reaches the epilogue from a fresh save by `next()` only |
| `control.test.js` | the overlay models of section 3.6: sample-dot gap at ΔE 9 is 0 and at ΔE 39 is 5 px; flats offsets; fold stripes only where an orbit disagrees; the thread frays at the first break; melt only between same-paint neighbours |
| `layout.test.js` (jsdom-free) | pure layout functions for desk, title, rest, book at 1024x768, 768x1024, 1366x1024, 744x1133, 390x844: every target is at least 64 px (main actions 84), no two label boxes intersect, nothing leaves the safe area; the longest line of each text holder fits (measured with the font metrics table, or in the gate's screenshots) |
| `textures.test.js` | the five tiles are tileable (left column equals right column neighbour within a small tolerance) and bake in under 300 ms in Node's canvas-free fallback (skipped without a canvas) |

Then the gate (`npm run build && node /Users/personal/git/sparkle-studio/qa/gate.mjs fairy-castle-coloring`), and by eye at 1024x768, 768x1024, 1366x1024, 744x1133 and 390x844: every scene, every state of every character, the longest line in every text holder, every button label against its frame.

### 9.6 Build order and commits (owner's rule: very regular commits)

Roughly 70 to 100 commits, one per real step, never padded, never amended: 1 fonts and licences, sw.js, style.css, whenStyled and `ready.js`; 2 `mix.js` with test; 3 `rules.js` with tests against the doc; 4 `puzzles.js` export and test; 5 `save.js` with test; 6 textures port; 7 vellum, frame, seals, plaques; 8 the title scene (one commit per layer: sky, castle, characters one at a time, banner, plaques); 9 prologue panels (four commits); 10 desk shell and pots; 11 painting and shells; 12 p01 end to end with `__sparkleTest` and `play.mjs`; 13 p02 and p03 with sample dots; 14 each control of error with its test and each puzzle in turn; 15 rituals; 16 chapter views (one per chapter); 17 gift and rest scenes; 18 the three choices; 19 the Book; 20 free play re-skin; 21 sound events; 22 the epilogue; 23 grown-ups, confirm card, icon, README; 24 at least four look-and-improve rounds with screenshots, each fix its own commit; 25 the bible's "repeated defects" checklist (below).

**Before finishing, check again** (the bible's repeated defects): small button labels crossing or touching their frame (every viewport); Audrey at least a quarter of the screen height wherever the board allows it, the same golden blonde ponytail girl everywhere, in every pose; no instruction cut by an ellipsis or a clipped stamp, sign or side note (test the longest line of the game in every text holder at every viewport); clothes and faces rules for every child in every state; the late stylesheet test; the offline test; `npm test` and `npm run build` pass; the gate passes; `dist` is not committed.

## 10. Where each bible rule is met

| Bible rule | Section |
|---|---|
| Montessori: self-chosen work, one difficulty, concrete first, control of error, no buzzer | 1 (audit), 3.2 to 3.6, 4.2 |
| Real knowledge, correct words, one-sentence explanations, facts checked | 2.8 (lines), 2.9 (every fact and its check) |
| Virtue carried by what she does, safe real choices, mending | 2.4, 2.5 |
| Calm: no timers, streaks, rewards, stars, confetti; no auto next chapter; pause once; praise the effect | 1 (calm audit), 2.3, 2.6, 3.4 |
| Title scene with Continue and New game (asks once) or Begin | 6.5 (title), 6.5 (confirm card), 8 |
| Story in chapters; at least 12 puzzles in at least 4 chapters; progressive difficulty; last two make an adult pause; solvability verified | 0, 4.2, 4.3, 4.9 |
| Something she builds that persists and can be visited | 5.1 |
| Free play from the start with saved creations | 5.2 |
| Graded hint, no penalty, soft wiggle after about 25 s, never nags | 3.9 |
| Grown-ups note: teaches, a question, an offline activity, credits, voice credit | 6.10 |
| Autosave, reload restores the puzzle and pieces, existing key, versioned, sanitised, storage may throw | 8 |
| Every instruction spoken and shown, tap to repeat, one idea per line, 12 words, voice off, fully playable silent | 2.8, 3.1, 7 |
| Interface labels icon plus word; lines warm, plain, a little witty | 6.7, 2.8 |
| People from `src/cast.js`, own style, Audrey is the player | 2.1, 6.8 |
| Visual bar: follow the brief exactly, full-bleed composition, no beige wood, no peg people, own buttons, frames, type, motion | 6 (all), 1 |
| Characters with faces, hands, poses, idle, glad, thinking, reacting | 6.8, 6.9 |
| Art is code-drawn, no external requests, texture, depth, soft secondary motion, four look-and-improve rounds | 6.3, 6.4, 9.6 |
| Motion slow and physical, 60 fps, reduced motion, pause when hidden | 6.9, 6.3 |
| Sound: synthesised, withMix, quiet, own character, ambient bed off with the toggle | 7 |
| Vanilla JS and Vite, no new runtime dependency, bundled OFL fonts, two families, latin only, sw.js REQUIRED path | 6.2, 9.1 |
| Do not touch the listed files | 7 (the one allowed narrator line), 9.1 |
| Home always visible, same corner, 64 px or more; targets 64 px (main 84); safe-area; no page scroll; portrait and landscape composed; other sizes | 3.1, 6.5, 6.7 |
| Pointer events: drag and tap-tap; generous snapping; undo wherever she builds | 3.3, 3.5 |
| Accessible names, `aria-live` for lines, colour never the only cue | the paragraph below this table, 3.6 (every cue has a shape or motion as well as colour) |
| Update favicon, icons, manifest, theme colour, `index.html`, `meta.js`, README | 6.11, 6.12 |
| Delete dead code and tests; tests for logic, solvability, save migration | 1, 9.5 |
| `window.__sparkleTest` | 9.2 |
| JS size under 900 kB, fast first paint | 9.1 (no dependencies; baked scenes decode while a static CSS gradient shows) |
| Lessons from the pilot: name lettered into the title art; varied places and hours; large varied figures; label room | 6.5 (title banner, chapter views), 6.8, 6.7 |
| Commit very regularly | 9.6 |
| Repeated defects; clothes and faces | 9.6, 6.8 |
| Start guard: `ready.js`, `whenStyled`, `ResizeObserver` | 9.1 |

**Accessibility, stated once.** Every button has an `aria-label` equal to its word (and the person's or pot's name). The scroll is `aria-live="polite"`. Pots, regions and shells have names ("vermilion pot", "hill, wants green"). Every state that colour shows also has a shape or motion: the sample dot (a physical inlay), the melt (a line vanishing), the fold stripes (a hatch), the fraying thread, the ruler caps, the depth offset. Focus order follows reading order and every action works from a keyboard for switch users (Enter on a region paints with the loaded brush; Space on a pot adds a drop).

## 11. Build notes: where the finished game differs from this document

The design above was followed. Where building it showed a flaw or a better way, the game was changed and the change is listed here, so the document and the code agree.

**Flaws in the spec, fixed**

| Spec | Problem found | What the game does |
|---|---|---|
| 3.2: tap a 14 px bead to lift a drop out with tweezers | A 14 px target breaks the 64 px rule | Beads are drawn (one for each drop, in its pigment colour) but only **Undo** and **Clean** remove drops. |
| 3.6 and 6.5: Fold, Turn and Flip seals on the leaf's lower corners, over the frame band | The band is 18 px wide; a 64 px seal would cover board cells | The seals sit in the shelf panel under the pots (landscape) and in the shells slot of the tray row (portrait); the variety rings sit below them (landscape) or right of the pots (portrait). |
| 6.5: Grown-ups seal at the bottom right of the title | The Continue row fills the bottom (three plaques at least 220 px wide) | Grown-ups is the third seal of the top-right row, after Sound and Voice. |
| 6.5: Continue shows "Chapter 3: Pieces That Are Not Alike" under the word | 36 characters of Andika 16 do not fit a plaque row that also holds New game and Free play | The caption is the puzzle (or the chapter title between puzzles); the aria-label carries the full "Chapter N: name". |
| 3.4: Try another way "beside" Next | Next takes the whole 264 px slot | Try another way takes the place of the shells while the puzzle is settled (the shells hide; they come back when she presses it). |
| 2.3: card (4 s) then arrival | A timed card is a timer | The chapter card also carries the arrival lines; nothing runs on a clock, Next waits. |
| 6.5: the leaf box at 768 wide | At 744 wide (iPad mini) every target would shrink to 62 px | A stage up to 6% narrower than the box crops the box's 24 px margin instead of scaling; targets stay 64 px or more. The portrait Next plaque is 224 wide at x 528 and the scroll 490 wide so nothing leaves the screen. |
| 6.5 Free play: a persistent scroll | No room beside the seven pots in portrait | `fp.1` and `fp.keep` appear as a toast above the leaf and are spoken. |
| 5.2: a Book shelf of old pictures opens as its own scene | | The shelf is a drawer with three book tabs and page thumbnails; the two new pages (ruled leaf, border leaf) live in the third book. |
| 6.5 Free play and 5.1 Book: only Home leaves them | Home leaves the app for the hub | Free play has a **Back** seal (to the title, a resting scene or the epilogue, whichever opened it), and the title shows a **Book** seal once a page has been given. |
| 2.6: the soft pause after chapter three | Counting at "Next chapter" made it fire at two | A chapter counts when its page is given; the pause shows once at the resting scene that makes the third. |
| 6.8: heights as a share of the screen | A grown-up drawn shorter than the child beside them | Mommy and Daddy are 16% taller than the children on any scene (the same height for Audrey and her friends). |
| 6.5: the scroll's speaker tag hangs above it | The tag covered the first line of a three-line instruction and the plaques above it | The name tag sits on the scroll's top border and the text has room below it; in portrait the scroll starts at y 912. |
| 3.9: the scroll shows the last line spoken | After an event or hint line the ask was gone | The scroll returns (silently) to the ask a few seconds after an event or hint line, and **Hear** replays the whole ask. |
| 6.5: the desk is a blue starry panel on lapis leather, three arch windows under the seals | Two thirds of the right column were empty; the windows sat behind the seals | See 3.1: wooden desk, slanted board, trays, props, clean wall (art/scriptorium.js, art/views.js). |
| 6.5: chapter cards put the ribbon over the place | The ribbon covered the focal object (rose window, bell, gatehouse) | The ribbon hangs on two cords in the top quarter, with a small illuminated numeral beside the place line; the chapter 2 and 5 places were redrawn (art/places.js: planted beds, puddles, shed; beams, hearth, loom, rug). |
| 6.8: one head shape, hair and clothes differ | The cast looked alike | Each person has a head width and height, a nose, a brow, freckles or a moustache, a hat, hood, kerchief or cap (Hugh, Mia, Olivia, Luke, Tristan, Mommy), a body width; hands have three fingers and a thumb, sleeves have folds, shoes have soles; Audrey has `mixing`, `showing` and `pointing` poses on the desk. |
| 2.7 and 6.5: the epilogue stages nine figures round the book | Figures hid each other and the book | A shallow arc (art in scenes/epilogue.js, SLOTS): Audrey and Mommy in front, three villagers either side behind, the book on its table in the middle; after Give the book each villager holds a page; nothing moves on by itself (One last look goes to the last page). |
| 3.2 and 6.5: New game says that her free pictures stay | It did not say that the Book empties | `n.ask` says both: "Start again? The Book empties. Free pictures stay." |
| 9.3: the play script waits 300 ms after a press | Every scene now hushes new fingers for 450 ms (src/press.js) so a double tap cannot skip a scene | play.mjs waits 640 ms after a tap that changes the scene. |
| 3.8: soot and grinding | Tapping the soot pot finished the ritual at once and a scrub counted as grinding | Soot needs its three passes; grinding counts only the signed turn round the slab; the work is done on a marble slab on a workbench. |
| 6.5: p09 shows a plain 6 by 4 grid | The pieces were invisible until painted, the ruler lanes had no paint swatch | Each piece has a heavy ink outline; each lane carries a paint swatch and its fraction in the margin left of the squares. |
| 3.6: Fold is hold only | A tap showed nothing | See 3.6. |
| 6.5: the phone is the box at 51% | The bands above and below were flat lapis | The bands take the colours of the picture's own top and bottom edge. The phone layout of its own is still not built. |

**Round 2 review: what two independent critics found, and what changed**

| Finding | What the game does now |
|---|---|
| Free play colour was invisible: the grain tile was painted opaque over every fill (`opacity` on a `<pattern>` is ignored) | The tooth is a light multiply rect (`opacity .22`); `test/coloring-craft.test.js` pins it |
| The recede rule let a dark cool layer pass behind a bright warm one; stored p04 and p05 taught the opposite of the idea | A far layer must be cooler and paler (`recedes()` in rules.js: farness margin and L* + 4). Solver, hint, `flatOffsets` and the stored solutions follow: p04 has 3,480,278 solutions, p05 176,179; the stored pictures have pale blue hills behind a warm bed |
| The desk was a beige brick wall and orange planks | Lapis plaster with a gold-leaf lozenge diaper and a gilded cornice, a roundel with each chapter's own object (crook, can, pennant, lamp, thread, bell), a slate and gold tiled floor, darker oak. The two half-hidden windows are gone |
| p13 and p14 were one row of beads on an empty page; p04 was a thin drawing | p13 is a loom (warp, heddle rods, reed, woven cloth, shuttle) with the beads on a rail; p14 holds a woven medallion in its ring and its initial sits in the middle; p04 and p05 have villages, a church, sheep, fences, cabbages, a gate; p02 and p06 (a lantern shed) were composed the same way |
| Depth flats pushed the nearest band off the leaf | The flats part about their middle, 14 px a step; the finishing shaft is lighter (opacity .2) |
| Cards: the ribbon covered the focal object; one stock pose and bunny; card 1 captioned as a scriptorium | The ribbon is small at the very top; the rose window, bell, moon and castle stand clear; each card stages its people differently; only card 1 has Pip; card 1 is "The hill, at dawn" with a wall, a fold and a flock |
| Border creatures were stickers in the same place everywhere | `frame()` takes `marg` fractions per scene (snail up the left rule, rabbit on the right, bird on the top rule, each or none) |
| Rituals were grey slabs with thin shapes | `scenes/ritual-art.js`: faceted lapis with calcite and pyrite, banded malachite, cinnabar, ochre, chalk, a glass muller, a brass candlestick and pewter dish, a gilder's mallet and leaf booklet, all on a plum porphyry slab; grinding has a dotted ring and a gold progress arc |
| The tile box showed one tile and a grey floor | Choosing a tile lays the whole lapis floor in a one-second sweep (`.tilepop`); circles and pentagons leave visible gaps; one row of five 84 px seals with names under them |
| The Book's cover was a flat square | Spine bands, a double gold rule, corner pieces, a ringed medallion, a clasp, page edges; the closed Book stands in the middle; the tabs sit on a ledge; the reading scroll sits above the tabs |
| p08 labels collided | Four lanes in a tall ruler put their fractions in a 2 x 2 key with swatches under a shorter ruler (`ruler: [470,110,110,290]`) |
| The gold choice showed no picture of what is chosen; Help Pip had no instruction | The banner on its stand and the lapis cover stand on the table; plaques carry a banner and a book icon. Help Pip says `c2.sweep`, gathers the powder towards the pot, scales the effort with the screen and has a Skip. Leave it is an open hand |
| A retry of a finished puzzle was lost on reload; the first idle wiggle came at 62 s; the soft pause flag leaked between mounts; a gift counted as given when it opened | `sanitizeStory` keeps progress for a finished puzzle; `lastWig` starts at minus infinity; the pause flag lives on `ctx`; `delivered` is set when the gift ends |
| Mends were silent; p01 hint 2 said "a drop" | `c2.offer`, `c3.mend`, `c5.offer` are spoken once when a mend seal first shows; `h.2.pot` "Tap this pot." |
| Fact cards were a plain dialog | A picture of where the colour comes from, the pot and name beside it |
| Title sun read as a coin; prologue stair was flat; Mia's headband was a stripe; Start again repeated its sentence | Dawn sun on the horizon with a shaft and a long shadow; treads and risers, a banner and a sconce; a gold circlet; a picture of the Book going into a chest beside a free picture, and two short lines |
| Free play looked like old clip-art; Shelf thumbnails omitted strokes and stickers; p11 needed 50 taps | Sepia pen line, a ruled margin with corner vines; `keptMarkup` draws strokes and stickers in each thumbnail; a drag with a loaded brush paints every cell it crosses on boards of 24 regions or more |

Not done in round 2: a phone layout of its own (390 x 844 still scales the 768 x 1024 box to 51 percent; the game plays and nothing scrolls, but seals are 33 to 48 px there).

**Phone (390 x 844).** The game runs and nothing scrolls, but the box is scaled to 51%, so seals and pots are 33 to 48 px there. The desk was designed for iPad sizes; a phone layout of its own is the one thing not built. The gate and the bible's iPad sizes (768x1024, 1024x768, 1366x1024, 744x1133) are audited by `qa` scripts for text that overflows, labels that touch and targets under 64 px.

**Other facts**

* The title, desk, rooms and views are baked once as SVG images with the page's textures embedded as data URIs; all lettering is live DOM text.
* Each puzzle was played to a solution with real pointer input from `plan()`, in every orientation used by the gate, and the whole story (18 puzzles, 6 gifts, 3 choices, the epilogue) was played from a fresh save to the Book's last page.
* Stale pointer handlers from an earlier puzzle used to answer taps in the next one (found by that full play); the desk now removes its listeners when it is left.
* The narrator entry for Gilda is the one line added to `src/voice/speakers.js`.
* Commit trailers use `Claude Sonnet 5.5`, the model that wrote the code, as the thirteen earlier commits do.

**Status of the build** (for a run that is interrupted: continue from the first unticked line)

- [x] fonts, start guard, icons, manifest, README
- [x] mix, rules, puzzles, save, lines (all tested against this document)
- [x] textures, seals, plaques, figures, title, prologue, cards, desk, rituals, tile box, choices, gift, rest, epilogue, Book, free play, grown-ups, confirm, fact cards
- [x] eighteen puzzles with their controls of error, hints, undo, reload restore
- [x] sound events, ambient beds, atmosphere, glint
- [x] tests: logic, solvability, save, story, controls, layout, service worker
- [x] full gate (four cells) passes
