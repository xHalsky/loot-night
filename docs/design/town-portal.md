# Loot Night: the town portal, a teleport home

Approved by Paweł 2026-12-09 (decisions log, same date). Mockup v3, the reference for timing, motion and sound:
https://claude.ai/artifact/LNMCkZXEckZbAVTixcPLuJ (play with sound, scrub, the cue sheet, key frames). The map,
town, cathedral, heroes and portal there are code stand-ins; the build keeps its own art and positions.

## 1. What changes

Before: Town portal on the floor map cut straight to Ravenhold. Now: the map fades out on a teleport sound, a dark
beat, the town fades in with a portal open in the square, the party comes out of it one by one, the portal closes,
and after a short wait the party walks slowly back to the cathedral's steps, their starting spot.

The portal is only on the floor map, so there is no walk-in on the dungeon side.

## 2. The sequence (seconds from the click)

| t | Picture | Sound |
|---|---|---|
| 0 | The Town portal button presses. | The teleport: a rising airy tear over a low iron groan, swelling (about 1.2 s). The crypt music starts fading (out by about 1 s). |
| 0.2 to 0.7 | The whole battle area (map, HUD, button) fades to black by ordered dither (palette-exact, like the floor change). | The swell peaks and rushes away. |
| 0.7 | Dark. **The run is banked here** (as the portal banks today: gold, items, save). | Dark rushing air; the town's rain comes in under it. |
| 1.1 to 1.9 | Ravenhold fades in by dither. The portal opens as it does (0.4 s): an upright oval in front of the broken-halo saint in the square. | The portal's low hum; a soft glassy shimmer. Town music on the usual crossfade. |
| 1.5, then every 0.3 s | Each hero comes out, rank 1 first: dithers in at the portal's mouth in violet (0.35 s), then steps forward to a spot in front of it (0.45 s). | A shimmer and a boot on wet stone each. |
| 1.9 | The town answers clicks again. | |
| after the last hero is out | The portal shrinks sideways to a line, one moon-white flash, gone (0.35 s). | A deep soft thump and a breath of air. |
| just after | The run end card over the town (it waits to be clicked away, as today). | |
| last out + 2.5 | The walk home: rank 1 first, 0.3 s apart, slowly (slower than the townsfolk), round the front of the saint to the cathedral's steps, to the spots a new game starts them at. | Their quiet footsteps under the rain. |

The spec's own times (3.25 to 3.6 close, 3.7 card, walk at 3.2 + 2.5) are for four stand-in heroes; the build has three
friends in town, so the same numbers give the times in section 7.

## 3. Rules

- **Locks:** only the battle area and the side panel, 0 to 1.9 s (nothing there answers). Tab to Excel, the phone,
  the desk, her panel and every real-life prompt answer the whole time. Real life never pauses; Esc pauses as usual.
- **Unseen:** with Excel up, it plays on behind it; the run card waits as it does today.
- **The walk blocks nothing.** Clicking a shop, plot or service opens it as usual and the party keeps walking.
  **Only clicking the cathedral ends the walk:** the party is put at its spots and the cathedral's sequence runs as
  today. No click-to-skip anywhere else in the sequence.
- **Saving:** the walk is never saved; a load puts the party at its spots. The run is saved at the dark beat.
- **The night ending** or a still during the sequence: it finishes or snaps to its end state (banked, portal shut,
  party at its spots), never replays.
- **Bots** do not wait for the sequence (they call the arrival directly), so their runs are unchanged.

## 4. Numbers (`tuning.ts`)

`TP_FADE_DELAY` 0.2, `TP_FADE_OUT` 0.5, `TP_DARK` 0.4, `TP_FADE_IN` 0.8, `TP_OPEN` 0.4, `TP_OUT_AT` 0.4 (after the
fade in starts), `TP_OUT_GAP` 0.3, `TP_OUT_IN` 0.35, `TP_OUT` 0.8, `TP_CLOSE` 0.35, `TP_CLOSE_AFTER` 0.05 (after the
last hero is out), `TP_CARD_AFTER` 0.1, `TP_WAIT` 2.5, `TP_WALK_SEC` 8 (each friend's whole walk), `TP_WALK_GAP` 0.3,
`TP_MUSIC_OUT_SEC` 1.

## 5. Look

- **The portal:** an upright oval about twice a town hero's height, standing on the square in front of the saint
  (clear of the plinth and the walkers). Void rim, dusk, then a swirl of arcane violet and moon-white streaks turning
  (bands by angle and radius), a few motes rising, a dithered violet pool on the stones under it. Opening: grows from a
  narrow slit. Closing: narrows to a 1 px moon line, a one-frame flash, gone. It goes through the town's lighting like
  the town's other lights, and the rain draws over it.
- **Heroes coming out:** the town's party figures, drawn back to front by their feet. Dither-in: each pixel appears
  on an ordered threshold with a violet edge, then the figure steps forward with its walk.
- **Colours:** Moonwell 32 only; arcane violet is already the town portal's meaning. No gold (loot), no crimson
  (danger). No bell (the wipe's and the Wayside Shrine's).
- **Sound:** synthesised placeholders like the mockup's; the stock SFX plan will replace them.

## 6. Not in it

No change to banking, the floor map, the run card's content, the cathedral's sequence, the crowd or the town's
buildings. No walk-in in the dungeon. No new colours.

## 7. As built (0.215.0, #309)

- **Where:** rules `src/systems/townportal.ts` (the clock, the bank, the lock, the snaps), numbers in `tuning.ts` (`TP_*`),
  drawing in `render/page/isoframe.js` (`tpPortal`, `tpHero`, the TRIO's override), sounds `sfx.tp` in `ui/audio.ts`,
  music in `ui/music.ts`. The picture is a pure function of `n.tp.t` (game seconds from the click).
- **Who comes out:** the three friends (Mage, Rogue, Healer), in marching order. Dutch is the player and has no figure in the
  town (the steps hold three), so the timeline is the spec's with three heroes: last one out at 2.9 s, portal shut 3.3 s,
  run card 3.4 s, walk home from 5.4 s.
- **The portal's place:** the square, in front of the saint on the camera's side, clear of the plinth and the stalls.
- **The walk:** each friend goes by the crowd's own routing (round the plinth and stalls) to the steps' foot, then up to his
  spot; `TP_WALK_SEC` is the whole walk's length for each, so it is slow by construction.
- **Run card:** shows when the portal is shut (3.4 s) and stays until clicked, as today (#225). The spec's "2 s" was the old
  behaviour; flagged to Paweł.
- **Bots** call `returnToTown()` directly (instant), so the sims are byte for byte the same.
- **Rejected:** a walk-in on the dungeon side (the portal is only on the map); click-to-skip; saving the walk.
