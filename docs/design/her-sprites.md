# Loot Night: her placeholder sprites (doorway and lean view)

Design chat, 2026-12-09 (copied from the project's `claude/loot-night-her-sprites.md`; §7 is the build's). AI placeholders for the
playtests only; Paweł redraws every one. `claude/loot-night-decisions.md` wins over this.

## 1. Why

The code-drawn her (doorway sprite in `ui/door.ts`, the lean view's rig in `render/page/lean.js`) clashes with the AI stills
(opener, cuddle, mornings, polaroids, selfies, towel). The lean rig still draws her old look (straight hair, blunt bangs, green
eyes, pink clip).

## 2. Paweł decided (2026-12-09)

- Placeholder sprites of her, generated (Gemini) from one character sheet (`GF_Var_A_1.jpeg`: black wavy shag with bangs, brown
  eyes, a white oversized tee, grey shorts, barefoot), for the doorway and the lean view.
- One outfit for the alpha, with the exceptions below. Yoga in a black tank top. The sheet mask in his dark grey hoodie (the
  same hoodie as `come_to_bed`).
- The fogged mirror and the shower daydream are generated pictures too.
- **Her sprites break the 16-colour rule, as the polaroids do:** quantised to her 16 they lost too much detail.
- Approved (22:54), from the design chat's calls: **one shared set of 24 colours for all her sprites**, taken from the sprites
  themselves (not a set per picture, so her skin and hair don't shift between poses); kitchen and couch in the tee (her visits come
  from there); the doorway set and the lean list below; the couch cut at its top edge; the bath in the lean view stays code-drawn.

## 3. The sets

**Doorway (16, batch 1 done):** stand_neutral, stand_smile, stand_pout, plate (snack run), tease_lean, tease_stretch,
blown_kiss, come_to_bed (hoodie), towel (towel or wine ignored), peek_around (peek), ask (asides, chat), suspicious (idle in
Excel, the seal), tea (the tea promise), hurt (after a rude answer), leaving, leaving_2. `leaving` and `leaving_2` FAILED (front
views): regenerate as her back to the viewer.

**Lean view (5 per activity: 3 stages, spotted, focus):** yoga (done), couch (done), kitchen (batch 2), sheet mask in the hoodie
(batch 2). Ship an activity to the build only when all five are done. The tell reuses spotted. The bath stays code-drawn (her
alone without the tub would be a nude figure).

**Pictures (batch 2):** still_wine (foam to her shoulders), mirror_fogged (1:2), daydream_shower (1:1). `still_towel` is NOT
needed: `towel.png` exists since 0.221.0.

## 4. The pass (`gfpass.py`, `run3.py`; in `GF_batch_1_24col.zip`)

Green key (#00FF00) with despill; the grey frame bar stripped (`tease_lean`, `peek_around`); the couch cut 10 px above its top
edge; area downscale; snapped to the shared 24 (`her-sprites-palette.json`) with `fit_polaroids.py`'s rule (a flat tone or a 50%
checker between two close colours); 1-bit alpha.

- **Doorway size:** 148 px tall on the grid (the code-drawn her: 239.5 x 1.24 canvas px, the webcam canvas is 2x the grid). All 16
  share one canvas (106 x 159) and one feet line.
- **Lean sizes (estimates):** yoga standing 160 px, her head on the couch about 23 px, focus about 2.4x. The build sets the final
  size against the lean camera, from the full-res cutouts.
- **The 24:** greys, skin tones, black hair, off-white. None near her pink, gold, crimson or Flow yellow.

## 5. Open, for the build (assumptions, verify first)

- Her panel re-dithers the whole webcam canvas to her 16 (`render/page/her.js`). The sprites must be drawn raw over it, as the
  scene frame draws its pictures, or they lose the 24 again. The same question for the lean renderer.
- PNG sprites in the lean view (a cast room, her a rig now): test `yoga_1` in place first.
- `peek_around`: the game's door frame must cover the cut edge.
- Each sprite in `PLACEHOLDER_ART` and `AI_PLACEHOLDERS`, with the code-drawn her as the fallback.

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
point, the couch's bottom row on the couch back's top edge, the yoga focus centred on the framing. The lean renderer draws them into a
raw layer, z-tested like the rig; a nearer prop clears it. In focus she shows the focus picture even while she looks at you (a spotted
picture at the focus size does not exist); the eye in the corner still says she sees you.
