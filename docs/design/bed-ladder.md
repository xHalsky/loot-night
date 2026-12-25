# The bed ladder: the night ends in bed with her

Spec: `claude/loot-night-bed-ladder.md` (design chat, 2026-12-25). The page and all pictures approved by Paweł, 2026-12-25 01:49. The earlier he comes, the more awake she is.

## The scenes (#625; `src/systems/bedLadder.ts`, lines and places `src/data/bedLadder.ts`, numbers `T.BED_*`)

- **With her.** Her hair over her face. He holds and brushes: the lock swings back in 15 frames, up and away faster, and stays where he leaves it. Her second eye finds him: "Hi." "Your hands are freezing." "Lamp." A gold ring blinks on the lamp, a click puts it out, he leans in, a kiss is heard, she sleeps.
- **Late.** Moonlight from the first picture. She has the whole duvet. He pulls its corner; past 31 px she fights back with both fists and her shoulders: "Mine!" Letting go snaps it back: "Ha. Weak." 2.4 s of pulling in all and she comes with it: "...fine. Ours."
- **Very late.** She mumbles in her sleep: "...did it drop?"
- **The morning after the first two.** Asleep on his chest, two lines of hers.
- No hand is drawn: the massage's ring pointer. The normal pointer for the lamp.
- **Nobody gets stuck.** After 12 s without touching her hair she blows it away; after 12 s at the lamp she reaches over herself; after 12 s without pulling, or the third time he lets go, she gives up. A click that does nothing counts as 2 s of that, so a player who only clicks is through in about 10 s. Never shown as easing.
- A click moves her line on. Esc ends the scene. Space and Enter work too (they put the lamp out).
- Gold labels after 1.6 s the first time in a save, later only after 4 s of doing nothing. No line the same two nights in a row.
- Everything under it waits. Its dice are its own.

## Coming to bed, and what it pays (#626; `src/systems/bedNight.ts`)

He comes to bed with Sleep, with "Coming, babe", or when Monday ends by itself at 01:00.

| Rung | When | Scene | It pays |
|---|---|---|---|
| 1, with her | until 30 minutes after her bedtime: 00:30, on Saturday and Sunday 01:30 | hair, lamp, kiss | the next night no visit from 20:00 to 21:00 |
| 2, late | after that, until 03:00 | the duvet | half the sleep debt of this night, rounded up (`BED_LATE_DEBT`) |
| 3, very late | after 03:00 | she mumbles | as before |

- The run is settled and the pay booked first. Then the scene; its last picture, her asleep, stays up and the night's end comes in beside her (#643, [night.md](night.md)); then the morning.
- It pays for coming to bed, not for the scene: Esc pays the same.
- Her Mood red: she is on the couch, no scene and no pay. "Coming, babe" is always good.
- Unplugged, dawn, and out cold after the 4th can: none, as before.
- **Why half:** with none, a bot in bed at 02:00 every night had no sleep debt all week (12.4 on average before; halved, 7.3), so nobody paid for 01:00 to 03:00 any more. That was the spec's own condition for halving it.
- **Why the whole hour:** with a bot in bed in time every night, visits fell by 9% over the week; the spec's limit was 25%. Tuesday alone fell from 3.8 to 2.4.
- **The quiet hour** is about her visits only. Her text at 20:00: "Slept so well. You won't hear from me till nine." The status row shows "Quiet evening" until 21:00. The visit a night's step is waiting for keeps its turn and comes after 21:00. The phone, the dog, her texts and Excel go on.
- The big desk tease waits until 21:00. The massage behind it waits 40 minutes longer too.
- A night unplugged is played again and keeps its quiet hour. A reload keeps it.
- **The morning after 1 and 2** is `chest` in place of the green and the yellow one: the picture alone with her two lines, then the summary over it. The first pair always comes first, the duvet's pair only after the duvet, each once before any comes again.
- **Her Noise panel** says "She's busy for now" while nobody comes, after a massage too (#627).
- A release without the pictures shows no scene and the old mornings. The pay stays.

## How it is drawn (`src/render/page/bed.js`, `src/render/bedLadderView.ts`)

- In the zip's frame, 1:1. Three sets of 48 colours: the lamp, the moonlight, the morning.
- The cloth is bent per pixel: every grid pixel looks up where its cloth came from and takes the nearest of the picture's own colours. About 3 ms a frame, so the baked frames the spec keeps as a fallback were not needed.
- Against the page: she isn't drawn nearer while she strains (the bend and a one-pixel shake carry it), fades are dithered, the gold rings have a dark edge so they read on the lit wall, her lines type with her blips.
- `tools/art/bed_ladder_pass.py` bakes the pictures, `tools/sfx/bed.py` the sounds (synthesised stand-ins).
- Every picture is an AI placeholder. A release without them shows no scene.

`test/bedladder.ts` and `test/bednight.ts` hold the rules, `test/bednight.py` a real night's end in Chrome, `test/bedladder.py` the picture in Chrome and Firefox.
