# Loot Night design bible

A guy plays a loot-obsessed MMO at his desk while real life (his girlfriend, his mom, his boss, the dog,
his own tiredness) keeps pulling him away. A short, funny pixel-art game. It started as a birthday gift; since 2026-11-19 the goal is a proper Steam
game, with no birthday ending: a week of nights, each graded 0 to 3 stars; after Sunday the week starts again (no Custom Nights, 2026-11-20).

**This bible describes the game as it is now.** Each file covers one system. It has three parts:
- **Now**: what the build does.
- **Decisions**: why it works that way, and what was tried or rejected.
- **Planned**: agreed but not built, with its GitHub Issue number.

History lives in [`CHANGELOG.md`](../../CHANGELOG.md), build order in [`ROADMAP.md`](../../ROADMAP.md). When a change lands, edit the
section in place; never append "round N" notes.

| File | System |
|---|---|
| [thoughts.md](thoughts.md) | His thoughts: the thought box that replaced the Heads-ups, his voice rules, the word lint, every thought's pages |
| [night.md](night.md) | The night and the week: Monday to Sunday, clocks, endings, the replay, stars, sleep debt, Tiredness |
| [dungeon.md](dungeon.md) | Party, battle, skills, floors and maps, death, the cave diorama |
| [town-portal.md](town-portal.md) | The town portal's teleport home: the sequence, the locks, the walk (#309) |
| [loot.md](loot.md) | Drops, rarity, items, the bag, lock and auto-salvage |
| [eclipse.md](eclipse.md) | The Eclipse, Sunday's server event: its clock, rares, visits, the band, the week's teasers (#534 to #538, #547) |
| [trees.md](trees.md) | Skill trees, Souls and autocast (#53) |
| [city.md](city.md) | The city hub, services, buildings, currencies |
| [her.md](her.md) | The girlfriend: apartment, visits, the door, peeking, bed phase, the desk visit |
| [lean-control.md](lean-control.md) | The lean's control (#381): the hold is the turn, the mouse looks, it opens on the hallway, his hand, the move hint |
| [her-sprites.md](her-sprites.md) | Her placeholder sprites (doorway, lean view): the sets, the shared 24 colours, which pose shows when |
| [desk.md](desk.md) | The phone and interrupts, Excel and alt-tab, Goblin Fuel, the dog and cables, the status row |
| [lean-rooms.md](lean-rooms.md) | The lean as a search: a flat apartment at one close size, he scrolls to find her (#579) |
| [flat-plan.md](flat-plan.md) | The flat's plan, the lean's minimap, the hallway across from his door (#611) |
| [couch-v2.md](couch-v2.md) | Her on the couch (opener, evenings) and the cuddle: which picture where (#613) |
| [intro.md](intro.md) | A new game's first minute: she comes home, the hallway, then the zip (#615) |
| [bed-ladder.md](bed-ladder.md) | The night ends in bed with her: three scenes by the hour, the morning after (#625, #626) |
| [towel.md](towel.md) | The towel: she comes up out of the foam for it (#629, #630) |
| [waiting-scenes.md](waiting-scenes.md) | The scenes that wait for a night, dev panel only: take my picture, the tights, the lotion (#634 to #636) |
| [massage.md](massage.md) | The foot massage in the bedroom and in the bath, and the wine (#621, #622, #623) |
| [lean-bedroom.md](lean-bedroom.md) | The bedroom in the lean: the call, reading, asleep (#581) |
| [lean-closer.md](lean-closer.md) | The kitchen in the lean, and the lean's view closing in on her (#576, #577) |
| [lean-sight.md](lean-sight.md) | The lean's red bar rises only while he really sees her; the drift ends on her (#566) |
| [big-teases.md](big-teases.md) | One big picture of her a night: Monday's zip and goodnight (#600, #601), the desk teases Tuesday to Thursday (#602), Friday's clasp (#631) and come to bed (#603) |
| [leave-outfits.md](leave-outfits.md) | She leaves in what she wore at the door; the towel, the tank top, the pink tube top (#569 to #571) |
| [watch-her.md](watch-her.md) | Watching her: near and far, the fixed lag, her activities in stages (sound and picture), the lean's cost |
| [status-row.md](status-row.md) | The status row: every state that changes the game, shown and explained (spec, as built) |
| [class-dim.md](class-dim.md) | The bag dims what the selected hero can't wear: one test with the red outline (spec, as built) |
| [title-buttons.md](title-buttons.md) | The title's buttons (2026-12-12): Continue and New game, the New game box, week two's stop; As built at the end |
| [run-picks.md](run-picks.md) | Run picks (2026-12-11): the run bar, three cards a pick, loud cards and her check, boss relics; As built at the end |
| [fuel-rush.md](fuel-rush.md) | Goblin Fuel's rush and bill (0.345.0): rooms, the multiplier, the faint, the boss pause, swings that fit |
| [goblin-fuel-rework.md](goblin-fuel-rework.md) | Goblin Fuel reworked (2026-12-11): the grab zones, the tab, the flat toss, the drink's jaw and jet, the Trick pour; As built at the end |
| [screen.md](screen.md) | Screen layout, the three UI flavours, art direction, audio |
| [preemptive.md](preemptive.md) | Actions before a visit: the framework, Text her, the Raid pass, Charge; the rest planned (the smart home is desk.md's) |
| [eye-candy.md](eye-candy.md) | Her moments: built and planned, with tone rules |
| [aoj-world.md](aoj-world.md) | The v2 redesign, Age of Judgment: the world, its lore and look, the roster, the curios, Ravenhold, the launch and its sound (the spec as approved; the build follows it, see dungeon.md, city.md, night.md) |
| [party-voices.md](party-voices.md) | The party's voices: Billy, Mike and Lance, bubbles, threads, texts over the phone, away texts, coming back (built 0.167 to 0.170, #248 to #251) |
| [party-lines.md](party-lines.md) | The party's line pool as data: slots, caps, threads, the check (`tools/party-lines-check`; data built by `tools/party-lines/gen.py`) |
| [town-chat.md](town-chat.md) | Ravenhold's chat: the players' lines, ten personas, threads, decks, the name pool and the nightly cast (built 0.171, #252; the crowd itself is `town-crowd.md`) |
| [synergy.md](synergy.md) | Planned: the synergy pass, audit of what feeds what, slice vs. arc split |
| [tech.md](tech.md) | Stack, architecture, save, tests |

**Archived** ([`archive/`](archive/)): superseded plans, kept for their ideas and history; they don't describe the game.
[handoff-redesign.md](archive/handoff-redesign.md) (the redesign's gameplay handoff, steps 1 to 7, built 0.50 to 0.86),
[redesign-build.md](archive/redesign-build.md) (the builder's notes while it went in), [campaign.md](archive/campaign.md)
(the first 7-night plan with a birthday ending, replaced by the stars, the Shop and the week).

## Pillars (every feature serves at least one)

1. **Loot is king.** Constant drops, rarity colours, reveals, a full bag and hard choices.
2. **The threat never sleeps.** Her and the interrupts run in real time. Reading cues is the stealth skill.
3. **Everything feeds everything.** RPG success makes the room louder; handling real life buffs the party.
4. **Progress is never wiped.** Party, gear and city persist. A failed night still moves you forward.
5. **One more night.** Short nights, near misses, unidentified loot waiting in town.
6. **Funny, in real life.** Relatable jokes about a gamer's night beat pop-culture references. The jokes
   live in the real-life half (her, mom, the dog, the friends' chat); the RPG plays it straight (plain fantasy
   names, WoW and D&D tropes), so the contrast does the work ([dungeon.md](dungeon.md), #44).

The RPG is the main game and must be fun on its own. Real life is layered on top. Only one thing can
be done at a time, so the skill is triage.

## References

| Game | We take |
|---|---|
| Loop Hero | Auto-battle; the player decides, the party fights. Risk of one floor deeper. Every system feeds another. |
| Darkest Dungeon (I and II) | Side-view battles, heroes in a row, a lit diorama and an acting camera. No permadeath. |
| Five Nights at Freddy's | Tracking a threat by sound and partial information; the door. Mechanics only, not the horror look. |
| Knights of Pen and Paper | Stars unlock the next level; humor about the people playing. |
| Diablo | Loot beams, rarity colours, the reveal. Players never buy gear. |
| Slay the Spire | Choosing the next floor on a map (now an old parchment map of your whole descent). |
| Papers, Please | Day-by-day structure, a new rule each day. |
| Baldur's Gate / Infinity Engine | The stone-and-gold skill bar with portraits. |

## Rules for builders (human or AI)

- Every number lives in `src/config/tuning.ts`. This bible names the constant, not a copy of the value,
  unless the value is the point of the decision.
- Content (items, enemies, lines, buildings) lives in `src/data/`. Logic never hard-codes one item.
- Player-facing text: plain, short, funny where it fits. No em dashes. The RPG plays it straight (pillar 6).
- Names of real people are in data so they can be swapped.
- When the bible is silent, choose the simplest option and open an Issue with the question.

## Glossary

| Term | Meaning |
|---|---|
| Night | One play session, 20:00 to dawn. One night = one RPG run. |
| Night clock | In-game time. Runs in the dungeon and in Excel, stands still while you look at the town. |
| Threat time | Real time that drives her and the interrupts. Stands still with the clock while you look at the town (#644), never otherwise. |
| Monitor | The centre screen: the RPG or Excel. |
| Flow | RPG damage and loot multiplier that builds while the RPG is on screen. |
| Zone | Headset-on bonus that fills over time; empties when the headset comes off. |
| Mood | Her patience as a trouble meter, 0 to 100 (shown to the player as hearts and words). 100 ends the night. |
| Noise | How loud the room is. Brings her sooner; wakes her after midnight. |
| Power (◆) | Average power of a hero's 6 gear slots (item power = item level × rarity). Shows who needs gear (the "!" on a portrait says the bag holds an upgrade for him). |
| Tiredness | Live 0 to 100 meter; sleep debt from earlier nights raises its start. |
| Scraps | Crafting material from salvage. |
| $ | Real money (dollars; it was złoty until 0.88, #105). From Q4, the boss, the Auction House. |
