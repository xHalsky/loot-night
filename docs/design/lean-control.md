# Lean-in control (redo)

(The control and the camera here went in 0.407.0: [lean-rooms.md](lean-rooms.md). The turn, the hand and the move hint stay.)

The design chat's spec `claude/loot-night-lean-control.md` (approved 2026-12-10, mocked as a GIF), copied here with the
build's notes. The decisions log wins over this file. Replaces the lean's input in `her.md` (Lean in); the camera, the
view and the red bar are unchanged (the slit is always 160 px and the wheel is gone since 0.411.0, #585). (Focus, the right button, went in 0.406.0: [lean-closer.md](lean-closer.md).)

## Paweł decided (2026-12-10, 23:46: "All your proposals approved. A, B, C, D, and E.")

Problem (his words, condensed): you have to carry the still visible pointer from the door to the right screen to control
the lean; the lean pops in fast and is confusing; you often see a blown-out bit of the flat (the kitchen) and can't tell
what's happening. Still jarring after dozens of leans. It must read on the 1st and the 100th lean.

- **A. The hold is the turn.** No hidden delay. Holding the door starts him turning: the webcam shows him swivel and lean to
  the crack; the right screen's battle slides off and the inside of the door slides in, dark; then the slit opens from shut
  to the dragged width with light and a soft creak. Let go before the turn ends: only a glance, the turn plays back. Let go
  while leaning: back to the desk about twice as fast as going in.
- **B. Move the mouse to look.** Once leaned in, the pointer hides and left or right mouse movement from wherever the mouse
  is moves his head (relative, not mapped to the right screen). No pointer lock.
- **C. Open straight down the hallway,** then the head drifts on its own to where she is; any mouse move takes over at once.
- **D. His hand on the door:** his fingers round the leaf's edge, bottom left of the slit, in Graphite.
- **E. A gold "move" with two arrows** under the slit on the first leans, until the player has moved his head once.

## Paweł decided (2026-12-11)

- **Him in the webcam stays code-drawn** (the turn and the leaned pose), so he matches the rest of his looks. A Gemini
  picture (him from behind, turned to the door) is a reference only, not a placeholder.
- **The hand (D): his Gemini picture is the placeholder,** the shadow version (the hand dark, lit only on the fingertips at
  the gap). An AI placeholder like the rest: listed, guarded, a code-drawn fallback, he redraws.

## The design chat's calls, for Paweł's review

- The turn lasts `LEAN_DELAY` (0.6 s) so the rules keep their timing; the turn is view only. Out about 0.3 s, the slit opening
  about 0.3 s, the drift about 0.5 s eased, the whole lean over about 200 to 300 screen px of mouse.
- The hand's pass: key out the green and magenta (with the magenta's shadow) and the door edge's black line, crop, box-downscale
  to about 210 grid px wide, alpha cut at 50%, Graphite only (rim u6, outlines s1, sleeve s2 or s3, skin u4, s3, s2). Fingertips a
  few px past the leaf's edge, the bottom off the frame, moving with the leaf's edge; the nearest layer under the UI.
- From the webcam reference: the read from behind (hair, one ear, the glasses' arm, a sliver of cheek), the monitor's cool light on
  his back and shoulder, the crack's warm light on his face's edge. Not his hand on the knob, not his head far from the crack.

## As built (0.268.0, #381: A, B, C and E)

- **The turn:** `leanTurn` (main.ts, view only) follows the rules' `leanHold / LEAN_DELAY` on the way in and falls at
  1 / `LEAN_OUT_SEC` (0.3 s) when the door goes, so a glance plays back and a lean ends twice as fast. On the right screen the
  battle's canvas moves right by `leanTurn × 492` whole grid px and the door (the lean's own frame with `open: 0`, no UI) comes in
  from the left beside it. The webcam reads the same value (`ui/leanTurn.ts`): he moves 8 grid px toward the crack and 3 down,
  and his pose steps front (looking toward the door), mid-swivel (`turn: 1`, one lens edge on), leaned (`turn: 2`, from behind: hair,
  the near ear and the glasses' arm, a sliver of cheek, the crack's light down his ear and jaw, the monitor's on his shoulder; the
  desk's lightest greige and s3, which the webcam's Graphite dither keeps).
