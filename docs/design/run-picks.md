# Run picks: a run bar and three cards per level

Copied from the design chat's spec `claude/loot-night-run-picks.md` (2026-12-11) for the build of RP1 to RP5 (the handoff of 2026-12-12
15:11). The decisions log (`claude/loot-night-decisions.md`, the 2026-12-11 "run picks" entries) wins over this. The spec's text is kept
as it was; how it was built, and where it differs, is in **As built** at the end. Card names, words and icons are placeholders.

## 0. Paweł decided (2026-12-11, 13:31 and 14:13)

- Age of Judgment needs randomness and choices inside a run, like the level-up picks in Vampire Survivors. On later runs
  there is nothing to do but click skills, equip and wait.
- Reference games: Death Must Die (Diablo loot plus a draft; cap the pool per run so builds form, and don't let early
  picks lock the run) and Loop Hero (a level-up gives one trait for the expedition; a boss adds traits to the pool).
- **A run bar is a must:** visual and mechanical progress inside a run.
- **Three cards per pick, each a twist on a named skill or on loot, never a flat stat.** Picks are not that frequent, so
  each one must matter.
- **One of the three is always a loud card.** Both its gain and its cost must be significant.
- Approved: skip always plus one reroll a run, no banish in week one; each boss's first kill adds cards to the pool;
  evolutions are parked.
- Every card must matter and have its own effect. None may duplicate the skill tree, or the tree stops mattering.
- The split of AoJ's activities: gear is king (the run's main choices); the skill tree second (choices between runs);
  formation (mostly one and done); curios (the random part); cards (run activity, choice plus chance).
- **(14:53)** The loud cards' cost is not Noise: Noise is broken and being fixed, and no new mechanic may use it for
  now. **The run bar starts on Tuesday;** Monday is for learning the basics.
- **(15:08)** The loud cost "she comes to check" approved. While the cards are open the RPG holds and real life doesn't
  (a waiting pick may pause a wind-up). **R** opens PICK, the mouse works too.

## 1. What it is, and what it is NOT

- A bar that fills with kills during a run. Each fill is one pick: three cards, take one, it lasts until the run ends.
- NOT a pause menu that pops up by itself. NOT a stat screen. NOT a replacement for gear: no card gives an item's stats,
  and loot cards feed the bag, never replace it. NOT a source of anything from real life. Cards never survive a bank or a wipe.

## 2. The run bar

- Across the battle area just above the skill bar (y 197 to 203 of the 334 x 232 battle buffer), a 7 px groove. Left end: the
  run level in a small plate with a dashed moss frame (dashed = this run). Then a 5 x 5 mark per card taken, in its hero's class
  colour (loot pale, loud crimson). Fill: flat moss with a moon top row, ticks every tenth.
- Full: the fill turns gold and breathes, and a gold **PICK** plate rises at the right end ("PICK x3" when several wait).
- Hovering the bar: a tooltip lists the cards taken. A skill with a twist this run gets a small moss dot in its slot's corner.
- Fills from kills: normal 1, elite 5, mini-boss (the Abbot) 10, boss 25 (*start*). Level n needs `RP_BASE` 14 x `RP_GROW`
  1.25^(n-1). Targets: the first pick before floor 1 ends; about one a floor through floor 5; about one every 1.5 floors after.
  At most `RP_MAX` 10 picks a run.
- A run started at a checkpoint (floor 6, 11) starts with 2 or 4 picks waiting.
- Resets when the run ends, banked or wiped: banking also gives up your build.

## 3. The pick

