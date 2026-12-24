# The foot massage and the wine

Spec: `claude/loot-night-massage.md` in the claude.ai Project. The approved reference is the prototype in Paweł's massage.zip.

**Allure:** she asks for his hands and answers every touch in the same second: her face, her toes, her voice. The peak is the long stretch with her eyes closed. The joke is on him.

**Paweł decided** (2026-12-24): the whole prototype, its look, timing, lines and endings. Two scenes, one set of mechanics. No hand is drawn: the pointer is a ring, and a pink one fills round it only on a sore spot. The game never shows where a spot is. The dent and the drag stay on the one sole he rubs. The long stretch comes once.

## How it plays (`src/systems/massage.ts`, places and lines `src/data/massage.ts`, numbers `T.RUB_*`)

- She asks; a press goes to her. Then he holds the button and rubs.
- Three sore spots, picked by its own dice: two on the soles, one on a toe, never close together, in the bedroom never all on one foot.
- Near one her eyes close and she says "Close...". On it she melts, her toes curl and the pink ring fills in 3.1 s. In the bedroom, on a sore toe, the other foot curls: toes he holds can't.
- Pressing 1.7 s without moving: "Ow!", half of an unfinished spot is lost. Brushing, scrubbing or toes that aren't sore: tickled. Three tickles: a cushion. None of it ends the scene.
- After 4.5 s of cold rubbing she says where: "Higher.", "Other foot."
- The third spot: the long stretch, "Mm. Five more minutes...", asleep, "dutch??".
- 12 s without a touch: "Fine. Go play." The party falls: "Go. They need you." Esc leaves. Nothing is lost.
- The raid runs on by itself, heard low (`isAway`); the flat holds, no Noise, no visit.

## The wine and the bath (#622)

- "Babe, bring my wine?", her open hand, and one answer: "Here you go." Esc, Space and Enter give it too: it can't be skipped once he stands there.
- She holds the glass, "Mm. Thank you.", "Since you're here...". Her foot comes up out of the foam, the glass stands on the rim.
- One foot. On a sore toe the toes curl in waves, and the spot goes with the toe.
- Three tickles, and the end: foam in his face. "You've got something on your face."
- A release without the pictures keeps the wine as it was.

## How it is drawn (`src/render/page/massage.js`, `src/render/massageView.ts`)

- In the zip's frame, 1:1. Three sets of 48 colours a scene: her feet, her face, the big pictures. The dent, the blushes and the glow are worked out in full colour and put back into her feet's own 48.
- The way in samples the big picture for every grid pixel, so no pixel is ever bigger than another.
- Against the prototype: she breathes by one whole pixel instead of a slow zoom, her lean-in at the stretch has three baked steps, and short fades are dithered. Same moments, whole pixels.
- What she covers is drawn once a second.
- `tools/art/massage_pass.py` bakes the pictures, `tools/sfx/massage.py` the sounds (her voice from her murmur's own throat; the cushion, the foam and the glass are CC0 recordings).
- Every picture is an AI placeholder. A release without them skips the scene.

`test/massage.ts` plays the prototype's own recorded hands (`test/data/massage_trace.json`) and wants the same pose, face and line at the same moment. `test/massage.py` checks the picture in Chrome and Firefox.
