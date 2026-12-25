# The big teases

One big first-person picture of her a night, from Monday. Spec: `claude/loot-night-big-teases.md` (design chat, 2026-12-24). Built: Monday's opener (#600), Monday's goodnight photo (#601), the desk teases from Tuesday to Thursday (#602), Friday's clasp (#631) and come to bed (#603).

## Paweł decided (2026-12-24)

- The game needs far more suggestive moments, and the player sees it on day one. Small sprites in the doorway don't count.
- She asks for his hands, and she is the one who stops it. How far it goes: `eye-candy.md`.
- The eight pictures are his picks. Monday's goodnight photo is always sent.

Her lines, the numbers and the rules by night are the design chat's calls, for his review.

## Monday: the zip and the tee (0.420.0, the pictures 0.428.0)

The first scene after New game, before the couch, at 19:58 in the bedroom. It is part of the opener: banked with it, skipped by Skip intro and by the bots.

1. **The zip.** "I've been in this thing since eight." (She asked in the hallway, just before: [intro.md](intro.md), 0.432.0.) After a click, Space or Enter, or his hand on it, the pull blinks gold. He drags it down. At her waist it catches for 0.7 s: "Careful." It stays there till he pulls again.
   On that pull her strap slips off, one quick beat, and the zip runs on under his hand to its end below her hips, her black briefs showing: "That's far enough. The rest is after nine."
2. **The tee.** The picture goes dark and comes back: she is pulling the tee on, the dress on the bed. "Stop staring. Couch." One click, and the couch fades up as before.

- No timer: the zip waits. It never goes back up. The pull follows the hand at 170 px a second at most, so a flick can't tear it open.
- A click on the pull moves it one notch (an eighth of the way), and so do Space and Enter once her line is typed.
- The picture fills the screen inside the couch scene's frame (#607): the dotted plum round it, the stitched border, the heart crest, the place's plate, no cards. Her words sit in
  a small paper window at the top right, over the curtain. They never cover her. Her TV starts with the couch.
- Rules `src/systems/zip.ts`, run by the opener (`prologue.ts`); the view `render/prologueView.ts`; the drawing `render/page/tease.js`; the numbers `ZIP_*` in `tuning.ts`; the lines `src/data/teases.ts`.
- No picture (a release build): the opener starts on the couch.

**How the zip is drawn.** Three pictures and a pull, 1:1 on the grid (606 x 330 inside the frame), in one set of 48 colours: closed, open to her waist, open to the end with the strap off. Outside her dress all three are the same bytes, so the
room never flickers. To her waist: inside the opening the waist picture shows, outside it the closed one; the opening is a V that fills out, with the waist picture's own teeth along it. After the slip the last picture is under it as it is, 1:1; only its two rows of teeth stand closer
together, so that they meet at the pull, with the closed dress outside them. `T.ZIP_LAST` 0 makes her waist the end, with no catch: the fallback if testers find the last picture too much.

**The last picture** is Paweł's `zip_open_zoomed_out_safe` (2026-12-24, 14:25), whole and untouched. It replaces the one of 14:02, which showed her bare bottom and never went in; 0.426.0 had a stand-in.

**For the redraw.** Closed, waist and end, same pose, same everything else. `tools/art/tease_pass.py zip` cuts the pull out, finds the track, the edges and the rows it stops on, and writes `src/data/zipPath.gen.ts`.
The bedroom has to be one room across the zip, come to bed and the lean.

**The sound** (#606). Paweł, 2026-12-24: one sound for every step, its pitch changing with the way down, right for a fast pull and for little ones. The sound is his own `clack.mp3` (15:09), a small tick and the clack 46 ms after
it. A step on its own is the whole of it; the steps of a pull that runs come closer together than its two hits, so they are the clack alone (`T.ZIP_WHOLE_SEC`; my call). 32 steps (`T.ZIP_STEPS`) on the audio clock, about 35 a second at
most, so a fast pull stays even. The pitch climbs (`T.ZIP_PITCH`; my call: up reads as getting there). The catch and the stop are the same clack, lower (`tools/sfx/zip.py`). It is from freesound.org; which sound and its licence are to be confirmed before it ships.

**Rejected.** One recording cut into 60 ms pieces set off by the pull (0.420.0): it sounded like a toy. Whole recorded pulls, or one whose tone follows the hand (0.422.0): their own speed is heard, too fast for a slow hand. A click from the zipper Paweł sent with a built ring under it (0.423.0): thin. Clacks with a thump under them, a latch, a wood block or a bolt (0.426.0), and three dry clicks (0.428.0), all built from free recordings: not the sound he had in his head. A dissolve from the zip to the tee: two of her in one picture, and she changes clothes there. Her words in the big window at the bottom: it covers the zip's last third.

## Monday: the goodnight photo (0.421.0)

- As she goes to bed on a Monday she always sends it, whatever her Mood: "Your side's cold." With her Mood red: "Still mad. Your side's cold anyway." A replayed Monday, and week two's, sends it again.
- It never unsends, not after 60 s and not with the night. The first look pays Goodwill, as any photo of hers.
- The `phone` step and his `selfie` thought don't look at her Mood. Like every step they come once a player: if Monday's earlier photo taught the phone, her goodnight text only buzzes.
- The bubble's crop is 1:1 from the photo: her face, one shoulder and its strap, so it never reads as undressed. `SELFIE_ART.goodnight` in `src/data/sceneArt.ts`; the picture `goodnight_bed` (180 x 240, 48 colours).
- Without the picture (a release build): the code-drawn duvet selfie with the same words.
- **The other nights she goes to bed (Friday to Sunday in week one):** "night night" and the photo with his pillow (`pillow`, `goodnight_pillow`; 0.427.0), or "night" alone when her Mood is red. The duvet photo stays for her late "its cold" texts.

## Tuesday to Thursday: the desk teases (0.424.0)

In the middle of a normal fight she is suddenly at his desk, over the whole screen, in the couch scene's frame. One shared system, three hands:

| Night | She says | He does | Breaks | All the way |
|---|---|---|---|---|
| Tue | "Looking for this?", "Come and get it." | His pointer is gone. He pulls the mouse down three times, each pull a closer framing | 8 s without a pull: "Fine. Raid, then." | "You only had to ask." The pointer is back |
| Wed | "Hold still." | Holds the mouse still for 5 s while she comes closer, three framings | Moving it: "Missed your chance." | The picture goes dark, a kiss. "Now you can't focus. Good." |
| Thu | "They're cold. Fix it." | Holds the button on her knee for 5 s (a ring there blinks gold, then fills pink) | Letting go, or 8 s without a hand: "Still cold." | "Higher and you're logging off." |

- **When:** once a save each, from 20:20, at the first moment that fits (`teaseFits`): a pack with a good part of its HP left, the game in front, nothing asking for him. Never in a boss fight, on a wind-up, while a rare drop is held, over a step, a window,
  a visit, the phone, Excel or Goblin Fuel, never while she sleeps. If nothing fits by 21:30 it comes later that night.
- **All the way** her Mood is 10 better. **Broken off or left alone** he is back in the raid at once and nothing is lost. Never a catch, no Noise.
- **Under her** the raid runs on, lower (`TEASE_AOJ_VOL`). The skill keys and Space work. Esc breaks it off; Tab does too and goes to Excel. The rest of the flat holds: no visit, no phone, no dog. The drops wait on the floor.
- "Closer" is a new cut of the full-size picture (`tease_pass.py desk`), never a zoom of the small one. It jumps there, with a soft step: a dissolve shows two of her faces at once.
- Rules `src/systems/desktease.ts`, view `render/deskTeaseView.ts`, drawing `render/page/tease.js`, lines `src/data/teases.ts`, numbers `TEASE_*`. No picture (a release): that night has none.

My calls, for Paweł's review: a click is a pull too on Tuesday (a hand at the desk's edge can't pull further); a small nudge is still on Wednesday; the drops wait; if the party falls or a boss fight starts under her she lets him go without a word.

**Measured** (10 seeds, 5 nights each, with and without): the good bot (plays them) keeps its depth (8.9), wipes (0.2 a night) and catches (0), her Mood ends 1.3 better. The idle bot (ignores her): depth and catches the same.

## Friday: the clasp, "Unhook me?" (0.446.0, #631)

Spec: `claude/loot-night-clasp.md` in the Project (it wins). Approved by Paweł on 2026-12-25 as a playable page. The fourth desk tease, under the same rules as the three above: from 20:20, once a save, Mood 10, nothing lost by leaving, 21:00 at the earliest after a night in bed on time.

**ALLURE:** she sits down between him and the raid and asks for his hands. He is all thumbs, she laughs at him over her shoulder, and when it opens it lands on his face.

- **"I was trying things on. Now I'm stuck." "Unhook me? It's caught."** The camera goes in on her back, her face in the massage's box.
- **Two hooks.** Hold the clasp, push it in (23 px, a tick: it is slack), then lift (26 px). A gold ghost ring shows the move after a moment of nothing.
- **Letting go early** never opens one and always snaps it back: her "ow" and one of four lines.
- **The first hook always catches again,** 0.75 s later, once. "Babe. You just closed it." Then it stays out: "Ooh. One."
- **The second:** the band springs apart, the camera goes back. "Only took you a year." It lands on his face, black lace over a blur. He holds it and pulls it off (115 px). She is in his T-shirt, the same camera: "Too slow." "Can I have that back?"
- **Nobody gets stuck.** After three slips the way is 0.55 as long (never shown). After 11 s of nothing "Need a tutorial?", after 24 s "Watch and learn." and she does it. The lace falls off after 9 s. A click that does nothing counts as 2 s; a click or Enter moves her lines on. With nobody at the mouse it takes about 50 s.
- **It pays** as she says her last line, whoever undid it. Esc before that: "Fine. I'll sleep in it." The party down or a boss fight: she lets him go without a word.
- Rules `src/systems/clasp.ts` (ticked by `desktease.ts`), words and places `src/data/clasp.ts`, drawing `render/page/clasp.js`, numbers `T.CLASP_*`. Pictures by `tools/art/clasp_pass.py`, sounds by `tools/sfx/clasp.py`.
- **How the band moves:** its two ends are cut out at twice the grid. Every grid pixel asks where on the band it lies, so the lean has no steps and nothing tears; no baked frames were needed. The lace is 1:1 and only whole rows of it move, so its net stands still.
- Without the pictures (a release) Friday has no desk tease.

## Friday: come to bed (0.425.0)

- At her come to bed visit, once he has looked at her for 1.5 s, her picture fills the screen: she holds the duvet open on his side. Her built question and "Coming, babe" sit on it, in the desk's own dialogue window.
- The visit's rules don't change: the Goodwill for looking, her asking again, the pout and its price, and what "Coming, babe" does are as built. Seeded sims byte for byte the same.
- While it is up he is looking at her, wherever his pointer is. **My call:** the look waits 5 s under it (`BED_PIC_SEC`), so there is time to see her and to choose. It pays nothing extra.
- A press beside the answer, or Esc, puts it away: back to the raid, and she still stands in the doorway. Looked to the end she smiles: "Don't be long."
- It counts as the `tease` and `comebed` steps' moment, so no step is drawn over it. It comes at every come to bed visit, not only on Friday.
- Without the picture (a release) the visit is the built one. `bedPicUp` in `src/systems/visits.ts`, the view in `render/deskTeaseView.ts`.
