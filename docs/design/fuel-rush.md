# Goblin Fuel: the rush and the bill

The design chat's spec is `claude/loot-night-fuel-rush.md` in the Project (2026-12-18); the decisions log wins over both. This file is the
rule as built. The break itself (its five steps, the pour, the Trick pour's scoring): [desk.md](desk.md), Goblin Fuel energy break.

## The rule

The can is worth drinking when you are not tired. A can that goes down well starts a **rush**: the party attacks faster and skills come
back sooner, for a number of **rooms** (the floor's pips). When the rush's last room is left, the **bill** lands: Tiredness and a **crash**
(rooms of slower attacks). Every can tonight doubles the next bill; the 4th knocks him out and ends the night.

| What | Value | tuning.ts |
|---|---|---|
| Rush, full pour (85%+ IN YOU) | 5 rooms | `RUSH_ROOMS`, `MONSTER_DRINK_FULL` |
| Rush, half pour (60%+) | 3 rooms | `RUSH_ROOMS_HALF`, `MONSTER_DRINK_HALF` |
| Attack speed in the rush | x2 (dev panel slider 1.25 to 2) | `RUSH_ATTACK_MULT`, `RUSH_ATTACK_RANGE` |
| Skill cooldowns in the rush | x0.6 | `RUSH_CD_MULT` |
| Tiredness on drinking | set to 0 | |
| The bill: Tiredness | +25 x the can's multiplier, capped at 100 | `CRASH_TIRED` |
| The bill: the crash | 2 rooms x the multiplier, attack speed x0.75 | `CRASH_ROOMS`, `CRASH_MULT` |
| The multiplier, by cans drunk tonight | x1, x2, x4 | `FUEL_BILL_MULT` |
| The 4th can tonight | he faints before the pour | `FUEL_FAINT_AT` |
| Boss fights | pause the rush and the crash (dev panel toggle) | `RUSH_ON_BOSSES` (false) |
| A swing never lasts longer than | 0.9 of the gap to the next attack | `SWING_FIT` |

- **Rooms, not seconds.** A room counts when it is left: its fight won, its stop (curio, chest) passed. Rooms exist only in the dungeon,
  so town, the route map and the floor map spend nothing. The party keeps fighting while he is in Excel or with her, so the rush burns
  then too. A boss fight is one room, and with `RUSH_ON_BOSSES` off it spends none (below).
- **Chaining.** A can in a rush restarts it at full length (never stacked); its bill adds to the one waiting, and they land together when
  the last rush ends. A can in a crash ends the crash and starts a rush; the unpaid crash joins the new bill. Under 60%: no rush and no
  bill, but the can counts tonight.
- **The multiplier counts tonight's cans,** chained or not, and scales both parts of the bill. Three cans fill Tiredness by themselves.
- **The Trick pour** (F4, #486): SIP Extra fizz adds `TRICK_SIP_ROOMS` (1) room to this can's rush; CHUG Clean burn skips this can's bill
  and the can still counts. GULP Sharp ears and GOBLIN MODE Lucky can as built. Hush and Wired are gone.
- **The 4th can:** "Your head hits the keyboard. Out cold." The night ends as Sleep, with the sleep debt of staying up to dawn
  (`SLEEP_DEBT_MAX`); unbanked loot is kept, as with Sleep. Warnings: after the 2nd can the Drink tooltip and the inspect window say
  "One more and the next bill is x4."; after the 3rd "A 4th can knocks you out. The night ends." and his thought "(My heart is doing a
  drum solo. No more.)".
- **Boss fights (`RUSH_ON_BOSSES` false):** the rush and the crash give nothing in a boss fight, his room spends nothing, and the pips
  don't light his room; the tooltips and the Drink window say "A boss fight pauses it." On (the dev panel's toggle, or the number): the
  boss gets the rush and his room counts.
- **Swings fit the gap.** A melee swing (`SWING_SEC` 0.42 s) shortens to `SWING_FIT` of the gap to the hero's next attack when attacks come
  faster than it lasts. Only a rush gets there: at x1 and x1.5 every swing keeps 0.42 s.
- **The pips** ([floor-rooms](floor-rooms.md) pips): the rush's rooms outlined in acid (the can's ramp, the RPG palette's UI-only slot
  46), the crash's after them in crimson, a "+N" after the last pip when they carry to the next floor; pointing at the Drink button in the
  dungeon previews the next can's (dashed). Never RPG loot or gold, never a change to her visit rate or drop quality.

