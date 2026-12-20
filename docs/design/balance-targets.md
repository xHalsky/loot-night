# Loot Night: the balance targets (the base for the balance pass)

(A copy of the project's `claude/loot-night-balance-targets.md`, committed with the balance pass, #275 to #282. The project doc
is the source; if they differ, the project doc wins.)

**Drafted 2026-12-05; every question answered by Paweł on 2026-12-07** (section 5). Handed off the same day:
`claude/loot-night-balance-handoff.md`. Every value is *start*. Where an earlier doc already set a target, it is kept and
named; everything marked **new** is my proposal, **decided** is Paweł's. Precedence: `claude/loot-night-decisions.md` >
this > the older docs' pacing targets. This is what `tuning.ts`, `NIGHT_SCHEDULE` and the sims are tuned against.

## 0. How this works

A target is what the player should feel, written as time and counts ("a tree node or two per run on night 1"). The
numbers in `tuning.ts` get changed until the sims, and later the playtest logs, hit the targets. The numbers serve the
targets, never the other way round.

**The rules of the pass** (from people who shipped balanced games):

1. **Double it or halve it first** (Sid Meier, via Soren Johnson). A number that is wrong is usually far off, so steps of
   10% only waste sim runs. Use 10 to 20% steps only once a value is in the right range.
2. **One change per run.** Re-run `test/`, `test/sim.ts` and `test/campaign.py` after each change, and log what moved.
3. **Everything has a place** (Anthony Giovannetti, Slay the Spire, GDC 2019). The goal isn't equal power. Every node,
   skill, legendary and Shop item should be a choice someone makes. Track how often each is bought or equipped, and how
   often it is in a good run. One nobody takes is not really in the game; one that is in every good run is too strong.
