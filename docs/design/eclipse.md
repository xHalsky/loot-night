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

## Decisions

**Paweł decided (2026-12-21):** the event on Sunday, 21:30 to 01:00; rares x1.5; visits at the same rate that cost time and never a catch; the
two new colours; one Ascendant weapon per Eclipse.
**The build's calls, for his review:** the three visits are even odds; the hidden Mood cap; the pushed-out peeks become look-only.
- Measured (8 seeds, the 7-night campaign, Sunday, before and after): the good bot 12.5 visits both (peeks 5.4 to 2.2, chats 2.5 to 3.4,
  teases 2.1 to 3.1, cuddles 1.6 to 2.9), 86 to 76 s in Excel, 13.8 to 20.2 rares dropped, 2.62 stars both. The distracted bot 14.1 to 13.9
  visits, 282 to 289 s in Excel, 8.5 to 10.4 rares, 2.38 to 2.12 stars. No catches either way. The other six nights are the same to the byte.
