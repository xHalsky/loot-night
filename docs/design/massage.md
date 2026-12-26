# The foot massage and the wine

Spec: `claude/loot-night-massage.md` in the claude.ai Project. The approved reference is the prototype in Paweł's massage.zip.

**Allure:** she asks for his hands and answers every touch in the same second: her face, her toes, her voice. The peak is the long stretch with her eyes closed. The joke is on him.

**Paweł decided** (2026-12-24): the whole prototype, its look, timing, lines and endings. Two scenes, one set of mechanics. No hand is drawn: the pointer is a ring, and a pink one fills round it only on a sore spot. The game never shows where a spot is. The dent and the drag stay on the one sole he rubs. The long stretch comes once.

## How it plays (`src/systems/massage.ts`, places and lines `src/data/massage.ts`, numbers `T.RUB_*`)

- She asks; a press goes to her. Then he holds the button and rubs.
- Three sore spots, picked by its own dice: two on the soles, one on a toe, never close together, in the bedroom never all on one foot.
- Near one her eyes close and she says "Close...". On it she melts, her toes curl and the pink ring fills in 3.1 s. In the bedroom, on a sore toe, the other foot curls: toes he holds can't.
- **Holding in one place hurts at 0.8 s** (#646, Paweł, 2026-12-25; it was 1.7 s): "Ow!", half of an unfinished spot is lost. What counts is where his pointer has been, not its speed: an anchor where he pressed moves on once the pointer is more than 4 px away (`RUB_HOLD_PX`); 0.25 s without that and he is pressing, the spot stops filling and the hurt builds. A wiggle or a drift in one place used to free a spot in 3.2 s. Slow circles, and resting 0.7 s between rubs, never hurt.
- Brushing, scrubbing or toes that aren't sore: tickled. Three tickles: a cushion. None of it ends the scene.
- After 4.5 s of cold rubbing she says where: "Higher.", "Other foot."
- The third spot: the long stretch, "Mm. Five more minutes...", asleep, "dutch??".
- 12 s without a touch: "Fine. Go play." The party falls: "Go. They need you." Esc leaves. Nothing is lost.
- **Out of the room his PC is silent** (#648, Paweł, 2026-12-25; `outOfRoom` in `src/ui/music.ts`): the raid runs on by itself (`isAway`) and nothing of it is heard, nor the taskbar's chimes, the desk's music or the wipe's slam. It fades out as he leaves (`PC_AWAY_SEC`) and comes back with the desk's picture. The same for her wine, the towel, the waiting scenes, the cuddle on the couch (#650, Paweł, 2026-12-26) and while he brings her something. Her word when the party falls, and the boys' buzz on his phone, stay.
- **Rubbing makes no sound** (#648, Paweł, 2026-12-26, after five tries, his own recording among them: every one took away from the scene; don't propose another). Her voice, the cushion, the foam and the glass stay.
- The flat holds meanwhile: no Noise, no visit.

## The wine and the bath (#622)

- "Babe, bring my wine?", her open hand, and one answer: "Here you go." Esc, Space and Enter give it too: it can't be skipped once he stands there.
- She holds the glass, "Mm. Thank you.", "Since you're here...". Her foot comes up out of the foam, the glass stands on the rim.
- One foot. On a sore toe the toes curl in waves, and the spot goes with the toe.
- Three tickles, and the end: foam in his face. "You've got something on your face."
- A release without the pictures keeps the wine as it was.

## In the week (#623, #624, `src/systems/massageweek.ts`)

- **Tuesday, the bedroom.** From 21:45 (`RUB_BED_FROM`) to 23:00 she goes and lies down as soon as her next thing starts, and calls through the door: "Babe? My feet are dying. Those heels." One answer: "Coming."
- It waits for the stolen mouse to be over and 20 game minutes more (`RUB_AFTER_MOUSE_MIN`). If the mouse never found its moment, from 22:40 she stops waiting for it.
- **Saturday, the wine and the bath.** She asks 8 s (`RUB_WINE_SEC`) into her first bath of the night. The bath doesn't run out while she waits for a moment that fits, or while he is with her. The bath he finishes it in has no towel request; if he didn't, the towel scene comes at its end ([towel.md](towel.md)).
- **When it fits** (`rubFits`): the raid on the screen, no boss, no rare drop held, no card choice, no step, no visit, phone, dog or Goblin Fuel. A missed moment comes at the next one that fits.
- **It pays, once finished:** Mood 10 (`RUB_MOOD`) and 60 game minutes without a visit (`RUB_QUIET_MIN`). After the bedroom she sleeps through that hour and nothing wakes her; then she gets up. The glass pays the wine's Goodwill.
- **Why 60 minutes** (Paweł, 2026-12-25): the massage is meant to buy the player quiet time. It takes a quarter of Tuesday's visits (5.8 to 4.3) and 15% of Saturday's. 30 minutes on Tuesday (-19%) was proposed and turned down until the playtests; 45 was no better than 60.
- **It costs nothing:** not answered on Tuesday, she says "Never mind." Left early, let go, or the party down: no Mood, no quiet hour, nothing taken. The wine not brought is as in [her.md](her.md).
- **She asks again** (#624, Paweł, 2026-12-25: he plays each at least once in the week). Each is over only when he has finished it once. Her first line says why he didn't, and she has another for when he is there (`RUB_AGAIN`):

| Why | Bedroom, from her room | Bath, from the tub | Asks again |
|---|---|---|---|
| He ignored her | "Oh, come on. Today they really need your touch." | "My wine? And don't you dare ignore me again." | Two nights later |
| He left early, or she sent him off for not touching | "You stopped halfway last time. My feet noticed." | "My wine? And this time you stay." | Two nights later |
| The party fell | "Last time they needed you. Tonight my feet do." | "My wine? Before they need you again." | The next night |
| Her moment never came | "You looked so busy. Any hands free for my feet?" | "I had to get my own wine last time. Babe?" | The next night |

- The second time he fails her, and always for the bath (week one has two bath nights), it is the next night. On a night she asks again the bedroom's hour runs to 23:40.
- One massage a night. With both owed, the bath comes first.
- **The Eclipse's Sunday:** she asks before it, 20:15 to 21:05. A bath she owes herself comes early then, and she wraps up what she is doing. On Saturday, no bath by 23:00: her next thing is the bath.
- A night replayed after the plug is the same night: nothing counts as missed.
- The good bot, 12 seeded weeks (`test/scripts/rubagain.py`): each first ask ignored, the bedroom is done on Thursday and the bath on Sunday in all 12. Both ignored twice: the bedroom on Friday in all 12; the bath has no third bath night in week one, so she asks on in week two.
- The phone and the dog still come in the quiet hour. A towel he ignores still brings her to the door: that is his doing.
- The wine is in week one for this bath only. The odd wine of a later bath stays in week two.
- `NORUB=1 test/sim.ts` plays the week without them; `test/scripts/rubweek.py` puts whole weeks side by side.

## How it is drawn (`src/render/page/massage.js`, `src/render/massageView.ts`)

- In the zip's frame, 1:1. Three sets of 48 colours a scene: her feet, her face, the big pictures. The dent, the blushes and the glow are worked out in full colour and put back into her feet's own 48.
- **The skin's push** (#647, Paweł, 2026-12-25 and 26; `RUB_PUSH`): the drag and the pinch are 35% of the first build's on her soles (at full strength it read as a bent picture), the shading under his thumb as it was. **Her toes give too, at 60%,** within 30 px (the soles 44): each toe has its own area, 0 at its drawn outline, so only the toe under his thumb moves. It comes and goes over about 0.1 s, and a toe keeps its number when it curls, so nothing jumps. Masks: `rub_<s>_toes`, a page for each pose he can rub a toe in (the bedroom's base and the two where the other foot curls; the bath's base and curl), baked by `tools/art/massage_toes_pass.py`, the toes' places set by hand for these pictures. The build's calls: a toe never drags its outline or the background in over its skin, and its shaded pixels stay in the set's skin colours.
- The way in samples the big picture for every grid pixel, so no pixel is ever bigger than another.
- Against the prototype: she breathes by one whole pixel instead of a slow zoom, her lean-in at the stretch has three baked steps, and short fades are dithered. Same moments, whole pixels.
- What she covers is drawn once a second.
- `tools/art/massage_pass.py` bakes the pictures, `tools/sfx/massage.py` the sounds (her voice from her murmur's own throat; the cushion, the foam and the glass are CC0 recordings).
- Every picture is an AI placeholder. A release without them skips the scene.

`test/massageweek.ts` holds the week's rules, `test/massageweek.py` her two asks in Chrome. `test/massage.ts` plays the prototype's own recorded hands (`test/data/massage_trace.json`) and wants the same pose, face and line at the same moment. `test/massage.py` checks the picture in Chrome and Firefox.
