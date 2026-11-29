# The title screen: handoff package (2026-11-29)

For the repo at `design/title/`. Spec and Issues: `claude/loot-night-title-handoff.md` in the project (it wins over this
README; `claude/loot-night-decisions.md` wins over both). The canvas it was designed on:
https://claude.ai/artifact/Q756nX38fDr9EqLhAeEB9w, artboard "Round three · PC-98 title screen" (the one to build; round
two on the same canvas is not built).

It **replaces the title's stand-in** (#195, build 0.129.0): the same place in the flow, the same kept lines (the sound
line, the playtest version), the new picture, timings and sounds.

| Path | What it is |
|---|---|
| `stills/01-title.png` | The title as it opens (×2): the picture, the moving parts at t = 1 s, the text at its real fonts and places (the stand-in's kept lines in the bottom row) |
| `stills/02-title-returning.png` | A returning player: the next night under the prompt |
| `stills/03-title-prompt-off.png` | The prompt's off phase of its blink |
| `stills/04-glint-and-sparkles.png` | The glint crossing LOOT, the sparkles at their peak |
| `stills/05-twist-mirror-eyes.png` | The twist hint: her reflection's crimson eyes (0.22 s every 17 s) |
| `stills/06-press-fade-half.png`, `07-press-fade-full.png` | The press: the Bayer fade to black, half and whole |
| `stills/logo-3x.png`, `stills/badge-5x.png` | The lockup and the sponsor badge alone, enlarged |
| `runtime/title_base.png` | **The picture, 640 × 360, palette-exact:** the room, her, him, the logo, the badge. Everything that does not move |
| `runtime/title_meta.json` | What the moving parts need: the monitor's and the window's homographies (screen pixel to u, v) and run-length masks (`mScreen`, `mWindow`), the gold face of LOOT (`mFace`, `faceBox`) for the glint, her eye and its lid colour (the blink), the mirror's two eye pixels (the twist), the 16 colours (`p16`) |
| `runtime/title_overlay.js` | **The reference for what moves,** drawn each frame over the picture into a 640 × 360 RGBA buffer: the fight on the monitor (a 96 × 60 game image mapped through the homography), the city and the rain in the window, the glint, the sparkles, the dust in the two lights, her blink, the twist hint, the press fade. Every colour it draws is dithered into the 16 |
| `runtime/title_bg.png`, `runtime/title_parts.png`, `runtime/title_parts.json` | **Added by the build (#201) for the intro:** the room without the lockup or the badge, and each part of them (the glow, the brush line, the three hearts, the banner, L, O, O, T, the heap, the coin bed, the four stacked coins, the stood and the loose coin, the four tossed coins, the badge) with its drop shadow (`name~`), in an atlas with each part's box (`{order, boxes: {name: [x0, y0, w, h, atlasY]}}`). Drawn in `order` over the room they make `title_base.png` exactly |
| `bake/` | How the picture was made (Node 22): `npm i` then `npm run bake` writes `base.png`, `map.png`, `meta.json`, byte for byte the files above, and `bg.png`, `parts.png`, `parts.json` (the intro's layers: `logo4.mjs` tags each write with its part, `final6.mjs` cuts them out and checks they stack back to the picture, throwing if one pixel differs). `scene.mjs` the room (one pinhole camera, ray-cast in centimetres), `her.mjs` her stand-in, `logo4.mjs` the lockup, `badge.mjs` the sponsor badge, `final6.mjs` the composite (the 16 colours, the vignette, the logo, the badge, the masks) |
| `audio/title_sfx.py` | The theme and the press sound, synthesised (numpy, scipy, seeded): `python3 title_sfx.py` writes `title_theme.wav` (68.6 s, 44.1 kHz stereo, a seamless loop) and `press_start.wav` (4 s) |
| `audio/title_theme.mp3`, `audio/press_start.mp3` | To listen to (the build makes its own files from the script) |
| `canvas/PC98.dc.html` | The canvas artboard's source: the flow (press, fade, where it goes), the sound switch, the overlay running live. A reference, not build code |

Fonts: the picture's fonts (Grenze, Kaushan Script, Black Ops One, Silkscreen) are baked into `title_base.png`. The build
needs **one new font, DotGothic16** (OFL, Google Fonts) for PRESS ANY BUTTON and HALSKY LABS; the small lines use Tiny5.
