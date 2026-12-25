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

## How it is drawn (`src/render/page/bed.js`, `src/render/bedLadderView.ts`)

- In the zip's frame, 1:1. Three sets of 48 colours: the lamp, the moonlight, the morning.
- The cloth is bent per pixel: every grid pixel looks up where its cloth came from and takes the nearest of the picture's own colours. About 3 ms a frame, so the baked frames the spec keeps as a fallback were not needed.
- Against the page: she isn't drawn nearer while she strains (the bend and a one-pixel shake carry it), fades are dithered, the gold rings have a dark edge so they read on the lit wall, her lines type with her blips.
- `tools/art/bed_ladder_pass.py` bakes the pictures, `tools/sfx/bed.py` the sounds (synthesised stand-ins).
- Every picture is an AI placeholder. A release without them shows no scene.

`test/bedladder.ts` holds the rules, `test/bedladder.py` the picture in Chrome and Firefox.
