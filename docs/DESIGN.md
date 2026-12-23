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

18 designed puzzles in 6 chapters, each chapter at a different place, hour and weather. Chapters 1 to 3 are all a four-year-old can do with a grown-up's help, and chapters 5 and 6 need a bright seven-year-old to think; p17 and p18 are written to make an adult pause.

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
5. **Gift scene**: Pip carries the page to the person, the person speaks, the page is bound into the book with "For <name>" lettered on it.
6. **Choice** (chapters 2, 3 and 5 only): a real, safe choice (section 2.5).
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
| `gold` | p09 | Gold enough for one: Daddy's banner or the book's cover? | **Gild the banner** | **Gild the cover** | Banner: Daddy's page has a gold banner. Cover: the cover is gold and Daddy's banner is plain yellow. | From chapter 5 on, Gilda finds one more leaf: in the Book, tap the plain banner and gild it. |
| `smudge` | p15 | Her thumb smudged one corner of Olivia's page. | **Mend it**: tap the smudge, a tiny gold flower grows over it. | **Leave it** | Mended: gold flower in the corner. Left: the smudge stays, a small thumb mark. | In the Book, tap the smudge any time and mend it. |

Each choice is stored in `choices` (section 8). The choice plaques are at least 84 px high, side by side (landscape) or stacked (portrait).

### 2.6 One soft pause

After chapter 3 is finished in one sitting, and only then, once: the resting scene shows Gilda yawning and says `pz.1`. The three plaques are the same (**Stay and look**, **Next chapter**, **Free play**) plus nothing else. "In one sitting" means in this page load. Choosing Next chapter works at once. It is never shown again until the page is reloaded and three more chapters are done.

### 2.7 Ending: The Gift

Dawn again, mirroring chapter 1: the village green below the castle in pink-gold light. The book lies bound on a lectern, gold clasps shut. Tristan arrives with the cart. Mommy asks whose book it is. Plaques: **One last look** (turn the pages, nothing else), **Give the book**, **Free play**. Giving: Pip and Tristan carry it; everyone arrives on the green; each finds their page and says one short line (`ep.hugh` to `ep.tristan`); the last page, the colophon, is lettered "Made by Audrey, and given away." The scene ends at the Library (section 5.1) with the book open on the colophon. Nothing follows.

### 2.8 Every line

The table below is the complete spoken and shown text of the game. Every line is spoken by `createVoice` as well as shown (tap the text or the speaker to repeat). `who` is the speaker id for `voice.speak(text, { who })`: `narrator` is Gilda. Facts carry a check in section 2.9. A script (`docs/tools/verify.mjs`) reads this table: no line may exceed 12 words or contain an ellipsis, ids are unique. Labels (button words, pot names) are not lines; they are listed in section 6.7.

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
| c1.give1 | narrator | Pip carried the page down the hill to Hugh. | gift |
| c1.hugh | hugh | That is my hill! And my sheep! | gift |
| c1.rest | narrator | One page given. Stay and look, or go on. | rest |
| c2.card | narrator | Chapter two. The rain garden. | chapter card |
| c2.intro1 | narrator | Warm rain fell on the garden. The paint pots stayed dry. | arrival |
| c2.intro2 | bella | My garden goes back and back. Can you paint how far? | arrival |
| c2.rit1 | narrator | Hold the dish over the flame. Soot is black paint. | soot ritual |
| c2.rit2 | narrator | Soot makes colours darker. Use only a drop. | soot ritual end |
| p04.ask | narrator | Far things look cooler and paler. Paint three steps of distance. | p04 start |
| e.depth | narrator | Warm colours come forward. Cool colours go back. | first time two layers separate |
| p04.done | narrator | The hills are far away now. | p04 settled |
| p05.spill | narrator | Pip knocked over the ochre. He is very sorry. | p05 start |
| p05.ask | narrator | The ochre is spilled. Make five steps of distance without it. | p05 start |
| p05.done | narrator | The garden goes back and back. | p05 settled |
| c2.q | narrator | Pip is sorry about the ochre. What will you do? | choice spill |
| c2.help | narrator | Together they scooped it back. Pip's paws turned yellow. | spill, helped |
| c2.left | narrator | Pip scooped it alone. His paws turned very yellow. | spill, left |
| c2.thanks | narrator | Audrey thanked Pip. His ears stood up. | spill, mended |
| p06.ask | narrator | Bella's crates stand in lantern light. Paint three tones on each. | p06 start |
| p06.idea | narrator | Light makes three tones. Shadows are never black. | first time a box has all three faces |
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
| p07.ask | daddy | Half gold, a quarter blue, a quarter red. | p07 start |
| e.half | narrator | Two quarters make a half. | first time gold covers two quarters |
| p07.done | narrator | The banner is half gold and quite grand. | p07 settled |
| p08.ask | daddy | Half gold. A quarter blue. One eighth green, one eighth red. | p08 start |
| e.eighths | narrator | Four eighths make a half. | first time gold covers four eighths |
| p08.done | narrator | Every eighth is in its place. | p08 settled |
| p09.ask | daddy | Gold three eighths. Blue one third. Red one quarter. One square green. | p09 start |
| p09.tip | narrator | Count the squares. A half need not be one piece. | p09 start, after the ask |
| p09.done | narrator | Every piece has found its paint. | p09 settled |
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
| p11.done | narrator | All four corners match. | p11 settled |
| p12.ask | mia | Make it look the same turned a third of the way round. | p12 start |
| p12.ask2 | mia | It must look the same flipped, too. | p12 start, after the ask |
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
| c5.tile4 | narrator | Pentagons with equal sides leave gaps. | first pentagon stamped |
| c5.bees | narrator | Bees build with hexagons. They leave no gaps. | after the three fitting tiles |
| p13.ask | olivia | Continue my border. It repeats one little unit. | p13 start |
| p13.two | narrator | There is another way too. Can you find it? | p13 settled, offered once |
| p13.done | narrator | The border repeats all the way along. | p13 settled |
| p14.ask | olivia | This border goes round and meets itself. Make it join up. | p14 start |
| p14.idea | narrator | The unit must fit a whole number of times around. | after her first frayed seam |
| p14.done | narrator | It joins up where it began. | p14 settled |
| p15.ask | olivia | Three paints. No two touching hexagons the same. | p15 start |
| p15.idea | narrator | The colours make a pattern that repeats. | p15 settled |
| p15.done | narrator | The floor is done. No gaps, and no two alike. | p15 settled |
| c5.q | narrator | Your thumb smudged one corner. Mend it, or leave it? | choice smudge |
| c5.mended | narrator | A tiny gold flower hides the smudge. | smudge, mended |
| c5.left | narrator | The smudge stays, a small mark of your thumb. | smudge, left |
| c5.give1 | narrator | Pip carried the page through the snow to Olivia. | gift |
| c5.olivia | olivia | Warm feet and a handsome hall. Thank you. | gift |
| c5.rest | narrator | Five pages given. Snow lay on the sill. | rest |
| c6.card | narrator | Chapter six. The bell tower. | chapter card |
| c6.intro1 | narrator | Frost lay on the roofs. Stars hung over Larkspur Hill. | arrival |
| c6.intro2 | luke | I ring the bell at night. I need a map. | arrival |
| c6.rule | narrator | On a map, touching lands need different colours. | arrival |
| c6.four | narrator | Four paints are enough for any flat map. | arrival, after c6.rule |
| p16.ask | luke | Three paints for nine fields. Touching fields must differ. | p16 start |
| p16.melt | narrator | Same colours melt together. The border is lost. | first melted border |
| p16.tip | narrator | Think ahead before you paint. | p16 start, after the ask |
| p16.done | narrator | Nine fields, three paints, and every border shows. | p16 settled |
| p17.ask | luke | The Priory has five fields round it. Try three paints. | p17 start |
| p17.four | narrator | Perhaps this map needs a fourth paint. | p17, idle with melted borders and only three paints used |
| p17.done | narrator | Four paints, and every border shows. | p17 settled |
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
| n.ask | narrator | Start the story again? Your free pictures stay. | New game card |
| fp.1 | narrator | Any colour you like. The leaf is yours. | free play opens |
| fp.keep | narrator | Kept on the shelf. | free play, Keep |
| u.undo | narrator | Undone. Nothing is lost. | first Undo |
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
| `p06.idea` | light makes three tones; shadows are never black | A cube lit from one side shows three values; painters' rule that shadows carry colour. A rule of thumb, stated as a painter's lesson: kept, and the puzzle rule enforces it. |
| `c3.herald`, `c3.herald2` | or = gold, gules = red, azure = blue, vert = green | Heraldic tinctures. True. |
| `e.half`, `e.eighths` | two quarters = a half; four eighths = a half | True. |
| `c4.rose` | a round window with petals of glass is a rose window | True. |
| p10 to p12 | mirror line; same when turned a third of the way round | Reflection and rotation symmetry of order 3. True. |
| `c5.tile2` | squares, triangles, hexagons fit with no gaps | Regular polygons that tile the plane. True. |
| `c5.tile3`, `c5.tile4` | circles leave gaps; pentagons with equal sides leave gaps | Regular pentagons do not tile. True (the words "with equal sides" keep it exact; irregular pentagons can tile). |
| `c5.bees` | bees build with hexagons, no gaps | Honeycomb cells are hexagonal. True. |
| `p14.idea` | the unit must fit a whole number of times around | Period divides the ring length. True. |
| `c6.rule`, `c6.four` | touching lands need different colours; four paints are enough for any flat map | Four colour theorem. True. |
| `p17` | some maps cannot be done with three paints | A hub with an odd ring of neighbours needs four. Proved by `verify.mjs` for p17. |
| grown-ups note | scribes ruled faint lines; vellum is calf skin | True. Used only in the note. |

## 3. Core interaction

### 3.1 The desk

Every puzzle happens at one desk: the **leaf** (vellum page with the puzzle painted on it) in the middle, the **shelf** of pigment pots to one side (below in portrait), up to three **shells** for mixing, and the person's request in a **scroll** at the foot. A brush is the only tool. Hands-on first: a pot is something she taps or drags from, a drop is something she can count and pick back out, a region is something she brushes.

Layout rules (sizes in CSS px at 1024x768; they scale with the stage, minimums are hard):

* Home seal: top-left, 84 px, always, with the word "Home".
* Top-right row of seals, 64 px minimum with a word under each: **Hint**, **Undo**, **Book** (opens the Library), and on mixing puzzles **Clean** (empty the active shell).
* Leaf: a square or 4:3 board, never less than 520 px on the long side on an iPad, centred in its area, framed by the vine border (section 6.7).
* Shelf: pots are 72 px circles with a label tab (name in Andika 700, 16 px). Shells are 96 px.
* Scroll: Andika 24 px, speaker seal 64 px at its left; the line is never cut or ellipsised (the longest line is `p02.shell2`/`p03.ask`, test at every viewport).
* Safe-area insets respected on all four sides. No page scrolling.

### 3.2 Pigments and mixing (chapters 1 and 2, free play)

