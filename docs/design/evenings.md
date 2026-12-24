# Time with Jessie (the evenings, her notes, her texts, her mornings)

Copied from the project doc `claude/loot-night-evenings.md` in 0.231.0. Status: **approved by Paweł 2026-12-09 14:49**
(sections 0 to 7). The lines are in `jessie-lines.md`. Guardrails: `jessie.md` §3 apply to every line. Built after her asides
(`her-asides.md`): the evening's trade copies their rule, and her memory reads their promises and rude answers.
`claude/loot-night-decisions.md` wins over this. What the build did differently is in **As built** at the end.

## 0. Paweł decided (2026-12-09)

- **14:38:** her name is **Jessie**.
- **14:49:**
  - **The evening is approved** as restructured: a short scene before each night from Tuesday, in the scene frame.
    It opens with her callback to last night, then her bit of life, one choice with a trade, then she sends you off.
    Tuesday, Thursday and Saturday carry her week's arc. Wednesday and Friday draw from a pool. Sunday is fixed.
    No repeats in a save.
  - **Her sticky note:** one a night on the monitor. **A click zooms it into a bigger, more detailed card to read;
    another click anywhere closes it and removes the note from the monitor.**
  - **Texts about her own life** are approved.
  - **She remembers** (running counts in her lines) is approved. **"Q4" changes globally** in everything the player
    sees: it doesn't explain itself to people who don't work with quarterly reports.
  - **One line of hers on the morning screen** is approved.
  - **The after-playtest and parked ideas are approved** as plans: they go on the parking list (§7).
- **14:55:** her asides (approved 2026-12-07, not yet built) are built first, refined for Jessie.

## 1. Why (the research, short)

Monster Prom: random for flavour, never for rewards. Dream Daddy: the everyday moments carry the relationship.
Hatoful Boyfriend: sincere, with seeds for a later reveal. Sucker for Love: one love interest lets us go deep.
Colonel Sanders: zany without sincerity fails. So the comedy is his; Jessie is played sincere.

## 2. The evening

### When it plays
- **After the morning's Continue (or the title's Continue into a night), before the night's launch.** Tuesday to
  Sunday. Monday has the opener instead; "Monday, again" has no evening.
- **Once per night played:** a reload before the launch shows the same scene again; after the launch it's done.
- The tester's Skip intro skips it. Bots and sims skip it (they take the quick answer's effect, which is none).

### Its shape
1. **The caption:** the day and the time ("Thursday, 19:55") in the When card.
2. **Her callback:** one line from her memory (`jessie-lines.md` §2).
3. **The scenario:** two or three lines (§3 to §5 of the lines doc).
4. **One choice:** three pink answers in the menu, each with its second line, as her asides: warm, quick, rude.
5. **Her reaction** to the answer, then **her send-off** line. Then the frame fades to void and the launch starts.

