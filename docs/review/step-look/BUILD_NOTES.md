# Loot Night: build notes for the step's look (#473, 0.336.0)

Build chat, 2026-12-18. Fold under the 2026-12-18 "the step's look" entry of `claude/loot-night-decisions.md`. Branch `wip-step-look`, commits 1b2d50c and 8994ae3, pushed to `wip/wip-step-look`. **Not on `main` or `playtest`; the artifact is not updated.** Stopped after the stills, as briefed.

## Paweł decided (2026-12-18, from the spec)
No frame round a target; a 1 px gold outline following the object's shape, 2 px out; the dim shaded down then the 50% checker, thinning to the outline over 6 px through the dither; the box beside its target behind the arrow, its gold line twice the size.

## Built (confidence: V = verified in Chrome or by test, A = assumption, verify first)
- Outline: target pixels dilated by a round pad of `STEP_PAD`; outline = the 1 px line just outside; clipped to the target's layer. V: `test/steplook.ts` (geometry, thickness, clip, ramp) and `test/steplook.py` (rectangle target: one gold pixel at 3 px on three sides, the cut-out clear to 2 px).
- Shapes: town buildings by their click mask (cathedral, merchant), the lying phone by its body through the desk camera, everything else its rectangle. V in stills. The loot drop's pillar stays a rectangle (A: no mask exists).
- Dim: per-layer nearest-slot shade map (her 16, Moonwell 46 slots, Graphite 37 slots), region chosen by pixel position, then the void checker; Bayer ramp. V: every opaque pixel the step draws is in its layer's palette (`test/steplook.py`, 8 scenes).
- Box placement per spec; V: no box over its target, outline, arrow or her panel; nothing out of frame (8 scenes, test + stills at x2 and x3).
- Gold line and keycap in `head` (keycap 17 px). V in stills.
- Cost (V, headless Chrome, 2 cores, no GPU): a warm redraw 4 to 11 ms at x1; first build of a look 45 to 55 ms once. Frame rate during a `skills` step equals the same fight with no step (33 ms median both, headless). The Monday bot reaches the same steps; its wipes are chance (not shown to come from the step).
- Seeded sims (good and idle, seeds 1 to 3, 3-night runs): byte for byte the same as before (V, `diff` against the 0.334.0 set). `npx tsc` clean. `npm test` 97 of 98: `o8.ts` failed once under load and passes alone (flaky, not touched by this change). Browser: `steplook.py`, `classdim.py` (updated), `step_stills.py` (updated), `tutorial.py` pass.

## My calls, for Paweł's review
1. The dim is a readback of the composed frame once a redraw (`gridFrame` in `present.ts`), shaded through the maps into the step's own canvas; the lit area stays transparent so live layers show through.
2. The step redraws every frame (the 15 fps throttle is gone) so the dim follows the live layers.
3. Shapes: masks only for town buildings and the phone; rectangles for every UI target.
4. A box is clamped to the right of her panel (150) instead of being rejected for touching it (found: `cover` fell back to bottom centre by 2 px). A target in her panel (`lean1`'s door) may leave the box up to 8 px past its arrow.
5. A thought longer than two rows makes a taller box and is never cut. 8 pages are affected (listed in `test/steplook.ts`): `lie` (2 pages, 3 and 4 rows), `sleep`, `new_tue` (3 pages), `new_thu`, `target_sun`. They are your words; options: a wider box, one more page, or trims.
6. The ▶ on story and see pages gets 8 px extra room under the last rule.
7. The arrow's tip is measured from the real outline edge at its column or row.
8. Keycap width = its text + 10.
9. The desk's shade palette is its own 37 slots (not the 58-slot extended set).
10. `lastTut` and the dev panel's Tutorial arrow line say "none, box at the bottom centre (no side fits)" for a fallback.

## Open for Paweł
- **`lean2`** (the corridor slit) is a 68 x 290 strip: no side has room for a 300 px box, so by the spec it falls back to the bottom centre and the box covers the strip's lower part. Options: light only the strip's top part, narrow the box to 190 px (three gold rows), or accept.
- **Not built, own Issue:** "dim means dead" (spec 3b, added 14:53): #475.
- **Found:** #474 (the cathedral at 2x in the 0.330.0 and 0.331.0 screenshots): not reproduced at 0.335.1; the 0.336.0 stills show it at 1x. Needs your screenshot, browser zoom and devicePixelRatio.
- The Monday route bot (`test/tutmonday.py`) fails its last check on 0.335.1 too (it runs out of time before the guided visit); unchanged by this version.
- Not captured as stills: `selfie`, `merchant` is (hook), `sleep`; the route's later nights are not wired (out of scope).
