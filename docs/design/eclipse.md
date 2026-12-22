# The Eclipse (Sunday's event) and the Ascendant weapon

Spec: `claude/loot-night-eclipse.md` (design chat, 2026-12-21; `claude/loot-night-decisions.md` wins over it). Issues #534 to #538, #547 to #550. The
Ascendant tier itself is `loot.md`. Everything is code-drawn placeholder but Paweł's four AI test pictures of her (never shipped).

## Now

**The clock** (`src/systems/eclipse.ts`, `ECL_*` in tuning, the night's `eclipse: true` in `NIGHT_SCHEDULE`): week one's Sunday only, 21:30 to
01:00, totality at 00:00. She calls him to bed at 01:00 as every Sunday.

**While it runs:**
- **Rare drops x1.5** (`ECL_RARE`): a drop's chance to be rare, taken from the commons. Uncommon, epic and legendary keep theirs. The same dice.
- **Her visits cost time, never a catch.** The rate is any Sunday's. A visit that would check the screen (a peek) becomes a tease, a cuddle
  or a chat (`ECL_SWAP`, even; a cuddle only while she's happy). A chat asks without the check, and switching back to the game in front of her
  is no catch. A peek sent on purpose (spotted leaning in, a woken visit) only looks. An empty chair with the game up: she waits and goes.
  A visit that set out before 01:00 keeps its promise to the end.
- **She can't unplug you** (easing, never shown): her Mood stops one short of the plug. After 01:00 the plug is back.
- **The band** over the battle: the moon being eaten, "THE ECLIPSE", "Rare drops x1.5 until 01:00", a bar to totality; at totality the word
  TOTALITY. Hovering says what it is. The enemies take a one-pixel ice rim. White and ice are the event's and the tier's alone.

**Totality, 00:00** (`src/systems/reliquary.ts`, `spawnEclipsed` in battle.ts): the Eclipsed is the next fight on the floor you are on, at the
first walk with no door or loot in the way; the floor's own fights wait behind him.
- One tall champion with his name over a 62 px crimson bar, a robe of lapped plates, wings of blades, the eclipse for a halo. His big move is the
  SMASH every fight knows (Bash breaks it, Ward halves it). Not a boss: Flee works, no boss floor rule. Scaled to the floor (`ECL_HP` 20000 and
  `ECL_ATK` 40 as on floor 1: four fifths of a band's boss there). One is killed a night. Fled from, or the party fell: he is the next fight again.
- **He leaves the Ascendant Reliquary**, its beam to the top of the battle. The party stands by it until you take it (the beat, below). Then it is carried, unbanked:
  the status row says so, a wipe takes it, and no second Eclipsed comes that night (`ECL_SECOND`, off). No Flee while it lies there.
- **Banked** by the portal, Flee, a Halo Shard, the grace period or the night's end (Sleep, "Coming, babe", dawn), taken off the floor or not. Unplugged, a
  carried one is lost (she can't unplug during the event; after 01:00 she can).
- **It opens** at the altar in town or first thing on the morning: "THE RELIQUARY OPENS", four columns, one weapon, "The other three go dark." The weapon
  goes to the bag; with no room, into his hand. Esc closes the town's window and it waits; the morning's has to be answered. One in a save.

**The drop beat, "Baby, wait."** (`src/systems/beat.ts`; `BEAT_*`, in real seconds; drawn by `drawBeat` and `relicRing` in `src/render/page/eclipse.js`):
- 0.6 s after he falls she calls from the doorway, no footsteps, and stays 5 s. The game crawls (0.25) and the party stands. It starts only with the game in
  front of you and nothing in your hands; any visit on its way gives way. She was asleep: she goes back to bed after.
- **The claim:** Space held 3 s (or the button held on the Reliquary), an ice ring. **The look:** the pointer on her 3 s, a pink ring round it, eight rising notes, her smile at
  1.5 s, Goodwill as any tease. A ring let go waits. The claim outlives the beat.
- A full look: `Night.sweetLock`: the Sweet star whatever her Mood after (not unplugged); the stamped slip over the webcam, the status row's heart. She toasts and goes.
- No full look in 5 s: she pouts, the ignored tease's Mood. Both, the second ring closing with the other still held: the event picture (640 x 360, the game held), one click, Enter
  or Esc.
- Music (`src/ui/beatMusic.ts`): two stems of one length from one audio start and one loop point; the one he is on at 1, the other at `BEAT_DUCK`. Your own: `own/ecl_choir`,
  `own/ecl_song`, the same length.
- Her pictures: `her_eclipse_call`, `_smile`, `_final_warm` (one origin for the three), `eclipse_cg` (`tools/art/eclipse_pass.py`). Not looked at, `her_eclipse_pout` (the same origin; without it the calling
  picture stays). After the pout and after the toast she walks away in the
  same clothes, `her_eclipse_leaving`, for `HER_LEAVE_POSE_SEC`, then the door shuts (without it, at once); after the event picture the door only shuts. Without the first four: the built tease's poses, the code-drawn
  eclipse.

**The dressing** (`src/render/page/eclipse.js`, view `launchEvent` in `eclipseView.ts`):
- Sunday's login and loading: the eclipse in the sky, the hours, the tip. The nights before: the teasers, below.
- The town on Sunday: built into the diorama's cached layer under its own key, with depth (`eclTownItems`, `eclDrape`): banners, lantern strings, the draped saint, the altar at
  (79.5, 79.5). On top each frame: the eaten moon, the flame. More than half of the crowd's strolls end round the altar.
- The altar answers only with a Reliquary banked (`relicOpen`); else its tooltip.
- Words: the town chat's own from 21:30 (`TOWNCHAT_ECL_P` of the turns, each at most once in `TOWNCHAT_ECL_REPEAT_SEC`): `ECLIPSE_LINES` all night, `ECLIPSE_FIRST` until
  totality, `ECLIPSE_LATE` after it, `TOTALITY` only while it lasts. Twelve in each window, so one comes again after 3 to 4 minutes of town;
  none free, the turn goes to the usual chat (under 2% of the turns).

**The teasers, Monday to Saturday (E6, #547)**, week one only; a replayed night shows its night's:
- **The boys at 20:00** (`TEASE` in `data/voice.ts`): one exchange a night, first in the chat, in the place of one usual bubble; Monday's is a hint inside the first chat, at the login.
  Never about her, never how to play. After the plug two or three of the replay's bubbles, then the night's exchange again.
- **Their screenshots** (`SHOTS`, `src/render/page/shots.js`), Tuesday to Saturday: the leak, the teaser, Halo-Breaker's tooltip, the square half dressed, the Reliquary's four. 312 x 186,
  drawn once each by the renderer from the game's own pieces, so a redraw of those redraws these. In the chat a 74 x 54 crop at 1:1; a tap opens the photo window beside the phone, titled
  The Boys, no Goodwill (`openShot`); it opens while the night waits for Let's go too. They stay in The Boys' chat, each under its line (`boysLog` and `boysPush` keep `stay` lines).
  Not opened: unread, the phone's gold dot. Let's go asks later while one is unopened (`LETSGO_SHOT_SEC`), since its dim would put it out of reach.
- **The login's plate** grows (`launchEvent().stage`): Monday none; Tuesday the moon and 5; Wednesday and Thursday THE ECLIPSE too; Friday and Saturday all of it. Its moon is tonight's.
- **The town's moon** is eaten from the right, a bite more each night (`ECL_MOON`), baked into the diorama's layer under its own key; Sunday it is the eclipse's own.
- **The strangers** (`eventLines` in `systems/townchat.ts`, `TEASE_*` in `data/townchat.ts`): `TOWNCHAT_TEASE_P` of the turns by night, under the pool's own no-repeat:
  none twice in 15 minutes of town. Monday 20 lines, Tuesday 26 (six about the login's 5), Wednesday 21, Thursday 23, Friday 27, Saturday 31, Sunday 17 and a count of the time by the
  half hour (`TEASE_CLOCK`). A long stay says them all: in about 10 minutes on Wednesday, 15 on Saturday, 4 on Sunday; then the everyday chat (`test/scripts/eventlines.ts`).
  They are flavour, so a few that are loose at the edges stay ("2 hours" at 20:00, "LFG eclipse" after 01:00, Friday's lanterns; Paweł, 2026-12-22, #555). The one rule: none the day after.
- **Her note on Saturday:** "Tomorrow is ours. ♥" (`EVE_NOTES.eclipseEve`), whatever else would come. The head face has no ♥, so the card draws the dialogue's pixel heart.

## Decisions

**Paweł decided (2026-12-21):** the event on Sunday, 21:30 to 01:00; rares x1.5; visits at the same rate that cost time and never a catch; the
two new colours; one Ascendant weapon per Eclipse.
**The build's calls, for his review:** the three visits are even odds; the hidden Mood cap; the woken and spotted visits only look; the Eclipsed's numbers;
the party stands by the Reliquary; no Flee over it; it outlives the night's end even unclaimed.
- **His targets (first try: the good bot 80%, the distracted 60%) can't both hold.** 24 Sundays each: at 20000 and 40 the good bot 100% (36 s, median), the
  distracted 58% (52 s) and 91% in the end. Harder (60 attack) moves only the distracted one (54%). Set by the distracted bot: he is the friend who barely plays.
- Measured (8 seeds, the 7-night campaign, Sunday, before and after): the good bot 12.5 visits both (peeks 5.4 to 2.2, chats 2.5 to 3.4,
  teases 2.1 to 3.1, cuddles 1.6 to 2.9), 86 to 76 s in Excel, 13.8 to 20.2 rares dropped, 2.62 stars both. The distracted bot 14.1 to 13.9
  visits, 282 to 289 s in Excel, 8.5 to 10.4 rares, 2.38 to 2.12 stars. No catches either way. The other six nights are the same to the byte.
- **The beat (E4).** **Paweł decided:** both at once; the full look locks the Sweet star; the pink ring; the picture and the three sprites as placeholders. Skipped: the
  monitor's light on her in the doorway (it reads as a glowing outline at 148 px). The spec's Tonight note left the game in 0.88.0, so the stamp is a paper slip and a status
  icon. Missing pictures: a pout and a walk away in the same clothes.
  **Rejected (Paweł, 2026-12-21):** the Ascendant's cold light on her in the event picture; it keeps its own 32 colours.
- **The teasers (E6).** **Paweł decided (2026-12-21):** teased all week; the boys from the first chat, with screenshots, never reminding him of her ("it's creepy"); the strangers' lines; the
  moon; her Saturday note. They replace E5's hype lines and countdown. **The build's calls:** a screenshot sits right under the line that points at it; `TOTALITY`, the staff and the white screen
  only from totality, "2 hours" only in the first half hour (else they are false); which usual bubble goes. The town's lines come from the chat's own dice, so the sims never move.
