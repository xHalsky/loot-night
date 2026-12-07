# Balance pass report (#275 to #282, 0.186.0 to 0.192.0)

For Paweł, 2026-12-07. Spec: `docs/design/balance-targets.md`. Measured with `python3 test/targets.py` (12 good bots, the other kinds at their defaults). Baselines: `test/baselines/targets-0.186.0.json` (before) and `targets-0.192.0.json` (after). Sims, not people: the playtest log (`plog`) will say whether the sims were right.

**Result: 25 pass, 15 fail, 3 info (before: most rows failed).** Every failing row below is either noisy or needs a rule or content change, not a number.

## Scoreboard, before and after

| Row | What | 0.186.0 | 0.192.0 | |
|---|---|---|---|---|
| A1 | first fun in a night | 230 s | 480 s | FAIL to PASS |
| A2 | night length | 9.5 min | 17.9 min | FAIL to PASS |
| A4 | | 6.3 s | 11.6 s | PASS to FAIL (borderline, noisy) |
| A5 | | median 14.4 s, worst 299.5 s | median 18.8 s, worst 49.3 s | FAIL (worst case fixed) |
| B1 | loot a night | 64 | 282 | FAIL to PASS |
| B2 | nodes bought a run, night 1 | 0.35 | 2.6 | FAIL (target 1 to 2; counts per bank) |
| B3 | first ultimate | never | night 3 | FAIL (target earlier) |
| B4 | | 83 nights | 11.8 nights | FAIL to PASS |
| B5, B6 | | | | PASS, PASS |
| B7 to B10, B12, B13 | | | | FAIL to PASS |
| B11 | dollar surplus | $9810 vs $2650 | | info; the gap now arrives before Friday |
| C1 | | 3.8 s | 8.9 s | FAIL to PASS |
| C2 | a floor | 53 s | 58 s (target 40) | FAIL |
| C3 | checkpoints a night | +0 | +1.2 (target 3) | FAIL |
| C4 | | floor 4.5 | floor 3.7 | PASS |
| C5 | careful / greedy wipes a night | 0.02 / 0.54 | 0.12 / 1.32 (target 0.1) | PASS to FAIL (borderline) |
| C6 | | | | PASS |
| C7 | Gaoler first beaten | attempt 1 | attempt 2 | FAIL to PASS |
| C8 | boss fight | 51 s | 49 s | PASS |
| C9 | manual share of casts | 58% | 51% (target 40%) | FAIL |
| C10 | frontier survival alone | 180 s | 51 s | FAIL |
| C11 | party HP mid-fight | 100% | 100% | FAIL |
| D1 | | 1.4 s | 3.4 s | FAIL to PASS |
| D2 | | 13 s | 29.5 s | FAIL to PASS |
| D3 | first legendary on night 2 | | 12 of 12 bots | FAIL to PASS |
| D4 | up arrows a night | 8 | 17.5 (target 2 to 3) | FAIL |
| D5 | | [5,5,2,3,1,1,2,2,2,1,1,2] per bot | median 2 | FAIL |
| D6 | a set bonus reached | no | no | FAIL |
| E1 | demand rhythm, Mon to Sun | | 110, 83, 51, 38, 30, 30, 28 | FAIL (noisy) |
| E2 | Fri, Sat, Sun | | 2.9, 2.6, 2.5 | FAIL (borderline) |
| E3, E5 | | | | PASS |
| E6 | catches followed a cue | | 42 of 42 | FAIL to PASS |
| F2, F3 | failure and recovery | new | PASS (10 grace wipes lost 0 items, 7 later wipes lost 79) | new |

## What moved and why

- **Drops and rarity** (#275, #276): `DROP_CHANCE` 0.26, `LOOT_LINGER_SEC` 2, rarity weights and per-floor shifts. B1, D1, D2 pass.
- **The first legendary is on night 2** (#279, decided): night 1 never rolls one; night 2 guarantees one at a random drop between the 6th and 12th. D3 passes for 12 of 12 bots.
- **Fight length** (#277): `PACK_HP_MULT` 3.4, `BOSS_HP_MULT` 14, `PACK_PACE` 150, `PACK_PLANT_SEC` 0.5. C1, C7, C8 pass.
- **Economy** (#278): `SOULS_PER_FLOOR_BASE` 18, `CITY_GOLD_MULT` 2.5. B4 and B7 to B13 pass.
- **Week rhythm** (#280): `NIGHT_SCHEDULE` visit multipliers (Mon 1, Tue 1.65, Wed 1.2, Thu 1.3, Fri 0.85, Sat 1.9, Sun 2.3).
- **Quiet easing** (#281): after two unplugged endings of the same night, each further attempt takes 10% off enemy HP, x1.1 on her visit timer, +0.3 s on her tell, at most two steps. Logged as `ease`.
- **Grace period** (#281): until the Gaoler's first kill a wipe loses nothing. Card line is a placeholder, `GRACE_LINE`: "Nothing lost. You're still learning." **Yours to write.**

## Missed targets and what each would take

- **C2 and C3** (a floor 52 to 62 s, checkpoints +1.2 a night). The good bot banks when HP is under 45% or the bag has 2 or fewer free slots, so its runs are about one floor long, and every floor is a boss floor or a travel. With `SELLBAG=1` (the bot sells its bag on a bank) C2 reaches 39 s. Needs a decision on how the bot, or the player, empties the bag, not a number.
- **C5** careful bots wipe 0.12 a night against 0.1; greedy 1.32. Borderline; PACK_HP_MULT is on a cliff (see calls).
- **C9** manual share 51% against 40%, autocast ratio about 1. The bot's manual and autocast logic is the same, so this needs a rule (autocast should do more), not a number.
- **C10, C11** the enemy attack curve is flat. Doubling `PACK_ATK_MULT` gave the frontier 16.7 s but wiped greedy bots 5.9 times a night, so it went back to 1.0. Needs a steeper per-floor attack curve, and enemies that hit mid-fight so party HP actually moves. A design call.
- **D4** about 17 up arrows a night against 2 to 3. Needs fewer, bigger drops or a stricter definition of an arrow.
- **D5, D6** median 2 items a night per bot (range 1 to 5); no set bonus reached. Needs set pieces to drop more or sets to need fewer pieces.
- **B2, B3** 2.6 nodes a run on night 1 (a per-bank count) and the first ultimate on night 3.
- **A4, A5, E1, E2** noisy or borderline in the final run.

## Calls for your review

1. `PACK_HP_MULT` 3.4 sits on a cliff: 3.7 wipes the good bot at floor 6.
2. `COST_TRAVEL_MIN` 4.
3. I tried `BATTLES_PER_FLOOR` 2 and dropped it: it breaks the Vault stems, the routes and the curios, so it is a design change.
4. The thrown-out still's middle line now reads the grace line (it said "You keep what you wear", which is false now).
5. Enemy damage is not eased (it shows as a number on every hit).
6. The usage report shows the bot never equips legendaries and buys nothing in the Shop, so those rows measure the bot, not the content.
7. "Monday, again" keeps the allowance hour; still your call. Also open: #269, the wording review of #270, your doorway art.

## Limits of this session

- **Tags** `v0.186.0` to `v0.193.0` are not pushed: tag pushes are refused from cloud sessions (#11). Create them from a local clone.
- **The playtest artifact** was republished at each version; it can't be downloaded from here, so build `dist/index.html` locally if you need the file.
