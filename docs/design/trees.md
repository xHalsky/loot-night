# Skill trees, Souls and autocast

## Now

**Skills come only from the tree** (#53; handoff 2.1 to 2.3 with the 2026-11-20 drop; grid doc §6c; data
`src/data/trees.ts`, rules `src/systems/tree.ts`). Every hero starts with his auto attack and skill 1. Skill 2 is an
unlock, the ultimate needs `TREE_ULT_NEEDS` (6) nodes bought in his tree and charges only once bought. Hero levels
give stats only (`ABILITY_UNLOCK` is gone).

**A tree** (the same shape for every hero, node ids in brackets): the auto attack as the root, skill 1 (s1), two stats
that gate skill 2 (g1, g2), skill 2 (s2), on each skill a stat that leads to its rule pair (p1, p2) and the pair (r1a/r1b,
r2a/r2b: buying one shuts the other, respec frees it), on each skill a stat that leads to its autocast (q1, q2) and the
autocast (a1, a2), and three stats up the middle to the ultimate (m1 to m3; the last makes the hero's front and back bonuses 50% stronger, #318). 17 nodes
to buy, 15 at most. **Hixx's tree has two more** (#189): **Light Fingers** (lf1, needs Nimble, his first stat node; in the
lower right corner, where skill 3's autocast used to be) and **Light Fingers II** (lf2, needs I), autocasts with no
skill well: always on. "Light Fingers. Hixx takes what's on the floor." (gold, commons and uncommons fly to you by
themselves as they land; gold since #219) / "Light Fingers II. Nothing on the floor gets past him." (every drop does, so no hold is left).
An automatic pickup looks and sounds like a click; a full bag leaves the drop on the floor ([loot.md](loot.md)). They
count as nodes bought for the cost rule and the ultimate's six. Other heroes' trees don't show them.

| Hero | Rule pair on skill 1 | Rule pair on skill 2 |
|---|---|---|
| Dutch (Knight) | Cleaving Bash: Bash hits the two front enemies / Concussion: Bash stuns twice as long | Hold the Line: Taunt also gives him +30% armor / Thorns: Taunted enemies take 30% of their hits back |
| Hixx (Rogue) | Ambush: Backstab's kill line rises from 25% to 40% (#228) / Shiv: Backstab's cooldown -30% | Choking Smoke: Smoke Bomb hurts every enemy for 25% of his attack a second / Vanish: he can't be targeted during Smoke Bomb |
| Hudzor (Mage) | Wildfire: Fire's targets burn for 30% of its damage over 3 s / Inferno: Fire +40% damage, cooldown +3 s | Lingering Chill: Chill lasts twice as long / Shatterpoint: Bash shatters Chilled for x4 instead of x2.5 |
| Arkbishop (Priest) | Sanctuary: Mend gives the party +20% armor for 5 s / Greater Mend: Mend heals 30% more | Aegis: Ward lasts 3 s longer / Retribution: any enemy hitting a warded hero takes 25% back |

Stats (the class's own; grid doc §6c has the table): Knight Veteran, Brute, Bulwark, Iron Skin, Crushing (Bash +20%),
Hardened (healing on him +15%), Stalwart, Tower Shield, Shield Brother (his front and back bonuses x1.5); Hixx Nimble, Shadow (dodge
10%), Keen Eye, Deadly (crits +25% damage), Quick Blades, Lucky, Cutpurse (+15% gold), Ruthless, Sly (his front and back bonuses x1.5); Hudzor Focus, Arcane Mind, Pyromancy, Spellpower, Elementalist (Burning and Chill +25% longer), Glass, Ley Lines
(ultimate +20% faster), Warded, Mentor (his front and back bonuses x1.5); Arkbishop Devotion, Faith, Grace, Mercy, Bastion (Ward soaks 20%
more), Zeal, Shepherd (the party's max HP +5%), Vigil, Halo (his front and back bonuses x1.5).

**Costs** `TREE_COST`: stat 10, unlock 30, rule 30, autocast 70, ultimate 30 Souls; Light Fingers I 45 and II 780, II flat
(`TREE_COST_NODE`, `TREE_COST_FLAT`; II was 68 until #508); each × (1 + `TREE_COST_STEP` 0.15 × nodes already bought in that tree). Souls are one pool for the four trees and the buildings. **Respec** is free
while testing: every Soul spent in that tree comes back. Buying is in town only, and from Tuesday (the tree's night, O3): on
Monday the tree is off on screen and in the rules, so `buyNode` refuses a buy (#490, 0.357.0). Until 0.357.0 the bots bought 8 to 12
nodes on Monday that no player could, so the measured numbers below that predate it ran about a night ahead of a player.

**Cost tuning** (B1 to B4, #278): the careful bot earns about 290 Souls a night (`SOULS_PER_FLOOR_BASE` 15; 3 gave 142, 24
gave 385), so the four trees (62 nodes, about 3,300 Souls) take 11.6 nights and the first ultimate is bought on night 3.5,
all four by Sunday for 6 of 6 bots. The step stays +15% a buy (decided). Tried: every cost ×0.75 (13.6 nights, but the first
ultimate on night 5 and 0 of 6 bots with all four); the ultimate at 90 and then 45 (3 of 6 bots); the stat nodes (the
first ones the bot buys) at 15 then 10, and the autocasts (bought after the ultimate) up to 70 to keep the trees from
falling under 10.5 nights; the ultimate at 30 last. Light Fingers scales with them (45 and 68).

**Autocast** (2.3): a bought autocast puts a loop mark on its skill well, on by default; right-click the well to switch
it. It casts the moment the skill is ready, on the default target, ignores marks, combos and wind-ups, never casts an
ultimate, and keeps firing while you're away (Excel, mid alt-tab, monitor off, hands busy). Changing places stops it.

**Where** (grid doc §6b, §6c): the town side panel has three tabs, Town, Inventory and Skill Tree. The Skill Tree tab
picks the hero (his party card), names him with his class ("ARKBISHOP Priest"; the tree's own header reads "ARKBISHOP Priest tree"), shows the hovered or clicked node (name, kind, what it does, moss and crimson notes:
bought, what it shuts or needs), "n bought in this tree" with the ultimate's six pips, the flat gold **Buy · cost**
and **Respec**. The tree itself opens over the town as a constellation in the hero's colours: owned nodes lit in the
class colour, a blinking gold ring on what you can buy, bone when too dear, dark when locked, crossed when shut by
its pair. Both are drawn by the redesign's renderer (`liveTree`, `liveTreePanel` in `src/render/page/live.js`); the
Town and Inventory tabs are still the DOM panel until the side panel moves to the renderer (V2).

`npx tsx test/tree.ts` checks costs, pairs, the ultimate's 6, respec, skill gating, autocast and a sample of rules and
stats; `python3 test/scripts/tree.py` shoots the tab and the tree.

**Measured** (good bot, night 1, 4 runs; it gears up on the walks, keeps auto-salvage off, buys skill 2 first, then
the way to the ultimate): 3 to 4 nodes a night (target 1 to 2 a run); fights 9 to 13 s; runs end on floors 5 to 7,
mostly banked with a full bag, 3.5 to 4.5 minutes; a rare or better every 16 to 31 s; the first legendary by drop 40.

## Decisions

- **Light Fingers on Hixx's tree** (0.123.0, #189; Paweł approved it in two stages, 2026-11-29). Loot is picked up by
  hand now ([loot.md](loot.md)); auto-pickup comes back as a Rogue node when her systems start taking your attention.
  Target: I around Tuesday or Wednesday, II around Thursday or Friday for a player who saves for it. Measured (#508, 0.362.0;
  seeded good bots, 8 seeds, Monday to Saturday; `python3 test/scripts/lfprice.py . 780`; the bots earn 170 to
  300 Souls a night now, and the tree opens on Tuesday): at II 68 a player who saves for it got both on Tuesday; II 450 gave Wednesday
  twice, 520 once, 600 (780 as his third node) Thursday 5 and Friday 3 of 8 (Paweł asked for a fair price, 2026-12-20). So II is a
  **flat 780** (`TREE_COST_FLAT`: no +15% a node; with the step, bought last in Hixx's tree it would have cost 1,950, and the four
  trees 5,138 Souls, 18.8 nights): the same nights for the saver (Thursday 5, Friday 3), the trees 3,878 Souls in all. I stays 45: Tuesday for the
  saver, Tuesday or Wednesday for the usual plan (6 and 2). A player who spreads his Souls over the four trees, or saves for I only,
  does not get II by Saturday: Light Fingers II is a choice you make, not a node you drift into.
  Rejected: a trinket with the same effect (a gear slot; a random drop can't be timed to her nights).

- **Skills from the tree only** (0.60, #53). Night 1 is played with skill 1 and the auto attack; skill 2 is the first
  thing the Souls of the first run buy, and the ultimates arrive around nights 3 and 4. Levels give stats only. Rejected:
  keeping level unlocks next to the tree (two ways to the same skill; the tree's first buy would be pointless).
- **Costs 20/40/40/60/120 at +15% a node** (grid doc §6c, set against the Souls income): about 2 nodes a run on night
  1, every ultimate by about Sunday, the trees full in about two weeks. Rejected: the handoff's 10/15/15/40/60 at +25%
  (4 to 5 nodes a run on night 1; the last node would cost x4.5).
- **Autocast is dumb on purpose**: it trades the player's timing for not having to be there. Bash on autocast
  interrupts nothing on purpose, so a boss still asks you to look.
- **The tree's rules work on the hero who owns them**, and Shatterpoint (Hudzor's) changes Bash's shatter for the
  party: the pair is about the combo, not about whose button it is.