- When the bar fills, the fight goes on, the party keeps walking, loot behaves as now. Only the PICK plate appears, with one short
  cue (the RPG's select tick, louder; *placeholder*).
- You open it when you choose: click the plate or press **R**. While the cards are up, **the RPG holds** under the void checker.
  Real life does not hold. Choosing is safe for the party and costs real-life seconds.
- Picks wait and stack. Taking them one after another, the next three cards come straight up, the cue rising a step each time.
- Under the cards: **Skip** (the bar restarts a quarter full) and **Reroll** (1 a run, `RP_REROLLS`). Esc closes the cards with
  the pick still waiting. A waiting pick may pause the RPG in a boss wind-up (Paweł, 15:08).

## 4. The cap

- **Two heroes a run.** Once you have taken cards for two heroes, hero cards come only for those two.
- **Every offer is: one hero card, one hero-or-loot card, one loud card.** Until your pair is set, the two hero slots show two
  different heroes.
- **No pick is ever dead:** loot and loud are always eligible; each card is taken once a run; a run's pool always holds more cards
  than `RP_MAX`. A downed hero's cards still count.

## 5. Cards

A card names one skill or one loot rule; it changes how that thing plays, not its numbers; it does not repeat a tree node, a
legendary, a set bonus, a zone bonus or a curio blessing. The pool is `src/data/cards.ts`: Dutch (Shield Throw, Iron Vow, To the
Last), Hixx (Marked for Death, Blind Panic, Long Con), Hudzor (Chain Fire, Hard Freeze, Afterglow), Arkbishop (Overflow, Judgment,
Dawnbreak), loot (Elite Blood, Tally, Goblin's Scent, Set Hunter).

## 5b. Only cards that fit (2026-12-13)

**Paweł decided (2026-12-13 16:30):** cards for skills the player hasn't unlocked never show; only cards that fit what he has. If that
leaves too few early, add cards, kept balanced: no card with a bonus too small to notice, none overpowered.

**The rule:** a hero card is offered only while its hero owns its skill (`cardFits` in `systems/picks.ts`, `skillOwned`): an auto attack
card (slot 0) and skill 1 always, skill 2 and the ultimate once bought in the tree. Loot and loud cards always fit. The tree is bought
in town only, so what fits can't change inside a run. A reroll draws from the same pool; the no-dead-pick fallback stays inside it. A
boss's relic choice shows only his relics that fit; one for a skill not bought waits for a later kill (no empty choice).

**Ten more cards (RP7)**, so every hero has three cards that fit from Tuesday (his auto attack's and two on skill 1); an early run's pool (the
pair's 6, 6 loot cards, the loud ones) is more than `RP_MAX`. Names and words are placeholders. Numbers `RP_*` in tuning.ts (the cards'
words read them):

| For | Skill | Card | Does |
|---|---|---|---|
| Dutch | Slash (auto) | Measured Blows | Every third Slash Staggers the front enemy. |
| Dutch | Taunt | Rally Cry | When Taunt ends, every hero heals 4% of max health for each enemy that hit Dutch during it, at most 20%. |
| Hixx | Stab (auto) | Sunder | Each Stab makes its target take 3% more damage, up to 30%, until it dies. |
| Hixx | Backstab | Deep Cut | Backstab's stabs leave the target bleeding for 40% of their damage over 4 s. |
| Hudzor | Bolt (auto) | Cold Bolt | Every third Bolt Chills its target. |
| Hudzor | Fire | Kindling | Enemies Fire hits take 15% more damage from everyone for 4 s. |
| Arkbishop | Smite (auto) | Two Hands | Smite's heal lands on the two most hurt heroes, 70% each. |
| Arkbishop | Mend | Quickening | Mend also takes 1.5 s off each healed hero's skill cooldowns. |
| Loot | | Deep Pockets | Each floor you clear this run drops one more item when its last pack falls. |
| Loot | | Gilded Floors | Gold piles are twice as big this run. |

An auto attack card has no skill well, so no moss dot: the bar's mark and its tooltip show it.

## 5c. After the balance band (2026-12-13 evening; design chat, from 0.310.0's bench)

The paired bench (`test/scripts/cardbench.ts`: the same runs with and without a card) is the method. The design chat's calls, for
Paweł's review:
- **Cards that keep heroes alive are judged on wipes at the frontier** (the same runs, enemies scaled 3 floors past the bot's record,
  200 runs; 8 to 20% fewer wipes). **Boss cards on boss fights** (the fight's length and wipes, C7). **Set Hunter stays** (judged on set
  pieces: about one extra every two runs).
- **Cut (4):** Iron Vow, Shield Throw, Long Con, Afterglow. Ultimates come once or twice a run, so a card that only changes one is too
  rare to feel; To the Last, Dawnbreak and Hollow Bones remain.
- **Rewritten (15):**

| Card | Now | Judged on |
|---|---|---|
| Measured Blows (Dutch, Slash) | Slash hits the two front enemies. | clear |
| Rally Cry (Dutch, Taunt) | When Taunt ends, every enemy that hit Dutch during it is Staggered. | clear |
| Turnkey's Chain (relic, Taunt) | Taunt comes back at once when Dutch takes a Smash or an EXECUTE. | boss |
| To the Last (Dutch, Last Stand) | Last Stand also brings every downed hero back up with 30% health. | wipes |
| Marked for Death (Hixx, Backstab) | Backstab also marks the toughest enemy in the pack (a boss or an elite first): every hero's hits on it crit for 6 s. | boss, clear |
| Deep Cut (Hixx, Backstab) | A Backstab kill gives back its whole cooldown. | clear |
| Blind Panic (Hixx, Smoke Bomb) | Smoke Bomb cancels every wind-up in the pack, a boss's too. | boss, wipes |
| Chain Fire (Hudzor, Fire) | Fire splashes: the enemies beside its target take half its damage. | clear |
| Cold Bolt (Hudzor, Bolt) | Bolt deals double to an enemy under half health. | clear |
| Brand (relic, Frost) | The next skill that hits Frost's target deals double. | clear |
| Judgment (Arkbishop, Ward) | Ward also blocks one Smash or EXECUTE on its hero. | boss, wipes |
| Two Hands (Arkbishop, Smite) | Once a fight, the first hero who would go down stays at 1 health, and Smite heals him at once. | wipes |
| Jackpot (loud) | Every elite drops an epic for the rest of this run. | items |
| The Great Bell (relic, loud) | Every boss and every elite drops two more items this run. | items |
| Pyre (relic, loud) | Every kill sets the enemies beside it burning for 20% of their max health over 3 s. | clear |

- **Hard Freeze** is measured on boss fights first; under 8% there, it is cut.
- **A ceiling:** no single card cuts a boss fight by more than 25% (C7 stays 2 to 3 tries); over it, its number comes down.
- **The Tuesday pool after this** (skill 1 only): Dutch 2, Hixx 3, Hudzor 3, Arkbishop 3, plus won relics.
- **Paweł decided (19:10), her checks (R3):** after a night's 3rd loud card, offers show no loud card until morning; the slot takes a
  normal card. Before that, one of three is always loud.

## 6. Loud cards

Always one of the three: a crimson frame, a crimson strip at the foot (**SHE HEARD** / "She comes to check."). About twice a normal
card's gain. Taking one starts a real peek visit, never a fake-out; her footsteps start when the cards close. No Noise. From the
living room, kitchen or bedroom: now; already on her way or at your door: a second check after this visit; in the shower or the
bath: as soon as she's out; asleep: a woken peek. Cards: Break the Reliquary, Raid Call, Blood Frenzy, Jackpot (its check is a chat).
**The night's cap (RP9):** after a night's `RP_LOUD_CAP` (3) loud cards, the loud slot draws a normal card (hero or loot, the cap
rules as for the second slot) until morning. The count is the night's, across its runs; the next night starts at 0.

## 7. Boss relics

Each boss has three relic cards; killing him gives a choice of the ones you don't have yet (3, then 2, then the last), and it joins
the pool for good, with an iron frame. The choice comes after the boss's death still and its read panel, before the floor map; the
RPG holds as for a pick. The Gaoler: Turnkey's Chain, Cell Key, Gaol Bell (loud). The Bellringer: Toll, Hollow Bones, The Great
Bell (loud). The Inquisitor: Brand, Confession, Pyre (loud).

## 8. Teaching

From Tuesday. The first PICK plate blinks gold (hint first); taken during the blink, nothing shows; otherwise the Lesson "Pick one. It
lasts until this run ends." The first loud card: his passing thought ("She definitely heard that."). A Gaoler killed on Monday still
offers his relic; it waits in the pool for Tuesday.

## 9. Balance

New targets: **R1** first pick before floor 1 ends; **R2** 4 to 6 picks on a night-1 run, 8 to 10 on a deep run; **R3** loud cards
add at most 3 checks to a good bot's night, its catches rise by no more than 0.5; **R4** (playtest log) every card taken at least 5%
of the times it's offered, none over 60%. The playtest log: each offer, the pick, skips, rerolls, picks left waiting when a run ends.

## As built (build chat)

### RP1, 0.300.0 (#421): the run bar and the pick

- **The rules** (`systems/picks.ts`, the run's `rp` state): kills fill the bar (`RP_KILL` 1, `RP_ELITE` 5, `RP_MINI` 10 for the
  Abbot, `RP_BOSS` 25); fill n needs 14 x 1.25^(n-1); a full bar makes a pick wait (the cue, the plate), never a pop-up; at most 10
  a run; checkpoint starts with 2 (floor 6) or 4 (floor 11) waiting; the run's end takes them (`rp_end` in the log). Tuesday on (the
  week's `picks`). The offer is drawn when the cards open and kept until one is taken or skipped, so closing never rerolls; it comes
  from the run's own dice, never the game's Math.random (a player who never opens the cards plays the same game as before).
- **The hold:** while the cards are up the RPG holds: the dungeon, the stills, a fall's hold, the drops' timers, the gold, the
  curios' buffs and the party's skill timers (Taunt, Ward, Last Stand, Smoke, Heist, Sanctuary, the swaps). The night clock, her,
  the phone, the dog, Noise, Mood and Flow run on. The cards close by themselves when the battle area goes (Alt+Tab, a minigame, a
  fall, a still, the floor map): the RPG never holds while you are away.
- **Input:** R (it was free: no hotkey and no handler used it) or a click on the plate opens; a click takes, Skip, Reroll; Esc or
  the close box closes (the Esc stack's `run-picks`). While the cards are up every other key is swallowed (skills, Space).
- **The look** (`render/page/picks.js`): as §2 and §3, in moss, gold, crimson, the class colours, pale and the iron greys.
- **Teaching:** `picks` joins the hint-first Lessons (`HINT_SEC.picks` 6 s on the PICK plate).
- **The cards' effects** (each guarded by its card, so nothing moves without it; `test/picks.ts` checks them):
  - Shield Throw: Bash's targets gain the last enemy in line, Staggered like the first.
  - Iron Vow: Taunt up and Dutch standing, a Hook or a Shove lands and moves nobody ("Dutch holds the line").
  - To the Last: the damage the party takes during Last Stand is counted; when it ends the party heals half of it, shared.
  - Marked for Death: Backstab's first stab marks the target (MARKED, crimson) for 4 s; every hit on it crits.
  - Blind Panic: an enemy that misses in the smoke hits the enemy beside it for its own attack.
  - Long Con: a kill during Heist adds 1 s.
  - Chain Fire: each enemy Fire kills bursts once; the nearest enemies beside it take Fire's hit on it again (no chain).
  - Hard Freeze: Frost goes for a winding-up enemy first and breaks its wind-up (a Smash braces the next, as Bash's).
  - Afterglow: for 5 s after Cataclysm, an enemy stepping up burns for 20% of Cataclysm's hit a second, 5 s.
  - Overflow: Mend's healing past full health becomes a shield (at most half his max HP) that soaks hits; it goes when the fight ends.
  - Judgment: an enemy that hits a hero while Ward is up is Judged.
  - Dawnbreak: Miracle also stuns every enemy for 2 s.
  - Elite Blood: elites drop twice the items. Tally: every 20th kill after taking it drops a rare or better. Goblin's Scent: a loot
    goblin after every boss and every pack with an elite. Set Hunter: an epic is a set piece twice as often.
- **Divergences, flagged:**
  - **Iron Vow drops "can't be stunned":** no enemy stuns a hero in the build, so the words would promise nothing.
  - **Elite Blood says "twice the items":** on floors 1 to 4 an elite already drops 3 (`EARLY_ELITE_DROPS`), so "two items" would be
    fewer there.
  - **The level plate reads "RUN 2"** (the placeholder name for the system).
  - The mockups (`run-picks-mock-sheet.png`, `run-picks-loud-she-heard.png`) did not reach the build chat: built from the spec.

### RP2, 0.301.0 (#422): the cap and the offer's shape

- Every offer: a hero card; a hero-or-loot card; and the third slot (a loud card from RP3; before it, another hero-or-loot card). With
  two heroes' cards taken (the pair, `runPair`) hero cards come only for those two; until then the two hero slots are two different
  heroes. No card twice in an offer, none taken twice in a run. A slot whose kind has run out takes any card left that keeps the pair.
- `test/picks.ts`: 300 runs to the cap (3,000 offers): the shape, the pair, the distinct heroes, no repeats; 6 different pairs formed.
- **Flag:** without the loud cards the pool is exactly `RP_MAX` (a pair's 6 and the 4 loot cards), so the last picks of a run offered
  fewer than three; RP3's loud cards make it 14.

### RP3, 0.302.0 (#423): loud cards and her check

- The four loud cards fill the offer's third slot (`LOUD_ON`), with the crimson frame and the SHE HEARD strip. Break the Reliquary:
  every won pack drops a rare or better. Raid Call: ultimates start every fight charged. Blood Frenzy: each kill stacks 10% attack speed
  for 3 s (at most 5 stacks, `RP_FRENZY_*`). Jackpot: an epic at the party's feet at once.
- **Her check:** taking a loud card queues one check (`rpChecks`); it starts once the cards are closed and her visit is idle, through
  `startVisit` with its kind, which is never a fake-out. On her way or at your door: after that visit. In the shower or the bath: as soon
  as she is out. Asleep: a woken visit. Jackpot's is a chat. No Noise anywhere (`test/picks.ts`). The first loud card: his passing
  thought "(She definitely heard that.)" (`rpLoud`). The log's `rp_check`.
- **My calls:** a check queued during a minigame or her lap sit waits until it ends; several loud cards make several checks, one after
  another. A run's pool for a pair is 14 cards (6 + 4 loot + 4 loud), so the offer stays three until a player has taken the pair's and
  the loot cards (then the last picks offer the loud cards left).

### RP4, 0.303.0 (#424): boss relics

- A boss down (the Gaoler, the Bellringer, the Inquisitor) queues his relic choice while he has relics not won (`S.g.relicWait`). It comes
  on the floor map, once his still and its card are done: his relics not won (3, then 2, then the last), iron frames, "THE GAOLER'S
  RELIC" / "Take one. It joins your cards for good.", no Skip or Reroll. The RPG holds (the map's away pick waits too). Esc or the close
  box puts it off: it comes again at the next floor map. A relic taken (`S.g.relics`, saved) is a normal card in the pool for good; a
  loud relic carries her check. Monday too: the relic waits in the pool for Tuesday's bar. The dev panel's forced kills queue it.
- The relics' effects: Turnkey's Chain (Taunt drags the enemy at the back to the front, Staggered; never a boss), Cell Key (Backstab's
  first stab on a Staggered enemy drops an item), Gaol Bell (the first kill in every fight drops an item), Toll (Fire stuns each enemy
  it hits 1 s), Hollow Bones (double damage during Last Stand), The Great Bell (a boss drops two more items), Brand (Frost Judges its
  target), Confession (30% more damage in the smoke), Pyre (a crit burns the enemy for half the hit over 3 s).
- **My call:** the choice comes on the floor map (the first screen after his still and its card); the spec's "in the dungeon, before the
  floor map" has no screen of its own between them. The sim bots pick the path on the frame the map comes up, so they never see it
  (RP5's card bot takes relics through the rules).

### RP5, 0.304.0 (#425): the card bot, the sims, the targets

- **The card bot** (`test/sim.ts`): the good bot opens a waiting pick when the RPG is in front and she is not coming, reads the cards
  `BOT_CARD_SEC` (3 s; the RPG holds, real life runs on), then takes the first of a fixed priority (hero cards that answer the bosses
  first, then the loud cards, then the rest); never skips or rerolls; takes a boss's relic at the map the same way. The idle bot never
  opens the cards. `NOCARDS=1` is the good bot without them (R3's baseline).
- **Targets** R1 to R4 in `test/targets.py` (and `balance-targets.md`, section R). The log's run-picks events are in `tech.md`.
- **My call: a checkpoint's picks come with the night's first run from it only** (`rpCkpt`). Given to every run, the good bot started every
  run from floor 6, took the 2 free picks (one of them often loud), banked and started again: about 20 picks and 5 to 6 of her checks a
  night. With the rule: about 10 picks and 1.7 (Tuesday) to 2.7 (Wednesday) checks a night (seeds 1 to 6, three nights).
- **Measured (the board, `test/targets.py`, before on 0.303.0 and after):** R1 PASS (the first pick on floor 1 in 53 of 53 runs); R2 PASS
  on few runs (floors 1 to 5: median 4 picks, 5 runs; no bot run lasted 10 floors); R3 PASS (3.0 checks a night, max 7; catches 0 with
  and without cards); R4 n/a (the playtest log). C3: floors a night 11.5 -> 11, the best checkpoint up 1.7 -> 0.8 a night (FAIL both);
  C4: night 1 runs end on 2.6 -> 2.5 (FAIL both); C5: careful wipes 0.05 -> 0.62, greedy 1.93 -> 1.71 (FAIL both); C7: the Gaoler on
  attempt 2 both (PASS). The board's bots are not seeded for the game's own dice: C5's jump is one bot (24 wipes, the others 0 or 1) that
  killed the Gaoler on Monday and then started every run from floor 6 underpowered, wiping there with no card in play mostly.

### RP6, 0.308.0 (#432): only cards that fit

- `cardFits(card)` (`systems/picks.ts`): a hero card fits when `skillOwned(hero, slot)`; `cardPool()` and the relic choice
  (`relicCards`) use it. `CardDef.slot` 0 is the auto attack (RP7's cards). `test/picks.ts`: seeded offers over four tree states (skill 1
  only, skill 2 only, the ultimate only, all; every relic won; a reroll in each run): no offer holds a card its hero can't use.
- **My call (a flag):** the relic choice follows the rule too, so a boss whose remaining relics all need a skill not bought offers no choice
  that time; they come at a later kill once the skill is bought. A Tuesday Gaoler kill is unaffected (Turnkey's Chain and Cell Key are
  skill 1, Gaol Bell loud).

### RP7, 0.309.0 (#433): ten new cards

- The ten cards of §5b, each its own id and effect: `autoCards` in `systems/battle.ts` (Measured Blows and Cold Bolt count each hero's
  auto attacks; Sunder stacks on the Stab's target, read in `hitEnemy` with Kindling), Deep Cut's bleed in `dots`, Two Hands in the
  Priest's auto heal, Quickening in Mend, Rally Cry counted in `attackHero` and paid in `tauntEnds` (`systems/picks.ts`, from the night's
  Taunt timer), Deep Pockets on the floor's last victory (`systems/dungeon.ts`), Gilded Floors in `dropGold`. Numbers `RP_*` in tuning.ts;
  the cards' words are built from them. `test/picks.ts`: each effect, and the no-repeat check over 39 cards.
- **My calls:** Sunder sits on the Stab's target (the front enemy, as the Stab hits); Quickening never shortens Mend's own cooldown (it would
  feed itself) and touches skills 1 and 2, not the ultimate's charge; Two Hands' second hero is the next most hurt below full health; Rally Cry
  counts each enemy once a Taunt and normal hits only (a taunted Smash or EXECUTE has its own share); Deep Cut's bleed adds up across the two
  stabs (the rest of the first carries into the second's 4 s); Deep Pockets' item drops where the last pack fell, not at the door (the words
  say so: "when its last pack falls"; the spec's "at its door" would need a drop the party walks past later).
- The card bot's priority gains them (Quickening, Rally Cry and Two Hands after the boss answers; the auto attack and Fire ones after Chain
  Fire; the two loot cards among the loot).

### RP8, 0.310.0 (#434): the balance band

**How it was measured (a divergence, flagged):** the brief's method, the card bot forcing one card at a time on its own nights
(`FORCE_CARD`, `test/scripts/cardband.py`: good bot, seeds 1 to 6, Monday to Thursday, read Tuesday to Thursday), cannot resolve 8 to 20%:
the nights drift apart the moment a card changes anything (a gold pile, a drop, a floor deeper), and Gilded Floors, which touches no fight,
read clear time +11% and damage taken +26% there. So each card was measured on a **paired run bench** (`test/scripts/cardbench.ts`): 60
runs of floors 2 to 7 (18 fights, the boss on floor 5, an elite floor in six), the same packs and seeds with and without the card, HP,
cooldowns and ultimates carried from fight to fight, every skill and the ultimate owned and cast when ready, no gear with enemies scaled
as zonebench (its base reproduces the bots' Tuesday to Thursday fights: 9.4 s and 121 damage taken a fight against the bots' 9.2 s and
120). A goblin that shows up is caught.

**The measures:** clear (s a fight, down), taken (damage a fight, down), healed (HP back a fight, up), items (per run, up), gold (dropped,
up), sets (set pieces, up). A normal card 8 to 20%, a loud card 15 to 40%.

| Card | Kind | Measure | First | Final | Band | Change |
|---|---|---|---|---|---|---|
| shieldThrow | normal | clear | +4.8% | +4.8% | **flag, low** | no number (a rule) |
| ironVow | normal | taken | +0.0% | +0.0% | **flag, low** | no number; Hook and Shove are rare |
| toTheLast | normal | healed | -0.2% | -0.2% | **flag, low** | tried `RP_TO_THE_LAST` 1.5: +0.0%; kept |
| markedForDeath | normal | clear | +2.6% | +2.6% | **flag, low** | tried `RP_MARKED_SEC` 8: +3.9%; kept |
| blindPanic | normal | taken | +2.9% | +2.9% | **flag, low** | no number |
| longCon | normal | items | +0.9% | +0.9% | **flag, low** | tried `RP_LONG_CON_SEC` 3: +1.0%; kept |
| chainFire | normal | clear | +0.9% | +0.9% | **flag, low** | tried `RP_CHAIN_FIRE` 2: +1.0%; kept |
| hardFreeze | normal | taken | +1.8% | +1.8% | **flag, low** | no number |
| afterglow | normal | clear | +1.6% | +1.6% | **flag, low** | tried `RP_AFTERGLOW_PCT` 0.6: +1.8%; kept |
| overflow | normal | taken | +22.9% | +17.0% | in | `RP_OVERFLOW_SHARE` 1 -> 0.6 (new: the share of the overflow that becomes a shield; the cap never bound) |
| judgment | normal | healed | +0.9% | +0.9% | **flag, low** | its heal is the mark's own (`MARK_JUDGED_HEAL`, shared) |
| dawnbreak | normal | taken | +11.7% | +11.7% | in |  |
| measuredBlows | normal | clear | +2.6% | +2.6% | **flag, low** | tried every 2nd: +3.8%; with Backstab (always owned) that is the partner run; kept |
| rallyCry | normal | healed | -1.0% | -1.0% | **flag, low** | tried `RP_RALLY_PER` 0.1, max 0.5: -0.9%; kept |
| sunder | normal | clear | +3.6% | +9.2% | in | `RP_SUNDER_PER` 0.03 -> 0.1, `RP_SUNDER_MAX` 0.3 -> 1 |
| deepCut | normal | clear | +0.5% | +0.5% | **flag, low** | tried `RP_DEEPCUT_PCT` 1.5: +2.9%; kept |
| coldBolt | normal | clear | +1.0% | +1.0% | **flag, low** | tried every 2nd: +1.4%; every 3rd with Shatterpoint: +1.0%; kept |
| kindling | normal | clear | +3.4% | +9.1% | in | `RP_KINDLING_PCT` 0.15 -> 0.5 |
| twoHands | normal | healed | +0.0% | +0.0% | **flag, low** | tried `RP_TWOHANDS_PCT` 1: +1.2%; kept |
| quickening | normal | clear | +5.8% | +8.8% | in | `RP_QUICKEN_SEC` 1.5 -> 3 |
| eliteBlood | normal | items | +7.6% | +16.0% | in | `RP_ELITE_BLOOD` 2 -> 3 |
| tally | normal | items | +10.0% | +10.0% | in |  |
| goblinsScent | normal | items | +13.8% | +13.8% | in |  |
| deepPockets | normal | items | +9.4% | +9.4% | in |  |
| gildedFloors | normal | gold | +100.0% | +12.4% | in | `RP_GILDED_MULT` 2 -> 1.15 |
| setHunter | normal | sets | +77.1% | +77.1% | **flag, high** | a rarity share: sets are 0.6 a run, items do not move |
| reliquary | loud | items | +28.0% | +28.0% | in |  |
| raidCall | loud | clear | +28.0% | +28.0% | in |  |
| bloodFrenzy | loud | clear | +7.1% | +17.0% | in | `RP_FRENZY_PER` 0.1 -> 0.3 |
| jackpot | loud | items | +0.9% | +0.9% | **flag, low** | a fixed epic a run: its share depends on the run's length |
| turnkeysChain | normal | clear | +2.5% | +2.5% | **flag, low** | no number |
| cellKey | normal | items | +8.2% | +8.2% | in |  |
| gaolBell | loud | items | +27.7% | +27.7% | in |  |
| toll | normal | taken | +16.4% | +16.4% | in |  |
| hollowBones | normal | clear | +5.9% | +8.1% | in | `RP_HOLLOW_BONES` 2 -> 3 |
| greatBell | loud | items | +2.7% | +2.7% | **flag, low** | a boss a run: +2 items on 64 |
| brand | normal | healed | +0.0% | +0.0% | **flag, low** | the mark's own heal |
| confession | normal | clear | +4.6% | +9.2% | in | `RP_CONFESSION` 0.3 -> 0.7 |
| pyre | loud | clear | +2.7% | +2.7% | **flag, low** | tried `RP_PYRE_PCT` 2: +6.0%; kept |


**Flagged for the design chat (rule problems, not numbers):** 20 cards stay under 8% (one over 20%):
- **Heal cards barely heal:** To the Last, Rally Cry, Two Hands, Judgment, Brand. At the week's fair difficulty the party's healing (Mend,
  Smite's auto heal) already covers the damage between fights; extra healing has little to land on. Raising their numbers did nothing.
- **Payoffs that rarely fire:** Chain Fire (a Fire kill), Cold Bolt (a Chill only Bash cashes; with Shatterpoint too), Measured Blows (Fire
  and Backstab spend the Stagger first), Marked for Death, Deep Cut, Long Con and Afterglow (the ultimates come once or twice a run).
- **Rules with no number:** Shield Throw, Iron Vow (Hook and Shove are rare), Blind Panic, Hard Freeze, Turnkey's Chain.
- **Per-run or per-boss gains:** Jackpot (one epic a run), The Great Bell (a boss a run), Pyre (crits are rare outside Backstab).
- **Set Hunter** moves set pieces +77% but they are 0.6 a run: items don't move. A rarity-share card can't be read on items.
- The flagged cards keep their numbers (the tried values are in the table); none was raised past what it already was.

### RP9, 0.312.0 (#436): the loud cap

- `n.rpLoud` counts the night's loud cards taken (a relic's loud card too); `loudOpen()` is the loud slot's switch: at `RP_LOUD_CAP` (3)
  the slot draws what the second slot draws (a hero card of the pair, or two different heroes before it is set, or a loot card). Rerolls
  too. The night is a new state each night, so morning resets it.
- `test/picks.ts`: a bot that takes every loud card over six runs in one night gets 3; before the cap every offer holds one, after it none
  (57 offers), every offer still three cards and the pair kept; a reroll after the cap; the next night's offers have it again.
- **R3 (the board, good and no-card bots, 7 nights):** 2.8 checks a night, max 3 (0.310.0: 5.7). Catches 0 with and without cards. R1, R2 PASS.
- Seeded sims: Monday byte for byte the same; the 3-night run's Wednesday: her visits 10 -> 5, depth 8 -> 9, gold 1,295 -> 2,020, runs 7 -> 8.

### RP10, 0.313.0 (#437): cuts and rewrites

- **Cut:** Iron Vow, Shield Throw, Long Con, Afterglow, with their code (the Hook/Shove block, the last-in-line Bash, Heist's extra
  seconds, the burning floor and its status-row entry and icon) and their numbers. The bot's priority loses them.
- **Rewritten (15), as §5c**, each with a new effect id (`fx`; `test/picks.ts` checks every card's `fx` is its own and none is a tree
  node or rule, a legendary, a set, a blessing or a zone bonus); numbers in tuning.ts, the words read them:
  Measured Blows (Slash also hits the second enemy, `RP_MEASURED_SHARE` 1), Rally Cry (Staggers who hit Dutch, when Taunt ends), Turnkey's
  Chain (Taunt ready when Dutch takes a Smash or EXECUTE), To the Last (Last Stand revives the downed at `RP_TO_THE_LAST` 30%), Marked for
  Death (Backstab marks the toughest: a boss, an elite, else the most health; `RP_MARKED_SEC` 6), Deep Cut (a Backstab kill: the whole
  cooldown back, instead of the usual half once a cast), Blind Panic (Smoke Bomb breaks every wind-up), Chain Fire (each Fire hit splashes
  `RP_CHAIN_FIRE` 50% on the enemies beside it), Cold Bolt (`RP_COLDBOLT_MULT` 2x under `RP_COLDBOLT_BELOW` 50% health), Brand (the next
  skill hit on Frost's target `RP_BRAND_MULT` 2x), Judgment (Ward blocks one Smash or EXECUTE), Two Hands (once a fight, the first hero who
  would go down stays at 1 and gets Smite's heal), Jackpot (`RP_JACKPOT_EPICS` 1 epic from every elite; its check is still a chat; nothing
  drops when it is taken), The Great Bell (`RP_GREAT_BELL` 2 more from bosses and elites), Pyre (a kill burns the enemies beside it,
  `RP_PYRE_PCT` 20% of their max health over 3 s).
- **The Tuesday pool:** Dutch 2, Hixx 3, Hudzor 3, Arkbishop 3, 6 loot. Every pair's pool holds 11 or more with the loot cards, so 10 picks
  are never dead, even after the night's loud cap.
- **The status row:** Taunt's tooltip names Rally Cry and Turnkey's Chain; Ward's says whether Judgment's block is still there.

**My calls, for Paweł's review:**
- **Chain Fire's "its target":** Fire hits every enemy in the build, so each hit splashes half onto the enemies beside the one it hit (a
  middle enemy takes up to two splashes). RP11 judges it on that reading.
- **Judgment's "on its hero":** Ward covers the whole party in the build, so it blocks the first Smash or EXECUTE during it, on whoever it
  hits; the words say "Ward also blocks one Smash or EXECUTE".
- **Two Hands needs Arkbishop up** (Smite is his); the save resets every fight.
- **Turnkey's Chain needs Taunt on cooldown** (a ready Taunt has nothing to give back); To the Last's revive comes with the cast.
- **Marked for Death marks when Backstab is cast** (before the stabs), so the stabs crit on it when it is the target.

**Flags:**
- **The 10th offer of a run with Dutch in the pair, after the night's loud cap, has two cards** (11 cards for 10 picks). No pick is dead.
- Seeded sims: Monday byte for byte the same; the 3-night run's Wednesday: depth 9 -> 7, her visits 5 -> 7, stars 2 -> 3, gold 2,020 -> 858,
  banked 7 -> 8, runs 8 -> 9.

### RP11, 0.314.0 (#438): judged where it matters

**The bench's modes** (`test/scripts/cardbench.ts`, `MODE`):
- **fair** (RP8's): floors 2 to 7, 60 runs; clear time, damage taken, items, gold, set pieces.
- **frontier:** the same runs with every enemy's health and attack (the pack's reserve too) grown 3 floors (`FRONT` 3:
  `ENEMY_HP_GROWTH` and `ENEMY_ATK_GROWTH` cubed), 200 runs; wipes per run. The base wipes 80 of 200 runs (0.40).
- **boss:** the Gaoler (floor 5, the bench's boss floor) from full health at the floor's level, 100 runs; the fight's length, its wipes
  and the damage the party takes in it. The base wins all 100 in 39.3 s.
- **Fixed on the way (the bench):** a wipe sets the phase to `fallen`, which the bench read as a victory. No fair-mode run wiped, so RP8's
  table is unchanged by the fix; the frontier needed it.

**Retuned:** Sunder's cap 1 -> 0.7 (the boss ceiling: 29.6% -> 24.0%), Cold Bolt x2 under half -> x3 under 70% (5.2% -> 12.2%), Chain
Fire's splash 0.5 -> 1.25 (3.6% -> 8.3%), Jackpot's epics 1 -> 4 an elite (4.0% -> 16.1%), The Great Bell 2 -> 3 (10.5% -> 16.8%), Hollow
Bones 3 -> 2 (the ceiling: 34.2% -> 16.8%), Pyre's burn 0.2 -> 0.3 of max health (8.7% -> 12.5%; 0.35 crossed the ceiling at 26.8%).
**Cut: Hard Freeze** (the Gaoler's fight 0.7% shorter and 13% more damage taken: under 8%, as decided).

**The per-card table** (gain on the card's own measure, the better way positive; boss = the Gaoler's fight length; band 8 to 20%, loud 15
to 40%; ceiling 25% on the boss fight):

| Card | Kind | Judged on | Gain | Boss fight | Band |
|---|---|---|---|---|---|
| markedForDeath | normal | clear, boss | clear +9.2%, boss +21.1% | -21.1% | in (boss over 20%, under the ceiling) |
| chainFire | normal | clear | +8.3% | -3.9% | in (retuned) |
| sunder | normal | clear | +8.6% | -24.0% | in (retuned for the ceiling) |
| deepCut | normal | clear | +11.0% | -2.4% | in |
| coldBolt | normal | clear | +12.2% | -13.5% | in (retuned) |
| kindling | normal | clear | +9.1% | -11.3% | in |
| quickening | normal | clear | +8.8% | -9.8% | in |
| confession | normal | clear | +9.3% | -12.1% | in |
| twoHands | normal | wipes | +12.5% fewer | 0 | in |
| toll | normal | wipes | +10.0% fewer | -1.9% | in |
| eliteBlood | normal | items | +16.0% | 0 | in |
| tally | normal | items | +10.0% | 0 | in |
| goblinsScent | normal | items | +13.8% | 0 | in |
| deepPockets | normal | items | +9.4% | 0 | in |
| cellKey | normal | items | +8.2% | 0 | in |
| gildedFloors | normal | gold | +12.4% | 0 | in |
| setHunter | normal | sets | +77.1% | 0 | in (stays, as decided: about one piece every two runs) |
| reliquary | loud | items | +28.0% | 0 | in |
| raidCall | loud | clear | +28.0% | -7.6% | in |
| bloodFrenzy | loud | clear | +17.0% | -3.5% | in |
| jackpot | loud | items | +16.1% | 0 | in (retuned) |
| gaolBell | loud | items | +27.7% | -0.2% | in |
| greatBell | loud | items | +16.8% | 0 | in (retuned) |
| measuredBlows | normal | clear | +4.4% | -0.9% | **flag, low**: its share is at the most (the second enemy takes the whole Slash) |
| rallyCry | normal | clear | +1.2% | -0.9% | **flag, low**: no number |
| brand | normal | clear | +1.4% | -8.3% | **flag, low**: x4 gives +3.3% |
| turnkeysChain | normal | boss | -0.3% length, +9.1% taken | +0.3% | **flag, low**: no number |
| toTheLast | normal | wipes | -2.5% (more) | 0 | **flag, low**: no number moves it (30% revive) |
| blindPanic | normal | wipes, boss | -1.3% wipes; +2.0% boss taken | 0 | **flag, low** |
| overflow | normal | wipes | -3.7% (more) | 0 | **flag, low** (fair: 17% less damage taken) |
| judgment | normal | wipes, boss | -5.0% wipes; +3.7% boss taken | -0.3% | **flag, low** |
| dawnbreak | normal | wipes | +3.8% fewer | -0.5% | **flag, low** (fair: 12% less damage taken) |
| hollowBones | normal | clear | +5.8% | -16.8% | **flag, low**: x3 is +8.1% but -34.2% on the boss; no number fits both |
| pyre | loud | clear | +12.5% | -24.0% | **flag, low**: 0.35 is +14.3% and -26.8%; no number fits both |
| hardFreeze | normal | boss | +0.7% length, -13.4% taken | -0.7% | **cut** |

**Flags:**
- **11 cards are rule problems** (low above; 23 of 34 in band): the frontier's wipes don't move for the healing and the big-move cards, and the bench's
  hand casts every skill the moment it's ready (Bash answers every Smash), so the Gaoler never wipes it (0 of 100, at any level or a
  slower hand tried: REACT 3 to 10 s, BOSS_LV -2 to -4). Boss cards can only show in his fight's length and the damage taken.
- **The frontier is noisy:** 80 wipes in 200 runs moves about 9% (one standard deviation, paired runs less); twoHands and toll are just
  past that, the rest inside it.
- **The bench's boss is the Gaoler alone:** the Bellringer and the Inquisitor at their floors' levels with no gear are almost never beaten
  (1 of 60, 0 of 60), so they can't judge a card.

**The board (`test/targets.py`, full; 0.310.0 -> 0.314.0):** R1 PASS -> PASS (the first pick on floor 1 in 56 of 56); R2 PASS -> PASS;
**R3 5.7 -> 3.0 checks a night, max 3: FAIL -> PASS** (catches 0 with and without cards); C3 9.5 -> 11 floors a night, the best
checkpoint up 1.2 a night (FAIL both: the checkpoint half); C4 3.8 -> 3.6 (PASS both); C5 careful 0.19 -> 0.1, greedy 1.79 -> 4.14 a night
(FAIL both); C7 the Gaoler on attempt 1 -> 1.5 (FAIL both: under 2).
- **C5's greedy 4.14 is two bots' weekends** (16 and 21 wipes on Saturday and Sunday each): a deep checkpoint start that wipes again and
  again. The board's bots aren't seeded for the game's dice, so it was checked apart: six greedy bots, seven nights each, on 0.310.0, on
  0.314.0, and on 0.314.0 with Hard Freeze put back: 2.05, 2.33 and 3.57 wipes a night, the same spirals in each (0.310.0's seed 1: 15 and
  16). Noise from those spirals, not this work, and not Hard Freeze's cut.
- Seeded sims: Monday byte for byte the same; the 3-night run's Wednesday: Mood 0 -> 1, stars 3 -> 2, gold 858 -> 1,856.

### RP12, 0.315.0 (#439): the bench, fixed

The bench only (`test/scripts/cardbench.ts`, `test/sim.ts`); the game is untouched and the seeded sims are byte for byte the same.
- **Boss mode measures the damage the party takes in the fight** (band 8 to 20%, loud 15 to 40%); the fight's length stays the measure for
  the 25% ceiling. Each boss is reported apart: won share, length, damage taken.
- **The Bellringer meets the good bot's own party.** `SNAP_GEAR=file` on the sim writes the seeded good bot's party (levels, gear, tree) the
  first time it meets each boss floor; `SNAPS=` hands those to the bench, which fights the Bellringer at full size against them (every skill
  owned, as in fair mode, plus the bot's own nodes). The seeded good bots (seeds 1 to 6, seven nights) meet him on Tuesday to Saturday at
  levels 12 to 18; seed 3 never gets there.
- **Base win rates:** the Gaoler (floor 5, the bench's party at level 7, enemies at fair mode's share) 60 of 60 in 39.1 s, 536 damage taken;
  **the Bellringer (floor 10, five seeded parties) 58 of 60 (97%)** in 94.8 s, 2,862 taken: he can judge a card. **The Inquisitor
  (floor 15) can't:** no seeded good bot reaches him in week one (seeds 1 to 6), so there is no party to give him.
- **Frontier mode runs 600 runs by default** (the base wipes 239 of 600, 0.40).

### RP13, 0.316.0 (#440): the last card round (the list is frozen until the playtest)

Every card re-measured on RP12's bench: fair (60 runs), frontier (600), and both bosses the bench can judge (the Gaoler, the Bellringer
against the good bot's parties). Bands as before (8 to 20%, loud 15 to 40%, on the card's own measure); the ceiling: no card makes either
boss fight more than 25% shorter.
- **Cut (8): Brand, Turnkey's Chain, To the Last, Blind Panic, Overflow, Judgment, Dawnbreak, Hollow Bones**, with their code (Frost's
  priming, the Taunt refresh, Last Stand's revive, the smoke's wind-up break, Mend's shield, Ward's block, Miracle's stun, Last Stand's
  damage), their numbers and their status-row lines. None of them dropped a hero's Tuesday pool under 2.
- **Kept and flagged: Measured Blows (+4.4%) and Rally Cry (+1.2%)**, Dutch's only two Tuesday cards. Their numbers are the design chat's.
- **Pyre: 60% of max health over 3 s, and bosses don't burn** (the words say so). See the divergence under my calls.
- **Sunder's cap 70% -> 60%:** the Bellringer's fight was 27.5% shorter with it (over the ceiling); now 24.7% (the Gaoler 21.0%), clear
  time still +8.1%.
- **Chain Fire and Judgment as read:** Chain Fire stands (+8.3%, the bosses 3.8% and 4.5%); Judgment is cut on the fixed bench (the
  frontier's wipes 0.0%, the Gaoler 3.9% less damage, the Bellringer 0%: he never Smashes or EXECUTEs).

**The per-card table** (the gain on the card's own measure, the better way positive; the boss columns are the fight's length, then the
damage taken):

| Card | Kind | Judged on | Gain | Frontier wipes | Gaoler (length, taken) | Bellringer (length, taken) | Verdict |
|---|---|---|---|---|---|---|---|
| markedForDeath | normal | clear | +9.2% | +11.7% more | -21.7%, -23.5% | -20.5%, -24.8% | in |
| chainFire | normal | clear | +8.3% | -13.8% | -3.8%, -12.5% | -4.5%, -11.2% | in |
| sunder | normal | clear | +8.1% | -1.7% | -21.0%, -25.2% | -24.7%, -31.5% | in (retuned for the ceiling) |
| deepCut | normal | clear | +11.0% | -5.9% | -2.3%, -7.6% | +0.3%, -1.7% | in |
| coldBolt | normal | clear | +12.2% | -5.9% | -13.2%, -20.0% | -10.7%, -18.0% | in |
| kindling | normal | clear | +9.1% | +1.3% | -11.1%, -12.2% | -13.4%, -19.4% | in |
| quickening | normal | clear | +8.8% | -27.6% | -9.8%, -34.0% | -3.9%, -48.2% | in |
| confession | normal | clear | +9.3% | +13.0% | -12.0%, -17.7% | -12.9%, -17.3% | in |
| twoHands | normal | wipes | 15.1% fewer | -15.1% | 0, 0 | +0.5%, +0.1% | in |
| toll | normal | wipes | 18.8% fewer | -18.8% | -1.4%, -9.7% | +0.7%, -8.5% | in |
| eliteBlood | normal | items | +16.0% | | 0 | 0 | in |
| tally | normal | items | +10.0% | | 0 | 0 | in |
| goblinsScent | normal | items | +13.8% | | 0 | 0 | in |
| deepPockets | normal | items | +9.4% | | 0 | 0 | in |
| cellKey | normal | items | +8.2% | | 0 | 0 | in |
| gildedFloors | normal | gold | +12.4% | | 0 | 0 | in |
| setHunter | normal | sets | +77.1% | | 0 | 0 | in (as decided) |
| reliquary | loud | items | +28.0% | | 0 | 0 | in |
| raidCall | loud | clear | +28.0% | -68.2% | -7.4%, -25.3% | -0.8%, -5.3% | in |
| bloodFrenzy | loud | clear | +17.0% | -12.1% | -3.4%, -3.1% | -5.4%, -9.4% | in |
| jackpot | loud | items | +16.1% | | 0 | 0 | in |
| gaolBell | loud | items | +27.7% | | +0.1%, +1.4% | +1.6%, +2.9% | in |
| greatBell | loud | items | +16.8% | | 0 | 0 | in |
| pyre | loud | clear | +17.6% | +5.4% more | -1.9%, -8.2% | +0.8%, -5.2% | in (bosses don't burn) |
| measuredBlows | normal | clear | +4.4% | +7.1% more | -0.4%, -3.6% | -0.9%, -2.5% | **kept, flagged** (Dutch's Tuesday pool) |
| rallyCry | normal | clear | +1.2% | +5.4% more | -1.0%, -4.8% | +0.1%, -0.8% | **kept, flagged** (Dutch's Tuesday pool) |
| brand | relic | clear | +1.4% | +9.6% more | -8.5%, -5.2% | -7.8%, -12.8% | cut |
| turnkeysChain | relic | boss taken | -9.2% (more) | +3.3% more | +0.4%, +9.2% | 0, 0 | cut |
| toTheLast | normal | wipes | -2.1% (more) | +2.1% more | 0, 0 | +0.1%, +1.3% | cut |
| blindPanic | normal | wipes, boss | 1.3% fewer | -1.3% | 0, -2.4% | +0.4%, -3.9% | cut |
| overflow | normal | wipes | -0.4% (more) | +0.4% more | -0.3%, -24.7% | +1.0%, -27.5% | cut (see the flags) |
| judgment | normal | wipes, boss | 0 | 0 | 0, -3.9% | 0, 0 | cut |
| dawnbreak | normal | wipes | 3.3% fewer | -3.3% | +0.3%, -6.7% | -0.8%, -3.1% | cut (see the flags) |
| hollowBones | relic | clear | +6.6% at x3 (120 runs; x2 +5.4%) | +8.8% more | -17.1%, -20.5% (x3) | -16.5%, -24.6% (x3) | cut (x4: +7.7%, the Gaoler -25.9%) |

(The cut cards' rows are their readings on the fixed bench before the cut, at their numbers then; Hollow Bones with a boss taking half,
as the brief asked.)

- **The pools after RP13:** Tuesday (skill 1 only): **Dutch 2, Hixx 3, Hudzor 3, Arkbishop 2**, 6 loot, 4 loud. With every skill owned:
  the same (no card is left for skill 2 or an ultimate but the Inquisitor's Confession). Relics: the Gaoler 2 (Cell Key, Gaol Bell), the
  Bellringer 2 (The Toll, The Great Bell), the Inquisitor 2 (Confession, Pyre). 26 cards.
- **R3** (the board, good and nocards bots): 3 checks a night, max 3: PASS.
- Seeded sims (good and idle, seeds 1 to 3, Monday; the 3-night good run): Monday byte for byte the same; the 3-night run's Wednesday:
  her visits 7 -> 6, Mood 1 -> 3, stars 2 -> 3, gold 1,856 -> 880, banked 8 -> 7, runs 9 -> 8 (depth 7, no wipes, both).

**My calls, for Paweł's review:**
- **Pyre diverges from the brief.** The brief: a boss takes half, then raise the number into band under the ceiling. With half, no number
  fits: the Bellringer summons his choir, every summon that dies sets him burning, and the fight shrinks far past the ceiling (0.1: clear
  +3.5%, the Bellringer -21.6%; 0.2: +7.7%, -34.6%; 0.4: +14.0%, -49.4%). Cutting it would have left the Inquisitor one relic (no choice),
  and keeping it small breaks "no card too small to notice". So bosses don't burn at all (`RP_PYRE_BOSS` 0) and the number went up to
  0.6: clear +17.6% (loud band), the bosses 1.9% and -0.8%. One number puts it back to half (`RP_PYRE_BOSS` 0.5).
- **Hollow Bones is cut** (a relic, no pool rule): with a boss taking half its clear gain stops at about 7.7% (x3 +6.6% over 120 runs, x4
  +7.7%), and x4 crosses the Gaoler's ceiling.
- **Judging survival cards on wipes** (§5c, unchanged) cuts Overflow and Dawnbreak, though their damage taken is down 17.3% and 11.6% in fair
  mode (Overflow also 24.7% and 27.5% on the bosses). The frontier's wipes don't move for them (+0.4% and 3.3% fewer over 600 runs). On damage
  taken they'd be in band: a design call, so it's flagged, not done.

**Flags:**
- **No card left for skill 2 or an ultimate** but Confession (the Inquisitor's relic): buying them no longer opens cards.
- **The relic choices are 2 cards now** (were 3), for all three bosses.
- **Smaller pairs run out of hero cards:** Dutch and Arkbishop hold 2 each, so a Dutch and Arkbishop run has 4 hero cards; in a 300-run test
  of the first 6 picks, 569 of 3,000 offers came when the pair's hero cards were all taken (the offer leads with loot then; the offer code
  is unchanged). Every pair still fills 10 picks with loot.
- **Measured Blows and Rally Cry** need a number or a rewrite from the design chat (Measured Blows' share is already the whole Slash).
- **The Inquisitor can't judge anything in week one** (RP12): Confession and Pyre are his, judged on the other two.

### Shield Throw back, 0.359.0 (#503)

**Paweł decided** (housekeeping, 2026-12-20, answering #494's dead pick): Shield Throw returns as Dutch's Bash card, "Bash also hits
the last enemy in line. Both are Staggered." (`fx` `bashLastInLine`, skill 1). RP10 cut it because Bash was then a rare cast; since
B1 (#492) Bash is skill 1, cast every few seconds. The last enemy in line (the one furthest back, standing in its place) gets the whole
Bash: the hit, the Stagger, the stun, a broken shield, a stopped Smash. Dutch's Tuesday pool is 2 again, so every pair fills
`RP_MAX` after the loud cap and no pick opens empty (`test/picks.ts`, the pair check; #494's known case gone).
The paired bench (`test/scripts/cardbench.ts`, the same runs with and without it): clear time -6.5% over 180 runs (-8.2% over 60),
damage taken -7.9%, healing -8.2%; at the frontier (600 runs, 3 floors over) wipes -8.3% (408 to 374); a boss from full health:
the fight -1.4% (well under the 25% ceiling), damage taken -4.4%. **Flag:** on its own measure (clear time) it sits at the band's
low edge (8 to 20%) and a rule card has no number to raise; RP10's bench had it at +4.8%, "low".
**Build call:** the card bot takes it right after Rally Cry. Seeded sims byte for byte the same (cards are Thursday's, O4; the 3-night
run stops on Wednesday).

### RP14, 0.317.0 (#441): the pick log

The playtest log (`systems/plog.ts`, Export log in pause) gets one line per offer when its run ends: `rp_offer_end` with `offer` (its
number in the run), `cards` (the three shown), `out` (`pick`, `skip`, `reroll`, or `open` if the run ended with it up), `card` (the one
taken), `run` (`banked` or `wiped`) and `why` (`portal`, `sleep`, `wipe`, `dawn`, `unplugged`); the night is the line's own `n`. No UI.
On the way: `rp_offer` and `rp_pick` carried their counts as `n`, the log's night field (#443): now `offer` and `taken`; a run's end
reason no longer carries into the next night, and a Sleep bank says `sleep` (#444). A sample (seed 1, three nights, the good bot):

    {"n":1,"c":1285,"f":7,"s":133,"e":"rp_offer_end","offer":1,"cards":"deepCut,rallyCry,jackpot","out":"pick","card":"jackpot","run":"banked","why":"portal"}
    {"n":1,"c":1285,"f":7,"s":133,"e":"rp_offer_end","offer":2,"cards":"sunder,chainFire,reliquary","out":"pick","card":"reliquary","run":"banked","why":"portal"}
    {"n":1,"c":1501,"f":6,"s":482.2,"e":"rp_offer_end","offer":1,"cards":"deepCut,eliteBlood,goblinsScent","out":"pick","card":"deepCut","run":"banked","why":"sleep"}
