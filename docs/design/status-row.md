# Loot Night: the status row (everything that changes the game, shown and explained)

Design chat, 2026-12-13. Read against the build at 0ba0cb8 (2026-12-12). Replaces the buffs line of grid doc §5 and ui-inventory §5
where they differ; grid doc §5c (run blessings) stands. Copied from the project's `claude/loot-night-status-row.md`; the build's notes
are in "As built" at the end. The game as it is now: [desk.md](desk.md), The status row.

## 0. Decision record

**Paweł decided (2026-12-13 12:46 and 12:49, "I approve... critical"):**
- Every state that changes the game gets a square icon in the top-right of the AOJ screen, with a hover tooltip that names it, says
  what it does, and shows the time left. Like a big MMO's buff row.
- This covers the party, the run, and real life (his states at the desk), not only the RPG.
- Why: players can't choose the best move when they don't know what is acting on the game. He called it critical.
- Approved the scoped list (§2) and showing effects, not meters: the bars stay on the YOU card.

**My calls, for Paweł's review:**
- The two groups, their order, and grouping Goblin Fuel, Sugar crash, Good Boy and Guilt with real life (they come from it).
- Tired's frame is crimson at every stage (every stage costs something). This corrects my earlier "green, then crimson at 70".
- Real-life icons drawn in the row's existing icon style (as Goblin Fuel's can already is), not in the desk's style. No palette mixing.
- The labels "night" and "dawn", the tooltip words, the cap of 12 with a "+N" slot, the fixed order, the one Pointer (§6).
- The enemy icons stay parked (§9).

**Cost Paweł accepted:** this is not a playtest blocker on the old list. It goes ahead of onboarding by about one Issue.

## 1. What the build has today (verified in code)

- `buffList()` in `src/render/rpgView.ts` builds the row; `buffs()` in `src/render/page/hud.js` draws it; `live.js` adds a hover region per icon
  with the entry's `tip`.
- 13 × 13 wells from the top right, 16 px apart, green frame (buff) or crimson (debuff), a dithered sweep, seconds or a word under it.
  Run blessings right-most, dashed frame, "run".
- In the row: Goblin Fuel, Sugar crash, Last Stand, Taunt, Ward, the party buffs (next fight, until next floor, timed), Good Boy, the mage's
  sulk, Guilt, run blessings.
