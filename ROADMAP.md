# Roadmap

The build order. Issues hold the details; priority labels match the phases below. Reorder here first,
then update the labels. Done items leave this list (they live in `CHANGELOG.md`).

Plan: **outside playtests → a Steam release.** The redesign handoff (steps 1 to 7) and the v2 redesign (Age of
Judgment) are built. After Sunday the week starts again; there are no Custom Nights (2026-11-20) and no birthday ending
(2026-11-19). **Final sprites once the screens stop changing.**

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

Done and in `CHANGELOG.md`: the redesign handoff, steps 1 to 7 with V1 to V13 (0.50 to 0.86); the v2 redesign, Age of
Judgment, W1 to W6 (0.95 to 0.99.2); Paweł's playtest notes from 0.87 on (each round's Issues in the changelog).

1. **Paweł's playtest notes**, round by round, as he plays (the open Issues).
2. **#2 balance pass** + outside playtests against the criteria above. Round 1 done (0.40: the city pays out every
   night, tools in `test/scripts/balance.py` and `test/scripts/campaign.py`). Next: playtests with `docs/playtest.md`, then tune
   from what they show. Repeat until three testers in a row pass.
    If panic-switching on fake-outs is still free, revisit the parked crash (#16).

## Phase 2: toward Steam (p2)

- **#60 Steam release** after the outside playtests: desktop build, Steamworks, settings, brand renames, store page.
- **#39 Poker face** (idea): a big drop while she is in the doorway makes him grin; hold a key to keep a straight face.
- **#5 Final sprites** once the slice's screens are stable (the left panel rework, 0.34 to 0.36, set its layout; him included).
- **#32 Background music**, under her sounds, ducking when she is at the door.
- **#14 Synergy pass, arc set:** combo floors, party sets, overtime pay, bag tools, banter, unfolding city,
  bounties.
- Rest of #12 (Hug, Help me, Coming to bed?, How do I look?), #20, #23 (her evening texts, dinner, laundry), #22 ("How do I look?", "Wanna join?") as the nights need them.

## Later (p3)

#24 away-from-PC dangers · #25 her rooms extras · #6 outfit unlocks ·
#7 pet choice · #16 alt-tab crash (parked) · #8 alt-tab readability · #9 lap visit vs. skill bar · #10 Zyn ·
#11 tags from cloud sessions
