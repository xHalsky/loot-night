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