Pots hold real pigments: vermilion `V`, ochre `O`, lapis `L`, chalk `C`, soot `K`. A **drop** is one tap on a pot with a shell active. A shell holds 8 drops. The mixture's colour depends on the **ratio**, not on the number of drops: two vermilion and two ochre is the same orange as one and one (so a single drop of each is enough, and more drops only matter for lightness and darkness balance). The reference implementation is `docs/tools/colour.mjs`; `mix.js` is a straight port.

* Pigment part: let `np = V+O+L`. If `np > 0`, take the fractions `f = [V,O,L] / max(V,O,L)` and interpolate trilinearly between the eight corners of the RYB cube (white, red, yellow, blue, orange, violet, green, brown, listed in the file) to get the base colour.
* Chalk: tint in OKLab, `t = C / (C + np)`, lightness moves toward chalk white by `t` and chroma is kept to `1 - 0.45 t`.
* Soot: shade in OKLab, `t = K / (K + np + C)`, lightness moves toward soot by `t` and chroma is kept to `1 - 0.35 t`.
* Only chalk and soot: a grey ramp.
* Compare colours with CIE76 ΔE in Lab. **Match tolerance 9.** Warmth `W = 0.7 (a* + b*) / 60`. Farness `F = 0.55 (1 - clamp(W,-1,1)) / 2 + 0.45 L* / 100`. Landscape margin 0.12 (0.15 in p05). All other numbers are in `rules.mjs`.

Because many recipes give the same colour, **every puzzle that uses mixing has many solutions** and completion always means the rules hold (section 3.7).

Drops are drawn as 14 px round beads that settle into a soft swirl; the pool colour of the shell is the true mix at every moment. Tap a bead: it is lifted out with tweezers (a drop removed). **Clean** empties the active shell with a cloth.

### 3.3 Painting a region

1. **Tap pot** (puzzles with shells): a drop flies in a short arc into the active shell (200 ms).
2. **Tap shell**: it becomes the active shell and the brush loads with its mixture (the brush tip shows a bead of the true colour; the loaded colour also shows in a 40 px chip beside the brush rest). In puzzle p01 (no shell) a tap on a pot loads the brush directly.
3. **Tap a region with a loaded brush**: the paint blooms from the touch point across the region over 450 ms and stays. Her recipe is stored on the region. The brush stays loaded, so she can paint many regions with one tap each.
4. **Drag works for all three steps**: drag from a pot to a shell (drops), from a shell or pot to a region (paints; a pot straight to a region paints the pure pigment), from a bead out of the shell (removes it). The brush follows the finger with a 40 px offset up and left so the fingertip never hides the tip. Letting go anywhere else returns the brush to its rest; nothing is spent.
5. **Tap a painted region with an empty brush**: lifts a sample, loading the brush and copying the recipe into the active shell if it is empty ("take a little of this").
6. **Generous targets**: a region takes a tap if the finger is within 14 px of it (magnet via `geometry.regionAt`). Small regions get an invisible hit circle of at least 40 px radius in board units scaled to the screen.

For ready-paint puzzles (chapters 3 to 6) there are no shells: pots hold the four noble paints and tap pot, tap region (or drag) paints. In p18 the gold pot is a small bowl that visibly empties.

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

Each kind has its own material that shows the fault. None uses red, buzzers or counts.

| Kind | What shows | Exact behaviour |
|---|---|---|
| match (p01 to p03) | **Sample dot.** Each region carries a 26 px inlaid dot of its target colour. | While the paint is not close, the dot stands out with a thin vellum ring. As ΔE falls the ring narrows (`gap = 5 px * clamp((ΔE - 9) / 30, 0, 1)`). At ΔE 9 or less the dot melts into the paint (600 ms) and the region settles. |
| recede (p04, p05) | **Depth flats.** The layers are cut-paper flats in grooves, like a toy theatre. | The offset between flat k and flat k+1 grows with the real gap: `offset = 22 px * clamp(gap / margin, 0, 1.3)` toward the viewer for nearer flats, with soft parallax. Layers whose colours do not recede stay stuck together. When all gaps reach the margin, the whole scene opens like a pop-up and a light shaft crosses it. |
| shade (p06) | **Melting edges and the solid box.** | The ink line between two faces fades when their lightness differs by under 8 L, so the box looks flat. When top, left and right are in order the three edges draw crisp, the top takes a pale highlight and the right face a cool shadow, and the box looks solid. |
| fraction (p07 to p09) | **The ruler.** A gold ruler beside the leaf has one column of tiny squares per paint. | Her area fills each paint's column from the bottom. A dashed notch marks the wanted fraction with the symbol (1/2, 1/4, 1/8, 1/3, 3/8, 1/24) next to the column. When a column's fill equals its notch it is sealed with a gold cap. A column above its notch gets a gentle overfill tint. |
| symmetry (p10 to p12) | **The fold, the turn.** Press and hold **Fold** (or tap **Turn** and **Flip** in p12). | The leaf folds along the axis with a 3D hinge (600 ms) and a translucent copy lies on the other half. Where two colours differ (or one is unpainted) the cell shows diagonal stripes of both colours; matched cells show nothing. Release: the leaf unfolds. |
| period (p13, p14) | **The thread.** A gold thread runs under the cells in order. | While all painted cells agree with at least one allowed unit length, the thread is whole. At the first cell that breaks every unit the thread frays (a short tassel) at that cell. In the ring (p14) a seam tassel also shows where the last bead meets the first if the pattern does not join. |
| proper (p15 to p18) | **Melting borders.** | The ink border between two touching regions with the same paint fades to nothing over 500 ms and their shading joins into one land. Fix one of the two and the border redraws. |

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
| 1 look here | `h.1` | A soft glow (gold, breathing) on one region (or a whole orbit, or one layer). Which: the unpainted region the solver finds with the fewest options; for mixing, the region whose sample dot is farthest off. |
| 2 a partial step | `h.2.<kind>` | The answer for that one region shown but not applied: a ghost chip of the paint beside it; in mixing puzzles the pot to tap first pulses and one ghost drop sits in the shell. |
| 3 show me | `h.3` | Gilda does that one region, with a visible bloom, and the move goes on the undo stack. |

**Hints extend her colouring, or point at the part that blocks it.** If any solution contains everything she has painted (non-given regions), the hint is about an unpainted region of such a solution. If none does (her own paint is in the way), then:

* level 1 glows the smallest set of her own painted regions whose removal makes a solution possible (`h.b1`),
* level 2 shows those regions lifting slightly,
* level 3 lifts them (`h.b3`); paint lifts away as thin vapour and the move is undoable.

The set is found by trying one region, then two, then a greedy removal from the regions in conflict, then pruning (see `hint()`). `verify.mjs` runs the ladder from 40 random partial colourings per puzzle (many of them blocked) and checks that every step is legal and the puzzle is always finished (section 4.9).

**Idle help.** After about 25 s without a touch, Gilda wiggles her eyestalks and the Hint seal pulses once. It never nags: at most once per minute, never when she is dragging, never in rituals.

**Match feedback words.** After three attempts on one region without settling, or whenever she presses Hint on a match puzzle, Gilda may say one of `m.light`, `m.dark`, `m.warm`, `m.cool`: the biggest remaining difference between her colour and the sample, in plain words.

## 4. The puzzles

### 4.1 How puzzles are stored

All 18 puzzles are in the block of section 4.8, one JSON object per line. `docs/tools/gen.mjs` made it; `docs/tools/verify.mjs` reads it back **out of this file** and proves the claims of section 4.9. `src/games/fairy-castle-coloring/puzzles.js` is that block copied as `export const PUZZLES = [...]` (a one-time script `scripts/export-puzzles.mjs` does it, and `test/puzzles.test.js` asserts the two are equal). The rules and solvers are `docs/tools/rules.mjs` and `colour.mjs`; `rules.js` and `mix.js` are straight ports and `test/rules.test.js` reruns the same checks on the real code.

Fields every puzzle has: `id`, `ch` (chapter), `d` (difficulty 1 to 10), `title`, `idea` (the one new idea), `kind`, `board {w,h}` (the coordinate space of its shapes; scale to fit, keep aspect), `element` (what page piece it makes), `regions[]`, `solution` (one stored full solution; includes givens), `solutions` (exact number of distinct solutions), optional `given` (regions fixed from the start, shown with a small gold pin, cannot be changed).

Shapes (z-order is list order; hit-test top-most first): `{t:'rect',x,y,w,h}`, `{t:'circle',cx,cy,r}`, `{t:'ellipse',cx,cy,rx,ry}`, `{t:'path',d}` (SVG path using only M L H V C Q A Z, parsed by `geometry.parsePath`; arcs `A` must be added to the parser: the existing parser supports `MLHVCQZ` and `A` is needed for p08 and p12), `{t:'poly',pts}`.

Per kind:

* **match** `{pots, shells, regions:[{id,label,target:[V,O,L,C,K],shapes}]}`: regions are matched to their `target` recipe within ΔE 9. `shells` is the number of shells shown (0 means pots load the brush).
* **recede** `{pots, shells, margin?, layers:[ids near to far], pins?:{id:{warm,cool,minF,maxF}}, regions}`: regions are listed near to far and drawn far to near. Rule: `farness(layer i+1) - farness(layer i) >= margin` (0.12 default), every layer has chroma at least 22 (a real colour, no grey or black), pins: `warm` is W at least 0.45, `cool` is W at most 0, `minF` and `maxF` bound farness.
* **shade** `{pots, shells, lantern, objects:[{id,label,base}], regions: id.top, id.left, id.right}`: lit from the lantern at the top left. Per object: left is within ΔE 12 of `base` (the "ordinary colour"); top at least 8 L lighter than left and within 35 degrees of its hue; right at least 8 L darker than left, within 60 degrees, chroma at least 15, and cooler by at least 0.15 W.
* **fraction** `{palette, demand:{paint:[n,d]}, regions:[{id,area,cells|shapes}], unit?}`: every region gets one paint; the total area painted with each paint is exactly `demand` of the whole; a paint with no demand is not used. `unit` is the ruled grid under the leaf (`cols,rows,size,x,y`): pieces list the `cells [col,row]` they cover.
* **symmetry** `{palette, minColours, axis, orbits:[[ids]], given, regions}`: all regions in an orbit take the same paint; every region is painted; at least `minColours` different paints are used. `axis`: `vertical` (mirror left and right), `both` (two mirror lines), `turn3` (turning by 120 degrees and flipping). p12's `hub` is the middle disc; ring `kK` sector `sS` is the id `kKsS`; sector 0 starts at twelve o'clock and they run clockwise, 30 degrees each.
* **period** `{palette, maxUnit, ring, minColours, regions in order, given}`: the colours, in region order, repeat with some unit length `q` with `2 <= q <= maxUnit` (and `q` divides the length if `ring`): colour i equals colour i+q wherever both exist. At least `minColours` paints used.
* **proper** `{palette, edges:[[a,b]], given, supply?}`: touching regions take different paints (edges are the touching pairs); every region painted; `supply` caps how many regions each paint can colour. In map puzzles `regions[].seed` is the point the land grew from (for placing its name or flag).

### 4.2 The list

