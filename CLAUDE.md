# Loot Night: working rules

A browser game heading for a Steam release (it started as a birthday gift): a loot-heavy idle RPG on the monitor while the player hides it from his girlfriend
(stealth layer), mom, boss, dog and tiredness. Vite + TypeScript, built to one self-contained `dist/index.html`.

## Where things are

| What | Where |
|---|---|
| Every number (timings, odds, costs, damage) | `src/config/tuning.ts` (never hard-code a balance number elsewhere) |
| Build version | `src/config/version.ts` |
| Game state types + new-game state | `src/core/state.ts` |
| Rules (no drawing) | `src/systems/*.ts` |
| Drawing + DOM | `src/ui/*.ts`, `src/style.css`, `src/ios.css` |
| The redesign's renderer (the mockup page's code, 640 × 360 grid) | `src/render/` (game talks to it through `PK` in `facade.js`) |
| The scene frame (the opener's look; every cutscene reuses it: picture, when card, her card, dialogue, menu) | `src/render/page/sceneframe.js`, its data `src/render/sceneFrameView.ts`, the opener's view `src/render/prologueView.ts` |
| Content tables (enemies, items, lines) | `src/data/*.ts` (the party's lines: `docs/design/party-lines.md` is the source, `src/data/party.gen.ts` is generated from it) |
| Text (no browser text: baked 1-bit atlases, `drawText`) | `src/text/atlas.ts`, baked by `tools/fonts/bake.py` into `src/assets/glyphs/` and `src/text/glyphs.gen.ts` |
| The scenes that wait for a night (dev panel only; not in a release build, vite.config.ts leaves them out) | `src/hands/` (rules, view), `src/render/hands/` (drawing), `src/assets/hands/`, numbers `HANDS` in `tuning.ts` |
| Sounds | files `src/assets/sfx/` (baked by `tools/sfx/make.py`; your own in `own/` win), mix `src/data/sounds.ts` |
| Design bible (one file per system) | `docs/design/` (start at `README.md`) |
| Reference pictures still in use (the title's stills for `test/title.py`, the Halsky Labs card's grid `halsky-labs-mark.txt`; the old logo's source PNG) | `docs/ref/` |
| How the title's picture is made (the bake and its outputs) | `tools/title/` |
| Old design handoffs (mockups, the redesign's and v2's page code, stills, palettes, Q4's reference) | archived in the git tag `design-archive-0.158`, not in the tree: `git show design-archive-0.158:design/q4/page/q4r.js`. Comments cite them as `design-archive-0.158:design/...` |
| Tests | `test/` (see below) |

## Commands

    npm install
    npm run dev                      # play locally
    npm run build                    # single-file dist/index.html
    npm run build:release            # the release build: the testers' tools (Skip intro) off
    npx tsc                          # type check (must be clean)
    npm test                         # every rule test (test/*.ts); CI runs it before each playtest build
    npx tsx test/sim.ts good         # headless bot plays one night, prints a JSON summary
    npx tsx test/sim.ts idle         # bot that never hides (should get caught)
    NOCARDS=1 npx tsx test/sim.ts good  # the good bot without the run picks' cards (it takes them from Tuesday; the idle bot never)
    npx tsx test/alttab.ts           # alt-tab timing acceptance test
    npx tsx tools/party-lines-check/check.ts  # the party's line pool: counts, FAILS on a cap, em dash, banned term, Lance capital (#248)
    python3 tools/party-lines/gen.py # rebuild src/data/party.gen.ts after editing docs/design/party-lines.md
    npx tsx test/party.ts            # the party's voices: the pool's check, decks, 15 min no-repeat, gaps, threads (#248)
    npx tsx test/lines.ts            # who can know it, is it true when it plays (#551): each trigger in the wrong state (nothing) and the right one, no boys' line names what she does, a seeded week of Billy's line (DARK=1 test/sim.ts)
    python3 test/scripts/lines_stills.py [2 3] [--only=chat,texts,...]  # those lines and what Jessie knows (#552) where the game shows them, in Chrome at x2 and x3 (test/shots/lines/; about 5 min a scale)
    npx tsx test/atlas.ts            # text atlas: PNG = JSON = the game's bits, layout rules, the browser's widths (#247)
    npx tsx test/autopilot.ts        # reckless autopilot: present vs 40 s away (wipes, party HP)
    npx tsx test/towntime.ts         # time stands still in town (#644): ten minutes of looking, an evening of typing from town, macros, she sets out first, everything under way or not, nothing hangs, the words
    python3 test/towntime.py [2 3]   # the same in Chrome (and Firefox) with the real mouse: the clock's digits and tooltip, Monday without Excel, her loops, Gamble and Reroll's minutes; stills test/shots/towntime/
    npx tsx test/bagfull.ts          # a full bag the player can see (#477): the row's entry on and off with the spec's words, every bag kind counts, a refused take keeps the drop and flies "Bag full", the log's fullSec, leftFull and refused
    npx tsx test/weekstars.ts        # the scene frame's week strip (#539): each night's stars this week, a reload, an unplugged night and its replay, week two, an old save
    npx tsx test/itemtips.ts         # the item tooltips' words (#599): every slot, rarity, special, legendary and set, a map, the feather, the shard: every character is in its face, "Power N"
    python3 test/bagfull.py          # the full bag in Chrome at x2 and x3: the row, its tooltip, the fly-up from a real click and Space, the floor map, the Merchant's gold dot in town; stills test/shots/bagfull/
    python3 test/saybubble.py        # her bubble's tail in Chrome: at her head in every doorway pose, both fakeouts, the drop beat, the walk away and through the crack, her eyes clear; the door shut, the tail fading into the wood; the box holds through a pose change; stills test/shots/saybubble_sheet.png
    python3 test/watchher.py         # watching her (H1, H2) in Chrome at x2 and x3: the real Tab's lag 1.5 s both ways, a near walk (kitchen, living room, hallway) skips the far stage, a far one doesn't, the dev toggle, a near fake-out
    python3 test/herstages.py        # her activities in stages (H3) in Chrome: every activity's stages in order, each stage's loop and one-shot in the sound log, the end cues (the kettle's tea and cocoa, the phone's two lines), the shut door's low-pass
    python3 tools/art/key_green.py <jpgs> <out>  # a green-screen batch keyed to cutouts (batch 5) before her_lean_pass.py
    python3 test/leanflat.py [html]  # the lean as a search (#579) in Chrome at x2 and x3, the real mouse: opens on the middle wall, a quick swipe doesn't find her, the scroll's speed, every activity, tell and spotted in the slit, the bar only while he sees her, shut doors, Monday's first lean; [html] another build (a release)
    npx tsx test/hallcrack.ts        # the hallway crack (#593): seen at the door from every way she can be in the hallway: nothing charged, one check, Tab at once passes; the goodnight and her tease untouched (REPORT=1: the table only)
    python3 test/hallcrack.py        # the same in Chrome at x2 and x3 with the real mouse and the real Tab
    python3 test/scripts/crack_stills.py [html] [tag]  # the crack on the flat hallway (#612) in Chrome at x2: her walking by, at the door, caught, in each room, three widths, and the open doorway; sheet test/shots/crack/
    npx tsx test/scripts/stare.ts    # how long he can watch her in the lean before she spots him: holding on, letting go and back in, looking off her (#586)
    python3 test/leanstare.py        # the same in Chrome with the real door: every activity, on her and a little off her, she always spots him
    python3 test/scripts/leanflat_stills.py [2 3] [--only=bath,kitchen]  # every lean picture 1:1 against its PNG, and a sheet (test/shots/leanflat/)
    python3 test/leancost.py         # the lean's cost (H4) in Chrome at x2 and x3, the real mouse on the door: the slit opening's creak into her Noise bar from Tuesday (a chip at the door), none in the turn or on Monday; spotted: her line, her walk (near), her spotted door line, no Goodwill; stills test/shots/leancost/
    python3 test/herwear.py          # she leaves in what she wore (#569) in Chrome at x2 and x3: every kind of visit from every room, the door and the walk-away in one outfit; a snack run from the kitchen at 22:00; a cuddle ask after a shower; the tank top after yoga, the mask or woken, caught and believed (#594); the couch fakeout from a real lean to the door; sheets test/shots/herwear/
    LEAN=careless LEANHOLD=12 npx tsx test/sim.ts good  # the good bot also leans in to watch her (careless: ignores her tell; watch: lets go at it; LEANEVERY s apart): leanBouts, leanSpots in its JSON
    npx tsx test/stages.ts           # every panel at every stage (#488, #489): her stats card's rows and top by night and asleep, her notes, nothing fills her waking bar on Monday, the answers' bottom, skill-bar sockets and their silent keys, the desk's dead keys, two nights played with nothing moving
    python3 test/scripts/stage_stills.py [stage...]  # her panel, the skill bar and the desk at every stage at x2 (Monday sockets, a hero down, the bar blocked, asleep, a Wednesday chat): test/shots/stages/
    python3 test/scripts/stage_audit.py  # the gated views at each stage at x2 (Monday's allowance taskbar, the town's tabs, the floor map, the phone's home and Messages): test/shots/stages/audit_*
    npx tsx test/noise.ts            # Noise she heard (#445): her hearing, the drain, empty at the door, the marks, calms, asleep, the turn
    python3 test/noisechips.py       # Noise chips and his shout in Chrome (#447): each anchor, the bubble, its chip, +0 lilac, never over her, her 16 only
    python3 test/ear.py              # the ear on her Noise row in Chrome (#452): 0 to 3 waves at each of her activities, the colours, blank asleep, the tooltip's words, the hit over the row's; stills of the colour pick (test/shots/ear/)
    python3 test/noisepip.py         # the buzz's Noise chip on a text bubble's header row (#533) in Chrome at x2 and x3: on the name's line, over plain fill only, with her timer chip, two digits, 96 px; stills test/shots/pip/
    python3 test/noisepanel.py       # her panel's Noise row in Chrome (#446): gold, the mark, crimson, the blink, the note's texts, blank asleep, the tooltip
    npx tsx test/pour.ts             # Goblin Fuel drink (test/gfdrink.py in Chrome also checks the see-through mouth and that the mouth's liquid stays in the gap, #408): every bot close and high against the 60%/85% marks; #416: a skilled hand pours the whole can in one go, about 80% in 12 to 16 s, no cough; holding Space under HALF; pouring in bursts 75% or more; no bot that just tilts reaches FULL; the Trick score
    python3 test/scripts/gf_pause.py # pour and pause (#414, #416) in Chrome: a skilled pour in one go, one in bursts, one holding Space, a GIF each (test/shots/gf/pause_*)
    npx tsx test/pourSound.ts        # the drink's sounds (#404): a careful and a held pour's cues, one glug per surge, a gulp per mouthful at a steady tempo (no faster than a mouthful at the swallow rate), the bar steps on gulps, the fizz
    python3 test/fuelsound.py        # the drink's sounds in Chrome: two real pours, the game's sound log against the rules' counts, a clip of each with its sound (docs/review/goblin-fuel/pour_sound_*.mp4)
    python3 test/fuelfound.py        # Goblin Fuel's found sounds (#428) in Chrome: two whole breaks (careful, Space held), the can on the desk and the can opening at their moments, a cough sound per cough, his ahh once at HALF or more at the jaw's close, never on a cough, not cut by the step, the music's dip; the clip docs/review/goblin-fuel/found_sounds_break.mp4
    python3 test/fuelmusic.py        # Goblin Fuel's music (#409) in Chrome, the page's output recorded: a whole try (each tier's stinger once with the loop 6 dB down, the jingle's silent beat silent, the seam, AGAIN), a night (the RPG's music held, her steps duck 12 dB, the speaker); the clip docs/review/goblin-fuel/fuel_music_try_short.mp4; the try-out from the title's can (#418): the title theme held silent under it, back after the jingle, at the card and after BACK, no click
    python3 test/scripts/gf_throat.py  # into the throat (#408): close, high, onto his jaw, the empty open mouth; stills x2 and x3 and a GIF each, the renderer's mouth numbers (test/shots/gf/throat_*)
    python3 test/scripts/gf_cup.py   # the mouth as a cup (#413, the brim at his jaw's tip #415): stills x2 and x3 of the empty mouth, low, half and full, a real pour over the brim, the film on his jaw, the closing mouth (no tongue); a GIF holding Space (test/shots/gf/cup_*)
    python3 test/scripts/gf_rope.py  # the drink's rope in Chrome: close, high and from the scene's edge, stills x2 and x3 and a GIF each (test/shots/gf/rope_*)
    npx tsx test/rooms.ts            # floors of rooms (#453): fights by act, elite never first, stops distinct, boss floors, the first floor, a card's feature
    python3 test/scripts/pips_stills.py  # the corner's room pips at x2 and x3 (test/shots/rooms/)
    python3 test/scripts/fuelpips_stills.py  # Goblin Fuel's rooms on the pips (F1, #483): the rush's acid frames, the crash's crimson, the "+N" carry, the dashed preview on the real Drink button, x2 and x3 (test/shots/fuelpips/)
    npx tsx test/bashfirst.ts        # Bash first (B1, #492): Bash skill 1 from Monday, Taunt the unlock, the tree's branches, a 0.350.0 save loads with nothing moved, Rally Cry, the meet line and the wind-up's answer; the picture at the contact (#558): the number, STAGGERED, the HP and a killed enemy's fall wait for it, the shield reaches front, back, boss and flyer; a mark's word said once, the number clear of the tags on every figure (#559, #564)
    python3 test/scripts/bash_gifs.py [pack kill guardian smash bat ...]  # Bash's feel (#558) in Chrome, the real key 1: a Monday pack, a killing blow, a shielded Guardian at the back, breaking the Smash, Dutch third and fourth in line, several targets, flyers, every boss: GIFs at x2, real time and 1/4, a sheet of the key frames, every pixel on the canvas palette (test/shots/bash/)
    python3 test/scripts/bashsound.py [label] [html]  # Bash's sound in the game's own mix (#562), Chrome's output recorded with the music on: dB over a sword blow, the fight and the music, for good speakers and a laptop's; fails under 7 dB over a blow or if it clips; a clip each of Monday and the full party (test/shots/bash/)
    KTRACK=1 npx tsx test/sim.ts good  # the Knight tracker (#377, rebuilt B1): each normal and boss encounter's first hero down, Taunt cast, cleared ("kenc" in the JSON)
    npx tsx test/kcliff.ts           # the Knight's cliff (#377) through the battle loop: K1 the spread after a fall; K2 Hanging on (pips, the penalty, healed out, the heavy moves) and its two rules (one save a hero a fight with Two Hands, the charge back only at 25%); K4 the fight turns (FLEE lit), a Flee in the middle of a fight
    python3 test/scripts/kcliff_stills.py  # Hanging on in Chrome (K2): Dutch with 2 pips and none at x2 and x3, a GIF of real hits breaking both pips and downing him (test/shots/kcliff/)
    python3 test/scripts/kflee_stills.py  # FLEE lit gold when a fight turns (K4, #531) in Chrome: stone, lit, won, a boss fight (never lit), x2 and x3; a GIF of the turn (the blink drawn on the game's clock), every pixel on the palette (test/shots/kflee/)
    NOTURNFLEE=1 npx tsx test/sim.ts good  # the good bot without K4's flee at the turn (the measure's before)
    python3 test/scripts/kcliff.py <label> '<TUNE json>' [--sets ..] [--seeds noskill=1-24] [--env K=V] [--json]  # the Knight's cliff tables (#377, §R5): cleared after the first fall, wipes a night, Dutch first without Taunt, the reading time (the turn to the second fall), Hanging on's seconds and ends
    npx tsx test/fuel.ts             # Goblin Fuel's rush and bill (F2, #484): rooms tick in the dungeon only, chained bills add, the night's multiplier, the 4th can faints, a boss fight pauses it (RUSH_ON_BOSSES), swings fit the gap
    python3 test/scripts/fuelrush_stills.py  # the same fight with no rush, x1.5 and x2 (a GIF at x2), the status row's rush and crash tooltips at x2 and x3 (test/shots/fuelrush/)
    python3 test/scripts/fuelrush_gif.py  # the rush and the crash on screen (F5): a GIF at x2 of a fight with him in the webcam, stills rush_x2 and crash_x2 (test/shots/fuelrush/)
    python3 test/scripts/rushsound.py  # the fight's sound in a rush: cues a second, the most of one at once, the output's peak (no voice cap needed at x2)
    FUELBOT=boss npx tsx test/sim.ts good  # the good bot also drinks before a boss floor (tired: at Tired 50+, the default; none); RUSHMULT=1.5 the rush's speed
    MODE=boss SNAP5=1 BOSS_FLOORS=5,10 SNAPS=/tmp/snap1.json,... npx tsx test/scripts/cardbench.ts 60 rush,rush1.5  # a boss from full health with a rush at x2 and x1.5 (RUSHBOSS=0: as RUSH_ON_BOSSES false)
    npx tsx test/flee.ts             # Flee (#454) and the Halo Shard (#455): what is left behind, what comes home, the grace period, the guard, the shard, its drops
    python3 test/flee.py             # Flee in Chrome at x2 and x3: the plate, the window's variants, real clicks, Esc as STAY, a real Flee, dimmed in a boss fight
    python3 test/scripts/dark_stills.py  # the dark by depth (#456): floors 1 to 6 at x2 and x3 (test/shots/dark/)
    npx tsx test/routes.ts           # route choice: every feature and condition, the away pick (never a map)
    npx tsx test/positions.ts        # marching order and Hixx: front and back (#318), swaps, Hook and Shove, EXECUTE by position
    npx tsx test/scripts/zonebench.ts [n]  # a controlled fight bench for the default order (runs in an older tree too: compare)
    npx tsx test/keepworn.ts         # a wipe keeps the worn gear, loses the bag (#504): the stake, the hold, take-offs unbanked again (#509), dawn, Flee
    npx tsx test/runend.ts           # a night's end mid-run: Sleep banks, dawn and unplugged lose it, the warnings
    npx tsx test/loot.ts             # loot rules: affix lines, legendaries and sets (every rule)
    npx tsx test/ascendant.ts        # the Ascendant tier (E1, #534): never rolled, 1.5x the best legendary, kept for good, the ultimate at every fight's start, each weapon's skill rule
    python3 test/scripts/asc_stills.py  # the tier's look in Chrome at x2 and x3: the beam, the cells and glint, the cards under the real mouse (test/shots/asc/)
    npx tsx test/eclipse.ts          # the Eclipse (E2, #535): its clock (21:30, 00:00, 01:00), Sunday of week one only, rares x1.5 from the commons, no visit checks or catches, her Mood one short of the plug; totality (E3): the Eclipsed once, the Reliquary taken, banked, lost, opened
    python3 test/scripts/ecl_stills.py  # the band, the rim, totality in Chrome at x2 and x3 (test/shots/ecl/)
    python3 test/scripts/ecl_total.py  # totality (E3, #536) in Chrome at x2 and x3: the Eclipsed, his SMASH, the Reliquary, its window over the town and the morning by real clicks (test/shots/ecl/)
    npx tsx test/beat.ts             # the drop beat (E4, #537): both rings, every outcome, a ring let go waits, a call or her asleep, the Sweet star locked
    python3 test/scripts/ecl_beat.py # the drop beat in Chrome at x2 and x3: a real Space and a real mouse, the three outcomes, the event picture and its one click, the two stems on one clock (test/shots/ecl/)
    python3 tools/art/eclipse_pass.py <folder>  # the Eclipse's six AI pictures: four doorway sprites on one origin, her walk away, the event picture's 32 colours
    npx tsx test/eclipsedress.ts     # the dressing and the week's teasers (E5, E6): the login plate's stages, the moon, the boys' exchange a night, their screenshots kept and unread, the strangers' lines by night, the game's dice untouched
    npx tsx test/scripts/eventlines.ts [seeds]  # the strangers' Eclipse lines (#549) with a walking crowd: minutes of town till one comes again, till all are said, their share, by night and Sunday window
    python3 test/scripts/ecl_tease.py [2 3] [--only=chat,plate,moon,app,note]  # the teasers in Chrome (E6, #547): each night's chat, its screenshot opened by a real click and shut by Esc, the plate, the seven moons, the phone's gold dot, Saturday's note; stills test/shots/tease/
    python3 test/scripts/ecl_dress.py  # the dressing in Chrome at x2 and x3: the login Monday, Saturday, Sunday and week two, the loading, the town on Saturday and Sunday, a real click on the altar (test/shots/ecl/)
    npx tsx test/tree.ts             # skill trees: costs, pairs, the ultimate's 6, respec, autocast, rules and stats
    npx tsx test/nights.ts           # off until its night (O3, #459): every id off the night before and on from its own; Dutch alone Monday; zones, Flow, Forgiveness, the shard, curio plans, identified drops
    python3 test/offuntil.py         # off until its night in Chrome (O3): Monday to Thursday, dark buildings open nothing, the tree tab, Hixx's slots, Flow's readout; stills test/shots/offuntil_*
    npx tsx test/route.ts            # Monday's route (O5, #461): the placed first drop (an upgrade for Dutch, once, Monday only), the safe first tell, every gold line is the spec's, 20 steps and 4 stories
    npx tsx test/firstpack.ts        # the first pack holds its drops (P1, #525): no item or gold till the last kill, the stream does not move, a wipe resets, loot's 1.0 s beat, the 2.0 s step gap, gear's 5 s wait (fight, scene, hand), equipped or gone first = banked
    python3 test/firstdrop.py        # P1 in Chrome: the first pack fought for real (no pillar or gold in any frame while an enemy stands), loot's beat and gap, gear's 5 s of game time and the overlay log, right-click and drag inside the 5 s bank gear, a second New game with the steps banked still holds; stills test/shots/firstdrop_*
    npx tsx test/o8.ts               # O8 (#464): the placed loot highlights (Thu goblin room, Fri set piece, Sat legendary), the Shop's Extras by night, their prices and effects, the gold dot
    python3 test/o8shop.py           # the Extras in Chrome on Saturday: the gold dot, the tab, two pages, a real buy (stills test/shots/o8shop_*)
    npx tsx test/route6.ts           # Tuesday to Sunday's steps and set-ups (O6, #462): every id and kind of the spec's table, the rewritten 20:00 stories, no dash, set-ups only in the browser game (sims untouched)
    python3 test/tutweek.py [tue wed wedcans thu fri sat sun]  # each night's steps in Chrome (O6): the 20:00 story, every step at its moment, real clicks and keys end them (run one night at a time, in the background: each takes 1 to 3 min); stills test/shots/week_*
    python3 test/bedtime.py          # Monday's bedtime steps in Chrome (O5): `bed` (story), `phone` (a real click), `selfie` over her photo; her Mood green at x2, red at x3; stills test/shots/bed_*
    python3 test/tutmonday.py        # a whole Monday with the steps on, doing what each asks (real clicks, keys and the mouse's lean): the order, no trap, every target on screen
    npx tsx test/goodnight.ts        # her goodnight (O4, #460, #601): bed at 00:00; Monday's text and photo whatever her Mood, on every Monday, never unsent; the other nights "night night" and the duvet selfie, red "night" alone; asleep is quiet before Noise, the phone shows her chat only
    npx tsx test/phone.ts            # the phone: night script, one demand at a time, speaker, Do Not Disturb, payouts
    npx tsx test/readtime.ts         # her lines get time to be read (V1, #520): readSec, a pass or caught visit stays for her opening and verdict even with Excel busy, her reactions
    EXCELSEC=1 npx tsx test/sim.ts good  # the sim's JSON also has excelSec, the seconds with Excel up (V1)
    npx tsx test/answers.ts          # her answers (#323 on): the one answer table in a chat, an aside, the lean-in; rude ends a chat; the delay; the headset; the asides' caps; promises; the week's counts; no hint on any answer, every line and answer fits the big window (#560)
    npx tsx test/badge.ts            # the "!" on a portrait = the bag holds an upgrade for him, the bag's ▲ test; a seeded run of gear changes (B3, 0.250.0)
    npx tsx test/classdim.ts         # the bag's class dim (#435): dimmed exactly when the red ring shows on hover, every hero and item kind, one shared test
    python3 test/classdim.py         # the class dim in Chrome at x2 and x3: the real mouse's red ring = the dim, only void at the pattern inside the frame, frame, ▲ and lock untouched, flat blocks, Moonwell 32, gear's hint over it
    python3 test/scripts/classdim_stills.py [html] [dir] [tag]  # stills of the dim: the dungeon's bag and the Inventory tab, Dutch then Hixx, x2 and x3 (test/shots/classdim/)
    npx tsx test/herasks.ts          # her asides' pool: as written, 26 characters or fewer, decks in the prefs on their own dice
    npx tsx test/jessie.ts           # her name: no string in src/ uses Babe as her name or label (J1, 0.231.0)
    npx tsx test/report.ts           # no player string says Q4: the report, Sales Report.xls (J2, 0.232.0)
    npx tsx test/evening.ts          # her evening (J3): slots, the deck on the save's dice, the trade, her memory, the callbacks
    python3 test/evening.py          # her evening in Chrome: the morning's button, Continue, a reload, keys and a click, warm and rude, Skip intro (0.233.0)
    EVE=warm npx tsx test/sim.ts good  # the bot plays her evening with that answer (warm, quick, rude) before each night
    npx tsx test/note.ts             # her sticky note (J4): which one, read once, gone, nothing else moves, every note fits
    python3 test/note.py             # her sticky note in Chrome at x2 and x3: a real click, the stepped zoom, the closing click, Esc (0.234.0)
    npx tsx test/lifetexts.ts        # her life texts (J5): 1 or 2 a night, her activity, never asleep or in a visit, 3 game minutes apart, own dice, the buzz
    npx tsx test/morningline.ts      # her morning line (J6): the eight cases, first match wins, every line fits her window
    python3 test/yellowmorning.py [2 3] [release <its html>]  # the yellow morning (#642) in Chrome (and Firefox): the picture 1:1 in its own colours, her face and the phone clear with 0 to 3 photos; stills test/shots/yellow/; python3 tools/art/morning_pass.py <picture> <id>: a morning's picture
    npx tsx test/herpose.ts          # her doorway sprites' pose table, the placeholders (0.238.0)
    python3 test/doorsprites.py      # her doorway and hallway sprites and the shower daydream in Chrome: each 1:1 raw in its colours, at x2 and x3, the cut edges, the fog; `release` checks the code-drawn art (0.238.0, hallway 0.241.0, daydream 0.243.0)
    python3 test/herbatch3.py        # her sprites batch 3 in Chrome at x2 and x3: the lean-in's faces, the lap sit (webcam faces, the back of her head), the evening faces, her eight caught pictures, leaving; `release` checks the code-drawn art (0.252.0 on)
    npx tsx test/intro.ts            # she comes home (#615) as rules: the black runs by itself, every line after it waits, nothing skipped or said twice, the sounds, every recording's source
    python3 test/intro.py [2 3] [release]  # the same in Chrome with no autoplay flag, the real mouse and keys: New game to the zip, both pictures 1:1, a fast clicker, Skip intro, the three takes; stills test/shots/intro/
    python3 test/scripts/intro_clip.py  # clips with the game's own sound: New game to the zip at reading pace, each of the three black beats; the seconds to the blink
    python3 tools/sfx/intro.py       # its sounds from the CC0 recordings in tools/sfx/intro/ (sources: SOURCES.md there)
    npx tsx test/den.ts              # the den between the couch and the desk (#617) as rules: its sounds' times, it waits, a press at any moment, Skip intro, the unconfirmed licences
    python3 test/den.py [2 3] [release]  # the same in Chrome (and Firefox): 1:1 in its 64 colours, the frame rate in the light, the fan on to the desk; `release` is refused without the harp's and the choir's own files; stills test/shots/den/
    python3 test/login.py [2 3]      # the login on the keyboard (#641) in Chrome (and Firefox), the first Monday and a later night: every key sound on its letter, star, the caret's jump or the button, no mouse, one pointer; stills test/shots/login/
    python3 test/desktop.py [2 3]    # the first Monday's desktop (#619) in Chrome (and Firefox) with the real mouse and keys: it waits, the gold after 4 s, each joke opened and closed, the game started with one open, a seen launch; stills test/shots/desktop/
    python3 test/scripts/start_clip.py [nofilm]  # the whole start, New game to the first fight, with the real mouse and keys: clicked through and at reading pace, the seconds to each stage, a film with the game's own sound (test/shots/start/)
    python3 tools/art/den_pass.py    # the den's plate, mask, colours, dust and sparkles from tools/art/den_src/; python3 tools/sfx/den.py: its sounds
    npx tsx test/nightend.ts         # the night's end and the morning, one question each (#643) as rules: the picture behind it by the ending, why each star came or not, the run's row, the debt's line, unplugged; the longest words fit
    python3 test/nightend.py [2 3] [release <its html>] [--only=dawn,red]  # the same in Chrome (and Firefox), every ending played by the rules: no dark frame out of the bed scene, her face clear, the two taps, a held key, the Reliquary first; stills and a sheet test/shots/nightend/
    npx tsx test/bedladder.ts        # the bed ladder's scenes (#625) as rules: her hair, the lamp, the duvet, three times let go, never touched, only clicks, only Space, Esc, no line two nights running
    python3 test/bedladder.py [2 3]  # the same in Chrome (and Firefox) with the real mouse: 1:1, the bent cloth in the picture's own colours, the frame rate; stills test/shots/bed/
    npx tsx test/bednight.ts         # coming to bed (#626): the rung by the hour, what it pays, red, unplugged, dawn, the quiet hour, its text and icon, a reload, the teases behind it, the mornings' lines
    python3 test/bednight.py [2 3]   # the same in Chrome from a real Sleep: the scene, the results, the morning, the next evening; stills test/shots/bed/night_*
    python3 test/scripts/bedweek.py [seeds] [bots]  # whole weeks with a bot that goes to bed at one rung (BEDBOT=1, 2, 3), with and without the pay (NOBED=1)
    python3 tools/art/bed_ladder_pass.py <ready_2x>  # its pictures from Paweł's bed-ladder.zip; python3 tools/sfx/bed.py: its sounds
    npx tsx test/massage.ts          # the foot massage (#621) and the wine (#622) as rules: the approved prototype's recorded hands give the same poses, faces and lines at the same moments; where the spots may be, the stretch once, leaving, what holds
    python3 test/massage.py [2 3] [bed bath]  # the same in Chrome (and Firefox) with the real mouse: the way in, three spots freed, the ring pink only on a spot, the picture gives none away, the skin gives only on that sole, the frame rate; stills test/shots/massage/
    python3 tools/art/massage_pass.py <ready_2x>  # its pictures from Paweł's massage.zip; python3 tools/sfx/massage.py: its sounds
    python3 -I tools/art/massage_toes_pass.py  # where her toes give under his thumb (#647), a mask a pose, off the baked pictures (run after massage_pass.py)
    python3 test/outroom.py          # out of the room his PC is silent (#648) in Chrome, the output measured: a fight, a rare drop, a wind-up and a wipe in each scene he leaves for; no rubbing cue
    npx tsx test/towel.ts            # the towel (#629) as rules: given, given after one tease, teased twice, each with its own lines on the right face; left alone, only clicks, held still, Space, Esc; the party down
    python3 test/towel.py [2 3] [release]  # the same in Chrome (and Firefox) with the real mouse: 1:1 in its own colours, the swing, the yank, the water, the frame rate, the panel's buttons; stills test/shots/towel/
    npx tsx test/towelweek.ts        # when she asks for it (#630): Saturday's massage done, ignored, left, the party down, missed: once, in the right bath, before the Eclipse; ignored; a reload; later ones as built; a release
    python3 test/towelweek.py [2 3]  # the same in Chrome with the real mouse: the bath's end, one answer, pulled in, the Goodwill, the drips, a reload
    python3 test/scripts/towelweek.py [seeds] [skips] [twice|give]  # whole weeks with and without it (NOTOWEL=1 test/sim.ts), Saturday and Sunday side by side
    python3 tools/art/towel_pass.py <ready_2x>  # its pictures from Paweł's towel.zip; python3 tools/sfx/towel.py: its sounds
    npx tsx test/massageweek.ts      # when she asks for his hands (#623): Tuesday's hour, 20 min after the mouse, what stops her, ignored for nothing; she asks again and says why (#624), before the Eclipse on Sunday; Saturday's wine near the start of the bath, the bath held, the towel after; the quiet hour, the nap, Mood once
    python3 test/massageweek.py [2 3] [again]  # her two asks in Chrome with the real mouse, into the scene and out by Esc; stills test/shots/massage/week_*
    python3 test/scripts/rubagain.py [seeds] [skips]  # the bot ignores each massage's first n asks (RUBSKIP=n test/sim.ts): the night each got finished (#624)
    python3 test/scripts/rubweek.py [seeds] [good|distracted] [sec]  # whole weeks with and without them (NORUB=1 test/sim.ts), Tuesday and Saturday side by side; RUB_SEEK: how long the bot looks for a sore spot
    npx tsx test/savekeys.ts         # every field of the state is saved, or left out on purpose (#628)
    npx tsx test/zip.ts              # Monday's zip as rules (#600): the hand, the catch, the stop, the notch, no timer, the tee, the couch
    python3 test/zip.py [2 3]        # the same in Chrome with the real mouse: every picture 1:1, the gold pull, the sound follows the hand, banked, the dev button; stills test/shots/zip/
    python3 test/bedpic.py [2 3]     # come to bed's big picture (#603) in Chrome with the real mouse: after 1.5 s of looking, 1:1, the built answer on it, put away, the visit's prices as built
    npx tsx test/clasp.ts            # Friday's desk tease (#631) as rules: undone cleanly, with five slips, by her; letting go early; the first hook; the hidden help; Esc, the party down, a boss; when; come to bed after it
    npx tsx test/hands.ts            # the scenes that wait for a night (#634 to #636: photos, tights, lotion; dev panel only, src/hands) as rules: each ends by itself and at Esc, nothing of the night or the save moves, what she says to what he does
    python3 test/hands.py [2 3] [photo tights lotion] [release]  # the same in Chrome from the panel's own buttons, the real mouse; `release`: no trace of them in a release build; stills test/shots/hands/
    python3 tools/art/hands_pass.py <ready_2x> [photo tights lotion]  # their pictures from Paweł's lotion-photos-tights.zip; python3 tools/sfx/hands.py: their sounds
    python3 test/clasp.py [2 3]      # the same in Chrome (and Firefox) with the real mouse: 1:1 in its own colours, the band, the camera, the lace, the frame rate; stills test/shots/clasp/
    python3 test/scripts/claspweek.py [seeds] [bots]  # whole weeks with and without it (NOCLASP=1 test/sim.ts), Friday by itself
    python3 tools/art/clasp_pass.py <ready_2x> [0]  # its pictures from Paweł's clasp.zip (0: the lace without its net); python3 tools/sfx/clasp.py: its sounds
    npx tsx test/desktease.ts        # the desk teases as rules (#602): when she comes and when never, the three hands, all the way, broken off, left alone, what holds under her
    python3 test/desktease.py [2 3]  # the same in Chrome with the real mouse and keys: every framing 1:1, no pointer on Tuesday, her knee, Esc, Tab; stills test/shots/desktease/ (NOTEASE=1 test/sim.ts: the sims without them)
    python3 test/scripts/zip_clip.py  # a clip of it with the game's own sound and a GIF (test/shots/zip/)
    python3 tools/art/tease_pass.py zip <closed> <waist> <low>  # the big teases' pictures: the zip's three, its pull and its path; `desk <folder>` Tuesday to Friday's, every framing; `intro <folder>` the hallway's two; `one <picture.jpg> <id>` any other
    python3 tools/sfx/zip.py         # her dress zip: Paweł's clack.mp3, whole for a step on its own, the clack alone when the pull runs; the catch and the stop from it
    python3 test/caught.py [2 3]     # the caught visits (#592) in Chrome at x2 and x3: three catches and a 4th, the night held, the eye landing, a click in the switch to Excel and away from the desk, the 3rd catch's dark with the phone lit, the plug's blackout deaf to keys; stills test/shots/caught_*
    python3 test/scripts/caught_stills.py [2 3]  # every case of the dev panel's "Caught, each picture" row with its line, LET OFF, SAFE, the dark and the plug; sheets test/shots/caughtvisits/
    python3 test/scripts/caught_clip.py  # a clip with the game's own sound: a first catch, the 3rd catch's dark, the plug; each new cue's level over the fight (test/shots/caughtvisits/caught_visits.mp4)
    python3 tools/art/caught_pass.py <folder> [out]  # her eight caught pictures from the green cutouts and the empty doorway; `doorway <picture>` puts a new doorway behind her cutouts (tools/art/caught_cut/)
    python3 tools/art/couch_pass.py <folder>  # her couch faces (opener, evenings), her card's face and the cuddle's four, from Paweł's couch/ and cuddle/ (#613)
    npx tsx test/plan.ts             # the flat's plan (#611): the sheet, the webcam's corner and the lean agree, every activity can be seen from his door, his eyes flick to the lean's side
    python3 test/scripts/flatplan_stills.py  # the plan on his wall and the lean in each room with its minimap at x2 (test/shots/flatplan/)
    python3 tools/sfx/caught_sfx.py  # the door as she bursts in, the eye, the monitor off and on, the plug
    python3 test/pausemenu.py        # a pause can always be left (#597, #598): RESUME by a real click and Esc, in the switch to Excel, her caught picture, the dark, the plug
    npx tsx test/mix.ts              # the sound mix (#595): no level sits in a comment, the kettle gets louder with every boil
    npx tsx test/lapLight.ts         # the lap sit's monitor light (0.256.0): idle L0/L1, the flash and its restart, the hooks, reduced motion, never Math.random
    python3 test/laplight.py         # the lap sit's light in Chrome at x2 and x3: every face at all four levels 1:1 in place, the flicker, the flashes, the fallback
    python3 test/scripts/leave_stills.py  # the leave beat (V2, #524) in Chrome: her line, her walking away, the door shut at x2 and x3, a GIF at x2 and the sound log (test/shots/leave/)
    python3 tools/art/her_door_pass.py <keyed folder>  # her leaving sprites (V2) from Paweł's keyed walking_out pair: the doorway canvas, the planted foot on the feet line
    python3 tools/art/her_wear_pass.py <towel> <towel_leave> <tank_leave> <the old her_tease_stretch.png> <towel_happy>  # her outfits at the door and leaving (#569); pink_door_pass.py, tank_door_pass.py (#594), fake_leave_pass.py and peek_up_pass.py (the peek, #571) bake the others
    python3 tools/art/bath_flat_pass.py <bath> <bath_tell> <bath_spotted> <wine_candle_sheet>  # her in the bath on the flat bathroom's own grid (#580), and the wine glass and candles (#578)
    python3 tools/art/her_lean_pass.py <cutouts folder>  # her lean sprites from Pawel's full-res cutouts, 379 px standing in every room (#579), snapped to her 24
    python3 tools/art/bed_pass.py <keyed folder> <bed_asleep.jpg>  # her in the bedroom, her asleep, her shadow on the duvet (#581)
    python3 tools/art/lean_rooms_pass.py <living> <kitchen> <bedroom> <bathroom>  # the lean's four rooms, 480 tall, 48 colours each, and the shut door (#579)
    python3 tools/art/fake_couch_pass.py [a1=..] [a2=..] [tell=..] [couch1=..] [couch2=..] [spotted=..]  # Paweł's pictures on the living room's own canvas: the couch fakeout's three, couch_1, couch_2, couch_spotted (#588 to #590)
    python3 tools/art/couch_tell_pass.py <couch_tell.jpg>  # her couch tell, the couch cut away by polygons (#577)
    npx tsx test/herVoice.ts         # her voice on the desk (#372, 0.264.0): her questions type, murmur once (never the same twice), her timers start at the last letter, the headset, the bubble's hold
    python3 test/hervoice.py         # her voice in Chrome: the blip per letter, one murmur, no blip on the A2 blink, the headset silent; stills at x2 (0.264.0)
    npx tsx test/thought.ts          # his thoughts (T7, 0.258.0): every page fits two rows, his voice, the word lint over every player string (her guardrail 11), no Heads-up left
    npx tsx test/tutorial.ts         # the step engine (O2, #458): do, see, story; paused under a step; nothing closes itself; held 5 s then let go; once per player; the record by night
    python3 test/tutorial.py         # the steps in Chrome: the 20:00 story, the portal and skills do steps with real clicks and keys, off-target swallowed, banked, a reload, the record
    python3 test/dimdead.py          # dim means dead in Chrome (#475): every layer under a step's dim answers nothing (no tooltip, hover, "can click" pointer, action, key, wheel, right click), the target keeps its tooltip above the dim round the box and arrow, a see step's clicks are used up; `report` prints what answers without failing
    npx tsx test/steplook.ts         # the step's look as rules (#473): the outline STEP_PAD + 1 off the shape, one pixel thin, clipped to its layer, the dim's ramp, every step's gold line and thought fit at STEP_BOX_W (the known long pages listed)
    python3 test/steplook.py         # the step's look in Chrome (#473): no box over its target, arrow or her panel, no fallback, every step pixel in its layer's palette, the outline PAD + 1 off a rectangle, a warm redraw's cost
    python3 test/scripts/steplook_stills.py 2|3  # the Monday route's steps at x2 or x3 from a bot that plays Monday (enemies harmless): docs/review/step-look/, steps_x{k}.json (box, arrow, fallback per step)
    npx tsx test/holdfull.ts         # the `hold` step never opens on a full bag (it paused the night and nothing could be taken)
    npx tsx test/stepacts.ts         # a do step is only up while its action works (#651): every do step has its check (a new one without fails here), shut while refused, opens when it works, closes unbanked when it stops; each one really refused and really done; the wind-up's answers
    python3 test/steptraps.py [html] [--only=windup,keys] [--gaoler]  # the same in Chrome (and Firefox) with the real keys and mouse: every case that froze the night, then a real Monday Gaoler; [html] an older build prints FROZEN
    npx tsx test/turnsteps.ts        # Monday's hiding steps whenever he leaves Excel after the lie (#363): cover on her visit, clear after it, a switch under a step always finishes
    python3 test/turnsteps.py        # the same in Chrome with the real Tab: just after `lie`, and while `cover` is up
    npx tsx test/tutgate.ts          # one gate for steps (A1, O2): nothing over a scene, a step waits under one, the 1.5 s clear window, no gap, a target not drawn, the list
    python3 test/waits.py            # a wait is shown (A2, 0.248.0): each wait's gold blinks within 0.3 s, the turn's checker on and off
    npx tsx test/stars.ts            # stars: Deep, Unseen, Sweet, and the morning reward for each
    npx tsx test/trickCalls.ts       # the Trick pour's callouts as particles (#410): a burst spaced, all of them, in order, never more than 3 hanging, no overlap, no jump, the oldest falls first
    npx tsx test/verdict.ts          # the drink's end verdict (#412): the Trick line wraps inside the scene, clear of the glass, words unchanged; the longest case
    python3 test/scripts/gf_callouts.py [k]  # the drink on a real pour (tiers lowered; HIGH, LEAD, PRE): a GIF at x2, stills of the callouts' stack, a tier, HALF and FULL, the end verdict; his right edge against the glass (test/shots/gf/)
    npx tsx test/picks.ts            # run picks (#421 on): the bar from Tuesday, kills fill it, a pick waits, R opens the cards, the RPG holds and real life doesn't, Esc keeps the pick, take, skip, reroll, the cap, bank and wipe reset, checkpoint picks, no card repeats a tree, legendary, set, zone or blessing effect, each card's effect, only cards that fit (RP6: over four tree states)
    npx tsx test/scripts/cardbench.ts [runs] [cards]  # RP8: every card on the same 60 runs as no card (paired), its gain on clear time, damage taken, healing, items, gold, sets (TOVR to try numbers)
    MODE=frontier FRONT=3 npx tsx test/scripts/cardbench.ts 600 [cards]  # RP11: every enemy grown 3 floors: wipes per run (the healing and survival cards; 600 runs by default, RP12)
    MODE=boss npx tsx test/scripts/cardbench.ts 60 [cards]  # RP11, RP12: a boss from full health: the damage taken in the fight (the boss band), its length (the 25% ceiling for every card), wins
    for s in 1 2 4 5 6; do SNAP_GEAR=/tmp/snap$s.json SEED=$s NIGHTS=7 npx tsx --import ./test/seed.mjs test/sim.ts good; done  # RP12: the seeded good bots' party (levels, gear, tree) at each boss floor
    MODE=boss BOSS_FLOORS=10 SNAPS=/tmp/snap1.json,... npx tsx test/scripts/cardbench.ts 60  # RP12: the Bellringer against those parties (no seeded good bot reaches the Inquisitor in week one)
    GREEDY=1 SPIRAL=1 PLOG_OUT=/tmp/g.jsonl SEED=10 NIGHTS=7 npx tsx --import ./test/seed.mjs test/sim.ts good  # #442: each run's start and each wipe's gear in the log (STEPBACK=1: a bot that starts a checkpoint lower after a wipe)
    python3 test/scripts/cardband.py [cards]  # RP8, the brief's way: the card bot forcing one card on its own nights (FORCE_CARD; noisy: nights drift apart)
    python3 test/scripts/rp_stills.py [2 3]  # run picks in Chrome: the bar filling, PICK, PICK x3, the cards (R pressed for real), a loud card, a relic choice (test/shots/rp/); checks R opens the cards and nothing else
    npx tsx test/status.ts           # the status row (#430): every entry on and off, its group, its tooltip's last line (how long), the fixed order, the cap of 12 and "+N", numbers at draw time, never the easing, the YOU card's words
    python3 test/condrow.py          # the floor's condition plaque in the status row (#451) in Chrome at x2 and x3: each condition, the ring, the real mouse's tooltip, pinned, the map
    python3 test/status.py           # the status row in Chrome (ZK=3 for x3): nothing covered (a boss winding up, a curio card), every state an icon or in "+N", the real mouse's hover, Excel hides it, no step (reference)
    python3 test/scripts/status_stills.py [k] [modes]  # the row's layouts (A, C, A2) with 3, 7 and 12+ states over a boss and a curio card, AOJ only, real life only (test/shots/status/)
    python3 test/scripts/status498_stills.py  # She heard you and Caught Nx (#498) at x2 and x3, each hovered by the real mouse with its tooltip (test/shots/status498/)
    python3 test/scripts/status_gif.py  # the row in a fight: icons coming and going, a GIF at x2 (test/shots/status/row_fight_x2.gif)
    npx tsx test/toss.ts             # Goblin Fuel throw: hits and misses, the reach, bank shots; a miss leaves the 2D throw where it lands (#401)
    npx tsx test/pile.ts             # the misses as a mess (#401): every roll and rest goes through nothing, touches floor, can or bin; 0.5 to 1.5 s; the four rest states; saves and old saves
    python3 test/pile.py             # the misses in Chrome: a real miss rolls and joins the pile, its clank and rattle, a save reloads the same pile, an old save laid out
    python3 test/scripts/pile_stills.py [n] [seed]  # a pile made by real throws (test/scripts/pile_gen.ts) at x2 and x3, and a GIF of one miss (test/shots/pile/)
    python3 test/fuelpace.py         # Goblin Fuel's pace (#417) in Chrome: a whole break in ?fuel and in a night, each last action to the next step under 0.5 s, contact to closed 0.5 s, the jingle on the contact's frame (swish, rim, bank, miss); GIFs test/shots/gf/pace_*
    python3 test/fueltry.py          # the Goblin Fuel try-out (#400): the title's can (rest, pointed at, the shake), a real click, three whole tries with the mouse, the save untouched, the best kept, ?fuel; `release`: no can, ?fuel ignored
    python3 test/scripts/lfprice.py . <lf2> [lf1] [first|one|''] [seeds]  # #508: the night a saver (or the usual plan) buys Light Fingers I and II, seeded, Monday to Saturday
    python3 test/scripts/bellbythu.py . '<TUNE json or ->' <label> [seeds]  # the Bellringer by Thursday: seeded good bots Monday to Thursday, the night each boss first falls, his fights
    python3 test/scripts/balance.py 16 good  # balance report: visits, variety, catches, Noise, income vs the cheapest building
    python3 test/scripts/campaign.py 8 4     # NIGHTS=4 bot campaigns: city builds per night (sim.ts NIGHTS=n)
    python3 test/photoart.py         # her selfies (the two, her weekday seven) and the towel as AI placeholder pictures: crop, window and right screen 1:1; `release` checks the fallback art (0.221.0, 0.368.0)
    npx tsx test/weekdayselfies.ts   # her weekday selfies (#516): none Monday, one a night at most, never busy, once a save, the TV's stage, own dice, Goodwill once
    npx tsx test/mondayphoto.ts      # Monday's photo (#523): after the merchant moment, before 20:50, calm, her show's intro, once a save, the phone step's thought
    python3 test/scripts/monphoto_stills.py  # Monday's photo in Chrome at x3: the phone step on it, a real click, the photo opened (test/shots/monphoto/)
    python3 test/scripts/weekday_stills.py  # her weekday selfies at x3: each as its bubble with her line and opened (test/shots/weekday/)
    npx tsx test/fakeouts.ts         # the fakeouts (#527): A at the couch lean from Tuesday, B a weekday photo, D the first weekend tease escalation; once a save, one a night, none on Monday, none without their pictures, D's reveal and pout as built
    python3 test/scripts/fakeout_stills.py  # the fakeouts in Chrome at x3: A1, A2, B's bubble (its own picture, 1:1) and photo, D1 and D2, and D played by the rules (the real mouse looking); test/shots/fakeouts/
    python3 test/zones.py            # front and back in Chrome: a drag across zones, the marks, flash, float, the zone Pointer, the cards (ZK=3 for x3)
    npx tsx test/starpola.ts         # the star polaroids' captions: effect text, the debt 0 case, only earned stars, every caption fits (0.224.0)
    python3 test/starpola.py         # the star polaroids' pixels: 1:1 in their own colours (24), nothing else recoloured, x2 and the x3 sheet (0.224.0)
    python3 test/cuddlewin.py        # the cuddle break redesigned: window in her 16, the picture 1:1, her face never under it, the four faces and the 0.3 s hold, the edge, the pull-away; `release` checks the fallback (0.225.0)
    python3 test/herasides.py        # her asides and her answers' window: a real click on a pill, the headset and H, no second lines (#560)
    python3 test/biganswers.py [names...]  # her answers, big and without hints (#560) in Chrome at x2 and x3: an aside, the longest answer (a real click on each of its two lines), typing, a chat, the lap sit, the lean-in asking and reacting, the cuddle ask, a single button, the headset, the first Monday's turn; stills test/shots/biganswers/
    python3 test/weekmap.py          # the week-one map picture: 334 x 232, only Moonwell 32, the pass reproduces it byte for byte (#317)
    python3 test/prologue.py         # the opener: title, opener, launch; the menu (mouse, arrows, Space, 1 and 2), the typing, the bank, the sound (#271)
    npx tsx test/titlemenu.ts        # the title's buttons as rules (#426): plates per state, the caption, focus, what each plate does, the keys
    python3 test/halskymark.py       # the Halsky Labs card (0.367.0): the asset = the grid (and Paweł's PNG if in docs/ref), the title at (5, 5) pixel-equal at x2 and x3, the old corner clean, the box's checker over it; stills test/shots/halskymark/
    python3 test/titlebuttons.py     # the title's buttons in Chrome (#426): the four states at x2 and x3, the save's bytes on NO and Esc, keys, the box's guard, sound with no autoplay flag; `release`: no week-two screen
    python3 test/sceneframe.py       # the scene frame as a reusable piece: card fields hidden, the art 1:1 in its own colours (0.200.0)
    python3 test/scripts/sceneframe_stills.py  # the opener's stills at 1x and 3x: typing, the ▶, the menu, line 4b
    python3 test/scripts/step_stills.py  # the step's look (O1, #457): gear, listen, lie p3, three cut-outs on three layers, x2 and x3 (docs/review/onboarding/)
    python3 test/<name>.py           # Playwright checks in the browser (Chrome at /usr/bin/google-chrome)
    python3 test/fonts.py            # text at devicePixelRatio 1, 1.25, 1.5, 2: the same pixels at every scale (#247)
    python3 test/pointer.py          # the in-game pointer: each zone's pointer and state at k 2 and 3, no OS cursor in the frame, real device scales; the contact sheet and the edge GIF (P1)
    python3 test/targets.py          # the balance scoreboard: every measurable target of docs/design/balance-targets.md, PASS/FAIL (#276; --quick, --save, --vs; --plog log.jsonl for the run picks' R4)
    python3 test/scripts/depth.py 7 1,2,3,4,5,6,7,8,9 [--out f.md]  # 7-night campaigns, good and distracted: deepest floor and checkpoint a night, the bosses' first meeting and kill, what the bot sold at its banks, and the STALL check (#471; exits 1 on a STALL; SELLBAG=0 runs the old bot that sold nothing on a bank, BANKON=all counts feathers, shards and maps in "bag full" too)
    python3 test/scripts/usage.py    # buy and equip rates of every node, Shop item and legendary, flags never/ALWAYS; reads sim or tester logs (#278; --out file.md)
    python3 test/plog.py             # the playtest log: events, Export log in pause, the results' two taps (#275)
    PLOG_OUT=/tmp/log.jsonl npx tsx test/sim.ts good   # the sim writes the same log events to the file
    python3 tools/firefox/run.py test/<name>.py  # a browser check in Firefox (#506): the main ones in tools/firefox/main.txt; sound and device scales not testable there
    python3 test/devher.py [mon sat]  # the dev panel's Real life tab (#543) in Chrome: every button of hers by a real click, on a Monday and a Saturday (3 to 4 min each): the moment is on with its picture, nothing spent for the save; a sheet of all in test/shots/devher/
    python3 test/monkey.py           # after a build: a random player through two weeks; 0 errors, 0 bad state
    python3 test/scripts/<name>.py   # stills, review videos and reports, no pass/fail (output in test/shots/)
    python3 test/scripts/dialogue_stills.py  # her dialogue window as built (#378): chat, aside, a real click and her reaction bubble, come to bed, the lap sit, the headset, the towel, the quiet band; x2 and x3 (test/shots/dialogue/built_*)
    python3 test/scripts/tag_stills.py   # the four name tags on the walk after a won fight, Dutch up and down, x2 and x3 (#374): test/shots/tags/
    python3 test/scripts/heart_stills.py  # her heart mid-line and at the end in her phone chat at x2 and x3 (#502): test/shots/heart/
    python3 test/leavewarn.py        # the leave warning (#499): the browser asks before a reload during a night, not on the title, quiet under automation without __lnUnloadCheck
    python3 test/sound.py            # after a build: every sound decodes in Chrome, her loops behave
    python3 tools/sfx/make.py [cue]  # re-bake sound files (Kenney and VCSL CC0 recordings + synthesis), needs ffmpeg

Dev panel in game: the backtick key (`).

## Never lose work (read first, every session)

The build chat's workspace is a container that can be replaced at any time, with everything in it. On 2026-12-16 a
replacement lost nine unpushed versions (0.318.0 to 0.326.0), a side branch and a stash. So:

1. **First thing in a session:** `git config core.hooksPath .githooks` (a fresh clone doesn't carry it), then
   `git fetch origin && git branch -r` and compare with the Issues: work reported on an Issue but in no branch is lost.
2. **Every commit is pushed at once** to a backup branch, never `main` or `playtest`: the post-commit hook pushes `main`
   to `wip/build` and any other branch `b` to `wip/b`. If it prints `BACKUP PUSH FAILED`, stop and fix that first.
3. **No `git stash`, no work left uncommitted between turns:** commit a WIP to a branch instead (`wip:` in the message).
4. **Pushing `main` and `playtest` is still Paweł's call** (a release); backing up to `wip/*` never is.
5. Every report names the backup: "committed abc1234, pushed to wip/build".

## How a change goes in (every round)

1. **Backlog first.** Pick the next item from `ROADMAP.md`. Each request becomes or updates a GitHub Issue in xHalsky/loot-night
   (labels: feature, bug, art, balance, ui, tech; priority p1/p2/p3). Ideas that aren't scheduled stay open as `idea`.
2. **Build it.** Numbers in `tuning.ts`. Keep `npx tsc` clean.
3. **Verify.** Run the bot sims (good + idle) and screenshot the changed screens. A change that alters
   balance notes the before/after sim numbers in the changelog.
4. **Document.**
   - `CHANGELOG.md`: one entry per version (what changed and why, issue numbers).
   - Bump `src/config/version.ts` (shown on the title screen).
   - The design bible (`docs/design/`) describes the game *as it is now*: edit the affected file in place, never append
     "round N" notes to it. Record the decision and rejected alternatives in that section.
5. **Commit** with the issue numbers (`Fixes #12`), tag the version (`git tag v0.15.0`), push.
6. **Publish** the build: push `main` to `playtest` (GitHub Pages deploys it: docs/playtest.md) and publish
   `dist/index.html` to the claude.ai artifact slug `3ca28f2d-6c48-46ca-993c-0e84527c24de` ("Baby, wait. I'm looting!
   Playtest Build").

Only one session edits the design bible at a time; other sessions open Issues instead of editing it.

**From Claude cloud sessions:** `gh issue create` fails (GraphQL is blocked); use REST with the session's injected
credentials, e.g. `env -u GH_TOKEN gh api -X POST repos/xHalsky/loot-night/issues --input issue.json`.
Tag pushes are refused by the proxy (#11): create version tags/releases from a local clone or on github.com.

## Conventions

- Player-facing text: plain, short, funny where it fits. No em dashes.
- **Q4 is the code name; the player says "the report"** (its file: Sales Report.xls). Code keeps `q4` (identifiers, save keys,
  tuning); no player string says "Q4" (`test/report.ts`).
- The RPG plays it straight, in Age of Judgment's own world (`docs/design/aoj-world.md`): names of one or two words,
  no real-life jokes in items, enemies, skills or places. The heroes are the friends' characters (Dutch, Hixx, Hudzor,
  Arkbishop). The jokes live in the real-life half and the friends' chat (#44).
- One 640 × 360 grid for everything, whole-number scales only; each font at its own size (`docs/design/screen.md`,
  Text styles). Three palettes: the RPG's Moonwell 32, the desk's Graphite (real life: Windows 98 on the PC, the
  phone's night-mode OS), her PC-98 16. Crimson is the angels' and danger's, gold is loot and the next action.
- Characters are code-drawn placeholders for hand-made pixel sprites: the renderer's (`src/render/page/`) and the
  webcam's her and him (`src/ui/her.ts`, `him.ts`, through `src/ui/pixel.ts`). Draw order follows depth in every pose;
  she reads as an adult woman in every picture (#209).
- **Fan service is openly sexy, but never explicit** (Paweł, 2026-12-24; `docs/design/eye-candy.md`). Allowed: lingerie and underwear, cleavage, bare back,
  stomach and legs, slipped straps, undressing down to underwear, teasing poses and touch. Not allowed: bare nipples, genitals or bottom, see-through
  clothes over them, sex acts. Target: no Adult Only label on Steam. Inside this line Paweł decides what is sexy enough: say a concern once, in one
  line, then build it. His playtesters decide what is too much.
- Every minigame window has its close box (the grey disc with the red cross, `PK.closeBox`); every interrupt must be
  escapable.
