# Loot Night: Ravenhold's crowd (townsfolk you can see, AoJ players, MMO chat)

**Status: direction B picked by Paweł (2026-12-01).** A (outlined, same size) and C (big players over small
townsfolk) not taken. **It waits for the town redesign that is in progress** (Paweł: "we are redesigning the town right
now so this will need to be adjusted for that redesign"): the mockups sit on the samples page's town, not the build's,
so every position, route and spot comes from the redesigned town's own data (section 3), never from the mockup's numbers.
Canvas: https://claude.ai/artifact/UfHyLhu6ZBmcZbwRGiYvRw (B and B close up are the reference; Now, A and C for the
record). Package: `loot-night-crowd-handoff-2026-12-01.zip` → `design-archive-0.158:design/crowd/` (`crowd.js` reference code, stills,
loops). Precedence: `claude/loot-night-decisions.md` > `claude/loot-night-aoj-world.md` > this doc > the grid doc.

(A copy of the project's `claude/loot-night-town-crowd.md`; built in 0.154.0, #231, on the isometric town of 0.153.0,
placed by [town-iso.md](town-iso.md) section 5, which replaces section 3's assumptions about the old town. How the
build does it: section 5 at the end.)

**Paweł's brief:** the townspeople aren't visible on the town screen since the v2 rain. Add Age of Judgment players
walking among them, looking different (MMO players wear high-end gear and stand out), mostly through colour. Players
get MMO chat bubbles with short, stereotypical MMO lines, random, one player speaking at a time.

**Why they vanished:** 6 px figures at values 0.2 to 0.55 under the colder `TOWN_AMB` [0.56, 0.6, 0.84], with 340 rain
streaks drawn over them (a streak is the size of a figure), and no actor pass in town.

## 1. The people (B)

- **Drawn after the rain** (rain no longer cuts through them), sorted by their feet, each with a soft contact shadow
  (`mulEllipse`, 0.55 for townsfolk, 0.7 for players).
- **Townsfolk: 9 px tall** (7 for kids): a 2-wide head (the hood's crown, the face turned the way they walk with the
  hood behind it, the chin in shadow) over 4-wide shoulders, a cloak, two legs that step; hood and clothes in
  contrasting families (umber / dusk / moss / stone), shaded from the upper left (`npcB`). Guards keep the helm and
  spear, the smith his apron, the bard his lute; lanterns and crates as now. **Tagged as actors:** the actor pass
  (`outline`: void outline, rim, value lift, fill light, halo).
- **Townsfolk never look like players:** the build's adventurer kinds become townsfolk (cleric → priest, archer → a
  stone-cloaked townsman, mage → folkB, the training knight → trainer); the adventurer crowd at the portal is replaced by
  players.
- **Players: 11 px tall** (`playerFig(..., 'big')`): crest, hood or pointed hat; a visor with an eye-glint in the
  rarity colour; 6-wide pauldrons with enchanted tips; a breastplate glyph; a cape that flaps when they run; their
  weapon (warrior sword, paladin hammer, mage staff with orb, rogue daggers, cleric mace, archer bow). Void outline.
