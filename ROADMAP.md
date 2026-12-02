# Roadmap

The build order. Issues hold the details; priority labels match the phases below. Reorder here first,
then update the labels. Done items leave this list (they live in `CHANGELOG.md`).

Plan: **the redesign handoff (steps 1 to 7) → outside playtests → a Steam release.** The week runs into endless
Custom Nights; there is no birthday ending (decided 2026-11-19). **Final sprites once the screens stop changing.**

## Phase 1: the redesign build and the playtest (p1)

**Slice is done when** someone other than Paweł plays it and:
- understands what to do within 2 minutes,
- gets caught at least once and feels it was their own fault,
- sees at least 3 different visit types over two nights and has to answer each differently
  (few visits per night is intended: the dread of a visit matters more than the count),
- wants to play another night right away,

and the audit in `docs/design/synergy.md` shows every slice system taking input from 2+ systems and feeding 2+.

The bot sims (good + idle) still run every round, but these four criteria come from watching a person play.

**Art track, in parallel from the start:** #26 style sheet + one test sprite of her.

1. **The redesign handoff, steps 1 to 7, in this order, each with its visuals** (spec: `docs/design/handoff-redesign.md`;
   the look: `design-archive-0.158:design/redesign/`, Issues V1 to V13, #66 to #78, filed 2026-11-24). Steps 1 and 2 (#52, #53) and V1, V2
   (#66, #67) are done (0.50 to 0.62). The real-life areas V3 to V11 (#68 to #76) go in with the steps that bring
   their systems back; V12 (#77) and V13 (#78) go with #59 and #56.
   3. #54 Real life back on: done in 0.63 and 0.64 (gameplay); in the new look the phone in hand 0.65 (V8, #73) and
      the desk and monitor 0.66 (V3, #68), her panel and his chair 0.67 (V4, #69), the energy break 0.68 (V5, #70),
      the dog and the cable fix 0.69 (V6, #71), caught 0.70 (V7, #72), her windows 0.71 (V9, #74), the morning 0.72
      (V10, #75), the small pieces 0.73 and 0.74 (V11, #76): real life is in the new look.
   4. #55 Q4, the Excel clicker (0.75), and the Shop app (0.76): done. Next, step 5 (#56).
   5. #56 The week (FNAF's nights): the schedule and the replay (0.77), Billy's voice note and the first chances
      (0.78): done. V13's remaining pieces go with #59.
   6. #57 The smart home and the phone battery: done (0.79).
   7. #58 Before the playtest: done (0.80): the redesign handoff is built.
   8. **#59 the fan-service pass, V12 (#77) lean in and V13's rest (#78)**, moved here before the playtests
      (Paweł, 2026-11-26: everything planned is in before he tests): done (0.81 to 0.86). Next, Paweł's RPG session (2).
2. **Paweł's playtest** (2026-11-26, Monday night): first fixes in 0.87 (#95 the loot walk, #96 the rogue from night 1,
   #97 melee swings, #98 the Tonight note, #99 curios in the corridor); round 2 in 0.88 (#101 the stars card, #102
   Billy, Mike and Lance and Age of Judgment, #103 the headset on Monday, #104 the phone's close, #105 dollars); class
   gear in 0.91 (#113: weapons, helms and armor per class, the wrong class shown on the item); packs the party walks up
   to, with a "!" when they see it, in 0.92 (#118); party skills between fights in 0.93 (#122). Next,
   the rest of his notes; his 15-minute
   RPG session (real life off, F1) and the real-life-on night.
3. **The v2 redesign, Age of Judgment** (Paweł approved 2026-11-27, to be built before the playtests; spec
   [`docs/design/aoj-world.md`](docs/design/aoj-world.md), package `design-archive-0.158:design/v2/`): done (0.95 to 0.99.2). The launch on
   the first Monday with its sound and music (W1, #127), Ravenhold in the rain (W2, #128), the crypt's iron angel (W3,
   #129), the roster (W4, #130), the curios (W5, #131), the check (W6, #132: stills against the references, frame times,
   the seeded bot nights and `test/` identical to before W1). #127 waits on Paweł's ear (the launch audio) and #131 on
   his eye (the curio stills) before they close.
4. **#2 balance pass** + outside playtests against the criteria above. Round 1 done (0.40: the city pays out every
   night, tools in `test/scripts/balance.py` and `test/scripts/campaign.py`). Next: playtests with `docs/playtest.md`, then tune
   from what they show. Repeat until three testers in a row pass.
    If panic-switching on fake-outs is still free, revisit the parked crash (#16).

## Phase 2: toward Steam (p2)

- **#60 Steam release** after the outside playtests: desktop build, Steamworks, settings, brand renames, store page.
- **#39 Poker face** (idea): a big drop while she is in the doorway makes him grin; hold a key to keep a straight face.
- **#5 Final sprites** once the slice's screens are stable (the left panel rework, 0.34 to 0.36, set its layout; him included).
- **#32 Background music**, under her sounds, ducking when she is at the door.
- **#14 Synergy pass, arc set:** combo floors, party sets, overtime zł, bag tools, banter, unfolding city,
  bounties.
- Rest of #12 (Hug, Help me, Coming to bed?, How do I look?), #20, #23 (her evening texts, dinner, laundry), #22 ("How do I look?", "Wanna join?") as the nights need them.

## Later (p3)

#24 away-from-PC dangers · #25 her rooms extras · #6 outfit unlocks ·
#7 pet choice · #16 alt-tab crash (parked) · #8 alt-tab readability · #9 lap visit vs. skill bar · #10 Zyn ·
#11 tags from cloud sessions
