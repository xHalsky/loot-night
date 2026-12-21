# Screen, look and sound

## Now

**One screen, monitor first** (#49) on **one 640 × 360 pixel grid** (V1, #66; grid doc §1), shown at a whole number
of device pixels per grid pixel (×2 720p and the Steam Deck, ×3 1080p, ×4 1440p, ×6 4K) and letterboxed in anything
else, on whole device pixels (`src/render/grid.ts`). k is counted in device pixels: Windows laptops run at 125 % or
150 % display scaling (devicePixelRatio 1.25, 1.5), where ×2 is 1280 × 720 device px, not CSS px. **What is on screen
is one canvas** (#229, `src/ui/present.ts`): its backing store is the frame in device pixels (640k × 360k) and its box
is exactly that, so the browser shows it 1:1 and never scales the pixel art. Every frame the game's canvases (all drawn
at grid size by the redesign's renderer, `src/render/`, tech.md) are copied into it in the DOM's paint order, each grid
pixel a k × k square. The DOM stage under it (laid out at ×2, 1280 × 720, sizes in `src/ui/layout.ts`, all even) is only
where the pointer goes: its canvases are there unseen, and the pointer is mapped back through the frame's own k,
devicePixelRatio and letterbox. Over the frame stay the few plain DOM pieces: the old tooltip box, the drag ghost's frame, the testers' Skip
intro. The dev panel sits over all of it, fixed to the window and outside the frame (see Debug below). **Fullscreen:** the title's button (top right, FULLSCREEN F11) and F11 anywhere, through the Fullscreen API;
where the page may not go fullscreen (an iframe without the permission) the button isn't there and F11 is the
browser's own.

**A wait is shown** (A2, 0.248.0, #349; Paweł 2026-12-10: moments where the game waits on the player read as the game running
badly; spec `claude/loot-night-ui-fixes-1210.md`). When the game waits on the player, the thing that waits says so at once
(`src/render/waitCue.ts`, view only, real time): **its frame blinks gold twice** (`WAIT_BLINKS` 2, each `WAIT_BLINK_SEC` 0.15 s
lit then as long off, the first at once; gold = what you can tap now) with **one short existing cue**: her soft dialogue blip
(`dlg_blip`) for her windows (not her questions: the murmur, `her_ask`, was theirs, 0.264.0), the RPG's select tick for its own. Her pills keep their pink; only her window's frame blinks.
The waits that get it: every window of hers with pills (the first Monday's question, her chat, her aside, the lap sit, the
plate and the tea, a cuddle ask, the towel or the wine, come to bed), a rare+ holding the walk (the frame of its bar), the
route map (the cards' frames; again when you come back to it from Excel, a wait not seen for `WAIT_FORGET_SEC` 0.5 s is a new
one), a curio's card. **A frozen layer reads as paused**: a 50% void checker over it, lifted the moment the wait ends; in week
one only the first Monday's question freezes a layer you can see (the whole game crawls, the RPG is what you watch). A stalled
frame doesn't eat a blink (the map's first draw: the blink's clock waits for the frames). Already shown, so unchanged: read
panels (their gold ▼), the tutorial's own waits (a Heads-up's dim, a Lesson's callout and arrow, the first drop's hint), Let's
go's ring, menus and screens where nothing else runs. The step-0 table is #349's. Rejected: the tutorial's arrow (it stays the
tutorial's alone), any text, any new colour. `python3 test/waits.py`. Assumption, verify on a real monitor: the 0.15 s blink
reads at 60 Hz (verified at the frame rate of headless Chrome, where the map's first frame alone takes about 0.3 s).

**The main visual rule: one resolution** (Paweł, 2026-11-27). Everything on screen is drawn at the grid's own pixel:
one grid pixel is one block of the same size everywhere. No pixel art scaled up to chunkier pixels (a 1x font drawn
at 2x, a sprite blown up in blocks), and no high-resolution DOM widgets, outlines or glows over the grid (a CSS circle
with a glow, an Inter label, a native browser tooltip). A picture that needs to be bigger is drawn bigger at 1x. What
broke it and went: the Tonight note at 2x (#101), the headset's hover ring and label (#103), the phone's iOS close
button (#104), and Tiny5 doubled (`tinyL`) on the headings. **Big headings are Jersey 10 at its own size** (`head`,
0.88.2, #106; Fontsource, OFL): 10 px capitals like the doubled Tiny5 had, but drawn on the grid, so a bigger heading
gets more pixels (1-pixel steps in its curves and corners) instead of bigger ones. It sets her name on her panel, How to
hide's and tonight's stars' titles, the plan, the caught screen, the cuddle break, the morning (its heading and its four
numbers), the phone's caller and app titles and the Home app's device names, the Goblin Fuel window and Paused. The
"?!" in How to hide's Answer her picture is Silkscreen bold at 1x, crimson (pink was too faint on the paper). Kept at
2x where the size is the point and it sits together with the phone's look: the lock-screen clock, the battery's %, the
dead phone's 0%, the boss's sum, the microsleep's "zzz" (Paweł, 2026-11-27). Rejected: Silkscreen bold for the
headings (0.88.1: 1x but small caps and small), Pixelify Sans (off the grid: uneven strokes at any size). **The title's menu and its confirm box are Unscii-16 and Unscii-8** (0.366.0, `u16` and `u8`, by Viznut, public domain,
`src/assets/fonts/unscii-LICENSE.txt`; [title-buttons.md](title-buttons.md)): bitmap faces whose font pixel is a grid pixel, baked ASCII only, each glyph checked
against Unscii's own hex bitmaps (`tools/fonts/check_unscii.py`). **DotGothic16** (#198; Fontsource, SIL OFL 1.1,
`src/assets/fonts/dotgothic16-OFL.txt`) was the title's 16 px text (0.305.0's buttons, #426, and the old HALSKY LABS); since 0.366.0 no code draws with it (still baked). It was drawn at 16 px with
its dots set 0.375 px right (where it renders crispest) and thresholded ([night.md](night.md), the title screen). Its
dots aren't square at any size, so the cut (alpha above half) decides about a fifth of its edges: whole grid pixels,
but not the face's own.

**Text** (#247, which replaced #237's registered fonts). The browser draws no text. Every word on screen is cut from a
1-bit bitmap atlas baked from the font files (`tools/fonts/bake.py`: FreeType in mono mode, no anti-aliasing, no hinting,
at the face's own size, one `src/assets/glyphs/<face>.png` and `.json` each, committed; the game draws from the same bits
in `src/text/glyphs.gen.ts`), at whole grid pixels, tinted in the grid's palette. A playtester's Opera 141 on Windows at
devicePixelRatio 1.25 passed every whole-pixel test and still showed jumbled text: runtime font rasterizing (hinting at
8 px, a faked bold, a fallback font, load timing) is not the same in every browser, so the browser has no part in it.
Each face is at its own size: **Tiny5 8 px** (`tiny`, body text); **Silkscreen Bold 8 px** (`silkb`, headers, labels and
the taskbar tooltips' titles; its own atlas, a bold is never made); **Micro 5 11 px** (`micro`, where a narrow face is
needed); **Jacquarda Bastarda 9 at 13 px** (`black`, map titles and floor numerals, with its GPOS kerning baked as pairs);
**Jersey 10 at 1400/75 px** (`head`, big headings, set a glyph at a time on whole pixels as before); **Tiny5 16 px**
(`tinyL`); **DotGothic16 16 px** (`dot16`, the title). A face whose dots sit off the pen has a nudge (`dx`, baked in).
The layout is what the browser's text had: each glyph's advance from the font, the pen kept in fractions, the string's
width rounded once (`round(sum) - letter spacing`), the ink from the top of the capitals. A string's width is the same
as the browser measured with the real font (tests: "Hello" and "Age of Judgment" in six faces); every glyph of `tiny`,
`micro`, `tinyL`, `black` and `head` is bit for bit what Chrome drew at devicePixelRatio 1 (`tools/fonts/compare.py`);
`silkb` differs in three accent marks, `dot16` in a few pixels of each round dot (the cut was the browser's call there,
and is the baker's now). The logos' faces (Cinzel, Cinzel Decorative, Syncopate, New Rocker, Grenze, a still card's
carved title) and the webcam panel's marks (Patrick Hand z and "plan", Inter's ? ! ... marks) are baked the same way at
the sizes the art uses (`DISPLAY_FACES`: whole-pixel glyphs, baked kerning, a bounding box from the outline), and drawn
as masks or blits. The few DOM words (Skip intro, the drag ghost's name, the old tooltip box) become one
canvas per word (`src/ui/domtext.ts`) shown on a second frame above their DOM boxes, so they land on the grid too.
**Missing characters** draw a hollow box (every build, plus a once-only console warning in dev or with localStorage
`lootnight.textcheck` set to 1), never another font's glyph. No face has: Polish ą ć ę ł ń ś ź ż and their capitals
(ó is there), arrows → ← (and ↑ ↓ in `silkb`, `micro`, `black`, `head`), ▲ ▼ ◆ ♥ ♫ ✕ ≈ (but `tiny` has ♥, below); `micro`, `black`
and `head` also lack ± and ². **Hand-drawn glyphs** (`CUSTOM` in `tools/fonts/bake.py`): a face can be given a bitmap for a character
its font lacks, standing on the baseline. `tiny` has her ♥ (#502, Paweł 2026-12-20), the phone's own 5 x 4 heart, so a ♥ in the middle of
her text (`data/preemptive.ts`'s bath line) draws in the text's ink; at the end of a line the phone still draws its pink heart sprite. The one exception is the dev panel's dev
panel: a tool, not the game's look, so it is plain DOM text in the system font (Debug below). Tests: `test/atlas.ts` (PNG = JSON = the game's bits, the layout rules, the browser's widths),
`test/fonts.py` (Chrome at devicePixelRatio 1, 1.25, 1.5 and 2: the taskbar's six tooltips and Skip intro are the
same pixels at every scale, each grid pixel one k x k block, no DOM text node outside the dev panel, `document.fonts` empty; it prints a hash to
compare in any other browser). Rejected: loading the PNG back with `getImageData` (a browser that perturbs canvas readback
would perturb the text: the game keeps the bits as a string and writes them itself); a fallback font for missing
characters (it is the thing being removed); drawing the DOM words as a second layer under their boxes (the box's
background covered them).

| Zone | Where | Shows |
|---|---|---|
| Left: webcam and her | 0 to 296, full height | Her panel, one picture drawn by the renderer (148 × 360 on the grid, V4 below): the webcam view (his dark room, him in his gaming chair at the bottom, your door behind him (hold it to peek), the plan on the wall; his head is the headset button), and her PC-98 UI under it: the last-heard line, her note, the two pre-emptive buttons, her stats (Patience and Caught, Goodwill, Noise) |
| Monitor | the right screen's top: a thin bezel with the webcam module on its top edge | The game screen (948 × 464, 474 × 232 on the grid) and, under it, the Win98 taskbar. All of the right screen round the game screen is one picture drawn by the renderer (V3, below) |
| · Battle area | the game screen's left 668 px (334 × 232 on the grid) | In the dungeon, drawn by the redesign's renderer (V2, [dungeon.md](dungeon.md)): the band (64) with the curio card, the picture (142), the skill bar (26), the corner, the portal, the buffs. The city and the floor map are still the old drawing (668 × 464, see [city.md](city.md)) with their DOM overlays. Item windows and minigame windows stay on top |
| · Side panel | the game screen's right 280 px, full height | Dungeon: party cards, the selected hero's gear and stats, the bag with its Treasury row, gold, scraps and record. City: the build list, the "Enter the dungeon" button, the bag (the services are the buildings on the map) |
| Desk | under the monitor | The phone lying half off the left edge, the keyboard (its top rows; the skill keys lit in their colours, R F 4 dark while locked, G for Goblin Fuel), tonight's sticky note on the bezel's bottom edge, the YOU card and the feed card bottom right. The dog jumps up and rests his head on the desk edge, his ears in front of the taskbar (an overlay over the screen's bottom edge); her desk visit covers the battle area |

**Everything RPG is on the monitor.** Excel, the monitor going off and the alt-tab switch hide all of it, the
side panel included. Real life stays: her panel, the desk, the YOU card and the feed.

**The corner, not a top bar.** The game has no top bar: "Shadow Crypt" then "floor 4" (plus "boss floor") and the floor's
rooms as pips (#453, mock m1: a 7 x 7 pip a room, 10 px apart, then the door; cleared: a 2 x 2 `s4` dot; the room you are in: its
icon in `moon` with a 5 px `moon` tick under it; the next: its icon in its own colour, pack `u6` crossed blades, elite `crimson`
horned skull, curio `copper` candle, chest and goblin `gold`; later rooms a `d3` "?", a boss floor shows its three; the door a `u5`
arch; a 1 px void outline round each; the smoke grows to fit; the map's name went from the line) and "Flow x1.4" with a small bar sit in the battle's top-left corner, 10 px at about 70%,
on no plate. Each time Flow passes a step of `FLOW_GLOW_STEP` (0.5) the Flow text brightens, grows and glows gold
for `FLOW_GLOW_SEC`. Under it, while the run holds something, "unbanked 3 items · 420 g" (what a wipe would take: the bag's finds and the gold, #504; #258: the town portal is on
the floor map now, so the stake stays in sight down here). The city's bottom-left corner reads "Ravenhold · town".

**The side panel** (140 × 232 on the grid, drawn by the redesign's renderer since 0.61: `livePanelAll` in
`src/render/page/live.js` from the view in `src/render/rpgView.ts`; grid doc §5, §6b). In the dungeon: four party cards
(portrait in a 1 px class-colour outline that hugs the art, short name, "L5" (dropped when it would touch the power, #305), power, a thin XP line, a red "!" while the bag holds an upgrade for him (the bag's ▲ test, #353), never on a
downed one; no HP);
click one to select it (its card gets the gold frame and a bronze glow pooling up from its bottom, the way a rare item lights its slot; its level and power go light on it: B2, 0.257.0, #352, Paweł picked it over a lit nameplate), drop an item on one to equip it. The selected hero: an engraved strip ("DUTCH Knight
◆44"), a 3 × 2 gear grid (weapon, helm, armor / boots, ring, trinket; power in the corner) and the six stats with the
gear's share. The bag: "BAG 7/18" and the AUTO salvage switch in its header, 6 × 3 slots, then the Treasury row (the
building opens 2 per level, the rest show a lock). A cell: the rarity light, the icon, its power, a yellow outline while fresh (no NEW label, #116), a lock, a
green ▲ when it is an upgrade for someone who can wear it, dashes when it is unbanked (bag cells only: worn gear is kept on a wipe, so it never has them, #504), a gold frame when picked. The footer: gold ·
Souls, and the deepest floor ever. In town three tabs over it (Town: the build list, the way down and the bag, or
the open service's page, [city.md](city.md); Inventory: as in the dungeon, and drag a party card onto another to
swap their positions; Skill Tree: [trees.md](trees.md)). The town map itself is drawn on the battle area (0.62). Drag from the bag onto a gear slot or a card to
equip, from a slot onto the bag to unequip (the item under the pointer is its own cell, as the panel drew it, at the
grid's pixel, in a 1 px border: #111; its square stays empty while it is in hand); right-click equips on the selected
hero (or unequips); hover for the tooltip; L locks. Class gear the selected hero can't wear (#113,
[loot.md](loot.md)): a crimson ring round its square under the pointer and round it in hand, a gentle shake in its
square on right-click and in hand over his slot or card; let go, it flies back to its square. Held on a bag item (or
dragging it), its slot in the selected hero's gear lights: a thin gold ring, crimson for the wrong class (#114); with
the wrong class, the portrait of the hero it is for glows in his class colour, and for 1.2 s after a refusal (#121). Anything let go where it
can't go flies back. An empty weapon, helm or armor slot shows the selected hero's class shape (Hudzor's: a staff,
a circlet, a robe). HP shows only on the battle sprites and the skill-bar portraits.

**Item windows** (details of a clicked item, the bag-full popup) open over the side panel's top block (the party and
gear, or the city menu), so the bag below stays clickable and the battle stays in view. They are still DOM, over the
panel's canvas, until the redesign draws them. Details: name, rarity, slot,
item level and power, the affixes in two columns, and one Equip button per hero with the power change (▲ +4). The
Equip buttons have no tooltip (#260, Paweł: "Dutch +4" says what it does; the tooltip only made the screen busy).
They slow nothing: the fight and the clock keep going while you look (#49).

**Loot pickup** is by hand (#189; [loot.md](loot.md), You pick it up by hand): a drop clicked flies into the bag with
its rarity's particles. Its bag slot gets a yellow outline for `BAG_NEW_SEC`, and a LOOT line goes to the feed.

**The desk is drawn by the renderer** (V3, #68; grid doc §7): the whole right screen (492 × 360 on the grid) is one
picture, `drawDeskLive` in `src/render/page/desk.js` from the view in `src/render/deskView.ts`, under the monitor's
live canvases. It takes its light from the screen: what the monitor shows (the battle, the town, Excel, off) lights
the desk, the bezel and the keys in its colours, in the desk's Graphite palette. Clicks and tooltips come from the
picture's hit regions: the taskbar buttons, Sleep, the clock, the Drink button, the phone and the YOU card's bars. It draws at 15 fps, in two halves on the frames the battle area and the panel skip (building it and
lighting it cost a few ms each), so it never costs the battle a frame.

**The YOU card** (bottom right of the desk): Tired (violet, a mark where yawning starts, `TIRED_YAWN`) and Zone
(cyan, the headset's colour), and the **Goblin Fuel button** (key G, its keycap drawn on it): the can and "x3 /
Drink". It glows gold from `TIRED_YAWN` while a can is left (time to top up). During a visit's footsteps it reads
"Hide cans" and pulses; after hiding, "Hidden" until she leaves; dark with no cans. Boost and crash stay in the
buffs.

**The game chat (the feed)** (#138, Paweł: bigger, readable): a column from x 338 of the right screen to its edge,
the YOU card at its top (widened to the column, the Drink button at its right) and the chat under it; on Monday,
with no YOU card, the chat takes the whole column, from under the monitor to the bottom (90 px; 61 from Tuesday).
**It is a chat:** the newest line at the bottom, every line at full brightness (the older lines' fade read as a
gradient over its bottom), each message wrapped in full (never cut with "..."), the night's last 60 lines. Each line
has its time and a tag for whose it is: YOU, LOOT (in the rarity colour), HER, PHONE, GAME, EXCEL, DOG, NIGHT,
PARTY, GUILD. **GAME is Age of Judgment talking** (#145, Paweł): it knows the realm and nothing of the room it runs in,
so no GAME line mentions her, Noise, Flow, Sleep or the night's clock ("(4 min)"); those lines are the room's and
carry its tags (NIGHT for the bedtime, dawn and the night's name, HER for the plug warning, YOU for the desk slam, the
Sleep button and your "LET'S GOOOO!"). Its welcome: "Welcome to Age of Judgment. The sky has judged. Ravenhold
endures." (it was "Have fun, don't get caught.", which read as the game knowing about her). **Its own layer** (`#feedArea`, `PK.feed`, desk.js `drawFeedLive`): drawn at 30 fps above the desk,
the dog's overlay and everything on the desk, under the full-screen windows; the desk lays only its shadow, and the
right screen's copy gets it too (for what dims it). **It scrolls back** (#140): grab it with the left button and
drag (the lines follow the pointer; let go and it settles on a line's edge, so none is cut at rest, #45), or the
wheel (a line at a time); a new line while you read back keeps your place; a chip at the bottom right goes back to
the newest; a thin scroll bar on the right edge. **What she says is not in it** (#139): her words come from behind
the door ([her.md](her.md)), what happened around them stays ("CAUGHT!", "Mood +5."). **No tips** (#141): the game
chat says what happened, never how to play; the tutorial teaches (#194). No header, no tabs.

**Monitor chrome.** The Win98 taskbar under the screen: Start, the app buttons for Age of Judgment (the RPG he plays, #102; its button fits "Age of Judgment · Tab") and Excel ("Tab"
on the one you would switch to), the power button "Sleep" (greyed with "23:00+" until bedtime), the wallet (in dollars, #105) and
the night clock (red with "witching hour" after 01:00), and in the tray left of them the speaker that turns the music
on and off (#167, Audio). The Age of Judgment button flashes navy while the party is in
trouble and you are away, and **blinks three times when the game chooses for you while Excel is in front** (#165,
`ui/attention.ts`, `TASK_BLINK_FLASHES`, `TASK_BLINK_ON_SEC`): the safest path taken when nobody picked, a curio done
the loud way or walked past, a boss pulled without you. Like a Windows app asking for you: you know something
happened, not what, and maybe you can't go back yet. It stops the moment the game is in front. **A hero's death blinks it once,** whatever is in front, Excel and the game
itself included (#235, `blinkOnce`). **A loot hold lights it**
(#189, [loot.md](loot.md)): the button in the held item's rarity colour, the hold's bar draining 2 px tall along its
bottom, flashing in the last 3 s; the bar stays under the blinks and the trouble flash. Buffs: top right of the battle area.

**Three UI flavours.** Every element belongs to one world, so the player knows at a glance what it is for.

| World | Where | Look |
|---|---|---|
| Her | Her panel: the webcam view, her note, her stats | PC-98: beige paper windows with plum and purple bevels, pink buttons, Tiny5, the blueprint as a taped sheet. Warnings get an amber dotted line, alarms a crimson one that blinks. |
| Real life | Desk, phone, Excel, taskbar, YOU card, feed | The desk's Graphite, lit by the screen, in Tiny5; the phone's night-mode pixel OS; Windows 98 on the PC. Pop-up windows not yet redrawn keep Inter and flat panels |
| RPG | The game screen: battle, overlays, side panel | Pixelify Sans, gold-trimmed headers, stone, parchment and leather |

**The pointer** (P1, #293; `src/ui/pointer.ts`, spec `claude/loot-night-pointer-handoff.md`). The OS cursor goes inside the
frame (and over the dev panel); the game draws its own, so you hold one pointer all night and it changes only where it crosses
into the monitor's picture. **Real life** (the desk, her panel, the phone, the YOU card, the game chat, the dog and the cable
fix, and every real-life window even where it sits over the monitor: her windows and pills, her lap questions and her head on
your lap, the cuddle, the plan, the energy break, the away card, pause, the results and the morning, the opener, Lessons and
Pointers; the title screen; a dark monitor, off or NO SIGNAL) shows **the game's pointer**: an arrowhead with no stem, moon and
void with a Graphite shade (`d5` #8e858d, the palette's neutral grey nearest the handoff's stand-in), an open hand over what
you can drag (and over loot and gold on the floor, which you pick up) and a fist while you drag. **The monitor's picture** (the game screen and the taskbar), where nothing from real
life is on top, is the PC's: **Age of Judgment's gilded sword** (Moonwell 32, a crimson gem in the pommel; an open gilded gauntlet over what you can
grab there, loot and gold included, and the gauntlet fist while dragging, 0.205.0: the sword's lit "can click" didn't read as
grab), from the launch's Age of Judgment logo on; **Windows 98's own pointers** over Excel, the taskbar, the first boot's
desktop and the studios' logos: an arrow with its stem, the fat cell cross over the report and the thin fill cross, drawn by
the game like the others and as big (0.205.0, Paweł: the CSS cursors built for Excel looked like the player's own system
pointer), stylised as Win98's button grey with a moon bevel, a darker grey edge, a void outline and a hard drop shadow (0.205.1, Paweł: grey or white like a system pointer, never blue; not the real one). **States**, in priority: holding (the fist), wait (an hourglass badge: the alt-tab's blackout and the fast boot
everywhere; the floor fade's dark beat and the part of a still or a wipe's screen you can't skip, on the game screen), not now
(a no-entry badge: anything clickable before Let's go, a skill well while Hands busy, Eyes busy or She has the mouse, a dead
hero's or one not bought, the tree's dim Buy, the Shop's grey price; and for 0.6 s after any click the game refused), pressed
(the lit edge goes to the shade; the sword's ridge to pale steel), can grab (the hand; the sword's can-click look), can click
(the lit edge pale gold; the sword's ridge pale gold and its gem gold), point; Windows keeps its own behaviour (no hand, no
no-entry; the hourglass only while input waits). **Size** (0.206.0, Paweł: too big, 2/3 the size): every
pointer is redrawn on the grid at about 2/3 of the handoff's pixels (the arrow 8 x 11, the sword 12 x 12, the hands 10 x 10,
the gauntlets 12 wide, Windows' arrow 9 x 12 before its shadow, the badges 5 and 7); never drawn with smaller pixels than the
grid's (rejected: scaling the old sprites by 2/3, which mixes pixel sizes). Kept as built: the webcam's eye during a tease,
the lean hiding the pointer, the cuddle's hand. **On screen** it is one canvas over everything, moved on pointermove at input
rate, the hotspot on the pointer's own device pixel and each sprite pixel k × k device px (checked at devicePixelRatio 1, 1.25,
1.5 and 2). Rejected: Windows 98's CSS cursors at x2 (read as the system pointer, and smaller than the game's from x3); a CSS cursor per sprite (Chromium shows the system arrow in place of a cursor image over 32 CSS px where
it would cross the window's edge, and ours is 36 × 48 from ×3; a CSS cursor's hotspot is a whole CSS px, not a grid pixel at
1.25 or 1.5). The cost: it follows the mouse a frame behind the OS's own. **The way back, for Paweł's test:** `pointer: game /
system` in the player's prefs (pause, "Pointer: game"; the dev panel's Info tab, which also shows the pointer and state); system
is the pointers from before P1, exactly.

**Art direction.** Placeholder art drawn in code, aiming at pixel anime (references: ZATO). Characters
(her, the guy, the dog) go through one pipeline in `src/ui/pixel.ts`: vector shapes rendered small, alpha
snapped to hard edges, a 1px dark outline (`#2e161c`), nearest-neighbour upscale; cel shading by a shadow
colour with the base shifted up-left. Her: big anime eyes (teal iris, heavy winged upper lashes, two
highlights), jagged bangs, long dark hair, a pink clip, cel-shaded clothes. Drawn at 1x at the door and
2x on the desk. Text always stays sharp on top.

**Audio** (`src/ui/audio.ts`, mix in `src/data/sounds.ts`, files in `src/assets/sfx/`). The stealth runs on
listening, so her sounds are the most important ones in the game.

- **Four buses:**
  - **apt:** her, beyond your door: through the door (below), then the headset.
  - **room:** your side of the door (the dog at your desk, your door's own handle, its creak, opening and shutting):
    the headset only.
  - The headset turns both down (`HEADSET_APT_VOLUME`) and low-passes them (`HEADSET_APT_LOWPASS`).
  - **game:** the RPG and the desk (and Goblin Fuel's music, #409: its own dip stage, see desk.md, Goblin Fuel energy break).
  - **loud:** the game through the speakers (the bosses' big moves and their falls, the enrage roars, a smashed chest,
    the potion rack kicked, the desk slam), never muffled.
- **Her through your door** (#158, Paweł): while your door is shut, everything of hers comes through low and dull
  and quieter (`DOOR_SHUT_LOWPASS` 550 Hz, `DOOR_SHUT_GAIN` 0.38). A peek opens it up: its first crack brings her
  back full and clear (gliding over `DOOR_SOUND_SEC`), so a quick peek also tells you what she is doing; leaning in
  and her in the open doorway too. Let go and it shuts again.
- **No room makes her quieter or duller** (#158): her sounds are the same wherever she is, so you find her by what
  you hear (the kettle is the kitchen, the tap the bathroom, the TV the living room), not by how loud it is. Her steps
  coming down the hall still grow as she nears your door (a visit's tell), and her hearing you still goes by
  `ROOM_DISTANCE` (Noise by distance, [her.md](her.md)).
- **The TV comes out of a TV** (#158): the show, its laugh track and its credits are baked through a small set's
  speaker (no lows and no air, a boxy cabinet, squashed flat by the set's compressor, a little grit; `tv_speaker` in
  `tools/sfx/make.py`) and sit lower in the mix, so they read as a TV in another room, not as loud and clear as the
  dishes.
- **Her activities:** a continuous loop while she is at it (TV, kettle rising towards the boil, shower, her bath music
  through the door, louder ajar), with
  extras on top (the laugh track; her breathing when asleep). The loop stops when the end cue starts (see
  [her.md](her.md)), when she moves and during visits.
- **The RPG's sounds** (#155, `tools/sfx/aoj_sfx.py`): Age of Judgment sounds like the late-90s console game it looks
  like, the same chain as its launch (`tools/sfx/ps1.py`). Each cue is layered (Kenney impacts pitched down for weight,
  synthesised iron, chain, grit and debris, the console's sampled choir, organ, brass, harp, bell and timpani), then goes
  through the console: a little drive for the crunch, down to the sample's own rate (16,000 or 22,050 Hz), the 4-bit
  ADPCM round trip, back up with a plain interpolation, the console's reverb. Iron, stone, chain, bells, choir, fire:
  the world's materials ([aoj-world.md](aoj-world.md)), played straight. Files at 22,050 Hz (the `game` profile).
  The party sits left in the stereo field, the enemies right (a light pan).
  - **Battle has weight** (#157): every blow is built on one core (`blow` in `aoj_sfx.py`): a body hit (Kenney's heavy
    punches), a low thump whose pitch drops fast, the body's thud, a dense crunch and a short edge, balanced by band
    like a struck body (about 45% under 120 Hz, 30% 120 to 500 Hz, 20% 500 to 2,500 Hz, a little above), the weapon's
    own on top (a blade's hiss and the meat under it, a mace's heavier thud, a bolt's crackle). Heavy pieces land as
    thuds and grit (`rubble`), iron is struck and stopped (`thunk`), chains are thick and dull (`heavy_chain`):
    nothing in battle rings but the bells, the choir and the organ. Little reverb on the blows.
  - **Every action its own:**

    | What | Sound |
    |---|---|
    | The party's blows | The Knight's sword biting through (slash), the Rogue's dagger going in deep (stab), the Mage's crackling bolt slamming in, the Priest's heavy mace (smite); a crit adds a much heavier blow and a hard crack over the weapon's own |
    | The skills | Taunt (the sword beaten on the shield, a war horn), Bash, Backstab (drawn, driven in, twisted), Smoke Bomb (a vial bursting, the smoke hissing), Fire (a burst, heard once however many it hits), Frost (crystals, a crack), Mend (the choir, a harp), Ward (a deep bell, the barrier humming), a combo (Shatter and the like), a shield broken |
    | The ultimates | Last Stand (drums, horns, the men's choir), Heist (a lock picked, coins, a sly harp), Cataclysm (fire coming down, the crypt's stone falling, the choir in terror), Miracle (the whole choir, the organ, bells) |
    | The enemies' blows | A heavy blow on armour and the body under it, the mail shivering; a bite (a rasping snarl, the jaw snapping, bone crunching: Ironwings, Cherubs); the Confessor's hex; its dark mend; a miss (Smoke Bomb, a dodge, a drowsy swing) is a swing alone |
    | The big moves | Each a wind-up as long as the move's (the Gaoler whirling the ball, faster and faster; the Bellringer hauling the rope; the Inquisitor drawing the sword, his wings unfolding; the Penitent's hook swung; the Gravedigger heaving), cut where it lands into its blow (SMASH, the toll, EXECUTE, Hook, Shove); Bash stopping the SMASH has its own; the wind-up also stops when its maker dies |
    | Enraged | Each boss its own roar (the Gaoler muzzled, chains thrashing; the Bellringer's cracked bell; the Inquisitor's iron roar and the organ; the Abbot through his jaw-plate, the pipe hissing, also when he wakes) |
    | The fallen (#154) | Each kind its own fall, the pieces landing as its figure crumbles (the Hollow's helm rolling, the Guardian's shield, the Revenant's rods and heart-lens, the Penitent's cage and candle, the Confessor's grille and censer, a Cherub's porcelain face per body, the Ironwing's shriek, the Vigil's rotor winding down, the Gravedigger's coffin lids); the bosses and the Abbot their own, bigger (the Gaoler's ball and chain, the Bellringer's last cracked toll, the Inquisitor's blade-feathers and sword, the Abbot's mace and the tithe spilling). Several at once follow each other a beat apart; the variant follows the corpse, never a random draw |
    | The crypt | The pack sees the party ("!"), the portal there and back, the floor's door opening (#178), a floor cleared, a path card taken (#179 to #181: three heavy steps down a stone stair in its ring, "thump, thump. thump", then the next floor's door creaking open as the floor fades in), a boss slain (after his fall) |
    | Loot | It clinks on the stone where it fell (a rare or better glints); you take it (#189) and it lifts off the stone; the bag takes it with its rarity's sound (common to epic, a step richer each); a held one lost: a low thud as it sinks into the stone and one dull bell; gold, Souls, sold, identified (the runes, then its rarity), listed, built, a tree point, a respec, equipped, taken off, dropped, locked, the realm's buttons; "not now" (a latch that will not give) |
    | Curios | One approached, the lock picked, the chest opened, smashed, the potion rack kicked and its glass, the reliquary's stone lid, a curse, each blessing its own, sneaking, the guild bank |

  - **Audio-first,** each recognisable while your eyes are elsewhere (the door, the phone, her). With Excel in front
    the RPG is silent (#164, below): only its taskbar button tells you anything, and the PC's own sounds.

    **The PC's own sounds** (#189, `src/ui/pcsound.ts`): clean tones from the PC's sound card, made in code in the
    Windows 98 spirit (no Microsoft recording), on the same bus as Q4's sounds, so Excel in front does not mute them
    and the headset does not muffle them. A loot hold calling you back: "the window wants you" (two soft bell tones up)
    as it starts, a soft tick every second (every half second in its last 3 s), a dull drop if it is lost; with the
    game in front only the tick, quiet.

    | Event | Sound |
    |---|---|
    | Legendary | The sky opens: a rising shimmer, a drum, the whole choir on D major with the brass, two bells, the harp to the top |
    | Full bag | A stuffed bag thumps, the leather strains, "nuh-uh" on a dull iron bell |
    | Goblin appears / caught / escapes | He staggers in: bare feet slapping the stone, the hoard grinding in the sack, puffing, a grunt, a snicker / "ack!", the sack rips, the gold pours out, a coin spins down, a crushed "awww...", a sniff, a whimper (the catch animation, 2.9 s, is lined up to this beat by beat, #245) / he laughs at you as he runs off, his feet and gold fading down the corridor |
    | Hero down | His own cry (#235: four men, three takes each; [dungeon.md](dungeon.md), "A downed hero is unmistakable"), his body hitting the floor with his kit, the old toll under it. Two deaths together: 0.3 s apart. A dead skill pressed: a dull knock. Back on his feet: a small chime |
    | Boss enrage | Its own roar |
    | SMASH wind-up | The ball whirling faster and faster, 3 s |
    | Party wipe | A dirge on the organ down to D minor, the funeral bell; on its last chord he slams the desk (real life) |

  - **Mix** (`MIX`, #192): the blows, the party's and the enemies', sit about level with the music (momentary
    loudness as played), their crack poking over it; the crits and the skills 3 to 5 dB over it; the ultimates, the big
    moves, the bosses' falls and the audio-first cues the loudest. In a fight the music steps back 2.5 dB
    (`MUSIC_FIGHT_LEVEL`) and dips under a skill, a crit or an ultimate (`MUSIC_DUCK`, back over `MUSIC_DUCK_SEC`).
    Each blow plays at a slightly different pitch (5%) so a fight is not a machine gun. Repeats are thinned in
    `ui/audio.ts` (a Fire hitting five plays once, a swarm's five bites once).
  - **A blow's crunch** (#192, `crack()` and `blow()` in `tools/sfx/aoj_sfx.py`): every hit, both sides, is a
    hard crack where it lands (a few ticks inside 6 ms over a bright burst), a crunch reaching up to 5.5 kHz, the
    thump and the body's thud, the weapon's own on top; dry (a short room at most), the deep sub thinned (`lowcut`
    95 Hz) so the loudness goes to what a laptop plays, at 64 kbit/s (40k smeared the crack). About a third of a
    blow's first 80 ms is now 2 to 6 kHz (was a tenth), its transient 3 to 4 dB sharper, its tail half as long.
  - **A skill pressed answers** (#192): `rpg_press`, a stone key going down, under the skill's own sound (and a
    refusal's latch when it can't be cast); each skill's sound has a hard opening of its own (Bash the frame giving way,
    Backstab the point going through, Fire the burst landing, Frost the ice snapping shut, Taunt two bites on the
    shield and a roar, Smoke the vial, Mend a bright bell, Ward the barrier slamming up).
  - **The realm's UI** (#192), each kind of click its own, crunchy, in iron, stone and parchment: `rpg_tab` (a tab, a
    hero: a leather page slapped over, a clasp), `rpg_select` (an item, a node, a building: an iron rivet tapped),
    `rpg_hover` (a floor card or a curio's choice under the pointer: parchment flicked), `rpg_stamp` (a floor chosen:
    the seal pressed into its wax, then the stair), `rpg_close` (Walk past, a page put away: a latch), `rpg_toggle`
    (auto-salvage: a lever over two notches), `rpg_tick` (the floor dial: a pawl over one tooth), `rpg_press` (the
    portal plates). The old soft tick (`rpg_ui`) is gone: in play it was about 40 dB down, so most clicks were silent.
  - **One console, one source** (#161): every RPG sound (the effects, the RPG's audio-first cues and the music) goes
    through one AOJ bus in `ui/audio.ts`: a gentle roll-off at `AOJ_TOP_HZ` (9,500 Hz, the console's own top), then
    one glue compressor (`AOJ_GLUE_DB` -22 dB, ratio 2.5, slow release) that the effects and the music share, so they
    breathe together like one speaker. The effects come in at `AOJ_SFX_GAIN` (0.7, about -3 dB; 0.45 from 0.110 to
    0.125, which with the blows' `MIX` left them 15 dB under the music in play) and each cue's `MIX` sets its place
    (above). Her side, the room and the phone are not on this bus.
  - **Real life keeps its own** (the desk, her, the phone, the dog): the RPG's sounds never stand in for them, nor theirs
    for the RPG's (no apartment latch on the Hook, no desk slam on a SMASH).
  - **Listening:** `python3 tools/sfx/aoj_reel.py /tmp/out` writes every cue in groups at the game's mix, and a short
    made-up fight; `test/aojsound.py` checks every action plays its own cue in a real fight.
- **The RPG's music in play** (#159, Paweł: the King's Field revival, Lunacid and Queen's Domain, "King's Field's
  soundtrack mixed with lofi"; `tools/sfx/aoj_music.py`, played by `ui/music.ts`): three original loops in D, on the
  console's own sampled instruments and its reverb (the launch theme's), with a lofi beat under them and a lofi master
  over them (tape wow and flutter, a warm low-pass, a little saturation, vinyl crackle and hiss).

  | Track | Where | What |
  |---|---|---|
  | Ravenhold (`mus_town`, 80 s) | The town | Cozy, sad and still hoping, a JRPG town after something bad happened (#162): D major with its borrowed minor iv (the bittersweet turn), 72 BPM; a music box alone by the fire, then the flute sings over a harp and warm strings and a round bass; the middle falls to B minor under a humming choir and lifts on C major; a soft brushed beat, a bell far off, rain on the roofs |
  | The Crypt (`mus_dungeon`, 80 s) | The dungeon | On the move, a battle theme that does not tire (it is heard the most; #162): D minor with a Dorian lift, 96 BPM; a driving bass and a low string ostinato in eighths, a lofi breakbeat, the organ and the choir in the dark; the flute carries the theme with the strings an octave under, the choir and the strings answer, a harp sparkles in the third part; a bell and the timpani mark the sections; no crashes, no brass stabs (those are Judgment's) |
  | Judgment (`mus_boss`, 60 s) | A boss or the Abbot stands (from his pack waiting in the corridor; on a boss floor 1.5 s after the Vault's drop, #246) | D minor and its Phrygian dominant, 96 BPM; a driving ostinato in the low strings and the bass, the choir stabbing on every change, the organ, dark horns carrying the theme, timpani, a bell every eight bars, a harder beat |
  | The Vault (`aoj_vault_a`, `_b`, `_c`, 64 s; `aoj_vault_drop`, 9 s) | A boss floor, before the boss (#246) | The boss's heart waking: slow, heavy, menacing, saying something big will happen. 60 BPM, 16 bars (a bar is 4 s), D Phrygian over an organ pedal on D (Dm Dm E♭ Dm B♭ Gm A♭ A, two bars each), no tune. Three stems that loop together: **A asleep** (organ pedal with a slow tremulant, a low male choir on "oo", a deep bell every 8 s, a muffled heartbeat on 1 and 3, the vinyl crackle); **B stirring** (cellos and basses crawling in eighths around the root and its half step, a half-time beat with an iron snare, a dragged chain); **C waking** (string tremolo, the choir opens to "ah", timpani swelling into each change, the heart on 2 and 4). The drop is the heart's last beat, the last deep bell and the organ swelling for 1.5 s. It leaves out everything Judgment has (brass, crashes, a tune, speed), so the boss's arrival is the release |

  - Each is an exact loop (rendered twice, the second pass kept, so the notes and the reverb over its end ring into
    its start; the tape's wow runs whole cycles per loop), at 22,050 Hz stereo, `LOOP_SEC` in `data/sounds.ts`.
  - **The mix inside each track** (#163): the melody sings inside the band, not on top of it. It has a bus of its own
    in `aoj_music.py` (`TOWN_BUSES`, `CRYPT_BUSES`; the same 24 voices): about 4 dB over the rest of the band where it
    plays (A-weighted), with a small dip in its presence (-3 dB at 2.6 kHz) and a little more hall. In 0.110.0 the
    flute stood 14 dB over everything. Ravenhold's music box keeps its level in the intro (it was never over); at the
    end, under the flute, it only echoes. The Crypt's answers (strings and choir) sit 2 dB under the band.
  - Each track as loud as 0.110.0's (`MIX` 0.5 to 0.68: the files differ; matched by integrated loudness, LUFS,
    since A-weighting undercounts the band's low end; #160: at 0.22 to 0.26 it sat 9 dB under the blows and went
    unheard), with the effects under it (above): over her through the shut door, about level with her TV while you
    peek. A new track crossfades in over `MUSIC_FADE_SEC`
    (1.6 s); paused, the music holds its place silently; none while the launch runs (it has its own theme) or off the
    night. Ravenhold starts as the town comes in at the launch's end (#166), under the boys' chat
    (0.109 held it until the last card closed). `test/music.py` checks it.
- **The Vault, the boss floor's music** (#246; `tools/sfx/vault_music.py`, played by `ui/vault.ts`; the rules in
  `systems/vaultmusic.ts`). Judgment is unchanged and still plays while the boss stands; the Vault is the build-up to it.
  A boss floor is a walk, a fight, a walk, a fight, a walk, then the boss.

  | Moment | Music |
  |---|---|
  | The map with "the boss waits below" | The Crypt fades out over 2 s (`VAULT_IN_SEC`). All three stems start together at loop position 0, A at -6 dB (`VAULT_MAP_A`), B and C at gain 0 |
  | The stairs to the boss floor | A rises to full over one bar (`VAULT_STEM_SEC`), from the next bar line |
  | First fight cleared | B fades in over one bar from the next bar line |
  | Second fight cleared | C, the same |
  | The boss's pack waits in the corridor (Judgment's trigger, unchanged) | On the Vault's next beat the stems fade out over 0.12 s (`VAULT_CUT_SEC`) and the drop plays. Judgment starts 1.5 s after the drop (`VAULT_JUDGMENT_AFTER_SEC`), coming in over 0.08 s, the drop ringing under it |
  | Boss slain, a wipe, a town portal | As before: the Crypt (after a fanfare), the dirge, Ravenhold. A portal from the map fades the Vault out over `TP_MUSIC_OUT_SEC` (silence through the dark beat; the town's music comes in with the town, #309) |

  - **One clock, sample-aligned.** The three stems start from one audio time and loop together; a stem that is not
    playing sits at gain 0 and keeps running, so nothing drifts and a fade-in lands on the bar. Beats and bars are
    counted from the Vault's own loop position (a beat every 1 s, a bar every 4 s), not from the game's clock.
  - **The Abbot on a boss floor** gets Judgment as now (no drop); the Vault fades out under it, runs on silently and
    resumes at its current stems when he is down. **A load or a map item that puts the party on a boss floor** starts
    the Vault at the stems that floor has earned (A after nothing, A+B after the first fight, all three after the
    second). **A boss already standing on load** gets Judgment with no drop (the Vault was never playing).
  - **Excel in front** shuts it with the rest of Age of Judgment's sound and it runs on; **pause** and **the tray's
    speaker** hold it silent, the drop included (the drop goes through the Vault's one output).
  - **Level:** the files are printed with the full stack (A+B+C) at -16 LUFS (A alone -22, A+B -18.5, the drop -21). One
    gain, `MIX.aoj_vault` (0.24), on all three stems and the drop sets the full stack as loud as the Crypt as played
    (-22.8 LUFS x 0.5): the stems are not rebalanced. So A alone plays 6 dB under the Crypt and the map's A 12 dB.
  - **Your own files** (`src/assets/sfx/own/`): `aoj_vault_a/b/c.mp3` replace the stems and layer as above (keep them the
    same length: they loop on their own length); one `aoj_vault.mp3` plays whole from the stairs (not the map), no
    layering, with the same drop; `aoj_vault_drop.mp3` replaces the drop.
  - **Files and the encoder.** MP3 pads and trims, which can break a 64.000 s loop and put three stems out of step. Each
    stem is baked with `LOOP_PAD` of wrap-around on both sides (like her loops), the same encoder gives the three the same
    delay, and `ui/audio.ts` starts and loops all three from one point (the earliest of the three found), so the loop is
    exactly `LOOP_SEC` (64) and they stay aligned; the drop's own encoder silence is skipped so it lands on the beat.
    22,050 Hz stereo at 64 kbps (the generator's master rolls off at 6.2 kHz; 64 over 48 because three stems are summed: 2 to 3 dB more signal-to-noise), 0.5 MB a stem, 1.6 MB with the drop.
    `test/vault.py` decodes them in Chrome: equal length, 64.000 s, no click at the seam.
  - **Checks:** `test/vault.ts` (which stems the party has earned, a seeded boss floor played by the real systems: stems
    on bar lines, the drop on a beat, Judgment 1.5 s after it, the Abbot, a load, a portal) and `test/vault.py` (the
    real sound in Chrome: the files, the seam, the stems in time, the pause, the speaker, Excel, the drop).
  - **Decided, with the alternatives:** the Vault is the build-up and not the fight (Judgment keeps the boss). Stem A
    starts at the map, a floor before the boss, so the walk down has a sound. C waits for the second fight's clear
    (moving it to the start of the second fight if the last walk is too short to feel it is a one-line change in
    `vaultGains`). 60 BPM under two fights is the main risk (the Crypt was rejected for being too sedated): if it
    drags in play, `BPM` in the generator goes to 66. Judgment comes in over 0.08 s, not the 1.6 s crossfade the other
    tracks use: the drop's swell peaks as it starts, so a slow blend would smear the release. Rejected: replacing
    Judgment's own start (it is unchanged); a game-clock beat grid (it drifts from the audio's); one MIX gain per stem
    (the stems' balance was set in the mix).
- **Excel in front: the RPG is silent, Excel's corporate music plays** (#164, #168, #204, #216; `tools/sfx/excel_music.py`, played by
  `ui/music.ts`). From the moment you press Tab toward Excel, Age of Judgment's window sound shuts (`AOJ_MUTE_SEC`,
  0.25 s), its music and its effects alike; the game plays on behind Excel and its music runs on silently, so you come
  back to it mid-phrase. Once Excel is all the way in front its own music comes up (`DESK_MUSIC_FADE_IN_SEC`) and goes
  as you switch back (`DESK_MUSIC_FADE_OUT_SEC`); each time it picks up where it was left. It is the PC's own sound,
  on the game's output but not the RPG's (no console top, no glue), and plays quietly: `MIX` 0.14, about 9 dB under
  the RPG's music (LUFS, as played), so her sounds stay on top while you hide.

  | Track | What |
  |---|---|
  | The corporate job (`mus_excel`, 68.6 s, 32,000 Hz stereo, 64 kbit/s) | A clinical corporate job, everything Age of Judgment's music is not (#216): the corporate lounge, the music of the lobby and of the slide under the quarterly numbers; downtempo electronic. 84 BPM on a grid (no swing, no human timing). A clean, straight beat the whole way (a soft kick on one and three, finger snaps on two and four, a closed hat on every and; a shaker in the middle third), a sub bass with a syncopated push, chord stabs through a low-pass on the offbeats with a dotted-eighth ping-pong echo, a pad ducking under the kick. No tune, no arpeggio, no piano, no bells or mallets, no cadence: a two-chord vamp in F Lydian (Fmaj9, Em9, two bars each, over and over). The form: the vamp (8 bars), a shaker and busier stabs (8), the stabs thinned and darker (8). Hi-fi, dry and bright. An exact loop like the RPG's music |
  | The opener's pad (`prologue_pad`, 64 s, 32,000 Hz stereo, 56 kbit/s) | A stand-in for Paweł's music under her TV (#271; `tools/sfx/prologue_music.py`): a soft PC-98 dating-sim pad, two-operator FM with a slow swell, a touch of vibrato and a detuned twin in the other ear; four chords of 16 s (Dmaj9, Bm9, Gmaj9, A6/9 with the 4th) and a glassy FM bell now and then, high above. 60 BPM; no beat, no tune; nothing like the title's theme. Plays from the press's fade to the launch, fading in over 2.5 s; her TV (the living room's loop, clear) under it. An exact loop |
  | The dialogue's typing blip (`dlg_blip_0` to `_3`, 4 x ~55 ms, mono, 32,000 Hz) | A soft low pop for each letter a character's line types in (0.202.0, #291; retuned 0.203.0, #292): a sine that starts a minor third sharp and settles in ~12 ms, a faint octave over it, a quick fall, low-passed at 2.2 kHz; G4, A4, C5, D5 (spectral centroid about 420 to 610 Hz; the first version's was 2.4 kHz), each detuned up to 4% in play. Spaces and punctuation are silent; a press that finishes the line is silent. `ui/talk.ts` plays it for every scene frame's talking (`voice` = pitch multiplier for other characters). Original synthesis (`tools/sfx/dialog_blip.py`). A first guess by ear-less ruler: Paweł tunes it |
  | Her question murmur (`her_ask_0` to `_2`, 0.34 to 0.49 s, mono, 32,000 Hz) | A voiced "mm?", "hm?" and "mm-hm?" at the first letter of each question of hers (0.264.0, #372): a soft glottal source through nasal /m/ formants with a rising question contour, the design chat's recipe (`tools/sfx/her_ask.py`, seed 7 for B's breath). One of the three at random, never the same twice in a row; loud bus, `MIX.her_ask` 0.7 (the blip's 0.35 + 6 dB, so it comes through a fight). Original synthesis; Paweł redoes them with his own voice. The level is a guess by ruler: he tunes it by ear |

  `test/excelaudio.py` checks the switch both ways, the track's level, the blink (#165) and the speaker (#167).
- **The music on or off: the speaker in the PC's tray** (#167; `ui/prefs.ts`). Click it and the music goes, Age of
  Judgment's and Excel's alike (each holds its place silently); the game keeps all its sounds. Muted, the speaker's
  waves give way to a crimson x. The choice is the player's own setting, kept apart from the progress save in
  `lootnight.prefs`, so it survives a reload and a new game.
- **The launch's sound and music** (#127; [aoj-world.md](aoj-world.md) §7b): the launch (the whole of it on the first Monday,
  from the login every night after) has its own cue sheet, `LAUNCH_SOUND` (62 cues by the launch's second), `LAUNCH_LOOPS` (the rain) and `LAUNCH_MUSIC` (the
  theme, `aoj_theme`, from 6.2 s to 41.6 s) in `render/page/aoj.js`, played by `ui/launchSound.ts` on the launch's
  clock: each cue fires once as T passes it and never for a jump past it (`systems/launchSheet.ts`); the theme plays at
  offset T - 6.2 and restarts at the right offset when it drifts more than 0.1 s; pause stops all of it and unpause
  resumes each sound where T is; the skip stops it all. A cue with several files plays them in turn (L A B S rising,
  the keys). All on the game bus; it makes no Noise (the night hasn't started). **From the login** (every night after
  the first Monday): only the cues from T 25 on fire, and the theme (from its offset at 25, just before bar 2) and the
  rain fade in over 1.5 s (`LAUNCH_LOGIN_SOUND_FADE_SEC`); after the Log in press the clock runs fast (#149) and they
  fade out under it, the theme never resynced to the fast clock.
  - **The real PC is clean** (`mouse`, `crt`, `cdspin`, and `kb_clack`, a clacky mechanical keyboard, for the login's typing; no hard-drive chatter after the double-click, Paweł, #127); **the game's own sounds
    sound like the console** it is styled on: every other cue and the theme are baked through `tools/sfx/ps1.py`
    (22,050 Hz, a 4-bit ADPCM round trip in blocks of 28 with five prediction filters, the console's kind of reverb: a
    long dark hall of damped combs and all-passes, about a third wet). The theme is sampled instruments sequenced on
    that chain (organ, a male choir's "oo" and "ah", low strings, low brass, a flute, a harp, timpani, a deep bell, a
    reversed cymbal), 24 voices at most (the oldest note gives its voice up), in stereo (32 kHz, 64 kbps): the deep (a
    pedal on D and the choir on a fifth, about 14 dB under), silence for the rain, the rise into the strike (21.15 s,
    the loudest moment of the launch and the theme's downbeat), a chord a bar at 60 bpm (D minor, B flat, E flat, A,
    D) under a lone flute, the last chord as the screen goes black, silent by 41.6 (all of it 2 s later than before #151, the developer's
    logo holding longer). The cues and the theme:
    `tools/sfx/launch.py`; the whole launch as one file for listening: `python3 tools/sfx/launch_mix.py`.
  - **The levels** are in `MIX` like every cue: the strike loudest, the theme under the title's sounds, the
    Procrastination Studios cues light, the real PC quiet. A file in `src/assets/sfx/own/` replaces any of them; an
    own `aoj_theme` starts at 6.2 s and keeps the times (silence at 17, the downbeat at 21.15, the last chord at
    39.15).
- **Where the sounds come from** (`tools/sfx/make.py`, `python3 tools/sfx/make.py [cue...]`):
  - Kenney CC0 recordings (`tools/sfx/kenney/`): steps, door, latch, creaks, plates, tins, coins, impacts.
  - Seeded synthesis in Python for the rest: two-voice TV babble, laugh track, credits, kettle, shower, hair
    dryer, flush, tap, her bath music and the drain, her voice ("babe?" and her calls from the bathroom) and hums, phone vibration, the can, gulps, the dog, keys, the RPG cues.
- **Files:** mono MP3s, every one-shot loudness-matched so `MIX` is the mix. Through-wall sounds are 24 kHz
  / 32 kbps, the rest 32 kHz / 48 kbps. 72 files inlined into the build (about 560 KB of the 928 KB file).
  Loops carry 0.25 s of wrap-around on each side, so MP3 padding never makes a gap.
- **Your own recordings:** a file in `src/assets/sfx/own/` named after a cue (`step.mp3`, or `step_0.mp3`,
  `step_1.mp3` for variants) replaces that cue. The dev panel has a sound board with every cue.
- `python3 test/sound.py` (Chrome): every file decodes, loop points, loops following her, the headset.

**The version string** (0.275.0, #389, Paweł 12-11): the build's version (`src/config/version.ts`, bare: no "placeholder art") in every scene, at the bottom edge just right of her panel (grid x 154, y 352): atlas `tiny` in one Graphite grey (`#828b96`) with a 1 grid px Moonwell-void shadow, a DOM overlay in `#stageTop` drawn by the frame's own pass, last, `pointer-events: none`, so it takes no click and is never covered. Shown in every playtest build on every screen but the title (which draws its own BUILD line); a release build shows it on the pause (and its record) and the title only. Chosen because the bottom left is taken (her Mood, Goodwill and Noise bars on the desk, the morning's caption box, the scene frame's edge). It costs a grey over some scenes (the results' and the caught screen's pale strips make it dim). Checked: the whole-frame and colour-count browser tests (`cuddlewin`, `fonts`, `sceneframe`, `starpola`, `leansprites`, `doorsprites`, `herbatch3`, `weekmap`, ...) pass with it, so no mask was needed; `test/version.py` covers it.

**Title screen** shows `PLAYTEST BUILD v<version>` from `src/config/version.ts` and the night you are on, a two-line
pitch and "turn the sound on", and Continue with that night ("Continue · Tuesday", from the save) or, with no save,
Start Monday night. **Saves** (`systems/save.ts`) keep progress only, never a night in progress (the town portal saves what it banks, #243; the town autosaves its own changes, #244), under
`lootnight.save.v3`; the older keys are removed when the game loads. **Debug** is off by default: the backtick key (`) opens the dev panel and closes it; it stays open through a new game.

**The dev panel** (`debugParts` in `ui/panels.ts`, styles `#debug` in `style.css`) is a tool for Paweł and the testers, not
part of the game's look: plain DOM in the system font (12 px), fixed to the window's top left (the ⇥ button moves it to the
right), outside the viewport and the pixel picture, so it can hold far more than the atlas's pixel faces could on one screen.
Five tabs, each with live lines on top (refreshed `DEBUG_LIVE_SEC`, 0.25 s, apart) and its buttons under them:
- **Night:** clock, phase, pacing, tonight's income; speed x1 x2 x4 x10; play any night Mon to Sun from 20:00; Clock +1 h,
  Tired +20, Her mood +20, End floor, Skip the launch (while it plays); the stills (Gaoler dies, The Fall); **New player**.
- **Real life:** her visit and the phone's script; Real life on/off (never saved); her visits (Snack, Chat, Cuddle, Tease,
  Come to bed, Lap sit, Lean in), her asks (Towel, Wine, Selfie), the phone (Mom, Boss, Courier, Boys), the dog.
- **Loot:** wallet and floor; Epic item, Legendary, Vault map, Loot goblin, +1000 g and 30 mats.
- **Sound:** files loaded or failed; every cue grouped by its prefix, with a filter box (loops toggle).
- **Info:** the frame's scale (x k, dpr, device px, letterbox), the pointer (game or system, which one is up and its state, P1), present and render ms, the tutorial's and the turn's logs; Show grid; Pointer: game / system.

**New player (wipe save)** takes two clicks within 4 s; it removes `lootnight.save.v3` and `lootnight.prefs` (the tutorial
bank, the party's and the town chat's decks, the music switch), stops both from writing again, and reloads to the title:
the game as a first-time player meets it. The playtest log (`lootnight.log`) stays.

Each tab is three boxes (head, live lines, buttons); a box is rebuilt only when its HTML changed, so the buttons are not
replaced under the pointer and a click always lands. Rejected (2026-12-08, Paweł): the panel drawn in the atlas's pixel
faces inside the frame (0.180.1 to 0.195.0): hard to read, and too many buttons to fit on one screen. Cut from it then as
unneeded: a random Visit (the kinds cover it), Bath (Wine starts one), Calm +30 s (Real life off covers it), Hook and Shove
(enemies do them; `test/positions.ts`), Hixx's joining (every night starts with him now), Unplug, and the `text: atlas`
line. Their actions stay in `main.ts` for the tests (`test/monkey.py`). Rebuilding the whole panel every frame (before
0.180.1) made the game stutter; it still refreshes only DEBUG_LIVE_SEC apart. How to hide opens before the
first Monday and any night with a new tile ([night.md](night.md), Onboarding).

**Her panel is drawn by the renderer** (V4, #69; grid doc 7b): `drawHerLive` in `src/render/page/her.js`, from the
view in `src/render/herView.ts`. The webcam view is the game's own drawing, unchanged in design: `src/ui/door.ts`
draws it on a 296 × 532 canvas (exactly 2x the grid) that stays hidden, and every webcam frame comes down 2x in
linear light and is ordered-dithered as the redesign's stills were baked (`bake_her.py`): his room to the desk's
Graphite with a light dither, her side (the open doorway or the crack, the strip under the door, the daydream
bubble; `webcamSide()` says where) to the PC-98 set plus the desk's darks with a stronger one, the light under the
door a gold bar with a pale top row. It runs at 15 fps, a webcam's own rate, on the frames the battle skips; a click
or a hover on the panel shows at once. Clicks and tooltips come from the picture's hit regions; the door, the plan
and his head work as before, and a DOM stand-in over her note anchors its coach mark.

**The webcam view** (`src/ui/door.ts`, him in `src/ui/him.ts`; #36, #40). Laid out for 280 px and centred in the
296 px column; the walls and floor run on to the edges. The left panel is what the webcam on
top of his monitor sees (a small webcam sits on the monitor bezel so the framing reads). His room is dark:
black and grey walls, floor and door. The only warm light is hers: the gap under the door, the hallway in the
crack, her in the doorway. Him: centred at the bottom, a bust, so his hair stays just below the light gap. Your
door behind him, centred in the frame above him, at the same size as before (the perspective is faked by the
floor running toward the camera).
He never covers the doorway, the crack (the door's right edge), the light gap under the door or her toes. While
peeking he turns toward the door (the back of his head). The key screenshot is her in the doorway with him in
front, below her: both read at once.
- **His look** (#40): a silhouette, near black with a grey rim and a soft backlight, and glasses that catch the
  screen and shine white (with a soft bloom tinted by what is on the monitor: cool for the game, green-white for
  Excel). No eyes and no mouth: mysterious and stoic, the serious one in a comedy anime. The face only breaks
  for the embarrassing moments, and then it goes all the way (comedy anime emotes).
- **His face** (`src/systems/him.ts` rules, `src/ui/him.ts` art; #37, #38). Automatic, no emote button. Like
  the face in Doom's status bar, it shows what is going on without a meter. Reactions win over status.

  | Moment | His face | Stoic or emote |
  |---|---|---|
  | Nothing happening | Silhouette, shining glasses | Stoic |
  | She comes in | A wobbly mouth and a big sweat drop, head turned to her | Emote |
  | Pass / she leaves happy | A small exhale puff (lingers `HIS_RELIEF_SEC`) | Stoic |
  | Caught | Glasses become popping eyes, mouth wide open, sweat everywhere, before the jumpscare | Emote |
  | Cuddle ask, lean visit, good night | Glasses fog pink, blush lines, steam from his head | Emote |
  | Chat answers | Good: a grin. Meh: a short flat line. Rude: a smirk and a glint on his glasses | Small |
  | Snack offered / taken | The grin | Emote |
  | Epic or better drop (`HIS_GRIN_RARITY`) | A wide, slightly evil grin and a glint, for `HIS_GRIN_SEC` | Emote |
  | A new sound of her | His head and glasses turn to its side for `HIS_FLICK_SEC` (`ROOM_LOOK`: the living room left; the hallway, kitchen, bathroom and bedroom right, the sides the crack shows them on). Not with the headset on: that is what the headset costs | Stoic |
  | Tired (`TIRED_YAWN`+) | The glasses dim and sit lower; he yawns with the yawn (mouth wide) | Stoic / emote |
  | Microsleep (`TIRED_MICROSLEEP`+) | Nods off: glasses slide down his nose, eyes shut above them, head drops, "z" (seen while the lids close) | Emote |
  | Full Zone | Hands steepled in front of his face, a glint, a purple glow | Stoic |
  | Goblin Fuel boost | Jittery | Stoic |
  | Headset worn | On his head, a cyan strip on each cup (the Zone's colour) | Gear |

  Art: one head pose; the emotes and the glasses as layers on the silhouette; gear as separate layers, so a
  real-life upgrade (#4) is one more layer. `python3 test/scripts/him.py` shoots every row. Under Excel his lenses are
  grey-green (the desk's g6).
- **His gaming chair** (V4, #69; grid doc 7k; Paweł's reference, no logos): one tall back with a broad arched top and
  no separate headrest, bolsters whose piping runs from the top corners down and in, outer piping down the lower
  sides, a seam over the lumbar curving down to the sides. Black leather with a faint dither, grey piping, the top
  edge catching the screen: as dark as he is, his grey rim keeps him readable. The camera is close and the back
  reclines toward it, so it widens toward the frame's bottom and runs past it. He sits in it: it is drawn before
  him, and from his shoulders down the bolsters come forward over his shoulders' outer 4 px. It is drawn in whole
  grid px, so it survives the dither exactly. Away from the PC (making her tea) the chair stands empty.
- **His head is the headset button** (#49): click it (or press H). A small headset icon on the wall beside his head is
  always there, grey when off and cyan when on. Hover: a cyan ring and "Click: headset on (H)" under his head (never over
  the door). The tutorial's `headset` Lesson teaches it after her first visit that passes, unless you found the headset first.
- **The plan on the wall** (#35, #41): only the corner of a blue sheet taped to the wall shows, coming in from the
  left edge of the frame; that corner is the click area. Click it (the cursor
  turns to a magnifier) and it opens large over the panel: the same plan with the dashed line of sight and no
  marker for her, plus a line on which rooms are next to yours. The game keeps running. Close with ✕, Esc or a
  click outside.
- **Her UI** (PC-98, grid px): "Jessie" in Tiny5 16 px over the wall with a rose heart, her mood in a plum pill
  (happy moss, a bit grumpy gold, really upset crimson, asleep lilac). A plum band from y 266, **laid out for each stage**
  (stage layouts #488, 0.346.0, spec `claude/loot-night-stage-layouts.md` §3; Paweł 2026-12-18: no panel shows a hole where something is
  off tonight). Between nights rows come and go; **within a night nothing moves** (a row that goes is replaced in its place). From the top:
  the last-heard line (y 270: a note glyph, the sound in rose, the room and when in lilac; "?" when it is stale; cyan "Headset on. You hear
  nothing."; blank while she stands in the doorway); her note (y 279, a beige paper window down to 3 px above the stats card, lined paper:
  dotted tan rules every 8 px under her lines; amber dotted line for footsteps, crimson blinking for her at the door); the **stats card**,
  a sunken window (plum, a purple edge, void top and left, purple bottom and right) anchored 3 px above the panel's bottom, **one row per
  meter on tonight**, 10 px apart: Mood (five hearts), Caught (three eyes: lit white with a crimson iris once spent, a dim outline while
  free; a heart read as affection, the catches are her seeing you), Goodwill (Wednesday on: rose, marks at `GOODWILL_RAID` and
  `GOODWILL_FORGIVE`), Noise (Tuesday on: what she heard, a mark at `NOISE_SOON`, gold under it, danger crimson past it, blinking crimson
  and gold twice a second when full; N2, #446). Labels at x 8, values from x 48, bars 76 wide, numbers right-aligned at x 139. The card's
  top: 333 on Monday (two rows), 323 Tuesday, 313 from Wednesday, so the note is 51, 41 and 31 tall. **Asleep** the Noise row becomes
  **Waking** in its place (a lilac bar, a mark at `WAKE_TEXT`, the number; the `wake` tooltip) and her note reads ASLEEP: "She is asleep.
  Loud things can wake her.", past the mark (warn) "She is stirring. Keep it down."; on Monday, when nothing can wake her, there is no
  Waking row and the note reads "She is asleep. A quiet hour." (#489). The old pre-emptive buttons' slot (y 310) is gone: it had been
  empty since #57. Every row's hit covers the whole row. **The ear** (#452, `claude/loot-night-noise.md` §3b) sits on the Noise row at x 30, between the label and the bar: 0 to 3
  waves for how well she hears you right now (`earLevel` in `systems/noise.ts`, on the hearing multiplier the bar uses; `EAR_LEVELS` 0.6 and 1.5: 0 at m 0, 1 under 0.6, 2 under 1.5, else 3), lilac waves,
  crimson at 3, at 0 the ear alone with a lilac line across it; blank asleep; its own tooltip ("How well she hears you"). The ear's own colour is `EAR_COLOR`: lilac (Paweł's pick, 2026-12-18; plum, the spec's, vanishes on the stats' plum; beige was the alternative). At 1 and 2 waves the ear and the waves are both lilac; at 0 the strike is lilac on a lilac ear, so only its ends outside the outline show. Past the mark her note says SHE HEARD YOU "She'll come to
  check when she's done." (under a calm: "She heard you. She's busy for now."); full, on her way, SHE HEARD THAT "She dropped
  everything. She is coming." in place of the footsteps.
  Her windows grow from there: a chat question from y 270 with your three answers as moon pills (pink when pointed
  at); the snack run (SNACK RUN, the seconds, Take the plate) and the cuddle ask (CUDDLE, Come here, One sec, babe)
  as her window with pink answers; her answers' window grows up from 2 px above the stats card (so from Wednesday it covers about 18 px
  more of the webcam than the old fixed 329). **Rejected:** fixed slots across nights (#46; they left holes on the early nights).
  `python3 test/scripts/stage_stills.py` shoots every stage at x2 (test/shots/stages/).

**Tooltips** are written for a player who has never played an RPG (#222): a title (the thing's name), then what
clicking it does, what it costs (time on the night's clock, gold, Souls, Noise) and what that means, one short line
each, 2 to 5 lines. The game's own words stay (a **run**, **banked**, **unbanked**, Flow, Souls) and are explained
where they are used: "Unbanked: 45 (lost if the party dies)", "the portal banks them: yours for good", "4 minutes of
tonight" rather than "15 min", "skills are ready again 8% sooner" rather than "Cooldowns -8%"; a mark (Staggered,
Chilled, Judged, Taunted), Flow, Zone, Souls, Noise and Goodwill are explained in the tooltip that is about them. A
key goes in brackets when it is the way to do the thing, (Tab), (H), (G). No formulas and no "use it when" advice.
One string per tooltip, lines split by `\n`, a first line without a full stop is the title (`ui/tipText.ts`); the
texts that need the game's state are in `render/tips.ts` (gold, Souls, Flow, the town portal, the way down, buildings,
the town's services, blessings), the desk's in `deskTip`, hers in `herTip`, the curios' choices in `data/curios.ts`.
`python3 test/plaintips.py` hovers about 30 of them, prints them, and fails on a missing title or on words the game
doesn't use (trip, carried).
**Her Mood reads down** (#223): her panel's hearts are her Mood (the label says Mood, was Patience), 100 at five hearts,
a heart per 20, and every change says which way the hearts go: "Mood -10" when she is upset, "Mood +20" after a good
cuddle (`moodTxt`). The rules still count her anger up toward the plug (`n.mood`); only what the player reads flips.
Each takes the look of where the pointer is (grid doc 7k; `drawTips` in `main.ts`, `test/tips.py`): the desk's glass
on the desk (Goblin Fuel's with its key, + and - lines and the count in the drawer), Windows 98's pale yellow on the
PC's taskbar (the tabs, Sleep, the Witching Hour), her PC-98 paper on her panel and her windows (a name in plum when
the line has one, the line in brown), and the RPG's leather card in the game screen, drawn by the battle area or the
panel themselves (skills, heroes, plain lines). **A skill's tooltip docks at the top of the battle area** (#259),
over the band, centred on the hovered skill's column: next to the pointer it covered the fight (the bar is at the
bottom, so it opened above it). Rejected: below the bar (it would leave the monitor, over the taskbar and the phone,
and everything RPG is on the monitor). **A skill's tooltip is short** (#263, Paweł: the dark lines repeated the bright
one): the head is "Ward · X · 14 s cooldown" (the real cooldown now, every reduction in: `cooldownOf`; an ultimate
shows "40% charged" instead), then the bright line, then one short dark line only on the skill that leaves a mark
("Taunted enemy targets the caster.", `MARKS[].says`), and the autocast state once bought. Gone: the cooldown
explainer, the mark line on skills that cash a mark in (their bright line says it), and "Locked. Buy it in town"
(the slot shows its lock; the tutorial teaches the skill tree). Every look draws the title apart (Windows' in bold, underlined) and
leaves 2 px between lines, so a tooltip of four lines reads as four things. Items keep their DOM card: it compares stats and goes with the side
panel's item details. His head (the headset's button, from Tuesday) takes her panel's look like the rest of the
webcam (#103): "Headset" and what it does; there is no ring or label of its own. No element carries a browser
`title` (the OS tooltip is outside the look): buttons name themselves with `aria-label`.

## Decisions
- **Fresh saves for the playtest** (0.80, step 7, #58): the save key goes to `v3`, so a tester who played a build from
  the redesign starts on Monday too, and the old keys are cleared. The handoff's "Save key v2" was taken in 0.51 for
  the RPG's change, so `v2` saves hold states from before the week, Q4 and the battery. Rejected: keeping `v2` and
  migrating (a tester's old save would skip Monday's teaching); a version stamp checked on load (the same thing with
  more code).

- **Monitor first** (0.45, #49): the right RPG panel is gone and every RPG element lives on a bigger monitor, with a
  side panel inside the game screen (as in Loop Hero), so the game you hide is one thing on one screen, and Excel
  hides all of it. The left column grew to 296 px. Rejected: keeping the right panel (two places to look for the
  RPG, and the game on the monitor stayed small); a PC tower with a sensor screen and a second monitor (both
  smaller screens, more set dressing to read); one card for YOU and the feed (less room for the feed).
- **No top bar in the game** (0.45): floor, battle and Flow are glanced at, not read, so they became a quiet corner
  overlay and the side panel runs full height. Flow's step-up glow tells you it grew without a number to watch.
- **No cans, fridge or headset on the desk** (0.45): the Goblin Fuel button (G since 0.66) and his head (H) do their jobs, and the
  desk got room for a bigger phone and keyboard. The snack run's rule stays: the button turns into "Hide the cans"
  during the footsteps. Rejected: keeping the cans for the snack-run tell (the button carries it).
- **The desk is one picture, lit by the screen** (0.66, V3, #68): the desk, bezel, taskbar, keyboard, phone and
  both cards are drawn by the renderer as in the redesign's mockup, so the monitor's light falls on
  all of it and it reads as one room. Clicks come from the picture's hit regions; a DOM stand-in over the phone only
  anchors the coach mark. It draws at 15 fps in two halves on the frames the battle skips: a whole desk costs about
  7 ms, which at 20 fps on any frame dropped every third battle frame. Rejected: DOM cards and taskbar over a drawn
  desk (two looks, and the light cannot reach them); the old CSS 3D phone (it could not take the desk's light).
- **Her panel is the game's webcam, dithered live** (0.67, V4, #69): the redesign decided the webcam stays the
  prototype's, only dithered, and baked four stills from screenshots. The game does the same bake every webcam frame,
  so every state (her walking down the hallway, the crack you hold open, her in the doorway, the daydream) keeps its
  animation in the new look. Rejected: the four baked stills (no animation, and every new state would need a new
  bake); redrawing the room in the renderer (a second room to keep in step with the first, and the decision was to
  keep the prototype's). The chair is code, not a bake (decisions 2026-11-20), so it works in every state.
- **The webcam at 15 fps** (0.67): reading the webcam back and dithering it costs about 3 ms a frame on a slow
  machine; at 15 fps on the frames the battle skips it costs nothing you can see, and a webcam is choppy anyway.
  Rejected: 30 fps (dropped frames next to the desk's halves); dithering in sRGB on a downscaled copy (cheaper, but
  bright edges like his glasses' glow came out darker than the stills).
- **"Hold the door to peek" moved into the door's tooltip** (0.67): at grid size the handwritten hint on the door
  was unreadable. The tutorial's `peek` Lesson teaches peeking.
- **The drink key is G** (0.66; decisions 2026-11-19): G for Goblin, the keycap is drawn on the Drink button and the
  keyboard's G key lights up. M was for Monster. G was free (F is the Priest's ultimate, H the headset).
- **HP only on the sprites and the skill-bar portraits** (0.45): one value in one place; the party cards show what
  you decide gear with (level, power, the "!" when the bag has something for him).
- **Item windows over the party block, and they slow nothing** (0.46, #49): the fight used to slow to 30% while one
  was open, a crutch from when the bag sat in a separate panel and looking at it meant looking away; it also let you
  slow a boss fight on purpose. Now the window covers only the party and gear (its Equip buttons replace them), the
  bag stays clickable for the bag-full swap, and the battle stays in view. Rejected: the top right of the battle
  area (0.45; it covered the boss's cast bar); pausing the fight (gearing is meant to be part of the juggle).
- **Her desk visit covers the battle area only** (0.45): the side panel stays usable, as the right panel was.
- **Sizes on an even grid** (0.45): every layout number is even, so a 640 × 360 pixel-art version can scale by 2.
- **Whole-number scales only, letterboxed** (0.50, V1): a fractional scale smears the 1 px outlines and the dither.
  Rejected: a 960 × 540 grid for bigger text (no whole-number scale at 1440p or on the Steam Deck; decisions
  2026-11-20); filling the window at any scale (it was the old behaviour).
- **The whole picture in device pixels, drawn by us** (0.151, #229; a playtester's Windows laptop: smeared Tiny5,
  banding). k was already counted in device pixels; what wasn't was everything after it. The browser drew the ×2 DOM
  stage through a CSS `scale(k / dpr / 2)` with each canvas upscaled by `image-rendering: pixelated`, and at 125 %
  and 225 % display scaling with a letterbox its layers landed between device pixels and were resampled: about 60 % of
  grid pixels were not whole squares, at the right k. Now one canvas with a device-resolution backing store, filled by
  `drawImage` with smoothing off, on a whole device pixel and sized to itself (`test/scale.py`: exact at
  devicePixelRatio 1, 1.25, 1.5, 2, 2.25 and 3, windowed and full screen). A change of devicePixelRatio with no resize
  (another monitor, a browser's zoom) re-fits through a `matchMedia` resolution query, set up again after each change,
  and a check every frame (DevTools' ratio override fires no event at all).
  Rejected: a device-resolution backing store for each of the game's ~25 canvases (every draw site and the reads
  between canvases change, and the hidden ones cost memory at ×6); laying the DOM out in a `--px` unit instead of the
  transform (tried with CSS `zoom`, the same thing in one line: worse, each element snaps its own way); trusting
  `pixelated` at whole factors (that was the bug). The DOM stage keeps its one transform: it only takes the pointer
  now, and the pointer goes through the frame's own numbers. Chrome DevTools' device emulation is no test of this:
  it lays fractional ratios out unlike a real screen (`--force-device-scale-factor` does what Windows does).

- **Fixed slots under the webcam** (0.44, #46): the stats jumped up whenever the last-heard line or the
  "before" row hid (a catch, a visit), so your eye lost Patience exactly when it mattered. Every row now has a
  fixed slot; a long note is clamped to two lines, a visit note with replies uses the empty "before" slot.
  Rejected: moving the stats above the note (the note is the thing to read first); shrinking the webcam.

- **Her Mood counts down, like the hearts** (0.145, #223, Paweł: "+6 Mood will always read as good"). The toasts said
  "Mood +6" when she got angrier, because the rules count anger up. Now every change reads the way her hearts move
  ("Mood -6"), and the hearts are labelled Mood (they were Patience: two names for one meter). Rejected: another word
  for it (Paweł picked a subtractive Mood); turning the rules' number around (dozens of tuning values and tests for no
  change the player sees).
- **Tooltips in plain words** (0.144, #222; words settled in 0.145): Paweł, a long-time player, could not tell from the
  tooltips what "banked" or "run gold" meant, what the town portal cost or what Sleep did, so a new player had no
  chance. Every tooltip now has a title and says what clicking does, what it costs and what that means. 0.144 also
  swapped the game's words (a run became a "trip", banked "safe", unbanked "carried") in the toasts, the run card and
  the tutorial; Paweł reverted that in 0.145: players know what a run is, and the words were never the problem, the
  missing explanation was. So the words stay and each tooltip explains them ("30 g unbanked (lost on death)").
  Rejected: new words (confusing in context); a glossary page (players don't open it at the moment they wonder);
  longer tutorials (we can't assume players remember the terms, however much we teach first); keeping #43's rule of
  no prices and no control hints (it is what left Sleep and the portal unexplained; the limit of a few short lines
  stays, now with a title on top).
- **Tooltips trimmed to the crucial** (0.42, #43): they had grown to 8 to 12 lines (formulas, auto attacks, stat
  lines, prices, control hints, backfires, repeat rules) and covered the door, the skill bar or the bag. Now 2
  to 6 lines. Rejected: a "more info" key (one more thing to learn); smaller text (the pixel font is already at
  its smallest readable size).

- **Webcam view instead of the blueprint panel** (0.35): the blueprint's jobs moved out (the last sound to one
  line, peeking to the crack, the layout to the sheet on the wall), and the 190 px it took went to his face, so
  later his reactions and status (#37, #38) can show what the player's character feels. Rejected: keeping the
  blueprint smaller next to his face (two pictures fighting in 280 px); a separate face box under the door
  (the face and her in the doorway would not read as one scene).
- **A stoic silhouette, not a cartoon face** (0.37, #40, replaces the cel-shaded face of 0.35 to 0.36): the
  shining glasses make him mysterious and leave the jokes to the emotes, so an embarrassing moment lands
  harder. Centred at the bottom instead of low on the left: the eye goes to him first, and below the door he
  still never covers her. The dark grey room keeps her warm world the only colour. Rejected: the goofy
  full-colour face (every reaction felt equally loud); visible eyes behind the glasses (they break the
  mystery); a coloured hoodie (reads as a costume, not a silhouette).
- **His face reacts by itself** (0.36): no emote button, because the player's hands are busy and the face is
  for reading the moment, not for input. His reactions to her sounds stop under the headset, so the face also
  teaches what the headset costs. Rejected: a face that mirrors her Mood (her hearts already do that); a big
  expression set (six or so plus gear layers keeps the hand-made sprites in #5 cheap).
- **The door stays centred and at full size** (0.38, #41): her, the crack and her toes are what the panel is
  for, so the door keeps its size and sits in the middle, lined up with him. The plan only needs to be found
  and clicked, so just its corner shows at the left edge. Rejected: the door moved right to fit a whole plan
  sheet on the wall (0.35 to 0.37: an off-centre frame for a picture you only open).
- **The shower panel became his daydream** (0.35): it lived over the map. Now, while she showers and you can
  hear it, a thought bubble rises from his head with the frosted cabin. It hides when peeking, during visits and
  when she moves, so it never covers the crack or her. Rejected: dropping it (the crack already shows a frosted
  shape, but small); showing it on the plan overlay (the plan must stay a plain map).

- **The door gets the most space in the left column**: it is where the eye candy and the threat live.
- **The feed is a card on the desk** (0.45, #49; was an MMO chat window with tabs in the right panel): game messages
  never go over the monitor, which would hide the game. Tags replaced the tabs: one column to read, whose line it is at
  a glance. Rejected: tabs (nobody switched them); a header (space for one more line).
- **Three flavours** (playtest 4): mixing RPG and real-life styles made it unclear what belonged where.
- **Code-drawn placeholders** keep iteration fast; final sprites replace them later without logic changes.
- **Audio sources (0.33):** Kenney CC0 recordings where one exists, seeded synthesis baked to files for the rest.
  Rejected:
  - Generated tones at runtime: they undersold the listening game.
  - Only recordings: none of the reachable CC0 packs has a TV, a kettle, a shower, a dog or a phone on a desk.
  - Waiting for hand-recorded files: kept open through `own/` instead.
- **MP3, not Ogg or Opus:** every browser decodes it, older Safari included. The cost is encoder padding, which the
  loop pad absorbs.
- **The RPG sounds like its console** (#155, Paweł 2026-11-28: the prototype's blips no longer fit the 32-bit look;
  "PS1 fidelity, more detailed, more crunchy"): every RPG sound through the launch's console chain, each action its
  own, each kind its own fall and each boss its own. Her real sounds still stand apart: clean and full-band, where the
  RPG's are 22,050 Hz, ADPCM-grained and driven. Rejected:
  - Keeping the chiptune blips (the first version's call: "a game on a monitor"): they belonged to the prototype's
    8-bit look, not to iron angels.
  - Clean modern recordings: too hi-fi for the look, and they would blur into her sounds.
  - One death sound for all, or one per size: Paweł asked for each kind and each boss.
  - A random variant per death or per blow from game logic: the sims must stay byte for byte; the variant follows the
    corpse's id, the blows' variants are picked in the audio only.
  - Real-life cues standing in for RPG moves (the apartment latch on Hook and the summon, the desk slam on SMASH,
    EXECUTE and Shove): they told the wrong story.
- **Battle sounds have weight, and nothing in battle rings** (0.108.0, #157; Paweł on 0.107.0: "like empty pots or
  porcelain on porcelain, no weight, too tiny"). The first pass built the blows and the falls from Kenney's light
  metal, tin and plate recordings and from synthesised iron left to ring, with little low end: measured, 90 to 100% of
  a blow's tail above 400 Hz sat in a few tones (a pan's ring). Now every blow is a body hit with a fast-falling
  thump, a dense crunch and a short edge, balanced by band; pieces land as thuds and grit; iron is struck and stopped.
  Rejected:
  - Iron that rings (bars, bowls, cracked bells): it reads as kitchenware, not as a fight.
  - A thump that is mostly sub-bass (the first try at weight: 90% of the energy under 120 Hz): laptop speakers and most
    headphones barely play it, so it sounds small again; the weight sits at 80 to 200 Hz with the crunch above it.
  - More reverb for size: on short hits the console's combs ring too.
- **Size:** the build grows to 928 KB, still one file that loads instantly. Lower bitrates were not worth it:
  through-wall sounds are already 32 kbps. With the RPG's own sounds (#155, 95 cues) and the launch's music it is about
  4.7 MB; the RPG's files are 22,050 Hz at 40 kbps (their console holds nothing above 11 kHz). The three music loops
  (#159, #162) add 1.3 MB (22,050 Hz stereo at 48 kbps), Excel's (#164, #168) 0.5 MB (32,000 Hz stereo at 48 kbps), the
  Vault's three stems and its drop (#246) 1.6 MB (22,050 Hz stereo at 64 kbps): about 8.6 MB.
- **Her sound goes by the door, not the room** (0.109.0, #158; Paweł): with every room at its own volume and dullness,
  you could tell where she was by how loud she was, which made listening too easy; and next door she overpowered
  everything. Now the shut door muffles all of her alike and a peek opens it up: listening tells you what she is
  doing, a peek tells you clearly. Rejected: keeping a softer distance (it is still a loudness map); muffling only
  her loops (her steps and calls would cut through and give the room away); the dog and your door's sounds through
  her door (they are in your room).
- **The TV through a TV speaker** (0.109.0, #158): a full-range TV over the walls was the loudest, clearest thing in
  the flat and grated over time. Baked through a small set's speaker and its compressor, and lower.
- **Hits with crunch, skills that answer, a sound for every click** (0.126.0, #192; Paweł: "I click the skill and it
  feels like nothing happens", "no crunch, no HIT FEEL", "every AOJ UI interaction should have its own crunchy
  sound"). Measured first: the blows sat about 15 dB under the music in play (0.107's "quiet, under everything" and
  0.110's -7 dB on every effect), the skills about 9, Mend 20, the UI's tick 40, and the blows' crunch stopped at
  3 kHz under a sub-heavy thump. So: the blows up to the music's level and re-baked with a crack, the skills and crits
  over it, the music stepping back in a fight and dipping under the big moments, a press sound, a UI family; and on
  screen the hit feel (dungeon.md). Rejected: louder files alone (the loudness matching would hand the gain to the
  sub); raising the music's bus instead (it sits over her through the door); leaving the console chain for clean hits
  (they'd sound like another machine, #161). This reverses part of the decision below.
- **The effects under the music, one source** (0.110.0, #161; Paweł: "the AOJ sound effects are too loud compared to
  music ... sound like they come from one source"). With the music raised in #160 the blows still landed 2 to 5 dB
  over it, every second, and the two sounded like separate things, clean effects over a lofi record. Now they share
  one bus, one top and one glue compressor, and the effects sit about 7 dB lower. Rejected:
  - Raising the music again: it would sit over her through the door, and listening is the stealth.
  - Ducking the music under each blow (sidechain): with a blow a second the music would pump all fight.
  - A low-pass as heavy as the music's own lofi master on the effects: the crunch that gives the blows their weight
    (#157) lives at 2 to 5 kHz; only the top over 9.5 kHz goes.
  - Turning every effect down alike: the audio-first cues (the legendary, a hero down, the goblin) must still cut
    through, so their `MIX` came up by the same 7 dB.
- **Ravenhold sad but hopeful, the Crypt a battle theme** (0.110.0, #162; Paweł). The first Ravenhold was a pleasant
  rainy Dorian loop with nothing behind it; the town has been judged and still stands, so it is now a JRPG town after
  something bad: warm major chords turning to the minor iv, a lonely music box, a hopeful lift in the middle. The first
  Crypt (60 BPM, Phrygian, an organ drone) was the right dark but too sedated for the tune heard most; now it moves
  (96 BPM, a driving ostinato and a breakbeat) without getting aggressive. Rejected: a full battle theme in the crypt
  (crashes, brass stabs, a hard beat: tiring over a night, and it would steal Judgment's place); a minor-key town (all
  sad, no hope).
- **Excel in front shuts the RPG's sound** (0.111.0, #164; Paweł: "the AOJ should be muted and the 80's corporate
  funk should play quietly in the back"). Hiding in Excel now hides the game's sound too, so what happens down there
  is felt, not heard; the taskbar's blink (#165) is the only word from it. A consequence: the audio-first cues (the
  legendary, the full bag, the goblin, a hero down) no longer reach you in Excel; they still speak when you look at
  her, the door or the phone. Rejected:
  - Keeping the audio-first cues through Excel: Paweł asked for the RPG muted, and the point is the dread of not
    knowing.
  - Stopping the RPG's music in Excel and restarting it on return: a game minimised plays on; muted, it comes back
    mid-phrase.
  - Restarting Excel's track at every switch: the intro over and over; it picks up where it was left.
  - Excel's track through the RPG's console chain: it is the PC's sound, not the game's.
- **Excel's music is the corporate lounge: downtempo electronic, not hold music** (0.141.0 to 0.141.2, #216; Paweł,
  2026-11-30: the business theme "sounds too much like our AOJ music, needs to change to sound like a corporate job,
  noticeably different than AOJ music, so player feels the change to clinical corporate job from the videogame"; on
  0.141.0 at 120 BPM: "slow the excel music way down, it has to be down tempo, it's too energetic"; on 0.141.1 at 80
  BPM: "now it sounds like retro jRPG town music"). Three lessons. The hold music shared the Crypt's bones (its
  tempo, a lead tune over a beat, a hall's echo); heard quietly behind Excel, the bones are what carry. 0.141.0's
  four on the floor was the first that read as not a game, but was too energetic. 0.141.1 slowed it and took the beat
  out of two thirds of it, and a diatonic progression arpeggiated with no beat is what a JRPG town theme is. So: the
  clean, straight electronic beat stays the whole way (it is what says "produced track", not "game"), and nothing a
  town theme is made of goes in: no tune, no arpeggio, no piano, no bells or mallets, no cadence; a two-chord vamp
  (F Lydian: Fmaj9, Em9), chord stabs through a filter, a sub, a ducking pad, at 84 BPM. Approved (Paweł, 2026-11-30,
  on 0.141.2), with what were my calls: the lounge as the corporate reference (the lobby, the slide under the numbers); the vamp; snaps, not claps (softer);
  84 BPM (between the town's 72 and the Crypt's 96, with none of their instruments); the level (as played, `MIX`
  0.14). Rejected: 0.141.0's 120 BPM with four on the floor, a sixteenth pluck, a pumping pad and a riser (too
  energetic); 0.141.1's pluck arpeggio over I-V-vi-IV with the beat in a third of it (a JRPG town); a marimba or a
  glockenspiel (mallets and bells are the town's music box, #204's lesson); a lead tune (the shared bone); swing,
  dust or human timing (Age of Judgment's lofi beat).
- **Excel's music is 90s office hold music, not mall wave** (0.134.0, #204; Paweł on the mall wave: it sounds too much
  like Age of Judgment's music, an RPG town, not a corporate job). The mall wave had the town's ingredients: a string
  pad, a vibraphone carrying the tune (a bell, the music box's cousin), a breathy flute, a big hall, a slow tempo. The
  office's are the ones nobody would put in a fantasy town: a DX electric piano, a clean chorused electric guitar, a
  synth bass in eighths, a drum machine, a small dry room, bright major pop chords. It keeps what Paweł asked of the
  funk's replacement: light on drums, synthy, background music for office work (96 BPM, between the funk's 112 and the
  mall wave's 72). My calls, for Paweł's review: hold music as the corporate reference (the PC is a Windows 98 office
  PC), the guitar on the tune, the level (the same as played: `MIX` 0.14 to 0.13 for a file 0.7 LU louder). Rejected:
  glockenspiel, marimba or ukulele (today's corporate stock music, but bells and mallets read as the town again); a
  saxophone lead (smooth jazz turns it into a lounge); keeping the mall wave's hall (the space was half of its fantasy).
- **Excel's music is mall wave, not funk** (0.112.0, #168; Paweł on 0.111.0's 80s corporate funk: "way slower, very
  light on drums, synthy, mall wave like, almost elevator music; something to be in the background while you do
  office work"). The funk (F major, 112 BPM, slap bass, funk guitar, brass stabs, a gated snare) asked for attention;
  hiding in Excel wants the opposite. Rejected: slowing the funk down (its parts are busy by nature); dropping the
  drums altogether (a whisper of a beat keeps it from turning into a drone); mall crowd murmur under it (mallsoft's
  trademark, but voices in the background would blur into hers).
- **The music has its own off switch, the tray's speaker** (0.112.0, #167; Paweł): the game with its sounds and no
  music. One switch for both tracks, as Windows' tray speaker was one for the whole PC. Kept as the player's own
  setting, not with the progress: a new game keeps it. Rejected: a slider (more than asked; the game's levels are
  set together); muting the effects too (that is the PC's volume, not the music).
- **The game asks for you with a blink** (0.111.0, #165; Paweł): when it chooses for you while Excel is in front, its
  taskbar button blinks three times (0.4 s on, 0.4 s off) and stops, as Windows apps do. The choices: the path when
  nobody picked, a curio (the loud way or walked past), a boss pulled. Rejected: every pack pulled without you (one
  every 15 s or so: a blink that never means anything); a sound with it (the RPG is muted; Windows' flash is silent);
  the trouble flash in its place (it stays: while the party is low or a hero is down the button keeps flashing).
- **Ravenhold from the town's first frame** (0.111.0, #166; Paweł): it waited for the boys' chat and the How-to cards
  to close, so the first Monday's town came in silent after the launch's theme. Now it comes in with the town.
- **The melody inside the band** (0.110.1, #163; Paweł on 0.110.0: "the melody instruments overpower the tracks").
  Measured on the stems, the flute stood about 14 dB over the rest in both tracks; now about 4. Rejected:
  - Lowering the flute's velocity in the score: the console's samples change colour with velocity, and the box, the
    answers and the doubling would need their own passes; a bus moves the melody as one.
  - Compressing the whole track to tame the melody: it squashes the beat and the band's swells with it.
  - Levelling the new files by A-weighting: it undercounts the band's low end, and the tracks came out 2 to 3.6 dB
    louder than 0.110.0's; LUFS keeps them where they were.
- **Music in play: the King's Field revival** (0.109.0, #159; Paweł). The console's own instruments keep it in the
  world and the launch's family; the lofi beat and master give it the revival's warmth. It sits under her sounds
  because the stealth is listening. Rejected: one track for the whole RPG (town, crypt and a boss want different
  moods); a full mix at the effects' level (it would mask her steps); a modern clean orchestra (out of the console's
  look).

## Planned

- Hand-made pixel sprites for all characters and the dungeon: #5.
- Background music: #32 (must stay under her sounds and duck at the door).
