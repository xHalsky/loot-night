# The lean as a search

The design chat's spec `claude/loot-night-lean-rooms.md` (2026-12-23), in short, with the build's notes. The spec has the picture prompts. The decisions log wins.

## Paweł decided (2026-12-23, 10:52 to 11:32)

- The zoom is fixed and close at all times. No wide view: a quick swipe over it showed where she is, and she was a jumble of pixels at that distance.
- The player has to scroll for a while to find her. The bedroom makes the flat longer.
- The flat gets a new picture, flat and low, straight from the front like the door visits, not bound to the real view from his door.
- The bathroom mirror is in front of her. The apartment looks European or American, never Japanese.

## The design chat's calls, for Paweł's review

- Four room pictures, dark wall slabs over the joins; she stands 379 px in every room; the order living room, kitchen, [start], bedroom, bathroom.
- **The control:** he pushes the mouse and the view scrolls that way until he nudges it back. A view tied to the mouse would stop at the screen's edge: the flat is about 7
  screens wide. Capped at 360 px a second, 35% of that while she is in the slit.
- Always starts on the dark wall in the middle; the first lean ever 420 px from her. Near her the view slides to her picture's height, never before.
- A shut door stands in for a room she is behind. 48 colours a room. The TV redrawn for this size. The four rooms with a gold tick replaced the stops 1 2 3; the minimap replaces them (her.md, The lean's minimap).
- The hall mirror is parked: it has no place in this view.

**Case against (given):** her panel names the room (no more, #583), so the search is mostly travel; a longer lean is longer without seeing the fight, which hits the player who barely plays
hardest; it redoes 0.406.0 and delays the playtest.

**Paweł decided (2026-12-23, 16:04):** her panel doesn't name the room. Her size is checked across every picture; lying on the bed she is never bigger than sitting on it. In the
sheet mask she sits on the cabinet.

## Her size

One size in every room: 379 px standing, and by her face 24 to 26 px from the eyes to the chin. A picture sized by anything else (her hair, her legs, the source's own
room) is checked against that and corrected (`FIT` in `tools/art/her_lean_pass.py`, `K` in `bath_flat_pass.py`, the 0.9 in `bed_pass.py`). 0.410.0, #583:

| Pictures | Were, against standing | Now |
|---|---|---|
| The couch's five | about 0.78 | x 1.28; the first, the second and spotted since 0.414.0 and 0.415.0 (#589, #590) are Paweł's, his own size and place; the second in front of the couch's back |
| The fakeout on the couch, both | about 0.84 | x 1.24; since 0.413.0 (#588) Paweł's two new pictures, his own size and place in the room (`tools/art/fake_couch_pass.py`) |
| Reading, all three | about 1.24 (bigger than sitting on the same bed) | x 0.8, further back on the bed: a little smaller than sitting |
| The bath, all three | about 1.2 | x 0.87 round her place on the rim |
| Yoga, sitting, and its tell | about 0.82 | x 1.1 (more would make her legs too long) |
| Yoga, the dog's tell | about 1.1 | x 0.95 |
| The kitchen's tiptoe | about 0.93 | x 1.04 (more would put her hand out of the room's picture) |
| Standing and warrior, the rest of the kitchen, the mirror, the mask, the call, lying and the bridge, asleep | right | unchanged |

The sheet mask: her thighs on the cabinet top's front edge, her feet off the floor (`LEAN_SPOT.mask` y 418).

## As built

- 0.407.0, #579: the patch as sent. `data/leanFlat.ts` (the rooms, her spots), `systems/lean.ts` (`leanPush`, `scroll`, `wantTop`), `render/leanRooms.ts`, `render/page/lean.js`.
- Her kitchen, sheet mask and mirror pictures are cut again from Paweł's full-size files at 379 px, so none is a shrunk copy.
- 0.408.0, #580 and #578: the bath's three pictures and the wine and candles on this bathroom. 0.409.0, #581: the bedroom ([lean-bedroom.md](lean-bedroom.md)).
- Checked: `test/leanflat.py`, `test/scripts/leanflat_stills.py` (every picture 1:1), Chrome at x2 and x3. In headless Firefox it works inside the window; leaving the window ends the lean there (#582, to check by hand). The feel: not judged.
