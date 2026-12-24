# The bedroom in the lean

The design chat's spec `claude/loot-night-lean-bedroom.md` (2026-12-23), in short, with the build's notes. The decisions log wins.

## Paweł decided (2026-12-23)

- The bedroom is in the lean: on the phone, reading, noticing, spotted, asleep. His `bedroom.jpeg`, the flat front view, is the room.
- Reading is seen straight from the foot end, no blanket, and she lies on the bed, not above it. The eight pictures are his picks.

## The design chat's calls, for Paweł's review

- **The call tells the time:** the first picture to the murmur, laughing with her knee up from the laugh to the goodbye.
- **Reading or the call, by the night:** the same slot, length and rules, a view-only pick on its own dice.
- **Reading's sounds:** pages, quicker and quicker; the book shutting is the end cue. No ring, voice or goodbye.
- **Asleep** is a whole picture that replaces the room. She can't notice him.
- The shut door stays only while a picture is missing, and in a release build.

**Flag (the design chat's):** the reading set shows her shorts straight on while she doesn't know she's watched. Inside the rule (`eye-candy.md`), but the most suggestive picture in the lean
and the likeliest to bring a rating question on Steam. Trousers in his redraw fix it with no change of pose.

## As built (0.409.0, #581)

- `bedroomPick(day, seed)` in `data/herSprites.ts` (the same way as `bedRoutine`), `bedReads()` and the stage table `read` in `systems/apartment.ts` and `data/herStages.ts`.
- She can glance at the door from the bedroom now, by the other rooms' rules. Where the pictures aren't in (a release, the sims), nothing changes: the door is shut, no glance.
- **On a reading night nothing says phone:** her panel reads "BOOK SHUT", her reply to a text is never "scrolling", the scene card says "reading in bed", no phone in her hand at the door, and her
  doorway in the webcam is lit by her lamp, not blue. On a call night her reply is never "reading".
- Her shadow on the duvet: the mask was not in the zip, so `tools/art/bed_pass.py` makes it from her outline (the bedroom's own pixels at 0.7, snapped to its colours).
- The page and the book are made of the CC0 cloth and leather recordings already in the repo. Placeholders.
- Search time at full push, the right way first: about 1 s for all three. The bedroom is next to where he starts, as the kitchen is.
