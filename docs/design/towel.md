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
- **He is away.** The raid runs on, unheard: out of the room his PC is silent (#648, massage.md). No Noise, no visit, no phone, no dog while he is with her. If the party falls before she has it: "Go. They need you."

## In the weekend (`src/systems/towelweek.ts`)

- **It takes the place of the save's first towel request,** once a save. While she is owed it, no other towel request comes, from the shower either. After it, the requests are as in [her.md](her.md), by chance.
- **It comes at the end of the first weekend bath without a finished massage.** A bath with a finished massage has no towel request at all.

| Saturday's massage | The towel |
|---|---|
| Done | Sunday's bath, before the Eclipse |
| Left early, or the party fell | At the end of that same bath |
| Ignored (the wine) | She gets the wine herself, by way of his door as built, and gets back in the water. The towel at the end of it, about 30 game minutes later |
| Never got to ask | Sunday's bath, if he doesn't finish the massage in it |

- **The Eclipse's Sunday:** 20:15 to 21:05 as the massage, at most 21:13 if she has to wait for him. She wraps up what she is doing, and that bath is 30 s (`TOWEL_BATH_SEC`). With the bedroom massage still owed, the towel comes first, then the bedroom.
- **Then she gets ready for their night** (0.447.0, #633): with that bath out of the way nothing kept her from his door in the Eclipse, and Sunday's visits went up by a third. So the first thing she does once the Eclipse runs is the routine at the mirror, for a bath's length (`readyNow`, `herDressing`). Like the bath: no tease, no look at his door for a loud card. A full Noise bar still brings her.
- **When it fits:** as the massage (`rubFits`). Until then she stays in the water; past her bedtime she lets it go and asks another night. On another weekend night, no bath by 23:00: her next thing is the bath.
- **She asks through the door as built,** "Babe, towel!", with one answer. His answer starts the scene at once. The `towel` step is on this request; its box names no seconds.
- **It pays the towel's Goodwill** (15), given or teased, when he is back. No quiet hour.
- **Ignored:** as built (Mood 10, she comes by the door in her towel). She asks again at the next such bath. So she does if the party fell before she had it, and that costs nothing.
- **Once it is over it is in the save at once** (`bankNow`), so a reload in the same night doesn't bring it back.
- **After the splash he drips** in the webcam for 45 s (`TOWEL_DRIP_SEC`), fewer and fewer drops.
- A release without the pictures keeps the towel as it was.

## Where it is

Rules `src/systems/towel.ts`, words and places `src/data/towel.ts`, drawing `src/render/page/towel.js`, numbers `T.TOWEL_*`. Pictures by `tools/art/towel_pass.py`, sounds by `tools/sfx/towel.py`. Dev panel: Real life, "The towel".

## Against the page

One grid, so: the towel swings a whole pixel at a time, row by row (it reads as pixel art, no baked frames needed); the drops on his eyes are fewer and a little bigger; fades are dithered; no slight zoom while he pulls at her fist.