About 30 to 40 s at reading pace. Every line is hurried by a click, Space or Enter (the opener's rules). No skip
button. The typing blip as the opener.

### The trade (one table, like her asides)
| Answer | Pill's second line | Effect |
|---|---|---|
| Warm | "she's happier · starts 15 min late" | Goodwill `EVENING_WARM_GOODWILL` (*start*: half of `GOODWILL_CHAT`); the night's clock starts `EVENING_WARM_DELAY_MIN` (*start* 15) game minutes later |
| Quick | "on time" | nothing |
| Rude | "on time · she's hurt" | Mood as a rude aside (`ANSWER_RUDE_MOOD`); counts as a rude answer in her memory |

On the choice, her card's hearts or Goodwill bar tick to the new value (the effect is shown, not told).

### Slots and the deck
- **Tuesday, Thursday, Saturday:** her week's arc, the presentation (lines doc §3). The arc moves on whatever you answer;
  Saturday's version depends on Tuesday's and Thursday's answers.
- **Wednesday, Friday:** a scene from the pool (lines doc §4), drawn from a deck kept in the save, never repeated in it,
  on its own dice (never the game's stream).
- **Sunday:** fixed (lines doc §5).
- **A replayed night** ("Tuesday, again") gets a pool scene and the déjà-vu callback. An arc beat already shown never
  repeats; the arc carries on from where it is.
- If the pool runs out (a long replay streak), the evening is skipped.

### The frame
- The scene frame as built (0.200.0 to 0.203.0). Her card shows her real stats at the start of the night.
  Her card's Mood and Goodwill rows (B4, 0.251.0, #354): labels in `head` (the face of "her show"), five hand-pixelled 13 x 13 hearts on a 24 px pitch
  (rose with a plum outline and a pink shine; empty: purple, lilac outline), a 9 px Goodwill bar the hearts' width, the two rows centred between the
  card's rules. Her 16 colours only. Rejected: scaling the 7 x 6 heart (blurs the pixel grid), `tinyL` labels (heavier than the card's other text).
- Her name on the card and the dialogue tab is JESSIE / Jessie.
- **Pictures:** 8 expression slots (neutral, smile, smirk, tired, upset, laughing, teasing, sleepy) on one couch picture,
  swapped with the existing 0.3 s dissolve. Six have their own AI placeholder since batch 3 (0.254.0; Paweł decided, 2026-12-10): the
  opener's picture with only her head redrawn, so the dissolve changes only her face; smile and smirk are the opener's own two.
- The location plate stays LIVING ROOM. The week strip's stars stay as built (TBD, Paweł).

## 3. Her sticky note

- **One a night, Tuesday to Sunday,** stuck on the monitor's bezel at the night's start (lines doc §6 picks it).
- **On the monitor:** a 64 x 64 square in her colours at the monitor's top left (grid 158, 4: its top edge on the bezel's top rail,
  the rest over the screen; Paweł 2026-12-11: testers could not find a 14 x 14 one). Her palette's pink paper, a darker pink edge, a
  glue strip, four lines of handwriting, a small rose heart and a lifted corner (placeholder dressing; he redraws it). It covers the
  corner overlay and, in town, the Appraiser, until read. Hover: the pointer's "can click". While a scene owns the screen (the
  `tutorialBlocked()` list: a still, the launch, caught, the wipe, the turn's question, a microsleep, the town portal, the floor's
  doors and fades, the cards before the night) it is not drawn and takes no click; it comes back unread. An open card stays.
- **Click:** it zooms to a card over the middle of the screen, about 160 x 120 (a whole-number size; the builder picks
  the exact one), her pink paper, her line in the atlas's dialogue font, "J" in the corner, a slight tilt drawn in pixels
  (no rotation of a bitmap). It grows from the note's spot in about 0.2 s, stepped, no alpha.
- **Another click anywhere closes it and the note is gone from the monitor** for the night (it peels off). That click
  does nothing else. Esc closes it too (the layer stack).
- **Real life doesn't pause:** the night runs under the card. Unread, the note stays on the bezel all night.
- Logged: shown, read (and when).

## 4. Her life texts

- **1 or 2 a night, Tuesday to Sunday,** through her existing text system and its bubbles over the phone (so a face-up
  buzz is Noise, as for every text). Lines doc §7, tagged by her activity: sent only while she is doing that thing,
  never while asleep, never during a visit.
- **No answer needed and no cost for ignoring.** No timer chip. They stay in her chat's history.
- Spacing: never within 3 game minutes of another text of hers.
- **Her weekday selfies** (Paweł decided 2026-12-20, `claude/loot-night-weekday-selfies.md`): from Tuesday, the night's first
  life text that lands at a calm moment carries a photo of what she is doing, with its own line. At most one a night, each photo
  once a save. Opening it is a small optional trade (Goodwill the first time); ignoring it costs nothing. They never unsend (the
  60 s unsend stays the after-midnight selfies' rule). Rejected: a photo every night on its own timer (spam, and it would compete
  with the after-midnight selfies); an unsend for these (it turns a gift into a test).

## 5. She remembers

