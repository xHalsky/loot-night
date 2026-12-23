# Loot Night: watching her (the FNAF answer)

The design chat's spec of 2026-12-18 (`claude/loot-night-watch-her.md`), copied with the build's notes (As built, at the end).
`claude/loot-night-decisions.md` wins over this. Numbers live in `tuning.ts`.

## 0. Paweł decided (2026-12-18)

- **14:47:** answer "closer to FNAF" now, before the playtest (reopens his 2026-12-14 10:37 question).
- **15:03:** every activity must let the player tell how long is left. The audio ones by a clear sound for each step (his kettle:
  lift it, steps, fill at the sink, steps, set it on the base, flick the switch, three stages of boiling, the click, tea or cocoa in
  the mug, pour, stir). Yoga and the TV by sight: more yoga poses in order (new pictures needed), the TV animating per stage of the
  show and ending with credits. **The alt-tab lag is fixed**, not random. **The lean needs a cost.**
- **15:08:** **the TV gets audio too.** **The kettle keeps its length; steps can be skipped.** **Approved: near and far warnings
  (§2), and lean costs A (spotted, she comes to check) and B (the door creaks into the Noise bar) (§5).**
- **15:28, 15:33:** yoga's new poses (warrior, downward dog, bridge) and **a curious picture (her tell) for every pose**.

Everything else in the spec is the design chat's call, for Paweł's review.

## 1. Why

Before this, every walk gave her end sound and steps against a 1 to 2.5 s lag: listening for her steps and pressing Tab always won, so
the lean, her panel and the ear never changed a catch. Each activity had one loop and one end cue (the phone and the sheet mask none).
Spotted while leaning was a reward. The loop this makes: sound says where she is, and so how much warning you get; the lean (it costs)
says how long until she's free; the Noise bar and the ear say whether she'll come; Excel is the door.

## 2. Near and far

- **Near** (`ROOM_DISTANCE` next: the living room, the kitchen, the hallway): her walk to your door skips the far stage: her end sound,
  then the hallway and the handle. **Far** (the bedroom, the bathroom): the whole walk.
- Every visit kind that walks (peek, snack, chat, cuddle, a Noise visit, a wake-up, the spotted visit, §5). The tease keeps its own.
  A near fake-out walks past in the hall stage only.
- `NEAR_SKIPS_FAR` (true), and a dev-panel toggle (Real life tab). Her footwear and the easing apply on top.

## 3. The alt-tab lag is fixed

`ALT_TAB_LAG_SEC` is one number, 1.5 s, both directions.

## 4. Every activity in stages

Each activity is a fixed list of stages, always in the same order, each with its own cue. Lengths don't change: the activity's total is
drawn as before (`dur`), its last `END_CUE_SEC` (3.5 s) are the end cue, and the time before it is split by the shares below. No dice:
view and audio only. Past the Noise mark her timer runs x2, so do the stages. Through the shut door her sounds are low and dull; clear
on a lean. No timer, number or bar anywhere.

| Activity (room) | Stages before the end cue (share) | The end cue |
|---|---|---|
| **Kettle** (kitchen) | the tap fills it (25%) · set on the base, the switch (10%) · boil 1, a low hiss (20%) · boil 2, the rumble (20%) · boil 3, a rolling boil (25%) | the click, the pour, the spoon; cocoa after 23:00 (a longer stir, scraping) |
| **Toilet** (bathroom) | the lock (20%) · the flush (80%) | the tap |
| **Phone** (bedroom) | the ringtone (10%) · "hey!" (10%) · her murmur (50%) · a laugh (30%) | "okay... okay", then "bye, love you" |
| **Shower** (bathroom) | the pipes knock (10%) · steady water (40%) · her humming over the water (35%) · the water off, the curtain rings (15%) | the hair dryer |
| **Bath** (bathroom) | the tap filling, pitch rising (15%) · song 1 (28%) · song 2 (28%) · song 3 (29%) | the drain |
| **Sheet mask** (bathroom) | the packet tears (10%) · the tap (10%) · quiet, a scroll tick now and then (60%) · the peel (20%) | the tap |
| **Mirror routine** (bathroom) | brush strokes (40%) · a jar lid (35%) · the hair tie (25%) | the tap |
| **TV** (living room) | intro (20%): the show's theme, bright title colours flashing · episode (45%): dialogue, slow cuts · climax (35%): tense music, fast cuts, stronger light | credits: the theme again, the screen dark with rolling white lines |
| **Yoga** (living room) | six poses in order, equal shares: standing arms up · warrior · downward dog · seated reach · bridge · lying flat | the credits on the video |

