# Her on the couch, and the cuddle (0.431.0, #613)

Monday's opener, every evening from Tuesday on, and the cuddle break. Pictures only: lines, rules, the cuddle's window and its place are in [evenings.md](evenings.md) and [her.md](her.md).

**Paweł decided (2026-12-24).** The old couch pictures are out: she read as too young there, which breaks the adult rule. The new ones go in exactly as sent, no repainting. In the cuddle she never looks into the
camera: with her eyes open she looks at him. He is seen only up to his chin and his skin is black, as in his dark room. That is the joke, not a mistake.

**The design chat's calls.** The camera is closer (her face is about 42 px wide). `couch_default` also plays neutral. One set of colours a group.

| Slot | Picture |
|---|---|
| smile, neutral | `couch_default` |
| smirk (the opener's line 4b too) | `couch_smirk` |
| laughing, sleepy, teasing, tired, upset | `couch_laugh`, `couch_sleepy`, `couch_teasing`, `couch_tired`, `couch_upset` |
| her card's face, 40 x 40 | `couch_portrait`: x 1070, y 60, 700 x 700 of `couch_default` |
| the cuddle: off her breath, on it, too fast or pulling away, a pass | `cuddle_smile`, `cuddle_eyes_closed`, `cuddle_annoyed`, `cuddle_sleepy` |

`couch_eyes_closed` has no line yet: only its source is kept (`tools/art/couch_src/`).

**As built.** `tools/art/couch_pass.py`: the couch 410 x 242, the cuddle 492 x 360, 48 colours a group. Her blush, the lamp's light and his fingers on her tee hold with the shared set, so 48 a picture wasn't needed.
Outside a box round her head (160..290 x 8..146) every couch face is `couch_default`'s own pixels: his files differ there only by JPEG noise, and this way the 0.3 s dissolve changes only her face.
In the cuddle her arm and head move between the pictures; with the hard cuts that is fine. The slots: `COUCH_ART`, `COUCH_FACE`, `CUDDLE_ART` in `src/data/sceneArt.ts`. AI placeholders: a release carries none; teasing falls
back to the smirk, the rest to the default, which need his own art before a release builds.

**Not part of it:** the mornings, the polaroids, the lap sit and her lean-in questions, from the same weeks.
