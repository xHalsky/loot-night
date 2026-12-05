# Loot Night: Ravenhold redesigned as an isometric diorama (2026-12-01)

**Status: approved by Paweł (v4, 2026-12-01: "all approved"), handed off.** Package:
`loot-night-town-iso-handoff-2026-12-01.zip` → `design-archive-0.158:design/town-redesign/` (mockup code, stills, README). The handoff
prompt for the build chat is section 6. Precedence: `claude/loot-night-decisions.md` > `claude/loot-night-aoj-world.md`
> this doc > the grid doc. It replaces the town's layout and look in the decisions log (0.147 to 0.150: the walled
city, buildings in the homes, services top row / plots bottom row) and in grid doc section 6. The lore stays:
Ravenhold in the angel's chest, buildings made of the wreck, unbuilt plots as parchment plans, rain, the saint.

(A copy of the project's `claude/loot-night-town-iso.md`; built in 0.153.0, #230. How the build does it: the end of
this file.)

## 1. The decision

- Paweł asked for a fresh town (0.149's town read as a jumbled mess). Three directions were mocked up with the game's
  own renderer (Moonwell 32, its lights and dither, the 334 × 232 battle area): A, a side-view street (Darkest
  Dungeon hamlet); B, a bird's-eye ring of roofs; C, an isometric diorama. **Paweł picked C** ("I love the isometric
  one"). A and B are rejected.
- **v2, Paweł's layout** (his sketch on v1):
  1. **All eight interactable buildings stand in two rows of four along the two back edges**, side by side, so every
     one is visible and none covers the square. Left row (cathedral outward): Merchant, Appraiser, Training Grounds,
     Library. Right row: Auction House, Salvage Forge, Inn, Treasury. Services nearest the cathedral, plots further
     out.
  2. **The town square is much bigger**: the whole front half of the block, for the NPCs and players to wander.
  3. **The Defiled Cathedral's great entrance is at the head of the square**, centred, facing the camera: a front
     wall on the diagonal (it reads flat in iso) with the rose window, the pointed door ajar on crimson, steps down
     into a forecourt; the body, two towers and spires behind it; the angel's ribs arch over it as a cage.
- **v3, the buildings read as their trade by their own look** (Paweł: not a big symbol on the roof; the work spills
  onto the pavement in front; the Appraiser without the cone). Rejected on the way: a lean-to over the forge's work
  floor (from the iso camera its roof hides the work).
- **v4 (Paweł's notes on v3):** the Appraiser's eye is an iron sculpture on its roof facing the building's front, not
  a window facing the camera; the crypt in the cut is a vaulted passage (four crimson arches read as doors; the cut
  itself went in 0.155.0, #232); the tooltip docks outside the diorama (Paweł: keep it that way, it never covers the
  view).

## 2. The diorama

- **Projection:** 2:1 isometric, `x = 167 + (i − j) · 1.6`, `y = 40 + (i + j) · 0.8 − z · 1.6` (world units; `IS`).
  The block is 108 × 108; its front faces are 12 px deep. Faces are lit from the moon (upper left); a building's front is
  lifted a little on both rows so neither reads as a shadow.
- **Zones** (`cZone`): the cathedral's ground (i < 28 and j < 36, or j < 28 and i < 36); the forecourt and the lane
  in front of each row (i or j 28 to 40); the square (40 to 98 on both); the lots; homes everywhere else.
- **Lots:** 18 along the row × 20 deep, side by side. Left row at i 8 to 28, j 36 / 54 / 72 / 90; right row at
  j 8 to 28, i 36 / 54 / 72 / 90. Each building is drawn in its row's own frame (`LF`): u along its front (left to
  right on screen), d from its back (0) to the lot's edge (20) and on to the pavement (to about 25), z up; the front
  always faces the square (the left row's front is the +i face, the right row's the +j face). Props stand on the
  pavement between the building and the walkers' lane.
- **Painter's order and depth:** everything that stands is drawn back to front by i + j; every face writes its depth
  into a depth map (`CDEP`), so a person or effect drawn later is hidden where a nearer building stands.
- **The ground:** wet cobbled lanes, the square in warm flagstones with rings round the saint and puddles, the lots
  paved. **The block's faces:** solid stone, the left in the moon's light and the right in shade, darker toward a
  straight bottom edge, the top edge and the near corner lit (0.155.0, #232, Paweł: a solid block, no cut-off look;
  the mockup's earth strata and the crypt's vaulted passage along both faces were removed). **The homes:** stacked iso rooms of mixed stone, brick,
  plaster and planks behind the two rows (2 to 5 high, gable or flat roofs, chimneys, few lit windows) and one storey
  along the front rim. **The sky:** rain, the moon, the angel's ribs, three big pairs arching across the whole sky behind the town (the back layer, #274), with a crimson
  heart-light. Four fire bowls at the square's corners.
- **The cathedral:** a nave block under a steep slate roof with crimson lancets, two towers with slate spires behind
  the front's shoulders, the front square to you at the head of the square (rose window, archivolts, the leaves ajar
  on crimson, the broken halo over the door, claw marks), steps into the forecourt.
- **The saint:** at the square's centre (69, 69): a stepped round plinth, the iron angel with raised wings, the
  gilded broken halo, candles.

## 3. The buildings (as approved)

