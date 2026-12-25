# Her: the stealth layer

## Now

**Her stats** (left panel, "Jessie" box): her **Mood** as five hearts with a mood word (happy, a bit grumpy,
really upset, asleep), catches as broken hearts, and after midnight a "waking up" meter.
Internally `n.mood` counts her anger 0 to 100: green below `MOOD_GREEN` (+10% loot luck), red from `MOOD_RED`
(visits likelier). 100 ends the night. **The player reads it the other way round** (#223): the hearts are 100 minus
that, a heart per 20, and every change in the toasts says which way the hearts go (`moodTxt`: the rules' +6 reads
"Mood -6", a good cuddle's -20 reads "Mood +20"). The numbers in this doc are the rules' (+ is worse).

**The apartment** (`src/data/apartment.ts`, `src/systems/apartment.ts`). Between visits she moves
through the flat doing activities, each with a room, a sound and a duration:

| Activity | Room | Sound | Seconds |
|---|---|---|---|
| Watching TV | Living room | A show (two voices), a laugh track now and then | 20 to 35 (most common) |
| Making tea | Kitchen | Kettle, louder towards the boil | 10 to 18 |
| Bathroom | Bathroom | Flush (once, as she goes in) | 8 to 12 |
| On her phone | Bedroom | silent | 15 to 25 |
| Shower | Bathroom | Running water | 90 to 120, once per night after 21:30 (`SHOWER_CHANCE`): the safe window for greed |
| Yoga (Monday on) | Living room | The video on the TV; its end jingle | 45 to 70 (weight 1). Monday opens on the couch with the TV for that long (lean in's first chance, no visit while it lasts; O4) |
| Sheet mask (Friday on) | Bathroom | Silent; the tap as she rinses | 60 to 90, once, in the last `MASK_BEFORE_BED_MIN` (45) min before she goes to bed |
| Bath (the weekend, in the shower's place) | Bathroom | The tap as she fills it, then her music through the door (louder when it's ajar) | 120 to 150, once per night after 21:30 (`BATH_CHANCE` 0.5 at each activity end, so most nights have it by about 22:00). Not a safe window: see below |

Moving takes `APT_MOVE_SEC` with quiet steps. **One rule a player can say out loud** (the Noise rework, #445,
`claude/loot-night-noise.md`): when something of hers ends, she either moves on or comes to you; if she's heard enough
from you, she's coming. At each activity end:

| Noise she heard | What she does |
|---|---|
| Under the mark (`NOISE_SOON` 50) | **Her own visit:** a coin, `DOOR_BASE_CHANCE` + `DOOR_RED_CHANCE` in red Mood (+0.15 when you are Wrecked), times the night's pace. Never sooner than `DOOR_MIN_GAP_SEC` after the last visit; always by `DOOR_MAX_GAP_SEC`. |
| Past the mark | **She comes,** no coin, no gap; she finishes what she's doing twice as fast (not in the shower or the bath). It wins over her bedtime: she checks, then goes to bed. |
| Full (`NOISE_NOW` 100) | **She drops it and comes now,** that frame. |

A visit she makes because of Noise is never a fake-out (`VisitState.cause`: soon, full or own). **Her first line at your door
names why she came** (N4, #448; `data/doorLines.ts`), in her bubble as she arrives on a peek: past the mark "What was that? You
okay?" and its pool, full "WHAT was that?!" and its pool, her own visit a warm one ("Hey you."). Each pool walks in order (never
twice in a row, no dice). Visits with their own opening keep theirs (the snack run, tea, a chat, the lap sit, the tease, cuddles, the
towel, the wine, a wake-up, the lean). A failed Mom call sends her to
your door next.

**Noise by distance and masking.** How much of your Noise reaches her depends on where she is
(`ROOM_DISTANCE` in `src/data/apartment.ts`, `HEAR_DISTANCE` / `HEAR_MASK` in `tuning.ts`). Your room is at the
hallway's end and shares walls with the kitchen and the living room (x2, the hallway too); the bedroom is
further down the hallway (x1); the bathroom is at the far end (x0.5) (the plan change, 0.85: swapped). Her yoga video masks x0.7. The TV masks an extra x0.5; the shower masks everything (x0), her bath music x0.35, and with the bath's door ajar for her music (`BATH_DOOR_AJAR`, half her baths) she hears you twice as well as that.
Moving between rooms counts as the hallway. **The Noise bar is what she has heard** (`systems/noise.ts`, the one entry point
`noiseAdd`): every Noise event adds its amount times how well she hears you right now; it drains `NOISE_DRAIN` a second; it
doesn't fill while she's on her way or at your door, and it empties when she reaches your door (she checked). During the
first Monday's turn her routine hasn't started, so nothing reaches it. Steady play is quiet (`NOISE_ACTION` 0.1, `NOISE_ABILITY`
0.6, `NOISE_CRIT` 0.3, `Q4_NOISE` 0.2: under the drain unless she is next door); moments are loud (a boss kill 20, the vault
30, a level 6, the legendary yell, the desk slam, curios, the phone). Rejected: Noise as how loud you are right now (0.314.0:
it sat at 100 for any player who used skills, so it changed nothing he could see). `test/noise.ts`.

**Where a sound came from** (N3, #447; `ui/noiseFx.ts`, its own flat layer in her 16 over the stage). A Noise event of
`NOISE_CHIP_MIN` or more (before her hearing) shows a chip: "+N" gold on a plum plate, N what she heard (asleep: what went into
her waking bar); "+0" lilac when she can't hear it (the shower). It rises `NOISE_CHIP_RISE` px over `NOISE_CHIP_SEC` and goes;
chips at one place within `NOISE_CHIP_MERGE_SEC` add up. Where: his head in the webcam (what he does: the yell, a boss kill, the
vault, a level, the cough, the can), the keyboard (the wipe's desk slam), the phone (the buzz, a call, the speaker once a second
summed), your door (the creak), the monitor's bezel (what the game plays out loud: curios, the Goblin Den, a Haunted kill).
Steady clicking never chips. No chip while she's on her way or at your door, or in the first Monday's turn.
**His shout:** at the legendary yell, a boss kill, the vault, a level up and the wipe's slam, a shout bubble pops over his head
(her bubble's spiky shape: moon fill, void outline, plum caps), whole, for `SHOUT_SEC`; the line from the source's pool in
`data/shouts.ts` (the headset's mic pool for the yell), never the same twice in a row, on no dice (the sims never move). A newer
shout replaces one; a level up doesn't. His face: grin, panic on the wipe. Its chip sits on the bubble's top right corner. Never
over her: while she shows in the webcam (the doorway, the handle, the peek's crack, the lean's slit) no bubble is drawn and the
chip goes to its source's place (my call: no room for it anywhere in the webcam then). The feed's "[You] You: ..." line says the
shout's line. `test/noise.ts`, `test/noisechips.py`.

**The plan** (a sheet taped to the wall in the webcam view, only its corner in frame; #35, #41; screen.md). A blue architect's floor plan:
white walls, door swings, furniture, what the crack can show. It never marks where she is. Click it for the large version: it teaches the
layout, who hears you best (Noise by distance) and which way each room is in the lean. The layout follows the lean's flat
(`src/data/leanFlat.ts`): out of your door, left to right, the living room (open to the hallway; the TV, the couch with its back to you, the
yoga mat), the kitchen's open doorway, a piece of wall (where the lean starts), the bedroom's door, and the bathroom at the hallway's right end.
Your room shares a wall with the living room. Your desk is on the far wall, so the door is right behind you as in the webcam view. The sheet
has no front door: nothing in the game uses it (#64). `test/plan.ts` holds the sheet, the webcam's corner and the lean together.

**The lean's minimap.** A darker scrap of the same plan taped to the wall in the lean's lower right corner: YOU in gold, a beige cone from your
door for what the slit shows, stopped by the walls, the room you look into lit and named under it, an arrow the way you push. It
replaces the strip of four cells. It never shows her, nor hints where she is: it is the same picture wherever she is (`test/leanflat.py`).

Taken off the wall (grid doc 7g), the sheet is the renderer's pixel blueprint over her panel and the monitor's left
edge, everything behind it dimmed: paper, grid, pencil and edge blues on top of her 16 colours, chalk walls with
their doorways open, windows as a thin double line, door swings, pencil furniture, room names, YOU in gold, what the
crack can see as a lighter wedge cast from your door's latch, the note under
it; masking tape on the top corners and a curled corner. It closes with its ✕, Esc or a click anywhere off it. The
layout comes from `ui/plan.ts` as data (walls, windows, furniture shapes, swings, stops), the same walls the webcam's
corner draws.

**What she says comes from behind the door** (#139, Paweł: "like mangas usually do it"). Her words never go to the
game chat: every quote in one of her lines (the HER tag, or a `[Her]` line from anywhere; not one named after
someone else, "You: ...") becomes a speech bubble on her panel (`core/fx.ts` `herWords`, `say`; `n.say`, her.js
`sayBubble`), and what happened around it stays in the feed ("CAUGHT!", "She takes the plate back. Mood +5."). The
door shut: a white bubble over the door's upper half whose tail goes down toward where she stands and fades into the wood, dithered
out (Paweł's B, 0.404.0, #575; rejected: A, manga's inward notch, which reads as a dent). A softly wavy outline for an ordinary line, a spiky
burst when she shouts (a '!'). She in view, in the doorway or through the crack: a short tail that points at her head in
every pose (`herHead` measures the head in the picture itself, so a new or redrawn picture needs no number), her eyes
clear; the box stays put when her pose changes in mid-line, only the tail moves. No reaction bubbles (♥, ..., ?, !, z)
over her any more: her pose and her words say it. (#143's short wedge stays for her in view.) `test/saybubble.py`. It **types in letter by letter with the typing blip** (`HER_SAY_CPS` 30; her voice on the desk, 0.264.0, `claude/loot-night-her-voice.md`; the box is
the whole line's size, so it never resizes) and holds its typing time + 2.5 s + 0.06 s a letter, at most 8 s (`HER_SAY_HOLD_*`; the first
Monday's question has its own hold). One at a time, the
same line twice in a row once, a pile-up keeps the one showing and the two newest. Not when her own window already
shows the same line. Her texts stay texts (the phone; the feed under PHONE), and on your lap her words stay by her
head (the lap sit's own line). Her lines from elsewhere in the flat ("Who keeps setting timers?!") come through the
door too.

**Last heard** (one line under the webcam view, above the her-note, `heardHtml()`; hidden while she stands in
the doorway): what you last heard of her
and how long ago: "♫ KETTLE · 12 s ago", "♫ STEPS · now", "♫ ZZZ". Never the room (Paweł, 2026-12-23, #583): the sound tells it, and finding her is the lean's. After
`APT_STALE_SEC` without a new sound it dims behind a "?" (her phone is silent, so it goes stale). Headset on:
"Headset on. You hear nothing. (H)", and it stops updating (items of Vigilance still let hallway steps
through). It never shows where she is now, only the last sound.

**Headset and Zone** (H, or click his head in the webcam view; #49). Headset on fills Zone over `ZONE_FILL_SEC`; full Zone
gives Flow ×`ZONE_FLOW_MULT` and +`ZONE_LUCK` loot luck, a cyan aura around the monitor and a ZONE
badge. But she is muffled to `HEADSET_APT_VOLUME`, the last-heard line stops updating, and the far-steps
warning is gone; in the webcam view his eyes no longer flick toward her sounds. Headset off empties Zone instantly. Starts off each night; he wears it (cyan cups), and the icon beside his head turns cyan.

**Peeking through your door** (`src/systems/peek.ts`, `drawHallway` in `src/ui/door.ts`). Hold the door: it
opens to a narrow crack (`PEEK_CRACK_MIN` of its width) in `PEEK_OPEN_SEC`, then creeps wider to
`PEEK_CRACK_MAX` over `PEEK_CREEP_SEC` (7 s). Let go and it closes. Behind it is one fixed picture of the
hallway, laid out like the blueprint and seen from your door. The crack opens from the door's right edge, so
the kitchen opening (first on the right) shows first, then the bedroom door, and the far end (the arch into the
living room on the left, the bathroom's door facing you) only when wide. Lights are on only where she is. From
From Monday, holding it past `LEAN_DELAY` is lean in (below); the quick glance is gone (O4, #460). **The crack also opens your ears** (#158): shut, the door makes
everything of hers low, dull and quieter; from its first crack she comes through full and clear, so a quick peek
tells you what she is doing even where the crack can't see her ([screen.md](screen.md), Audio).

| She is | Through the crack | Crack | Can she see you |
|---|---|---|---|
| Kitchen, tea | Warm light, her at the counter from behind, as the lean shows her (waiting, reaching for a mug, the mug; 0.405.0) | Narrow | No |
| Bedroom | The door ajar, a light strip under it (her phone: a cold blue glow) | Medium | No |
| Asleep | The bedroom door ajar, dark | Medium | No |
| Bathroom | The far door, light under it | Wide | No |
| Shower | Steam under the far door, a frosted silhouette in its glass | Wide | No |
| Bath | Steam; ajar, candlelight in the gap | Wide | No |
| Living room, TV | Blue flicker in the opening and on the wall, her bare feet on the armrest | Wide | A little |
| Hallway / moving | Her, head to toe (big when she is at your door) | Any | Yes, fast |

If she is in the hallway or living room she can notice (`PEEK_SEEN` rates, times how open the door is, so
seeing the far end costs more risk); a red bar fills, and if it fills **she comes to check, and that visit is all it costs** (#593, `visits.ts` spottedInHall;
Paweł, 2026-12-24: it charged Mood +8 twice and Flow, and she was in before the switch to Excel could end). It is always a check, whatever she was coming for,
its reason `spotted`; from the far stage or a walk past she gets the hallway's normal warning (3 s with the handle); in the hallway already she comes no sooner,
and there are at least the alt-tab's lag and `PEEK_SEEN_SPARE_SEC` left. She sees him once a visit. Kept as they are: the goodnight and the Eclipse's visits (no check),
and her tease (she calls, she isn't in the hallway). With the handle already turning it is too late, as ever. Rejected: a fine on top of the visit (one mistake cost 31 Mood, a first catch 15).
From the hallway she notices in about 2.5 s; with the TV on, the living room
comes into view at 6.4 s and she notices at 8.7 s (`npx tsx test/peekcrack.ts`). `python3 test/scripts/peek.py`
screenshots every row (`test/peek_sheet.png`).

**Lean in** (fan-service steps 7 and 12, V12 #77; grid doc 7l; `src/systems/lean.ts`, the page's `lean.js`). From
Monday (O4), holding the door is his turn (#381, `docs/design/lean-control.md`): over `LEAN_DELAY` (0.6 s) he swivels and
leans to the crack in the webcam while the battle slides off the right screen and the inside of the door slides in, the slit
shut; then the door opens to its full width (`LEAN_OPEN_SEC`, `LEAN_SLIT` 160 px) and the right screen is his view through it. Let go during the turn: a glance, it plays back; let go leaned in: back in
`LEAN_OUT_SEC`. The door is always wide open (Paweł, 2026-12-23, #585): the wheel that opened it from 24 to 160 px, with its creak, felt awkward and is gone.

**The lean is a search** (0.407.0, #579, [lean-rooms.md](lean-rooms.md)). The flat is four rooms side by side, each seen flat from the front at one
fixed close size (she stands 379 px): living room, kitchen, [he starts here], bedroom, bathroom; 3679 px long, `data/leanFlat.ts`. There is no wide view. Every lean opens on the
dark wall in the middle, never on her. There is no pointer: **pushing the mouse left or right scrolls the view that way** and it keeps going until a nudge
back (`leanPush`; touching the screen's edge is a full push), at `LEAN_SPEED` (360 px a second) at most, so a quick swipe finds nothing; at `LEAN_ON_HER`
(0.35) of that while she is in the slit. Near her the view slides up or down to her picture (`LEAN_NEAR`), never before. In the lower right corner the minimap, and a
gold "move" until the player has looked round once (banked). Search times at full push, the right way first: kitchen 0.9 s, sheet mask 2.7, yoga 3.0,
bath 3.5, couch 4.5, the bedroom about 1. The first lean ever opens 420 px from her. A room she is in with its door shut shows the shut door (the shower, the toilet, a
shut bath). **The bedroom** (0.409.0, #581, [lean-bedroom.md](lean-bedroom.md)): each night she is on the phone or she reads, and later she sleeps, the lamp off. Let go of the door and you're back. While you lean: **Eyes busy**
(no skills, no Flow), the battle and the desk out of view; in the webcam he turns round in his chair, leaning to the
crack, the door open a slit.

**Her timers** (step 12) are drawn into her scene, three stages each (just started, about halfway, the last
stretch): her yoga (standing, on the floor, lying flat; the video's line), the couch (the TV's intro, episode, climax and credits, the line along its bottom),
the bath through the door ajar (the foam, the wine, the candles), the kitchen (she waits; reaches up to the
high shelf for a mug; holds it once the water is poured), the sheet mask (smoothing it, scrolling, peeling it off). The shower and the toilet: the door shut.
Seen, never told: nothing in the UI says where she is or how long she'll be.

**Her lean sprites** (0.239.0, #339; the kitchen, the sheet mask and the tells 0.240.0, #341; `docs/design/her-sprites.md`). In
playtest builds yoga, the couch, the kitchen and the sheet mask show Paweł's placeholder sprites instead of the rig: three stages, her
tell (her head turning: the warning) and spotted (when she sees you),
all at one size, 379 px standing (`tools/art/her_lean_pass.py`), drawn raw in her shared 24 colours, 1:1, behind the couch's back and the tub's rim. No steam: it covered
her, and the water is heard (Paweł, 0.405.0). An activity shows only its whole
set; a release build shows the rig.

**The rooms' pictures** (0.407.0, `render/leanRooms.ts`). In playtest builds four AI placeholders, `lean_room_<id>`, 480 px tall and 1120 or 853 wide, each in its own 48
colours (24 turned the mugs brown), no dither: the view scrolls and a dither would crawl. `tools/art/lean_rooms_pass.py` makes them. The shut door is code-drawn. The TV, the
wine and the candles are drawn over them by her stage. No snack bowl stands by itself (Paweł, 0.416.0, #591: it looked bad):
a bowl is only in a picture of her holding it, the couch fakeout's. Paweł's own must keep the size and the furniture's places. Missing (a release): flat blocks of the same
rooms (`LEAN_CODE`) and the rig. Replaces the one painting from the door's real point (0.263.0): it was true to his eye, but it had to be wide, and wide gave her away.

**She can see you.** From where she sits she glances at your door after `LEAN_LOOK_GAP` (2 to 4.5) s of him watching her, then every
`LEAN_LOOK_AGAIN` (1.2 to 2.5) s: her tell first
(`SPOT_TELL_SEC` 0.5: she pauses, her head turns; the eye over the slit half opens, blinking), then she looks for
`LEAN_LOOK_SEC` (1.6 s) and, **while he sees her** (#566, Paweł 2026-12-22; [lean-sight.md](lean-sight.md)), the red bar fills: `LEAN_SPOT_RATE` (0.7) a second.
**Every glance leaves `LEAN_TELL_BAR` (0.3) on the bar, dodged or not** (Paweł, 2026-12-23, #586: there were ways to keep looking at her and she did nothing). It drains slowly (`LEAN_SPOT_DECAY` 0.05 a second), only while he
isn't watching her. Letting go starts nothing over: she keeps her glance, the bar and that she has felt it (`LEAN_MEMORY_SEC` 15, or till the bar is empty). So a stare ends in 4 to 6 s of watching, letting go
at every glance and leaning straight back in after about 10, looking off her at every glance after about 12 (`test/scripts/stare.ts`; before: 7 to 14 s, never, never). A look of 3 s now and then costs what it did. He sees her when the slit really shows `LEAN_SEE_PX` (40) of her pixels, whatever hides the rest; with her out of the slit
her next glance waits, the bar drains and the eye over the slit is shut. No view (the sims) counts as seen. Full: "Enjoying the view?", you let go (the door shuts), and **she comes to check** (watching her
H4, 0.343.0, [watch-her.md](watch-her.md)): a peek walking from the room she's in, near or far, never a fake-out, her doorway
line one of the spotted ones ("Hi, spy."). In Monday's first hour no visit may come: she says her line and stays on the couch, and the feed leaves out "She gets up." (#587). Excel up is a pass, the game up a catch. Never in Monday's scripted first lean. Being
seen pays nothing (it was Goodwill +10 at 40+, else Mood +5). **The slit opening creaks** into her Noise bar, from Tuesday:
`LEAN_OPEN_NOISE` (5) x her hearing now, a chip at your door; a hold let go during the turn makes none. In the hallway or on her
way, the glance's old rule stands (she sees you fast and comes over). Spying pays no Goodwill.

**The hall mirror** is parked (2026-12-23): the flat view has no hall. It is off week two's list (`WEEK_TWO_ADDS`); the Shop item stays locked.

**Taught on Tuesday** (week one 2b, #196): the New tonight Heads-up ("your door shows more"), her yoga first (no visit
meanwhile), the tutorial's three Lessons: `lean1` at the door ("She's busy. Hold your door open to lean in and
watch."; holding the door ends its crawl), `lean2` on the slit ("Push the mouse sideways to look for her. Let go to close the door.", till he finds
her or lets go), `lean3` at her first tell ("Let go now, or she sees you.", the game crawls till you let
go: it never spots you; it waits until she is in the slit, on the next lean if he lets go first). The first lean
can't be told on in its first `LEAN_FIRST_SAFE_SEC` (4 s).

**Visit telegraph.**

| Stage | Before she looks | Cue |
|---|---|---|
| Far steps | `TELEGRAPH_SEC.far` (5 s) | Steps, tempo shows her mood (muffled with the headset on) |
| Hallway | `hall` (3 s) | Louder steps; her bare toes in the light gap under the door |
| Handle | `handle` (0.9 s) | The handle turns |
| In | `VISIT_IN_SEC`, longer for her lines (below) | She stands in the doorway and checks |

The column is the time left before she looks, so the walk from far is 5 s in all: far steps 2 s, the hallway 2.1 s, the handle
0.9 s (slippers start `SLIPPERS_EARLY_SEC` earlier; socks are silent in the far stage, the fluffy socks always).

**Time to read her** (V1, 0.372.0, spec `claude/loot-night-visit-length.md` §2; Paweł decided 2026-12-20: he
couldn't read her lines before she left). One formula, `readSec(text)` = its typing (`HER_SAY_CPS`) + `HER_READ_BASE_SEC` (1.5) +
`HER_READ_PER_CHAR_SEC` (0.04) a character. A pass or caught visit stays at least `readSec` of everything she said (her opening line and
her verdict), from `VISIT_IN_SEC` to `VISIT_STAY_MAX_SEC` (5.5), counted in real seconds from the door's opening: looking busy in Excel
(her timer x1.5) never cuts it short. A catch later in the visit (switching back) stays for its own line from that moment. Meh, rude and
silent reactions (a chat at the door, an aside) hold at least `readSec` of her line; sweet keeps `ANSWER_STAY_SEC`; the lap sit keeps its
own. The dev panel has the three numbers.

**Near and far** (watching her H2, 0.341.0, [watch-her.md](watch-her.md)): from a room next to yours (`ROOM_DISTANCE` next: the
living room, the kitchen, the hallway; the room she was in when she decided to come, `doorFrom`) her walk skips the far stage: her
end sound, then the hallway and the handle, 3 s in all. From the bathroom and the bedroom (woken: the bedroom) it is the 5 s walk.
Every kind that walks; the tease keeps its own call. `NEAR_SKIPS_FAR`, and the dev panel's Real life tab flips it.

`FAKEOUT_CHANCE` of the far steps just walk past ("She walked right past.", said once she is there, #551; never the room, #584); from near, a fake-out is the hall stage only (she
walks past, quiet).

**Visit types** (`src/systems/visits.ts`). Each type asks for a different answer, so the player has to
read the cue, not just alt-tab every time. The type depends on what she was doing (`VISIT_BIAS`, table
below); `VISIT_RANDOM` (25%) of the time it is drawn from `VISIT_FLAT` instead (Peek 2, Snack, Chat, Cuddle),
so the activity is a good bet and never a promise. Only the types that are in tonight are drawn (the week: peeks and
snack runs from Monday, chat from Tuesday, cuddle from Thursday; one that is out falls back to a Peek). Cuddle is only
drawn while she is happy (green). Woken visits are always Peeks. On a night that brings a new type (Tuesday chat,
Thursday a snack run that finds cans) her first visit is that type, early and safe ([night.md](night.md), the first
chance). On the first Monday the her-note names the hallway cue (`VISIT_CUE`) and the cue that
ends each activity (`END_HINT`); later nights rely on the sound. Onboarding: [night.md](night.md).

**What she was doing predicts the visit** (`test/predict.ts` prints the odds):

| She was | End cue (`END_CUE_SEC` before she moves) | Likely visit (about 75% bias + 25% flat) |
|---|---|---|
| Watching TV | Credits music | Chat or Cuddle (about 43% each in green; Chat 80% otherwise) |
| Making tea | The boil peaks and the switch clicks off | Snack run (80%) |
| Bathroom | Running tap | Peek (85%) |
| On her phone | A short goodbye jingle ("ok bye love you") | Peek (85%) |
| Shower | Hair dryer | Cuddle 55%, Peek 35% (Peek 88% when she is not green) |

Each cue plays once per activity, through your door like any other sound of hers: low and dull while it is shut,
clear while you peek (#158); no room makes it quieter, so you know where she is by what the sound is.
The activity's loop stops when its cue starts. Sounds and files: [screen.md](screen.md), Audio. Listening now tells you that she is about to come *and* what to clear.

| Type | Hallway cue | She checks | Your answer | Outcome |
|---|---|---|---|---|
| Peek | Quick light steps | The screen | Excel on screen | Pass: Mood `PEEK_PASS_MOOD`. Fail: caught |
| Snack run | Plates clinking | The desk, never the screen: she comes with the plate and her phone, eyes on it ("Made you a plate. Hang on, Mom's texting.": the phone is the tell, T5); from Thursday she looks up at the desk as she comes in (`SNACK_GLANCE_SEC`), then back to the phone | During the footsteps the Goblin Fuel button reads "Hide cans": click it (or G) to shove them under the desk; you can keep playing. Then "Take the plate" within `SNACK_TAKE_SEC` | Plate: party +20% HP, Mood `SNACK_PASS_MOOD`. Plate ignored: Mood +3. Cans in sight (or mid-Goblin Fuel): she confiscates one, Mood +`SNACK_FAIL_MOOD` (not a catch) |
| Chat | Humming | The screen, then your ears | Excel on screen, then answer 3 questions (`CHAT_ASK_SEC` each, sweet / meh / rude, shuffled) while staying on Excel. Headset on: she is muffled ("...?", no pills, "Headset on. (H)") and each question left unanswered is silence | Each answer is the answer table's, applied at once (**One rule for every answer**, below): sweet she stays a bit, meh the next question, one rude ends it, silence costs as rude. 2 or more sweet: Goodwill `GOODWILL_CHAT`. Back to the game mid-chat (her sweet stay included): caught |
| Cuddle (green only) | Slow, soft slipper steps | Nothing | "Come here" or "One sec, babe" (`CUDDLE_ASK_SEC`; no answer = one sec) | Cuddle minigame below. One sec: Mood +`CUDDLE_REFUSE_MOOD` |
| Good night (green at bedtime, once) | Soft, sleepy steps | Nothing | Nothing to do | She stops at the door (her sprite wears your gaming hoodie): "Night, babe." "Don't stay up too late." No game text says what she wears (Paweł, 2026-12-20). Mood `WALKBY_MOOD`, then she goes to bed ([eye-candy.md](eye-candy.md)) |
| Tease (Saturday and Sunday) | No steps: her soft "babe?" (`TEASE_CALL_SEC`) | Nothing: she knows you're gaming | Look at her: the pointer on the webcam view with the game on screen (`TEASE_LOOK_SEC` in total) | Looking: Goodwill `TEASE_GOODWILL_PER_SEC` a second, Eyes busy, then a blown kiss. Ignored (`TEASE_SEC`): "Baaabe." once more (`TEASE_ESCALATE_SEC`), then she leaves pouting, Mood +`TEASE_IGNORE_MOOD`. Never a catch |
| Come to bed (Friday on, after 01:00, once) | Her sleepy "babe...?" | Nothing | Look at her, or "Coming, babe" | As the tease, in your hoodie, half asleep: looking pays x`BED_TEASE_GOODWILL_MULT`, ignoring costs x`BED_TEASE_MOOD_MULT`. Coming, babe ends the night like Sleep at that hour and the morning is the green one whatever her Mood |

**The bath and her requests** (fan-service steps 8 and 13, #93, #88). On Saturday and Sunday her shower is a bath
(table above). While she is in the shower or the bath she can't come to your door; the shower is also your break
(nothing from real life starts), the bath is not: the phone and the dog go on, and the doorbell waits till she's out.
From the bathroom she asks for things, one demand at a time like the rest of real life (she waits if something else
has you):

| Request | When | Her window | Bring it | Ignore it (`ASK_SEC` 15) |
|---|---|---|---|---|
| "Babe, towel!" (`TOWEL_CHANCE` 0.5 of showers and baths, from Saturday) | As she gets out, in place of the hair dryer or the drain | TOWEL! "I forgot my towel. Bring me one?" | Bring her a towel: `TOWEL_AWAY_SEC` 10 away from the PC (the away card: Bringing her a towel; in playtest builds the right screen shows `towel.png`, an AI placeholder at 492 x 360, 1:1, in place of the dimmed screen and the chair, the card on top and moved to the left, x 8, so she is fully visible, 0.221.0). She opens the door in her towel, steam behind her: "My hero." Goodwill +`ASK_GOODWILL` 15; then the hair dryer or the drain | Mood +`ASK_IGNORE_MOOD` 10, "Fine. I'll get it myself.", and she comes to your door in her towel, dripping: a Peek, catch rules apply |
| "Babe? My feet are dying." (Tuesday; again on a later night till he has done it, #623, #624) | 21:45 to 23:00, from the bedroom | BABE? One answer | Coming.: the foot massage ([massage.md](massage.md)) | Nothing: "Never mind." |
| "Babe, bring my wine?" (`WINE_CHANCE` 0.5 of baths) | `WINE_AT_SEC` 25 to 60 s into her bath | WINE? "Bring my wine? It's on the counter." | Bring it to her: `WINE_AWAY_SEC` 12 away. "Mmm. Thank you." Goodwill +15; her bath goes on | As the towel: she gets out for it, by way of your door |

Saturday's first bath has its own wine, and his hands after it (#623, [massage.md](massage.md)).

Her routine waits while she asks and while you bring it. Back early from the away card (its close box) counts as
ignoring her. Her voice is a sound of its own (`babe`: the tease's "babe?", "baaabe.", "babe, towel!", "babe, wine?").

**Selfies** (fan-service step 5, #92). From Friday, one in three (`SELFIE_CHANCE`) of her texts after midnight (the
waking meter's "are you coming to bed?") carries a photo: a mirror selfie in your jersey, or under the duvet ("its
cold"); with a top gift on tonight, the mirror one is in it. It sits in her chat as a crop with a gold ring and its
`SELFIE_SEC` (60) s; tap it and the whole photo opens in a window beside the phone (hands busy; its close box, Esc or
a click outside closes it), Goodwill +`SELFIE_GOODWILL` (5) the first time. Not opened in 60 s: "Jessie unsent a
photo." Face-down or a dead phone, you miss it. No Gallery (2026-11-20): her chat keeps the ones you opened.
**Playtest builds show AI placeholder pictures for the two selfies** (0.221.0): `selfie_hoodie` (the mirror one; she wears his
hoodie now) and `selfie_bed` (under the duvet), each the whole photo at 180 x 240 in `src/assets/scenes/placeholder/`, shown 1:1
in the photo window in their own colours. The bubble crop (74 x 54, the photo at its own pixel size) starts at x 53, y 38 for the
hoodie and x 37, y 64 for the bed (her face: Paweł's own picture since 0.423.1, #609) (`SELFIE_ART` in `src/data/sceneArt.ts`). Every jersey variant (`jersey:fury`, `jersey:cathoodie`,
...) shows the hoodie picture: an AI picture cannot wear her gifts. Without a picture (a release build, which never carries them,
or no file) the code-drawn selfies show with their own crops. Paweł's `own/` files, same names and sizes, win with no code change.

**The tease** (fan-service step 1, #85). On the weekend she comes to your doorway because she wants you, not to check
on you: Saturday `teases` 1 to 2, Sunday 2 to 3 (the week's plan in `NIGHT_SCHEDULE`). The first is due
`TEASE_FIRST_SEC` play seconds in, the next `TEASE_GAP_SEC` after the last, each only when real life is free (one
demand at a time); a boss wind-up or a legendary on the floor brings her up to `TEASE_HOT_EARLY_SEC` early, so she aims
for the worst moments. No footsteps: a soft "babe?", and she leans on the frame. Her window turns pink (label HER, a
dotted rose line under it that runs fast once she asks again, three hearts that fill as you look). Looking at her is the
pointer on the webcam view (an eye cursor there) with the game on screen: while you look, his back is to you (he turns
to her), the skill bar reads EYES BUSY (no skills, no Flow building) and Goodwill rises with a +N tag on its bar. Excel
on screen counts as ignoring her. She never catches you: she knows what you're doing, and the cost is only Mood.

**Come to bed** (step 2, #89). From Friday, once a night, she gets up after `BED_TEASE_AT` (and not before 01:00) in your
hoodie, half asleep: label COME TO BED, the seconds in the corner and a "Coming, babe" pill (ends the night). Taking it
ends the night like Sleep at that hour (the same sleep debt), even mid-battle, and the morning is the green one; Sweet
still goes by her Mood. Looked at or ignored, she goes back to bed.

**The cuddle minigame.** The look is `claude/loot-night-cuddle-window.md` (0.225.0, replacing grid doc 7g's). The right screen
shows the picture of the two of them on the couch, her head leaning into him, at 1x; her window sits at the right screen's
8, 150 (bottom left, over his hoodie, so her face is never under it). The window is the scene frame's (the opener's frame,
`sfFrame`): a plum body with a quiet heart lattice, her name on a rose tab, a purple header ("CUDDLE BREAK", the hint, the
crimson close box), a sunk board and a purple footer. Her breath, a small heart in a ring of 11 px that breathes with her,
goes once round a big heart over `CUDDLE_SEC`; the heart's line is lilac stitches ahead of her and a rose track behind,
so it shows the time left. Keep your hand (the cursor, drawn over her window) on her breath (`CUDDLE_RADIUS`, 17 px on the
grid: the drawn ring is a target inside it, not its edge): the ring goes solid rose, a dotted halo shows and hearts float
up. Warmth fills the big heart from the bottom (purple and plum, then purple and pink once past `CUDDLE_PASS`) and the bar
in the footer with the pass mark's little heart. **Her face** in the picture: a smile when it opens and whenever the hand
is off her breath, eyes closed while on it, annoyed while too fast and on pulling away, sleepy on a pass, a smile after a
fail. Hard cuts, each face held at least `CUDDLE_FACE_HOLD_SEC` (0.3 s) so a hand at the ring's edge does not flicker. After
the end the window stays frozen with her last face for `CUDDLE_OUTRO_SEC` (her visit's own 1.6 s), then the game is back.
The four pictures are AI placeholders for the playtests (`cuddle_smile`, `cuddle_eyes_closed`, `cuddle_annoyed`,
`cuddle_sleepy`, 492 x 360, `CUDDLE_ART` in `src/data/sceneArt.ts`; redone in 0.431.0: [couch-v2.md](couch-v2.md)); a release build carries none and shows the same window
over the battle dimmed to 42%. Rejected: the old code-drawn close-up in the window's corner (#87, removed; the picture is
her now). Warmth builds near the dot, drains when far, and drops fast when
the mouse moves faster than `CUDDLE_JERK` ("too fast!"). Warmth ≥ `CUDDLE_PASS` at the end: Mood
`CUDDLE_PASS_MOOD`; below: +`CUDDLE_FAIL_MOOD`. The close X means pulling away for the game (refuse
penalty). While cuddling, the party keeps the safe autopilot, Flow is frozen, and the phone and dog wait.

On Peek and Chat, switching back to the game while she still stands there gets you caught. On a Peek she watches
you work: busy in Q4 she leaves sooner, idle she waits and asks what you are working on ([desk.md](desk.md), Q4). Switching to
Excel takes 1.5 s ([desk.md](desk.md)): commit on the hallway cue or earlier.

**Caught (ladder per night).** Every catch: the scare and a sting, Mood +`CATCH_MOOD`, and Guilt (party
−`GUILT_DMG` damage for `GUILT_SEC`, [synergy.md](synergy.md)). 1st: Flow reset too. 3rd and later: she turns the
monitor off for `MONITOR_OFF_SEC` and Flow resets. The price goes by the count alone, never by why she came (Paweł, 2026-12-23).

**The caught screen** (0.417.0, #592; spec `claude/loot-night-caught-visits.md` §7; the rules' side `systems/caughtShot.ts`). Why she came
picks her picture and her line; what she wears always wins, so she never changes between the door and the full screen: the towel
and the tank top keep their picture on every catch.

| When | Picture | Lines' pool (`CAUGHT_LINES`) |
|---|---|---|
| 1st: her own visit / a chat | `caught_letdown` | `own` / `chat` |
| 1st: she spotted him at the door / the switch to Excel was still running | `caught_smirk` | `spotted` / `lag` |
| 1st: Noise | `caught_worried` (the slipper) | `noise` |
| After yoga, the sheet mask, woken | `caught_tank` | `yoga`, `mask`, `woke` |
| After the shower, the bath, a request he ignored | `caught_towel` | `wet`, `bath`, `asked` |
| 2nd / he goes back to the game while she stands there | `caught_glare` | `second` / `back` |
| 3rd and later | `caught_click` (at the screen) | `click` |
| She pulls the plug | `unplugged_cord` | `plug` |

No line says "again" on a first catch. The scare is `SCARE_SEC` (a white flash, an interlaced punch-in, a shake that settles; no shake
from the 3rd on), with the door hitting the wall (`cg_burst`; `cg_turn`, no door, when he turned back while she stood there, and for the plug; #596). Under her line, what it cost (`caughtCost`). **The night is held** (`caughtHolds`) until a click or a key, or
`CAUGHT_HOLD_SEC` (20 s); so the monitor's `MONITOR_OFF_SEC` start at the click. Clicks and keys while it is up never reach the game; her
click gets through the alt-tab's and the empty chair's input guards.

**The eye after a visit** (`EYE`, `render/caughtView.ts`, `render/page/caughtfx.js`). **CAUGHT:** a crimson eye slams open with "1 of 3
tonight", flies to its slot on her Caught row, and the row counts it when it lands. **LET OFF:** she saw the game and let it go (the first
chance, Goodwill, the excuse): a pink eye shuts, with the reason. **SAFE:** she looked and believed him: a small moss eye shuts on the Caught
row. A visit that never looks at the screen (a snack, a cuddle, a tease, goodnight, any visit in the Eclipse) shows none. A tutorial step
waits under the eye and the dark (not under SAFE).

**The dark, the 3rd catch** (`DARK_EYE_AT`, `DARK_BOX_AT`). The click turns the monitor off: the glass, the taskbar, the keys, the desk, her note and
the game's sound go; only her stats stay lit. His glasses go dead, then two eyes open in the dark, blink, look about, and sweat. Then the monitor's own box,
"HDMI 2 / No signal / Entering power saving in 5 s", counts the time left. What is in his hands stays lit, alone: the phone, Goblin Fuel, the lean.

**The plug** (`PLUG_DARK_SEC`, 3.6 s). When her Mood runs out: her picture with all his cables, a click, the picture tears, black. Outlines only,
his mouth falls open and his soul leaves with its glasses on; no click and no key does anything. Then the results. The sims have no view: the night ends at once.

**A release** carries none of the pictures and shows the baked portraits by the count (`caught_img.js`) with the same lines, eye and dark. Paweł's `own/<id>.png`
wins with no code change. Rejected: a price per reason (he can't read a price list while her steps are in the hall, and cheaper Noise visits would pay him for
being loud); a shouting 3rd picture (it reads as really angry); WE NEED TO TALK on every catch.

**Lean visit.** `LEAN_CHANCE` (25%) of non-fake visits while Mood is green: no check. She leans on the
door frame, barefoot, one foot rubbing against her other calf, smiling. Mood `LEAN_MOOD`.

**Bed phase.** From Friday (the week, [night.md](night.md)): from the night's bedtime (`NIGHT_SCHEDULE` bed: 00:00 on
Friday, 01:00 on the weekend; Monday to Thursday she stays up), at the end of her current activity she goes to bed. No patrols,
Mom stops calling (the boss still pings). Asleep, what she hears fills a Waking meter instead of the Noise bar (each event
times `SLEEP_HEAR` 0.8, the door seal, of Slumber and the pyjamas; it drains `WAKE_DECAY`; no floor, so a steady fight drains
away and spikes wake her; the Noise bar is 0 while she sleeps). At
`WAKE_TEXT` she texts "are you coming to bed?" ([desk.md](desk.md)); a reply lowers Waking, ignoring
raises it. At `WAKE_UP` she gets up and comes to your door (never a fake-out), then goes back to bed.

**One rule for every answer** (0.226.0; `claude/loot-night-her-asides.md` §2, `docs/design/her-asides.md`; Paweł
2026-12-07: when she asks, you can answer; one table for every answer, no free answer). A chat visit, the lap sit, the
lean-in and her asides all use one table (`systems/answers.ts`), applied the moment the answer is given:

| Answer | Player sees | `addMood` | And then |
|---|---|---|---|
| Sweet | Mood +3 | `ANSWER_SWEET_MOOD` −3 | She stays a bit: her reaction holds `ANSWER_STAY_SEC` (3) before she goes or asks the next thing. You stay put meanwhile |
| Meh | Mood +1 | `ANSWER_MEH_MOOD` −1 | She leaves now (in a run of questions: the next after `ANSWER_NEXT_SEC`, or her line's `readSec` if longer) |
| Rude | Mood −4 | `ANSWER_RUDE_MOOD` +4 | She leaves now and leaves you alone: her next visit `RUDE_DELAY_SEC` (30) later. A run of questions ends |
| Silence | Mood −4 | `ANSWER_SILENT_MOOD` +4 | Nothing gained. In a run, the next question follows |

Each answer is a trade between her Mood and your time at the screen, so the right one depends on the fight. Goodwill stays
a whole-conversation reward (2 or more sweet), so the Mood rule stays one rule. Her reaction to each answer shows in her
window ("Hehe. Okay.", "Mhm.", "Wow. Okay.", "...Okay then."). Rejected: the chat's whole-visit scoring (2 of 3
sweet; silence as meh; two rude to end it) and the instant headset penalty ("Are you even listening?"): a player had to
learn three different rules for one person.

**Her asides** (0.228.0; `docs/design/her-asides.md` §3, `systems/asides.ts`). From Tuesday (the week's `quip` key) she can ask
a question during a visit, answered by the table above: after she believed the screen on a peek, when you sat idle in Excel
during it, at the sealed door (each `QUIP_CHANCE` 20%, on the asides' own dice), and always on her good-night walk-by (from the
walk-by pool, answered from the game: it has no check). At most `QUIP_MAX_PER_NIGHT` (2) a night, the walk-by not counted;
never on the visit right after a chat visit, never on a chat, lap sit, snack run, cuddle, tease, come to bed, a lean, a fakeout
or a caught visit. While she asks (`QUIP_SEC` 8) she stays in the doorway: the game on screen is a catch, except on the
walk-by. Her window (and the chat's and the lap sit's): SHE ASKS (rose), the seconds, her line, her bar, three pills stacked
full width, her line and the answers big (the `head` face), nothing on a pill saying what the answer will do (Paweł, 2026-12-22;
[her-asides.md](her-asides.md) §2, "How it looks"); after an answer her reaction in her bubble; with the headset on "...?", no pills and "Headset on. (H)"
(taking it off shows the pills with the time left). The questions come from `HER_ASKS`, a deck per context in the
player's prefs.

**Promises and her memory** (0.229.0; her-asides §4 and §4b, `systems/promises.ts`). Some sweet answers are a promise (only
her reaction says so), a debt she comes back to collect. `bed` ("Ten minutes, promise", her walk-by): she checks `PROMISE_BED_MIN`
(10) game minutes later; still up, "Ten minutes, you said." and Mood -8 (`PROMISE_BROKEN_MOOD`); one a night. `later`: her next
visit is a chat. `tea`: her next visit is a tea run, the snack run with a mug ("Your tea."), Take the tea for Tiredness
-`TEA_TIRED` (3); ignored, as a plate. One `later` or `tea` waits at a time; a new one replaces it. The save keeps this week's
count of rude answers (asides, chats, the lap sit, the lean-in; silence is not rude) and of bed promises kept (the night ended
by Sleep before she checked) and broken (she checked, or the night ended another way), in `herWeek`; a new week starts them
again. Nothing reads them yet: her evening lines and notes will (the next batch). No numbers change with the counts.

**She leans into your face.** After a passed visit, while she is happy (`LAP_CHANCE` 40%, at most every
`LAP_MIN_GAP_SEC`), she leans in between you and the screen: in from outside the right edge, over the whole
frame (the webcam, the monitor, the desk; the rest dims), bent forward with her head tilted, chest up, her body
running off the bottom right (`drawHerPeek` in `src/ui/her.ts`, `drawLapFx` in `src/ui/deskFx.ts`; her picture is
the prototype's until Paweł's art). Her line and your answers are in her PC-98 window, bottom center (#207, #379;
`render/page/herask.js`, grid doc 7m): centred on x 320, its bottom on the frame's bottom edge, growing upward over the keyboard, the taskbar
and the bottom of the monitor on purpose (Paweł 2026-12-11: her questions take the focus), swallowing clicks on its body and tab: her name on a pink tab, SHE LEANS IN in rose (no count, #378) with her seconds, her line in
beige, her time in a pink bar, your three answers as pink pills (rose under the pointer). Hotkeys still work (#9). No visits or phone meanwhile. She asks
`LAP_QUESTIONS` (3) questions, `LAP_ASK_SEC` each, with a sweet, a meh and a rude answer, shuffled. Each answer is the
answer table's (below; Paweł 2026-12-09: the lean-in too): sweet, she stays leaning a bit longer; one rude, she gets
up ("Fine. Enjoy your report."; she believed Excel, so the lean-in talks about the report, #552) and her next visit comes `RUDE_DELAY_SEC` later; silence costs as rude. Two or more
sweet: she kisses your cheek and leaves happy (Goodwill `GOODWILL_LAP`). After any lean-in, no visits for
`LAP_CALM_SEC`. Poses change with each sweet answer
(a finger on her lips, twirling her hair, her chin on her fist).

**On your lap** (fan-service step 10, #86; grid doc 7m), a step up from leaning in. From Saturday, at Goodwill
`LAP_GOODWILL` (70) or more, a chat visit becomes a lap sit: she hums her way over as for a chat, then comes in and
sits on your lap facing the monitor to watch you play. No check, so the game on screen is fine (Excel too):
her window is the dialogue window with ON YOUR LAP (no count, #378) and KEEP PLAYING. The back of her head and her shoulder, backlit by
the screen, cover the battle's left third and run off the frame's bottom (the renderer's `lapOver`); you play
around her, the side panel stays clear. In the webcam she sits on his lap, him behind her (a stand-in for Paweł's
art). She asks three things about the game (`LAP_SIT_ASK_SEC` 10 each; sweet / meh / rude, each the answer table's;
one rude answer gets her up; 2 or more sweet, the chat's Goodwill). A question ignored is silence and she takes your mouse: "You stopped talking to me. My turn!",
"my turn!" by her head, the skill bar's plate SHE HAS THE MOUSE (skills blocked) for `LAP_MOUSE_SEC` (3) or till you
answer her ("Okay, I'm here.", "Give it back!", "The boss!"); it counts as one of her three. On a rare or better drop
"ooh, shiny" by her head. She gets up after the three or `LAP_SIT_SEC` (20) at most.

**How she looks** (fan-service step 3, #90; `systems/wardrobe.ts` herLook). Her outfit comes from what she was
doing, so it tells you where she has been: on the couch (TV) a knit sweater and socks, with the remote; in the kitchen
your hoodie, bare legs and slippers, with a mug; the shower or the bath the towel wrap and turban with droplets;
anything else the cream wide-neck tee and shorts with the pink clip (on her phone, the phone); woken, her sleep shirt.
On top: home from work, Monday to Friday before `WORK_CLOTHES_UNTIL` (21:00), her work blouse with the collar undone
and a dark skirt, socks (not in the water); getting ready for bed, on her phone in the bedroom after
`BED_CLOTHES_FROM` (23:30), her pajama shorts; the walk-by and come to bed, your gaming hoodie and slippers. The yoga
set is there for Tuesday's yoga (lean in, #77). Contact shadow on the hallway floor, painted toenails when barefoot.
The colours sit on her panel's PC-98 sixteen, so the dither keeps the cloth solid.

**Her doorway sprites** (0.238.0, #338; `docs/design/her-sprites.md`). In playtest builds the code-drawn her in the doorway is
replaced by Paweł's placeholder sprites (AI direction tests from one character sheet: a black wavy shag with bangs, a white oversized
tee, grey shorts, barefoot; one outfit for the alpha, so the outfits above and her gifts do not show on her in the doorway). 14
poses, 106 x 159 each on one feet line (`src/assets/her/placeholder/her_<pose>.png`, `data/herSprites.ts`), drawn RAW in their
shared 24 colours over her panel's dither and under its UI (`render/page/her.js` herSprite), clipped to the
doorway. Which pose (`doorPose`, view only; no rule reads it): a peek while she checks (her first `HER_PEEK_POSE_SEC` 1 s in the
doorway) `peek_around`, its cut edge under the doorway's right frame; believed `stand_neutral`; an aside or a chat question `ask`;
idle in Excel or the seal `suspicious`; after an answer sweet `stand_smile`, meh `stand_neutral`, rude `hurt`, silence `stand_pout`;
the snack run and its Thursday glance `plate` (`stand_smile` once taken); the tea run `tea`; the tease `tease_lean` (on the right
frame, as the code-drawn her; mirrored from the batch in 0.239.1), escalated `tease_stretch`, happy `blown_kiss`, ignored `stand_pout`; come to bed and the walk-by `come_to_bed` (in her tank top since 0.242.0; no hoodie in any sprite);
the lean visit (she just looks) `tease_lean`; caught `suspicious`; a cuddle ask `ask`, refused or meh `stand_pout`; anything else `stand_neutral`.
Straight from the shower or the bath (0.402.0, #569) `towel_happy`; `towel` (wet-haired, annoyed) for the towel or the wine ignored and where she
would pout, look hurt or suspicious; a snack run and after a cuddle the tee. On the couch fakeout's night, from the couch, to check on him or to
chat: `pink_door`. She walks away in what she wore, or the door shuts at once ([leave-outfits.md](leave-outfits.md)). No blink. The toes and socks under the door stay code-drawn. The set shows only whole: a release build (no placeholder)
shows the code-drawn her; every sprite is in `AI_PLACEHOLDERS`, so the release is refused if one's bytes are in it.

**The fakeouts** (0.377.0, #527; spec `claude/loot-night-fakeouts.md`, `systems/fakeouts.ts`). Three once-a-save moments where he sees
part of her, thinks she's undressed, and she isn't; each a variant of a built moment, no new system. **A** (unknowing): the first lean of
a night from Tuesday that opens on her at the couch with her show; every couch frame is A1 for the rest of that night, her tell A1 with her head turned (0.414.0, #589) (from behind,
slumped, her hair, bare shoulders and the bowl above the couch back) and spotted is A2 (turned round,
kneeling, forearms on the couch back, the tube top); the spotted visit as built. **B** (unknowing): a weekday photo, `fake_couch`, on the
couch at any TV stage from Tuesday, "Saved you a spot.", riding the selfie rules; its bubble is its own picture (74 x 54, painted whole,
`SELFIE_ART.preview`), the only bubble that isn't a crop of its photo (Paweł, 2026-12-21 11:38). **D** (knowing): the first tease
escalation of the save, Saturday or Sunday, never come-to-bed: D1 (peeking round the right frame, her fingers drawn over it) instead
of `tease_stretch`; looked at for `TEASE_LOOK_SEC`, D2 (jumped into the doorway, arms past it, drawn in front of the frame) instead of
`blown_kiss` (its top rose, as A2's), her line "Made you look." with the Goodwill as built; ignored, the pout as built. Each once a save (`g.fakes`), at most
one a night (`n.fake`); A spent at the lean's start, B when sent, D at the escalation; no dice (each the first moment it fits); no cost
beyond the built moment's. Only with every one of its pictures loaded (the browser says, `setFakeArt`): the sims and a release carry
none, so they never meet one and the built moment plays as before. No Gallery (2026-11-20), so nothing unlocks. Her sprites in her 24
(`tools/art/fakeout_pass.py`; A's two since 0.413.0 `fake_couch_pass.py`, #588: Paweł redrew them for the flat living room, at his place and size, the snack bowl in her picture, so the code-drawn one is hidden that night); A2's tube top is flat rose, her panel's pink, the one colour added to her 24 for it (her 24 have no pink; snapped, it went to a
skin tone and A2 read as topless; Paweł 12:22). B and its bubble picture: their own 24, and her face's skin in 48 colours of its own (Paweł
12:08 and 12:22: her blush), the bubble's face unlevelled. Accepted losses on A's night: no couch stages and no
tell (the built tell is in the white tee and would give it away). Rejected: a skin-tone outfit, the bath or a shower silhouette.

**Her hallway sprites** (0.241.0, #342). Through the peek's gap, in playtest builds: `hallway_far` (79 px, where the code-drawn her
stood at the hallway's end), `hallway_near` (141 px, at your door: the visit's hall and handle) and, once she has seen you peeking
("What are you doing?!", `systems/peek.ts` spotted), `hallway_caught` until she comes in (`n.peekCaught`, view only: no rule reads it).
Feet where the code-drawn her's were, drawn raw in her 24 through the gap's clip, as the doorway's. A release shows the code-drawn her.

**Her feet change her footsteps** (#90): barefoot as always; slippers louder (x`SLIPPERS_STEP_VOL`) and heard
`SLIPPERS_EARLY_SEC` (2) earlier (her walk starts that much sooner); socks quieter (x`SOCKS_STEP_VOL`) and only from
the hallway (the first 2 s of her walk are silent, cues included); the fluffy socks (a gift) not at all, only the
handle. The light gap under the door shows her toes, or her socks or slippers.

**Her gifts** (fan-service step 4, #91; the Shop's For her). Each takes a slot, feet or top, and she wears one gift per
slot a night: the newest the night after you buy it, then one at random of those you've given her. The first time she
wears one, Goodwill +`GIFT_GOODWILL` (20) ("She's wearing the fluffy socks you got her."). A top gift goes over the set
(not over the towel or your hoodie); a feet gift over her feet (not out of the water). Every gift has a trade-off
(Paweł, 2026-11-26):

| Gift | $ | Slot | Trade-off |
|---|---|---|---|
| Fluffy socks | 79 | Feet | She loves them: her steps are silent, the only warning is the handle |
| Knee socks | 99 | Feet | White with two stripes: her steps are heard 2 s later, quieter (as socks) |
| Fury tee (Goblin Fury merch) | 129 | Top | A catch costs half the Mood (x`GIFT_FURY_CATCH_MOOD`), but she peeks more (Peek weighs x`GIFT_FURY_PEEK`) |
| Pajama set | 149 | Top | On nights she goes to bed, `GIFT_PJ_BED_MIN` (30) min earlier, and the waking meter fills x`GIFT_PJ_WAKE` faster |
| Cat-ear hoodie | 199 | Top | One more tease a night, any night (`GIFT_CAT_TEASES`), and looking at her pays x`GIFT_CAT_GOODWILL` |

She wears them at your door, on your lap, in the crack, in her selfies (the mirror one). The mornings' CGs are baked
(drawn flat with her likeness, #208; she sleeps in your tee) and don't change with the outfit yet (Paweł's art). Expressions follow the situation: suspicious while she looks, smile when she
buys it, angry, then furious with an anger mark on later catches, pout when woken, blush and wink on lean
visits and when she leans in. A small reaction bubble (?, !, heart, ...) over her head.

## Decisions

- **One dialogue system on the desk** (#378, 0.361.0; spec `claude/loot-night-dialogue.md`, Paweł approved the lists and stills
  2026-12-20): if she wants an answer, it's the dialogue window (the lean-in's plum window with the Jessie tab, bottom center,
  `herask.js` askWin): the chat, the lap sit, her asides, come to bed, the tease, the snack and the tea, the towel and the wine, the
  cuddle ask, the first Monday's turn (her reply types into the same window). If she's just talking (a reaction after an answer, a
  bark, a line from the doorway), it's her bubble; any narration around the quote goes to the feed, as her toasts split them. The band
  under his head keeps only what he can hear or tell (the last-heard line, footsteps, the door, asleep, third-person notes such as
  "She is talking to you."); it holds no line of hers and no pills. No count of steps anywhere (CHAT, ON YOUR LAP, SHE LEANS IN).
  One of her windows at a time: her bubble is hidden while the dialogue window is up. The lap sit's small `lapSay` window is gone.
  The overheard phone line in LISTEN (`"Ok, bye, love you." She is off the phone.`) stays in the band (build call: heard, not said to him).
- **Her questions in her window** (0.137.0, #207; the UI audit after Paweł: update every window the latest redesign
  never touched). The leaning-in questions kept the prototype's DOM speech bubble and white pills in its handwritten
  font; now they use her PC-98 window as her moments do (7m). Her own picture stays the prototype's (her art is
  Paweł's). My calls: her line moves from a bubble by her face into the window (a dating-sim text window), the window's
  top stays put while the answers come and go; a click on a pill is answered before anything under it.

- **Her words are speech bubbles from behind the door, not feed lines** (0.102.0, #139; Paweł, 2026-11-27): the game
  chat is the PC's log, and she is in the flat, not in it; a manga bubble from the door puts her voice where she is.
  The quotes are taken from her lines as they are logged, so every line of hers follows without being rewritten.
  Rejected: her quotes in pink in the feed (still the PC talking for her), a bubble by her panel's note (it is her
  status, not her voice), a bubble pointing at the door when she is in view (it covered her face), a long tail into
  the door's seam (0.102.0; Paweł asked for a normal short one, #143).

- **Lean in as approved, with the build's activities** (0.85, V12 #77): the couch is her TV, the kitchen her tea, the
  bath her weekend bath (its door ajar half the time, shut otherwise), the sheet mask a new once-a-night activity before
  bed, the yoga a new one from Tuesday (weight 1, 45 to 70 s; 60 to 90 made Tuesday's visits too sparse). Her glances
  are a cycle (busy, tell, look) only while she sits somewhere she can see your door; in the hallway the glance's old
  rule stands. The first tell holds until you let go (a crawl that teaches the timing). One full look
  fills the red bar. The view is cast every frame at about 20 fps (the
  grid doc's 6 to 22 ms); casting once per lean position is the next step if it costs. The build's corner of the crack
  (Monday's glance) follows the plan change. Rejected: keeping the build's plan for the lean (the crack saw the
  bathroom door edge-on and a sliver of the living room).
- **Her gifts' trade-offs are Paweł's** (2026-11-26): the proposals, taken as they were. She wears one per slot a night
  (the newest first) so a gift you just bought shows the next night and each trade-off is on for whole nights you can
  plan around, not per visit. The cat-ear hoodie's extra tease comes on any night, so it is not dead before the
  weekend. Rejected: wearing every gift at once (the top gifts would fight), and gifts as one-use like the flowers.
- **The outfit set follows the build's activities** (0.84, #90): the couch is the TV, the kitchen the kettle; home from
  work is a clock rule (weekdays before 21:00) rather than an activity, and getting ready for bed is her phone in the
  bedroom after 23:30 until the sheet mask (#77) gives it its own. Light pastels (a beige knit, pale pink, pale
  satin) read see-through after her panel's dither, so every new cloth sits on one of her sixteen colours, and the
  bust's white sheen stays on light cloth only (on darker colours it dithered into two dots).
- **Selfies follow her texts after midnight** (0.84, #92): her bed texts come from the waking meter, so a quiet night
  brings none; a photo is the reward for half waking her. Rejected: a goodnight text of her own (a new demand on
  Friday that nothing in the week asked for).
- **The lap sit has no check** (0.83, #86): at Goodwill 70 she trusts you, so she comes to watch you play, not to see
  what's on screen; what it costs is the battle's left third and, if you ignore her, your mouse. It comes as a chat's
  humming, so a player who tabs to Excel is not punished (her window says KEEP PLAYING). Ignoring her takes the mouse
  once per question rather than ending the visit, as the page draws it (2/3 is her "My turn!"). Rejected: the lap sit
  from Goodwill 50 (week-one doc), and leaving it on the build's lean-in (#65), which keeps its own place as Tuesday's.
- **The bath is not a break** (0.82, #88): the shower's 90 to 120 s are the week's safe window (nothing from real life
  starts), but the weekend is where she wants your attention, so in her bath the phone and the dog go on, she asks for
  her wine and her towel, and only her own visits wait. With the bath as a second shelter Saturday and Sunday got easier
  than Thursday (41 and 44 s between demands); as it is they run 32 and 31. The doorbell waits for her to get out (a
  bubble tea pulled her out of the bath otherwise). Rejected: the bath as a shower with requests (the weekend easier),
  and the towel request on weekday showers in week one (the schedule has it from Saturday).
- **Ignoring her request is a visit, not a flat cost** (#93, #88): she gets it herself by way of your door, so the Mood
  is the small part and the risk is the doorway (a Peek). Taking it costs 10 to 12 s away from the PC with the party on
  autopilot. Back early from the away card counts as ignoring her: the close box has to mean something.
- **The tease and come to bed are never a catch** (0.81, #85, #89): she isn't checking on you, so the game on screen is
  the point; ignoring her only costs Mood (x1.5 at bedtime). Looking is the pointer on the webcam with the game up, so
  it costs something real: Eyes busy (no skills, no Flow) while a fight goes on, and she comes early for a boss wind-up
  or a legendary on the floor. Her teases are scheduled (first 50 to 90 s, then 70 to 110 s apart) rather than rolled:
  rolled odds gave 0.25 a Saturday in the sims, scheduled gives 1 to 2 and 2 to 3 as planned. She may come during a
  boss wind-up, which no other real-life demand does. Rejected: a key to look (the pointer is where your eyes are);
  Excel as looking (she wants you to stop hiding, not to look busy); counting her as a demand in `REAL_LIFE_GAP_SEC`
  terms, which would push the dog and the phone further apart on the weekend (it is one: nothing else starts while she
  is there).

- **Her questions lean into your face, over the whole screen** (0.49.7, #65, Paweł's review): she comes in from
  outside the right edge, part of her off screen, the way someone leans between you and your monitor. Rejected:
  sitting on the desk over the battle area only, with the side panel left usable (#49): it read as a window on
  the PC, not her getting in your face.

- **Her windows in the redesign's look** (0.71, V9 #74). The cuddle's rules stay as they were, in the old window's
  units: the renderer draws the same heart at half that size round its own centre, so the ring and "too fast" mean
  exactly what they did (34 and 900 there, 17 and 450 on the grid) and no number moved. The plan is drawn in the
  page's blueprint look but from the game's own apartment: the page drew the layout approved for lean in (the bathroom
  at the far end, the bedroom off the hallway, an arch, the hall mirror), which the game gets with V12 (#77) together
  with who hears you from where (`ROOM_DISTANCE`) and the crack's new view. A plan showing rooms the game doesn't have
  yet would teach the wrong hearing and the wrong crack. The layout is data in `ui/plan.ts`, so V12 changes data, not
  drawing. What is behind the plan is dimmed four times a second and the sheet drawn once (the page redrew both every
  frame, 15 to 25 ms). Rejected: the page's layout now (wrong until V12); a frozen picture behind the plan (the night
  goes on under it).
- **The caught screen in the redesign's look** (0.70, V7 #72). The portraits are the handoff's baked ones and keep
  her glasses (the redesign's 2026-11-20 decision: all character art is a stand-in until Paweł draws it). The cost
  line comes from the game's rules and numbers, not the page's three fixed lines: those left Guilt off the 1st and
  3rd rungs, and Guilt has been on every rung since the echoes. **Changed in 0.417.0 (#592):** the night is held until his click,
  so the cost can be read and the 3rd catch's dark is whole. Rejected: the scare alone (unreadable); the page's fixed lines (they misstate the 1st catch).

- **Snack run never looks at the screen** (0.17): rewarding the player who reads the cue with staying in
  the game is what makes the cue worth reading. Hiding the cans costs one click during the footsteps,
  the same seconds an alt-tab would take.
- **Activity-biased draw, not a shuffled deck** (0.22, replaces the 0.17 deck): a night has only 2 to 4
  visits, so variety already comes from her moving between activities, and a deck would fight the prediction
  (it would hand you a Snack run after she watched TV). The 25% flat draw keeps the cue from being a
  promise. Rejected: pure random (hid the types, nothing to read), fixed order (learnable, no tension),
  100% prediction (listening becomes a lookup table).
- **Cuddle is forced, so it is safe**: the party keeps the normal autopilot. Refusing is the risky answer.
- **Alt-tab lag forces early commitment**, which makes information (blueprint, peeking, headset off)
  worth having. Without it the safe play was waiting for the handle.
- **Distance does not apply while she is asleep.** She is always in the far bedroom then, so it would only
  halve the bed phase's difficulty in disguise; the bed phase keeps its own Waking tuning.
- **The headset replaces a Listen action.** Hold-Space-to-listen cost nothing in an idle game; taking the
  headset off for a moment empties Zone, so listening has a price.
- **The blueprint never shows her exact position**, and peeking is risky; partial information is the FNAF part.
- **Peeking shows the hallway, not a map marker** (0.34, replaces the pink cloud that shrank onto her on the
  blueprint). What you learn depends on how long you dare to hold the door: the crack creeps wider, the near
  kitchen shows at once, the far rooms only when the door is wide and easiest to notice. Your door is at
  the hallway's end, so the picture is plain one-point perspective down its length (0.49.6, #64; it used to be
  explained as hand-placed, from a door in the hallway's side wall). Rejected: an "eyes adjusting" blur or mosaic reveal (mixes pixel sizes with the pixel art);
  keeping the cloud on a smaller map (a marker in all but name).
- **Last heard is one line of text** (0.34): the blueprint was meant to show it but never did. A line keeps
  the sound-first rule (the last sound, never her position) and frees the blueprint for the layout.
- **FNAF mechanics, not the horror look.** Her world is warm and sweet; danger shows through her face,
  the note colour and the sounds.
- **Tone:** openly sexy pin-up, never explicit: flattering poses, bare-feet moments. The rule: `eye-candy.md`,
  "How far it goes".
- The visit type is labelled only on the first Monday; afterwards the sound is the only tell.

## Planned

- **More visit types** (rest of #12, later nights): Hug from behind, Help me, Coming to bed?, How do I look?
- **Bias for the later visit types**: Hug from behind joins the shower row, Coming to bed? joins the bedroom
  (#18 follow-up, with #12).
- **More pre-emptive actions** (#20): the framework and three are built ([preemptive.md](preemptive.md)).
- **Eye-candy moments** (#22): shower panel, "Wanna join?", hoodie walk-by and more: [eye-candy.md](eye-candy.md).
- Room ideas (#25): audible end cues per activity (credits music, kettle whistle, flush and tap, shower →
  hair dryer → silence), a quiet run while she sleeps (snoring stops 3 s before she wakes), her phone
  call with pacing and eavesdropping, laundry.

- Per-night behaviour modes (Cleaning, Bored, Suspicious walking silently): [archive/campaign.md](archive/campaign.md), #3.
- Goodwill bank and Raid pass: [synergy.md](synergy.md).
- Outfit unlocks: #6. Hand-made sprites: #5.
