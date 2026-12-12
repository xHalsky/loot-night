# Loot Night: the title's buttons (spec, 2026-12-12; As built at the end)

Copied from the design chat's `claude/loot-night-title-buttons.md` (approved by Paweł on 2026-12-12, 15:22 to 15:39). Precedence: the
decisions log, then this doc. It replaces PRESS ANY BUTTON (the title handoff's T2 press rule, the blink and the two-press rule). The
title's art, its overlay, the intro and the studio mark stay as built ([night.md](night.md), the title screen).

## 1. What the player sees

- **A, a save exists:** "TUESDAY, NIGHT 2" in her pink, then Continue (gold plate), then New game (bronze plate). The stack sits where PRESS ANY BUTTON sat, above the sound line.
- **B, no save:** New game only, as the one gold plate. No Continue, not greyed.
- **C, playtest build after week one (the ended save):** New game only, gold. "Week two is coming." in the caption's place above New game.
- **D, New game pressed with a save:** a confirm box. YES (crimson) and NO (bronze, focused, gold label, pointer).

## 2. The plates (grid 640 × 360, whole-number scales only)

- **Size:** 200 × 22 grid px. Chamfered corners, 3 px cut. Positions: the night caption centred at y 268; Continue (220, 276); New game (220, 306). With no save, New game alone at (220, 306). The sound line stays at the bottom. Confirm box (centre screen): outer 460 × 160 at (90, 92); YES (110, 196); NO (330, 196).
- **Layers, top to bottom:** void outline (1 px around the chamfer); face; a 2 px top band (lit); a 2 px bottom band (shade).
  - **Gold (Continue, New game as the next action):** face #f1a934, top #fae299, bottom #c16229, label void #0a0814.
  - **Bronze (New game with a save, NO):** face #452c3d, top #8a614d, bottom #241c2e, a 1 px left lit column #6a4240, label moon #f2efdc.
  - **Crimson (YES only):** face #852e30, top #d23c5a, bottom #452c3d, label moon.
- **Confirm box:** outer void 2 px edge, face #263160, a bronze 2 px band #8a614d, inner #1e1a3e, a 1 px inset line #39719d 6 px in.
- **Pointer:** a 10 × 12 moon arrow with a void outline, drawn in code (placeholder), 2 px left of the focused plate, at its middle.
- **Text:** Silkscreen Bold 14 for labels, Tiny5 for the lines. Gold for the box title, moon for body, crimson for "This cannot be undone.", her pink for the night line.
- **Palette:** every colour is Moonwell 32. No new colours. **Dither:** none on plates or box.

## 3. Behaviour

- **Focus:** the first plate is focused by default. Up and Down (and W and S) move focus. A pointer over a plate sets focus. Enter and Space press the focused plate.
- **Press:** the plate sits 1 px lower and its shade band goes. Release enters.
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

## As built (0.305.0, #426)

Rules in `src/systems/titleMenu.ts` (the plates per state, the caption, focus, what a plate does, the keys); the flow in `main.ts` (the
title section: `titleGesture`, `titleKey`, `titleEnter`, the pointer and pad handlers); the drawing in `src/render/page/title.js`
(`titleMenu`, `titlePlate`, `titleArrow`). Tests: `test/titlemenu.ts` (the rules, in `npm test`), `test/titlebuttons.py` (Chrome: the
four states at ×2 and ×3, the save's bytes, keys, sound with no autoplay flag; `release` for the release build). `test/title.py`,
`test/tutmonday.py` and `test/cliff.py` follow the new rule. Stills: `test/shots/titlebuttons/`.

**Divergences from the spec (flags for Paweł):**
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
