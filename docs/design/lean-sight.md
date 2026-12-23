# She notices him only while he sees her

(Her glances' timing and the bar's rates changed in 0.412.0, #586: her.md, She can see you.)

(Since 0.407.0 there is no drift, he looks for her himself: [lean-rooms.md](lean-rooms.md). The rule that she notices only while he sees her stays; `test/leanflat.py` checks it.)

The design chat's spec `claude/loot-night-lean-sight.md` (2026-12-22), copied here with the build's notes. The decisions log wins over this file.

## Paweł decided (2026-12-22, 23:25)

The lean's red bar rises when he looks straight at her, not at the room she is in. She starts to notice him only when he sees her.

## Found (0.399.1)

1. The bar never knew where he was looking: every 5 to 12 s she looks for 1.6 s, and it filled wherever he pointed.
2. On the couch his head drifted to the doorway (0.64 of the lean). At the starting slit she is in view there only from about 0.68 to 0.78.
3. The sheet mask and the mirror routine, without the hall mirror: the head drifted to 0.84, where there is nothing. She is at 0.34 to 0.46.

## The design chat's calls, for Paweł's review

- "Sees her" is what the slit really shows: at least 40 of her pixels this frame (`LEAN_SEE_PX`), with the couch, walls and door frame hiding
  her as drawn. It holds for every pose and slit width, and for his redraws.
- She still looks up in glances, with her tell first. The bar does not fill all the time he watches her.
- Off her: her next glance waits, the bar drains, the eye over the slit is shut. A tell or a look already begun runs out by itself.
- The drift ends on her (`LEAN_AIM`): yoga 0.55, couch 0.73, kitchen 0.1, mask and mirror routine 0.39 (0.84 with the hall mirror), bath 0.40.
- Monday's first tell (`lean3`) also waits until she is in the slit, so the step names something on screen.

**Case against:** flicking the view off her is a second way to dodge her look, besides letting go of the door. The lean gets a little safer.
**Not changed:** the glance timing, the bar's rates, the slit, the wheel, Focus, the tell pictures, what spotted costs. One full look at the
starting slit still spots him (`LEAN_SPOT_RATE` 0.45).

## As built (0.401.0, #566)

- The page counts her pixels as it draws (`LEAN_LAST.seen`), `leanSee()` tells the rules. No view (the sims, the rule tests): he sees her.
- A release's code-drawn stand-in is noticed too, and so is her reflection in the hall mirror, clear or fogged.
- `lean2` asks him to move the mouse, which takes him off her. If he lets go without looking back, `lean3` comes on his next lean and waits
  for him to let go: she doesn't spot him.
- Checked: `test/leansee.py`, `test/leanctl.py`, `test/lean.ts`.
