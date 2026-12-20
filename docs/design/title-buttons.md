# Loot Night: the title's buttons (spec, 2026-12-12; As built at the end)

Copied from the design chat's `claude/loot-night-title-buttons.md` (approved by Paweł on 2026-12-12, 15:22 to 15:39). Precedence: the
decisions log, then this doc. It replaces PRESS ANY BUTTON (the title handoff's T2 press rule, the blink and the two-press rule). The
title's art, its overlay, the intro and the studio mark stay as built ([night.md](night.md), the title screen).

## 1. What the player sees

- **A, a save exists:** one command window; "TUESDAY, NIGHT 2" in her pink set into its top border; Continue (focused, a gold bar with
  the wedge) and New game under it.
- **B, no save:** New game only, the window one row tall. No Continue, not greyed, no title in the border.
- **C, playtest build after week one (the ended save):** New game only. "Week two is coming." in the window's top border.
- **D, New game pressed with a save:** the confirm box, the same window. YES and NO as bars, NO focused.

## 2. The look: a PC-98 command window (since 0.366.0; spec `claude/loot-night-title-pc98-menu.md`)

Paweł decided (2026-12-20): the 0.305.0 plates and their font read as modern mobile UI; the title stays PC-98. Variant A: one command
window, the focused row an inverse bar; Unscii-16 for the menu text; no dither pass on the title's art. Grid 640 × 360, whole-number
scales only, Moonwell 32 only, no dither on the window.

- **The window:** 160 wide at (240, 262); 57 tall with two rows, 37 with one. Outside in: 1 px moon #f2efdc, 1 px void #0a0814, 1 px
  steel #5398b5, fill navy #1e1a3e. A hard void shadow 2 px right and below.
- **Its title:** the night line in her pink #d9a69c, Unscii-8, centred on the top edge, its top 2 px above it, a 1 px void shadow
  down-right; the three border rows cut for its width plus 5 px a side.
- **Rows:** a bar 148 × 17 at x 246, rows at y 272 and 292. The label's glyph origin 1 px below the bar's top (its capitals on the bar's
  rows 3 to 13), its x the bar's x + 16, Unscii-16. **Focused:** a gold #f1a934 bar, label and wedge void. **Pressed:** the bar pale gold
  #fae299 while held (a pressed YES dark crimson #852e30); release enters. **Unfocused:** no bar, the label moon with a 1 px void shadow.
  **The wedge:** 5 × 9 (rows 1, 2, 3, 4, 5, 4, 3, 2, 1 wide) at the bar's x + 4, y + 4.
- **The confirm box:** the same window, 280 × 90 at (180, 135); "START A NEW GAME?" in gold in its top border; "Your saved game will be
  erased." moon and "This cannot be undone." crimson #d23c5a, Unscii-16, centred, glyph origins at y 156 and 174; YES and NO as bars
  72 × 17 at x 204 and 292, y 195, each bar's wedge (5), a 7 px gap and its label centred as a group. NO focused by default (gold);
  YES focused is a crimson bar with moon label and wedge. Behind it the whole frame is dimmed by a 50% void checker.
- **Type:** Unscii-16 (`u16`) and Unscii-8 (`u8`) by Viznut, public domain (`src/assets/fonts/unscii-LICENSE.txt`), baked ASCII only;
  every font pixel is one grid pixel.

## 3. Behaviour

- **Focus:** the first plate is focused by default. Up and Down (and W and S) move focus. A pointer over a plate sets focus. Enter and Space press the focused plate.
- **Press:** the bar turns pale gold while held (since 0.366.0; it sat 1 px lower before). Release enters.
- **Continue:** the existing path, unchanged. **New game, no save:** the existing path, unchanged.
- **New game, save exists:** the confirm box. NO, Esc, or a click outside the box does nothing to the save and closes it (focus back on New game). YES starts a fresh save on the existing new-game path; the old save is erased only then.
- **Week two (playtest only):** New game only, through the same box. Release builds never show this screen.
- **Sound:** the first click of any kind unlocks sound; the theme starts then, and that same click enters. `press_start` for Continue, New game and YES; the click for NO and focus moves. Music off: the click enters at once, no theme.
- **Keys:** key repeats are ignored. Esc on the title does nothing. Esc in the box is NO.
- **Removed:** PRESS ANY BUTTON, its blink, the two-press rule and the 1.35 s wait. **Kept:** the art, the overlay, the twist hint, the studio mark, the version line, the intro, the sound line.

## 4. Boundaries

Not the pause menu or any other menu; no save-format, night, her, week-two or Steam-page change; no AI art; no new colours; atlas text only; one screen; no gameplay number (the sims byte for byte the same).

## 5. Acceptance

The four states; Continue and New game's paths; the box (NO and Esc leave the save's bytes, YES erases it); week two in a playtest build, never in a release; the sound rule in Chrome without the autoplay flag; the keys; the pixels at ×2 and ×3; the sims; stills of the four states at ×2 and ×3.

