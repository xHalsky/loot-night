# Loot Night: her placeholder sprites (doorway, hallway, lean view, daydream)

Design chat, 2026-12-09, updated 2026-12-10 (batch 2); copied from the project's `claude/loot-night-her-sprites.md`, §7 is the
build's. AI placeholders for the playtests only; Paweł redraws every one. `claude/loot-night-decisions.md` wins over this.

## 1. Why

The code-drawn her (doorway and hallway figures in `ui/door.ts`, the lean view's rig in `render/page/lean.js`, the daydream's
frosted cabin) clashes with the AI stills (opener, cuddle, mornings, polaroids, selfies, towel). The lean rig still draws her old
look (straight hair, blunt bangs, green eyes, pink clip).

## 2. Paweł decided

**2026-12-09:**
- Placeholder sprites of her, generated (Gemini) from one character sheet (`GF_Var_A_1.jpeg`: black wavy shag with bangs, brown
  eyes, a white oversized tee, grey shorts, barefoot), for the doorway and the lean view.
- One outfit for the alpha, with exceptions: yoga in a black tank top. (The hoodie for the sheet mask and `come_to_bed` was
  dropped on 2026-12-10, below.)
- **Her sprites break the 16-colour rule, as the polaroids do:** quantised to her 16 they lost too much detail.
- Approved (22:54), from the design chat's calls: **one shared set of 24 colours for all her sprites**, taken from the sprites
  themselves; kitchen and couch in the tee; the doorway set and the lean list; the couch cut at its top edge; the bath in the lean
  view stays code-drawn.

**2026-12-10:**
- The builder's pose calls (0.239.x) accepted: frame lean `tease_lean`, caught `suspicious`, out of the shower or bath `towel`,
  the bedtime walk-by `come_to_bed`, cuddle ask `ask` / refused or meh `stand_pout` / given `stand_smile`, plate taken
  `stand_smile`, the peek `peek_around` for its first second then `stand_neutral`. Her brightness in the doorway: kept for the
  playtest.
- **A tell picture per lean activity** (her head turning, eyes not yet on you, no blush), so the warning and the spot look
  different (the Tuesday `lean3` Lesson teaches that timing).
- **The hallway peek gets sprites:** `hallway_far`, `hallway_near`, and `hallway_caught` for "What are you doing?!".
- **The daydream is `daydream_shower_2`, the whole picture** (his pick, over a closer crop).
- **The fogged mirror moves to batch 3.** Its direction: not a flat picture on the wall (it reads as a skewed poster); the mirror
  shows the real reflection washed with steam, with her cut out standing at her place in it. Needs a clean `mirror_her` on green.
- **The sheet mask stays in the tank top, and `come_to_bed` is replaced by `come_to_bed_tank`** (one image instead of six; she'd
  sleep in a tank top anyway). Her bedtime look is the tank top. No hoodie in any sprite.

## 3. The sets and their status

**Doorway (16, batch 1, built in 0.238.0 to 0.239.1):** stand_neutral, stand_smile, stand_pout, plate, tease_lean, tease_stretch,
blown_kiss, come_to_bed (the tank-top version since batch 2), towel, peek_around, ask, suspicious, tea, hurt. `leaving` and
`leaving_2` FAILED (front views): batch 3, her back to the viewer.

**Hallway (3, batch 2):** hallway_far (79 px tall), hallway_near and hallway_caught (141 px, one canvas, one feet line).

**Lean view (6 per activity: 3 stages, tell, spotted, focus):**
| Activity | Status |
|---|---|
| Yoga | complete (batch 1 + `yoga_tell`) |
| Couch | complete (batch 1 + `couch_tell`; the generated bowl cut out of `couch_tell`, the code-drawn bowl at her hand, 0.246.0) |
| Kitchen | complete (batch 2) |
| Sheet mask | complete (batch 2), in the tank top |
| Bath | stays code-drawn |

**Pictures:** daydream (batch 2, 72 x 72, its own 24); still_wine (pending); the mirror (batch 3). `still_towel` is not needed
(`towel.png` since 0.221.0).