| id | Ch | d | Title | Makes | New idea | What she does |
|---|---|---|---|---|---|---|
| p01 | 1 | 1 | Hugh's Banner | banner | tap a pot, tap the shape | Three bands, each with a sample dot: red, yellow, blue. Three pots; no mixing. |
| p02 | 1 | 2 | Dawn Over the Hills | miniature | blue and yellow make green; chalk makes pale | Pale blue sky, orange sun, green hill. One shell appears; no green pot exists, so she discovers it. |
| p03 | 1 | 3 | Hugh's Sheep | miniature | a colour is a recipe; three together make brown | Pink sky, lilac far hills, olive field, cream wool, brown face: five recipes to read off five samples. |
| p04 | 2 | 3 | Rain on the Beds | miniature | far is cooler and paler | Three layers (beds, hedge, hills); hills must be cool. Depth flats open as she gets it right. |
| p05 | 2 | 4 | The Long Garden | miniature | five steps of distance, ochre spilled | Five layers with pots V, L, C, K only; roses warm and no paler than F 0.3, hills cool and at least F 0.62. Margin 0.15. |
| p06 | 2 | 5 | The Lantern in the Shed | miniature | light makes three tones; shadows lean cool, never black | Two crates lit from a lantern: a clay crate and a green chest, three faces each. |
| p07 | 3 | 4 | Quarters | banner | a half is two quarters | A 2 by 2 banner: half gold, a quarter lapis, a quarter vermilion. |
| p08 | 3 | 5 | Eighths of the Shield | shield | four eighths are a half | A round shield in 8 wedges: half gold, a quarter lapis, one eighth malachite, one eighth vermilion. |
| p09 | 3 | 6 | Pieces That Are Not Alike | banner | a fraction is area; a half need not be one piece | A ruled 6 by 4 banner in six pieces of area 8, 6, 4, 3, 2, 1: gold 3/8, lapis 1/3, vermilion 1/4, malachite 1/24. |
| p10 | 4 | 5 | Fold the Page | border | the fold shows what does not match | A 6 by 6 chevron border, left and right mirrored; use all four paints. |
| p11 | 4 | 6 | Four Folds | initial | two mirror lines make four copies | An 8 by 8 square mirrored both ways; use all four paints. |
| p12 | 4 | 7 | Mia's Rose Window | window | it looks the same when turned a third of the way round and when flipped | A round window: centre, three rings of twelve petals. |
| p13 | 5 | 6 | Olivia's Border | border | a border repeats one unit; two units can fit | A strip of ten with the first four given; the unit may have 3 or 4 beads. |
| p14 | 5 | 7 | Round the Corners | border | a closed border needs a unit that fits a whole number of times | A frame of eighteen beads round a leaf, six given; units of 3 or 6 fit. |
| p15 | 5 | 7 | The Honeycomb Floor | floor | a tessellation; three paints, no touching hexagons alike | Nineteen hexagons; two golds, two steps apart, are given. |
| p16 | 6 | 8 | Nine Fields, Three Paints | map | no two neighbours alike; look ahead | A map of nine fields, three paints, one field given. Greedy painting fails. |
| p17 | 6 | 9 | The Priory Ring | map | some maps need four paints | Twelve lands; the Priory (`m6`, given gold) has five fields round it. Three paints cannot do it. |
| p18 | 6 | 10 | Luke's Night Map | map | four paints with a small supply of gold | Sixteen lands, three already painted, gold for three lands only. |

Tessellation also has a small warm-up in chapter 5, the **tile box** (section 4.10).

**Why each is interesting, and what makes the later ones hard.**

