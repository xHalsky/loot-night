# The city, economy and currencies

## Now

**The city is the hub, on the monitor: Ravenhold as an isometric diorama** (0.153.0, #230; the spec is
[town-iso.md](town-iso.md), Paweł's v4). A 108 x 108 block of the town in the angel's chest, filling the battle area
(334 x 232 on the grid), seen from a 2:1 iso camera, standing as a solid block of stone in the night. The
Defiled Cathedral stands at the head of a big square, its great door to you (rose window, archivolts, the leaves ajar
on crimson, steps down into a forecourt), the angel's ribs behind it, three big pairs arching across the whole sky (the back layer: nothing is ever drawn behind a building's front, #274; the crimson heart-light at their crown shows only where the cathedral leaves a gap); the eight
buildings stand in two rows of four along the back edges, facing the square: left (from the cathedral out) Merchant,
Appraiser, Training Grounds, Library; right Auction House, Salvage Forge, Inn, Treasury. Each reads as its trade by
its own look with its work on the pavement in front (town-iso.md §3); an unbuilt plot is a parchment plan pinned flat
on its lot, levels 1 to 3 the building, the level as pips on its sign. Homes fill the rest; the iron saint stands in
the square's middle; it always rains. The code: `src/render/page/isotown.js` (the layout, the kit, the ground, the
cathedral, the homes, the saint, the plan sheet, the layer's build), `isobuild.js` (the eight buildings, in each
row's own frame), `isoframe.js` (the frame and `screenTown`), `isokit.js` (helpers), through `liveTown` and the view in
`src/render/rpgView.ts`. The static diorama is built once per set of plot levels and cached (with its depth map and
its tag map); smoke, sparks, rain, the crowd and the UI go on top each frame.

**The town is full of people** (0.154.0, #231; the spec is [town-crowd.md](town-crowd.md), direction B, placed by
town-iso.md §5). About one townsperson per 120 px² of walkable ground (57 today: 9 px figures in hoods and cloaks,
guards, the smith, the bard, a priest, kids, lanterns and crates) and 13 Age of Judgment players, 11 px in
rarity-coloured gear with a pool of their rarity's light at their feet and their name over them. Each lives through
random states (0.156.0, #233): standing about (about 60% of the time; by someone, they face each other), strolling to a
spot nearby or anywhere on the walkable ground, going into a building's door (a fade) and coming out of one a while
later. Players also run at three times the pace with a hop now and then, and go up the steps into the great door and
come back out of it; four wait in the forecourt by the steps, one dances by the saint. They are drawn after the rain with contact shadows, sorted by i + j and hidden by the depth map
where something nearer stands, through the actor pass. One MMO chat bubble at a time ("LF1M tank then go"), a random
player (never the same twice in a row), a random line (none again until all 51 are said), 2.6 to 4.4 s, then a pause;
on real time while the town is shown. Names and the bubble never cover a sign, a name plaque, the hovered building or
the card. Where people may go is the town's own data (`isoWalkable`, `isoOnSteps`, `ISO_PLACES` in `isotown.js`); the
crowd is `crowd.js` and the end of `isoframe.js`.

**Every building is the button, by its own pixels.** The layer tags each building with its props (the cathedral its
whole mass), and the click and the hover test that tag, not a box (`mask` on the town's hit regions); its floating
trade sign (eye, scales, gavel, anvil, book, crossed swords, tankard, coin; a plan's faded) is clickable too. Hovering
gives the building a breathing gold halo round its own pixels (crimson for the cathedral) and its name plaque over its
sign; the cathedral's is a red plaque at its door (on hover too since 0.156.0). The card docks in the bottom corner on the building's
side (the left row and the cathedral left, the right row right), never by the building or the pointer; its words are
the game's (#222). A click on the cathedral opens its great door (the leaves swing in on crimson dark, with the
creak), the town fades to black and the run starts (#210, timings `GATE_*`). A click on a building does what it says,
always in the side
panel's Town tab, never in a window over the town:

| Building | Where | Looks like | Click: action | Cost |
|---|---|---|---|---|
| Appraiser | top row, far left | **The Eye:** one of the angel's eyes, a great crimson lens on a timber scaffold, pulsing; an iron shack at its foot with the appraiser at the window | identify epics (`IDENTIFY_COST.epic`) and legendaries, one at a time; the reveal | gold, 10 min |
| Auction House | top row, right of the cathedral | **The wing hall:** a riveted iron hall under a fallen wing (its feathers fanned over the roof, the joint with a crimson eye-light), lots on two pedestals, chain posts; the auctioneer on the steps, bidders raising paddles | list for dollars, paid next morning, price × the night's market factor (`MARKET_RANGE`) | 5 min each |
| Merchant | top row, left of the cathedral | **The helm:** a shop in a fallen helm, its visor slit glowing crimson, a counter of wares in the opening | sell for gold (unidentified items at `UNIDENTIFIED_VENDOR_MULT`); **gamble** gold for an item of a slot you pick (#221) | free; a gamble `GAMBLE_MIN` (5 min) |
| Salvage Forge | top row, far right | **The smelter:** a breached breastplate leaning back, molten iron glowing in the breach, a chimney of bone, a crane made of a finger, a slag heap; the smith hammering, sparks | break into Souls (`SALVAGE_YIELD` 1/2/4/8/16 by rarity); **reroll** one stat of an item for gold (#221) | free; a reroll `REROLL_MIN` (5 min) |
| Defiled Cathedral | top centre | See above | goes in by its nave, down into its crypt: enter the dungeon at the checkpoint | 4 min |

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
| Training Grounds | Attack +10 / 18 / 25% | 875 / 2,975 / 4,550 | 6 / 14 / 26 |
| Inn | Max HP +10 / 18 / 25% | 875 / 2,975 / 4,550 | 6 / 14 / 26 |
| Library | Cooldowns −8 / 15 / 22% | 1,750 / 3,500 / 5,600 | 8 / 18 / 32 |
| Treasury | Backpack +2 / 4 / 6 slots | 2,100 / 3,850 / 6,300 | 10 / 20 / 36 |

The gold is the base in `data/city.ts` (250 / 850 / 1300, 500 / 1000 / 1600, 600 / 1100 / 1800) times
`CITY_GOLD_MULT` (3.5). Target B7 (balance-targets): one build or upgrade a night through Thursday; the careful bot builds 1.2,
1.3, 1.0 and 1.2 on Tuesday to Friday. Tried: the old prices (3.3 builds on Tuesday: the gold was never the choice); a
flat ×2 (2.7) and ×4 (0.7 on Tuesday, 1.8 on Wednesday); ×3.5 alone left Wednesday at two level 1s, so Library I and
Treasury I cost more and every level 2 costs more. Scraps were tried at ×2 and changed nothing (the bot salvages what it
needs).

Upgrades apply instantly.

**Currencies.**

| Currency | From | Spent on |
|---|---|---|
| Gold | Selling, a bounty per cleared floor (`FLOOR_GOLD_BASE` + `FLOOR_GOLD_PER` × floor), Excel overtime, answering the boss | Identifying, buildings, wipe repairs |
| Scraps | Salvage, auto-salvage | Buildings |
| $ | Auction house only, paid in the morning | Nothing yet (see #4) |

Start: `START_GOLD` 100, `START_CASH` 50.

**The pace of the city** (measured with `NIGHTS=4` bot campaigns, `python3 test/scripts/campaign.py`; the bot
salvages the cheapest items for the Souls it needs and sells the rest at 20:00, then builds what it can):
a normal night (bed at 01:00, floor about 10) always pays for at least one building. Before night 2 every
run built the first one, 7 in 12 built two; before night 3, 1.7 on average. So the city grows one or two
buildings a night and a 7-night campaign does not finish it (all three levels cost about 10,000 gold).
`python3 test/scripts/balance.py` reports one night's income; the dev panel shows "income tonight" and the next build. The
results screen counts your bag too: "Sell and salvage your bag in the city: it pays for the Inn."

## Decisions

- **The crowd wanders, in random states; the cathedral's name on hover only** (0.156.0, #233; Paweł on 0.155.0: they
  bunched in the middle, always moving, "like a bunch of bees"; the plaque always on, with the bubbles, made the screen
  too busy). Everyone stands about most of the time, strolls nearby or crosses the town, goes into a building and comes
  out of one; players also run, and go into the cathedral and back out. Replaces the 0.154 routes along a street graph
  and the portal runner every 7 s. My calls: about 60% standing, 30% walking, 10% inside; a stroll is a single try (off
  the ground means stay: retrying, or walking anywhere to anywhere, crowds the middle and thins the edges); the nearer
  doors likelier; unbuilt plots and the doors behind the front rim have no traffic; the gate's four now stand in the
  forecourt, the plaque no longer over it.

- **The diorama is a solid block** (0.155.0, #232; Paweł: "get rid of the catacombs on the edges, just make it a solid
  block, no cut off, no sewers"): its two front faces are plain stone, lit left and shaded right, with a straight
  bottom edge. Replaces the mockup's cut (earth strata with a ragged bottom, the crypt's vaulted passage with crimson
  glows, candles and skulls), approved with the iso town in v4 and found wrong in play. Rejected: keeping stone courses
  or strata on the faces (they still read as a cut).

- **Ravenhold's crowd, direction B** (0.154.0, #231; Paweł's pick in the redesign chat over A, outlined people at the
  old size, and C, big players over small townsfolk): 9 px townsfolk after the rain through the actor pass, 11 px
  players in rarity colours with name tags, one chat bubble at a time. Spec: [town-crowd.md](town-crowd.md). Placed
  from the town's own walkable mask, street graph and spots, not the mockup's coordinates. Calls in the build: the
  spec's density (one per 120 px²) kept, once the square and lanes stop where the front rim's roofs would cut a figure
  off at the knees (with the full square it read as a solid crowd); the gate's four wait on the steps, the only part of
  the forecourt the cathedral's plaque leaves visible (the plaque stays where 0.153.0 put it; moving it up the facade
  would show the whole forecourt and the runner's walk, not done); a bubble follows its speaker behind a house rather
  than ending early; "free buffs at fountain" became "free buffs at the saint". Rejected: a fixed count; the mockup's
  routes; ending a bubble when its speaker passes behind something (it cut lines short).

- **Ravenhold as an isometric diorama** (0.153.0, #230; redesign chat, Paweł picked the iso direction of three): the
  eight buildings in two rows of four along the back edges facing a big square, the cathedral's great door at its
  head; each building reads as its trade with its work on the pavement; the Appraiser's eye an iron sculpture on its
  roof; the crypt as a passage in the cut; the tooltip docked outside the diorama. Spec: [town-iso.md](town-iso.md).
  It replaces the 0.147 to 0.149 town (the entries below about the walled city, the warrens and the plot layout).
  Hit-testing by each building's own pixels replaced the boxes; a tagged pixel far from its lot is dropped from the
  tag (the layer's diff tagging can catch a stray one). Until the crowd (0.154.0) a few of the old townsfolk walked it.