The save keeps a few counts this week: nights of "work" (each night past the Monday turn), catches, promises kept and
broken (the asides' `bed` promise), rude answers (asides, chat visits, the lap sit, the evening), nights to dawn,
unplugs. Her evening callbacks and sticky notes read them (lines doc §2, §6). Numbers she says are true. The counts reset
when a new week starts.

## 6. Her morning line

- **One line of hers on the morning screen**, typed with the blip, in her dialogue style (her name tab, her paper). The
  builder fits it to the morning screen's layout and posts stills.
- **Picked by how the night ended** (lines doc §8): the plug, catches, her Mood, dawn, bed, the Sweet star. The evening's
  callback reads her memory instead, so the two never say the same thing.

## 7. After the playtest, and parked (approved as plans; on the parking list)

- **After the first playtest:** the evening sets the night's conditions from existing knobs (an early meeting, a bad day,
  her show's finale); a Saturday date-night minigame.
- **Parked behind the gate:** her contact card filling with facts learned in the evenings; zmora tells planted in the
  evenings ("Jessica"); arcs over several weeks.

## 8. The "Q4" rename (player-facing only)

- **The player never reads "Q4".** The thing you type into is **the report**; its file is **Sales Report.xls**; in her and
  the boys' mouths it's "the report" or "spreadsheets".
- **Code keeps `q4`** as a code name, like `cash` for dollars: renaming identifiers is churn with no player value.
- Lines doc §9 has the table of known strings; the full list is in the CHANGELOG (J2).

## 9. Bots, sims, checks

- Bots and sims skip the evening and take no effect: the seeded sims (good and idle, seeds 1 to 3, a 3-night run) are byte
  for byte the same. **A second run** with a bot that always answers warm reports the diffs (Mood, Goodwill, stars, depth)
  for Paweł.
- Notes, life texts and the morning line are non-gameplay: sims byte for byte the same.

## As built

Filled in as J1 to J6 land.

### The evening (J3, 0.233.0)
- **Where it plays.** The morning's button and the title's Continue (`main.ts` `beginNight`) play it before `startNight`, so the
  boys' 20:00 chat and the launch come after it. Under automation (the bots, the browser tests) it plays only with
  `window.__lnEvenings`. A new game goes straight in (it starts on Monday). Skip intro jumps to the night: no effect, nothing
  used up.
- **The runner.** The opener's (`systems/prologue.ts`), made to take a script: her lines before the choice, the menu, her lines
  after each answer. The opener's script is step for step what it was (`test/prologue.py` unchanged). The evening's script
  (`systems/evening.ts` `eveningScript`): her callback, the scene's two or three lines, the choice (the last line stays up,
  "What do you say?" under it), her reaction, her send-off, the fade.
- **The menu** takes three rows; a row can carry a second line (Tiny5, her purple): the trade. (Her asides lost theirs in 0.399.0; these stay: Paweł, 2026-12-22.) The two-row
  opener menu draws the same pixels as before. Keys 1 to 3, the arrows and Enter, a click.
- **Her card** shows the start of the night, not the night before: her show, her TV, Mood at `MOOD_START`, Goodwill as it carries
  (`GOODWILL_CARRY`). On the answer it moves to the night's value: warm's Goodwill shows on the bar. **Rude's Mood 4 does not
  show:** a heart is 20 Mood, and 15 to 19 stays five hearts and "happy" (flag for Paweł).
- **Picks** are a function of the save, on its own dice (`evening.seed`, from the browser's crypto, saved when the scene starts;
  never `Math.random`): the pool's order, the plain hello, the send-off deck. Nothing is used up until the launch, so a reload
  shows the same scene. After the launch, a reload before the night saves again shows it again (the night restarts at 20:00
  too); once the night saves (the city's autosave, its end) it is done.
- **Every scene plays once in a save**: the arc's three beats, Sunday's, the pool's eight. An arc or Sunday slot whose scene was
  shown (a replay, week two) takes the pool; out of scenes, no evening. Week two's evenings are pool scenes until the pool runs
  out, about a week and a half in (the gate: not designed further).
- **Saturday's beat** is "told first" when Tuesday's or Thursday's answer was warm, "told Mia first" otherwise (a beat never
  shown counts as not warm).
- **Her memory** (`herWeek`, saved; `promises.ts` `noteNightEnd`, at every night's end): nights of work (every night; the
  Monday turn always comes before a night can end), catches (what she saw, the forgiven one included), dawns and dawns in a
  row, unplugs, rude answers (asides, chats, the lap sit, the lean-in, the evening), bed promises kept and broken, and last
  night (its ending, its catches, its bed promise). A new week starts the counts again; the dawn streak and last night carry
  over (Sunday's dawn and Monday's make "two sunrises in a row" on Tuesday).
