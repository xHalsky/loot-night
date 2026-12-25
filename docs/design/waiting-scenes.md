# The scenes that wait for a night

Three scenes of his hands with Jessie that nothing in the game starts yet: take my picture (#634), the tights (#635), the lotion (#636). Paweł gives them nights after the playtest. Spec: `claude/loot-night-lotion-photos-tights.md`.

- **Only the dev panel starts them:** Real life, "Waiting for a night". No night, no trigger, no pay, no Mood, no Goodwill, nothing saved. The raid runs on by itself and is heard low, and her side of the flat holds, as in the towel. If the party falls, the scene goes on: there is no night's rule for it yet.
- **A release build has none of it.** The code is in `src/hands` and `src/render/hands`, the pictures and sounds in `src/assets/hands`, the numbers in `HANDS` (`tuning.ts`), the list of placeholders in `config/handArt.ts`. `vite.config.ts` leaves all of them out in release mode; `python3 test/hands.py release` looks for traces.
- **What they share** (`src/hands/shell.ts`): one scene at a time, her lines, the cuts, her last word (3.2 s, or a click), Esc back to the raid at any time. The mouse only.
- **Drawn as the massage, the towel and the clasp:** 1:1 on the grid, in one set of 48 colours a scene, what lies over it in her 16.

## Take my picture

- **His mouse is a phone.** The room outside its screen is a third darker; the screen is the picture itself, 118 x 176. It follows his hand a little late.
- **A click takes what is really in the frame** (`photoJudge`, boxes in `PHOTO_POSE` and `PHOTO_THINGS`): half a face, her chest, her knees, the lamp, the mug, the butterflies, the window, the duvet, the blanket each have an answer.
- **A good one** has her whole face and at most 22 px of her hair cut off. It moves her to the next pose, behind a flash. Four bad ones move on too.
- **"My turn!"** She takes the phone. His last five shots come up as polaroids, then one of him: the webcam's own him in his chair, with a silly open mouth. "Yours is my favourite."
- **Nobody gets stuck:** 11 s of nothing and she reminds him, at the second she takes it herself. Left alone it ends in about 80 s.

**Against the page:** the polaroids are laid down turned by whole pixels, not scaled up as they land, and the one of him is as big as the others (one grid). The screen has no sway.

## The tights

- **He holds her toes (the gold ring) and pulls, any way he likes.** The tights peel behind a hem from her hips to her toes, the faster the harder he pulls.
- **They stick twice,** at her knees and at her heels (30% and 62%), until he pulls more than 132 px for about 0.75 s. "Those are my knees. Harder." "Heels. Always the heels."
- **Let go after more than 65 px** and they snap back in his face: a crumpled cloth nobody can name, over most of the screen, that sticks for a moment and slides off. She laughs. They never go back over a place they are past.
- **The last pull:** they fly off with him. Black, a thud, stars. He gets back up. "You okay down there?" "Freedom.": all her toes spread, then a wiggle foot by foot. "You can keep those."
- **The stretched cloth** is her own tights' texture between two curved sides for each foot. Every grid pixel asks which thread it is on, so there are no steps and no baked frames. On her toes it fades into the tights by dither, never into the room.
- **Nobody gets stuck:** left alone, the third reminder takes them off. About 40 s.

**Against the page:** he leans in by up to 3 whole pixels, not by a zoom; he gets back up by a slide alone; the end of the cloth is dithered, not see-through.
