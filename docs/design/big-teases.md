# The big teases

One big first-person picture of her a night, from Monday. Spec: `claude/loot-night-big-teases.md` (design chat, 2026-12-24). Built so far: Monday's opener (#600) and Monday's goodnight photo (#601).

## Paweł decided (2026-12-24)

- The game needs far more suggestive moments, and the player sees it on day one. Small sprites in the doorway don't count.
- She asks for his hands, and she is the one who stops it. Always clothed.
- The eight pictures are his picks. Monday's goodnight photo is always sent.

Her lines, the numbers and the rules by night are the design chat's calls, for his review.

## Monday: the zip and the tee (0.420.0)

The first scene after New game, before the couch, at 19:58 in the bedroom. It is part of the opener: banked with it, skipped by Skip intro and by the bots.

1. **The zip.** "Unzip me? I've been in this thing since eight." Once she has said it the pull blinks gold. He drags it down. Halfway it catches for 0.7 s: "Careful." At the
   small of her back it stops, his hand still on it, and the strap slips off her shoulder: "That's far enough. The rest is after nine."
2. **The tee.** The picture goes dark and comes back: she is pulling the tee on, the dress on the bed. "Stop staring. Couch." One click, and the couch fades up as before.

- No timer: the zip waits. It never goes back up. The pull follows the hand at 170 px a second at most, so a flick can't tear it open.
- A click on the pull moves it one notch (an eighth of the way), and so do Space and Enter once her line is typed.
- The picture fills the screen inside the couch scene's frame (#607): the dotted plum round it, the stitched border, the heart crest, the place's plate, no cards. Her words sit in
  a small paper window at the top right, over the curtain. They never cover her. Her TV starts with the couch.
- Rules `src/systems/zip.ts`, run by the opener (`prologue.ts`); the view `render/prologueView.ts`; the drawing `render/page/tease.js`; the numbers `ZIP_*` in `tuning.ts`; the lines `src/data/teases.ts`.
- No picture (a release build): the opener starts on the couch.

**How the zip is drawn.** Two pictures, a pull and a strip of teeth, 1:1 on the grid (606 x 330 inside the frame), in one set of 48 colours. Inside the opening the open picture shows, outside it the closed one. The
opening is a V that fills out as the pull goes down, never past her back in the open picture; along it run the open picture's own teeth and fold (5 px, mirrored on the left). Nothing is scaled, no colour is mixed.
Outside her dress the two files are the same bytes, so the room never flickers. The dress stays on her shoulders until the stop; there the open picture takes over whole (Paweł's second one, #608).

**For the redraw.** The dress closed and the dress open, same pose, same everything else. `tools/art/tease_pass.py` cuts the pull and the teeth out, finds the track, the edges and the row it ends on, and writes `src/data/zipPath.gen.ts`.
The bedroom has to be one room across the zip, come to bed and the lean.

**The sound** (#606). Paweł, 2026-12-24: a metallic clack for every step, its pitch changing with the way down, so it is right for a fast pull and for little ones. 32 steps (`T.ZIP_STEPS`), one clack each, on the audio
clock, so a fast pull stays even (about 34 a second at most). The pitch climbs an octave from the first step to the stop (`T.ZIP_PITCH`; my call: up reads as getting there; the dev panel also plays it falling). The catch is
two dull ones. The stop is the same clack, heavy, and it rings out where the climb ended. The click is cut from the zipper Paweł sent (`tools/sfx/pawel/zipper.mp3`), the ring under it is built (`tools/sfx/zip.py`).

**Rejected.** One recording cut into 60 ms pieces set off by the pull (0.420.0): it sounded like a toy. Whole recorded pulls, or one whose tone follows the hand (0.422.0): their own speed is heard, too fast for a slow hand. A dissolve from the zip to the tee: two of her in one picture, and she changes clothes there. Her words in the big window at the bottom: it covers the zip's last third.

## Monday: the goodnight photo (0.421.0)

- As she goes to bed on a Monday she always sends it, whatever her Mood: "Your side's cold." With her Mood red: "Still mad. Your side's cold anyway." A replayed Monday, and week two's, sends it again.
- It never unsends, not after 60 s and not with the night. The first look pays Goodwill, as any photo of hers.
- The `phone` step and his `selfie` thought don't look at her Mood. Like every step they come once a player: if Monday's earlier photo taught the phone, her goodnight text only buzzes.
- The bubble's crop is 1:1 from the photo: her face, one shoulder and its strap, so it never reads as undressed. `SELFIE_ART.goodnight` in `src/data/sceneArt.ts`; the picture `goodnight_bed` (180 x 240, 48 colours).
- Without the picture (a release build): the code-drawn duvet selfie with the same words.
- **The other nights she goes to bed (Friday to Sunday in week one):** "night night" and the duvet selfie (Paweł's new one, on her side in the grey tee, 0.423.1), or "night" alone when her Mood is red.