- **The slit opens** over `LEAN_OPEN_SEC` from the lean's start (an even width, so it opens round its middle). No new sound: the
  door's existing creak plays when it is first held.
- **C:** every lean starts at `LEAN_HALL_U` (0.38, stop 2) with `to` the activity's old stop (tea 0.1, the mask 0.84, the bathroom
  0.38, else 0.64; in no room the lean reaches, 0.38). After the slit is open the head eases there over `LEAN_DRIFT_SEC`. In the
  rules (lean.ts), on game time: the head's position feeds the mirror's x2 and the "Leaning in" Lesson.
- **B:** a document `pointermove` keeps the last `clientX` on every move; leaned in, minus the difference over `LEAN_GAIN_PX` (400 CSS px)
  moves the head and stops the drift. CSS px, so x2 and x3 feel the same (tested: 50 px is 0.125 at both). **0.274.0 (#390, Paweł 12-11
  12:28): the view follows the mouse, and slower.** Mouse right shows more of the flat's right side. It was the other way: `u` grows as the
  eye's plan y falls, and the camera, aimed at the gap, turns with it (its heading swings about 40 degrees each side of the hallway), so
  the flat slid right on screen as `u` grew and a mouse to the right looked left; the sign is flipped in `main.ts`, not in the lean's
  rules (stops, drift and `u` are as before). The gain was 250. A dev-only slider (Real life tab, 200 to 800 px, live: a Vite dev build
  only, `import.meta.env.DEV`; no playtest or release build has it) lets Paweł set it by feel; his number goes into `tuning.ts`.
  `LEAN_HINT_MOVE` is a share of the lean (0.06), so the move hint's threshold scales with the gain by itself (15 px became 24). The game pointer is hidden
  while leaned in (`ptrZone`); it shows where the mouse is when the lean ends. A window blur lets go of the door.
- **E:** drawn by the lean's renderer under the slit: atlas `tiny` text and two 4 px pixel arrows, gold on the lean's dark plate. It
  goes when the player has moved the head `LEAN_HINT_MOVE` (the drift doesn't count) and is banked as the tutorial flag `leanmove`;
  it never shows with tutorials off. "Leaning in" (lean2) is now done by the player's own moves too (more than 0.2 of the lean).
- The sim bot never holds the door: seeded sims byte for byte the same.
- Found on the way: #383, the stops the drift aims at frame the yoga and couch pictures off centre.

## As built (0.269.0, #382: D, his hand)

- **The pass** (`tools/art/lean_hand_pass.py`, its parameters in its header; the source `tools/art/src/lean_hand_src.jpg`, 2336 x 1752,
  never in the bundle): the magenta and its shadow and the green keyed (by 60), the door edge's black line keyed where it runs outside the
  hand, each 6 x 6 box of the source its class by majority (the thin drawn lines and the lit edge win with less), 213 x 185. Re-running it
  reproduces the PNG byte for byte.
- **The shadow version, in Graphite** (the still Paweł picked): skin s2, its highlights s3; lines s1; the sleeve s1, its dark folds void; the
  lit edge at the gap u6 where bright, else u5. The spec's lit mapping (skin u4, s3, s2; sleeve s2 or s3) was for the lit hand, not used.
- **Placed** by the lean's renderer after the view and before its UI, raw 1:1: its right edge (the fingertips) `LEAN_HAND.tip` (4) px past the
  leaf's edge, its bottom 6 px under the frame's. It moves with the leaf's edge: a wheel notch (8 px wider) moves it 4 px. It is on the door
  through the turn too (the turn's door is the lean's own frame).
- **The placeholder rules:** `lean_hand` in `PLACEHOLDER_ART` (own/ `src/assets/scenes/own/lean_hand.png`) with a fallback and in
  `AI_PLACEHOLDERS`. Without the picture (a release), or with one under 64 x 64, the code-drawn hand (`leanHandCode`): four tapered fingers
  and the thumb round the edge, the back of the hand, the cuff, in the same Graphite, the fingertips at the gap lit u6.