- **Rarity colours** (the build's: legendary copper, epic arcane, rare stone `#5398b5`, uncommon moss), emissive where
  enchanted, so they read in the dark; the body lit normally; a small light of the rarity's colour on the ground at
  their feet (a squashed pool, k 0.5). Moonwell 32 only; gold stays loot, crimson stays the angels'.
- **Name tags** over every player in the rarity colour with a void outline (Tiny5), nearest the viewer first; a name
  that would overlap one already drawn, or a building's name sign, waits (MMO declutter); hidden while that player
  speaks (the bubble carries it).
- **What they do** (`PLAYERS`, names *start*): about 7 run the streets at ~3x the townsfolk's pace and bunny-hop now
  and then; about 4 wait at the dungeon's gate (two hop in place); 1 dances in the square; **one walks into the portal
  every 7 s** (replacing the build's knight there).

## 2. The chat

- **One bubble on screen at most.** A random player (never the same twice in a row) says a random line (no repeat until
  the list is used up) for 2.6 to 4.4 s (2.2 s + 0.08 s a character), then 1.2 to 3.4 s of nothing, then the next.
  Runtime `Math.random` (the reference is seeded only so the mockups repeat).
- **The bubble (B):** a dark plate, s1 fill, s3 edge with cut corners, **the speaker's name in the rarity colour, then
  the line in moon** (Tiny5), a 1 px tail to the head, a soft drop shadow; it pops open from its middle row in 0.1 s
  and follows its speaker. Palette-exact UI over everything (rain, signs, names), clamped inside the town.
- Only players on screen and not on the portal's steps can be picked. Town map only: never over the side panel, a
  tooltip or a service page. The town's clock is stopped, so the chat runs on real time while the town is shown.
- **The lines** (`MMO_LINES`, 51, *start*; Paweł can add): WTS +7 sword, PM me · WTB mana potions · LFG crypt, need
  heals · LF1M tank then go · lol · afk 5 min · brb · gg · inv pls · anyone selling Souls? · free buffs at fountain ·
  can someone res me · where is the merchant? · lag!!! · is the server lagging? · who wants to duel · u noob · trade? ·
  need 3 more for Judgment · Judgment at 11, be on time · omg epic drop!!! · ninja looter!! · rolling need on that ·
  ty for party · o/ · \o/ · k · stop spamming · price check: rare helm? · follow me · whisper me · /dance · server
  restart when? · nerf rogues · learn to heal · omw · wife aggro, brb · gf says bed. 5 more min · mom says dinner ·
  selling acc cheap · plz donate 1g · guild recruiting, lvl 20+ · anyone got a spare key? · my pet is stuck · how do
  i open bag · first!! · back · dont trust that guy · bot at the portal · dance party at the inn. No real game or film
  named, no em dashes, 26 characters at most (the bubble stays under ~110 px). Lines that name a place the
  redesigned town no longer has ("free buffs at fountain", "dance party at the inn") follow its names.

## 3. Fitting it to the redesigned town

The crowd is a layer on top of whatever town the redesign lands; it reads the town's data, it doesn't carry its own.

- **Walkable ground only:** people stand and walk only on the town's walkable mask (streets, the square, the gate's
  court, alleys wide enough for 4 px); never on roofs, walls, plots or water. The redesign exposes that mask, or the
  street rectangles it builds from.
- **Routes from the street graph:** runners and walkers follow polylines along the streets' centre lines, generated
  from the redesigned layout (each loop ≥ 120 px, every street used by someone). No hand-placed mockup coordinates.
- **Named spots** the redesign provides (or the crowd derives from it): `gate` (in front of the dungeon portal: the
  waiting players, the runner's path up into it), `square` (the central gathering place: the dancer, townsfolk
  idling), and each service building's door (its own people, as the inventory's building table).
- **Density, not a count:** about one townsperson per 120 px² of walkable ground (*start*), players about 10 to 12;
  fewer if the redesign leaves less open ground. The mockup's town had ~70 townsfolk.
- **Scale follows the buildings:** townsfolk about a door's height (9 px on a 9 to 10 px door), players 2 px taller.
  If the redesign changes the town's scale, keep the ratio and say so.
- **Layering:** people are actors sorted by their feet; whatever the redesign draws in front of a street (an arch, a
  bridge, laundry, an overhanging upper floor) still draws in front of them.
- **The hover halo, signs and tooltips win:** a name or bubble never covers a building's sign or its tooltip; while a
  building is hovered, names over it hide.

## 4. The handoff prompt (for the build chat, once the town redesign is merged)