The lean's pictures by stage: the kettle's three (the tap; boil 1 and 2 on tiptoe with the mug; boil 3 the steam), her pose on the
couch over the show, the sheet mask (packet and tap; quiet; the peel), the routine (brushing, cream, the bun), yoga's six. **Her tell shows the
curious picture of the pose she is in** (yoga); spotted stays one picture.

## 5. The lean's cost

**A. Spotted, she comes to check.** When the red bar fills, her line, then a peek visit walking from the room she's in (near or far),
never a fake-out; her doorway line names it. The spotted reward is gone. Never in Monday's scripted first lean.
**B. The door creaks into the Noise bar.** Each time the slit opens (the turn finished), `LEAN_OPEN_NOISE` 5 times her hearing, a chip at
your door; from Tuesday. The wheel and its creak are gone (#585). Kept: Eyes busy and the battle out of view.
Rejected: no autocasts while leaning (option C: too hard on the friend who barely plays). Cameras (2026-11-20, 2026-12-14).

## 6. Teaching

Monday's `listen` thought names the room's reach (near: "Right next door. From there she's here fast."; far: "Far away. I'd hear her
coming for a while."). Monday's `lean3` gains "(If she catches me peeking, she'll come right over.)". No new steps.

## 7. The sounds (placeholders, synthesised in `tools/sfx/her_stages.py` and `make.py`; none is AI; Paweł's sound pass)

| Sound (cue) | Where | Length | Placeholder |
|---|---|---|---|
| `kettle_fill` (loop) | kettle stage 1 | 3 s loop | synth: water, the kettle's note rising |
| `kettle_base` | kettle stage 2 | 0.9 s | synth: set down, the switch |
| `kettle_boil1`, `kettle_boil2` (loops) | kettle stages 3, 4 | 4 s loops | synth: hiss; rumble (make.py's kettle bed) |
| `kettle` (loop) | kettle stage 5 | 4 s loop | synth (as before) |
| `kettleoff`, `kettle_pour`, `stir_tea` / `stir_cocoa` | kettle end, at 0, 1.3, 2.4 s (cocoa at 2.0) | 2.7, 1.4, 1.2 / 2.1 s | synth |
| `lock` | toilet stage 1 | 0.4 s | synth clicks |
| `flush`, `tap` | toilet stage 2, end | 3.9, 2.7 s | synth (as before) |
| `ring` | phone stage 1 | 1.7 s | synth ringtone |
| `her_hey` | phone stage 2 | 0.4 s | synth voice |
| `her_murmur` (loop) | phone stages 3, 4 | 6 s loop | synth babble, one voice |
| `her_laugh` | phone stage 4 | 1.5 s | synth laugh |
| `her_okay`, `bye` | phone end, at 0 and 1.6 s | 1.4, 1.3 s | synth voice |
| `pipes` | shower stage 1 | 1.2 s | synth knocks |
| `shower` (loop) | shower stages 2, 3 | 4 s loop | synth (as before) |
| `hum` (every 2.4 s) | shower stage 3 | 1.0 s | synth (as before) |
| `curtain` | shower stage 4 | 1.5 s | synth: tap off, rings |
| `dryer` | shower end | 3.4 s | synth (as before) |
| `bath_fill` (loop) | bath stage 1 | 4 s loop | synth |
| `bath`, `bath_b`, `bath_c` (loops) | bath songs 1, 2, 3 | 8 s loops | synth lo-fi |
| `drain` | bath end | 2.9 s | synth (as before) |
| `packet`, `peel` | mask stages 1, 4 | 0.5, 1.0 s | synth tears |
| `scroll` (every 3.2 s) | mask stage 3 | 0.4 s | synth ticks |
| `brush` (loop), `jar`, `hairtie` | mirror stages 1, 2, 3 | 3 s loop, 0.6, 0.5 s | synth |
| `credits` | TV intro and end (the theme) | 4.2 s | synth (as before) |
| `tv` (loop), `laugh` | TV episode; yoga's video | 9 s loop | synth (as before) |
| `tv_tense` (loop) | TV climax | 6 s loop | synth |
| the door's open creak | the lean (H4) | | Kenney CC0 creak |

## As built (the build chat's notes)

- **H1 (0.340.0, #478):** `ALT_TAB_LAG_SEC` 1.5. The playtest log's `catch` and `visit` carry `why`, `room`, `near`, `feet`, `cause`.
- **H2 (0.341.0, #479):** the room is where she was when she decided to come (`apt.doorFrom`; walking between rooms is the hallway;
  woken, the bedroom). **The walk's real lengths:** `TELEGRAPH_SEC` counts the time left before she looks, so a far walk is 5 s
  (far 2, hallway 2.1, handle 0.9) and a near one 3 s, not the spec's 8.9 and 3.9: with the 1.5 s lag he has 1.5 s after her first
  hallway step (the spec said 2.4). Flagged for Paweł; built as the rule says.
- **H3 (0.342.0, #480):** `data/herStages.ts` holds the tables; her stage is read from her timer (`herStageAt`), so the sims are byte
  for byte the same. Each stage's loop replaces the activity's one loop (`aptAmbience`); its one-shot plays as the stage starts and its
  tick now and then (`herStageCues`, sound only; a stage he arrives in the middle of stays quiet); the end cue's sequences in
  `sfx.endCue`. Arriving makes no sound of its own now (the toilet's flush and the bath's tap were her arrival's; they are stages).
  The TV in the lean: intro bands flashing, the film's cuts every 2.6 s, the climax's every 0.8 s in warmer tones with its light
  stronger, the credits; the yoga video's instructor in her six poses. Yoga's six poses and six tells (batch 5) are keyed by
  `tools/art/key_green.py` (no green left in any kept pixel), sized by `her_lean_pass.py` by her leg length matched to the built
  sprites (yoga_tell 76 px, yoga_2 80, yoga_3 67), anchored at her hips on the mat; shown only when all eight files are there, else
  yoga's three stages and one tell. **Assumption, verify by ear:** the stage sounds' levels and how they overlap through the door (a
  review clip, clear and through a 550 Hz low-pass: `docs/review/watch-her/stages_*.mp3`).
- **H4 (0.343.0, #481):** spotted: her bubble "Enjoying the view?", the lean ends and the door shuts (its crack must not see her set
  out: `peek.ts` would rush her as a hallway sighting, Mood +73; found by the lean bot, fixed here), then `spottedVisit`: a peek from
  her room, cause `spotted`, never a fake-out or a look-only visit; her doorway line from `DOOR_FIRST.spotted`. The reward is gone
  (`LEAN_SPOT_*` retired). The creak: `noiseAdd(LEAN_OPEN_NOISE, 'creak')` as the lean starts (the turn finished), so Monday (no Noise)
  adds nothing and shows no chip; the slower Kenney creak plays from Tuesday. Monday's `lean3` thought: "(If she sees me, she'll come
  and check.)". The sims' bots never lean, so the default sims are byte for byte the same; `LEAN=careless|watch` measures it.
  **Flag:** a spotted visit he hides from is a plain peek pass (Mood -5), so being seen costs only if he's slow.