## Tuesday and the look (F5, #487)

- **The night:** the Goblin Fuel and the drawer's 3 cans come on Tuesday (were Friday's); curios and chest rooms move from Tuesday to
  Wednesday (they share the `curios` id). Snack runs stay Wednesday's, so the first night with cans has no hunt for them; the `cans`
  step moves to Wednesday with them.
- **The step:** `fuel` comes early on Tuesday, in a fight after the party's keys and before Tiredness rises (22:00), once her sticky
  note is read (it sits over the corner); the first yawn is its fallback. His thought "(Goblin Fuel. A few rooms of going nuts. Then I
  pay for it.)", the gold line "Press [G] to drink: a rush for the lit rooms. Then a crash." It lights the Drink button and the
  corner's pips, which show the rush's rooms (dashed acid) and the bill's crash (crimson) while it's up.
- **His look in the webcam** (code-drawn, Paweł redraws): in the rush his eyes go wide behind the lenses, a too-wide grin and a bead
  of sweat, and his shoulders bob with his leg (`RUSH_BOUNCE_HZ` 6); in the crash he slumps (lower in the chair, glasses down his nose,
  slack mouth) with a slow blink every `CRASH_BLINK_EVERY` 3.2 s for `CRASH_BLINK_SEC` 0.5 s. One sprite, so his layers keep their order
  in every frame. Age of Judgment is unchanged: no speed lines.

## Decided

**Paweł decided (2026-12-18):** the rush and the bill; rooms that the pips show; the multiplier x1, x2, x4 and the faint at the 4th; Clean
burn; Fuel on Tuesday; the break makes no Noise; Tiredness never calls her. **(22:32)** the pips' look, acid included.
**(12-19 00:20)** can't pick x2 or x1.5, or whether bosses take the rush, before a playtest: something now that is easy to change.

**My calls, for Paweł's review (F5):** his leg and mouse hand are out of every view (the webcam shows him from the chest up), so the
leg's bounce reads as his shoulders bobbing and the hand's twitch isn't drawn; no faster click sounds (the desk has no idle clicking to
speed up); chest rooms move with curios; the `cans` step to Wednesday; the new Friday story drops its Goblin Fuel page; the step waits
for her sticky note. **(F2)** both as switches. x2 by default, with swings that fit the gap (the animation system's one change);
boss fights pause the drink by default, since a can made the Bellringer a sure first-try kill (the bench: 68% to 100% at x2 and at x1.5)
against two decisions (a good player's first kill in 2 or 3 tries; the casual player's wall). The crash pauses in a boss fight too (one
rule for both). Rooms tick when a fight is won or a stop is passed. The faint has no morning picture of its own yet (the Sleep morning
shows). The crimson warnings sit in the Drink tooltip's red lines, not a crimson button. The drum-solo line is his toast.

**Rejected:** fixed-length swings at x2 (42 of 60 of the Rogue's stabs cut short).

## Measured (0.345.0)

- Boss bench (`MODE=boss SNAP5=1 BOSS_FLOORS=5,10`, the seeded good bots' parties, 60 runs each), with the rush on the boss: floor 5 won
  100% without and with (25 s, 14 s at x2, 17.5 s at x1.5); the Bellringer 68% without, 100% at x2 and x1.5 (damage taken 3854, 663, 861).
- Sound at x2 (`test/scripts/rushsound.py`): 8.4 to 12.5 combat cues a second, at most 3 of one at once, the output's peak 0.20 at every
  speed, nothing at full scale: no voice cap.
