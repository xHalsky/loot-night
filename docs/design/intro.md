# The intro: she comes home (0.432.0, #615)

The first thing a new game shows, before Monday's zip ([big-teases.md](big-teases.md)). Spec: `claude/loot-night-intro.md`.

**Paweł decided (2026-12-24).** The zip right after New game needed an ease-in, and it may take its time. The order: sound first, the hallway as she takes off her last heel, then she stands up and asks for help with her
dress, then the bedroom with the zip closed and one line, then the zip. Both pictures as sent.

| Beat | On screen | Sound | Her line |
|---|---|---|---|
| 1 | Black, "Monday, 19:50" | the title's theme goes quiet; keys, the door opens and shuts, a bag, a heel falls | "Babe? I'm home." |
| 2 | `intro_shoes` | | "Never let me buy these again." |
| 3 | a short dip through dark, `intro_ask` | the second heel in the dark, her coat sliding | "Help me out of this dress?" |
| 4 | a longer dark, the bedroom, the zip closed | her bare feet on wood; the pad starts with the bedroom | "I've been in this thing since eight." |
| 5 | the zipper blinks gold | as built | as built |

- **The black runs by itself:** a second of quiet, then 4.3 s from the first key. A click goes to the hallway. From there every line waits for a click, Space or Enter. A press in the dark does nothing, so no picture is ever skipped.
- **In the bedroom** his hand on the pull is as good as a click.
- **Once a player,** banked with the opener. Skip intro ends it, its sound too. The bots and sims never see it. A release without the pictures starts on the couch.
- **Three black beats** to pick from by ear (dev panel, Real life): A, one real take of a key, a lock and a door; B, keys, lock, hinge, door; C, she walks in, in heels. `T.INTRO_HOME` is the one a new game plays (B now).
- **Real CC0 recordings only** (`tools/sfx/intro/SOURCES.md`). The door is off to the left and dull, the heel close.
- The pictures are cropped as the build crops the zip's (its top 28 rows of 1449 off), so she stands in the same place in the hallway and the bedroom. One set of 48 colours for the two.

Rules `src/systems/intro.ts`, view `introView` in `src/render/prologueView.ts`, drawing `src/render/page/tease.js` (`black`), numbers `T.INTRO_*`.

## The den (0.433.0, #617)

Between the couch and the desk: his room from the doorway, the PC glowing like a promised land. No words. Spec §3b; the approved mock is `intro_den_mock.mp4` in the design chat's den.zip.

**Paweł decided.** One picture. The light and the sparkles are animated in code, as the mock: light, halo, length and sound. One white feather starts to fall at 4 s, lands in the middle of the seat and blows away to the
right in pieces, like a dandelion. His choir and his harp play together; the choir fades out after a while.

- **The light** (`src/render/page/den.js`) sits on a plate with the painted beams taken out. It dims at 9 to 13 s, and the room stays, dark, until a click, Space or Enter. A press works from 0.35 s on: the harp and the choir
  are out in 0.3 s, his chair creaks, the desk comes in.
- **Cost:** about 4 ms a frame. It is drawn 30 times a second, the light at 15, as the mock. 60 fps at x2 in Chrome and Firefox; at x3 the same as the couch's still picture.
- **Sound:** the fan (a real one, CC0) with the picture, the harp at 0.6 s, the choir at 0.75 s, gone at 13 s. Her TV as at the desk. The fan goes on at the desk, which has none, until the game's own first sound.
- **Unconfirmed licences:** the harp and the choir (`UNCONFIRMED_SOUNDS`, `src/config/placeholders.ts`). A release build is refused while either has no file in `own/`, and never carries their bytes.
- Once a player, with the opener. Skip intro, the bots and the sims skip it, and so does a release without the picture.
- `tools/art/den_pass.py` bakes the plate, the mask, the 64 colours, the dust and the sparkles from the mock's own reference; `tools/sfx/den.py` the sounds.