## 4. The pass (`gfpass.py`, `run3.py`, `run4.py`; in the batch zips; the lean sizes are the build's `tools/art/her_lean_pass.py`)

Green key (#00FF00) with despill; the grey frame bar stripped; the couch cut above its backrest and couch-coloured remnants
removed; area downscale; snapped to the shared 24 (`her-sprites-palette.json`, the same for every batch) with
`fit_polaroids.py`'s rule; 1-bit alpha. Pictures (the daydream) take their own 24, as the polaroids. A source whose skin came out
another tone is matched to batch 1's skin first (a per-channel gain; done for `come_to_bed_tank`).

- **Doorway:** 148 px tall; one 106 x 159 canvas and one feet line for every pose.
- **Hallway:** two fixed sizes, far 0.66 and near 1.18 of the doorway scale: 79 and 141 px.
- **Lean:** set by the build against the lean camera from the full-res cutouts (§7).
- **Daydream:** the bubble is a circle of r 32 grid px; the picture is 72 x 72, clipped by the code, the code's fog over it.

## 5. Open

- **Batch 3:** `mirror_her` on green, then the mirror redone; `leaving` again (her back to the viewer); `still_wine`.

## 6. Decisions log entries

In `claude/loot-night-decisions.md` (2026-12-09 and 2026-12-10, design chat).

## 7. As built (build chat)

**0.238.0, the doorway (#338).** 14 poses (not `leaving`, `leaving_2`) in `src/assets/her/placeholder/her_<pose>.png`, the batch's
files as they are; the pose table and the placement in `src/data/herSprites.ts`. Her panel (`render/page/her.js`) draws the webcam's
dither first, then her sprite's own pixels raw (clipped to the doorway, her emote's box left to the webcam), then its UI: no
structural change was needed (the panel already builds its picture in its own grid-sized buffer). The canvas's feet line (row 154,
column 53) sits where the code-drawn her's feet were (grid 76, 182). `peek_around` sits with its cut column 65 on grid x 120, the
doorway's right edge; `tease_lean` mirrored (0.239.1, #340: on the left she leaned on the open door; the code-drawn her leaned on the right-hand frame),
its cut column 76 on the right edge too. Each sprite is an AI placeholder with the code-drawn her as
its fallback; the set shows only when all 14 load. The palette: `docs/design/her-sprites-palette.json`.

**0.239.0, the lean view (#339).** Yoga and the couch, five frames each (`her_lean_<act>_<frame>.png`), made from the batch's full-res
cutouts by `tools/art/her_lean_pass.py` (run3.py's snap, ported; the shared 24 read from the palette file, not recomputed; at the
batch's own factors it reproduces the batch's `couch_1` and `yoga_2` byte for byte). The sizes were set against the lean camera at the
third stop (her full 30 u at the yoga mat and the couch is 158 to 160 px): the batch's estimates held for the camera, but not between
the cutouts (at one factor `yoga_spotted` stood 17% taller than `yoga_1`, and the couch heads ran 17 to 28 px), so each cutout is sized
by its own measure: standing head to sole 158 px; sitting and lying her full height 158 px from her leg length; the couch her hair mass
22 px wide; each focus picture 2.4 x its stage (the lens). Anchors in `data/herSprites.ts` (LEAN_ANCHOR): feet or seat on the floor
point, the couch's bottom row under the couch back's top edge (10 rows under it since 0.246.0), the yoga focus on the frame's bottom edge (0.245.0). The lean renderer draws them into a
raw layer, z-tested like the rig; a nearer prop clears it. In focus she shows the focus picture even while she looks at you (a spotted
picture at the focus size does not exist); the eye in the corner still says she sees you.

**0.240.0, the lean view's kitchen, sheet mask and tells (#341).** Each activity has six frames now: 3 stages, her tell (`*_tell`, for
the lean's `tell`, her head turning), spotted (for `sees`, "Enjoying the view?") and focus; until 0.240.0 the tell reused spotted. The
kitchen and the sheet mask are made by `tools/art/her_lean_pass.py` from batch 2's `lean_cut/`, each by its own measure against the
camera: in the kitchen (2 m from the door, the first stop) her full height is 646 to 675 px, so she is drawn that tall and the slit
shows her from the waist up (the spec estimated 550); the sheet mask's seated figure is 168 px head to sole (0.82 of her 205 px at the
bathroom from the second stop); each focus 2.4 x its stage (the kitchen's by her hair, 2.0 x larger in its source than `kitchen_2`; the
mask's by the white sheet mask, 2.75 x). `kitchen_focus` is placed with her hair's middle on the framing's aim (her head), the
mask's on the frame's bottom edge (0.245.0). `couch_tell` is the batch's own sprite as it is (its full-res cutout keeps the couch's outlines; its hair 24 px wide
against the set's 22). The bath keeps the rig.

**0.241.0, the hallway (#342).** `her_hallway_far`, `_near`, `_caught` as the batch made them (near and caught on one 54 x 141 canvas,
feet on row 140, column 27; far 26 x 79, feet column 14). They go through the doorway sprites' path (`doorSpriteNow`, drawn raw by her
panel), clipped to the peek's gap: the hallway is drawn into the same webcam canvas as the doorway, so no new layer was needed.
`hallway_caught` reads a view-only flag set by `spotted()` and cleared when she comes in.

