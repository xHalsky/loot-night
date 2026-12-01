# The city, economy and currencies

## Now

**The city is the hub, on the monitor.** Ravenhold at night, seen from above at an angle like a SNES jRPG town,
filling the whole battle area (334 × 232 on the grid). Since 0.62 it is the redesign's town (`screenTown` in
`src/render/page/town.js`, through `liveTown` and the view in `src/render/rpgView.ts`; grid doc §6); the old
canvas town (`src/ui/townMap.ts`) was removed in 0.62.3. The map follows the build: an unbuilt plot is a building
site, a built one its building, and the static layer is rebuilt when a level changes. Lv 2 and 3 show the Lv 1
building for now (#81). **A walled city** (#224): two cobbled lanes run east to west (along the plots' fronts) and an avenue south from the
plaza; everything else is homes, no grass anywhere. **The town is built from the fallen angel**
(#224, [aoj-world.md](aoj-world.md) §5): its services and plots are made of the wreck, and the people live crammed into
warrens in every block between them. **It is laid out like the UI it is** (#224): the cathedral at the top's middle,
the plaza in the centre, the four services in the top row and the four plots in the bottom row, two each side,
mirrored, each on its own plot (52 x 68, `PLACE` in `render/page/town.js`), none touching another or another's name.
**Each building stands in the warren:** homes behind and beside it (no lot walls, no bare ground: the warren is drawn
first and the building over it), a dark rim cutting it from the homes round it, its name plate on the lane below. The inner
pairs flank the middle: the Merchant and the Auction House (selling), the Training Grounds and the Inn (the party's
attack and health); the outer pairs are the Appraiser and the Salvage Forge (working on items), the Library and the
Treasury (cooldowns, the bag). Everything that isn't a building, a lane, the plaza, the court or the avenue is warren,
behind the buildings too, beside the cathedral behind its ribs, both sides of the plaza, under the plaza either side
of the avenue, and along the bottom edge. In the middle a square plaza of pale flagstones with **an iron angel saint** on a stepped plinth
(it replaced the fountain); above it
the court in front of **the Defiled Cathedral** at the top centre (#210; it replaced the Dungeon Portal; its name
#215: something woke under it, and Ravenhold needs it purged; its sign's line "Purge what woke below"), the way down: the
Church's great west front, dark and menacing (`bCathedral` in `render/page/town.js`): soot-black stone streaked by the
rain, two towers with crimson-glowing lancets whose slate spires run off the top of the map, a steep gable with the
broken halo, a rose window glowing crimson and violet like the fallen angels' eyes, a deep pointed portal of three
orders round iron-bound oak doors, buttresses with pinnacles, gargoyles, worn steps, fire bowls, a few graves. Its
glass breathes a crimson light. **Going in** (`systems/gate.ts`): a click on it (or Enter the dungeon in the panel)
swings its great doors open over `GATE_OPEN_SEC` onto the nave's dark (an altar's crimson glow, two candles) with
the `rpg_cathedral` sound (the bar lifted, the oak groaning open on old hinges, dragging on the sill, each leaf
booming against the wall), the town fades to black from `GATE_FADE_AT`, and at `GATE_SEC` the run starts: the first
floor fades in at the cathedral's great door, the party walking in ([dungeon.md](dungeon.md), the way in). It is game
time (it holds with the pause); the bots go straight in. **In the v2 redesign's world** (#128,
[aoj-world.md](aoj-world.md) §5) the town stands in a fallen iron angel's ribcage, and **it always rains**: about 340
slanted streaks over everything (150 to 240 px a second) and splashes on the ground, never over its UI (the signs, the
hovered building's outline, the cards and the panel are the UI layer, drawn after). The streets, the plaza and the
court shine with puddles (dark mirrors with a pale rim on their far edge), and every lantern and fire bowl throws a
shimmering reflection down the wet stones. Two pairs of iron ribs rise out of the court and arch in over the
cathedral like a gothic arch, a crimson heart-light pulsing where they meet. A colder night: `TOWN_AMB` [0.56, 0.6, 0.84] (was [0.72, 0.72, 0.9]). The puddles and ribs
go into the town's layer once when it is built (`ravenholdIron` in `render/page/aoj.js`, with the layer's
rebuild for a new building level); the reflections, the heart-light and the rain every frame after the town's life
(`townRain`). The night clock stops here; city actions
cost fixed minutes (`COST_IDENTIFY_MIN`, `COST_FURNITURE_MIN`, `COST_LIST_MIN`, `COST_TRAVEL_MIN`). Threat time
keeps running, so she and the phone still come.

**The cathedral and the saint are where the town gathers.** Adventurers crowd the court (knights, mages with
glowing staves, archers, rogues, clerics; two guards on the steps), and a few at a time walk up the avenue and go in.
On the plaza pilgrims kneel round the saint's plinth (a cleric among them), candles burn on its steps and cloth
offerings are tied to it; a bard plays at one side, a few people stand about. Those two places get the most light:
four fire bowls on the plaza, the saint's candles, torches and a glowing rune ring on the court. Elsewhere people walk
the streets (some with lanterns), and each building has its own: bidders and an auctioneer, a guard at the Treasury,
the smith at his anvil, drinkers on the Inn's bench.

**The homes are flavour: warrens, homes built on homes** (#224): Ravenhold spends what it has on the Church and the
trades, and its people scrape by, crammed into every bit of the town the Church and the trades leave (a walled city,
Kowloon's kind). The services keep only the lanes in front of them as breathing room. A warren (`warren` in `render/page/townlore.js`) fills a
block in rows from its back to its front, each row a run of stacks of mismatched rooms, 2 to 7 storeys (towers often): the ground floors mostly
grey rubble stone and rose brick, the rooms piled on them brick, stone, whitewash in timber frames, planks, now and
then planks painted green, rarely iron plates (each room one material, textured coarsely so its colour reads through
the dither; a block of one material reads as a brown blob, 0.147.1); roofs mostly plate and slate, some shingle,
thatch or tarp, each a slab seen from above, lighter than the walls (the moon), so the warren reads as roofs over
walls over dark alleys; the ground floors darker toward their foot; windows in a regular grid per stack, some stacks
well lit and most dim; upper rooms jutting past lower ones on struts or set back, their feet not in line; narrow dark
alleys with plank bridges over them; barrels, crates, coops, rooftop huts and stovepipes on the roofs; some windows boarded; balconies with laundry, ladders, outside stairs, drain pipes,
lanterns; guild cloths hung down the walls (violet, green, rose, umber, grey, a gilt glyph, some lit from behind),
paper lanterns under the eaves, rooftop shrines with a candle, poles with crossbars and rags strung together by ropes
over the roofs; ropes of laundry strung over the roofs from row to row. Every choice hashes off the block's seed, so the
warrens never change. The blocks: the four beside the plaza between the rows (the one next to it on the west open at its
front onto the plaza for a wayside shrine: a small iron saint in a niche of plates, candles, a crow), two towers either
side of the avenue under the plaza, and the strip along the bottom edge (the place's name, "Ravenhold · town", sits
in its corner, over the warren, clear of the buildings).

**Light.** A moonlit night: a dark blue veil over everything with holes cut for each light. Candlelit windows,
lantern posts at the street corners, the forge's hearth, the portal. Fires and lanterns flicker; chimneys smoke,
the forge sparks and steams. The static town (and every light that does not flicker) is drawn once per set of
building levels and cached; the people, fire, water, magic and smoke move.

**Every building shows its trade, and is the button.** Its name sits on a plate on the curb below it, and a shop
sign with its mark (eye, book, gavel, coin, scales, crossed swords, anvil, tankard) hangs high on its side toward the
middle, in the gap beside it. Hovering a
building gives it a gold halo, the cursor turns into a hand and a card says what it does (a plot's card: its level,
the next effect and the cost). The open service keeps its halo. A click does what it says, always in the side
panel's Town tab, never in a window over the town:

| Building | Where | Looks like | Click: action | Cost |
|---|---|---|---|---|
| Appraiser | top row, far left | **The Eye:** one of the angel's eyes, a great crimson lens on a timber scaffold, pulsing; an iron shack at its foot with the appraiser at the window | identify epics (`IDENTIFY_COST.epic`) and legendaries, one at a time; the reveal | gold, 10 min |
| Auction House | top row, right of the cathedral | **The wing hall:** a riveted iron hall under a fallen wing (its feathers fanned over the roof, the joint with a crimson eye-light), lots on two pedestals, chain posts; the auctioneer on the steps, bidders raising paddles | list for dollars, paid next morning, price × the night's market factor (`MARKET_RANGE`) | 5 min each |
| Merchant | top row, left of the cathedral | **The helm:** a shop in a fallen helm, its visor slit glowing crimson, a counter of wares in the opening | sell for gold (unidentified items at `UNIDENTIFIED_VENDOR_MULT`); **gamble** gold for an item of a slot you pick (#221) | free; a gamble `GAMBLE_MIN` (5 min) |
| Salvage Forge | top row, far right | **The smelter:** a breached breastplate leaning back, molten iron glowing in the breach, a chimney of bone, a crane made of a finger, a slag heap; the smith hammering, sparks | break into Souls (`SALVAGE_YIELD` 1/2/4/8/16 by rarity); **reroll** one stat of an item for gold (#221) | free; a reroll `REROLL_MIN` (5 min) |
| Defiled Cathedral | top centre | See above | goes in by its nave, down into its crypt: enter the dungeon at the checkpoint | 15 min |

**A service is a page of the Town tab** (`servicePanelView` / `liveServicePanel`): a header with its name, mark and
one line ("◂" goes back to the build list), then the bag. Each item it takes shows what it pays in its corner
(+Souls, gold or $); the ones it refuses (locked, unknown at the merchant's or the forge, maps) are dimmed. Click
items to pick them (a gold frame and a tick), then one button does them all: "Salvage 2 · +3", "Sell 1 · +40 g",
"List 2 · ~$14", "Identify · 40 g". The Merchant warns when a picked item is rare or better (the Auction House
may pay more); the Forge reminds you that AUTO melts commons and uncommons as they drop. The Appraiser takes one
item at a time: "Looking closely..." with a ring of sparks, then a flash and the IDENTIFIED card (the item, its
rarity and slot, whose legendary or set piece it is on its own row, "For Hixx (Rogue)", its lines, its special or
legendary rule) that stays for a few seconds. Locked items refuse every action (but a reroll). The Town
tab keeps an "Enter the dungeon · floor N" button, and the cathedral on the map goes down too.

**Gold sinks after the city** (#221; `systems/sinks.ts`). The city's 12 levels (10,150 g) and identifying were all
gold bought, so from week two gold piled up with nothing to buy (14-night bot campaigns: the city done by night 11,
then about 1,000 g a night of gold and loot with nowhere to go, 3,800 g on hand by the second Sunday). Two sinks
that never run out, each a page of its building (two tabs under its name: **Sell | Gamble**, **Salvage | Reroll**):
- **The Merchant gambles** (Diablo 2's way). Four class chips (whose weapon, helm or armor it will be; boots, rings
  and trinkets fit anyone) and six slots, each with the price: `GAMBLE_PRICE_BASE` + `GAMBLE_PRICE_PER_ILVL` × your
  record depth (floor 10: 400 g). The item rolls at that depth on the gamble's own odds (`GAMBLE_ODDS`: uncommon 50%,
  rare 33%, epic 13%, legendary 4%; no commons; a slot with no legendary for that class rolls epic), lands in the bag
  banked, and shows on a GAMBLED card; epics and legendaries come unidentified, like a drop (the Appraiser is one
  more sink). Pity, the first-legendary rule and the Witching Hour don't touch it. On average a gamble sells back for
  about 36% of its price, so it is a real sink; about one in six is epic or better (floor drops at floor 10: 1.3%), so
  it is where surplus gold turns into upgrades: 2 to 3 gambles a night take week two's surplus.
- **The Forge rerolls one stat** (Diablo 3's Mystic). Pick an identified item with stats (locked ones too: nothing is
  lost; commons have none), then one of its stats: pay, and choose between the old stat and two new rolls. The main
  stat keeps its kind and rolls its number; another stat may become one the item doesn't have; a minus stays a minus.
  The price is `REROLL_BASE` by rarity × (1 + `REROLL_PER_ILVL` × item level) (a floor-10 rare: 110 g), ×
  `REROLL_STEP` (1.5) for every earlier reroll of that item, shown on each item's cell. Leaving the page with a
  reroll waiting keeps the old stat. Value and name don't change.
`npx tsx --import ./test/seed.mjs test/sinks.ts` checks the rules; `python3 test/sinks.py` shoots both pages.

**Build plots.** Four plots in the bottom row, each fixed to one building (`src/data/city.ts`): the Library (far
left), the Training Grounds (left of the avenue), the Inn (right of the avenue), the Treasury (far right). **An unbuilt
plot shows its building as a plan** (#224): the Lv 1 building drawn on parchment, self-lit like a sheet laid on the
ground, its tones turned to faded sepia and its edges inked, no light, smoke or people; it says what you will get, and
that it is not there yet. Its sign hangs as a built one's does.

| Plot | Level 0 | Lv 1 | Lv 2 | Lv 3 |
|---|---|---|---|---|
| Library | the Lv 1 building's plan | a hall vaulted by a section of the angel's spine, its round end wall holding a great window of shelves, book stacks, a lectern with a chained book | + a clock tower | + an observatory dome with a telescope and stars |
| Treasury | the Lv 1 building's plan | a squat riveted vault crowned with blades, its door a joint's round plate (bolts, a wheel), a crimson lens over it, barred slits with gold behind them, torches, a guard | gold trim and gold columns | + fire bowls, a gold dome, coins glinting |
| Training Grounds | the Lv 1 building's plan | a sand yard fenced with iron feathers: dummies of armour pieces on posts, round plates for targets, a rack of blades, scrap heaps, a sparring ring with two fighting, a gate of two leaning ribs with the Church's banner, fire baskets | + barracks, an archer, a drill | + a watchtower with a lookout, a torch and a banner, more sparring |
| Inn | the Lv 1 building's plan | two storeys of patched timber under a fallen pauldron for a roof, a stovepipe through it, bottle-glass windows, the tankard sign, barrels, drinkers on a bench | + a stable with a horse looking out | taller: a second floor with a balcony and a bard |

A click on a plot (built or not) lights its row in the Town tab's build list (and closes an open service): level
pips, the next effect and the Build button with its cost (greyed when you cannot pay). Hovering the plot shows the
same on its card. The run end card ("Run banked" / "Party wipe") stays over the town when you come back, until its OK is clicked (#225).

| Building | Lv 1 / 2 / 3 | Gold | Scraps |
|---|---|---|---|
| Training Grounds | Attack +10 / 18 / 25% | 250 / 600 / 1300 | 6 / 14 / 26 |
| Inn | Max HP +10 / 18 / 25% | 250 / 600 / 1300 | 6 / 14 / 26 |
| Library | Cooldowns −8 / 15 / 22% | 350 / 800 / 1600 | 8 / 18 / 32 |
| Treasury | Backpack +2 / 4 / 6 slots | 400 / 900 / 1800 | 10 / 20 / 36 |

Upgrades apply instantly.

**Currencies.**

| Currency | From | Spent on |
|---|---|---|
| Gold | Selling, a bounty per cleared floor (`FLOOR_GOLD_BASE` + `FLOOR_GOLD_PER` × floor), Excel overtime, answering the boss | Identifying, buildings, wipe repairs |
| Scraps | Salvage, auto-salvage | Buildings |
| $ | Auction house only, paid in the morning | Nothing yet (see #4) |

Start: `START_GOLD` 100, `START_ZL` 50.

**The pace of the city** (measured with `NIGHTS=4` bot campaigns, `python3 test/campaign.py`; the bot
salvages the cheapest items for the Souls it needs and sells the rest at 20:00, then builds what it can):
a normal night (bed at 01:00, floor about 10) always pays for at least one building. Before night 2 every
run built the first one, 7 in 12 built two; before night 3, 1.7 on average. So the city grows one or two
buildings a night and a 7-night campaign does not finish it (all three levels cost about 10,000 gold).
`python3 test/balance.py` reports one night's income; F1 shows "income tonight" and the next build. The
results screen counts your bag too: "Sell and salvage your bag in the city: it pays for the Inn."

## Decisions

- **A walled city: every building on its own walled lot, homes everywhere else, no grass** (0.149.0, #224; Paweł on
  0.148.0: housing only in a T, everything disjointed, plain; "all interactable buildings should be more square and
  have square plots, with no grass ... all the available space should be taken by housing ... more like Kowloon
  City"). The placement stays; the two north-south streets and the middle lane went (their space is homes); the
  warren draws roofs as slabs and adds cloths, paper lanterns, shrines and the rope web. Rejected: keeping a street
  round every lot (it reads as a grid of blocks, a strategy game's map); walled, paved lots (Paweł, the same round:
  the walls behind the buildings read as wasted space; homes go behind them instead, and a dark rim keeps each
  building readable).

- **The town laid out like the UI it is; unbuilt plots as plans** (0.148.0, #224; Paweł: the buildings were chaotic,
  "it's basically a UI acting as a town map": the cathedral stays top middle and the plaza in the centre, the rest in a
  logical, symmetric order, no building over another or another's name, the Merchant and the Auction House's names
  touched; unbuilt plots "a bit more faded and brighter, ... parchment map color, to signal this is a PLAN"). Services
  top, plots bottom, two each side, mirrored; the inner pairs flank the middle (the two that sell, the two that raise
  attack and health), the outer pairs the rest (the two that work on items, cooldowns and the bag). The Training
  Grounds and the Inn are drawn smaller to fit their slots (a yard 51 wide, the pauldron roof narrower); the Salvage
  Forge lost its crane and slag heap (an anvil and a trough at its foot instead) and its bone chimney is shorter. The
  plots' building sites (materials, stakes, a work lamp) are gone. The trade signs hang high in the gap beside each
  building; the place's name moved to the bottom corner (it covered the Appraiser). Rejected: services round the plaza
  (the plaza's sides are 52 tall, too short for the Eye and the smelter, and their names would sit on the plots'
  rooftops); the mark beside each name plate (the long names of the two right-hand services leave no room). My calls,
  for review: which pairs go where; the plan's look (self-lit sepia parchment).

- **The homes are warrens, the services' breathing room is their streets** (0.147.1, #224; Paweł on 0.147.0's seven
  shacks in open grass: "the space around all buildings empty"; "the flavor buildings can, and need to be stacked, it's
  a dreadful world ... cramped (like that Hong Kong building/town) ... it has to look organic, not like some Age of
  Empires map"). Rejected: separate shacks of one design in a row (read as a strategy game's map). My calls, for
  review: how dense (every block between the streets, nothing left open but the plaza, the court and the Training
  Grounds); about one window in five lit; the shrine set into the warren facing the plaza.

- **The town is built from the angel; the homes are shacks; a saint for the fountain** (0.147.0, #224; Paweł picked B
  of three mockups and asked for poorer homes, fewer of them, more room between the buildings and a religious statue
  for the fountain: "the town is focused on important infrastructure ... normal people just scrape by"). Rejected:
  A, the Church's town (chapels and a tithe hall: the cathedral already carries the Church), C, the penitent town (folk
  horror reads as a different game from the angels' iron). Changes: 14 houses and the chapel became 7 shacks and a
  wayside shrine; the Library narrowed to clear the cathedral's left rib and the Auction House moved right off its
  right rib (their hover boxes with them); the plaza's market stalls and strings of lights went (a saint's plaza is
  quieter). My calls, for review: the saint's pose (wings raised, head bowed, hands joined, the gilded broken halo);
  the shrine where the chapel stood; which plot became which piece of the angel.

- **Gold sinks: the Merchant gambles, the Forge rerolls a stat** (0.146.0, #221; Paweł picked both of the four
  options). Measured before: gold had nothing to buy from week two. Rejected: a rotating Merchant stock (a shop
  of fixed items is a smaller thrill than an unknown roll, and needs restocking rules); more city levels (they run out
  again). My calls, for review: the price by record depth; the odds; no commons; gambles unidentified at epic and up;
  the reroll keeps the old stat as a choice (never makes an item worse) and climbs 1.5x per item; locked items can be
  rerolled; worn gear has to come off first. The bots don't gamble or reroll yet, so the seeded sims don't move.

- **The cathedral's name: the Defiled Cathedral** (0.140.0, #215; Paweł, 2026-11-30: "give it some in lore spooky
  name on the town screen, so it suggests something happened and the town needs to get rid of the evil within"). On
  its sign, the hover card ("Purge what woke below"), the HUD on floor 1 and the toast going in; the floors under it
  stay the Shadow Crypt. Rejected: Hollow, Forsaken, Profaned Cathedral (defiled says something was done in it).
- **The cathedral replaces the Dungeon Portal** (0.139.0, #210; Paweł, 2026-11-30: clicking the portal and being
  shown the floor at once was too abrupt; a big monastery the party goes into, drawn in the town's style, dark and
  menacing; its doors open with a heavy creak, fade to black, the party walks in by its great entrance). The first
  biome is the cathedral and its crypt. Once it is beaten a portal will appear at the cathedral's entrance and take
  runs to the later levels (#212, designed with the second biome); until then the floor picker keeps choosing the
  start floor and the party always goes in by the cathedral. My calls, for Paweł's review: the name (Cathedral; he
  wrote monastery and cathedral); the look (a west front with two towers under the angel's ribs, its glass crimson
  like the fallen angels' eyes, the hover outline crimson too); the timings (doors 0.95 s, black at 1.2 s, the run at
  1.45 s); the town's part as game time, so the pause holds it. Rejected: the party walking up the steps in town (at
  the map's scale four 6 px figures read as townsfolk; their entrance plays in the dungeon instead).

- **A top-down night town you click into** (0.47, #50; was two rows of buildings facing each other across a
  plaza, with services as side-panel buttons): the two rows read as a menu with pictures, not a place. Now the
  town is a jRPG-style map at night with the portal as its landmark and the buildings themselves as the buttons
  (hover glow, painted signs). The side panel keeps the BUILD list (costs and effects at a glance) and the gate
  button; the SERVICES buttons went, since every one was a building on the map. Rejected: keeping the service
  buttons as well (two ways to the same window, and the panel overflowed); UI name plates over the buildings (they
  turned the town back into a menu).
- **Square streets, buildings that show their trade, crowds where the town gathers** (0.48, #51). The first
  version's streets wound between the buildings and read as messy; a right-angle grid is the SNES town people
  remember. Its buildings were the same stone house with different signs; now each one is built from its trade,
  with a hanging mark to back it up. Its unbuilt plots were scaffolded half-buildings that looked nearly finished;
  now they are empty ground with that building's materials, so you can guess what will stand there. Its few
  hooded walkers made a dead town; now the crowd sits where the game's two big moments are (going down, and coming
  back to sell), and those two places carry the most light. Rejected: the old MMO crowd with guild tags and chat
  bubbles (busy at this zoom, and the guild jokes live in the feed, #44); scaffolding at level 0 (it read as
  built).
- **No windows over the town: services are pages of the Town tab** (0.62, V2 with #53; Paweł, 2026-11-19). The
  redesign draws the town on the grid; DOM windows over it covered the map you had just clicked and duplicated the
  bag that sits right beside it. Now a building opens in the panel next to the bag, and you pick several items
  and run the service once (one button, the total on it) instead of one button per item. A plot lights its build
  row instead of opening a build window. Rejected: keeping the DOM windows over the redesign map (two looks on one
  screen); a page per plot (the build row already holds level, effect and cost); one action button per item (a
  bag of 18 was a long list of buttons; picks with a total read faster and match the forge's AUTO). The redesign
  also brings name plates under the buildings back (0.48 rejected them as menu-like): at this zoom on the grid
  the buildings are small and the plates are how you find the Appraiser on night one.
- **Hub decisions near the bag** (0.45, #49): the build list and the bag share the side panel, so selling and
  building happen next to each other. Rejected: a separate town screen (one more screen to learn).
- **Fixed buildings, upgradeable plots.** The earlier "player house with furniture" (Training Dummy,
  Bed, Bookshelf, Loot Chest, Altar...) became four city buildings; old saves migrate Dummy → Training
  Grounds and Bed → Inn.
- **Sell-only auction house**, permanently (see [loot.md](loot.md)).
- **A floor bounty, not cheaper buildings** (0.40, #2): gold came only from selling drops, so a night with bad
  drops or a wipe could not pay for anything (a third of bot runs built nothing before night 2). A bounty per
  cleared floor (about 180 gold for a normal night) sets a floor under the income and makes depth, which
  means staying hidden longer, pay into the city. Rejected: cheaper buildings (the city would be done in
  three nights); gold from every kill (noise in the feed, and drops already carry the excitement).
- **No wandering merchant** (rejected 2026-11-16, #21). The idea was a 30 s merchant to pull the player back
  into the game, but it sold gear (breaking the sell-only rule) and added a system for little gain. Kept simple.
- **Borderless window upgrade removed** (0.14): real-life upgrades need their own store, not the
  auction house.

## Planned

- City dangers (ideas, #24): dungeon queue with a 10 s accept and a Deserter debuff, timed buyer offers on
  listings in the Feed, AFK disconnect and login queue.

- Real-life upgrade store paid in dollars (better mouse, quieter keyboard, shorter alt-tab lag): #4.
- A city that opens one or two buildings per night, a Quest board with bounties, town players who
  remember last night: [synergy.md](synergy.md).
- Per-dungeon scraps (Swamp Ink on Tuesday, and so on): [campaign.md](campaign.md).
