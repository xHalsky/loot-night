# Loot Night: Ravenhold's chat, a variety pass (the players' lines, personas, threads, names)

**Status: built in 0.171.0 (#252).** Designed 2026-12-02 in the redesign chat. Paweł's brief: the player NPCs in town repeat
too much; add more dialogue options. Stereotypical town and pre-dungeon player lines that we laugh at: **they are not trying
to be funny.** No memes (no "Leroy Jenkins" type of thing). Paweł took the recommended name option (a bigger name pool, same
number on screen). Precedence: the decisions log > `aoj-world.md` > `town-crowd.md` (this doc replaces its §2 line list and
extends its player list) > the grid doc.

The first draft was written from the docs only. The build was read for it (#252): see "As built" at the end.

## 0. Why it repeated

- **The deck was not saved.** It did not reset when the town loaded (it lived for the page session), but every page reload
  started a fresh shuffle, so the player kept meeting the same early lines. Persisting it matters more than adding lines.
- **The pool ran out fast.** At about 7 s a bubble, 51 lines were gone in about 6 minutes of town time.
- **No identities.** Any player could say any line, so no name ever became someone.

## 1. Voice (the joke engine)

The players are sincere and we laugh at them. **Test: the line must work as a serious complaint or request from someone who
means every word.** If it has to be performed, cut it.

- The humour comes from what they take seriously: town prep as an activity in itself, requirements for a trip to floor 1,
  haggling over 5 g, asking where the dungeon is at its gate, waiting forever for one more healer.
- One plain idea a line. Specific beats generic (a number, a requirement).
- No wordplay, no wink, no self-awareness, no escalating absurdity, no "lol" aimed at their own line.
- **No memes or catchphrases.** Generic MMO jargon (LFG, WTS, afk, gg, inv, res) is the stereotype and stays. Anything
  quotable out of context, or an internet in-joke, is out.
- Standing rules still hold: no real game or film named, no real people, no em dashes, **26 characters at most** after any
  slot is filled (the bubble stays under about 110 px).
- **They know nothing outside Ravenhold:** nothing about her, the room, Excel, the night or the player (the GAME-lines rule
  of 2026-11-28 applies to them too).
- **Advice never teaches.** Opinions and superstitions only, never a mechanic the player needs (the no-tutorial rule of
  2026-11-27 applies).
- Calibration, not for use: good is "LF healer, floor 1 only", "WTB +3 helm, 5g max", "where is the dungeon?"; bad is any
  line that shows its writer knows it is funny.

## 2. The pool

About 150 single lines plus about 30 two-line threads (section 5): roughly 210 lines. A data file (`src/data/townchat.ts`);
each line carries `cat`, `where` (gate, square, street, a building's door, or any) and an optional `persona`.

| Category | Where | Notes |
|---|---|---|
| Party forming, ready checks | gate | |
| Trading, price checks | streets, Merchant and Auction House doors | |
| Town chores (repair, bank, identify, salvage) | service doors | |
| Prep and stalling (buffing, restocking, "one more min") | gate, square | |
| Newbie questions | anywhere | |
| Confident floor opinions (floors 1 to 5; the Gaoler on 5) | gate, square | opinions only (section 1) |
| Earnest gear flexing | anywhere | |
| Guild recruiting, real-life excuses | anywhere | |
| Greetings, emotes | anywhere | low weight |

No category more than about 20% of the pool. The existing 51 lines are kept where they pass section 1 and sorted into these
categories; lines naming a place the town no longer has follow its names (slots, section 6).

## 3. Personas

Each player gets one persona for good, assigned from the role they already play, so the same name always sounds the same.

| Persona | Role it comes from |
|---|---|
| Recruiter | gate waiter |
| Waiter (stuck on one missing role) | gate waiter |
| Perpetual Prepper | gate waiter |
| Know-it-all | gate waiter |
| Trader (two) | runner |
| Newbie (two) | runner |
| Flexer | runner |
| Guild spammer | runner |
| Excuse-maker (afk, real-life aggro) | runner |
| Social (greetings, emotes) | the dancer |

- Each persona has category weights and about 8 lines of its own, plus an optional style quirk (all caps, no punctuation,
  full formal sentences).
- A persona repeating a *type* of line is wanted: it reads as character, not staleness.

## 4. Selection

Unchanged: one bubble on screen at most, never the same speaker twice in a row, only players on screen and off the portal's
steps, the existing bubble look and timings.

- Pick the speaker; then the category from the persona's weights, the speaker's place and the category cooldown; then the
  next line from that category's shuffled deck, with the persona's own lines in the mix.
- **Decks persist** across town visits and across nights (the player's own prefs key, apart from the save), so the whole pool
  is cycled before any repeat. Per-line floor: never twice within 10 minutes. The same category never twice in a row.
- **Frequency does not go up.** Paweł found the bubbles busy before (2026-12-01); the gaps stay as specified and the variety
  comes from the pool alone.

## 5. Threads

- About 1 turn in 4 (*start*) is a thread instead of a single. The opener speaks; the nearest other on-screen player
  answers 0.5 to 1.0 s later; a third line rarely. Still one bubble at a time.
- Shapes: a haggle that doesn't close; a recruit nobody fits; a newbie asks and a know-it-all answers; a greeting nobody
  returns; two recruiters for the same group; a ready check with one "not ready".
- **Threads never resolve.** No deal, no party formed, no departure announced.

## 6. Slots

`{floor}` (1 to 5, weighted to 1 to 3), `{role}`, `{building}` (from the town's live data, so a redesign renames them),
`{n}`, `{price}`, `{rarity}`, `{name}` (another on-screen player's tag). A test expands every template with every slot value
and fails on a length over 26, an em dash or a banned term.

## 7. Name pool (Paweł took the recommended option)

- **About 30 names**, up from the 13 of the old `PLAYERS`. On screen stays the same 13 figures; the density is unchanged.
- **One persona per name, for good**, 3 or more names per persona so the cast can always be filled.
- **A cast per town visit:** about 12 names picked from the pool, keeping the role mix (4 gate waiters, about 7 runners,
  1 dancer). Kept for the whole visit. A third of it rotates each night; regulars come back and strangers show up.
- **Style:** what players typed for themselves, sincere: plain names, leetspeak, suffixes, a few that take themselves very
  seriously. Fits the name tag and Tiny5's characters. No real people, brands, game or film characters, no memes. A name hints
  at its persona, lightly (a Flexer's sounds grand, a Newbie's is plain).
- **The builder drafts the names and Paweł cuts and adds**, in the same table as the lines.
- Rarity colours stay per player, unrelated to name or persona. Name-tag declutter unchanged; a test checks every name fits
  the tag and the bubble's name line.

## 8. Done when

- Data checks: no duplicate lines; every line at most 26 characters (every slot expansion too); no em dash or banned term;
  every persona has 8 or more lines; every thread is 2 to 3 lines; 30 or more names, 3 or more per persona.
- A seeded 20-minute soak run: no line repeats within 15 minutes; no category twice in a row; no speaker twice in a row;
  never two bubbles at once; each name speaks only from its persona's weights; the cast keeps the role mix each visit; over
  five simulated nights the cast changes by about a third a night.
- The town's frame time within 1 ms of before; nothing else changes (buildings, hover, tooltips, panel, clicks).
- The lines and names are posted to Paweł as one table to cut or add to before release.
- Docs: `town-crowd.md` §2's line list becomes a pointer to the pool; the decisions log gets an entry.

## 9. Calls made (Paweł reviews the table in #252)

- Personas fixed per name; 163 single lines and 42 two-turn threads (256 lines in all, 93 turns); 33 names; a third of
  the cast (4 of the 12 seats) rotating each night.
- Threads that never resolve; advice that never teaches.
- Decks persisted across visits and nights; the 26-character cap kept.
- Names hinting at their persona, lightly.
- Rejected: a flat random pick with a longer list (the old engine, only bigger: the same lines still come back in a
  different order and a new name never settles into a voice); saving the decks in the game save (the party's decks live in the player's own prefs key, apart from
  the save, and the street's do too: they are `prefs.town`); a thread that resolves into advice or a joke (it would teach, or become the joke the voice rule bans).

## 10. As built (0.171.0, #252)

- **Code:** the data in `src/data/townchat.ts` (types, personas and their category weights, the 33 names, `SINGLES`,
  `THREADS`, the slot value lists, `BANNED`); the engine in `src/systems/townchat.ts` (pure and headless: the cast, the
  decks, the thread turns, `tick`); its dials in `tuning.ts` (`TOWNCHAT_*`); the persisted bank in `ui/prefs.ts`
  (`TownBank`, `townBank`, `townKeep`, `townReset`). The renderer asks the engine once a frame (`chatPick` in
  `isoframe.js`) and draws what it is told: it no longer owns a line list or a cast (`MMO_LINES`, `PLAYERS` and
  `PORTAL_RUNNER` are gone from `crowd.js`). The check is `tools/townchat-check/check.ts` (`--table` prints the review
  table); the tests are `test/townchat.ts` (rules, seeded soak) and `test/crowd.py` (Chrome).
- **What it replaced:** one list of 51 lines (`MMO_LINES`) drawn without repeat from an in-memory used-set (cleared when
  all 51 were said), any player saying any line anywhere. The set lived for the page session, so the town's visits and
  nights shared it (the deck did not reset on a town load), but it was not saved: every reload started a fresh shuffle,
  and 51 lines at about 5.8 s a bubble were gone in about 5 minutes. `PLAYERS` held 12 fixed names plus the portal runner,
  the same 13 every night.
- **The cast** is rolled the first time a night's town is drawn (a night is the save's nights played) and kept for every
  visit of that night, in the prefs bank, so a reload keeps it too. The seats: the gate, 0 to 3 (recruiter,
  waiter, know-it-all, prepper; seats 1 and 3 hop, 1.1 s and 0.8 s), runners (newbie, trader, flexer, excuser, trader,
  guilder, newbie), one dancer (social), and Sir Pwnsalot who walks into the portal. `TOWNCHAT_ROTATE` 4 seats change
  each night; a regular who left can come back. The roles are the old crowd's: 4 at the gate, about 7 running, 1 dancing,
  1 at the portal.
- **Picking** (per bubble): a speaker (on screen, not on the portal's steps, not the last one) with a 1 in 4
  (`TOWNCHAT_THREAD_P` 0.25) chance of opening a thread, then a category by his persona's weights (a door pulls chore and
  trade up when he stands at one: x2.5 and x1.5), never the category just said, then a card from that category's deck. A
  deck holds single lines and threads separately, is drawn without replacement, and is persisted with its signature (a
  changed pool rebuilds only that deck). A line is skipped when its `where` does not fit, its slots cannot be filled from
  live data, it was said in the last 15 minutes (`TOWNCHAT_REPEAT_SEC` 900, by template) or it does not fit on screen.
- **Places** are read from the town: `gate` (within 8 of the gate's tile), `door:<id>` (within 6.5 of a building's door),
  `square`, else `street`. Slots come from the live game: `{floor}` 1 to 3 weighted to the early floors, `{role}`,
  `{building}` (a name the town has), `{n}`, `{price}`, `{rarity}`, `{name}` (a name in the cast).
- **Threads:** a reply 0.5 to 1.0 s after the first bubble ends (`TOWNCHAT_REPLY_SEC`), by the nearest on-screen player
  of the right persona within `TOWNCHAT_REPLY_PX` 220; if none is on screen it waits up to 2.5 s, then the thread is
  dropped. The next thread turn rests 0.8 s less than a full gap. It is still one bubble at a time.
- **Numbers kept:** a bubble's time is 2.2 s + 0.08 s a character (2.6 to 4.4 s), the gap 1.2 to 3.4 s (as before, now in
  `tuning.ts`). A 20-minute seeded run says 10.2 bubbles a minute against the old town's 10.6, so the street is no busier.
  Threads are 16 to 18% of the turns, not 25%: the 15-minute no-repeat spends the thread pool faster than it refills, so
  the draw lands on a single line more often. 42 threads (not about 30) were written to keep it from falling further.
- **Widths:** the widest tag is 44 px ('Baron Voss', 'Sir Pwnsalot'); the widest bubble 152 px ("Sir Pwnsalot: uncommon helm,
  how much?") against the old town's 147 px. The rule is a line of at most 110 px and a bubble of at most 160 px.
- **The town's frame time:** 5.09 ms a frame (`PK.benchTown`, 240 frames, 7 rounds, `test/scripts/townperf.py`) against
  5.33 ms for 0.170.0. Nothing else in the town changed.
- **Flagged for the review:** 'Healzilla' and 'Tankenstein' were in the old crowd and are kept, though they lean on
  film-and-game puns; the rule is no real game or film named, and they name neither.