- **Merchant:** a timber shop with a big open counter under a red-and-bone striped awning, potions and fruit on the
  counter, the fallen iron helm as its roof (crest, rivets, a lit visor slit); crates stacked, barrels, sacks outside.
- **Appraiser:** a narrow tall house of violet stone, tall violet windows, a bay of curios, star banners; on its ridge
  the angel's eye as an iron sculpture in the plane of its front (an almond socket of riveted iron, iron lashes, the
  arcane iris and slit pupil, on a post and two struts), looking out over the square; outside a draped table with a
  brass loupe over a glowing relic, a rune circle on the stones, a violet lamp.
- **Training Grounds:** a sand yard behind a fence of iron feathers, a roped ring with two sparring, a target, the
  armoury shed, torches at the open gate, the crossed-swords banner; outside two straw dummies and a weapon rack.
- **Library:** a pale stone hall, its gable end to the square, tall cold-glass lancets, buttresses, the angel's spine
  on the ridge; outside its steps, a lectern with the book open, a cart of books, a lamp.
- **Auction House:** a pale hall under a roof of iron feathers, a columned porch, the gold coin in the pediment;
  outside the rostrum with the gavel, two lots glowing on plinths in their rarity colours, banners.
- **Salvage Forge:** a soot-dark stone smithy whose front wall is one great arch open on the forge fire, the breached
  breastplate hung as the hood over it, a tall bone-iron chimney with sparks; outside the anvil with a glowing bar, a
  bench of tongs and hammers, the quench barrel, a grindstone, a heap of broken blades and helms.
- **Inn:** a stone ground floor, a jettied half-timbered upper floor, a roof of the pauldron's curved plate lames,
  warm windows, the tankard sign on a bracket, a lantern by the door, a chimney; outside two tables with benches,
  mugs and candles, barrels.
- **Treasury:** a squat banded vault, the angel's blades round its parapet like a crown, the round riveted plate door
  with the broken-halo lock; outside iron bollards on a chain, two strongboxes, guards.
- **Unbuilt plot (level 0):** a parchment plan pinned flat on its lot (inked outline and cross, red pins), self-lit,
  no light of its own, no props. **Levels 1 to 3** look the same; the level shows as pips (not designed: per-level
  looks).

## 4. The UI on the map

- **Hover:** the building's breathing gold halo round its own pixels, props included (crimson for the cathedral); its
  name plaque appears over its trade sign (plots with their level pips).
- **Trade signs:** a small floating sign over every building (eye, scales, gavel, anvil, book, crossed swords,
  tankard, coin), plots with three level pips under it; a plan's sign is faded sepia. Names show on hover only. The
  cathedral's name is its red plaque at its door, on hover like the others (0.156.0, #233; it was always on).
- **The tooltip docks outside the diorama:** bottom-aligned in the bottom corner on the hovered building's side (left
  row and the cathedral bottom-left, right row bottom-right), over the night, the block's faces and at most the front rim's
  one-storey homes; never over a building, the square or the lanes, never by the building or the pointer. Content is
  the game's tooltip as today (plain words, #222).
- "Ravenhold" in the top-left corner.

## 5. The crowd on it (for the crowd's own handoff)

The crowd chat's direction B (`claude/loot-night-town-crowd.md`) was placed on this town in the mockup with its
reference code (copied as `crowd_ref.js`) to check it fits: it does. It stays its own task, built after this one.
What this town gives it, replacing that doc's section 3 assumptions:
- **Walkable ground:** the square, the forecourt and the lane in front of each row (i or j 33 to 40, clear of the
  props). Routes: up and down each row's lane, round and across the square; never on lots, props, homes or the block's
  faces. As built (0.159.0, #236): the whole square to its front edge and both streets to the diorama's edge, with the
  traders' stalls and the guards' posts on the streets ([town-crowd.md](town-crowd.md) §5).
- **Spots:** `gate` = the cathedral's steps and forecourt (around (34, 34)); `square` = round the saint (69, 69);
  each building's front at (lot edge + 5) in front of its middle.
- **Order:** people are sorted by i + j and hidden where the depth map says a building is nearer (the mockup's
  `frameC` does it); the portal runner walks up the steps from (42, 42) to the door at (34, 34) and fades in it.
- **UI:** names and the bubble declutter against the trade signs and plaques too; never over the docked tooltip.

## 6. The handoff prompt (for the build chat)

> Build Ravenhold as an isometric diorama from `claude/loot-night-town-iso.md` (project) and the package
> `loot-night-town-iso-handoff-2026-12-01.zip` (unzip to `design-archive-0.158:design/town-redesign/` and commit it; copy the doc to
> `docs/design/town-iso.md`). Approved by Paweł (v4). Stills: `design-archive-0.158:design/town-redesign/out/town_C.png` (the game's state),
> `town_Cforge.png`, `town_Cbuilt.png`, `close_left_row.png`, `close_right_row.png`. File one Issue and build it as one
> version. (The full prompt's list: replace the town map; hit-testing by the building's own pixels; plots; UI; the
> cathedral's doors; the crowd not part of it; nothing else changes; done when the town matches the stills.)

## 7. Calls made in it (approved with it)

The services nearest the cathedral and the plots further out; names on hover only (the cathedral's always); the
cathedral's corner of the tooltip (bottom-left); per-level looks not designed (pips only); the limit at this size
(a building is about 45 px wide, so the trade reads by shape, light and colour; the Training Grounds and the
Merchant's helm roof are the weakest at 1x).