> Build Ravenhold's crowd, **direction B** (Paweł's pick), from `claude/loot-night-town-crowd.md` (project) and the
> package `loot-night-crowd-handoff-2026-12-01.zip` (unzip to `design-archive-0.158:design/crowd/`, commit it; copy the doc to
> `docs/design/town-crowd.md`). Canvas: https://claude.ai/artifact/UfHyLhu6ZBmcZbwRGiYvRw (B and B close up).
> **Start only once the town redesign in progress is merged**; build on that town, not the mockup's. File one Issue
> and build it as one version.
> - Sections 1 and 2: the people after the rain with contact shadows; B's 9 px townsfolk through the actor pass; B's
>   11 px players in rarity colours with their light and name tags (decluttered); the gate's players and the portal
>   runner; one chat bubble at a time from the lines, on a runtime scheduler.
> - Section 3: walkable mask, routes generated from the redesigned street graph, the `gate` / `square` / door spots,
>   density not a fixed count, people scaled to the doors, the town's foreground still in front of them, signs and
>   tooltips never covered. If the redesign doesn't expose a mask, streets or spots, add them to its data, not to the
>   crowd's code.
> - `design-archive-0.158:design/crowd/crowd.js` is reference code on the v2 page engine: port `npcB`, `playerFig` ('big'), `nameTag` with
>   the declutter, `chatBubble` (style B), `MMO_LINES`, `RAR`, `PLAYERS` and the frame order in `townCrowd` into
>   `src/render/page/`; its positions and routes are the old town's, don't port them.
> - Nothing else changes: buildings, hover halo, tooltips, side panel, clicks as before; bots and `test/` give the same
>   numbers; the town's frame time in F1 within 1 ms of before.
> - Done when the people read at a glance in rain at x2 the way `design-archive-0.158:design/crowd/stills/town-B-t07.png`, `-t17.png` and
>   `close-B.png` do (the look, not the positions), no one stands on a roof or wall, no two bubbles ever show at once,
>   the same player never speaks twice in a row. Post stills of the town and a close-up of the gate and the square.
> - Add to the top of the decisions log: "2026-12-01 (redesign chat, Ravenhold's crowd): direction B (Paweł): 9 px
>   townsfolk drawn after the rain through the actor pass; 11 px Age of Judgment players in rarity-coloured gear with
>   name tags; one MMO chat bubble at a time from a list of stereotypical lines; placed from the redesigned town's
>   streets and spots. Spec: `claude/loot-night-town-crowd.md`."

## 5. As built (0.154.0, #231; the crowd's life and the plaque reworked in 0.156.0, #233; the whole ground, fewer townsfolk, traders and guards in 0.159.0, #236)

- **Code:** `src/render/page/crowd.js` (the port: `npcB`, `playerFig`, `playerLight`, `nameTag`, `chatBubble` B,
  `MMO_LINES`, `RAR`, `NPC`, the cast in `PLAYERS` and `PORTAL_RUNNER`); the crowd's life and frame in `isoframe.js`
  (`crowdSim`, `crowdDecide`, `crowdTick`, `crowdPeople`, `townCrowd`, `chatPick`, `crowdUI`). The town's own data in
  `isotown.js`: `isoWalkable(i, j)` (the mask), `isoOnSteps`, `ISO_POSTS` (the traders' stalls and the guards' posts,
  `isoPostAt`), and `ISO_PLACES` (the gate, the great door's steps, the square, each building's door). The crowd's code
  carries no positions.
- **Walkable ground** (0.159.0, #236; Paweł marked it on a screenshot: the whole square and the blue streets, "they
  are not on the blue sidewalk at all"): the square to its front edge (i, j 40 to 97; not the saint's plinth or the
  four fire bowls), where the front rim's homes hide whoever passes behind them by the depth map; the forecourt below
  and beside the great door's steps; the street along each row (i or j 33 to 40) to the diorama's edge; never a
  stall or a guard's post. 9,316 px. (It was the square and the lanes to 88, kept clear of the front rim's roofs: that
  left the streets' far ends and the square's front empty.)