- **Gaps:**
  1. Timed states with no icon: Smoke Bomb (`n.smoke`), Heist (`n.heist`), Sanctuary's armor (`n.sanctuary`),
     Blood Frenzy (`n.frenzy`).
  2. `out.slice(0, 7)`: the eighth and later are dropped with no sign.
  3. The tooltip never says how long is left.
  4. **Layout bug:** with 4 or more icons, the row runs left under the curio card (card x 84 to 272; the 4th icon sits at x 269). The card
     is drawn after the row, so it hides them.
  5. Real-life states that change the fight, her or the loot have no icon here, and some have no explanation anywhere:
     - Tired 70+ (`TIRED_SLUGGISH`): hero hits miss 10% (`ECHO_DROWSY_MISS`), Flow builds 25% slower (`SLUGGISH_FLOW_MULT`), interrupt
       timers 15% shorter (`SLUGGISH_TIMER_MULT`). The YOU card's tooltip only says "misses more and you react slower".
     - Tired 90+ (`TIRED_WRECKED`): her door visits come more often (+0.15 on each roll, `apartment.ts`). Not said anywhere. (Gone in F3, #485, 0.348.0: Tiredness never calls her.)
     - Zone: its bonus works only when full (`n.zone >= 1`).
     - Sharp ears and Wired (the Trick pour, #399): no indicator.

## 2. The row's entries

Two groups. **AOJ** first from the corner, **real life** after it, starting on a new row of its own (§3). Inside a group the order is
fixed by kind (as listed), never by when it started, so icons don't shuffle.

### AOJ (the party and the run)

| Entry | When | Under it | Frame |
|---|---|---|---|
| **Floor condition** (#451, `claude/loot-night-floor-condition-icon.md`) | the floor has a condition (generated, the boss floor's, Cursed from a map); not on the floor map or the stair, not in town | "floor" | the iron plaque: 15 x 15, a stone (s5) ring with its 4 corner pixels cut round the well, the well's frame void, an s6 rivet in each of its corners (my call). Its map icon (PICON). **Pinned to the corner slot**, never folded into "+N" (the rules' cap and the renderer's fold both keep it). Tooltip: the name, the path card's lines (`CONDITION_TEXT`, one source) with the map card's bullets (moss +, crimson -; "+ " and "- " lines in a tooltip string), "Until the next floor." Kept the path card's order, pays then costs (the spec listed the cost first: a flag) |
| Run blessings | as built | "run", "x2" | dashed moss |
| Last Stand, Taunt, Ward | as built | seconds | green |
| **Smoke Bomb** (new) | `n.smoke > 0` | seconds | green |
| **Heist** (new) | `n.heist > 0` | seconds | green |
| **Sanctuary** (new) | `n.sanctuary > 0` | seconds | green |
| **Blood Frenzy** (new) | `n.frenzy` has stacks | "x3" (stacks) | green |
| Party buffs | as built | as built | as built |
| Sulk | as built | seconds | crimson |
| **Bag full** (#477) | in the dungeon while the bag holds `bagSize` entries (items, maps, feathers and Halo Shards all count); last of the AOJ group; goes the moment one slot frees | "full" | crimson (`bad`); an 11 x 11 placeholder pouch in `kit.js`'s ICON set, for Paweł to redraw. Tooltip: "Bag full" / "New loot stays on the floor." / "Go home through the portal and sell what nobody wears." (`BAG_FULL_LINES`) |

### Real life (the desk)

| Entry | When | Under it | Frame |
|---|---|---|---|
| **She heard you** (#498, 0.360.0) | a loud run-pick card's check is waiting (`n.rpChecks`), until her visit starts | "soon" | crimson (the ear) |
| Goblin Fuel, Sugar crash | as built (moved here) | rooms left (0.345.0, [fuel-rush.md](fuel-rush.md)) | as built |
| Good Boy, Guilt | as built (moved here) | seconds | as built |
| **Zone** (new) | headset on | seconds until full, then "full"; the sweep fills as Zone fills | green |
| **Caught Nx** (#498, 0.360.0) | `n.catches > 0`, all night | "2x" | crimson (her door) |
| **Tired** (new) | Tired 30+ (`TIRED_YAWN`) | the number, "72" | crimson |
| **Sharp ears** (new) | `n.sharpEars > 0` | seconds | green |
| **Wired** (new) | `n.wired` | "night" | green |
| **Quiet evening** (#626) | `bedQuiet()`: he came to bed in time last night, until 21:00 | "21:00" | green |
| **Witching Hour** (new) | `isWitching()` (from Friday, 01:00 on) | "dawn" | green |

New icons are 11 × 11 in `kit.js`'s ICON set, in the manner of `can` and `crash`: a headset (Zone), a drooping eye (Tired), an ear (Sharp
ears), a can with a bolt (Wired), a moon (Witching Hour), her door with a crimson ! (Caught, #498); for the AOJ ones, the skill bar's own picture simplified (as Taunt and Ward are),
a blood drop for Blood Frenzy. Placeholders: Paweł redraws them.

**Not in the row:** Noise, Flow, Goodwill, the hearts, Hustle (Excel's own chip), Hush (it lasts only inside the break), the values of Zone
and Tired as bars (they stay on the YOU card). **Never:** the quiet easing (balance-targets F2) or anything else that is meant to be unseen.

## 3. Layout

- **Hard constraints:** never under the curio card or its close button, the corner overlay, a boss's cast label and bar, a party bubble or
  the boss's bubble. Whole grid px. Text from the atlas.
- **Start (option A):** right-aligned rows of 3 in the strip right of the curio card (x 286 to 330), 16 px apart, rows 21 px apart. AOJ rows
  first, then real life on a new row. At most 12 icons; when there are more, the 12th becomes **"+N"** (a plain well, "+N" in it), whose
  tooltip lists each hidden entry's name and its one line.
- **Option C (for Paweł):** AOJ stays top right (rows of 3 as in A); real life goes top left, under the corner overlay, left-aligned rows of 4
  from x 4, ending before the card's x 84.
- **Step 0 of the build:** stills at x2 of A and C, each with 3, 7 and 12 icons, once with a curio card up and once with a boss winding up,
  posted for Paweł. Build A unless he picks C. Report where the row draws today (dungeon only, or the floor map and town too) and draw
  it wherever the AOJ screen has room; flag the screens where it can't go.

## 4. Tooltips

- The existing tooltip card and format: a title line, then short plain lines. Sentences short, no em dashes, no new terms.
- **Every tooltip ends with how long:** "8 s left.", "Until the next fight.", "Until the next floor.", "Until this run ends.", "Until dawn.",
  "All night.", "Until you take the headset off."
- Numbers come from `tuning.ts` at draw time, never typed in.
- Truthful: the builder checks each line against the rule it describes (who it covers, which hits, which rules from the tree or run picks
  change it) and words it to match. If a line can't be made true in two sentences, flag it.

Drafts (the builder fixes the numbers and the facts):

| Entry | Lines |
|---|---|
| Smoke Bomb | "Enemies miss half their attacks." With Vanish: "Hixx can't be targeted." With Choking Smoke: "The smoke hurts them too." |
| Heist | "Every kill drops an item." |
| Sanctuary | "The party has 20% more armor." (check who it covers) |
| Blood Frenzy | "Each recent kill: the party deals 10% more damage. Up to 5." "The oldest fades in 2 s." |
| Zone, filling | "Fills while you wear the headset. Full in 12 s." "When full: Flow builds 25% faster and your drops get better." "The catch: you can barely hear her." |
| Zone, full | "Flow builds 25% faster and your drops get better." "The catch: you can barely hear her. Take the headset off (H) and it empties." |
| Tired | Title "Tired 72". Then only what applies now, then the next step: 30+ "You yawn now and then." 50+ "Your eyes start to close: click or press any key to snap awake." 70+ "The party misses more often. Flow builds slower. You get less time to answer her and the phone." 90+ "Your eyes close more often." Next: "At 90: your eyes close more often." Last: "A Goblin Fuel sets it to 0. The crash brings some back." (F2, F3: Tiredness never calls her) |
| Sharp ears | "You hear her footsteps sooner and louder." |
| Wired | "No microsleeps for the rest of the night." |
| Quiet evening | "You came to bed on time. She won't come to your door." "Until 21:00." |
| Witching Hour | The desk's own witching tooltip, plus "Until dawn." |
| She heard you | "You cheered at the screen." "She's coming to check." "Until she comes to the door." |
| Caught Nx | What the next catch costs, from the rules (visits.ts `caught`): "The next catch: Mood -10." after one; from two on "The next catch: she turns the monitor off." "Flow resets. Mood -25."; then "Guilt again: the party deals 10% less damage for 30 s." "All night." (the Goblin Fury tee halves the Mood) |

**One source of words:** the YOU card's Tired and Zone tooltips (`deskTip` in `src/render/deskView.ts`) say the same as these (Tired's
"misses more and you react slower" becomes the truthful lines above).

## 5. The audit (part of this Issue)

The builder sweeps the state (`src/core/state.ts`) and the systems for every effect that changes the fight, the loot, her, or money and is
active for a while, and posts a table: the state, what it does, where the player sees it today, and the proposal (row entry, already shown
on the thing itself, or not needed). Paweł approves new rows before they are added. Known so far: the door seal, hidden cans, a promised
tea, a pending catch's next cost. Never the quiet easing.

## 6. Teaching

One Pointer through the existing tutorial registry (`src/data/tutorial.ts`), the first time a real-life icon shows in the row: "What's
changing your game shows up here. Hover one to see what it does." It passes the moment test (the icon is on screen). No other callout.

## 7. Boundaries (what it is NOT)

- View and words only: no change to any rule, number or timing. Seeded sims byte for byte the same.
- Not enemy icons (parked, §9). Enemy marks stay as tags.
- No new colours; frames keep green = good, crimson = bad, dashed = this run.
- Not shown while Excel is up (the RPG is hidden; the YOU card carries Tired and Zone there).

## 8. Done when

- Every entry in §2 shows when its state is on and goes when it ends; nothing is dropped silently (the "+N" slot).
- No icon is ever under the curio card, the corner overlay, a boss label or a bubble (stills prove it).
- Every tooltip names it, says what it does in plain words, and says how long. The YOU card's tooltips match.
- The audit table is posted and answered.
- Stills at x2 and x3 of the row: AOJ only, real life only, both with 12+ (the "+N"), a curio up, a boss wind-up; a GIF of icons coming and
  going in a fight. Seeded sims byte for byte the same; `npx tsc` clean; `npm test` passes.

## 9. Parked

- 2026-12-13: enemy status icons (Staggered, Chilled, Judged, Taunted, Marked as icons with timers and hovers; enraged, empowered, shield up).
  The tags carry the combos today. Back at a phase change.

## 10. For the decisions log

Added at the top of the log when the Issue was filed (#430), with the parking line.

## As built (0.307.0, #430; the build chat's notes)

- **Step 0 (posted on #430 with the stills, `docs/review/status-row/step0_*.png`):** the row draws in the dungeon only (the fight, the walk,
  a curio). The town, the skill trees and the floor map are their own screens. With the Gaoler winding up, his "Smash x4" and "CHAIN 4"
  block the left two columns of a 3-wide strip from row 2 down: A piles into one column and, at 12+, shows 7 and folds the rest; C has
  the same problem on the AOJ side. **Built: A2 (my call, a flag):** rows as wide as there is room: 3 a row right of the curio card when
  it is up (A's strip), to the corner overlay's text otherwise (14 a row). One constant switches it (`statusLayout()` in `hud.js`:
  'A', 'C' or 'A2'; the stills script sets `globalThis.__lnStatusLayout`).
- **The never-under list is the frame's own:** the corner overlay, a bubble (the party's and the boss's), an enemy's HP bar, tags and cast
  label each add their rectangle as they draw (`statusKeep`); the curio card and its close box are added before the row. A slot touching
  one is skipped; room that runs out folds the rest into the "+N" (the same fold as the cap of 12), so no state is dropped.
- **The entries** (`render/statusView.ts`, `statusList`): as §2, each tooltip checked against its rule:
  - Smoke Bomb: enemies miss `SMOKE_MISS` of their attacks; big moves (Smash, EXECUTE) still land (`heroes.ts`). Vanish: they can't target
    Hixx. Choking Smoke: `RULE_CHOKE_DPS` of Hixx's attack a second to every enemy (only while he is up). Confession and Blind Panic named.
  - Heist: every kill drops at least one item; Gilded Hand's rarity named when on (Long Con cut, RP10).
  - Sanctuary: `RULE_SANCTUARY_ARMOR` more armor against normal hits, the whole party.
  - **Blood Frenzy makes the party attack faster, not deal more damage** (the draft said damage; the rule is attack speed, `RP_FRENZY_PER`).
    Its label is the stacks; it ends "The last fades in N s."
  - Taunt: `TAUNT_DR` less from normal hits; Hold the Line, Thorns, Iron Vow named. Ward: normal hits and big moves separately
    (`BOSS_SLAM_WARD_MULT`); Retribution, Judgment, Dawnward named. Last Stand: Hollow Bones and To the Last named.
  - Goblin Fuel: "No microsleeps while it lasts." (`tired.ts`). Zone: `ZONE_FLOW_MULT`, `ZONE_FILL_SEC`. Witching Hour: the desk's words.
  - **Tired 70 shortens calls only** (Mom, the courier, the boys: `SLUGGISH_TIMER_MULT`), not her windows: worded "Calls give you 15% less
    time to answer." (the draft said "her and the phone"; flagged on #430). Its last line: "Goblin Fuel brings it down by up to 35. Its
    sugar crash adds 10 back." Microsleeps add "Not while the Goblin Fuel lasts." or "Not tonight: you are wired." when true.
  - Labels past 99 s read in minutes ("2m"), to fit the well.
- **One source of words:** `render/statusWords.ts` (Tired, Zone, the Witching Hour) for the row and `deskTip`.
- **The Pointer:** `status` ("Right now": the title had to be 12 characters or fewer for the Pointer's 15 s cap with the body as given), on
  the edge of a real-life state showing with the RPG on screen in the dungeon (`systems/status.ts` `realLifeStatusOn`), pointing at the
  real-life icons (target `statusRl`: the hover regions carry `status:rl`).
- **Icons:** ten new 11 x 11 placeholders in `kit.js` (smoke, heist, sanctuary, afterglow, frenzy, headset, tired, ear, wired, moon), Moonwell
  32 only. The "+N" well has a bronze (`u4`) frame.
- **Not built:** the audit's proposals (posted on #430 for Paweł). The row in town (the town's top right is roofs and signs that take a
  hover; my call, a flag).
- **Found on the way:** #431, Tired 90's extra door chance (+0.15) is typed in `apartment.ts`, not in `tuning.ts`.

**RP10 (0.313.0):** Afterglow left the row with its card (cut, `run-picks.md` §5c). The Taunt tooltip gains Rally Cry's and Turnkey's
Chain's lines, Ward's says whether Judgment's block is still there; Iron Vow's, Long Con's, Blind Panic's and To the Last's lines went
(cut, or instant at the cast).

**RP13 (0.316.0):** with their cards cut, Turnkey's Chain's line leaves Taunt, Judgment's block line leaves Ward, and Hollow Bones's line
leaves Last Stand (`run-picks.md` As built RP13). Taunt keeps Rally Cry's.
