# Loot and the bag

## Now

**Loot drives progress** (#49, #52 1.3). Each kill drops an item with `DROP_CHANCE` (26%; an item on the ground every 3 to 5 s of combat, D1); an Elite Pack's lieutenant
always drops a rare; a boss drops `BOSS_DROPS` (3, the first a rare or better). A fight won can add a map or a
feather. The first legendary of a save comes on **night 2, never night 1** (D3, #279, decided): on night 1 every source rolls none (the random drop, boss drops, the Deep chest, a gamble, a rarity shift; nothing in the guided first loot or the Appraiser promises one), and night 2 guarantees one at a random drop between the `LEGEND_FIRST_DROPS` (6th and 12th) of that night. A legendary that drops earlier spends the guarantee; a night 2 that ends before it keeps it until it pays. After the first there is no pity: the odds are the plain rolls (1 to 2 of the 8 by Sunday, D5). Rejected: odds that merely start low on night 1 (the first one then fell on night 1 for six of six bots). An item's main stats grow with its item level (= the floor) as fast as
the enemies do (`STAT_BASE` in `src/data/items.ts`: attack +2, HP +9, armor +1.2 per level), while levels add only
+4% (`HERO_LEVEL_SCALE`). So the party keeps up only by equipping what drops: about one upgrade a battle.
Measured with the bots (`python3 test/scripts/balance.py 24 good 1500 gear` against the same without `gear`): a bot that
never equips during the night wipes at the first boss in two nights of three and reaches floor 5.4; one that
equips upgrades as they come reaches floor 9.3 with gear giving 62% of its attack and half its HP. Maps (`MAP_DROP_CHANCE`) and Phoenix Feathers
(`FEATHER_DROP_CHANCE`) also drop.

**Rarity.** Common, uncommon, rare, epic, legendary. Floor 1 weights `RARITY_WEIGHTS` (68/28/3.3/0.55/0.018),
shifted up each floor by `RARITY_SHIFT_PER_FLOOR`. Luck from Flow (`FLOW_LUCK`), green Mood
(`GREEN_MOOD_LUCK`) and full Zone (`ZONE_LUCK`) pushes it further. A pity counter guarantees an epic
after `PITY_EPIC` drops without one.

**Items** (`src/data/items.ts`). Slot, item level, rarity, a main stat line (the slot's first stat), then **at most
three affix lines, in plain words** (#52, 1.8; `AFFIX_LINES`): common 0, uncommon 1, rare 2, epic 3, legendary 3 plus
its rule. From rare up one of them is a downside, so the bigger number is not automatically better; a special affix
(real life or cross-system) takes the place of a bonus stat. So a rare is main + bonus + downside, an epic main + two
(one may be a special) + downside. Names are two plain fantasy
words, readable at a glance: a rarity adjective and a slot noun (Worn Dagger, Iron Helm, Runed Band, Shadow
Robe, Dragon Sword). The adjective climbs with rarity: Worn/Old/Plain/Crude, Iron/Sturdy/Fine/Bronze,
Steel/Silver/Runed/Elven, Arcane/Shadow/Dwarven/Blessed, Dragon/Ancient/Mythic/Titan. Cloth and leather never get
Iron, Bronze or Steel (`SOFT_NOUNS`: no "Iron Robe").
Epics and legendaries drop **unidentified** until the Appraiser reveals them.

**Class gear** (#113). Weapons, helms and armor belong to one class and only that hero can wear them; boots, rings
and trinkets fit anyone. A weapon, helm or armor drop is for a hero in the party, evenly (a legendary or a set piece:
its own hero). Each class has its own words (`CLASS_NOUNS`) and one icon per slot (`CLASS_ICON`), so a staff in the
bag looks like a staff whatever it is called:

| Class | Weapon | Helm | Armor |
|---|---|---|---|
| Knight (Dutch) | Sword, Longsword, Broadsword: the steel sword | Helm, Greathelm, Warhelm: the steel helm | Breastplate, Plate, Chainmail: the plate |
| Rogue (Hixx) | Dagger, Dirk, Stiletto: two crossed daggers (#226, so it never reads as the knight's sword) | Hood, Cowl: the hood | Leathers, Jerkin, Tunic: the brown leathers |
| Mage (Hudzor) | Staff, Rod, Stave: the staff with a purple orb | Circlet, Diadem: the gold circlet | Robe, Garb: the purple robe |
| Priest (Arkbishop) | Mace, Scepter, Morningstar: the gold mace | Mitre, Crown: the mitre | Vestments, Raiment: the cream vestments |

The tooltip names the class ("Rare Mage Weapon"); for the selected hero it says "Mage only: Dutch (Knight) can't use
it." instead of the Power change, the ▲ upgrade arrow counts only heroes who can wear it, and the item's window has
an Equip button only for them. A wrong-class equip never happens: see the bag below. Old saves: worn gear became its
wearer's class (renamed to his words when it wasn't one of them); a legendary or set piece is its hero's (worn by
someone else, it goes back to the bag if there is room); bag items went by their word (an old Spear or Hammer to the
knight). `npx tsx test/loot.ts` checks the pool, the names, the equip rule and the old saves.

**Ascendant** (E1, 0.382.0; `src/data/ascendant.ts`): the tier above legendary. Weapons only, one per hero, never rolled: the Eclipse's one
Reliquary makes one (`docs/design/eclipse.md`). Power and attack are 1.5x the best legendary of its floor, with no downside. Two rules for
its own hero: his ultimate is ready at the start of every fight, and one skill rule. It can't be unlocked, sold, melted, rerolled or thrown away.
White and ice are its colours and the Eclipse's, nothing else's (material `M_ASC`, engine.js).

| Ascendant | Hero | Skill rule |
|---|---|---|
| Halo-Breaker | Dutch | Bash hits every enemy in the row |
| Last Feather | Hixx | Backstab strikes twice |
| Corona | Hudzor | Fire leaves every enemy burning (`ASC_BURN` of the hit over `ASC_BURN_SEC`) |
| The Choir | Arkbishop | Mend also raises Ward for `ASC_CHOIR_WARD_SEC` |

**Legendaries change a rule** (`src/data/legendaries.ts`, rules in `src/systems/battle.ts`). Every legendary is one
of eight named items, the name is the whole name ("Frostbinder", or "Frostbinder of Stealth" with a special). Each
belongs to one hero: its rule works only while he wears it, and it drops only while he is in the party (all four are
from night 1, #96). A weapon or armor legendary is his class gear, so only he can wear it; a trinket's stats work on
anyone.

| Legendary | Slot | Hero | Rule |
|---|---|---|---|
| Frostbinder | weapon | Mage | Frost chills two enemies |
| The Tithe | armor | Knight | Taunted enemies drop `LEGEND_TITHE_GOLD` (2) gold × floor each time they hit the Knight |
| Last Lantern | trinket | Knight | Bash on a Staggered enemy resets Taunt's cooldown |
| Ash Choir | weapon | Healer | Mend also clears the party's debuffs (curio curses, the sugar crash) |
| Widow's Kiss | weapon | Hixx (Rogue) | Backstab on a Chilled enemy steps on to a second enemy and stabs it too (#228) |
| Stormcoil | trinket | Mage | A Bolt that kills jumps to another enemy |
| Gilded Hand | trinket | Hixx (Rogue) | Heist drops roll one rarity higher |
| Vigil Censer | trinket | Healer | Miracle also raises Ward for `LEGEND_VIGIL_WARD_SEC` (4 s) |

**Sets**, one per hero, three pieces (weapon, armor, trinket): `SET_CHANCE` (30%) of epics are a piece of a set whose
hero is in the party, named "Ironwake Plate", "Embervow Orb". The weapon and armor are his class gear; the trinket
fits anyone but counts only on the set's own hero. The tooltip says how many he wears.

| Set | Hero | 2 pieces | 3 pieces |
|---|---|---|---|
| Ironwake | Knight | +15% armor | Taunt also heals the Knight 10% of max HP |
| Embervow | Mage | +10% skill damage | Fire's cooldown resets when it kills 3 or more |
| Dawnward | Healer | +15% healing | Ward also heals 3% of max HP a second |
| Nightglass | Hixx (Rogue) | +10% crit | Smoke Bomb makes every hero's next hit a crit |

`npx tsx test/loot.ts` checks the affix lines, the pools, every rule and every set bonus.

**Special affixes** (`src/data/affixes.ts`, `src/systems/affixes.ts`). At most one per item; it adds a one-word
"of ..." suffix, and only special affixes add one, so a suffix always means a special effect. Rolled per rarity (`AFFIX_LIFE_CHANCE`,
`AFFIX_CROSS_CHANCE`): rares 30% cross-system; epics 35% real-life, 45% cross-system; legendaries 65% / 35%.
Hidden until the item is identified. Tooltip line in its own colour: pink for real life, teal for
cross-system (dimmed and marked Inactive while its condition is false).

*Real-life* (epic and legendary): a real-life rule changes while anyone in the party wears it. Loot that
changes how you handle her.

| Suffix | Effect |
|---|---|
| of Vigilance | Headset on, you still hear her steps in the hallway (sound and the last-heard line) |
| of Stealth | Alt-tab `AFFIX_QUICK` (30%) faster |
| of Vigor | Tiredness builds `AFFIX_TIRED` (20%) slower |
| of Charm | Once a night a catch becomes a pass, Mood +`AFFIX_EXCUSE_MOOD` |
| of Slumber | While she sleeps, your Noise wakes her `AFFIX_OWL` (30%) slower |
| of Hiding | On a Snack run the cans hide themselves |

*Cross-system* (rare and up): the wearer gets a stat while something in real life is true. The amount is
`AFFIX_CROSS_PCT` (60%) of a main stat line at the item's level and rarity, and it shows in the stat block
while active.

| Suffix | Bonus | While |
|---|---|---|
| of Focus | Crit % | the headset is on |
| of Frenzy | Speed | a Goblin Fuel boost runs |
| of Silence | Attack | Noise is under `AFFIX_QUIET_NOISE` (30) |
| of Devotion | Attack | her Mood is green |
| of the Wolf | Luck | `AFFIX_DOG_SEC` (60 s) after you pet the dog |
| of Greed | `AFFIX_SPREADSHEET_GOLD` (3) gold per kill | Excel is up |

**Loot on the floor.** Drops land where each enemy fell (spread out when several share a spot), **on the party's walk
line** (`FLOOR_Y` = `PARTY_Y`, #144, Paweł: they lay below it, so the heroes never seemed to touch them), and bounce
once. Each shows a bundle with a gleam and **a pillar of light in its
rarity colour rising from it, every drop** (#174, #175; `LOOT_PILLAR` in `render/page/live.js`): common 56 px tall,
a map 60, uncommon 64, rare 88 (three pixels wide), epic 104 and legendary 120 (five wide); each at full strength for
its first 18 px (`LOOT_PILLAR_FULL`, the height of a corpse pile) before it fades, and dithered as densely as a rare's,
so even a common one stands clear of the bones. Rare and up also cast a soft shaft of light
round their pillar; each lies in a glow pool, wider the rarer, a pool of light in the darkness.
Drops fall where the enemy died; there is no loot pause.

**You pick it up by hand** (#189; spec: the project doc `claude/loot-night-manual-pickup.md`). Nobody walks to a drop
or over it: **a click anywhere on its light pillar takes it**, in a fight too (a click is then a choice between a skill
and the loot); hovering a pillar shows the item's name over it in its rarity colour. **Space** takes the oldest drop,
which is the leftmost; held, one every `LOOT_SPACE_REPEAT_SEC` (0.15 s), so each flight still shows. Taken, the item
lifts off the stone with a squash (`LOOT_LIFT_SEC`), flies in an arc into the bag's next empty slot (`LOOT_FLIGHT_SEC`,
0.55 s; a legendary's a third longer) trailing sparks of its rarity colour at the grid's pixel, more the rarer (3 for a
common to 22 for a legendary, with glints from epic up), and lands: the slot gets its yellow outline, the LOOT feed line
and that rarity's bag sound play (the pickup sound plays as it lifts). With auto-salvage on, a common or uncommon flies
to the Souls counter instead. **A full bag:** the click gets the "nuh-uh" (the bag's frame flashes crimson and shakes)
and the drop stays on the floor; make room and click it again. The refusal also flies "Bag full" up in crimson from where the drop's name would be (rises 8 px over `LOOT_NOPE_FLY_SEC`, view only; Light Fingers' auto takes stay silent). While the bag is full the status row shows its Bag full entry ([status-row.md](status-row.md)), the floor map shows "Bag full" in crimson under the Flow line (the unbanked words stay on the Town portal plate), and in town the Merchant's sign carries the gold dot and the line "Your bag is full." in its tooltip (#477; no rule or number changed). Everything taken in a run is unbanked (a dashed mark on
its bag cell) until the town portal banks it; a wipe loses it ([dungeon.md](dungeon.md), runs).

**After a fight the party stays** (#190, Paweł: let the player collect the loot): `LOOT_LINGER_SEC` (2 s) standing
where the fight ended while loot lies on the floor; once the floor is clear (all taken, none dropped, or nothing on it
fits in the bag and auto-salvage takes none of it) only `LOOT_LINGER_EMPTY_SEC` (0.5 s). A Treasure Vault's drops and a
curio's fight get the same stop.

**Loot you leave.** The walk carries the floor, and the drops on it, to the left. **A common or uncommon goes on under
the party and is lost at the left edge** (`LOOT_EDGE_X`, 24 px in): its pillar gutters out into its pool, no sound
(`LOOT_GUTTER_SEC`). **Rare and up (and maps and feathers, which count as rare) stop just in front of the party**
(`LOOT_HOLD_X`, x 162, past the Knight's shield; #190, Paweł: they wait in front of it, looking at it, not walk over it)
**and hold the walk** there: the floor and the party stand still, facing it, and a bar under the item in its rarity
colour drains, `LOOT_HOLD_SEC` rare 8 s, epic 12 s, legendary 20 s, the item's name shown over it all the while. One
that fell behind that point (a goblin's) holds where it lies. The pillar flickers, faster as the bar drains,
and in the last `LOOT_HOLD_BREAK_SEC` (3 s) it breaks up in dithered gaps. A click or Space takes it and the walk goes
on. When the bar runs out its light dies, it sinks into the stone (`LOOT_SINK_SEC`) with a low thud and one dull bell
(`rpg_lost`), and the feed says "Lost: [item name]." in its colour. Several rare+ drops each get their own hold, one
after another as they come up. During a hold no pack comes up and nothing moves on the floor; the cooldowns run, as
between fights; the clock and real life go on. **The floor's door** comes up after the last fight's walk as normal;
where it stops the floor, a rare+ still lying there gets its hold where it lies and the march out waits for it. What
is still on the floor when you leave it (the door, the night's end; the town portal is only on the floor map, #258) stays behind; a rare+ left that way
gets a feed line ("Left behind: ..."). Flights already in the air land.

**The click area is generous** (#190, Paweł: clicking moving loot was no fun; it's about clicking, not precision): each
drop's reaches `LOOT_GRAB_HALF` (18 px) to each side of it, split at the midpoint with a neighbour, from its pillar's
top (under the band) down to the skill bar; it is over the heroes' (a click there takes the loot), under the goblin's.

**When you're not watching** (Excel in front, leaning in, the phone in your hand, away): the taskbar's Age of Judgment
button lights in the held item's rarity colour with its bar draining 2 px tall along its bottom, and flashes in the
last 3 s; the bar stays under the three blinks and the trouble flash. The cue comes from **the PC's own sound**, not
the game (Excel in front mutes the game): a "the window wants you" chime as the hold starts, a soft tick every second
(every half second in the last 3 s), a dull drop when it is lost (`src/ui/pcsound.ts`, made in code, Windows 98 in
spirit; through the same clean bus as Q4's sounds, so the headset does not muffle it). With the game in front the tick
is quiet and there is no chime.

**Light Fingers** (Hixx's tree, [trees.md](trees.md)): with I, commons and uncommons fly to the bag by themselves
`LOOT_LF_DELAY_SEC` (0.35 s) after they land, and gold too; with II, every drop does, so no hold is left. An automatic
pickup looks and sounds like a click. With a full bag the drop stays on the floor, to be taken by hand.

**Gold on the floor** (#219, Paweł: Diablo 1's gold; `systems/gold.ts`). A kill leaves a pile of coins
`GOLD_DROP_CHANCE` (40%) of the time, an elite or a boss always, a little in front of where its item falls. How much:
(`GOLD_BASE` 1 + `GOLD_PER_FLOOR` 0.45 x floor) x its toughness x 0.7 to 1.3, the toughness (its kind's HP /
`GOLD_HP_REF` 80)^`GOLD_HP_EXP` 0.6, x`GOLD_ELITE_MULT` 2.5 for an elite and x`GOLD_BOSS_MULT` 2 for a boss: on floor 1
an Ironwing about 2, a Guardian about 3; an elite about 6 on floor 3; a boss about 40 on floor 5. Three looks by the
amount: a few coins lying flat (under `GOLD_PILE_MID` 5), a heap with coins spilled round it (5+), a hoard (from
`GOLD_PILE_BIG` 18; the bosses'); bright gold in the dark, a soft warm light, now and then a coin catching it. Its
amount over it on hover. It lands with coins ticking on the stone (a hoard spills, one coin spinning down). Taken like
a drop: a click on it (a generous area, under a drop's pillar if both are there), Space (the leftmost drop, gold or
item), Light Fingers. Gold needs no bag slot. Taken, it sounds like Diablo's (a handful of coins in the hand, bright and
quick, one ringing on top), its coins jump off the stone and stream into the gold counter, spinning, sparks of light
among them (more coins the bigger the pile), and the counter swells and shines as they land. The party stays after a
fight while gold lies there, as for loot; a pile left drifts with the floor to the left edge and is gone (no hold: it
is never a rare). Leaving the floor (its end, the night's end) lands what is in the air; the piles
stay behind.

**The gold counter** (the footer, #220): in a run it counts the run's gold too, so a pile taken shows at once; its run
part is unbanked (a dashed line under it, as the bag's unbanked items have) until the town portal or Sleep, and a wipe
loses it. Its tooltip splits the two.

**Bag** (the side panel). A green ▲ in a slot's corner marks an upgrade: it would raise some hero's Power.
`BAG_SIZE` (18) slots, 3 rows, plus the Treasury row (`TREASURY_ROW`, 6 slots shown,
locked until the Treasury opens them, 2 per level). Icons by type, colour by rarity, power in the corner, "?" for
unidentified. When full, a popup over the party block offers swap or skip; the drop waits `DROP_WAIT_SEC` of threat
time, then is lost. With a drop every battle the bag fills by floor 5 or so: drop the junk or turn on auto-salvage.

**Trash** (#148, Paweł). A trash can stands in the bag's lower right corner, in the footer under the grid (both the
Inventory tab and the party panel in the dungeon; the footer is 2 px taller there and "record" moves left for it):
a tan tin with dark ribs, lid and body one colour (#150, Paweł: the lid was crimson), a bin's shape so it reads as
"throw away" at a glance. Drag any item onto it, from the
bag or off a hero's gear slot, and it is gone. **The bin takes a drop anywhere along the footer** (#227, Paweł: grab and
trash quickly, no aiming for the icon): let go under the bag, from the panel's right edge `TRASH_DROP_W` (90 px) in, past
the counters; the bag's own cells keep their drops. Gone: no question asked (the player knows what he is doing), nothing back
(Salvage is the paid way out), in town or in the dungeon. Maps and feathers go the same way. While an item is in your
hand the lid lifts; over the bin the item shrinks to `TRASH_GHOST_SCALE` (0.6) so a breathing crimson glow shows round
it and the lid jumps higher; let go, the lid claps shut (`TRASH_CLAP_SEC` 0.35 s), the item window's Drop sound plays
(`rpg_drop`, #217: the same throw-away as the Drop button) and the feed says "Destroyed <name>." A locked item is refused: the lid stays down,
the item in hand gets the crimson ring and shakes, flies back, and the feed says "Locked. Unlock it first (L)."
Hovered, the bin's tooltip: "Trash. Drag an item here to destroy it. No way back." `python3 test/trash.py` plays it.

**Discard by dragging onto the fight, and the T key** (#257, Paweł; spec: the project doc `claude/loot-night-discard-drag.md`). Two faster
ways to throw an item away, next to the bin, the Drop button and locking, which stay.
- **The fight is a discard zone while you drag.** Release a bag item, a worn piece, a map or a feather over the dungeon battle
  area (the whole canvas: the picture, the band, the hero sprites) and it is destroyed, nothing back. Equip stays on the side
  panel's party cards and gear slots: the field means discard, the panel means equip. The zone exists only during a drag
  and is not drawn on the fight (Paweł, 0.177.1: the tutorial teaches it; the crimson veil, border and "Release to discard"
  plate of 0.175.0 are gone); the bin's lid is up and it glows. While dragging, the field
  ignores pillar hover, the goblin and the skill bar. A drag does not pause the game. **No zone** in town, on the floor-choice
  map, at a curio's window, over the phone, the Energy break or the Cuddle, on a wipe's screen or a still, over a pause or a window of
  the game's own, or in Excel (the canvas is hidden); the bin and T work there. Let go anywhere else: the drag cancels and
  the item flies back.
- **A discard is not a floor drop.** The item never becomes a pillar and never starts a hold timer; it crumples with the bin's
  sound and clap. One feed line in its colour: "Discarded: <name>." (the bin keeps its own "Destroyed <name>.").
- **Protection** (the field sits beside the hero cards, so an overshoot must not silently destroy a good item). Locked: refused
  with the "nuh-uh", the item returns. Common, uncommon, rare, maps and feathers: gone at once. Epic, legendary and
  anything unidentified (?) (`DISCARD_CONFIRM_FROM` 3): the Item details card is replaced by a confirm in the same spot
  ("Discard?", the item, "Discard <name>? It is gone for good, for nothing.", **Discard** crimson and **Keep** moss; the
  frame is the danger frame of Bag full). The grey cross and Esc are Keep (Esc does not pause while the card is open);
  T again is Discard. The item stays where it is while the card is open, and nothing slows. (Bag full: new drop outranks
  the card until it resolves.)
- **T** on a hovered bag item, worn piece, map or feather does the same, with the same rules; it works wherever the bin works
  (town and dungeon), not in Excel, and not with the keys held by a window (the inspect window, the how-to, her screen).
  Not X: character skills have it.
- **Bag full.** With a floor drop waiting (manual pickup), discarding frees a slot and the floor item is clicked as usual;
  its hold timer keeps running. With the BAG FULL card open, dragging to the field (or T) does what clicking that bag item
  does: it swaps the item for the new drop.
- **First time the bag is full** the tutorial pointer on the bin says "Drag an item onto the fight, or hover it and press T,
  to throw it away." (`bagfull`, rev 2, `data/tutorial.ts`). The spec asked for a pinned feed tip; there are none since #141, so
  the existing first-time pointer carries the line.
`python3 test/discard.py` plays the field, the card and T in the browser; `npx tsx test/discard.ts` checks the rules.

**Power** (Destiny's Light level). Every item has a power: `POWER_PER_ILVL` (10) × item level × the rarity
multiplier, the same scale that sets its stats (unidentified items count as 0 until identified). A hero's
Power is the average of their 6 slots, an empty slot counting as 0, so filling an empty slot matters as much
as upgrading. Shown as ◆ on the party cards (next to the level), in the selected hero's header, on every slot, on
bag items, and in item tooltips as one line on the Power change for the selected hero ("+ 4 power for
Dutch (Knight)", a moss + or a crimson - bullet; no ▲ in text: the tiny font lacks it, #470). Sell prices show in the Merchant's window, not in tooltips. A hero gets a red "!" on his party card only while the bag holds an item that is an
upgrade for him, by the same test as the bag's green ▲ (`upgradesHero`, `systems/boys.ts`), so the two always agree (B3, #353; it used to
show when his power fell 15% behind the party's best, which nothing in the bag answered). Never on a downed hero; not while the
only upgrade is the item in your hand (its cell shows no arrow then either). `npx tsx test/badge.ts` checks it over a seeded run.

**Gear** (the side panel, #49). Four party cards (level, power, a thin XP line; no HP); click one to show its gear:
a 3 × 2 grid (weapon, helm, armor / boots, ring, trinket; an empty slot shows a faint icon, his class's own shape for
the weapon, helm and armor). Drag from the bag onto a slot or a party card to equip; drag off to unequip; right-click
to equip on the selected hero. **The equip payoff** (#303, `claude/loot-night-hint-first.md` §3; `render/equipFx.ts`): an
upgrade put on (his power goes up) shows itself, so a player who has never played learns the ▲ made him stronger. In the
fight his sprite flashes gold for 2 frames (`EQUIP_FLASH_SEC`); in town, with no sprite, his card's portrait gets a gold
frame for 0.2 s (`EQUIP_CARD_FLASH_SEC`: 2 frames of a 1 px frame don't read). His ◆ on the party card and on the hero
strip counts up from the old power to the new over 0.5 s (`EQUIP_COUNT_SEC`) with the bag's green ▲ beside it (on the
narrow card his level steps aside while it counts). The save's first upgrade only: a green "+N" rises 12 px over him
(over his card in town) and goes dark down the green ramp over 1 s (`EQUIP_PLUS_SEC`; `tipsSeen` `fx:firstUp`). A
downgrade or a side step: the number just changes. `rpg_equip` stays the sound, the LOOT feed line as before. Effects
only: the browser sets the hook (`setEquipFx` in `systems/bag.ts`), the sims never do. Before it, an equip had the
sound and the feed line and nothing on the hero. **Class gear on the wrong hero** (#113): hovered with a hero selected who can't wear
it, the item's square gets a crimson ring. **Before any hover** (#435), the same items are dimmed: with a hero selected, in the
dungeon's bag and the town's Inventory tab, a cell whose item he can't wear has a void checker (`CLASS_DIM_PATTERN`, the town
services' 50%, tiled from the cell's top left) over its floor, icon and power number; its rarity frame, the green ▲, the lock, the
fresh outline, the run's ring and any tutorial blink stay at full strength. One test for both looks (`misfit`, through
`render/classDim.ts`). Not on worn gear, the item in hand, the Town tab's bag, the service pages or the item window; changing hero
changes it on the next frame. Picked up, the item in your hand wears the ring (gone over the card of a
hero who can wear it), and its square stays empty while it is in hand. **Picked up** (the button held on it for
`PICKUP_HOLD_SEC` 0.12 s, or dragged; #114), its slot in the selected hero's gear lights with a thin ring, corners
left out: gold when he can wear it, crimson when he can't; an open item window closes so the slots show. A quick click
still just selects it. Right-click on the wrong hero: it shakes gently in its square (`WRONG_CLASS_SHAKE_HOPS` 4 hops
of `WRONG_CLASS_SHAKE_PX` 1 grid px over `WRONG_CLASS_SHAKE_SEC` 0.2 s). Dragged onto his slot or card it shakes the
same way in your hand, and let go it flies back to its square (`GHOST_RETURN_SEC` 0.16 s) and shakes there; the feed
says "Mage only: Dutch (Knight) can't use it." **Whose it is shows too** (#121): while it is picked up, and for
`RIGHT_CLASS_GLOW_SEC` (1.2 s) after a refusal (right-click, or let go on his slot), the portrait of the hero who can
wear it glows in his class colour: a second ring of it just outside his portrait's 1 px outline (B1, #351: it was 2 px and swallowed the glow) and a checkered halo
beyond that, breathing (not the gold of the selection frame). Anything let go where it can't go flies back the same way.
`python3 test/classgear.py` plays all of it. **Hover tooltips** are the RPG's card (#206; grid doc 5c, leather with a
bronze moulding; `render/itemCard.ts`): the name in its rarity's colour, the kind and the item level and power, the
stats (moss, crimson when negative), the special affix (her pink for a real-life one), a legend's rule (copper) or a
set and its bonuses (arcane), and for bag items the power change for the selected hero as a moss + or crimson - bullet
(or why he can't wear it). **A click opens the item window** over the panel's top block, so the bag below stays
clickable and the fight stays in view: the item's cell, its name, kind and power beside it, the stats two to a row,
the rest across, then the plates, two to a row: Equip for each hero who can wear it (his class colour down its left
edge, the power change with a moss or crimson arrow), Use now (moss) for a feather, Drop (crimson); a close box.
**Bag full** takes the same place with a crimson moulding: BAG FULL: NEW DROP, the drop's cell and stats, "Click a bag
item below to swap it for this one.", its time running out of a groove (gold, crimson in the last third) and Leave it.
What either window covers doesn't answer while it is up. Next to the grid, a stat block shows the selected
hero's HP, ATK, ARM, SPD, CRIT and LUCK, with the share that comes from gear in green (red if gear lowers it).

**Lock.** Hover an item and press L: a padlock; it cannot be sold, salvaged, listed, dropped, trashed or
swapped out. A locked item you haven't banked is still lost on a wipe (#52; tune after the playtests).

**Auto-salvage.** A toggle in the bag header: while on, common and uncommon pickups fly to the Souls counter and turn
into Souls as they land.

## Decisions

- **Gold drops on the floor and is picked up by hand, Diablo 1's way** (0.143.0, #219; Paweł, 2026-12-01: "I want the
  feeling that Diablo 1's gold pickup was"; Light Fingers takes gold too; it flies with a coin particle effect into
  the inventory's gold counter with a Diablo 1 like sound; stacks in levels by amount, the biggest from tougher
  enemies). My calls, for Paweł's review: three looks (a few coins, a heap, a hoard; his "1 levels" read as three,
  Diablo's own count); the amounts (40% of kills, bigger by the kind's HP, x2.5 elites, x2 bosses; a boss about 40 g on
  floor 5); Space takes gold too, leftmost first; the party stays for gold as for loot; a pile left at the edge is gone
  (no hold); the pickup sound on the take (Diablo's moment), the counter's swell on the landing; gold flies to the
  counter, never needs a bag slot. Measured over 16 good bot nights (before -> after): depth 5.9 -> 5.8, banked gold
  235 -> 401 a night, a player who sells the bag ends with 916 -> 985 g (8% richer). Rejected: gold as a bag item (it
  would take slots); one look for every pile (no reward in seeing a hoard).
- **The gold counter counts the run's gold** (0.143.0, #220; Paweł: "I'm stuck on 100g in AOJ. Is this a bug?"). It
  showed only banked gold, and the dungeon's gold (each floor's bounty) is the run's until the town portal or Sleep,
  so it never moved in a run. Now it counts both, the run's part dashed (unbanked), the tooltip splitting them.
- **The RPG's last DOM windows go to the renderer** (0.136.0, #206; Paweł: update every window the redesign never
  touched). The item tooltip, the item window, Bag full and the run end card were the old DOM layer (smooth fonts, CSS
  borders) over a renderer's panel; now they are the RPG's own card. The Appraiser's DOM toast went: the panel's
  reveal (6b) was already there. My calls, for Paweł's review: the window keeps to the panel's top block (the bag
  below stays clickable), so a long legendary shows what fits and the hover card has the rest; Equip, Use now and
  Drop share one grid of plates, two to a row; the hero's class shows as his colour down the plate (the name alone
  on the plate); the run end card in the middle of the town, moss or crimson. Rejected: letting the window grow over
  the bag (it covered the items you swap with); a scrolling window (DOM-only).

- **The party stays after a fight, the click area is generous, and rare loot waits in front of the party** (0.124.0,
  #190; Paweł on 0.123.0). After a fight with loot the party stood still only for the fight; the drops started moving
  at once and had to be hit as they slid by. Now it stays 4 s (half a second once there's nothing to take), each drop
  takes a click anywhere in an 18 px-wide reach of it, and a rare+ stops in front of the party rather than at the left
  edge (it read as the party walking over it and only then waiting, looking back). This replaces the edge hold of
  0.123.0 and the spec's "why the edge and not the door". Bot nights (48 seeded, Monday): a floor 39.6 -> 43.1 s,
  depth 5.83 -> 5.73, holds 0.27 -> 2.25 a night, rare+ lost 1.0% -> 0.7%. My calls, for Paweł's review: the 4 s and
  the 0.5 s; the stop ends early when nothing on the floor fits in the bag; the hold point at x 162 (past the Knight's
  shield); the click area over the heroes' and under the goblin's.

- **Loot is picked up by hand; Light Fingers** (0.123.0, #189; Paweł, 2026-11-29, the redesign chat; spec in the
  project doc `claude/loot-night-manual-pickup.md`). From minute 2 to the end of Tuesday the RPG asked almost nothing
  of you; a click per drop gives the eyes and hands a reason to stay on the game, and makes looking away cost
  something. Replaces the front hero walking over the loot (0.87, #95, and handoff 1.3's walk lasting until the pickup
  is done: the walk is the walk again, plus any holds) and 0.117.0's door placed beyond the loot. The handoff's "no
  loot straight to the bag" still holds: every drop lands on the floor first. Holding the walk at the left edge rather
  than at the door (Paweł: a door hold would need a "go back for it" button): the item is still in view, so the click
  is the same click, and while you are away a hold costs twice (the run stands still, the timer drains). Light Fingers
  brings auto-pickup back on Hixx's tree when her systems start taking your attention (Wednesday on). Rejected: a
  hero running for each drop (Paweł: the sound and the flight are feedback enough); a trinket with the same effect (a
  gear slot, and a random drop can't be timed to her nights; maybe later as a rare drop). Bot nights (48 seeded,
  Monday): see the CHANGELOG's 0.123.0 and the Issue. My calls, for Paweł's review: maps and feathers hold like a rare;
  a rare+ still on the floor where the door stops gets its hold there; floor loot left by the door, the portal or the
  night's end is lost (a feed line for rare+); the "nuh-uh" also flashes the bag's frame.

- **The trash can uses the Drop sound** (0.141.0, #217; Paweł, 2026-11-30: he had asked for a desktop bin sound for
  the trash can, forgetting the game already had the sound of dropping an item; use that one). The bin's own cue
  (`trash`) is gone from the build. Rejected: keeping two sounds for the same act.
- **The trash sounded like the old desktop's bin** (0.118.0 to 0.140.1, #179; replaced by #217 above; Paweł, 2026-11-29: inspired by emptying the
  recycle bin in Windows 98). The game runs on that desktop, so destroying an item gets its throw-it-away sound: paper
  crumpled and dropped in a bin, made from scratch (crackles in clumps over a dry rustle, Kenney's leather drop and tin),
  not Microsoft's recording. Rejected: keeping the crypt's iron bin (Paweł wanted the desktop's); the console chain
  (its reverb and grit made it the RPG's again).

- **Every drop has a light pillar, bigger the rarer** (0.114.1, #174; Paweł: a common or uncommon drop had no beam and
  was lost in the pile of corpses #154 left). Before, only rare and up had one (57 px). In 0.114.2 (#175, Paweł: the
  low ones were still barely visible behind corpses) they grew taller (common 30 to 56 px) and stay at full strength
  for their first 18 px, since a pillar faded from its foot was faintest exactly where it cleared the pile. Rejected: a brighter bundle
  alone (the corpses' bones are as light); labels over every drop (the RPG keeps its floor clean; names fly up on
  pickup); the same pillar for all (rarity should read from across the screen).

- **Fewer rares from the plain roll** (0.59, #52 1.9; target: a rare or better about every 30 s of combat). The roll
  gave one every 8 to 16 s, so a rare meant nothing. Now the plain roll makes about 4% rares, and most rares come from
  something you did: a boss, an Elite Pack, a Cursed path, a curio, a goblin, the pity epic. Measured (good bot, night
  1): one every 16 to 24 s, about half of them from those. Rejected for now: trimming the boss and elite guarantees to
  reach 30 s (they are the rewards for the risk; the playtest decides).

- **Loot rules** (0.58, #52 1.8). At most three affix lines so an item reads at a glance; the downside and a special
  count as lines, so a special is a trade (a stat line for a rule about her) rather than a free extra. A legendary is
  always one of eight named rules for one hero, which makes the first one a moment and a build decision, not a bigger
  number; it drops only for heroes in the party. Stormcoil and Vigil Censer were written for Storm and Revive, which
  were cut (decisions 2026-11-20): they now work on Hudzor's Bolt and Arkbishop's Miracle. Rejected: random legendaries
  with four stats (0.11 to 0.57: the best item in the game read like an epic). Class-locked gear was rejected here
  too; 0.91 took it (below).

- **Class gear** (0.91, #113; Paweł). Weapons, helms and armor are one class's; boots, rings and trinkets are
  shared. A drop now says whose it is at a glance (a staff, a mitre, leathers), the party reads like four characters
  rather than four stat sheets, and an upgrade is somebody's, which gives the bag a "who is this for" beat. The
  wrong-class signal lives on the item itself: a dim on its square whenever a hero is selected who can't wear it (#435; Paweł,
  2026-12-13: the owner crest, the hero's head on each class item, was too small for a 21 px cell and its class colours
  clash with rarity's; parked), a crimson ring under the pointer, a shake in its square or in your hand,
  and a flight back to the bag, so it reads without the tooltip; the feed line says why. Drops spread evenly over the
  party. The shake was 0.35 s of 2 px hops and read as too much (#114): it is a brief 1 px wiggle now, and the slot
  the item goes in lights as soon as it is picked up, so the answer shows before you drop it. The right hero's
  portrait glows in his class colour (#121; Paweł), so "not him" comes with "him": the class colours already link the
  portraits, the keys and now the gear. Measured: night 1 (32 good-bot nights each) 32 equips to 28, 20.5 to 18.2 of 24 slots filled, gear's share of attack 38% to 33% and of HP 27% to 23%, depth 6.2 to 6.1 floors and wipes 0.16 both; over four nights (8 campaigns) depth 6.1 / 8.8 / 9.2 / 9.0 before, 6.2 / 8.8 / 11.0 / 11.0 after (more unwearable drops get sold, so the city grows a little faster). Gear fills a little slower, the run doesn't suffer. Rejected: armor types (cloth, leather, plate) shared between classes (more rules to
  learn for four heroes); a class weighting toward whoever is behind (smart loot: kept for later, if the playtests
  find a hero starved); class trinkets (they stay the item anyone can use); a hint toast alone, without the ring and
  the shake (the feed is easy to miss mid-fight).

- **Plain two-word names** (0.43, #44): adjective + noun, and an "of ..." suffix only for a special affix.
  The joke names (Gilded Spoon of the Sweet Talker, Bailiff's Tab-Pull Band of Infinite Excuses) ran to 6
  words, took a read to parse and did not say what the item is. Now the noun says the slot, the adjective the
  rarity tier, and a suffix flags a special effect. Old saves get new names on load. Legendaries and set pieces
  have their own names since 0.58.
- **Specials go both ways** (0.25): real-life affixes let loot change the stealth layer, cross-system affixes
  let the stealth layer change the loot. Each cross-system one pays for a choice the stealth layer already
  asks for (headset on, staying quiet, keeping her happy, petting the dog, sitting on Excel), so the player
  is rewarded for playing both halves well. One per item, named by its suffix, so a tooltip stays short.
  Power ignores specials (it measures gear level, not build). Rejected: stacking real-life affixes (two pairs
  of earplugs do nothing more), a real-life affix on rares (too common to feel special).
- **One Power number per hero** (0.21): level alone said nothing about gear, and six stats are too many to
  compare at a glance. The average-of-slots rule (Destiny) rewards filling empty slots, and the "!" points
  at who is falling behind. Rejected: summing stats into a score (hides what the item is good for).

- **Discard by dragging onto the fight, and T** (0.175.0, #257; Paweł, 2026-12-04): throwing an item away mid-dungeon meant the small bin
  or Item details then Drop. The whole battle area takes a dragged item, hero sprites included (Paweł's call for review: field =
  discard, panel = equip), but only while dragging; epic and up and unidentified ask first because the zone sits beside the
  hero cards. T on a hovered item does the same; T again confirms (for review). Rejected: a floor drop (it would be a pillar
  again, and rare and up would start a hold), X for the key (skills), a zone in town (the map's buildings are service
  targets), a confirm for every rarity (a drag should be fast), the first-time tip as a pinned feed line (no tips in the feed
  since #141: the tutorial pointer carries it).
- **A trash can, with no confirmation** (0.104.0, #148; Paweł, 2026-11-28): there was no way to throw an item away
  outside town (Salvage and the Merchant are town services), so a full bag in the dungeon meant skipping drops. The
  bin sits where the eye ends on the bag, one tan tin (its crimson lid of 0.104.0 went in 0.105.0: Paweł wanted it
  one colour); dropping on it is the whole act, no "are you sure" (Paweł:
  the player knows what he is doing). A locked item stays out (my call: the lock is the player's own "keep this", the
  same as for Salvage and selling); maps and feathers can go. Rejected: a 7th column or a bag slot for it (the
  Treasury row needs all six), giving Souls for it (that is Salvage, and a free salvage anywhere would make the
  town's Forge pointless), an undo (no question asked means no take-backs either).
- **Players never buy gear**, in any build. Buying kills the thrill of drops. The auction house only sells.
- **Loot at the kill, not in a popup** (0.11, 0.13): the floor becomes the reward moment, Diablo-style.
- **Downsides from rare up** to avoid "bigger number wins" and give the comparison tooltip a job.
- **A drop every battle again** (0.46, #49; it was cut to 60% after the first playtest so each drop was noticed):
  gear is now how the party keeps up, and each pickup is noticed anyway (its name flies up, the slot gets the yellow outline,
  the ▲ says if it is an upgrade). Rejected: keeping 60% (upgrades came every other battle and gear lagged two
  floors behind); fewer battles per floor instead (the floor rhythm and the curios need three).
- **Gear over levels** (0.46, #49): before, a party that never equipped anything reached floor 9.8 on night 1,
  against 11.6 for one that geared up: loot was decoration. Enemies now grow 60% / 45% per floor (were 25% / 24%),
  item main stats grow faster, and levels give 4% (were 10%). Levels still unlock the skills. Rejected: pushing
  only the enemies (an ungeared party just died earlier, and gearing barely helped); a hard item-level gate (it
  would read as a lock, not as progress).

## Planned

- Auto-salvage as a threshold (Off / Common / Uncommon / Rare), Reroll at the Salvage Forge,
  comparison totals, party sets: [synergy.md](synergy.md).