* p01 to p03 are discovery of what pigments do. p03 is the first puzzle in which reading a colour as a *recipe* is the skill; the brown face (all three pigments) is the surprise.
* p04 to p06 teach seeing, not computing: a colour has a temperature and a distance. In p05 she has no yellow, so the warm front needs vermilion, and the cool far hills need lapis and chalk. It has 8,164 solutions, which is very few among the colours she could mix.
* p07 to p09 move from counting equal pieces (p07) to renaming (p08: a half is four eighths) to unequal pieces (p09), where a half is made of several pieces and the squares must be counted. p09 has exactly two solutions and needs thirds and eighths at once (the ruled grid has 24 squares because 24 = 3 x 8).
* p10 to p12 move from one fold, to two, to turning: she must find which cells belong together. In p12 she must satisfy a turn and a flip at once.
* p13 shows that more than one unit can fit; p14 shows that on a closed border the unit must divide the length (p14's unit of 3 or 6 works, a unit of 4 never closes); p15 shows that a plane pattern appears from the rule: the three colours form a repeating pattern of their own.
* p16 can be solved only by thinking ahead (painting in reading order fails: the solver confirms); p17 cannot be done with three paints (proved); p18 adds a supply of gold, three fixed lands, and needs a guess or case split (naked-single propagation does not finish it).

### 4.10 The tile box (chapter 5 warm-up, not a puzzle)

On the first visit to chapter 5, before p13, the weaver's floor is empty (a 4 by 3 patch of lapis plain floor). On the shelf sit five tile chips: square, triangle, hexagon, pentagon (regular), circle. Tap a chip, then tap the floor: the tile stamps at the nearest slot of its own lattice (square: spacing = side; triangle: alternating up/down rows; hexagon: honeycomb; pentagon and circle: spacing = diameter * 0.95, so gaps remain). Gaps show the dark floor below. Lines `c5.tile1` to `c5.tile4` and `c5.bees` fire as described in the table. A **Next** plaque appears after she has stamped the three fitting shapes; she may also continue at once with **Skip**. Free of any score, state, or solution.

### 4.3 Solutions, difficulty, and honesty about the numbers

Difficulty is my judgement of how much a bright five-year-old must hold in mind, calibrated by the solver numbers of section 4.9:

* d1 to d3: one idea, one step, a pot or two; solutions in the tens to thousands because tolerances are generous.
* d4 to d6: a rule across several regions (a ladder, a ruler, a mirror). p09 has 2 solutions; p13 has 2.
* d7 to d10: global reasoning. p15 and p16 have 2 solutions each and require lookahead; p17 has 1,296 solutions but needs a fourth paint; p18 has 19 solutions under a supply cap with 3 givens.

### 4.4 Stored solutions (tests and "show me")

`solution` in each line is one full solution that `evaluate()` accepts. It is used by tests, by hint level 3 when it is the first completion found, and by `plan()` in `window.__sparkleTest`. It is never shown as "the answer".

### 4.5 Try another way

Offered when `solutions >= 2`. Every puzzle here has at least 2; p09, p13, p15 and p16 are the tightest, with exactly 2. After settling, **Try another way** (a plaque next to **Next**) unpaints the regions she is allowed to change, so she can find a second answer. Her first answer stays as the page element until a new one settles.

### 4.6 Hint legality

All three levels use the single function `hint()`. The claims in section 4.9 are checked from the real data, not assumed.

### 4.7 Supplies and pins

Only p18 has a supply (`G` at most 3 regions). In the UI the gold pot is a small bowl drawn with N golden leaves; each gold region takes one visibly; lifting that paint puts the leaf back. All other puzzles have no supply.

### 4.8 The data

One puzzle per line. Do not edit by hand: run `node docs/tools/gen.mjs` then `node docs/tools/verify.mjs --write`.

<!-- puzzle-data:start -->
```json
{"id":"p01","ch":1,"d":1,"title":"Hugh's Banner","idea":"tap a pot, tap the shape","kind":"match","board":{"w":600,"h":450},"pots":["V","O","L"],"shells":0,"element":"banner","regions":[{"id":"red","label":"red band","target":[1,0,0,0,0],"shapes":[{"t":"rect","x":90,"y":70,"w":140,"h":310}]},{"id":"gold","label":"yellow band","target":[0,1,0,0,0],"shapes":[{"t":"rect","x":230,"y":70,"w":140,"h":310}]},{"id":"blue","label":"blue band","target":[0,0,1,0,0],"shapes":[{"t":"rect","x":370,"y":70,"w":140,"h":310}]}],"solution":{"red":[1,0,0,0,0],"gold":[0,1,0,0,0],"blue":[0,0,1,0,0]},"solutions":150}
{"id":"p02","ch":1,"d":2,"title":"Dawn Over the Hills","idea":"no green pot: blue and yellow make green; chalk makes a pale tint","kind":"match","board":{"w":600,"h":450},"pots":["V","O","L","C"],"shells":1,"element":"miniature","regions":[{"id":"sky","label":"pale blue sky","target":[0,0,1,2,0],"shapes":[{"t":"rect","x":0,"y":0,"w":600,"h":450}]},{"id":"sun","label":"orange sun","target":[1,1,0,0,0],"shapes":[{"t":"circle","cx":410,"cy":170,"r":50}]},{"id":"hill","label":"green hill","target":[0,1,1,0,0],"shapes":[{"t":"path","d":"M0 300 C120 240 260 330 420 280 C500 255 560 270 600 280 L600 450 L0 450 Z"}]}],"solution":{"sky":[0,0,1,2,0],"sun":[1,1,0,0,0],"hill":[0,1,1,0,0]},"solutions":30}
{"id":"p03","ch":1,"d":3,"title":"Hugh's Sheep","idea":"three pots together make brown; read a colour as a recipe","kind":"match","board":{"w":600,"h":450},"pots":["V","O","L","C"],"shells":1,"element":"miniature","regions":[{"id":"sky","label":"pink dawn sky","target":[1,0,0,3,0],"shapes":[{"t":"rect","x":0,"y":0,"w":600,"h":450}]},{"id":"far","label":"lilac far hills","target":[1,0,2,2,0],"shapes":[{"t":"path","d":"M0 250 C80 190 170 230 260 205 C360 175 450 235 600 200 L600 450 L0 450 Z"}]},{"id":"field","label":"olive field","target":[0,2,1,0,0],"shapes":[{"t":"path","d":"M0 320 C150 290 330 330 600 300 L600 450 L0 450 Z"}]},{"id":"wool","label":"cream wool","target":[0,1,0,4,0],"shapes":[{"t":"ellipse","cx":290,"cy":340,"rx":100,"ry":54},{"t":"circle","cx":235,"cy":305,"r":30},{"t":"circle","cx":295,"cy":290,"r":34},{"t":"circle","cx":355,"cy":305,"r":30}]},{"id":"face","label":"brown face","target":[1,1,1,0,0],"shapes":[{"t":"ellipse","cx":405,"cy":335,"rx":30,"ry":26}]}],"solution":{"sky":[1,0,0,2,0],"far":[1,0,2,2,0],"field":[0,2,1,0,0],"wool":[0,1,0,2,0],"face":[1,1,1,0,0]},"solutions":1960}
{"id":"p04","ch":2,"d":3,"title":"Rain on the Beds","idea":"far things look cooler and paler","kind":"recede","board":{"w":600,"h":450},"pots":["V","O","L","C","K"],"shells":3,"element":"miniature","layers":["bed","hedge","hills"],"pins":{"hills":{"cool":true}},"regions":[{"id":"bed","label":"bed","shapes":[{"t":"poly","pts":[[0,299],[50,292],[100,288],[150,288],[200,292],[250,299],[300,307],[350,315],[400,319],[450,319],[500,315],[550,308],[600,299],[600,450],[0,450]]}]},{"id":"hedge","label":"hedge","shapes":[{"t":"poly","pts":[[0,243],[50,236],[100,225],[150,214],[200,211],[250,217],[300,229],[350,239],[400,243],[450,236],[500,225],[550,214],[600,211],[600,450],[0,450]]}]},{"id":"hills","label":"hills","shapes":[{"t":"poly","pts":[[0,150],[50,158],[100,164],[150,166],[200,164],[250,158],[300,150],[350,142],[400,136],[450,134],[500,136],[550,142],[600,150],[600,450],[0,450]]}]}],"solution":{"hills":[0,1,1,0,6],"hedge":[0,1,0,0,7],"bed":[3,0,0,0,5]},"solutions":16140476}
{"id":"p05","ch":2,"d":4,"title":"The Long Garden","idea":"five steps of distance with the ochre pot spilled","kind":"recede","margin":0.15,"board":{"w":600,"h":450},"pots":["V","L","C","K"],"shells":3,"element":"miniature","layers":["roses","path","orchard","wall","hills"],"pins":{"roses":{"warm":true,"maxF":0.3},"hills":{"cool":true,"minF":0.62}},"regions":[{"id":"roses","label":"roses","shapes":[{"t":"poly","pts":[[0,342],[50,348],[100,350],[150,348],[200,342],[250,334],[300,326],[350,320],[400,318],[450,320],[500,326],[550,334],[600,342],[600,450],[0,450]]}]},{"id":"path","label":"path","shapes":[{"t":"poly","pts":[[0,273],[50,282],[100,294],[150,303],[200,303],[250,294],[300,282],[350,273],[400,273],[450,282],[500,294],[550,303],[600,303],[600,450],[0,450]]}]},{"id":"orchard","label":"orchard","shapes":[{"t":"poly","pts":[[0,238],[50,231],[100,227],[150,227],[200,231],[250,238],[300,246],[350,253],[400,257],[450,257],[500,253],[550,246],[600,238],[600,450],[0,450]]}]},{"id":"wall","label":"wall","shapes":[{"t":"poly","pts":[[0,212],[50,206],[100,194],[150,183],[200,180],[250,186],[300,198],[350,209],[400,212],[450,206],[500,194],[550,183],[600,180],[600,450],[0,450]]}]},{"id":"hills","label":"hills","shapes":[{"t":"poly","pts":[[0,150],[50,158],[100,164],[150,166],[200,164],[250,158],[300,150],[350,142],[400,136],[450,134],[500,136],[550,142],[600,150],[600,450],[0,450]]}]}],"solution":{"hills":[0,0,2,5,0],"wall":[0,0,2,1,1],"orchard":[0,0,1,0,3],"path":[3,0,2,0,3],"roses":[3,0,0,0,5]},"solutions":8164}
{"id":"p06","ch":2,"d":5,"title":"The Lantern in the Shed","idea":"light makes three tones; shadows lean cool and are never black","kind":"shade","board":{"w":600,"h":450},"pots":["V","O","L","C","K"],"shells":3,"element":"miniature","lantern":[40,40],"objects":[{"id":"clay","label":"clay crate","base":[3,1,0,1,0]},{"id":"moss","label":"green chest","base":[0,1,1,0,0]}],"regions":[{"id":"clay.top","label":"clay top","shapes":[{"t":"poly","pts":[[170,120],[270,178],[170,236],[70,178]]}]},{"id":"clay.left","label":"clay left","shapes":[{"t":"poly","pts":[[70,178],[170,236],[170,356],[70,298]]}]},{"id":"clay.right","label":"clay right","shapes":[{"t":"poly","pts":[[170,236],[270,178],[270,298],[170,356]]}]},{"id":"moss.top","label":"moss top","shapes":[{"t":"poly","pts":[[430,160],[520,212],[430,264],[340,212]]}]},{"id":"moss.left","label":"moss left","shapes":[{"t":"poly","pts":[[340,212],[430,264],[430,374],[340,322]]}]},{"id":"moss.right","label":"moss right","shapes":[{"t":"poly","pts":[[430,264],[520,212],[520,322],[430,374]]}]}],"solution":{"clay.top":[1,0,0,2,0],"clay.left":[2,0,0,1,0],"clay.right":[0,1,0,0,1],"moss.top":[0,1,1,1,0],"moss.left":[0,1,1,0,0],"moss.right":[0,2,3,0,1]},"solutions":203781688}
{"id":"p07","ch":3,"d":4,"title":"Quarters","idea":"a half is two quarters","kind":"fraction","board":{"w":600,"h":600},"palette":["G","L","V","M"],"unit":{"cols":2,"rows":2,"size":150,"x":150,"y":150},"element":"banner","demand":{"G":[1,2],"L":[1,4],"V":[1,4]},"regions":[{"id":"q0","area":1,"cells":[[0,0]]},{"id":"q1","area":1,"cells":[[1,0]]},{"id":"q2","area":1,"cells":[[0,1]]},{"id":"q3","area":1,"cells":[[1,1]]}],"solution":{"q0":"G","q1":"G","q2":"L","q3":"V"},"solutions":12}
{"id":"p08","ch":3,"d":5,"title":"Eighths of the Shield","idea":"a half is four eighths, a quarter is two","kind":"fraction","board":{"w":600,"h":600},"palette":["G","L","V","M"],"element":"shield","demand":{"G":[1,2],"L":[1,4],"M":[1,8],"V":[1,8]},"regions":[{"id":"w0","area":1,"shapes":[{"t":"path","d":"M300 300 L300 60 A240 240 0 0 1 469.7 130.3 Z"}]},{"id":"w1","area":1,"shapes":[{"t":"path","d":"M300 300 L469.7 130.3 A240 240 0 0 1 540 300 Z"}]},{"id":"w2","area":1,"shapes":[{"t":"path","d":"M300 300 L540 300 A240 240 0 0 1 469.7 469.7 Z"}]},{"id":"w3","area":1,"shapes":[{"t":"path","d":"M300 300 L469.7 469.7 A240 240 0 0 1 300 540 Z"}]},{"id":"w4","area":1,"shapes":[{"t":"path","d":"M300 300 L300 540 A240 240 0 0 1 130.3 469.7 Z"}]},{"id":"w5","area":1,"shapes":[{"t":"path","d":"M300 300 L130.3 469.7 A240 240 0 0 1 60 300 Z"}]},{"id":"w6","area":1,"shapes":[{"t":"path","d":"M300 300 L60 300 A240 240 0 0 1 130.3 130.3 Z"}]},{"id":"w7","area":1,"shapes":[{"t":"path","d":"M300 300 L130.3 130.3 A240 240 0 0 1 300 60 Z"}]}],"solution":{"w0":"G","w1":"G","w2":"G","w3":"G","w4":"L","w5":"L","w6":"V","w7":"M"},"solutions":840}
{"id":"p09","ch":3,"d":6,"title":"Pieces That Are Not Alike","idea":"a fraction is an amount of area; a half need not be one piece","kind":"fraction","board":{"w":600,"h":600},"palette":["G","L","V","M"],"unit":{"cols":6,"rows":4,"size":88,"x":36,"y":124},"element":"banner","demand":{"G":[3,8],"L":[1,3],"V":[1,4],"M":[1,24]},"regions":[{"id":"s0","area":8,"cells":[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[0,3]]},{"id":"s1","area":6,"cells":[[3,0],[4,0],[5,0],[3,1],[4,1],[5,1]]},{"id":"s2","area":4,"cells":[[2,3],[3,3],[4,3],[5,3]]},{"id":"s3","area":3,"cells":[[1,2],[2,2],[1,3]]},{"id":"s4","area":2,"cells":[[4,2],[5,2]]},{"id":"s5","area":1,"cells":[[3,2]]}],"solution":{"s0":"L","s1":"G","s2":"V","s3":"G","s4":"V","s5":"M"},"solutions":2}
{"id":"p10","ch":4,"d":5,"title":"Fold the Page","idea":"a mirror line; the fold shows what does not match","kind":"symmetry","board":{"w":600,"h":600},"palette":["G","L","V","M"],"minColours":4,"axis":"vertical","element":"border","regions":[{"id":"c0r0","shapes":[{"t":"rect","x":48,"y":48,"w":84,"h":84}]},{"id":"c1r0","shapes":[{"t":"rect","x":132,"y":48,"w":84,"h":84}]},{"id":"c2r0","shapes":[{"t":"rect","x":216,"y":48,"w":84,"h":84}]},{"id":"c3r0","shapes":[{"t":"rect","x":300,"y":48,"w":84,"h":84}]},{"id":"c4r0","shapes":[{"t":"rect","x":384,"y":48,"w":84,"h":84}]},{"id":"c5r0","shapes":[{"t":"rect","x":468,"y":48,"w":84,"h":84}]},{"id":"c0r1","shapes":[{"t":"rect","x":48,"y":132,"w":84,"h":84}]},{"id":"c1r1","shapes":[{"t":"rect","x":132,"y":132,"w":84,"h":84}]},{"id":"c2r1","shapes":[{"t":"rect","x":216,"y":132,"w":84,"h":84}]},{"id":"c3r1","shapes":[{"t":"rect","x":300,"y":132,"w":84,"h":84}]},{"id":"c4r1","shapes":[{"t":"rect","x":384,"y":132,"w":84,"h":84}]},{"id":"c5r1","shapes":[{"t":"rect","x":468,"y":132,"w":84,"h":84}]},{"id":"c0r2","shapes":[{"t":"rect","x":48,"y":216,"w":84,"h":84}]},{"id":"c1r2","shapes":[{"t":"rect","x":132,"y":216,"w":84,"h":84}]},{"id":"c2r2","shapes":[{"t":"rect","x":216,"y":216,"w":84,"h":84}]},{"id":"c3r2","shapes":[{"t":"rect","x":300,"y":216,"w":84,"h":84}]},{"id":"c4r2","shapes":[{"t":"rect","x":384,"y":216,"w":84,"h":84}]},{"id":"c5r2","shapes":[{"t":"rect","x":468,"y":216,"w":84,"h":84}]},{"id":"c0r3","shapes":[{"t":"rect","x":48,"y":300,"w":84,"h":84}]},{"id":"c1r3","shapes":[{"t":"rect","x":132,"y":300,"w":84,"h":84}]},{"id":"c2r3","shapes":[{"t":"rect","x":216,"y":300,"w":84,"h":84}]},{"id":"c3r3","shapes":[{"t":"rect","x":300,"y":300,"w":84,"h":84}]},{"id":"c4r3","shapes":[{"t":"rect","x":384,"y":300,"w":84,"h":84}]},{"id":"c5r3","shapes":[{"t":"rect","x":468,"y":300,"w":84,"h":84}]},{"id":"c0r4","shapes":[{"t":"rect","x":48,"y":384,"w":84,"h":84}]},{"id":"c1r4","shapes":[{"t":"rect","x":132,"y":384,"w":84,"h":84}]},{"id":"c2r4","shapes":[{"t":"rect","x":216,"y":384,"w":84,"h":84}]},{"id":"c3r4","shapes":[{"t":"rect","x":300,"y":384,"w":84,"h":84}]},{"id":"c4r4","shapes":[{"t":"rect","x":384,"y":384,"w":84,"h":84}]},{"id":"c5r4","shapes":[{"t":"rect","x":468,"y":384,"w":84,"h":84}]},{"id":"c0r5","shapes":[{"t":"rect","x":48,"y":468,"w":84,"h":84}]},{"id":"c1r5","shapes":[{"t":"rect","x":132,"y":468,"w":84,"h":84}]},{"id":"c2r5","shapes":[{"t":"rect","x":216,"y":468,"w":84,"h":84}]},{"id":"c3r5","shapes":[{"t":"rect","x":300,"y":468,"w":84,"h":84}]},{"id":"c4r5","shapes":[{"t":"rect","x":384,"y":468,"w":84,"h":84}]},{"id":"c5r5","shapes":[{"t":"rect","x":468,"y":468,"w":84,"h":84}]}],"orbits":[["c0r0","c5r0"],["c1r0","c4r0"],["c2r0","c3r0"],["c0r1","c5r1"],["c1r1","c4r1"],["c2r1","c3r1"],["c0r2","c5r2"],["c1r2","c4r2"],["c2r2","c3r2"],["c0r3","c5r3"],["c1r3","c4r3"],["c2r3","c3r3"],["c0r4","c5r4"],["c1r4","c4r4"],["c2r4","c3r4"],["c0r5","c5r5"],["c1r5","c4r5"],["c2r5","c3r5"]],"given":{"c5r0":"L","c4r0":"G","c2r0":"V","c5r1":"G","c2r1":"L","c5r2":"V","c4r2":"L","c2r2":"G","c4r3":"G","c2r3":"V","c5r4":"G","c4r4":"V","c5r5":"V","c1r5":"L","c2r5":"G"},"solution":{"c0r0":"L","c5r0":"L","c1r0":"G","c4r0":"G","c2r0":"V","c3r0":"V","c0r1":"G","c5r1":"G","c2r1":"L","c3r1":"L","c0r2":"V","c5r2":"V","c1r2":"L","c4r2":"L","c2r2":"G","c3r2":"G","c1r3":"G","c4r3":"G","c2r3":"V","c3r3":"V","c0r4":"G","c5r4":"G","c1r4":"V","c4r4":"V","c0r5":"V","c5r5":"V","c1r5":"L","c4r5":"L","c2r5":"G","c3r5":"G","c1r1":"M","c4r1":"M","c0r3":"L","c5r3":"L","c2r4":"V","c3r4":"V"},"solutions":37}
{"id":"p11","ch":4,"d":6,"title":"Four Folds","idea":"two mirror lines at once make four copies","kind":"symmetry","board":{"w":600,"h":600},"palette":["G","L","V","M"],"minColours":4,"axis":"both","element":"initial","regions":[{"id":"c0r0","shapes":[{"t":"rect","x":44,"y":44,"w":64,"h":64}]},{"id":"c1r0","shapes":[{"t":"rect","x":108,"y":44,"w":64,"h":64}]},{"id":"c2r0","shapes":[{"t":"rect","x":172,"y":44,"w":64,"h":64}]},{"id":"c3r0","shapes":[{"t":"rect","x":236,"y":44,"w":64,"h":64}]},{"id":"c4r0","shapes":[{"t":"rect","x":300,"y":44,"w":64,"h":64}]},{"id":"c5r0","shapes":[{"t":"rect","x":364,"y":44,"w":64,"h":64}]},{"id":"c6r0","shapes":[{"t":"rect","x":428,"y":44,"w":64,"h":64}]},{"id":"c7r0","shapes":[{"t":"rect","x":492,"y":44,"w":64,"h":64}]},{"id":"c0r1","shapes":[{"t":"rect","x":44,"y":108,"w":64,"h":64}]},{"id":"c1r1","shapes":[{"t":"rect","x":108,"y":108,"w":64,"h":64}]},{"id":"c2r1","shapes":[{"t":"rect","x":172,"y":108,"w":64,"h":64}]},{"id":"c3r1","shapes":[{"t":"rect","x":236,"y":108,"w":64,"h":64}]},{"id":"c4r1","shapes":[{"t":"rect","x":300,"y":108,"w":64,"h":64}]},{"id":"c5r1","shapes":[{"t":"rect","x":364,"y":108,"w":64,"h":64}]},{"id":"c6r1","shapes":[{"t":"rect","x":428,"y":108,"w":64,"h":64}]},{"id":"c7r1","shapes":[{"t":"rect","x":492,"y":108,"w":64,"h":64}]},{"id":"c0r2","shapes":[{"t":"rect","x":44,"y":172,"w":64,"h":64}]},{"id":"c1r2","shapes":[{"t":"rect","x":108,"y":172,"w":64,"h":64}]},{"id":"c2r2","shapes":[{"t":"rect","x":172,"y":172,"w":64,"h":64}]},{"id":"c3r2","shapes":[{"t":"rect","x":236,"y":172,"w":64,"h":64}]},{"id":"c4r2","shapes":[{"t":"rect","x":300,"y":172,"w":64,"h":64}]},{"id":"c5r2","shapes":[{"t":"rect","x":364,"y":172,"w":64,"h":64}]},{"id":"c6r2","shapes":[{"t":"rect","x":428,"y":172,"w":64,"h":64}]},{"id":"c7r2","shapes":[{"t":"rect","x":492,"y":172,"w":64,"h":64}]},{"id":"c0r3","shapes":[{"t":"rect","x":44,"y":236,"w":64,"h":64}]},{"id":"c1r3","shapes":[{"t":"rect","x":108,"y":236,"w":64,"h":64}]},{"id":"c2r3","shapes":[{"t":"rect","x":172,"y":236,"w":64,"h":64}]},{"id":"c3r3","shapes":[{"t":"rect","x":236,"y":236,"w":64,"h":64}]},{"id":"c4r3","shapes":[{"t":"rect","x":300,"y":236,"w":64,"h":64}]},{"id":"c5r3","shapes":[{"t":"rect","x":364,"y":236,"w":64,"h":64}]},{"id":"c6r3","shapes":[{"t":"rect","x":428,"y":236,"w":64,"h":64}]},{"id":"c7r3","shapes":[{"t":"rect","x":492,"y":236,"w":64,"h":64}]},{"id":"c0r4","shapes":[{"t":"rect","x":44,"y":300,"w":64,"h":64}]},{"id":"c1r4","shapes":[{"t":"rect","x":108,"y":300,"w":64,"h":64}]},{"id":"c2r4","shapes":[{"t":"rect","x":172,"y":300,"w":64,"h":64}]},{"id":"c3r4","shapes":[{"t":"rect","x":236,"y":300,"w":64,"h":64}]},{"id":"c4r4","shapes":[{"t":"rect","x":300,"y":300,"w":64,"h":64}]},{"id":"c5r4","shapes":[{"t":"rect","x":364,"y":300,"w":64,"h":64}]},{"id":"c6r4","shapes":[{"t":"rect","x":428,"y":300,"w":64,"h":64}]},{"id":"c7r4","shapes":[{"t":"rect","x":492,"y":300,"w":64,"h":64}]},{"id":"c0r5","shapes":[{"t":"rect","x":44,"y":364,"w":64,"h":64}]},{"id":"c1r5","shapes":[{"t":"rect","x":108,"y":364,"w":64,"h":64}]},{"id":"c2r5","shapes":[{"t":"rect","x":172,"y":364,"w":64,"h":64}]},{"id":"c3r5","shapes":[{"t":"rect","x":236,"y":364,"w":64,"h":64}]},{"id":"c4r5","shapes":[{"t":"rect","x":300,"y":364,"w":64,"h":64}]},{"id":"c5r5","shapes":[{"t":"rect","x":364,"y":364,"w":64,"h":64}]},{"id":"c6r5","shapes":[{"t":"rect","x":428,"y":364,"w":64,"h":64}]},{"id":"c7r5","shapes":[{"t":"rect","x":492,"y":364,"w":64,"h":64}]},{"id":"c0r6","shapes":[{"t":"rect","x":44,"y":428,"w":64,"h":64}]},{"id":"c1r6","shapes":[{"t":"rect","x":108,"y":428,"w":64,"h":64}]},{"id":"c2r6","shapes":[{"t":"rect","x":172,"y":428,"w":64,"h":64}]},{"id":"c3r6","shapes":[{"t":"rect","x":236,"y":428,"w":64,"h":64}]},{"id":"c4r6","shapes":[{"t":"rect","x":300,"y":428,"w":64,"h":64}]},{"id":"c5r6","shapes":[{"t":"rect","x":364,"y":428,"w":64,"h":64}]},{"id":"c6r6","shapes":[{"t":"rect","x":428,"y":428,"w":64,"h":64}]},{"id":"c7r6","shapes":[{"t":"rect","x":492,"y":428,"w":64,"h":64}]},{"id":"c0r7","shapes":[{"t":"rect","x":44,"y":492,"w":64,"h":64}]},{"id":"c1r7","shapes":[{"t":"rect","x":108,"y":492,"w":64,"h":64}]},{"id":"c2r7","shapes":[{"t":"rect","x":172,"y":492,"w":64,"h":64}]},{"id":"c3r7","shapes":[{"t":"rect","x":236,"y":492,"w":64,"h":64}]},{"id":"c4r7","shapes":[{"t":"rect","x":300,"y":492,"w":64,"h":64}]},{"id":"c5r7","shapes":[{"t":"rect","x":364,"y":492,"w":64,"h":64}]},{"id":"c6r7","shapes":[{"t":"rect","x":428,"y":492,"w":64,"h":64}]},{"id":"c7r7","shapes":[{"t":"rect","x":492,"y":492,"w":64,"h":64}]}],"orbits":[["c0r0","c0r7","c7r0","c7r7"],["c1r0","c1r7","c6r0","c6r7"],["c2r0","c2r7","c5r0","c5r7"],["c3r0","c3r7","c4r0","c4r7"],["c0r1","c0r6","c7r1","c7r6"],["c1r1","c1r6","c6r1","c6r6"],["c2r1","c2r6","c5r1","c5r6"],["c3r1","c3r6","c4r1","c4r6"],["c0r2","c0r5","c7r2","c7r5"],["c1r2","c1r5","c6r2","c6r5"],["c2r2","c2r5","c5r2","c5r5"],["c3r2","c3r5","c4r2","c4r5"],["c0r3","c0r4","c7r3","c7r4"],["c1r3","c1r4","c6r3","c6r4"],["c2r3","c2r4","c5r3","c5r4"],["c3r3","c3r4","c4r3","c4r4"]],"given":{"c7r0":"L","c1r0":"V","c2r7":"G","c3r0":"L","c7r6":"V","c2r6":"G","c3r6":"V","c0r2":"G","c1r5":"G","c4r2":"G","c0r3":"L","c1r3":"V","c5r3":"G","c3r4":"L"},"solution":{"c0r0":"L","c0r7":"L","c7r0":"L","c7r7":"L","c1r0":"V","c1r7":"V","c6r0":"V","c6r7":"V","c2r0":"G","c2r7":"G","c5r0":"G","c5r7":"G","c3r0":"L","c3r7":"L","c4r0":"L","c4r7":"L","c0r1":"V","c0r6":"V","c7r1":"V","c7r6":"V","c2r1":"G","c2r6":"G","c5r1":"G","c5r6":"G","c3r1":"V","c3r6":"V","c4r1":"V","c4r6":"V","c0r2":"G","c0r5":"G","c7r2":"G","c7r5":"G","c1r2":"G","c1r5":"G","c6r2":"G","c6r5":"G","c3r2":"G","c3r5":"G","c4r2":"G","c4r5":"G","c0r3":"L","c0r4":"L","c7r3":"L","c7r4":"L","c1r3":"V","c1r4":"V","c6r3":"V","c6r4":"V","c2r3":"G","c2r4":"G","c5r3":"G","c5r4":"G","c3r3":"L","c3r4":"L","c4r3":"L","c4r4":"L","c1r1":"M","c1r6":"M","c6r1":"M","c6r6":"M","c2r2":"L","c2r5":"L","c5r2":"L","c5r5":"L"},"solutions":7}
{"id":"p12","ch":4,"d":7,"title":"Mia's Rose Window","idea":"turning symmetry: it looks the same when turned a third of the way round, and when flipped","kind":"symmetry","board":{"w":600,"h":600},"palette":["G","L","V","M"],"minColours":4,"axis":"turn3","element":"window","regions":[{"id":"hub","shapes":[{"t":"circle","cx":300,"cy":300,"r":60}]},{"id":"k0s0","shapes":[{"t":"path","d":"M300 175 A125 125 0 0 1 362.5 191.7 L330 248 A60 60 0 0 0 300 240 Z"}]},{"id":"k0s1","shapes":[{"t":"path","d":"M362.5 191.7 A125 125 0 0 1 408.3 237.5 L352 270 A60 60 0 0 0 330 248 Z"}]},{"id":"k0s2","shapes":[{"t":"path","d":"M408.3 237.5 A125 125 0 0 1 425 300 L360 300 A60 60 0 0 0 352 270 Z"}]},{"id":"k0s3","shapes":[{"t":"path","d":"M425 300 A125 125 0 0 1 408.3 362.5 L352 330 A60 60 0 0 0 360 300 Z"}]},{"id":"k0s4","shapes":[{"t":"path","d":"M408.3 362.5 A125 125 0 0 1 362.5 408.3 L330 352 A60 60 0 0 0 352 330 Z"}]},{"id":"k0s5","shapes":[{"t":"path","d":"M362.5 408.3 A125 125 0 0 1 300 425 L300 360 A60 60 0 0 0 330 352 Z"}]},{"id":"k0s6","shapes":[{"t":"path","d":"M300 425 A125 125 0 0 1 237.5 408.3 L270 352 A60 60 0 0 0 300 360 Z"}]},{"id":"k0s7","shapes":[{"t":"path","d":"M237.5 408.3 A125 125 0 0 1 191.7 362.5 L248 330 A60 60 0 0 0 270 352 Z"}]},{"id":"k0s8","shapes":[{"t":"path","d":"M191.7 362.5 A125 125 0 0 1 175 300 L240 300 A60 60 0 0 0 248 330 Z"}]},{"id":"k0s9","shapes":[{"t":"path","d":"M175 300 A125 125 0 0 1 191.7 237.5 L248 270 A60 60 0 0 0 240 300 Z"}]},{"id":"k0s10","shapes":[{"t":"path","d":"M191.7 237.5 A125 125 0 0 1 237.5 191.7 L270 248 A60 60 0 0 0 248 270 Z"}]},{"id":"k0s11","shapes":[{"t":"path","d":"M237.5 191.7 A125 125 0 0 1 300 175 L300 240 A60 60 0 0 0 270 248 Z"}]},{"id":"k1s0","shapes":[{"t":"path","d":"M300 105 A195 195 0 0 1 397.5 131.1 L362.5 191.7 A125 125 0 0 0 300 175 Z"}]},{"id":"k1s1","shapes":[{"t":"path","d":"M397.5 131.1 A195 195 0 0 1 468.9 202.5 L408.3 237.5 A125 125 0 0 0 362.5 191.7 Z"}]},{"id":"k1s2","shapes":[{"t":"path","d":"M468.9 202.5 A195 195 0 0 1 495 300 L425 300 A125 125 0 0 0 408.3 237.5 Z"}]},{"id":"k1s3","shapes":[{"t":"path","d":"M495 300 A195 195 0 0 1 468.9 397.5 L408.3 362.5 A125 125 0 0 0 425 300 Z"}]},{"id":"k1s4","shapes":[{"t":"path","d":"M468.9 397.5 A195 195 0 0 1 397.5 468.9 L362.5 408.3 A125 125 0 0 0 408.3 362.5 Z"}]},{"id":"k1s5","shapes":[{"t":"path","d":"M397.5 468.9 A195 195 0 0 1 300 495 L300 425 A125 125 0 0 0 362.5 408.3 Z"}]},{"id":"k1s6","shapes":[{"t":"path","d":"M300 495 A195 195 0 0 1 202.5 468.9 L237.5 408.3 A125 125 0 0 0 300 425 Z"}]},{"id":"k1s7","shapes":[{"t":"path","d":"M202.5 468.9 A195 195 0 0 1 131.1 397.5 L191.7 362.5 A125 125 0 0 0 237.5 408.3 Z"}]},{"id":"k1s8","shapes":[{"t":"path","d":"M131.1 397.5 A195 195 0 0 1 105 300 L175 300 A125 125 0 0 0 191.7 362.5 Z"}]},{"id":"k1s9","shapes":[{"t":"path","d":"M105 300 A195 195 0 0 1 131.1 202.5 L191.7 237.5 A125 125 0 0 0 175 300 Z"}]},{"id":"k1s10","shapes":[{"t":"path","d":"M131.1 202.5 A195 195 0 0 1 202.5 131.1 L237.5 191.7 A125 125 0 0 0 191.7 237.5 Z"}]},{"id":"k1s11","shapes":[{"t":"path","d":"M202.5 131.1 A195 195 0 0 1 300 105 L300 175 A125 125 0 0 0 237.5 191.7 Z"}]},{"id":"k2s0","shapes":[{"t":"path","d":"M300 30 A270 270 0 0 1 435 66.2 L397.5 131.1 A195 195 0 0 0 300 105 Z"}]},{"id":"k2s1","shapes":[{"t":"path","d":"M435 66.2 A270 270 0 0 1 533.8 165 L468.9 202.5 A195 195 0 0 0 397.5 131.1 Z"}]},{"id":"k2s2","shapes":[{"t":"path","d":"M533.8 165 A270 270 0 0 1 570 300 L495 300 A195 195 0 0 0 468.9 202.5 Z"}]},{"id":"k2s3","shapes":[{"t":"path","d":"M570 300 A270 270 0 0 1 533.8 435 L468.9 397.5 A195 195 0 0 0 495 300 Z"}]},{"id":"k2s4","shapes":[{"t":"path","d":"M533.8 435 A270 270 0 0 1 435 533.8 L397.5 468.9 A195 195 0 0 0 468.9 397.5 Z"}]},{"id":"k2s5","shapes":[{"t":"path","d":"M435 533.8 A270 270 0 0 1 300 570 L300 495 A195 195 0 0 0 397.5 468.9 Z"}]},{"id":"k2s6","shapes":[{"t":"path","d":"M300 570 A270 270 0 0 1 165 533.8 L202.5 468.9 A195 195 0 0 0 300 495 Z"}]},{"id":"k2s7","shapes":[{"t":"path","d":"M165 533.8 A270 270 0 0 1 66.2 435 L131.1 397.5 A195 195 0 0 0 202.5 468.9 Z"}]},{"id":"k2s8","shapes":[{"t":"path","d":"M66.2 435 A270 270 0 0 1 30 300 L105 300 A195 195 0 0 0 131.1 397.5 Z"}]},{"id":"k2s9","shapes":[{"t":"path","d":"M30 300 A270 270 0 0 1 66.2 165 L131.1 202.5 A195 195 0 0 0 105 300 Z"}]},{"id":"k2s10","shapes":[{"t":"path","d":"M66.2 165 A270 270 0 0 1 165 66.2 L202.5 131.1 A195 195 0 0 0 131.1 202.5 Z"}]},{"id":"k2s11","shapes":[{"t":"path","d":"M165 66.2 A270 270 0 0 1 300 30 L300 105 A195 195 0 0 0 202.5 131.1 Z"}]}],"orbits":[["hub"],["k0s0","k0s3","k0s4","k0s7","k0s8","k0s11"],["k0s1","k0s2","k0s5","k0s6","k0s9","k0s10"],["k1s0","k1s3","k1s4","k1s7","k1s8","k1s11"],["k1s1","k1s2","k1s5","k1s6","k1s9","k1s10"],["k2s0","k2s3","k2s4","k2s7","k2s8","k2s11"],["k2s1","k2s2","k2s5","k2s6","k2s9","k2s10"]],"given":{"hub":"L","k0s7":"G","k0s2":"V","k1s9":"M","k2s7":"G"},"solution":{"hub":"L","k0s0":"G","k0s3":"G","k0s4":"G","k0s7":"G","k0s8":"G","k0s11":"G","k0s1":"V","k0s2":"V","k0s5":"V","k0s6":"V","k0s9":"V","k0s10":"V","k1s1":"M","k1s2":"M","k1s5":"M","k1s6":"M","k1s9":"M","k1s10":"M","k2s0":"G","k2s3":"G","k2s4":"G","k2s7":"G","k2s8":"G","k2s11":"G","k1s0":"G","k1s3":"G","k1s4":"G","k1s7":"G","k1s8":"G","k1s11":"G","k2s1":"L","k2s2":"L","k2s5":"L","k2s6":"L","k2s9":"L","k2s10":"L"},"solutions":16}
{"id":"p13","ch":5,"d":6,"title":"Olivia's Border","idea":"a border repeats one unit; the unit may be found more than one way","kind":"period","board":{"w":600,"h":600},"palette":["G","L","V","M"],"maxUnit":4,"ring":false,"minColours":3,"element":"border","regions":[{"id":"b0","shapes":[{"t":"rect","x":10,"y":270,"w":58,"h":58}]},{"id":"b1","shapes":[{"t":"rect","x":68,"y":270,"w":58,"h":58}]},{"id":"b2","shapes":[{"t":"rect","x":126,"y":270,"w":58,"h":58}]},{"id":"b3","shapes":[{"t":"rect","x":184,"y":270,"w":58,"h":58}]},{"id":"b4","shapes":[{"t":"rect","x":242,"y":270,"w":58,"h":58}]},{"id":"b5","shapes":[{"t":"rect","x":300,"y":270,"w":58,"h":58}]},{"id":"b6","shapes":[{"t":"rect","x":358,"y":270,"w":58,"h":58}]},{"id":"b7","shapes":[{"t":"rect","x":416,"y":270,"w":58,"h":58}]},{"id":"b8","shapes":[{"t":"rect","x":474,"y":270,"w":58,"h":58}]},{"id":"b9","shapes":[{"t":"rect","x":532,"y":270,"w":58,"h":58}]}],"given":{"b0":"G","b1":"L","b2":"V","b3":"G"},"solution":{"b0":"G","b1":"L","b2":"V","b3":"G","b4":"L","b5":"V","b6":"G","b7":"L","b8":"V","b9":"G"},"solutions":2}
{"id":"p14","ch":5,"d":7,"title":"Round the Corners","idea":"a border that closes on itself needs a unit that fits a whole number of times","kind":"period","board":{"w":600,"h":600},"palette":["G","L","V","M"],"maxUnit":6,"ring":true,"minColours":3,"element":"border","regions":[{"id":"b0","shapes":[{"t":"rect","x":26,"y":66,"w":92,"h":92}]},{"id":"b1","shapes":[{"t":"rect","x":118,"y":66,"w":92,"h":92}]},{"id":"b2","shapes":[{"t":"rect","x":210,"y":66,"w":92,"h":92}]},{"id":"b3","shapes":[{"t":"rect","x":302,"y":66,"w":92,"h":92}]},{"id":"b4","shapes":[{"t":"rect","x":394,"y":66,"w":92,"h":92}]},{"id":"b5","shapes":[{"t":"rect","x":486,"y":66,"w":92,"h":92}]},{"id":"b6","shapes":[{"t":"rect","x":486,"y":158,"w":92,"h":92}]},{"id":"b7","shapes":[{"t":"rect","x":486,"y":250,"w":92,"h":92}]},{"id":"b8","shapes":[{"t":"rect","x":486,"y":342,"w":92,"h":92}]},{"id":"b9","shapes":[{"t":"rect","x":486,"y":434,"w":92,"h":92}]},{"id":"b10","shapes":[{"t":"rect","x":394,"y":434,"w":92,"h":92}]},{"id":"b11","shapes":[{"t":"rect","x":302,"y":434,"w":92,"h":92}]},{"id":"b12","shapes":[{"t":"rect","x":210,"y":434,"w":92,"h":92}]},{"id":"b13","shapes":[{"t":"rect","x":118,"y":434,"w":92,"h":92}]},{"id":"b14","shapes":[{"t":"rect","x":26,"y":434,"w":92,"h":92}]},{"id":"b15","shapes":[{"t":"rect","x":26,"y":342,"w":92,"h":92}]},{"id":"b16","shapes":[{"t":"rect","x":26,"y":250,"w":92,"h":92}]},{"id":"b17","shapes":[{"t":"rect","x":26,"y":158,"w":92,"h":92}]}],"given":{"b0":"L","b1":"G","b2":"V","b3":"L","b6":"L","b17":"V"},"solution":{"b0":"L","b1":"G","b2":"V","b3":"L","b4":"G","b5":"V","b6":"L","b7":"G","b8":"V","b9":"L","b10":"G","b11":"V","b12":"L","b13":"G","b14":"V","b15":"L","b16":"G","b17":"V"},"solutions":4}
{"id":"p15","ch":5,"d":7,"title":"The Honeycomb Floor","idea":"a tessellation: shapes with no gaps; three paints and no two touching hexagons alike","kind":"proper","board":{"w":600,"h":600},"palette":["G","L","V"],"element":"floor","regions":[{"id":"h02","shapes":[{"t":"poly","pts":[[153.2,272.8],[153.2,327.3],[106,354.5],[58.8,327.3],[58.8,272.8],[106,245.5]]}]},{"id":"h03","shapes":[{"t":"poly","pts":[[201.7,356.8],[201.7,411.3],[154.5,438.5],[107.3,411.3],[107.3,356.8],[154.5,329.5]]}]},{"id":"h04","shapes":[{"t":"poly","pts":[[250.2,440.8],[250.2,495.3],[203,522.5],[155.8,495.3],[155.8,440.8],[203,413.5]]}]},{"id":"h11","shapes":[{"t":"poly","pts":[[201.7,188.8],[201.7,243.3],[154.5,270.5],[107.3,243.3],[107.3,188.8],[154.5,161.5]]}]},{"id":"h12","shapes":[{"t":"poly","pts":[[250.2,272.8],[250.2,327.3],[203,354.5],[155.8,327.3],[155.8,272.8],[203,245.5]]}]},{"id":"h13","shapes":[{"t":"poly","pts":[[298.7,356.8],[298.7,411.3],[251.5,438.5],[204.3,411.3],[204.3,356.8],[251.5,329.5]]}]},{"id":"h14","shapes":[{"t":"poly","pts":[[347.2,440.8],[347.2,495.3],[300,522.5],[252.8,495.3],[252.8,440.8],[300,413.5]]}]},{"id":"h20","shapes":[{"t":"poly","pts":[[250.2,104.8],[250.2,159.3],[203,186.5],[155.8,159.3],[155.8,104.8],[203,77.5]]}]},{"id":"h21","shapes":[{"t":"poly","pts":[[298.7,188.8],[298.7,243.3],[251.5,270.5],[204.3,243.3],[204.3,188.8],[251.5,161.5]]}]},{"id":"h22","shapes":[{"t":"poly","pts":[[347.2,272.8],[347.2,327.3],[300,354.5],[252.8,327.3],[252.8,272.8],[300,245.5]]}]},{"id":"h23","shapes":[{"t":"poly","pts":[[395.7,356.8],[395.7,411.3],[348.5,438.5],[301.3,411.3],[301.3,356.8],[348.5,329.5]]}]},{"id":"h24","shapes":[{"t":"poly","pts":[[444.2,440.8],[444.2,495.3],[397,522.5],[349.8,495.3],[349.8,440.8],[397,413.5]]}]},{"id":"h30","shapes":[{"t":"poly","pts":[[347.2,104.8],[347.2,159.3],[300,186.5],[252.8,159.3],[252.8,104.8],[300,77.5]]}]},{"id":"h31","shapes":[{"t":"poly","pts":[[395.7,188.8],[395.7,243.3],[348.5,270.5],[301.3,243.3],[301.3,188.8],[348.5,161.5]]}]},{"id":"h32","shapes":[{"t":"poly","pts":[[444.2,272.8],[444.2,327.3],[397,354.5],[349.8,327.3],[349.8,272.8],[397,245.5]]}]},{"id":"h33","shapes":[{"t":"poly","pts":[[492.7,356.8],[492.7,411.3],[445.5,438.5],[398.3,411.3],[398.3,356.8],[445.5,329.5]]}]},{"id":"h40","shapes":[{"t":"poly","pts":[[444.2,104.8],[444.2,159.3],[397,186.5],[349.8,159.3],[349.8,104.8],[397,77.5]]}]},{"id":"h41","shapes":[{"t":"poly","pts":[[492.7,188.8],[492.7,243.3],[445.5,270.5],[398.3,243.3],[398.3,188.8],[445.5,161.5]]}]},{"id":"h42","shapes":[{"t":"poly","pts":[[541.2,272.8],[541.2,327.3],[494,354.5],[446.8,327.3],[446.8,272.8],[494,245.5]]}]}],"edges":[["h02","h12"],["h02","h11"],["h02","h03"],["h03","h13"],["h03","h12"],["h03","h04"],["h04","h14"],["h04","h13"],["h11","h21"],["h11","h20"],["h11","h12"],["h12","h22"],["h12","h21"],["h12","h13"],["h13","h23"],["h13","h22"],["h13","h14"],["h14","h24"],["h14","h23"],["h20","h30"],["h20","h21"],["h21","h31"],["h21","h30"],["h21","h22"],["h22","h32"],["h22","h31"],["h22","h23"],["h23","h33"],["h23","h32"],["h23","h24"],["h24","h33"],["h30","h40"],["h30","h31"],["h31","h41"],["h31","h40"],["h31","h32"],["h32","h42"],["h32","h41"],["h32","h33"],["h33","h42"],["h40","h41"],["h41","h42"]],"given":{"h22":"G","h41":"G"},"solution":{"h22":"G","h41":"G","h12":"L","h13":"V","h03":"G","h02":"V","h04":"L","h11":"G","h14":"G","h21":"V","h20":"L","h23":"L","h24":"V","h30":"G","h31":"L","h32":"V","h33":"G","h40":"V","h42":"L"},"solutions":2}
{"id":"p16","ch":6,"d":8,"title":"Nine Fields, Three Paints","idea":"no two neighbouring lands alike; look ahead","kind":"proper","board":{"w":1000,"h":750},"palette":["G","L","V"],"element":"map","regions":[{"id":"m0","seed":[167,219],"shapes":[{"t":"poly","pts":[[0,0],[348.3,0],[366.8,278.6],[216.3,387],[0,72.9]]}]},{"id":"m1","seed":[557,193],"shapes":[{"t":"poly","pts":[[348.3,0],[642.6,0],[739.5,319.7],[714.4,422],[632.8,456.8],[366.8,278.6]]}]},{"id":"m2","seed":[821,113],"shapes":[{"t":"poly","pts":[[642.6,0],[1000,0],[1000,117.5],[739.5,319.7]]}]},{"id":"m3","seed":[77,281],"shapes":[{"t":"poly","pts":[[0,459.4],[0,72.9],[216.3,387],[188.1,425.7]]}]},{"id":"m4","seed":[360,487],"shapes":[{"t":"poly","pts":[[307.3,664],[188.1,425.7],[216.3,387],[366.8,278.6],[632.8,456.8],[608.1,505.9]]}]},{"id":"m5","seed":[960,292],"shapes":[{"t":"poly","pts":[[1000,117.5],[1000,556.2],[714.4,422],[739.5,319.7]]}]},{"id":"m6","seed":[134,600],"shapes":[{"t":"poly","pts":[[277.5,750],[0,750],[0,459.4],[188.1,425.7],[307.3,664]]}]},{"id":"m7","seed":[483,721],"shapes":[{"t":"poly","pts":[[631,750],[277.5,750],[307.3,664],[608.1,505.9]]}]},{"id":"m8","seed":[771,694],"shapes":[{"t":"poly","pts":[[1000,556.2],[1000,750],[631,750],[608.1,505.9],[632.8,456.8],[714.4,422]]}]}],"edges":[["m0","m1"],["m0","m4"],["m0","m3"],["m1","m2"],["m1","m5"],["m1","m8"],["m1","m4"],["m2","m5"],["m3","m4"],["m3","m6"],["m4","m6"],["m4","m8"],["m4","m7"],["m5","m8"],["m6","m7"],["m7","m8"]],"given":{"m4":"G"},"solution":{"m4":"G","m0":"L","m1":"V","m3":"V","m6":"L","m7":"V","m8":"L","m5":"G","m2":"L"},"solutions":2}
{"id":"p17","ch":6,"d":9,"title":"The Priory Ring","idea":"some maps cannot be done with three paints","kind":"proper","board":{"w":1000,"h":750},"palette":["G","L","V","M"],"element":"map","regions":[{"id":"m0","seed":[154,13],"shapes":[{"t":"poly","pts":[[0,0],[386.7,0],[143.7,250.7],[0,236.8]]}]},{"id":"m1","seed":[381,233],"shapes":[{"t":"poly","pts":[[386.7,0],[486,0],[558.9,162.1],[449.1,311.3],[170,279.1],[143.7,250.7]]}]},{"id":"m2","seed":[730,76],"shapes":[{"t":"poly","pts":[[486,0],[888.1,0],[781.1,183.7],[661.8,231.2],[558.9,162.1]]}]},{"id":"m3","seed":[900,175],"shapes":[{"t":"poly","pts":[[888.1,0],[1000,0],[1000,330.8],[781.1,183.7]]}]},{"id":"m4","seed":[108,486],"shapes":[{"t":"poly","pts":[[0,548.3],[0,236.8],[143.7,250.7],[170,279.1],[249.8,459]]}]},{"id":"m5","seed":[365,372],"shapes":[{"t":"poly","pts":[[292.7,525.6],[249.8,459],[170,279.1],[449.1,311.3],[465.9,469.5],[412.8,531]]}]},{"id":"m6","seed":[544,353],"shapes":[{"t":"poly","pts":[[465.9,469.5],[449.1,311.3],[558.9,162.1],[661.8,231.2],[702.6,430.8]]}]},{"id":"m7","seed":[818,297],"shapes":[{"t":"poly","pts":[[1000,330.8],[1000,483.2],[713.5,441],[702.6,430.8],[661.8,231.2],[781.1,183.7]]}]},{"id":"m8","seed":[123,528],"shapes":[{"t":"poly","pts":[[138.2,750],[0,750],[0,548.3],[249.8,459],[292.7,525.6]]}]},{"id":"m9","seed":[351,685],"shapes":[{"t":"poly","pts":[[538.8,750],[138.2,750],[292.7,525.6],[412.8,531]]}]},{"id":"m10","seed":[577,555],"shapes":[{"t":"poly","pts":[[628,750],[538.8,750],[412.8,531],[465.9,469.5],[702.6,430.8],[713.5,441]]}]},{"id":"m11","seed":[772,609],"shapes":[{"t":"poly","pts":[[1000,483.2],[1000,750],[628,750],[713.5,441]]}]}],"edges":[["m0","m1"],["m0","m4"],["m1","m2"],["m1","m6"],["m1","m5"],["m1","m4"],["m2","m3"],["m2","m7"],["m2","m6"],["m3","m7"],["m4","m5"],["m4","m8"],["m5","m8"],["m5","m6"],["m5","m10"],["m5","m9"],["m6","m7"],["m6","m10"],["m7","m11"],["m7","m10"],["m8","m9"],["m9","m10"],["m10","m11"]],"given":{"m6":"G"},"note":"m6 is the Priory: five fields surround it in a ring. An odd ring plus its centre needs four paints.","solution":{"m6":"G","m1":"L","m2":"V","m5":"V","m4":"G","m0":"V","m7":"L","m10":"M","m3":"G","m8":"L","m9":"G","m11":"G"},"solutions":1296}
{"id":"p18","ch":6,"d":10,"title":"Luke's Night Map","idea":"four paints, a little gold, three lands already painted","kind":"proper","board":{"w":1000,"h":750},"palette":["G","L","V","M"],"element":"map","regions":[{"id":"m0","seed":[217,171],"shapes":[{"t":"poly","pts":[[70.8,0],[207.8,0],[314,240.5],[194.6,334.7]]}]},{"id":"m1","seed":[328,122],"shapes":[{"t":"poly","pts":[[207.8,0],[403.9,0],[475,218.7],[314,240.5]]}]},{"id":"m2","seed":[537,54],"shapes":[{"t":"poly","pts":[[403.9,0],[677,0],[660.2,108],[553.2,230.2],[508.5,238.7],[475,218.7]]}]},{"id":"m3","seed":[794,94],"shapes":[{"t":"poly","pts":[[677,0],[1000,0],[1000,13.2],[826.7,190.6],[660.2,108]]}]},{"id":"m4","seed":[71,225],"shapes":[{"t":"poly","pts":[[0,0],[70.8,0],[194.6,334.7],[181.1,365.5],[24.3,418.1],[0,417.6]]}]},{"id":"m5","seed":[359,351],"shapes":[{"t":"poly","pts":[[212.5,394.9],[181.1,365.5],[194.6,334.7],[314,240.5],[475,218.7],[508.5,238.7],[474.5,407.8]]}]},{"id":"m6","seed":[730,223],"shapes":[{"t":"poly","pts":[[553.2,230.2],[660.2,108],[826.7,190.6],[827.9,312.7],[765.5,382.5]]}]},{"id":"m7","seed":[924,221],"shapes":[{"t":"poly","pts":[[1000,13.2],[1000,308.8],[827.9,312.7],[826.7,190.6]]}]},{"id":"m8","seed":[178,544],"shapes":[{"t":"poly","pts":[[251,750],[223.4,750],[24.3,418.1],[181.1,365.5],[212.5,394.9],[293,550.8]]}]},{"id":"m9","seed":[354,453],"shapes":[{"t":"poly","pts":[[293,550.8],[212.5,394.9],[474.5,407.8],[490.6,483.5]]}]},{"id":"m10","seed":[603,400],"shapes":[{"t":"poly","pts":[[583.9,582.2],[490.6,483.5],[474.5,407.8],[508.5,238.7],[553.2,230.2],[765.5,382.5],[765.5,467.6],[723.6,522.3]]}]},{"id":"m11","seed":[928,400],"shapes":[{"t":"poly","pts":[[1000,308.8],[1000,529.9],[765.5,467.6],[765.5,382.5],[827.9,312.7]]}]},{"id":"m12","seed":[63,613],"shapes":[{"t":"poly","pts":[[223.4,750],[0,750],[0,417.6],[24.3,418.1]]}]},{"id":"m13","seed":[401,591],"shapes":[{"t":"poly","pts":[[531.2,750],[251,750],[293,550.8],[490.6,483.5],[583.9,582.2]]}]},{"id":"m14","seed":[729,694],"shapes":[{"t":"poly","pts":[[861.1,750],[531.2,750],[583.9,582.2],[723.6,522.3]]}]},{"id":"m15","seed":[873,607],"shapes":[{"t":"poly","pts":[[1000,529.9],[1000,750],[861.1,750],[723.6,522.3],[765.5,467.6]]}]}],"edges":[["m0","m1"],["m0","m5"],["m0","m4"],["m1","m2"],["m1","m5"],["m2","m3"],["m2","m6"],["m2","m10"],["m2","m5"],["m3","m7"],["m3","m6"],["m4","m5"],["m4","m8"],["m4","m12"],["m5","m8"],["m5","m10"],["m5","m9"],["m6","m7"],["m6","m11"],["m6","m10"],["m7","m11"],["m8","m12"],["m8","m9"],["m8","m13"],["m9","m10"],["m9","m13"],["m10","m13"],["m10","m11"],["m10","m15"],["m10","m14"],["m11","m15"],["m13","m14"],["m14","m15"]],"given":{"m1":"G","m8":"L","m0":"V"},"supply":{"G":3,"L":5,"V":5,"M":5},"solution":{"m1":"G","m8":"L","m0":"V","m5":"M","m4":"G","m2":"L","m9":"V","m10":"G","m13":"M","m3":"V","m6":"M","m7":"L","m11":"V","m12":"V","m14":"L","m15":"M"},"solutions":19}
```
<!-- puzzle-data:end -->

### 4.9 Verification report (generated)

Produced by `node docs/tools/verify.mjs --write`, which reads the block above. "solutions" is the exact count of distinct complete answers. "fewest paints" is the chromatic number for maps and the number of paints the stored solution uses for the rest. "needs a guess" says whether naked-single propagation alone cannot finish the map. The hint column runs the ladder (level 3 repeatedly) from 40 random partial colourings per puzzle, many of them blocked by her own wrong paint, and reports the worst number of steps and the number of "lift" steps; every step is checked to be legal (assigns only a free, unpainted region, never a given; the colouring still has a solution afterwards; lifts only painted regions).

<!-- verify:start -->
| id | kind | d | solutions | fewest paints | needs a guess | stored solution valid | hint ladder from 40 random states | other facts |
|---|---|---|---|---|---|---|---|---|
| p01 | match | 1 | 150 | 3 pots | - | yes | ok, worst 4 steps, 26 lifts | one drop more or less is rejected 75% of the time; tolerance dE 9 |
| p02 | match | 2 | 30 | 4 pots | - | yes | ok, worst 4 steps, 29 lifts | one drop more or less is rejected 100% of the time; tolerance dE 9 |
| p03 | match | 3 | 1,960 | 4 pots | - | yes | ok, worst 6 steps, 37 lifts | one drop more or less is rejected 78% of the time; tolerance dE 9 |
| p04 | recede | 3 | 16,140,476 | - | - | yes | ok, worst 4 steps, 18 lifts |  |
| p05 | recede | 4 | 8,164 | - | - | yes | ok, worst 6 steps, 32 lifts |  |
| p06 | shade | 5 | 203,781,688 | - | - | yes | ok, worst 7 steps, 38 lifts |  |
| p07 | fraction | 4 | 12 | 3 | - | yes | ok, worst 5 steps, 18 lifts | areas 1, 1, 1, 1 (total 4) |
| p08 | fraction | 5 | 840 | 4 | - | yes | ok, worst 8 steps, 21 lifts | areas 1, 1, 1, 1, 1, 1, 1, 1 (total 8) |
| p09 | fraction | 6 | 2 | 4 | - | yes | ok, worst 7 steps, 30 lifts | areas 8, 6, 4, 3, 2, 1 (total 24) |
| p10 | symmetry | 5 | 37 | 4 | - | yes | ok, worst 21 steps, 40 lifts | 18 orbits, 3 free |
| p11 | symmetry | 6 | 7 | 4 | - | yes | ok, worst 48 steps, 40 lifts | 16 orbits, 2 free |
| p12 | symmetry | 7 | 16 | 4 | - | yes | ok, worst 31 steps, 40 lifts | 7 orbits, 2 free |
| p13 | period | 6 | 2 | 3 | - | yes | ok, worst 7 steps, 34 lifts | unit lengths that occur: 3, 4 |
| p14 | period | 7 | 4 | 3 | - | yes | ok, worst 13 steps, 39 lifts | unit lengths that occur: 3, 6 |
| p15 | proper | 7 | 2 | 3 | yes | yes | ok, worst 17 steps, 40 lifts | painting in reading order with the first free paint fails; 19 lands, 42 borders |
| p16 | proper | 8 | 2 | 3 | yes | yes | ok, worst 9 steps, 35 lifts | painting in reading order with the first free paint fails; 9 lands, 16 borders |
| p17 | proper | 9 | 1,296 | 4 | yes | yes | ok, worst 10 steps, 27 lifts | painting in reading order with the first free paint works; 12 lands, 23 borders |
| p18 | proper | 10 | 19 | 4 | yes | yes | ok, worst 13 steps, 38 lifts | painting in reading order with the first free paint fails; 16 lands, 33 borders; gold for 3 lands |

Lines: 174. Longest: pr.7 with 12 words ("I am Gilda. I live in the margin of the first page.").
Speakers: narrator, mommy, hugh, bella, daddy, mia, olivia, luke, tristan.
Result: all checks pass.
<!-- verify:end -->
