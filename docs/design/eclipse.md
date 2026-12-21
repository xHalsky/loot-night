# The Eclipse (Sunday's event) and the Ascendant weapon

Spec: `claude/loot-night-eclipse.md` (design chat, 2026-12-21; `claude/loot-night-decisions.md` wins over it). Issues #534 to #538. The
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
- **He leaves the Ascendant Reliquary**, its beam to the top of the battle. The party stands by it until you take it. Then it is carried, unbanked:
  the status row says so, a wipe takes it, and no second Eclipsed comes that night (`ECL_SECOND`, off). No Flee while it lies there.
- **Banked** by the portal, Flee, a Halo Shard, the grace period or the night's end (Sleep, "Coming, babe", dawn), taken off the floor or not. Unplugged, a
  carried one is lost (she can't unplug during the event; after 01:00 she can).
- **It opens** at the altar in town or first thing on the morning: "THE RELIQUARY OPENS", four columns, one weapon, "The other three go dark." The weapon
  goes to the bag; with no room, into his hand. Esc closes the town's window and it waits; the morning's has to be answered. One in a save.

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