## As built (0.305.0, #426; the look PC-98 since 0.366.0)

Rules in `src/systems/titleMenu.ts` (the plates per state, the caption, focus, what a plate does, the keys); the flow in `main.ts` (the
title section: `titleGesture`, `titleKey`, `titleEnter`, the pointer and pad handlers); the drawing in `src/render/page/title.js`
(`titleMenu`, `tiWindow`, `tiRow`, `tiWedge`; 0.305.0's `titlePlate` and `titleArrow` are gone). Tests: `test/titlemenu.ts` (the rules, in `npm test`), `test/titlebuttons.py` (Chrome: the
four states at ×2 and ×3, the save's bytes, keys, sound with no autoplay flag; `release` for the release build). `test/title.py`,
`test/tutmonday.py` and `test/cliff.py` follow the new rule. Stills: `test/shots/titlebuttons/`.

**0.305.0's divergences from its spec (flags for Paweł; the ones about plates, the arrow and DotGothic16 are history since 0.366.0):**
- **The labels are DotGothic16 at 16 px, not Silkscreen Bold 14.** Silkscreen is a pixel font drawn on a 1/8 em grid; at 14 px its
  pixels are 1.75 grid px, so its strokes come out uneven, and Silkscreen at 16 is a doubled font (mixed pixel sizes). DotGothic16 is
  the title's own 16 px face (PRESS ANY BUTTON was in it, at this spot). Its capitals are 13 rows of ink, set on rows 5 to 17 of the
  plate (centred on y + 11, between the two bands). The box's question uses it too; its two lines are Tiny5 as specced.
- **The focus arrow points right at the plate** (a 10 × 12 wedge), not the mock's mouse-pointer shape: a moon mouse pointer beside the
  plate read as a second pointer next to the game's own.
- **Behind the box the title is dimmed by a 50% void checker** (the game's dim, as under her question on the first Monday), as the mock's
  dark veil; the box and its plates have no dither.
- **The box's rings:** from the outside, 2 px void, 1 px face #263160, 2 px bronze, then the inside; the inset line 8 px from the outer
  edge (6 px inside the bronze band), as the mock draws it.
- **A focused bronze or crimson plate's label turns gold** (NO as specced; YES too when focused, my call for one rule).
- **New game opening the box plays the click, not `press_start`** (it starts nothing; YES plays `press_start`).
- **The box takes no press in its first 0.35 s** (the settled rule for every window), so a held or doubled Enter can't reach YES.
- **In the box Left and Right (A and D) move focus too**: its plates sit side by side.
- **A pad:** any button is a gesture; the d-pad moves focus, A or Start presses (on release), B is NO in the box.
- **The theme on a click that enters:** where the browser blocked sound, the click starts the theme at full and it fades out over
  1.4 s with the title (or into the opener's pad). Started with its usual 0.6 s fade-in it would be faded out from silence, never heard.
  Assumption: verify by ear.
- **A release build after the ended save shows Continue and New game**; Continue carries on into the repeat week (as the dev server did).
  Before this, a release build stopped at "Week two is coming." too.
- **The playtest log** gains a `title` event: which button entered, whether the click started the theme, the sound's state.

**0.366.0 (the PC-98 look), flags for Paweł:**
- **The box's YES and NO sit left of the box's centre**, as the spec gives them: the pair spans x 204 to 364 (its centre 284), the box
  and its two lines are centred on 320. Built as specced; centring the pair would put YES at 240 and NO at 328.
- **Week two's line** ("Week two is coming.") sits in the window's top border like the night line (the spec names only the night line).
- **The night line shows with the window**, once the intro has landed (in 0.305.0 it dissolved in with the bottom row's words).
- **A pressed YES** is a dark crimson #852e30 bar (pale gold under moon text would not read); a pressed gold bar is pale gold as specced.