- **Callbacks** as the lines doc's table, first match wins. "Night {n} of spreadsheets" counts tonight: after three nights,
  "Night 4". **"Unplugged last night" never fires as the rows stand:** every unplugged night is replayed, and the replay row
  comes first (flag for Paweł).
- **The trade** lands at the launch: warm `startNight(EVENING_WARM_DELAY_MIN)` and Goodwill `EVENING_WARM_GOODWILL` ("Your
  evening with her"); rude `ANSWER_RUDE_MOOD` (cause "A rude answer") and a rude answer in her memory; quick nothing. The night's
  toast says the real start ("Tuesday, 20:15.").
- **What 20:15 does.** The game clock runs in the dungeon only, 128 s a game hour: the night loses 15 game minutes, about 32 s
  of dungeon time. Her routine keeps its own times (shower 21:30, blouse till 21:00, pajamas from 23:30, tiredness from 22:00,
  the phone's windows, Friday and the weekend's bedtimes, the mask, the Witching Hour, earliest sleep, dawn), so they come
  32 s sooner after Let's go; what runs on real seconds (her visits, the phone's first 45 s, the dog, the boys, her asides)
  does not move. The courier's earliest slot (20:30) waits for the phone's first 45 s, as every scripted event already does.
- **Pictures:** 8 face slots (`EVENING_ART`, `data/sceneArt.ts`): neutral `evening_neutral`, laughing `evening_laugh`, sleepy
  `evening_sleepy`, teasing `evening_teasing`, tired `evening_tired`, upset `evening_upset` (0.254.0, #358; 410 x 242, the opener's 15
  colours, only a box round her head, 164..261 x 1..123, differs from `intro_scene_default`); smile `intro_scene_default`, smirk
  `intro_scene_liar`. `src/assets/scenes/own/<id>.png` wins. Without a slot's picture (a release) teasing shows the smirk, the rest the
  default (`render/eveningView.ts` `faceStill`). Her card's portrait stays the default picture's face.
- **Dev panel**, Night tab, Evening (J3): Evening now (tonight's own), and every scene by name (tue, thu, sat first, sat Mia,
  the eight pool scenes, sunday); the night after it starts fresh.
- **Bots:** they skip it (the seeded sims byte for byte the same). `EVE=warm|quick|rude npx tsx test/sim.ts` plays it with that
  answer before each night.
- **Tests:** `test/evening.ts` (slots, the deck, the dice, the trade, the memory, the callbacks, the script, the widths),
  `test/evening.py` (the frame in Chrome: the morning's button, the title's Continue, a reload, keys and a click, warm, rude,
  Skip intro, Monday again, the picker). Stills: `test/shots/evening_*.png`.

