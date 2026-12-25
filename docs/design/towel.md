# The towel (#629, #630)

Spec: `claude/loot-night-towel.md` in the Project (it wins). Approved by Paweł on 2026-12-25 as a playable page. Every picture is an AI placeholder, every sound a stand-in.

**ALLURE:** she asks with an open hand. Pull it away and she comes up out of the foam for it. Pull again and she wins with one fist, and he goes in head first.

## How it plays

- **She asks.** The towel hangs in front of him from its pinched corner. He holds it and drags; its end lags and swings.
- **Given** (75 px toward her hand): it wipes the screen white. The camera goes from her legs up to her face. "Eyes up here." "My hero.", or after one tease "That's what I thought."
- **Pulled away once** (67.5 px the other way): she is half out of the foam. "Seriously?" The towel swings back, and he can still give it.
- **Twice:** she has it. "Got you." After 1.5 s she yanks him in: foam, a second under water, then the same camera through the water on his eyes. "Nice try." "Now we both need a towel."
- **Her old line is gone at every cut.** No line sits on the wrong face.
- **No hand is drawn,** a ring cursor. The whole picture of her on the rim is never shown, and only what the camera passes over is baked.
- **Nobody gets stuck.** After 9 s she says her arm is tired, after 20 s she has it herself. A click that does nothing counts as 2 s of that wait. Esc gives it to her; Esc again goes back to the raid. So does a click once she has said her last line.
- **He is away.** The raid runs on and is heard low. No Noise, no visit, no phone, no dog while he is with her. If the party falls before she has it: "Go. They need you."

## Where it is

Rules `src/systems/towel.ts`, words and places `src/data/towel.ts`, drawing `src/render/page/towel.js`, numbers `T.TOWEL_*`. Pictures by `tools/art/towel_pass.py`, sounds by `tools/sfx/towel.py`. Dev panel: Real life, "The towel".

## Against the page

One grid, so: the towel swings a whole pixel at a time, row by row (it reads as pixel art, no baked frames needed); the drops on his eyes are fewer and a little bigger; fades are dithered; no slight zoom while he pulls at her fist.
