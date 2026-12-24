# Scenes

Full-picture stills, drawn 1:1 on the battle area (334 x 232 on the grid), already in the Moonwell 32 palette.

- `own/<id>.png` is the final, hand-made art. It wins over the placeholder with no code change.
- `placeholder/<id>.png` is a stand-in made by `tools/art/fakepass.py` from a test image in `tools/art/src/`. It is listed in
  `src/config/placeholders.ts` (`PLACEHOLDER_ART`). **Placeholders never ship publicly:** `npm run build:release` refuses to build
  while a listed asset has no `own/` file, and playtest builds say "placeholder art" on the title's version line.
- The fake pass is not run on final art.

## The opener's two pictures (0.200.0)

`placeholder/intro_scene_default.png` and `placeholder/intro_scene_liar.png` are **AI placeholders** (AI direction tests processed to a
16-colour look; Paweł replaces them with his own art). They are 410 x 242, the scene frame's art area, drawn 1:1 in their own colours
(never recoloured, re-dithered or scaled). Default is every line; liar is line 4b only. They are listed in `config/placeholders.ts`
and `AI_PLACEHOLDERS` there: the release build is refused while either has no `own/` file, and again if either one's bytes are in
the finished bundle. Playtest builds carry them.

## The mornings (0.207.0)

`placeholder/morning_green.png`, `morning_yellow.png`, `morning_red.png`, `morning_unplugged.png` are
**AI placeholders** too, 640 x 360, drawn 1:1. Unlike the opener's two, each has a code-drawn **fallback** (`fallback` in
`config/placeholders.ts`): the release build does not ask for their `own/` files; without one it shows the morning CGs of
`tools/morning2d/`. `AI_PLACEHOLDERS` lists them, so the release is still refused if any one's
bytes are in the bundle. Which ending shows which picture, and on which side the morning's summary sits: `src/data/sceneArt.ts`.

## The week-one map (0.222.0)

`placeholder/week_one_map.png` (334 x 232) is an **AI placeholder**: a Gemini picture put through `tools/art/week_one_pass.py` (the
fake pass plus a "coming soon" veil; source `tools/art/src/week_one_map_src.jpg`; `python3 tools/art/week_one_pass.py <src> <out.png>
<sheet.png>` reproduces the committed PNG byte for byte; needs numpy, scipy and Pillow). It is listed in `config/placeholders.ts` and
`AI_PLACEHOLDERS`, with no fallback: the release build is refused until `own/week_one_map.png` exists.

## The Bellringer's and the Inquisitor's stills (0.237.0)

`placeholder/bellringer_dead.png` and `placeholder/inquisitor_dead.png` (334 x 232) are **AI placeholders**: Gemini pictures put through
`tools/art/fakepass.py` (sources `tools/art/src/bellringer_dead_src.jpg` and `inquisitor_dead_src.jpg`; the parameters of each are in the
script's header, and re-running it reproduces the committed PNG byte for byte). The Bellringer's picture is 334 x 195 with 37 rows of
void under it, the Inquisitor's has its bottom 37 rows void; the card goes there. Listed in `config/placeholders.ts` and
`AI_PLACEHOLDERS`, no fallback: the release build is refused until `own/<id>.png` exists for each.

## Her two selfies and the towel (0.221.0)

`placeholder/selfie_hoodie.png` and `selfie_bed.png` (180 x 240, her photos) and `placeholder/towel.png` (492 x 360, the right screen)
are **AI placeholders** too, drawn 1:1 in their own colours, each with a code-drawn **fallback** (`config/placeholders.ts`): the
code-drawn selfies in phone.js, and the dimmed right screen with the empty chair. The release does not wait for their `own/` files and
is refused if their bytes are in the bundle. The selfies' bubble crops and which photo key shows which picture: `SELFIE_ART` in
`src/data/sceneArt.ts`. The towel shows while you bring her one (`TOWEL_ART`), under the away card, which moves to the left (x 8) over it so she is fully visible; its contents are unchanged.

## The star polaroids (0.224.0)

`placeholder/star_breakfast.png`, `star_trust.png` and `star_chest.png` (100 x 66, the morning's reward photos) are **AI placeholders**
fitted by `tools/art/fit_polaroids.py` (crop to 3:2, area-average down, then each pixel snapped to the picture's own 24 colours; the
AI originals stay with Paweł). They are drawn 1:1 in **their own colours** (24 per picture, none in any palette slot), each with a
**fallback** (`config/placeholders.ts`): Sweet the code-drawn Breakfast photo, Trust and Deep no polaroid. The release does not wait
for their `own/` files and is refused if their bytes are in the bundle. Which star shows which picture: `STAR_ART` in
`src/data/sceneArt.ts`. A picture of any other size than 100 x 66 is not drawn.

## The cuddle picture (0.225.0)

`placeholder/cuddle_smile.png`, `cuddle_eyes_closed.png`, `cuddle_annoyed.png` and `cuddle_sleepy.png` (492 x 360, the right screen)
are **AI placeholders**, the two of them on the couch with four faces, snapped to her 16 colours before they came in (plus the
pictures' two greys, as the opener's). Drawn 1:1, never recoloured. Each has a **fallback**: the release does not wait for their
`own/` files and shows the cuddle window over the dimmed battle; it is refused if their bytes are in the bundle. All four must be in
for the picture to show (no mixing of placeholder and own faces). Which face shows when: `docs/design/her.md`, the cuddle minigame.

## Batch 3 (0.254.0, 0.255.0)

`placeholder/evening_neutral.png`, `_laugh`, `_sleepy`, `_teasing`, `_tired`, `_upset` (410 x 242, the opener's picture with only her head
redrawn, its 15 colours) are **AI placeholders** with a fallback (the opener's pictures). Which slot shows which:
`src/data/sceneArt.ts` (`EVENING_ART`).

## The big teases (0.420.0, #600)

`placeholder/tease_zip_closed.png`, `tease_zip_waist`, `tease_zip_low`, `tease_zip_pull` and `tease_tee` (`tools/art/tease_pass.py`) are **AI placeholders** with a fallback: a release skips the scene and is refused if
one's bytes are in the bundle. `own/<id>.png` wins. `placeholder/goodnight_bed.png` (180 x 240) is Monday's goodnight photo, `goodnight_pillow.png` the other nights'; a release shows the
code-drawn duvet selfie. See `docs/design/big-teases.md`.

## Her caught pictures (0.417.0, #592)

`placeholder/caught_letdown.png`, `caught_smirk`, `caught_worried`, `caught_tank`, `caught_towel`, `caught_glare`, `caught_click` and
`unplugged_cord` (640 x 360, at most 48 colours, `tools/art/caught_pass.py`) are **AI placeholders** with a fallback: a release shows the
baked portraits (`caught_img.js`) and is refused if one's bytes are in the bundle. `own/<id>.png` wins. Which shows when:
`src/systems/caughtShot.ts`, `docs/design/her.md`.