- **Who (0.159.0, #236; Paweł: the townsfolk are background noise, "we don't need many"; the goal is an MMO city
  diorama):** 18 townsfolk (a fixed count; it was one per 120 px² of ground, 57), 13 players, and the town's fixed
  people: **4 traders and 6 guards** who never leave their spot.
  - **Traders** stand behind a stall on the streets, two a street, between the doors (Paweł: "look like you can buy
    something from them"): a counter with a cloth in the stall's colour hung over its front and their wares on top
    (potions glowing in three colours, fish, blades and shields, bolts of cloth), a striped awning on four poles sloping
    toward the square with a scalloped hem, a lantern on a front pole (the stall's own warm light). The stall is part
    of the town (`cStall`, baked with the depth map); the trader is one of the crowd, seen from the chest up over his
    counter (the counter is nearer in the depth map), in his own look (an alchemist's hood, a fishmonger's hat, the
    armourer bare-headed in a leather apron, the draper's hat). He faces his counter, looks aside now and then, and
    now and then raises a hand, calling his wares.
  - **Guards** of the Church at six posts: either side of the foot of the great door's steps, on each street by its
    first building, and where each street leaves the town. A steel helm, the wine tabard with a gilt halo, a gorget, a
    shield on the far arm, a halberd taller than he is. He faces out and turns slowly from side to side.
  - Walkers go round a stall (waypoints on its square side) and a guard; nobody stands in them. Paths keep a
    0.3-unit margin more than the mask, so no walk cuts a stall's corner.
  - My calls, for Paweł's review: two stalls a street (none in the square, where the walkers cross and the front rim
    hides the front); no floating marker over a trader (a stall reads as a shop on its own; gold over his head would
    say "click me", and he does nothing); no lines for them in the chat (the bubbles stay the players'); the smith at
    the forge door and the bard in the square are gone (the posts are traders and guards only); the old two guards
    keep their spots on the streets.
- **Their life (0.156.0, #233, replacing 0.154's routes along a street graph; Paweł: "not a bunch of bees"):** each
  person runs a queue of things to do and picks the next at random by role and by what they just did. Townsfolk stand
  12 to 40 s (facing whoever stands close by, so twos and threes read as talking), stroll 4 to 12 units to a spot
  nearby (60%; 75% before #236) or cross to anywhere on the walkable ground (a spot along a street a quarter of the
  time, the back of the square a little less often: the doors bring them there anyway), and now and then walk to a door (the nearer likelier), fade
  out into the building, stay 15 to 45 s and fade out of a door. Players stand 6 to 20 s, walk, run (hopping now and
  then), go into a building or up the steps into the great door (25 to 50 s in the dungeon) and back out of it; the
  gate's four stand in the forecourt either side of the steps, sometimes one goes in and comes back; Lulu dances and
  rests. Unbuilt plots (plans) and the doors behind the front rim have no traffic. Measured over four minutes (0.159.0):
  about 65% standing, 25% walking, 9% inside; each quarter of the ground holds 0.8 to 1.2 times its share of the
  walkable ground in townsfolk; a quarter of them are on the streets and a quarter at the square's front (most of those
  with their feet behind a front home). A stroll is one try: off the ground means stay as long as any stand (retrying, or walking
  from anywhere to anywhere, crowds the middle and thins the edges). Ways go straight, or round the saint's plinth and
  the top fire bowl by waypoints.
- **The gate:** the cathedral's red plaque shows only while it's hovered (0.156.0), so the gate's four stand in the
  forecourt; going in, a player climbs the steps and dissolves into the door's dark (an ordered dither), and coming
  out he appears there and walks down.
- **Order:** sorted by i + j; each figure (and its shadow) is drawn through a depth gate on the town's depth map
  (`PUT_DEP` in `put`), so whatever stands nearer stays in front. The actor pass after them; then the signs, the names,
  the bubble, the tooltip.
- **Names:** nearest first; one waits if it would overlap a name, a trade sign, the plaque, the hovered building's box
  or the tooltip; none for a body hidden by the depth map or under a sign.
- **The chat:** on the battle area's clock (it runs while the town is shown). The speaker must show (not hidden, not
  under a sign), not be on the steps, not have spoken last, and his bubble must fit clear of the signs, the plaque, the
  hovered building and the tooltip; nobody takes a line he can't finish before a door, and the one speaking doesn't
  walk off into one. The bubble then
  follows him, over a house he walks behind, and only hides while it would cover one of those. One line changed for the
  town's names: "free buffs at the saint".
- **Scale** kept at the spec's 9 and 11 px.
- **Cost:** the player lights made the compositor sum round lights a row at a time over their own spans; the town's
  frame costs about 0.6 ms more than 0.153.0 (0.156.0 no more than 0.155.0).
- **Tests:** `test/crowd.py` (four minutes of a seeded crowd every 0.1 s: nobody off the walkable ground or standing on
  a building's pixels but at a door or on the steps; at least 40% standing, at most 45% walking, someone inside; the
  ten posts always on their spots, standing; townsfolk on the streets and at the square's front, some behind the front
  rim's homes; each quarter of the ground at least half its share of the walkable ground in townsfolk; a chat log on real time: gaps, durations, never the same player
  twice in a row, no line again before the list is used up). Hooks `__lnCrowd()`, `__lnCrowdRun(seed, secs, every)`, `__lnCrowdQuarters(split)`, `__lnCrowdShow('posts')` (only the
  traders and guards, for stills),
  `__lnTownMaps`, `__lnBenchTown(n)`.
