# Dim means dead: build notes (#475, 0.337.0, 2026-12-18)

Spec: `claude/loot-night-step-look.md` section 3b. Branch `wip-dim-dead` (off `wip-step-look`, 0.336.0, which still waits for Paweł's OK on the look).

## Paweł decided (14:53)
While a step is up, only what the step teaches can be touched. Tooltips under the dim are gone too.

## What was built
- One gate, `deadAtFrame` in `main.ts`. A frame pixel is dead when a step is up and the pixel is not in the lit area (the targets' own shapes and their outlines) and not in the step's box. Everything asks it: the pointer's moves, clicks, right clicks, wheel, the pointer's state (`ptrZone`), the tooltips (`drawTips`), the keys.
- Pointer moves over the dim are stopped before any canvas handler sees them, and every hover state is cleared (`quietHover`). The system cursor over the dim is the default arrow.
- Do step: a click on the dim reaches nothing, nudges the keycap and shows the pointer's "not now" badge for 0.6 s (`ptrRefused(true)`). See step or story page: a click goes on, and is used up. Right click and wheel are dead everywhere under a step.
- A press that lands on a target carries its moves and its release (`heldThrough`): the drag onto a hero, the lean's held door.
- Keys: only the step's own key and Esc. A do step with no key named used to let every key through (Tab switched to Excel during `portal`); now none does. `cover` is typing and takes every key.
- Tooltips of the target: the renderer's cards sit under the dim, so `PK.step` takes `holes` and the dim is cut out where the card is. The card, the canvas tips and the DOM tooltip step round the step's box and arrow.
- `gear`'s drag variant lists two targets (the item, the wearer's party card): `also: ['wearer']`. The arrow and box go to the first.

## Acceptance
1. Browser test `test/dimdead.py`: 107 checks pass. Outside points on the monitor, panel, desk, taskbar, her panel, a bag cell, a party card and a hero tab: no tooltip, no hover state, plain Point, no action, nudge in a do step. The cathedral keeps its hover, the bag cell its item card, the card steps round box and arrow and the dim has a hole where it is. Verified (Chrome, x2).
2. Keys: Tab, H, 1, Space, G do nothing during `portal` and the step stays; Esc pauses; a click on the target starts the raid. Verified.
3. Every Monday step's targets: on the Issue comment (#475, Step 0) and in `docs/review/dim-dead/` stills at x2.
4. Seeded sims (good and idle, seeds 1 to 3, the 3-night runs) byte for byte the same as `o8_after.txt`. Verified. `npx tsc` clean, `npm test` 98 of 98.
5. This file.

## Other suites after the change
`tutorial.py`, `steplook.py`, `classdim.py`, `waits.py` pass. `tutmonday.py`: see the flags.

## My calls, for Paweł's review
- The pointer over the dim is the world's own Point (sword on the monitor, arrow on the desk), not a new "dead" art.
- The arrow's area is dead; the step's box answers its own clicks.
- Held presses are carried (drags and the lean).
- A do step whose target is not on screen gates nothing, so it can never trap the player.
- `path` lights one rectangle round the three cards.
- A band-docked skill tip does not step round the box.
- The backtick (dev panel), F11 and a lone modifier key pass.

## Flags
- Stacking: if Paweł rejects the look (0.336.0), this branch needs a rebase.
- `test/tutmonday.py` fails its "the turn, then the guided first visit" check, the same way at 0.336.0: the `home` step opens after the bot has already picked a path and ends `passed` after 0.1 s. Verified on both builds with an instrumented copy of the test. Not caused by #475; filed as #476. Every do step it does reach (`portal`, `skills`, `loot`, `gear`, `path`, `cover`, `back`) is done by real clicks and keys on this branch.
- Assumption, verify first: the `home` step (town portal on the floor map) has no isolated browser check of its own, because the map phase needs the loot step cleared first.
