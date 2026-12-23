# The lean in the kitchen, and closer everywhere

(The closing in went in 0.407.0: the view is always close now, [lean-rooms.md](lean-rooms.md). The kitchen part stays.)

The design chat's spec `claude/loot-night-lean-closer.md` (2026-12-22 to 23), copied here with the build's notes. The decisions log wins over this file.

## Paweł decided

**2026-12-22, 23:38**
- The kitchen in the webcam's open door shows her new look, not the code-drawn her.
- No steam in the lean. The water is heard.
- Her noticing pictures in the kitchen need a version with no mug.

**2026-12-23, 00:48**
- The closer view is the normal view, at the right button's size (2.4 times), framed for each pose.
- The bedroom comes after this is built.
- Three new pictures: `kitchen_tell_no_mug`, `kitchen_spotted_new`, and `kitchen_2_new` (reaching), which replaces the old one.

## The design chat's calls, for Paweł's review

- **The kitchen:** the no-mug pair shows while she waits or reaches, the mug pair after the pour. She stands 25 px further right, so her face is in the slit.
- **The move:** the lean opens on the hallway and drifts to her as before. Then the view closes in, 0.3 s. Look away and it widens again.
- **Framing:** each pose has its own (`LEAN_FRAME`: where the view stops, and the height in the middle). The bridge is framed on her raised middle; when she
  notices, the view slides to her face. Her next pose is framed again only while he hasn't moved the mouse. The view never follows her to another room.
- **Spotted at yoga:** she stands up in the middle of the view, whichever pose she was in.
- **The mouse** is slower round her, by where he looks. The same way back brings him back to her.
- **The kitchen** keeps its size. The hall mirror keeps the wide view.
- **The right button** does nothing now. Its x1.5 on the red bar goes with it.
- One set of pictures: she is sampled down on the grid while the view closes in.

**Case against (given 2026-12-22):** it breaks the honest camera approved on 2026-11-24, and it delays the playtest.

## As built (0.405.0 #576, 0.406.0 #577)

- `T.LEAN_CLOSE`, `LEAN_CLOSE_SEC`, `LEAN_CLOSE_IN` / `_OUT` (how near her he must look), `LEAN_FRAME`; `n.lean.close` 0 wide to 1; `closeIn()` in `systems/lean.ts`.
- **Every picture is cut again from Paweł's own full-size files**, not the patch's stand-ins ([her-sprites.md](her-sprites.md), 0.406.0).
- The old Focus is out: its code, `LEAN_FOCUS_SPOT`, eight pictures, and the words about the right button in the "You are leaning in" card.
- **My calls, for Paweł's review:** the couch tell is cut from the couch by hand-set outlines; A2's bowl too.
- **Open:** the bath's wine glass and candles are still code-drawn and look crude this close (#578).
- **Next:** the bedroom (her phone call and her sleep show an empty hallway today). About 6 pictures: the room, the call (2), noticing, spotted, asleep.
- Checked in Chrome at x2 and x3. Firefox and the feel by hand: not checked.