4. **Find out where they fail, not only that they fail** (Halo 3's user research). Logging where players died found an
   enemy that was too strong and a lava pit too many fell into. Section 3 is our version.
5. **Don't tune for yourself.** You and the bots are the expert testers. Diablo 3 tuned Inferno until its hardcore test
   team found it hard enough, then doubled it, and then had to nerf it in patches. Your audience includes friends who
   barely play games.
6. **Challenge is opt-in and pays more** (Hades' Pact of Punishment: more Heat, better bounties). Our version is the
   greed stars: the floor is easy to reach, depth and ★3 are the challenge, and they pay the chests.
7. **Failure costs time, never the build** (Darkest Dungeon). Red Hook said the rebuilding after a wipe of top heroes
   is what makes people put the game down. Their Radiant mode cut the grind, not the challenge.
8. **Costs grow exponentially, income grows linearly** (Anthony Pecorella, Kongregate, GDC 2015 and 2016). Buys come
   fast, then slow down. Typical cost growth is ×1.07 to ×1.15 per purchase.
9. **Easing is never visible** (Paweł, 2026-12-07). When the game helps a struggling player, it changes only what he
   can't read: the enemies' hidden numbers and her timing. Never his party's stats, his prices, or any number on his
   screen. If he notices it, he wonders what happened, and the help reads as a bug or as pity.
10. **Legendaries are events** (Paweł, 2026-12-07). A legendary must spike dopamine. If it's "the usual", it isn't.

### The bot (measured this way from 0.338.0, #471)

The board's numbers come from `test/sim.ts`. Its `good` bot (and the `distracted` one, the same bot with 40% of its attention
off the game) goes to town when its party is under 45% health or the bag is within two of full. Since 0.338.0 that trip
runs the same town routine the bot uses between nights: it equips what is an upgrade, then sells or salvages loose items
(cheapest salvage when it is short of Souls or materials, best sale when short of gold) for what it would have built. It
builds nothing on a mid-night bank (a build costs game time, so builds, identify, gambling and rerolls stay between nights).
A wipe sells nothing, as before. The idle, greedy and probe bots never bank, so their numbers did not move.
Feathers, Halo Shards and maps are never touched by the routine: they stay in the bag, and they do not count towards "the bag is within two of full" (items only; `BANKON=all` counts everything and stalls on some seeds).

The stall check (`T1`, and `test/scripts/depth.py`): a night where 3 banks in a row happen at floor 1 or 2 with the bag at
bagSize - 2 or more is printed as `STALL bot <kind> seed <s> night <n>`. Any STALL fails the board. A bot that
banks at floor 1 every run measures nothing about the game.

**Numbers measured before 0.338.0 are not comparable** (the old bot sold nothing on a bank and stalled on most seeds from
night 2). `SELLBAG=0` runs the old bot, for a before and after. The targets in this file did not change.

## 1. Who we balance for (decided, Paweł 2026-12-07)

Two players, one week:

- **The friend who barely plays sets the floor.** Never played an idle game, an RPG or a life sim. He finishes week one
  on the ★1 path (careful, a bit shallow), gets caught now and then, and wants the next night.
- **The loot friend** (the friend the game started as a gift for). Chases ★3, his record floor and legendaries. The
  challenge lives here, and it's opt-in.

Everything below is checked against both. If one target can't serve both, the first player wins on the base path and
the second wins on the greed path.

## 2. The target table

### A. The night and the week

| # | Target | Value | From | Measured by |
|---|---|---|---|---|
| A1 | A night to 01:00, real time | about 8 min (was about 6) (**decided**: longer nights) | Paweł 2026-12-07 | `test/sim.ts` |
| A2 | Stay to dawn (from Tuesday) | up to about 18 min (scaled with A1) | week one §5, scaled | `test/sim.ts` |
| A3 | Week one for a new player, replays included | 60 to 90 min (**decided**) | Q7 | playtest log |
| A4 | First kill after Let's go | **new** within 10 s | | sim |
| A5 | Longest stretch with no reward and no demand | **new** 45 s or less | rule 8 | sim, log |

**Longer nights** (decided, Paweł 2026-12-07: in playtests the night was over before he started having fun and getting
to grips with Age of Judgment). This settles the conflict between a floor of about 40 s, 10 to 12 floors a night and a
6-minute night: the floors and their count stay, and the night grows.
- **The dungeon clock slows by about a third** (*start* 96 s a game hour becomes about 128 s), so 20:00 to 01:00 is
  about 8 real minutes.
- **What scales with it** (it runs on the game clock): her routine's times (the shower from 21:30 and the rest), the
  phone script, Tiredness, Sleep from 23:00, bedtime and dawn. Monday's allowance stays one game hour, so it grows to
  about 128 s of play.
- **What stays per real second:** the pressure. E1's seconds between demands don't change, so a night holds about a
  third more demands. If the night only stretched, real life would get a third calmer.
- **What it changes in the economy:** nothing by design. The floors a night stay 10 to 12 (C3), so Souls (B1) and the
  week's progress hold. Re-check B1 to B12 anyway.

### B. The economy

| # | Target | Value | From | Measured by |
|---|---|---|---|---|
| B1 | Souls a night | 200 to 350, about 2,050 by Sunday | grid doc 6c | campaign sim |
| B2 | Tree nodes on Tuesday, the tree's first night (was night 1 until the tree went off on Monday: #490, Paweł 2026-12-20) | 1 to 2 per run | handoff 1.9, grid doc 6c | campaign sim |
| B3 | Ultimates | the first around nights 3 and 4; all four by Sunday | grid doc 6c | campaign sim |
| B4 | All four trees bought out | about two weeks | grid doc 6c | model |
| B5 | Gold: the next useful buy | **new** always within one night of play; never more than 1.5 nights of saving | rule 8 | campaign sim |
| B6 | Gold left unspent at a night's end | **new** less than the next two buys (a hoard means nothing worth buying) | rule 3 | log |
| B7 | Buildings | **new** one build or upgrade a night through Thursday | | campaign sim |
| B8 | Q4: the first promotion | after about 30 s of clicking | handoff 4.4 | sim |
| B9 | Q4: promotions | about one a night | week one §5 | campaign sim |
| B10 | The Shop | Flowers on night 1; the chair and the fridge take 2 to 3 nights; something worth buying every night to Thursday | handoff 4.6, week one §5 | model |
| B11 | Dollars from Friday on | a known gap: Q4 pays more than the Shop sells. Left as it is for the playtests and logged (**decided**) | week one §6, Q9 | log |
| B12 | Goodwill | **new** a careful player can afford one forgiveness (60) by Wednesday, and a Raid night (40) by Thursday | | campaign sim |
| B13 | Cost growth | tree +15% per buy; Q4 macros ×1.2 per one owned (was ×1.5) (**decided**) | grid doc 6c; Q10 | check |

**B13 note:** at ×1.2 Q4 lasts the week: more macros get bought. The macros' base costs and the promotion thresholds get
retuned so B8 to B10 still hold (the first promotion after about 30 s, about one a night), and macro income doesn't make
B11's surplus come before Friday.

### C. The fights

| # | Target | Value | From | Measured by |
|---|---|---|---|---|
| C1 | An encounter | 8 to 12 s | handoff 1.9 | sim |
| C2 | A floor with its walks | about 40 s | handoff 1.9 | sim |
| C3 | Floors a night | 10 to 12; the best checkpoint up about 3 a night | grid doc 6c | campaign sim |
| C4 | Night 1 runs end | around floors 3 to 5 | handoff 1.9 | sim |
| C5 | Wipes, a good player | **new** careful: none. Greedy at the frontier: about one a night | rule 6 | campaign sim, log |
| C6 | Every wipe has one cause he can name | **new** a boss move, being away, a missed heal; never "I don't know what happened" | rule 4 | playtest interviews |
| C7 | A boss, the first kill | on attempt 2 or 3 for a good player; never more than 4 with a sensible build (**decided**) | Q2 | log |
| C8 | A boss fight | **new** 40 to 70 s | | sim |
| C9 | Manual skills' share of party damage | about 40% without autocast; buying autocast gets back about half of it (**decided**: risky deep, safe shallow) | Q3 | sim |
| C10 | How long a party survives alone | about 60 s on floors 3 or more below the record; 15 to 20 s at the frontier; a boss wind-up while you're away can wipe (**decided**) | Q3 | sim (idle bot per floor band) |
| C11 | Party HP after a floor at his level | **new** 50 to 80% | | sim |

C9 and C10 tie real life to the RPG. They decide how much hiding from her costs, so they are the most important
numbers in the game's balance. The rule: **going deep is where hiding is risky; farming below your record is safe.**

### D. The loot

| # | Target | Value | From | Measured by |
|---|---|---|---|---|
| D1 | An item on the ground | every 3 to 5 s of combat | handoff 1.9 | sim |
| D2 | A rare or better | about every 30 s | handoff 1.9 | sim |
| D3 | The first legendary | on night 2, never night 1 (**decided**, Paweł 2026-12-07; replaces the handoff's "the first legendary on night 1" and `LEGENDARY_FIRST_BY` 80) | rule 10 | sim |
| D4 | An upgrade (▲) for one of the heroes | **new** 2 to 3 a night, at least 1 every night through Sunday | | campaign sim |
| D5 | Legendaries found by Sunday | 1 or 2 of the 8, the first included; no pity after the first (**decided**, rule 10) | Q6 | campaign sim |
| D6 | The first set bonus (2 pieces) | **new** Thursday or Friday | | campaign sim |
| D7 | The Deep star's chest | one item from tonight's deepest floor | decisions | |

**D3, the first legendary** (decided, Paweł 2026-12-07: moved to night 2, so even the first one lands as a surprise):
- **Night 1 can't drop one:** legendary odds are 0 until night 2 starts, the Deep chest and the boss drops included.
- **Night 2 always gives one,** at a moment he can't predict: *start* at a random drop between the night's 20th and 60th.
  If one drops on its own before then, that is the first, and the guarantee is spent. A replayed night 2 ("Tuesday,
  again") keeps the guarantee until it has paid.
- After the first, no pity (D5). The drop's presentation (making it feel like an event) is design work, outside this
  pass.

### E. Real life

| # | Target | Value | From | Measured by |
|---|---|---|---|---|
| E1 | Time between demands | the route's ramp (150, 112, 84, 63, 47, 35, 26 s, Monday's long first stretch to Sunday's), within 20%; per real second, so the longer night holds more demands (O7, #463: the old row 97, 81, 48, 34, 38, 27, 24 was the pre-route week) | onboarding route §12 | sims with `NIGHT_SCHEDULE` |
| E2 | Good bot's stars, Mon to Sun | 3, 3, 3, 2.5, 2.5, 2, 2 | week one §5 | `test/campaign.py` |
| E3 | Idle bot | unplugged by Tuesday | week one §5 | `test/sim.ts idle` |
| E4 | A new player on Monday | caught once, and he calls it his own fault | the roadmap | playtest |
| E5 | Unplugged, an average player | **new** once at most in week one | rule 7 | log |
| E6 | Caught with no warning | **new** never: each catch follows a tell he could have heard or seen | rule 4 | log (the tell before each catch) |

**E2 note:** today the good bot gets 3 stars every night. The Deep star's offset (record + 1) is the lever named in
week one §5.

### F. Failure and recovery

| # | Target | Value | From |
|---|---|---|---|
| F1 | The worst a failure costs | a wipe: one run's unbanked loot and gold (Souls kept). Unplugged: the night replayed, the RPG kept. Never the build | handoff 1.4, week one §1 |
| F2 | A night failed twice in a row | the replays ease it quietly (**decided**; below) | Q4, rule 9 |
| F3 | Items on a wipe | everything unbanked is lost, locked items too, **except in the grace period** below (**decided**) | Q5 |

**F3, the grace period** (decided, Paweł 2026-12-07): from a new game until the party first beats the Gaoler, a wipe
loses nothing. The unbanked items and gold stay in the bag, and the run end card says so. This stretch is the RPG's
tutorial, and it makes the Gaoler easier to beat. After the Gaoler's first kill, wipes cost the run as in F1, for good.
- The run end card's line (Paweł, 2026-12-20, #501): "Nothing lost until the Gaoler falls."
- The Gaoler's attempts during the grace period count toward C7 (*start*).

**F2, the quiet easing** (Paweł's rule: the goal is that he never sees it; his example: the enemies' HP down 10%, not
his party's HP up 10%). From the second replay of the same night (*start*; the third attempt):

| Lever | Per step (*start*) | Why it can't be seen |
|---|---|---|
| Enemies' max HP | −10% | Bars are proportional; fights just end a little sooner |
| Enemies' damage | −5% | His HP bars move a little slower; no number of his changes |
| Her visits | timer ×1.1 between visits (fewer of them) | He doesn't know her schedule to the second |
| Her tell before a catch | +0.3 s | A tell he barely made becomes one he makes |

- At most two steps (the third and fourth attempts); the easing ends when the night is passed, never carries over.
- **Never eased:** his party's stats, item stats, prices, drop rates, the stars' targets, the Deep floor, anything in a
  tooltip, or any number on screen. Before building, check that no tooltip or panel shows an enemy's max HP or damage as a
  number; if one does, ease what it doesn't show.
- The log records each step (`ease`, the night, the step) so the playtests can tell how often it fires; the player sees
  nothing.

### O. The onboarding route's targets (O7, #463; spec `claude/loot-night-onboarding-route.md` §12)

| # | Target | Value | Measured by |
|---|---|---|---|
| O1 | The Bellringer by Thursday | the good bot kills him by Thursday on 4 of 9 seeds or more | `test/targets.py` (9 good bots: `N_GOOD=9`) |
| O2 | The Inquisitor in the week | killed on at least 1 of 9 seeds | same |
| O3 | Souls a week | about 1,700, 0.324.0's (1,445 to 1,955) | same |
| O4 | Monday with Dutch's skills only | matches 0.328.0's: encounter 10 to 17 s, 8 to 13 floors, 2.7 stars or more, 150 to 250 Souls. The lever is `NIGHT_SCHEDULE[].hp`: enemies' hidden max HP x this, week one only, never shown | same |
| O5 | N1's Wednesday | Noise visits on Wednesday within 20% over the 0.314.0 reference (5.3, 8.7, 8.7, 9.0, 7.7, 10.7, 11.7 a night) | same |
| O6 | Length of the week | information: the good bot's night in real minutes | same |
| O7 | A new player's Monday | the route in 10 to 12 real minutes, the night in about 15 | the playtest (no bot) |
| O8 | Dollars | something worth buying every night to Saturday with the new stock (O8, 0.334.0: the Extras tab, two items a night, 19 to 349 dollars against 300, 670, 420 and 620 earned; the bots never shop, so no bot row: the playtest's) | the playtest |

**Levers used in O7 (smallest first):** enemy HP Monday 0.27, Tuesday 0.45, Wednesday 0.40 of normal (Thursday on: 1);
the Ossuary's floors 4 to 3 fights (`FLOOR_FIGHTS` [3, 3, 5]); visit multipliers by night 1.25, 1.1, 1.2, 1, 1, 2, 3.6.

### R. Run picks (docs/design/run-picks.md §9, RP5 0.304.0)

| # | Target | How it is measured |
|---|---|---|
| R1 | The first pick before floor 1 ends | the good bot: the floor of a run's first `rp_ready`, runs from floor 1, Tuesday on |
| R2 | 4 to 6 picks in a run from floor 1 through floor 5; 8 to 10 in a run of 10 floors or more | `rp_end`'s `earned` |
| R3 | Loud cards add at most 3 of her checks to a good bot's night; its catches a night up 0.5 at most | `rp_check` a night; the good bot against the same bot with `NOCARDS=1` |
| R4 | Every card taken 5% to 60% of the times it is offered | the playtest log (`rp_offer`, `rp_pick`): `test/targets.py --plog` |

### G. How it feels (the playtest)

| # | Target | Value | How |
|---|---|---|---|
| G1 | "How hard was that?" after each night (1 to 5, one tap on the results) | **new** median 2 to 3 Monday to Wednesday, 3 to 4 on the weekend | Halo 3's in-test pop-up ratings, kept to one question |
| G2 | "Play the next night?" | **new** yes 80% or more | the same screen |
| G3 | Quit points | **new** no single spot where more than 20% of players stop | log |

## 3. What the playtest build logs

Locally, with an Export log button in pause (no server). One line per event, the night, the clock and the floor:
- **Runs:** start floor, end floor, banked or wiped, the cause of a wipe (the last enemy move, heroes down in order, and
  whether he was away and for how long), unbanked items and gold lost (or kept, in the grace period).
- **Bosses:** attempts and the result of each, fight length.
- **Away:** every switch to Excel, the phone or the door, and its length; skill casts missed while away.
- **Economy:** each earn and spend of Souls, gold, dollars and Goodwill (what, how much); the balances at the end of a night.
- **Loot:** each drop's rarity; each equip (▲ or not); legendaries and set pieces.
- **Real life:** each visit, its type, how it ended (hidden, answered, caught); the tell before each catch; unplugs.
- **The quiet easing:** each step it takes (F2).
- **The night's end:** the stars, the G1 and G2 taps, and the last screen before he quit.
- **The cliffhanger (#312):** `cliff` shown and `cliff` end (night 6): who reached the end card, and whether the gate's "asks for more on their own" follows it.

## 4. The order of the pass

1. Put the targets as comments next to their values in `tuning.ts`.
2. **The longer night** (A), then **the economy (B)**, then **the fights (C1 to C8, C11) and the loot (D)** against the
   sims. Double or halve the outliers.
3. **The coupling (C9, C10, E)** with real life on: the good bot, the idle bot, and a "distracted" bot that tabs out
   30% of the time (new; it stands in for the player who barely plays, the one who sets the floor).
4. The grace period (F3) and the quiet easing (F2), checked with the distracted bot failing a night on purpose.
5. Ship the playtest build with the logging on.
6. Tune from the logs and G1 to G3, smaller steps now. Then again when week two (the copy) is built, and before release.

## 5. Questions for Paweł (all answered, 2026-12-07)

1. **Who sets the floor:** the friend who barely plays finishes week one on the ★1 path (section 1).
2. **Bosses:** a first kill on attempt 2 or 3, never more than 4 (C7).
3. **What hiding costs:** risky deep, safe shallow (C9, C10).
4. **A night failed twice:** eased quietly, never with visible stat changes; enemies' HP down, not the party's HP up
   (F2, rule 9).
5. **Items on a wipe:** all lost, locked ones too, except the grace period up to the Gaoler's first kill (F3).
6. **Legendaries:** 1 or 2 by Sunday, an event, not the usual (D5, rule 10).
7. **Week one's length:** 60 to 90 minutes for a new player, replays included (A3).
8. **Difficulty options:** none for now, the greed stars and the quiet easing only; to be decided after extended
   playtests.
9. **The dollar surplus from Friday:** left for the playtests, logged (B11).
10. **Q4 cost growth:** ×1.2, so Q4 lasts the week (B13).
11. **The floor-length conflict:** longer nights, about 8 minutes to 01:00 (A1).
12. **The first legendary:** on night 2, never night 1 (D3).
13. **The grace period's line on the run end card:** TBD by Paweł; the placeholder stays for now (F3).

## Sources

- Soren Johnson, "Analysis: Sid Meier's Key Design Lessons" (Game Developer): https://www.gamedeveloper.com/game-platforms/analysis-sid-meier-s-key-design-lessons
- Anthony Giovannetti, "Slay the Spire: Metrics Driven Design and Balance", GDC 2019: https://gdcvault.com/play/1025731/ ; https://gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder
- Anthony Pecorella, "The Math of Idle Games" (from his GDC and MIGS talks): https://gamedeveloper.com/design/the-math-of-idle-games-part-i ; https://blog.kongregate.com/idle-games
- Halo 3 user research (Randy Pagulayan's team, Microsoft Game Studios): https://nicolas-nova.squarespace.com/pasta-and-vinegar/2007/08/23/some-hints-about-microsoft-games-user-research-methods
- Diablo 3's Inferno (Jay Wilson): https://di.diablowiki.net/Inferno
- Darkest Dungeon's Radiant mode (Red Hook): https://www.pcgamer.com/uk/darkest-dungeons-new-radiant-mode-promises-shorter-more-accessible-campaigns/
- Hades' God Mode and Pact of Punishment (Greg Kasavin, Supergiant): https://inverse.com/gaming/hades-god-mode-interview ; https://saschb2b.github.io/game-mechanics/games/hades/meta-progression