**0.242.0, `come_to_bed` (#343).** Batch 2's tank-top version over batch 1's hoodie one, as it is (same canvas and feet line).

**0.243.0, the shower daydream (#344).** `her_daydream_shower.png`, the batch's 72 x 72 in its own 24 colours (the polaroid rule), drawn
raw by her panel inside the bubble's circle (r 32 grid px, centred on the bubble, its bob followed). The fog is the build's call: the
cabin's own fog and clear (it thickens over her shower, clears when the hair dryer starts) laid over the picture with the renderer's
8 x 8 Bayer, in the picture's own lightest colour (so nothing leaves its 24): `DAYDREAM_FOG` 0.12 of the pixels at the shower's start to
0.62 at its end, times what the water's stopping has cleared. A release shows the code-drawn cabin.

**0.244.0, the hallway far off the wall (#345).** Paweł: she walked against the right wall. Her feet stood at canvas x 210, where the
right wall's floor line is at x 215 at her depth, so half of her was in the wall. Her far feet stand at x 180 now (`HALL_X` in
`ui/door.ts`, the code-drawn fallback too): about 7 grid px of floor between her and the wall, and a mid crack still shows her whole.
Rejected: the hallway's middle (x 117), where only the widest crack would show her.

**0.245.0, the close-ups cut at the bottom (#346).** Paweł: the yoga and sheet-mask close-ups floated, their cut edges showing. Both
pictures are crops, so centred on the framing their bottom cut sat mid-frame with the wall under it. A new anchor, `'frame'`: the
picture's bottom row on the view's bottom edge, and the close-up's framing re-aimed (`C.hy`) so that row's height on her lands there
(the yoga: the floor she sits on, 1 u; the mask: her lap over the tub's edge, 14 u). The cuts never show and the room behind her
matches; her head sits lower in the frame, with the wall above. Rejected: scaling the pictures to fill the frame (mixed pixel sizes),
and a narrower slit in the close-up (the slit is a rule, not art). Kitchen and couch close-ups unchanged.

**0.246.0, the couch as Paweł's mockup (#347).** Paweł's Photoshop mockup of her watching TV and eating chips, built in the scene: the
couch and the chips bowl on its armrest moved 4 u along the room (`CDY` in `render/page/lean.js`; about 20 px right on screen); her
couch frames sit 10 px lower behind its back and 5 px right (stages 1 and 3, tell, spotted; stage 2 already sat low, so only right);
`couch_tell`'s generated bowl cut out and her fingers moved 2 px right and 5 px down into the code-drawn bowl (a pixel edit of the
placeholder). The couch moved in 3D, not as a flat picture, so its armrest's front face shows a little more than in the mockup. The
wall plan (blueprint) keeps the couch where it was: 4 u is under its scale. Matching all her couch frames is my call (the mockup
showed the tell): the tell and spotted follow a stage frame at once, so a 10 px jump between them would show.

