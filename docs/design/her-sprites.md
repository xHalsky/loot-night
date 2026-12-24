# Loot Night: her placeholder sprites (doorway, hallway, lean view, daydream, lap, her questions, evenings, caught, mirror, bath)

Design chat, 2026-12-09, updated 2026-12-10 (batches 2, 3 and 4, the lap screen light). AI placeholders for the playtests only;
Paweł redraws every one. `claude/loot-night-decisions.md` wins over this. The build chat adds the log entries in §6 at the log's
top when it files the Issues. (Copied from the project's `claude/loot-night-her-sprites.md`; §7 is the build's.)

## 1. Why

The code-drawn her (doorway and hallway figures in `ui/door.ts`, the lean view's rig in `render/page/lean.js`, the daydream's
frosted cabin, her questions' lean-in in `ui/deskFx.ts`, the lap sit in the webcam and `lapOver` over the battle) clashes with the
AI stills (opener, cuddle, mornings, polaroids, selfies, towel). The lean rig still draws her old look (straight hair, blunt
bangs, green eyes, pink clip). The existing AI pictures are all her new look already (checked 2026-12-10), except the towel still
(old long straight hair; not regenerated, see batch 4; its hair recoloured dark in 0.259.0).

## 2. Paweł decided

**2026-12-09:**
- Placeholder sprites of her, generated (Gemini) from one character sheet (`GF_Var_A_1.jpeg`: black wavy shag with bangs, brown
  eyes, a white oversized tee, grey shorts, barefoot), for the doorway and the lean view.
- One outfit for the alpha, with exceptions: yoga, the sheet mask and bedtime in a black tank top.
- **Her sprites break the 16-colour rule, as the polaroids do:** quantised to her 16 they lost too much detail.
- Approved (22:54), from my calls: **one shared set of 24 colours for all her sprites**, taken from the sprites themselves; kitchen
  and couch in the tee; the doorway set and the lean list; the couch cut at its top edge.

**2026-12-10 (batch 2):**
- The builder's pose calls (0.239.x) accepted; her brightness in the doorway kept for the playtest.
- **A tell picture per lean activity**, so the warning and the spot look different.
- **The hallway peek gets sprites:** far, near, caught.
- **The daydream is `daydream_shower_2`, the whole picture.**
- **The fogged mirror:** the real reflection under steam with her cut out in it, not a flat picture.
- **The sheet mask stays in the tank top; `come_to_bed` is the tank-top version.** No hoodie in any sprite.

**2026-12-10 (batch 3):**
- **Her questions (the lean-in):** five pictures, each face with its own gesture.
- **The evening scene's six missing faces**, as edits of the opener's picture.
- **The lap sit:** Paweł composed it himself (her beside him, her arm round his neck), four faces. The back of her head over the
  battle is `lap_back_proper` (her back, arms down), replacing the first `lap_back` (arm raised), which was made for another
  purpose.
- **Caught gets a second and a third picture** (glaring; pointing mid-shout).
- **`leaving`** (her back to the viewer, a wave).
- **The mirror becomes a second bedtime routine** (Paweł approved my call, 15:42): on her bedtime bathroom slot, each night picks
  on its own dice between the sheet mask and the routine. The routine's stages run in order: brushing her hair (just started),
  face cream (about halfway), tying her hair up (almost done). Same slot, same length, same sounds as the mask: view only, no rule
  moves. Why ordered, not random per peek: random pictures lie
  about her timer, and two peeks a few seconds apart showing her switching back and forth read as a bug.

**2026-12-10 (the lap screen light, 16:24):**
- **The lap sit in the webcam is lit by the monitor only**, with a flicker that shows the battle is going on. Approved from the
  GIF mock (`lap_screenlight.gif`). Built after batch 3 (0.256.0).

**2026-12-10 (batch 4, 18:49):**
- **The bath comes back as pictures** (it had been skipped for its angle). Paweł, after several rounds that kept giving the wrong
  angle or crop: "as placeholders these will work." Shipped as they are, imperfect, no more re-rolls.
- **The mirror set, the bath, `still_wine` ship as placeholders.** `still_towel` is not regenerated (its hair recoloured to dark
  brown-black with the picture's own colours, a file swap, 2026-12-10 evening).

## 3. The sets and their status

**The doorway's backdrop (0.262.0, #370):** behind her in the open door is the hallway wall across from his door (the flat plan: the kitchen on the left, the open bedroom on the right, her flamingo poster), a painted placeholder (`corridor.png`, 184 x 336) drawn 1:1 into the door's canvas and dithered by her panel. Without it (a release), 0.260.0's code-drawn corridor: `drawHallway` across the whole opening under a warm hall light, with a flag that skips its own her (the leaving pose has stage idle). The crack keeps the code-drawn hallway, so the two differ (flagged). Rejected: a flat wall (Paweł: never), relighting the painting.

**Doorway (built 0.238 to 0.242):** stand_neutral, stand_smile, stand_pout, plate, tease_lean, tease_stretch, blown_kiss,
come_to_bed (tank top), towel, peek_around, ask, suspicious, tea, hurt, `leaving` (batch 3).

**Hallway (built 0.241, 0.244):** hallway_far, hallway_near, hallway_caught.

**Lean view (5 per activity: 3 stages, tell, spotted; the focus pictures went in 0.406.0):**
| Activity | Status |
|---|---|
| Yoga, couch, kitchen, sheet mask | built (0.239 to 0.246) |
| Bedtime routine (mirror) | built 0.259.0: `mirror_brush`, `mirror_creme`, `mirror_bun`, `mirror_tell`, `mirror_spotted`; the reflection `mirror_her` |
| Bath | `bath_1` (every stage), `bath_tell`, `bath_spotted`; Paweł's three for the flat bathroom since 0.408.0 (#580) |

**Batch 3 (built):** her questions (5), the evening faces (6), caught_2 and caught_3 (replaced in 0.417.0), the lap sit (4 faces + the back of her head),
`leaving`.

**The lap screen light (after batch 3):** `lap_<face>_L0` to `L3` for smile, blush, pout, wink (`GF_lap_screenlight.zip`).

**Batch 4 (built 0.259.0):** the mirror set (6, incl. `mirror_her`), the bath (2), `still_wine` (`scenes/wine.png`).

**Not done, on purpose:** `still_towel` as a new picture.

## 4. The pass (`gfpass.py`, `run3.py`, `run4.py`, `run5.py`, `head_swap.py`, `lap_relight.py`; in the batch zips)

Green key (#00FF00) with despill; the grey frame bar stripped; couch remnants removed; area downscale; sprites snapped to the
shared 24 (`her-sprites-palette.json`, the same for every batch) with `fit_polaroids.py`'s rule; 1-bit alpha. Full pictures keep
their picture's own colours: the daydream its own 24; the evening faces `intro_scene_default`'s 15; the caught pictures (0.417.0) 24 of
hers and 24 of the doorway's each; `still_wine` its own 32 with a 4 x 4 ordered dither. A source whose skin came out another tone is matched to batch 1's skin first.

- **Doorway:** 148 px tall (verified against the repo); one 106 x 159 canvas and one feet line for every pose.
- **Hallway (verified against `drawHallway`):** 79 and 141 px.
- **Her questions:** the whole picture, its right and bottom edges the frame's, anchored bottom right; 330 px tall.
- **Lap sit faces:** 148 x 266, the webcam view at grid size, her place baked in from Paweł's mockup; drawn over him.
- **Lap light levels:** the same 148 x 266 and placement as the lap faces. Each level: the face's pixels x 0.40 / 0.47 / 0.56 /
  0.70, a slight cool tint (0.92, 0.97, 1.08), her legs falling off to 0.68 of her head's light (the monitor is at head height),
  then a 4x4 ordered dither snapped to her 24 plus the webcam room's own 12 dark greys (colours already on screen; nothing new).
  The plain checker snap left blotchy grey skin and banded tee, so these use the dither the room's walls already use.
- **The back of her head:** a 640 x 360 frame layer from `lap_back_proper`, darkened (backlit by the screen), her crown where
  `lapOver`'s is (212, 94), her hair as wide as `lapOver`'s fall (112 px), hair and tee run on down to the frame's bottom, nothing
  left of x 148: the same left third of the battle the code's covers.
- **Evening faces:** only an ellipse round her head is new; the room is the opener's own pixels, so the dissolve changes only her
  face.
- **Mirror set (batch 4):** standing at the mirror, three-quarter, facing right; `mirror_tell` and `mirror_spotted` share one body
  (hair down, a brush in her lowered hand) so they work for every stage; they differ in the face only. `mirror_her` is a front view
  for a reflection. `lean_cut/` holds them at source size for `her_lean_pass.py`.
- **Bath (batch 4, replaced in 0.403.0, §0.403.0 below):** `bath_1` and `bath_tell` on one 123 x 139 canvas (0.092: the foam 128 px wide, the old rig's tub), the foam's
  flat bottom edge on the tub's rim. `bath_tell` is `bath_1`'s body with the face and hair of a second generation swapped on
  (`head_swap.py`); the seam is in her neck. Foam to just under her collarbones.
- **`still_wine`:** 492 x 360, her right-aligned crop of a 16:9 generation, the right screen as the towel still is.

## 5. Open

- **Build (assumptions, verify first):** every sprite drawn raw, never through her panel's 16-colour pass. Each new file in
  `PLACEHOLDER_ART` and `AI_PLACEHOLDERS` with the code-drawn art as its fallback.
- **Her eyes read grey-blue at game size** in every sprite: the shared 24 has no brown for irises. A brown iris colour needs
  Paweł's OK as a new colour. Not asked.
- **`still_wine` shows her cleavage line above the foam** (cartoon, covered, the most suggestive picture so far). Paweł kept it as is.
- **Lap light, to watch:** at L0 her skin reads closer to a darker skin tone than to shadow. If it bothers in play, lift L0
  (a smaller flicker). The same levels could later dim her in the doorway if her brightness there starts to bother.

## 6. Decisions log entries

In `claude/loot-night-decisions.md` (2026-12-09 and 2026-12-10, design chat; batch 3's added by the build chat on 2026-12-10).

## 7. As built (build chat)

**0.238.0, the doorway (#338).** 14 poses (not `leaving`, `leaving_2`) in `src/assets/her/placeholder/her_<pose>.png`, the batch's
files as they are; the pose table and the placement in `src/data/herSprites.ts`. Her panel (`render/page/her.js`) draws the webcam's
dither first, then her sprite's own pixels raw (clipped to the doorway), then its UI: no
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


**0.252.0, her questions (#356).** `her_leanin_<face>.png` (smile, blush, wink, pout, neutral; 220 or 248 x 330), the batch's files as
they are, in place of the code-drawn lean-in (`drawHerPeek`). Drawn on the grid (2 stage px a pixel) with their right and bottom edges
on the frame's; they slide along the code-drawn her's path (600, 360 stage px out, 300, 180 grid px) in whole grid px. The dim and the
pink glow stay as built. The face is `leaninFace` (`data/herSprites.ts`, view only): smile until a sweet answer, blush after one, wink
after two; pout after a meh or rude answer and leaving with "Fine."; neutral leaving with "Okay, nerd."; leaving after two sweet ("Love
you!") keeps the wink. The code-drawn her's 3 px breathing bob is dropped for the pictures (my call: a whole picture bobbing 1 grid px
lifts its cut edge off the frame's bottom). All five or none; a release shows the code-drawn lean-in. `test/herbatch3.py`.

**0.253.0, the lap sit (#357).** Paweł's composition: `her_lap_<face>.png` (smile, blush, pout, wink; 148 x 266, the webcam view at grid
size) through the doorway sprites' path (`doorSprite`, pose `'lap'`, at 0, 0, clipped to the view), drawn raw over him after the
webcam's dither; the code-drawn her on his lap is the fallback. The face is the code's own rule, now `lapFace` (`data/herSprites.ts`):
she has the mouse, wink; the last answer sweet, blush; rude, pout; else smile. Her ON YOUR LAP window covers the view's lower rows
(her arm round his neck is partly under it), as it covered the code's her. `her_lap_back.png` (640 x 360, her 24, darkened) replaces
`lapOver`'s figure: `lapOver` draws the picture 1:1, then her line by her head ("ooh, shiny") as before; nothing left of x 148. His
head bob (1 door px) moves only his silhouette's dither under her arm; her picture stays still (checked frame by frame,
`docs/review/b3/lap_bob_x4.gif`). The code's 1 px sway of her head is gone with the picture.

**0.254.0, the evening faces (#358).** `evening_neutral`, `_laugh`, `_sleepy`, `_teasing`, `_tired`, `_upset` in
`src/assets/scenes/placeholder/` (pictures, so with the scenes, not her sprites), the batch's files as they are, mapped to the slots in
`EVENING_ART` (`data/sceneArt.ts`; laughing's file is `evening_laugh`). Checked: each differs from `intro_scene_default` only inside
164..261 x 1..123, in its 15 colours. Fallback: the opener's two. On the way: the scene frame's cache keyed on whether a picture was
there, not which (#361, fixed here).

**0.417.0, the caught pictures (#592, `tools/art/caught_pass.py`).** Eight green cutouts of Paweł's on his one empty doorway (`caught_*`, `unplugged_cord`, 640 x 360): every
one sized by eyes to chin (58 px), her own 24 colours a picture, the doorway 24 with a light ordered dither; `caught_click` is close to the camera, the doorway far behind. They replace
`caught`, `caught_2` and `caught_3` below. Which shows when: [her.md](her.md), the caught screen. Missing: a doorway sprite in the tank top (#594).

**0.255.0, caught's rungs and leaving (#359; the rungs replaced in 0.417.0).** `caught_2` (glaring) for the second catch of a night, `caught_3` (pointing mid-shout) for
the third and later, framed as `caught.png` in its 14 colours (`CAUGHT_RUNGS`, `caughtArtFor` in `data/sceneArt.ts`); a rung without
its picture shows `caught`, else the baked faces (so an own/ `caught.png` alone still covers every rung). `her_leaving.png` (her back, a
wave; the doorway canvas and feet line): when a visit ends from the doorway, the doorway stays open with her in it for
`HER_LEAVE_POSE_SEC` (0.9 s, view only), then she is gone as before. Not when she sits on your lap or goes to a cuddle; the shower
daydream waits until she is gone. The door's shut sound plays when the rules end the visit, as before, so it sounds as she turns to go
(my call; moving the sound would touch the rules' file). A release (no sprite) shows no leaving pose.

**0.375.0, the leave beat (V2, #524; spec `claude/loot-night-visit-length.md` §3).** Paweł decided: the old `leaving` (her back, a hand on her
hip, a wave) read as angry, and the door sounded shut while she still stood in it. His two pictures replace it: `her_leaving` (walking
away, mid-step, a neutral look back over her shoulder) and `her_leaving_smile` (the same, smiling); baked by `tools/art/her_door_pass.py`
from the keyed JPEGs (`tools/art/key_green.py`): her 148 px from her hair to the sole of her planted foot, that sole on the feet line (row
154) and its centre on the feet column (53), so the shadow sits under it; the lifted rear foot's toes reach row 158. Smiling after a pass,
a sweet answer at the door (an aside or a chat), or a taken plate; neutral otherwise (`ui/door.ts`). **The door's shut** now plays when
the door visibly shuts, `HER_LEAVE_POSE_SEC` after the rules end the visit; with no beat (a release, the lap, a cuddle) at once, as
before. The rules' file is untouched: `sfx.doorClose()` (called by `endVisit`) only asks, and the doorway's view plays it. Her bubble
keeps its place above her while she walks away (it used to drop to the door's spot and cover her face). Still no new pose, slide or door
animation.

**0.256.0, the lap sit lit by the monitor (#362).** `her_lap_<face>_L0..L3` (the design chat's bake, `tools/art/lap_relight.py`, kept as
the record; its 10 colours outside her 24 are the webcam room's own greys and her 16's void, all already on screen), drawn in place of
`her_lap_<face>` at the same place (each level's mask is its face's, pixel for pixel). Which level: `render/lapLight.ts`, view only, on the
page's clock, its own dice (never `Math.random`). Idle L0 and L1, each held `LAP_LIGHT_HOLD_SEC` (0.15 to 0.4 s); a big battle moment L3
0.12 s then L2 0.15 s then idle (`LAP_LIGHT_FLASH`), a new one restarting it. The moments are the battle's existing render signals:
`n.juice` (cast, ult, crit, Backstab's stab, EXECUTE, a hit of power `LAP_LIGHT_BIG_HIT` 1.6 or more) and a new entry in `n.floorLoot`
(an item dropping); none was added. What was there when she sat down does not flash. The game has no reduced-motion setting; the light
follows the browser's `prefers-reduced-motion` (held at L1, my call). All 16 or none: without them the plain faces, then the code's.

**0.259.0, batch 4: the bedtime routine, the bath, the wine still (#366).** All view only.
- **The routine.** The rules keep one activity, `mask` (her bedtime bathroom slot: same slot, length, sounds and rules). What the lean
  shows of it each night is `bedRoutine` (`data/herSprites.ts`): a hash of the night and the save's evening dice, never the game's
  stream and written nowhere, so a reload shows the same pick and the seeded sims can't move; over 200 nights it comes up 100 to 100.
  On a routine night the lean shows `mirror_brush`, `mirror_creme`, `mirror_bun` by her timer's stage (`leanStage`, in order, never
  per peek), `mirror_tell`, `mirror_spotted`, and the focus. She stands in the sheet mask's slot (her feet on the bathroom floor at
  the mask's spot). Without the routine's files the sheet mask's pictures show, then the rig.
- **The sizes** (`tools/art/her_lean_pass.py --only mirror_,bath_focus`): standing head to sole 205 px (her full height at the
  bathroom spot from the second stop, the sheet mask's measure); the focus 2.4 x `mirror_creme`, its top 340 of 492 rows kept and
  anchored `'frame'` (the cut 9.3 u up her, on the view's bottom edge).
- **The hall mirror** (the $199 Shop item, past the lean's third stop). Found: the reflection is gated by `leanMirror()` (owns the
  mirror, the lean past 0.74; fogged while `leanFog` runs after the shower or the bath) and drawn only for the `mask` activity, at the
  rig's `mirrorMask` spot (15, 64.5), the bathroom's sink, reflected across the mirror (y 108). That figure is a standing side view,
  not seated (the brief assumed seated). On a routine night it is `mirror_her` instead, not flipped (a front view made for the
  reflection), 136 px tall (the rig's height there from the mirror stop; its focus picture 326 px), z-tested against the mirror's
  pixels; in the fog only her outline is marked, so the fog draws her shape as it does for the rig. The sheet mask keeps the rig's.
- **The bath.** `bath_1` for the three stages, `bath_tell` for the tell and spotted (the spotted fallback, Paweł's "as placeholders
  these will work"), `bath_focus` (2.4 x `bath_1`, the whole canvas, so the foam's edge stays its last row). Anchor `'rim'`: the
  foam's bottom row one pixel under the tub's near rim (its inner edge x 44.5, top z 10), drawn just behind the rim: the rim covers the
  foam's edge, she covers the tub's inside. With the picture, the code's foam stays under the rim and the rig's leg is not drawn (the
  picture has her leg); the candles and the wine glass are still the code's, in front of her. The close-up re-aims so the rim sits on
  the view's bottom edge and all of her picture shows. The rig is the fallback.
- **The wine still.** `scenes/placeholder/wine.png` (`WINE_ART`), on the right screen under the away card while you bring her wine,
  as the towel's; the fallback the dimmed screen and the empty chair.
- **The towel still** swapped for the batch's hair-recoloured file, byte for byte (only her hair's pixels differ, in the picture's
  own 14 colours).
- Checked: `test/leansprites.py` (both sets 1:1 at x2 and x3, the reflection clear and fogged, the sheet mask's still the rig's;
  `release` shows the rig), `test/photoart.py` (the wine 1:1; `release` the dimmed screen), `test/herpose.ts` (the frame map, the pick).

**0.402.0, her outfits at the door and leaving (#569; [leave-outfits.md](leave-outfits.md)).** Paweł's pictures, in her 24 plus the tube top's one
rose: `towel` (replaced: wet hair, annoyed), `towel_happy`, `leaving_towel`, `leaving_tank` (`tools/art/her_wear_pass.py`), `pink_door`
(`tools/art/pink_door_pass.py`), `fake_leaving` (`tools/art/fake_leave_pass.py`). All 106 x 159 on the doorway's feet line. Which walk-away goes with
which pose: `LEAVE_WEAR` and `FAKE_LEAVE` in `data/herSprites.ts`. A release has none of them.

**0.403.0, the bath with wet hair (#574).** Paweł's three pictures (2026-12-23) replace batch 4's, where her hair was up in a bun: `bath_1` for every
stage, `bath_tell`, and `bath_spotted`, which has its own picture now. `tools/art/bath_wet_pass.py`: batch 4's canvas and anchor (123 x 139, `'rim'`),
the foam the tub's 123 px wide; the tell and spotted come from a wider framing, so they are sized to put the top of her head on the same row, and she
doesn't jump when she looks up. `bath_focus` is cut from `bath_1` at 2.4. The script also makes all three at 2.4 for the closer view. The wine still
(`scenes/placeholder/wine.png`) still has her hair up.

**0.405.0, the kitchen (#576; the design chat's `claude/loot-night-lean-closer.md` §1 and §2).** Paweł's three pictures (batch 6): `kitchen_2` (reaching on
tiptoe, replaces batch 2's), `kitchen_tell_empty` and `kitchen_spotted_empty` (no mug), shown until the water is poured; then the pair with the mug.
She waits to the first boil, reaches at the second and third, holds the mug only after the click (`LEAN_PICTURE.tea`). Her pictures stand 25 px further
right, so her face is in the slit at the start. The webcam's crack shows the same three at 72 px (`her_hall_kitchen_1` to `_3`,
`tools/art/her_kitchen_far.py`), where the code-drawn her from behind stood; a release keeps her. No steam in either view.

**0.406.0, the closer view (#577; [lean-closer.md](lean-closer.md)).** The normal view of her is the old right button's, so every lean picture but the
kitchen's is made at 2.4 times the sizes above from Paweł's full-size cutouts and drawn 1:1 when the lens is closed in; while it is wide the same picture is
sampled down on the grid. The eight focus pictures are gone. By script: `her_lean_pass.py` (yoga, couch, sheet mask, the routine; `CLOSE`),
`couch_tell_pass.py` (the couch's outlines cut away by hand-set polygons; since 0.414.0 the bowl painted into it and her hand in it too), `bath_wet_pass.py` (its default scale), `fake_couch_pass.py` (the couch fakeout's three, `couch_1`, `couch_2`, `couch_spotted`, since 0.413.0 to 0.415.0). `mirror_her`, her reflection, keeps its size: the mirror keeps the wide view.
The anchors in `LEAN_ANCHOR` are the big pictures'.

**0.407.0, one size in the flat apartment (#579; [lean-rooms.md](lean-rooms.md)).** She stands 379 px in every room. The living room's pictures already did; the kitchen's (667 before)
and the bathroom's (492) are cut again from Paweł's full-size files with `her_lean_pass.py`. The anchors in `LEAN_ANCHOR` sit on her spots in `data/leanFlat.ts`. `mirror_her`, her reflection, is not
drawn any more (the hall mirror is parked). `test/scripts/leanflat_stills.py` checks every picture 1:1 and makes the sheet.

**0.408.0, the bath in the new bathroom (#580, #578).** Paweł's three pictures (2026-12-23, 14:47) are painted on the bathroom's own picture, so the room's scale puts her where he did:
`tools/art/bath_flat_pass.py`, one canvas of 202 x 125 for all three, `LEAN_SPOT.bath` her face. Relaxed (her feet up on the rim), her tell (a leg over the rim, drawn in front of the tub: anchor
`'floor'`, nothing cut), spotted (her knees drawn up; the foam at the rim from the relaxed picture, as in his guide). One relaxed picture for the three stages: how far along she is, the wine and the
candles tell. Those are his sheet's now (`lean_bath_props`, 58 x 144, a row a stage; `BATH_PROPS`): the glass on the rim's right, clear where it is empty, the candles on the left, their flames
flickering by a pixel. A release keeps the code-drawn ones. Replaces the wet-haired three of 0.403.0.

**0.409.0, the bedroom (#581; [lean-bedroom.md](lean-bedroom.md)).** Batch 7, `tools/art/bed_pass.py`: the call's four on one 111 x 311 canvas (seated 311 px), reading's three on one 227 x 214 canvas,
her 24; `lean_room_asleep`, a whole room in its own 48 colours; `lean_bed_shadow` under her when she reads.