### Her sticky note (J4, 0.234.0)
- **Where (0.267.0, #380):** her pink square, 64 x 64, at grid (158, 4), leaning right 0.04 rad (a rotated rectangle rasterised,
  `render/page/note.js`), a 2 px shadow, the click area its rectangle plus 2 px. Dressing painted in the note's own pixels
  (no gaps under the tilt): the glue strip (skin over a tan line), four seeded lines of plum handwriting, a rose heart 5 x 4, the
  lower right corner lifted (a cut, a beige flap, a tan fold). Her PC-98 16. (J4's first build: 14 x 14 at (200, 2), a few scribbles.)
  Hidden while `tutorialBlocked()` is set, which folds in #337.
- **Which** (`systems/note.ts` `pickNote`, at the night's start; lines in `data/jessie.ts` `EVE_NOTES`): week one's Saturday "Tomorrow is ours. ♥" (E6, #547), then caught last night,
  broke the ten minutes last night, Thursday, Saturday (told first or told Mia first, as the evening decides), else the day's.
  Monday none. No dice: sims byte for byte the same.
- **Click:** it grows to the card in `NOTE_ZOOM_SEC` (0.2 s) in four steps, no alpha: 160 x 120 in the middle of the frame (240,
  120), her pink paper turned about 4 px across, a strip of tape, her line in the dialogue face (Jersey 10, plum, up to 4 lines in
  128 px), "J" in the corner (Jersey 15, rose; the line's own " J" is dropped from the words). The pointer's can-click over it;
  the paper doesn't change on hover.
- **Another click anywhere** closes it and does nothing else (the click is taken); the note is gone from the bezel for the
  night. Esc closes it too (the layer stack's `note`, topmost, `close`). Before Let's go its click is refused like the rest.
- **The night runs on** under the card: no pause, nothing else changes. Hidden while paused.
- **Layer:** a full-frame canvas over the desk and the monitor (z 8), under the phone in your hand (z 9).
- **Logged:** `note` (shown, its text) and `note_read` (the minute).
- **Flag:** Tuesday's "Fed the dog." comes two nights before the dog does (Thursday).
- **Tests:** `test/note.ts` (which note, read once, gone, nothing else moves, every note fits), `test/note.py` (in Chrome at x2 and
  x3: a real click, the steps, the pointer, the closing click that does nothing else, Esc, Monday). Stills:
  `test/shots/note_bezel_x2.png`, `note_card_x2.png` (and x3).

### Her life texts (J5, 0.235.0)
- **How:** `systems/lifetexts.ts`, every step of the night with real life on. 1 or 2 a night (`LIFE_TEXT_TWO_CHANCE` 0.5), Tuesday
  to Sunday: the first not before `LIFE_TEXT_FIRST_SEC` (60 to 200 real seconds in), the second `LIFE_TEXT_NEXT_SEC` (120 to 260 s)
  after; each waits until she is free and a line fits. Their own dice in the night's state, seeded by the night (`lifeRng`).
- **Through her texts:** `herSay` (her chat's history) and `textIn` (the bubbles over the lying phone; face up, the first of a
  burst buzzes, `PHONE_BUZZ_NOISE`, as every text). No answer, no timer chip, no cost for ignoring.
- **Matched to her activity** (`data/jessie.ts` `LIFE_TEXTS`): her show is `tv`, the kitchen `tea` (her only kitchen activity),
  yoga, the bath, getting ready for bed (on her phone in the bedroom from `BED_CLOTHES_FROM` 23:30, or her sheet mask). The
  any-lines go with anything but the shower. The dog line waits for the dog (Thursday). A line goes once a night.
- **Never** while asleep, during a visit, her lean-in or a cuddle, or within `LIFE_TEXT_GAP_MIN` (3) game minutes of any text of
  hers (`n.herTextAt`, set by every text of hers in `textIn`). Her other texts are not held back for them.
- **Logged:** `life_text` (her activity, the line).
- **Sims:** the good bots byte for byte the same (good and idle seeds 1 to 3 on Monday, the 3-night run). Tuesday and Wednesday,
  12 runs: the good bots the same; 2 of 6 idle runs one floor apart (5 to 4, 3 to 4), the sums equal. Without the buzz's Noise
  both come back: the buzz is the only thing that moves.
- **Tests:** `test/lifetexts.ts`. Stills: `test/shots/lifetext_x2.png` and x3 (`test/scripts/lifetext_stills.py`).

### Her weekday selfies (0.368.0, #516)
- **Which:** `data/jessie.ts` `WEEKDAY_PHOTOS`: the key, her activity, the TV's stage for the couch set, her line, and `pic` (the
  picture is in the build). The couch set is `tv` by `herStage()` (intro 0, episode 1, climax 2, credits 3); the headstand is
  `yoga` (the photo is right after it since 0.427.0); the pasta is `tea` (the kitchen); bed reading and the mirror selfie are `phone` in the bedroom (getting ready for bed).
- **The pictures** (0.427.0, #609; `claude/loot-night-selfies-v2.md`): Paweł's new set. The TV photos are her own view down her legs to the TV, four poses, the wine going down through the show; the mirror is her in his blue shirt; reading is
  upside down on purpose; yoga is a selfie on the mat (the key is still `headstand`: it is in saved chats). Texts, moments and Goodwill as before. 24 colours lost the wine and her blush, so each has its own 48.
- **When:** `systems/lifetexts.ts`. A life text due (its timing and pool dice unchanged) checks first: no photo yet tonight, a calm
  moment (`photoCalm`: `realLifeFree()`, so no visit, lean-in, interrupt or the `REAL_LIFE_GAP_SEC` gap, no enemy wind-up; no
  boss fight; no rare hold), and an unseen photo that fits her activity and the TV's stage. Then her line goes with the photo
  (`sendSelfie(key, false, stay)`); otherwise the regular life text goes. A text that can't carry one leaves the night's next life
  text free to (build call).
- **Own dice:** `n.photoRng`, seeded by the day, picks among photos that fit; the game's seeded RNG and the life texts' dice are
  untouched. **Once a save:** `g.photosSent`.
- **The bubble and the window are the selfies' own** (crop per picture in `data/sceneArt.ts` `SELFIE_ART`); `stay` on the chat
  line: no 60 s countdown and no unsend at the night's end. Opened: `openPhoto`, Goodwill +`SELFIE_GOODWILL` the first time.
- **Art:** eight AI placeholders (`config/placeholders.ts`, fallback the code-drawn selfie). `couch_credits` in since 0.370.0 (Paweł:
  its credits as they are); `pasta_closeup` is the pasta photo (Paweł), so the spec's separate `pasta` row is gone and its line stays
  a plain life text.
- **Sims:** byte for byte the same as 0.367.0 (12 of 12): the bots never open texts and the photo uses its own dice.
- **Tests:** `test/weekdayselfies.ts` (two seeded weeks with visits, wind-ups, holds and boss fights thrown in), `test/photoart.py`
  (each picture 1:1 as the bubble and in the window; `release` the fallback). Stills: `test/scripts/weekday_stills.py` (x3).

### Monday's photo (0.374.0, #523)
- **Paweł decided** (2026-12-21): one photo on Monday before 21:00, during her show (reverses "from Tuesday" for this one). It shows her warm
  side before the lie and teaches the phone. Spec `claude/loot-night-weekday-selfies.md` §6.
- **When:** `systems/lifetexts.ts` `mondayPhoto`, in his promised hour (`turn.stage` 'allow'), once the route's `merchant` moment has passed
  (`n.monMerchant`, set by the step watch: the step done, or its moment met with the step banked or tutorials off), at the first calm moment
  (no demand, the real-life gap, no wind-up, no boss fight, no rare hold; her own first-stretch calm, held through the hour, doesn't count),
  before `MONDAY_PHOTO_BY` (20:50). Missed: none that night (`n.monPhoto` false).
- **Her TV:** the whole hour she is on the couch with her show, her routine held, the TV's timer at its start: the intro stage. Nothing had to
  be scripted (a guard sets it if that ever changes).
- **What:** `couch_intro` with "My show's on. Bye forever.", never unsent, spent for the save (`g.photosSent`; the weekday pool skips it; a
  "Monday, again" gets none). Opened: Goodwill as every selfie.
- **The phone step:** `phone` shows on it with his thought "(Jessie's on the couch with her show. She sent me a photo.)" (its `monPhoto`
  variant) over the same gold line; it ends when he picks the phone up, as built. Banked, so at bedtime her goodnight text just buzzes. Missed
  window: `phone` at bedtime as before. The `selfie` thought rings only on her goodnight photo (#522).
- **Sims:** the step watch runs in the browser only, so the bots never get a Monday photo: byte for byte the same.

### Her morning line (J6, 0.236.0)
- **Which** (`systems/morningline.ts`; lines `data/jessie.ts` `MORNING_LINES`): unplugged, caught 3 or more times, her Mood red
  (`MOOD_RED`), up to dawn, came to bed ("Coming, babe"), caught once or twice, the Sweet star, otherwise. The night's results now
  carry the catches' count (`results.catches`).
- **Where:** her beige paper window (the summary's), 192 x 36 at (8, 280), her name on the pink tab, over the caption's left end:
  free in every scene (the summary and the photos keep to the right or above; the red morning's first photo starts at x 205).
  Her words in the dialogue face (Jersey 10, plum), two lines at most in 172 px. No lined rules (at this pitch they cross the
  descenders).
- **Typed in** at `PROLOGUE_CPS` with her blip (`talkTick`) from the moment the morning shows; the button works at once.
- **Tests:** `test/morningline.ts`. Stills of all eight cases: `test/shots/morningline_<case>_x2.png`, the sheet
  `morningline_sheet.png`, the typing `morningline_typing.png`, x3 `morningline_unplugged_x3.png`
  (`test/scripts/morningline_stills.py`).

