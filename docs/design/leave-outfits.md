# She leaves in what she wore

The design chat's spec `claude/loot-night-leave-outfits.md` (2026-12-23), copied here with the build's notes. The decisions log wins over this file.

## Paweł decided (2026-12-22)

- After "Made you look." she walks away in the pink tube top. Two more walk-aways: the towel, the black tank top.
- The towel visit gets a wet-haired, annoyed picture; it replaces the old one. A friendlier towel picture for the cuddle visit.
- On the couch fakeout's night she is at the door in the pink tube top, arms crossed.
- The tease fakeout's peek was too small and didn't read: bigger.

## The design chat's calls, for Paweł's review

- **The walk-away follows the pose she had at the door** (`LEAVE_WEAR`, `data/herSprites.ts`). No picture: the door shuts at once.
- **The tease fakeout ignored:** no walk-away. She only peeked.
- **The towel:** friendly for any visit straight from the shower or the bath. Annoyed for an ignored towel or wine request, and where she would
  pout, look hurt or suspicious (refused, a rude answer, a catch).
- **After a cuddle she is in the tee,** as in the cuddle's picture. A snack run after a shower: the tee and the plate.
- **The couch fakeout's night:** straight from the couch, to check on him (spotted too) or to chat, she is in the pink tube top the whole visit.
  A snack, a cuddle, the lap sit, the tease and bed stay as built. After a pass or a sweet answer she leaves with the pink walk-away; otherwise
  the door shuts at once, because that picture smiles.

No new poses, no change to visit rules or timing, no text about her clothes.

## Built

- **0.402.0 (#569):** the walk-aways, the two towel pictures, the tee after a cuddle, the pink tube top at the door. `test/herwear.py` checks every
  kind of visit from every room at x2 and x3 (door and leaving in one outfit), and plays the couch fakeout from the lean to the door.
- **0.402.1 (#570):** the kitchen bug. The kitchen's outfit is his hoodie, and `doorPose` read the hoodie as come to bed, so visits and snack runs
  from the kitchen showed her sleepy in the tank top. It reads the visit now; the plate and the tea show.
- **0.402.2 (#571):** the tease. The fakeout's peek is 1.5 times bigger (128 px), remade from Paweł's picture (`tools/art/peek_up_pass.py`), its cut
  edge on the door frame, her fingers over it: she leans into the room, so she is nearer. `tease_stretch` was a tenth too short, because her raised hands
  were counted in her height; it is enlarged from the sprite (x1.115, a little softer than the others) on a canvas 16 rows taller
  (`DOOR_POSE_UP`). Her bubble covers her hands while it is up. "Made you look." clears her old bubble (`visits.ts`, view only).

## Known gaps

- The full-screen caught pictures and the hallway pictures always show the tee (#573 for the caught ones).
- Art flags for the redraw: her head runs about 1/6 of her height in these pictures, against the rule's 1/7. She reads as an adult in all of them.
