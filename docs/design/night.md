# The night

## Now

**Flow of a night.** Title → her evening, Tuesday to Sunday (`evenings.md` §2; a warm answer starts the clock at 20:15) →
20:00 in the city (`startNight`) → dungeon floors, trips back to the city any time between battles → the night ends → results
screen → morning screen → next night (her evening first, again).

**The week** (#56; `T.NIGHT_SCHEDULE`, `systems/week.ts`; spec `claude/loot-night-week-one.md`, approved for now
2026-11-24, numbers to tune after the playtests). Nights are weekdays. `S.g.day` is the night you are on (0 = the first
Monday, saved): any ending but the plug moves on to the next; **unplugged, you play the same night again** ("Tuesday,
again"), RPG progress kept; `nightsPlayed` counts every night played. Each night brings its things and everything from
earlier nights stays on. What is not in yet does not happen and is not shown: no hint before its night (`on('dog')`).

| Night | Comes in | Visits | She goes to bed | The night ends |
|---|---|---|---|---|
| Monday | Her routine; the party of four (Hixx from night 1, [dungeon.md](dungeon.md)); peeks and snack runs (a plate: no cans to find yet); Q4; picking up the phone: the Shop (Silent keys, Flowers), her chat | x1 | stays up | 01:00, as a Sleep (no Tiredness yet) |
| Tuesday | Chat visits; the headset (Zone); her leaning into your face after a pass; Tiredness, and the night runs past 01:00; the Ergo chair; **lean in**, her yoga (the night opens with it) and the hall mirror in the Shop ([her.md](her.md)) | x1.65 | stays up | dawn |
| Wednesday | The phone rings: the courier, Mom, the boss; Messages: Text her and Raid night? | x1.2 | stays up | dawn |
| Thursday | The dog (first at 90 s, then every 120 to 180 s); cuddle visits; the boys' call (once); the Goblin Fuel (the Drink button, 3 cans topped up each night, snack runs look for them; the Fuel, the fridge and the chew in the Shop); the smart home: the battery, Charge, the Home app and its devices ([desk.md](desk.md)) | x1.3 | stays up | dawn |
| Friday | She goes to bed: her sheet mask before it, the waking meter, her texts (one in three with a selfie), the good-night walk-by; the Witching Hour after 01:00; "come to bed" after 01:00 with Coming, babe ([her.md](her.md)) | x0.85 | 00:00 | dawn |
| Saturday | The weekend: she's off and wants you: 1 to 2 tease visits (look at her); her shower is a bath, and not a break (the phone and the dog go on); "Babe, towel!" and "Babe, bring my wine?"; at Goodwill 70 a chat visit is her on your lap ([her.md](her.md)) | x1.9 | 01:00 | dawn |
| Sunday | The weekend, more: 2 to 3 tease visits | x2.3 | 01:00 | dawn |

- **Visits x** scales her odds at each activity's end, the shortest and longest gap between visits
  (`DOOR_MIN_GAP_SEC`, `DOOR_MAX_GAP_SEC` divided by it) and how fast she gets through her things (not the shower).
- **Monday's 01:00** ends the night as a Sleep (the run banked, no sleep debt), mid-battle too; the feed warns
  `BEDTIME_WARN_MIN` (15) before. Sleep still opens at 23:00.
- **The quiet easing** (F2, #281; `systems/ease.ts`, `T.EASE_*`; `test/ease.ts`). A night unplugged twice in a row is eased from the third attempt, one step
per attempt, at most two (the third and fourth), and it is gone the moment the night is passed; it never carries over. The levers are the ones he cannot
see: the enemies' max HP -10% a step (bars are proportional; the Gaoler's fixed HP too), her visit timer x1.1 a step (fewer visits), her tell before a catch
(the lean visit's look) +0.3 s a step. Never his party, the items, prices, drops, the stars' targets, the Deep floor, or **enemy damage**: it shows as a
number on every hit, so easing it would be a number he can see (the first plan, -5% a step, was dropped for that). The log records each step (`ease`,
the night, the step); the player is told nothing. Checked first: no tooltip or panel shows an enemy's max HP.

**After Sunday** (week two is TBD, Paweł): the week starts again with everything on and nothing new tonight; each
  weekday keeps its own visits, dog and boys; she goes to bed every night (`WEEK_TWO_BED` 00:00 on weeknights, 01:00 on
  the weekend); Monday runs to dawn.
- **The night's name** is everywhere: the feed's 20:00 line, the phone's date and her chat's separators,
  the results ("TUESDAY · RESULTS"), the morning ("Tue 07:40", "Start Tuesday night"; after the plug UNPLUGGED, what
  it cost and "Tuesday, again"), the title ("Continue · Tuesday", read from the save).
- **The boys at 20:00** (grid doc 7m; `data/voice.ts`): every night of week one the phone rises into your hand while
  the night waits, at The Boys' chat. The boys are **Billy, Mike and Lance** (#102, #109; their characters are Hudzor,
  Hixx and Arkbishop, the cast of 2026-11-27): **Billy** is loud and panicky (he calls, he opens the chats), **Mike** the
  calm organizer (he posts the raid time), **Lance** dry and deadpan, a few words a line. They call **Age of Judgment**
  (the RPG's name in the fiction, #102) "aoj". Their lines riff on 80s and 90s action films and old MMOs and arena
  shooters (an inside joke for Paweł's friends) and read as plain gamer talk without them: no film, character or game is
  named, and a quote is kept exact only up to five words. **The first Monday** is their chat, live (`FIRST_CHAT`), paced
  to **the launch** (#127, below), its bubbles by stage since 0.220.0 (`CHAT_LAUNCH_STAGE`;
  `claude/loot-night-launch-skip.md` 3): six, one at a time, each after the name and three hopping dots (1.6 real s,
  `CHAT_LAUNCH_TYPING`; a soft tick as each lands). Each belongs to a stage and its dots start a set number of real
  seconds into it, so on a no-skip first boot they land at about 1.8, 3.6, 6.5, 10.1, 23.9 and 27.9 s; **a skip drops
  every bubble of the stages it jumps over not yet landed, half-typed ones too.** The desktop: Billy's realm is up; the
  DOS boot: Mike "launching. never skipping this intro" (it lands early in Halsky Labs; was "still can't skip the
  intro", untrue since the skips); Halsky Labs: Lance "good. it's the best part"; Procrastination: Billy "this intro
  looks like an old crack intro lol" (his own intro: the boys only ever see their own screens, Paweł 2026-12-09); the
  title: none (its sounds stand alone); the login: Lance's own login, "in. arkbishop ready to be ignored again", then
  at the Log in press Mike's "we're at the cathedral. get in", landing with the town. Cut in 0.220.0: Billy's patch
  notes and Lance's healer nerf (a pair), Billy's night spawns. **On
  this first boot the phone sits over her panel** (#152, Paweł): centred on the left panel, so the launch shows whole on
  the monitor and the phone covers you on the webcam; no phone on the desk meanwhile; after Let's go it goes, and every
  later time it comes up in its usual spot. Until
  the town is in **there is no button** (#142, Paweł: no "Age of Judgment is loading" pill), and Esc, Enter, the home bar and the
  close box do nothing. **As the town comes in (T 40), the gold Let's go appears and the night waits for it** (#142,
  Paweł: the player clicks to go on; it went down by itself in 0.101.1); Enter, Esc and the home bar work too. Then
  the night starts (the How-to cards are gone, #195: his first thought comes up in it). **Until Let's go,
  nothing else answers** (#173, `ui/hold.ts`): every click in the game,
  on the desk, in her panel and on the phone (but Let's go itself), every bag drag, the door and
  the plan, and the keys (which already went to Let's go) are refused with a soft "nope", so the party
  can't walk into a dungeon that isn't running yet. **Let's go asks for you:** while it waits it breathes (gold to pale);
  after a refused click (for `LETSGO_NUDGE_SEC`, 4 s) or once it has waited `LETSGO_HINT_SEC` (6 s), it blinks faster
  with "press to start the night" in gold under it, the phone gives a little shake on the refused click, and the
  tutorial's arrow points at it with its callout behind it ("Press Let's go on your phone to start the night.
  Nothing else answers until you do."; no close box, the clicks go through; not banked, #194). `python3 test/hold.py` checks and shoots
  it.
  **The boys always text, never send voice notes**
  (#108): **from Tuesday** it is the same live chat, three bubbles (one from each, `NIGHT_CHAT`): banter about her and
  the raid in their chat voice, **never how to play** (#141, Paweł: the boys only talk about your girlfriend in the
  group chat, never like a tutorial; the tutorial teaches tonight's new things): Tuesday "is she still doing the
  yoga thing in the living room?", Wednesday "we'll call you mid-raid. as is tradition", Thursday "goblin fuel restock
  day", Friday "witching hour at 1. i've seen drops you wouldn't believe", Saturday "she's bored. you're the
  entertainment.", Sunday "monday the patch drops. tonight we farm". After the plug the boys react the same way (Billy
  "game over man. GAME OVER.", "tuesday again then.", Lance "all that loot, gone like tears in rain", Mike "she pulled
  the plug? mid-raid??"; `replayChat`), under "Tuesday, again". These
  nights' chats are paced to the launch from the login (below): the dots start as the login fades in and the bubbles land
  1.6, 3.6 and 5.6 real s in, the last with the town (`CHAT_LOGIN_LAND`; 0.220.0); the replay's fourth 2 s after, with
  the town already in (`CHAT_LOGIN_GAP`); no button until the town; then Let's go (#142; `chatDown`), and the night starts (its stopping thought first, #196). The message stays in The Boys' chat
  until the next call. Week two has no chat (nothing new): the phone comes up empty while the login plays, Let's go
  with the town.
- **What the boys say in the dungeon** is not in the phone any more (#248, #249; [party-voices.md](party-voices.md)):
  Billy, Mike and Lance talk in bubbles over their heroes in the dungeon and on the cathedral's steps in Ravenhold, from
  the pool in [party-lines.md](party-lines.md). The phone's Boys' chat keeps the real-life lines (the raid invite, your
  missed call, Raid night, her on her way, a clean tab-out); `BOYS_MOVED` in `data/boys.ts` lists the moments that moved.
- **The launch** (#127, the v2 redesign; [aoj-world.md](aoj-world.md) §6 to §7b; `systems/launch.ts`,
  the screens `render/page/aoj.js` and `logos.js`, the sound `ui/launchSound.ts`): before the first night the PC
  launches Age of Judgment on the monitor while the boys' first chat comes in: launch seconds 0 to 40 (`LAUNCH_SEC`),
  about 28 real s since 0.220.0. One clock for the monitor, the chat and the sound: T starts when the chat comes up,
  stops while paused, and runs at a rate per stage (`launchRate`, `LAUNCH_STAGES`, `LAUNCH_RATE`; real s in brackets):
  the desktop 1.6x (2.0), the DOS boot 2x (1.5), Halsky Labs, Procrastination and the title 1x (4.4, 6.4, 8.0), the
  login to the Log in press 1.5x (3.6, its typing faster), the load 4.8x (2.0, every night); the night's clock waits all
  through it. **The skips** (0.220.0; `claude/loot-night-launch-skip.md`): a click anywhere on the screen or Space
  (`launchPress`) takes a new player from Halsky Labs to Procrastination, from Procrastination to the title and from
  the title to the login; the desktop, the DOS boot, the login and the load never skip. **A player who has seen the
  launch** (the settings' `launch`, rev 1, set when T first reaches the login on any launch; the dev panel's New player
  wipes it) skips anything before the login straight to it. Never in a stage's first 0.35 s (real,
  `LAUNCH_SKIP_GUARD_SEC`), never on a key repeat; Enter adds nothing, Esc still pauses; no "click to skip" label. A skip
  jumps T to the stage's start and lands with a 0.2 s 8 x 8 Bayer dissolve from the last frame
  (`LAUNCH_SKIP_DISSOLVE_SEC`); its sound fires nothing it jumped over and the theme and the rain pick up at the new T,
  faded in over 0.5 s. No input, the first boot is about 28 s; clicking through, about 11 to 13 s; a seen launch clicked
  at once, about 6 s. The beats: Windows 98 and the Age of Judgment icon (the broken halo)
  double-clicked (0 to 3.2 s); the engine's start-up lines (to 6.2); **Halsky Labs**, the publisher, its mark Paweł's
  logo as a two-tone pixel mark (`HALSKY_MARK`, `tools/halsky_mark.py` from `docs/ref/`; to 10.6);
  **Procrastination Studios**, the developer, its sine scroller snaking under it (to 17; 2 s longer since #151 and #153 so the
  scroller can be read; both logos redrawn for #133: each holds once it is in and the next screen fades in over it,
  dithered, `LAUNCH_XFADE` in `aoj.js`); the title, rain and lightning over the fallen angel, the halo forged, JUDGMENT
  struck (to 25); the login, "dutch" and nine stars typed, Log in (to 33); logging in and the world loading (to 40). Then the town fades in from black (dithered, 0.9 s, `LAUNCH_FADE_SEC`) and the feed
  gets the realm's welcome, "Welcome to Age of Judgment. The sky has judged. Ravenhold endures." (empty before; #145:
  "have fun, don't get caught" read as the game knowing about her). **The whole launch on the first Monday
  only; every night after it starts from the login** (Paweł; replays, "Monday, again" included, and week two too;
  `voiceNote`'s `launch`: `full` or `login`): T starts at 25 (`LAUNCH_LOGIN_AT`), the login fades in from black
  (dithered, 0.6 s, `LAUNCH_LOGIN_FADE_SEC`), the typing and the Log in press at the login's 1.5x, then the load
  (#149; T 30.4 to 40 in 2 s, `LAUNCH_FAST_FROM`, `LAUNCH_FAST_SEC`), the town in 5.6 s, with their sound (only the
  cues from 25 on; the theme from its offset there and the rain, both faded in over 1.5 s,
  `LAUNCH_LOGIN_SOUND_FADE_SEC`). **Above 1x the theme does not follow T** (a 0.1 s resync would restart it about five
  times a second at 1.5x): it plays on at its own pace and, every night, fades out over the load with the rain. The dev panel's "Skip
  the launch" goes straight to its end and stops its sound; the bot sims and `test/` skip it. **Skip intro** (#191,
  testing only, `TEST_SKIP_INTRO`: on in the playtest build, off in the release build, `npm run build:release`): a small dashed button at the top centre of the frame (grid x 280, y 4; 0.277.0, #393, Paweł 12-11: a debug button; it sat in the lower left, over the opener's text box and the night view's room label; top right was rejected, it covers the town panel's Skill Tree tab on the last held screen) while the opener, the launch and the
  boys' chat hold the night; a click ends the launch (its sound stopped) and puts the chat down (it stays in The Boys'
  thread): the town, the night running. `python3 test/skipintro.py`. Its sound and music: [screen.md](screen.md), Audio.
- **The boys' chat between the calls** (#109, #248; `data/boys.ts`, `systems/boys.ts`): the real-life moments post a line
  (or a short exchange) in The Boys' chat, grey, quiet (no banner, no sound, no effect on play), kept until the next call
  or 20:00 chat: the raid invite on the night's first trip down ("it's 20:15" only near 20:15), a call you didn't take,
  a clean tab-out, her on her way, Raid night? open, Raid night? after 23:00. Spaced: `BOYS_GAP_SEC` (40 s) between
  posts, `BOYS_SAME_GAP_SEC` (240 s) for the same moment, a few once a night; the thread keeps `BOYS_THREAD_MAX` (30).
  The in-dungeon moments (a wipe, a crit kill, a boss starting and down, Backstab, the party low, an upgrade or a
  legendary, a clean banked run, a damage buff, the odd line) are the **party's voices**: [party-voices.md](party-voices.md),
  the pool in [party-lines.md](party-lines.md), the engine `systems/party.ts`. Until the bubbles show them (0.168.0) they
  still land in this chat. The old film-quote lines (the sugar crash, your first yawn, a cheap Auction listing, a tree
  node bought, a bad Appraiser reveal, a trash fight starting) are cut: the moment happens, nobody says anything.
  Rejected: a banner or a feed line for them (the phone and the feed carry what wants you; these are flavour you find
  when you look).
- **The first chance** (`first` in the schedule, week one): her first visit tonight is the night's new type, within
  `VISIT_FIRST_DELAY_SEC` (35 s), never a fake-out, and safe. Tuesday a chat visit: caught on it, she lets it go ("Raid
  night? Fine. Just this once.": no catch, no Mood, no Goodwill spent). Thursday a snack run: cans in sight, she points
  at them and takes none, and the plate is still yours. The tutorial's Lessons meet these chances (the footsteps and
  the guided first visit, `chat`, `cans`; the phone's `ring`, the `headset`; lean in's three come with lean in).
- **The dev panel** has a button per night (it restarts the night at 20:00 with that night's rules).

**Measured** (`DAY=n npx tsx test/sim.ts good`, 16 seeds a night; demands = the visits she came in on, phone events and
the dog before 01:00, as the week doc's model counts them):

| | Mon | Tue | Wed | Thu | Fri | Sat | Sun |
|---|---|---|---|---|---|---|---|
| Demands before 01:00 | 3.8 | 3.6 | 6.8 | 10.2 | 9.9 | 10.1 | 11.3 |
| Seconds apart (the model) | 101 (97) | 115 (81) | 50 (48) | 40 (34) | 37 (38) | 32 (27) | 33 (24) |
| Good bot, one night: stars, caught | 3, 0 | 3, 0 | 3, 0 | 3, 0 | 3, 0 | 3, 0 | 3, 0 |
| Good bot, the week in a row (`campaign.py 8 7`, 0.86): stars | 3.00 | 2.88 | 3.00 | 2.88 | 2.62 | 2.50 | 2.62 |
| Idle bot (0.85): caught, unplugged of 8 | 1.9, 0 | 3.9, 8 | 3.8, 8 | 0.8, 0 | 1.3, 1 | 1.9, 4 | 1.1, 7 |

Measured 0.85 (requests from the bathroom count as demands; Tuesday and Wednesday 16 more nights at 0.85). Tuesday is
the model's outlier on purpose: the night opens with her yoga, lean in's first chance, and no visit comes while it
lasts, so her first visit is about a minute later. Wednesday to Friday sit within about 20% of the model; the weekend
is the hardest stretch, 32 and 31 s apart against the model's 27 and 24: the tease
(0.81, 1.3 and 1.7 looked-at teases a night) and the bath that is no break (0.82). Up to 0.81 the sim's `HOME=1`
switch was always on (the shell's own `$HOME`), so Thursday on ran with every device bought; the table is without them.
The good bot always answers her sweetly, and each sweet pass can buy 60 s of calm (her lean), which takes the edge off
the weekend.
Tests: `npx tsx test/week.ts`, `python3 test/week.py` (screens `test/shots/week_*.png`).

**Two clocks.**

| Clock | Runs | Stops | Drives |
|---|---|---|---|
| Night clock | In the dungeon: 1 in-game hour per `SEC_PER_GAME_HOUR` (128 s since 0.188.0, A1 of `balance-targets.md`; it was 96), and a trip to or from the dungeon costs `COST_TRAVEL_MIN` (4 min, was 15), so a night to bedtime is about 8 real minutes of play and the stay to dawn about 18 (the clock's other minutes go to trips and builds). Her routine, the phone script, Tiredness, Sleep, bedtime and dawn run on this clock and moved with it; the pressure (the gaps between her visits, the dog, the phone) is in real seconds and did not. At `MENU_CLOCK_SPEED` (25%) while the floor map is open (the party waits at the stairs). | In the city; city actions cost fixed minutes instead (`COST_*_MIN`). | Bedtime, dawn, sleep debt, Tiredness. |
| Threat time | Always while a night runs, on every screen. | Only the pause menu. | Her, interrupts, the dog, Mood drift, buff timers. |

An item window or the full-bag popup slows nothing (#49): gearing is part of the juggle, done with the fight in
view, and her threats keep full speed either way.

**How a night ends.**

| Ending | Trigger | A run still going | Bag | Sleep debt |
|---|---|---|---|---|
| Sleep | Power button "Sleep" on the taskbar; allowed from `EARLIEST_SLEEP` (23:00), not mid-battle | Banked, floor loot included | Kept | +1 per 15 min past bedtime (01:00), −1 per 15 min before it |
| Dawn | Night clock reaches 06:00 | Lost like a wipe (Souls kept) | Kept | Set to the maximum (`SLEEP_DEBT_MAX`, 20) |
| Unplugged | Mood reaches 100 | Lost like a wipe (Souls kept) | Then the cheaper half of the rest is lost | Same rule as Sleep |

Pending drops go into the bag before the ending is applied. While a run is going, the feed warns 15 game minutes
before dawn and when Mood reaches red ([dungeon.md](dungeon.md), runs).

**Stars: three goals, a star each, no ladder** (#54, 3.1; `endNight`). Unplugged gets none.
- **Deep:** any run tonight reached tonight's floor, `max(STAR_DEEP_MIN, record + STAR_DEEP_OFFSET)` (3 and 0),
  fixed when the night starts (`n.deepTarget`). The greed star: it asks you to push the dungeon.
- **Unseen:** never caught tonight. A forgiven catch (Goodwill) or an excuse she bought doesn't count.
- **Sweet:** her Mood ends below `MOOD_RED`.

The RPG keeps its own record: the deepest floor ever reached, which raises the next night's Deep target.

**The night's end: the results and the morning, one pair in her PC-98 look** (#205; `render/page/nightend.js`,
`render/resultsView.ts`). The night is her plum window over a night sky; the morning is her beige paper over the bed
CG. They share one grammar: a pink name tab with a heart over the window ("Monday night", "Tuesday morning"), a head
line, sections with a heart bullet in rose (SO CLOSE, LAST NIGHT, THIS MORNING), the stars as medallions (earned: a
gold star on a rose disc in a gold ring; missed: the star's outline on a dark disc), status rows with dotted leaders
(dating-sim parameters), and her pink button with a ▶.

**Results screen.** Full frame: a night sky (void dithering into plum toward the town's glow, still stars, a few that
twinkle, a crescent moon) and her plum window centred on it, 404 wide, as tall as it needs. The head line says how the
night ended ("01:00. Bedtime, you log off.", "Logged off at 00:42.", "00:40. Coming, babe.", "Dawn. The sun is up, and
so are you.", "Unplugged." in crimson), a line under it the count ("2 of 3 stars tonight."; unplugged: "She pulled the
plug. Half the bag is gone. Tuesday, again."). Three cards, one per star: the medallion, the name in the head face,
what it asked ("reach floor 3", "never caught", "she ends not furious") and what it pays in the morning ("a chest",
"her trust", "breakfast") or "missed". The medallions land one by one (from 0.35 s, 0.3 s apart: a swell to 1.3 and
back), each earned one with a soft bell a step higher (`sfx.star`) and twinkles round it after. Then the numbers:
Deepest floor and Record ("4, new!" in gold), She ended (her mood's word in its colour: happy, a bit annoyed,
furious), Sleep debt before > after (from Tuesday, crimson when it grew); SO CLOSE with the near misses ("Deep: N
floors short of tonight's target", Sweet's Mood short, Unseen's catches, the run the night ended, the cheapest city
building with the gold and Souls still missing); AT THE APPRAISER with the unknown items as ? chips; the sleep-debt
rule when the debt grew. **Two one-tap questions for the playtest** (#275, G1 and G2 of `balance-targets.md`): "How hard was
that?" (5 chips, 1 easy to 5 hard) and "Play the next night?" (Yes, No), in the window's own look; a tap picks the chip, a second
tap changes it, neither is needed to go on, both go to the playtest log (`tap`; docs/design/tech.md). Her pink "Next morning" button; Enter, Space or Esc too, after `RESULTS_KEY_GUARD_SEC`
(0.8 s), so a key held as the night ended doesn't skip it.

**Morning screen** (grid doc 7h). A PC-98 dating-sim CG of her asleep over the whole frame, in her panel's 16 colours,
drawn flat in 2D with her likeness (her face, long black hair with its cool sheen, pointed bangs, blush, the pink
clip) and an adult woman's proportions (her head about a seventh of her height), seen from the bed's side, picked by
how the night ended (`morningScene`): green, asleep on her side facing you
with a little smile, in your tee, hugging your pillow under the thick duvet, her bare feet out at the foot end, soles
to you, the sun through the blinds in stripes; yellow, the blinds shut, her back to you, her phone lit on the pillow
past her face (its cool glow on the pillow and her hair), one foot out; red, asleep on the couch wrapped in the lilac
duvet with a pout, the TV the only light; unplugged, the empty bed in grey light with the blinds up, the duvet folded
back on her side, her clip in the dent of her pillow and a note with a heart on yours. What matters stays left of
x 430 and above y 320 (the summary and the caption). Drawn by `tools/morning2d/` (`scenes.py --bake` writes
`morning_img.js`). The caption
in a night-plum window at the bottom; the summary in her beige paper window on the right (#205, the results' pair):
the pink tab with the day ("Tuesday morning"; a replay "Tuesday, again"), the head line by how the night ended ("Good
morning", "Morning", "Rough morning"; "Unplugged" in crimson) and the time, LAST NIGHT's three stars as small
medallions with the reward each paid or "missed", THIS MORNING's status rows (Wallet, Gold, Sold overnight, Excel pay
([desk.md](desk.md)), Sleep debt, Best stars), the sleep-debt line, and her pink button for the next night (Enter and
Esc too). **Playtest builds show AI placeholder pictures** (0.207.0; her two selfies and the towel moment have theirs too: her.md): `morning_green`, `morning_yellow`, `morning_red` and
`morning_unplugged` in `src/assets/scenes/placeholder/`, 640 x 360, drawn 1:1 in their own colours, wired in
`src/data/sceneArt.ts` (`MORNING_ART`: which picture each ending shows and which side its summary sits on). The red one's
couch fills the right, so its summary sits on the LEFT (x 8, a field of its entry, not a special case in code); the other
three keep it on the right. Paweł's `own/` files win with no code change. A release build never carries them: without an
`own/` file it falls back to the code-drawn CGs above (the red one's summary back on the right), and the release is refused
if any AI picture's bytes reach the bundle. Decision (Paweł): the red morning keeps the intro's room as drawn, not mirrored;
rejected: mirroring it to free the right side, and refusing the release until the own/ files exist (my call: fall back).
Paweł's stills replace them all. Auction listings pay out here in dollars. **One reward per star** (`toMorning`): loot only comes from the game, so only
the RPG star pays in loot.
- **Deep: a chest:** one item from the normal drop table at tonight's deepest floor, into the bag; a full bag keeps
  it as the next night's first drop (the bag-full window takes it from there).
- **Unseen: Trust:** the next night starts with Goodwill +`STAR_UNSEEN_GOODWILL` (20), on top of what carries over
  (closer to the Raid pass at 40 and Forgiveness at 60).
- **Sweet: Breakfast:** she makes breakfast, sleep debt -`STAR_SWEET_DEBT` (1), so the next night starts less tired.
- **A polaroid per earned star** (0.224.0): the morning shows each earned star's reward as a photo, 100 x 66 in a moon frame
  with a caption strip: the reward's name on the left, its effect on the right. Sweet: "Breakfast" and "Sleep debt -1" ("Sleep
  debt 0" when the night left no debt to take; the polaroid still shows). Unseen: "Trust" and "Goodwill +20". Deep: "Chest" and
  "1 item". A star not earned shows none. The pictures are AI placeholders for the playtests (`star_breakfast`, `star_trust`,
  `star_chest`; her at the stove, her at the bedroom door with a mug, the glowing chest), each in **its own 24 colours**, taken from
  the picture and drawn 1:1: picture colours stay inside the picture, as with the Goblin Fuel can and the sponsor badge. Paweł
  repaints them; the release does not carry them. Without its picture Sweet shows the code-drawn Breakfast photo, Trust and Deep
  show no polaroid (the summary still names the reward). Layout: with the summary on the right (every morning but red) the first
  earned photo sits under the summary, the others beside it toward the picture, above the caption strip, in the order Sweet,
  Unseen, Deep outward from the summary; on the red morning (summary on the left, and Sweet never pays) they sit in a row beside
  the summary. Decision: captions state the effect, not a mood line (the old "in your shirt" is gone).
`S.g.carry` holds Trust and a waiting chest for the next night (saved).

**The end of week one: the cliffhanger** (#312, 0.217.0; spec `claude/loot-night-biomes.md` section 1). Once per save, after the
first Sunday is *passed* (an ending other than the plug, whatever the stars or the floor reached; `night.ts` sets `S.g.weekOne` to
`'due'`): the morning's pink button says Continue and plays it instead of starting the repeat week's Monday. An unplugged Sunday
does not set it (Sunday again); its passed replay does; a second passed Sunday never does (`'ended'`). Nothing plays Monday to
Saturday and no night's rules change. It is Age of Judgment's own news, so the player and the man at the desk get the same tease.
Three steps on the morning's full frame (`systems/cliff.ts`, `render/page/cliff.js`; screen `'cliff'`):
1. **The map**, a still through the still component (`STILLS.week_one_map`, `stillPlay`: the dither, the picture 1:1 in a frame over
   the results' night sky, the card, the dither out; the same read-wait as every still, so the card waits for a click). The
   picture (0.222.0, #317) is the isometric overland map Paweł picked (a Gemini picture through `tools/art/week_one_pass.py`, source
   `tools/art/src/week_one_map_src.jpg`): Ravenhold in the angel's ribs, lower left, lit and clear, the one place that is in the game;
   everything beyond it under a dark "coming soon" veil (dimmer, hazed, misted), with four spots that keep their light: the crypt
   door, the foundry tunnel, the hive's maw and one crimson eye among the far ribs. The card is one line: "Beyond Ravenhold. Next
   week." **No names, no icons, no elements, no mechanic, no callout over it.** The picture is an AI placeholder (an AI direction
   test, `AI_PLACEHOLDERS`), registered with the release guard (`config/placeholders.ts`): a release build is refused until Paweł's
   `own/week_one_map.png`, and refused again if its bytes are in the bundle. The card is drawn over the picture's bottom 37 rows
   (`STILL_CARD_H`), which hides Ravenhold's lower wall, the gate and the two lanterns; the picture is to be redone with that band
   empty.
2. **The boys**, on the phone in hand over the morning (the phone's chat screen, no button): three bubbles each after its typing
   dots (`T.CLIFF`; `data/voice.ts` `WEEK_ONE_CHAT`): Mike "new zones next week", Billy "im taking friday off", Mike "dutch probably
   already thinking of new excuses". They tease him; they never advise on a girlfriend or give him an idea (decided 2026-12-09).
3. **The end card**, in the results' look: her plum window, "End of week one." and Continue (Enter, Esc, a click). No question, no
   rating, nothing that asks for feedback (the gate's second test stays clean).
Continue marks the save and goes to the title. In a playtest build the title then stops: "Week two is coming.", no PRESS ANY
BUTTON, no press goes on (a repeat of week one would muddy the reaction). The dev server's Continue carries on into the repeat week,
and the dev panel has "Carry on past the week-one stop". A reload before Continue plays it again from the map (`weekOne` is still
`'due'`; the title's Continue goes to it, not to the night). The playtest log writes `cliff` with `step: shown` and `step: end`
(night 6, the Sunday's end clock). Decision (Paweł): the cliffhanger exists, three bubbles, no feedback ask, the stop. My calls: it
plays from the morning's button on its own screen (the still component draws over the battle area, which the morning does not
have), the map sits in a monitor frame at 1:1 (whole-number scale), and the end card is the results' window made smaller. Rejected:
playing it over the night's battle area on the monitor (the night is over; its state would run again), and a feedback question on the
end card.

**Tiredness.** The live form of sleep debt, a 0 to 100 meter on the YOU card (desk, bottom right).
- Start: `TIRED_BASE` + `TIRED_PER_DEBT` × sleep debt (10 + 3 per point).
- After 22:00 it rises `TIRED_PER_GAME_MIN` per in-game minute, only while the dungeon clock runs.
  A rested player reaches microsleeps around 00:30; one who stayed up to dawn starts the next night near 70.

| Tiredness | Effect (debuff icon I / II / III) |
|---|---|
| 30+ | Yawns blur the desk for 2 s, every `YAWN_EVERY_SEC` |
| 50+ | Microsleeps every 30 to 50 s: eyelids drift shut over 1.6 s, an almond closing from top and bottom, warm where the light comes through them, the view greying toward them. Any click or key snaps them open (that input does nothing else). Fully shut = dark with one faint seam, "zzz..." and "click or press any key", until you react; you can miss her shadow. |
| 70+ | Sluggish: phone timers 15% shorter, Flow builds 25% slower |
| 90+ | Wrecked (threshold exists; extra effect not built) |

Goblin Fuel lowers Tiredness and blocks microsleeps while the boost lasts (see [desk.md](desk.md)).

**Onboarding (the first night, #28).** No tutorial level and no walls of text; the first night teaches by
happening.
- **The title screen** (#198 to #201, 0.132.0 and 0.133.0; its picture is Paweł's painting since #253, 0.172.0, the new painting since
  0.270.0; spec `claude/loot-night-title-handoff.md`, the package `design-archive-0.158:design/title/`; it replaced the stand-in of
  #195): the real game's title, full frame 640 × 360, outside the fiction (no desk, no webcam panel), shown only when the game opens.
  **Paweł's painting** (0.270.0): her in the hall doorway on the left in a tee and shorts, the window in the middle with the city in the
  rain, him at the desk on the right with the monitor lit; the title only has its own palette, the painting's own 32 colours (median cut)
  plus 20 kept (the overlay's, the game on the monitor's, her face's), 46 in all (`palette()` in `tools/title/photo/bake.py`). Her
  features are re-drawn at grid size (`FEATURES`). The lockup ("Baby, wait" in crimson brush with three hearts, "I'M TRYING TO" on a cloth
  banner, LOOT in carved gold over a heap of treasure) is the old parts scaled to 0.68 (`relayout()`, from the kept `title_parts_src.*`),
  top left at (170, 12), centred on the gap between LOOT's two O's. **No sponsor badge** (its art stays in the _src atlas, unused) and
  **no mirror, no twist hint** (Paweł 2026-12-11, reversing #254: the meta's `twist` is empty; `TITLE_TWIST` does nothing now). The
  studio's mark (HALSKY LABS, 118 × 47, `tools/title/photo/studio_logo.py` from his head, pixel-drawn, its own colours) is a part, bottom
  right (its right edge at 628). One baked picture (`title_base.png` in `page/title_img.js`, written by `tools/title/make_img.py`) with what
  moves drawn over it each frame (`page/title.js`): the game on his monitor in the monitor's own perspective (Paweł's marked quad,
  `SCREEN_Q`), with a flicker and a slow scan band; the rain on the painted window (its own city, streaks and drops); the hall door's light
  breathing (a slow swell and now and then a dip, a share of its pixels one palette step lighter or darker, never on her); a glint across
  LOOT every 6 s and six sparkles; dust in the two lights; her blink (her eyes shut, the skin over them and the lash line a row lower). The
  text, palette-exact with a 1 px void outline: **PRE-ALPHA PLAYTEST** under the logo (Tiny5, 2 px spacing); **the buttons** (0.305.0, #426,
  [title-buttons.md](title-buttons.md)) at the bottom centre once the intro has landed: for a returning player the night that comes
  next ("TUESDAY, NIGHT 2", Tiny5 in her pink, centred on y 268), Continue (gold) and New game (bronze); with no save, or in a playtest
  build after week one ("Week two is coming." in the caption's place), New game alone, gold; the bottom row: "BUILD v…" left (for bug reports), "Play with sound: her footsteps are your warning." centred; in a playtest build, once
  the intro has landed, the Goblin Fuel try-out's can above BUILD (#400, [desk.md](desk.md)). A frame costs about 3 ms.
  **Its sound** (0.270.0, `tools/sfx/title_logo.py`, the cue `title_logo`, placeholder): the logo's build in D minor, once, locked to the
  intro's clock (Baby, wait a dating sim's FM piano and three bell pops; I'M TRYING TO horns and a drum roll; LOOT a metal thud per letter
  at 2.60, 2.75, 2.90 and 3.05 s, then the coins and the glint's bell). It plays only where sound already runs as the intro starts (a cold
  tab is silent until the first input, so there it never plays), starting as far into the cue as the intro is when the cue has decoded,
  and not at all past `TITLE_LOGO_LATE_SEC` (0.6 s; the cue is silent until 0.7 s). A press that skips the intro stops it. **0.276.0 (#392, Paweł 12-11: the cue was lost under the music):** the theme dips `TITLE_DUCK_DB` (6) under the cue, from 0.7 s into it to its end on 0.3 s ramps (its own gain stage on the theme's path only; the cue is not dipped), and `MIX.title_logo` is 1.6 (was 0.8). A press that skips the intro, the speaker, or leaving the title brings the theme back at once (0.1 s). Rejected: raising the cue to "just under clipping" (8 to 12 dB louder than every other game sound), and a change to the cue's file or EQ. The music's speaker silences it too (0.271.0, Paweł): with music off it never starts, and turned
  off while it plays it stops.
  - **The intro** (#201, `TI` in `page/title.js`, 4.25 s): the title builds itself from void in the order the lockup is
    made (0.270.0: smaller, centred and lower; the studio's mark dissolves in with the words, last). The room dissolves in (an 8 × 8 Bayer fade, 0 to 1 s) while the theme fades in; "Baby, wait" is painted on
    left to right with a ragged brush edge (0.8 to 1.5 s); its three hearts pop in left to right, each swelling to
    1.35 × and settling (from 1.45 s); the cloth banner unfurls from its left tail like a flag, its front lifting a
    little, the cloth swelling gently as it comes (about 1 px, a long slow wave, #202) and settling by 3.1 s (from
    1.7 s); LOOT's carved letters drop in one by one, each landing
    with a small bounce and a shake (L's 3 px, the others 2 px; from 2.3 s); the glow of the loot blooms out behind
    them and the heap of treasure rises at their foot (from 2.85 s); the coins drop onto the stack, loose one first and
    the stood one last, while the four loose coins are tossed up out of the heap to their places (from 3.05 s); the
    sponsor badge slid in from the right with an overshoot (3.65 s; no badge since 0.270.0); the words and the studio's mark dissolve in last (3.9 s). Then the
    glint's first sweep and the buttons. Every part keeps its drop shadow as it moves. The last frame is the
    picture pixel for pixel, and from there the title draws as before. **A press during the intro skips it to its
    end** and does nothing more (where the browser blocks sound it also brings in the theme).
    The parts come from the bake: `final6.mjs` writes each part of the lockup and the badge with its shadow
    (`title_parts.png` and `.json`, 23 parts and their 22 shadows; they do not depend on the room behind them), and
    `tools/title/photo/bake.py` writes the room (`title_bg.png`: Paweł's painting, `tools/title/photo/source/`, cropped
    to its centre 16:9, scaled to the grid, into the 16 colours with the overlay's own 8 × 8 Bayer dither), stacks the
    parts on it into `title_base.png`, and marks what moves (`title_meta.json`) by hand-read positions that are named
    constants at the top of the script. The intro's last frame equals the picture exactly (`test/title.py`). An intro
    frame costs about 4 ms and at most about 14 ms once the page is warm (the first frames of a cold page take longer
    with any picture; measured the same on 0.171.0 and 0.172.0), against the test's 16 ms.
  - **The buttons** (0.305.0, #426; the plates, the box and the rules in [title-buttons.md](title-buttons.md)): the first plate is
    focused (an arrow left of it); Up and Down (W and S) move focus, a pointer over a plate sets it; Enter, Space, a click or a pad's A
    press the focused plate (1 px lower, its shade band gone) and it goes on release; a key's repeat does nothing; Esc does nothing on
    the title. **Continue** → the login of the night that comes next (her evening first, the cliffhanger first where due), as before.
    **New game** with no save → the first Monday's whole launch from the Windows desktop (the opener first, the first time); with a save
    → the box "START A NEW GAME?" (NO focused; Esc, NO or a click outside close it, the save untouched; YES erases it and starts the
    first Monday). The box takes nothing in its first 0.35 s. Entering: `press_start`, the next screen at once (the old flash, the
    Bayer fade and the 1.35 s wait are gone), the theme fading out over 1.4 s or into the opener's pad.
  - **Sound** (`audio/title_sfx.py` through `tools/sfx/title_music.py`; placeholders until Paweł's music): the title
    opens the sound on its first frame and reads its state. **Where it runs** (the desktop build, a browser that allows
    it) the theme fades in with the room over its first second and loops. **Where the browser blocks it** (music on) the menu is silent
    until the first gesture: a gesture off the buttons brings the theme in over 0.6 s and the title stays; a click (or Enter) on a button
    is the gesture and enters in the same press, the theme starting with it at full and fading out with the title (#426; the two-press
    rule is gone). **Music off** in the tray: no theme, and the click enters (its sound still plays). The theme is PC-98
    dating-sim FM over King's Field's somber ground (D minor, 70 BPM, 20 bars), a seamless 68.571 s loop a little under
    the launch's theme; the press a rising FM bell arpeggio with a low toll, its tail faded out from 2.2 s so it dies
    away under the next screen's opening (the double-click, or the login's theme and rain).
  - **The press is the page's first user gesture**, so the launch's sound plays. The intro window the stand-in replaced
    ("Loot Night · Raid night. Your guild needs you...", Start Monday night) stays gone: its premise is the launch, the
    boys' chat and the `tonight` thought; "the RPG plays itself" is the `skills` Lesson; Esc is in the pause record.
  - **The painting's decisions** (#253): the picture is Paweł's, in the 16 colours (not Moonwell's 32: the lockup, the
    overlay and the title's rule are the 16, and the 32 would keep the ceiling's orange rays but make the room and
    the lockup two palettes); the window's city and the monitor stay code drawn over it (a still of them would not
    rain); she is lit in the doorway where the old picture had her backlit, so the adult-woman rule (#209) is checked
    on the painting, not on code: by measure she is within an adult's proportions, but her outfit and round face lean
    young at this size, flagged to Paweł on #253. His call: she is clearly an adult in the reference character he gave
    the generator, and this painting is a placeholder until he redraws the art by hand and makes her look older; nothing
    to change in the bake (re-run it after the redraw and move `REFLECTION`'s crop and eyes if she moves).
  - **The twist's place** (#254): the hall picture behind her would reflect her back, so it was no place for it (and
    the vinyl poster beside her was first rejected as showing nothing like a reflection). Paweł: the poster hangs where her
    face would show in a mirror, so it is one now. Rejected: a flash-only twist on the unchanged poster (it never reads
    as a mirror, so the flash is a face from nowhere, not a reflection looking back); a hand-drawn reflection (hers cut
    from the painting matches the art and follows it when he redraws her).
  - Tests: `python3 test/title.py` (the picture and what moves against the stills 01 to 08 pixel for pixel outside the
    text (the build's own frames since #253: `python3 test/scripts/title_stills.py --ref` remakes them, 05 is her
    blink, 08 the twist), the text by place, a frame's cost; the intro: void at its start, the picture exactly at its end, its frames'
    cost; fresh tabs: a press during the intro, blocked sound, sound running, music off, a key's repeat, a new and a
    saved profile; the theme's seam), `python3 test/scripts/titleaudio.py` (both presses recorded, for the ear).
- **The first Monday, taught by playing** (#195; the cards it replaces: #124's four, Your party, How to hide, Your job,
  Tonight). After Let's go one **stopping thought**, `tonight` (rev 3, T7): "(I promised Jessie one hour of raiding. Then
  it's our time on the couch.)" / "(Okay, I'm aiming for dungeon floor {floor} before nine. Let's go!)" (tonight's floor: the
  Deep star's target had no other place since the Tonight card). Then each thing at the first time it happens:
  - **The core:** `portal` (rev 2, #272: the cathedral, #210, `PORTAL_AFTER_SEC` 6 s after Let's go: "Click the cathedral
    to join the raid."; it fires once, from the first-Monday allowance's town, and no longer when the party comes back),
    `skills` (1.5 s into the first fight, Dutch's first well: "They fight on their own. Skills are yours: press 1, or
    click."; its moment is seconds long, so it skips the spacing), `loot` (rev 2, the first drop's pillar: "Click it,
    or press Space." (no "walks past" line: the first drop waits, #306); right after `skills`), `gear` (the next walk with something
    wearable, the item in the bag, his own first: "{hero} can wear this. Right-click it to put it on.", or "Drag it onto
    {hero}." when the hero picked in the panel isn't the one), `path` (the first floor map: "Pick where the party goes.
    Hover a path to read it."; when a card has skulls, "Pick where the party goes. Skulls mark a dangerous floor.", and
    `skulls` is banked with it), `skulls` (a Pointer on the first later map with skulls, on the skulls of the card with
    the most: "{condition} on this floor. More skulls, the harder it gets."; the map is never seeded for it), `sleep` (a Pointer at 23:00 on Sleep: "Ends the night.
    Tonight it ends by itself at 01:00.").
  - **The turn** (#272, below): `lie` (a stopping thought, the night's one more, rev 2: "(Great. I just told Jessie I'm
    working. Not my proudest moment.)" / "(But the boys are still down there. I'll keep raiding, and she can't catch me
    playing.)" / "(Okay, I'm aiming for dungeon floor {floor} tonight. If she doesn't see me playing and I keep her happy,
    this will be a perfect night!)"), `cover` (Excel opened by itself, the report: "Your sales report. Type
    anything: it pays real money.", three cells typed) and `back` ("Back to the raid:" / "Excel is your cover. Press Tab to
    go back to the raid."; its title is Paweł's wording and four words, the one exception to the three-word lint) follow
    one another, no spacing inside.
  - **The guided first visit:** while `steps` isn't banked, her first visit waits until the turn is done and then
    `TURN_FIRST_VISIT_SEC` (30 s; a night with no turn: the party down `TUT_GUIDED_AFTER_SEC`, 40 s, at most
    `TUT_GUIDED_MAX_SEC` 120 s after Let's go), then comes as a peek that can't catch him (the night's safe first chance).
    `steps` (urgent, the footsteps, the Excel task button: "She's coming. Press Tab: Excel hides the game.") and `clear`
    (she has left, the Age of Judgment task button: "Press Tab to get back to the raid.") run back to back; her peek
    line is "Working hard? Cute." the first time.
  - **When it first matters** (any night): `listen` (her first sound 20 s after `clear`, the last-heard line: "That's
    her in the {room}. Each sound tells you where she is."),
    `peek` (her next activity, the door in the webcam: "Hold it for a quick look at what she's doing."), `windup` (the
    first SMASH: the best answer bought, with its key: Bash 2, Taunt 1, Ward S), `hold` (the first rare-or-better
    hold), `bank` (rev 2, #258: the floor map opening with a hero under 40% and this run's loot in the bag, pointing at its
    portal: "{hero} is hurt. A wipe loses this run's loot. The town portal keeps it."; T5: floor 2 alone put nothing at
    risk), `town` (back in town with a plot affordable: "Gold and Souls build the town. Click a plot."), `souls`
    (a tree node affordable, the Skill Tree tab), `shop` (Excel just paid and covers a Shop item: "Your Excel pay covers {item}.
    Pick up your phone: Shop."), `snack` (the first snack run's plate: "She's texting, not looking at your screen. Take
    the plate."), `mood` (her first heart lost: "{cause} annoyed her. When the last heart goes, she pulls the plug."),
    `flow` (Flow's first step up: "{cause} built Flow. Look away and it falls."), `zone` (#318: the first time a hero
    changes zone, at his mark: "{hero} moved to the {zone}. His bonus changed. Hover him to read it."), `bagfull`.
  - **No callout, on purpose:** curios, getting caught, the morning, Excel past its first three cells, enemies, the
    plan, the Auction House: each says what it is where it is.
  - **The triggers** are `src/systems/tutwatch.ts`: what happened to this player, watched each frame (the systems
    stay as they are; the sims never run it).
- **The opener** (#271, redrawn on the scene frame in 0.200.0; spec `claude/loot-night-prologue.md` section 1, the look from
  `claude/loot-night-scene-frame.md`; `systems/prologue.ts`, `render/prologueView.ts`, `data/prologue.ts`). The first thing a
  new player sees after the title's press, and only once: a visual novel, full frame 640 x 360, outside the desk. She is on
  the couch under a blanket in the living room with her TV on. One sentence carries the game: *you told her you're working,
  and you're raiding with the boys*; the opener is the first half of it, her giving you one hour. **The look** is the scene
  frame (below): a memory of a 90s dating sim. **The pictures** are two (410 x 242, 1:1): the default for every line and the
  liar (the smirk) for line 4b only; the swap is the 8 x 8 Bayer dissolve (`PROLOGUE_DISSOLVE_SEC`), and line 5 goes back to the
  default the same way. No blink, no flicker, no TV light drawn over the picture. They are AI placeholders (see the frame's
  art). **The dialogue window** at the bottom: her name on the pink tab, the line typed in (`PROLOGUE_CPS`) with a soft blip for
  each letter (see Sound below), a pink ▶ that blinks when a line is done. **The choice** is a menu over the picture (two rows under a plum YOU tab, her question stays in
  the window, whole, with "What do you say?" under it: the press after her question brings the menu up and the line is
  not typed in again, 0.202.0). A click, Space or Enter finishes a line and the next press goes on (a press
  within `PROLOGUE_GUARD_SEC` of a finished line does nothing). In the menu hovering a row, or the up and down arrows, move the
  heart; a click, Enter or Space picks the heart's answer; 1 and 2 pick directly. Six lines (her words are in
  `data/prologue.ts`, marked *start* in the spec: placeholder until the playtests); the choice changes only line 4
  ("Of course it is." / "Liar. Billy's been texting you all evening.") and nothing is kept from it. After line 6 the
  whole frame fades to void (8 x 8 Bayer, `PROLOGUE_FADE_SEC`) and the launch starts on the desk. **Sound:** the dialogue's typing blip (`dlg_blip`, four soft ~55 ms sine pops a step or two apart (G4, A4, C5, D5; a low, round "pop", 0.203.0: the first pulse blips at 1.3 to 2 kHz were too high and annoying, Paweł), each detuned a few percent: `DIALOG_BLIP_*`; spaces and punctuation are silent, a press that finishes the line is silent too; Paweł asked for the soft per-letter sound of a 90s dating sim; original synthesis, `tools/sfx/dialog_blip.py`; `ui/talk.ts` plays it for any scene frame's character, with a `voice` pitch multiplier for others later); her TV, clear,
  and a soft FM pad (`prologue_pad`), no title theme, no voice. **Banked** as `prologue` (rev 1) in `lootnight.prefs` with the
  tutorials; Show tutorials again brings it back; a player has no skip on any view, the testers' Skip intro skips it; the
  bots and the Playwright tests (no tutorials) never play it. Rejected: an action opener (Paweł picked the visual novel); a skip
  button for players (it is 30 s and the one thing the rest rests on, each line can be hurried); keeping the choice (it could
  colour her first text later); her voice (none yet); the full-frame picture with the paper window over it (replaced by the
  frame); a blink and the TV's flicker (Paweł: none, 0.200.0).
- **The scene frame** (0.200.0; `render/page/sceneframe.js`, its data `render/sceneFrameView.ts`; spec
  `claude/loot-night-scene-frame.md`). The opener's look, built to be reused by every cutscene: 640 x 360 in her 16 PC-98 colours
  on a plum backdrop with a sparse purple dot lattice. Four windows, each in the same frame (ink, tan, cream, brown, ink; a
  stitched pink rail along the top and bottom; a 6 x 6 pink stud in each corner): **the picture** (12, 10, 420 x 252, the art
  inside is 410 x 242, drawn 1:1; a heart crest on its top edge, a location plate at the art's top left); **the when card**
  (440, 10: WEEK, the day, the time large, the week strip M to S with three stars under each letter, empty until graded);
  **her card** (440, 114: the portrait, JESSIE, her mood word, Activity, Mood as five hearts and Goodwill with its marks
  on a 22 px pitch, and a map pin with where she is); **the dialogue window** (12, 270, with the name on a pink tab; lined paper, two dotted
  rules); and over the picture, when a scene asks, **the menu** (300 x 82, a hard drop shadow, rows 284 x 28). A scene gives
  the frame a view model (`PK.sceneFrame`) and can leave out any field of the cards (`hide`: week, day, time, stars on the when
  card; portrait, mood, activity, hearts, goodwill, where on her card), so a cutscene shows only what fits; the rows
  of her card close up when one is hidden. No tooltips: it is a scene, not the desk. The cards read the live state where there is
  one (the day, her Mood and Goodwill as her panel shows them, her activity and the room she was last heard in) and
  a scene can override what it knows better (the opener's clock is 19:58, two minutes before the night's 20:00; with no night
  yet, Mood is full). **Text** is the baked atlas only, at 1x: Jersey 10 (`head`, cap 10) for the line, the answers,
  the name and the day; Jersey 15 (`headL`, cap 15, baked for this) for the clock; Tiny5 (`tiny`) for the small labels. The
  heart, the ▶, the moon and the pin are 1-bit sprites. **The art** is drawn as it is, in its own colours (never recoloured, re-dithered or scaled). **Her palette follows the art**
  (0.201.0, Paweł decided): thirteen of her 16 colours are now the pictures' own hexes (void #09080b, plum #2f131e, purple
  #4d2f59, lilac #a280c2, denim #466e9e, pink #d89b92, skin #ffd7c6, beige #edd7b5, tan #b68d6e, brown #6f3b2e, moon #f1ecd8,
  crimson #d5354f, cyan #6dbac0), so the cards, the frame and the picture are one set; her rose #ee6688, gold and moss keep the
  core's, since hearts, rails, the amber and the green of her mood, the Noise bar and the stars hang on them. The pictures' two
  greys (#8f7ea0, #53495f) have no slot (16 are all spoken for), so they live only inside the art. The baked pictures (the
  morning CGs, the caught stills) are matched once to indices by their old hexes (`PC98_BAKED`) and shown through the new
  palette: not one pixel moved. **Her card has no Patience** (0.201.0, Paweł decided): it was a second reading of the same
  Mood meter, invented to fill the card; the two rows left are spaced to fill it. Rejected: an 18-colour palette (breaks "her
  16"), trading rose, gold or moss for the greys (it breaks the amber and green of her mood and the stars), snapping the art
  to the old palette (it recolours the art, and Paweł's own art comes later), DotGothic16 for the line (its thin i and l read as
  one stroke at 16 px: "Llar"), doubling Jersey 10 for the clock (a scaled font). The AI placeholders never ship: they
  are listed in `config/placeholders.ts` and `npm run build:release` refuses to build while either has no own/ file and while
  either one's bytes are in the finished bundle (`vite.config.ts`, `test/placeholder.ts`).
- **The first Monday's allowance and turn** (#272; spec `claude/loot-night-prologue.md`, approved 2026-12-02, with Paweł's
  corrections of 2026-12-03; `src/systems/turn.ts`, `Night.turn`). The first Monday in story order: she lets you play for an hour,
  then asks, and you lie. **The allowance** is 20:00 to `TURN_AT` (21:00): her TV on the couch, her routine, her visits,
  her requests and her Mood held (`turnHolds`), Excel not there yet (no taskbar button, Tab does nothing), her panel whole
  from the first frame (P4, #283: Jessie and a happy Mood pill, "TV · living room · now", her note "On the couch with her show.",
  Patience and Caught full, Goodwill 0, Noise 0; her stats rest still until 21:00). The game's clock runs only in the dungeon, so
  the hour is about 128 s of it; a still holds it. The town is lit at the cathedral only: the other eight buildings are dimmed,
  unclickable, "Later. The boys are waiting." (`townLocked`, until the party has been down once). If the party is still in
  town `NUDGE_SEC` (15 s) after Let's go, Mike says "hello?? cathedral." (the text bubble over the phone, once).
  **The turn** comes at the first calm moment after 21:00 (the party on a walk or the floor map; never in a fight, a hold,
  a still, a curio, a visit or a minigame): her voice from behind the door in her panel's speech bubble, "Babe? It's nine.
  You said one hour.", and her window with two pink pills, both the lie ("Done! Just work stuff now.", "Can't. The Q4
  report's due."; nothing is lost either way). **The window has no time bar and no seconds** (P4: the question can't cost
  anything, so it shows no deadline; the bar first appears on Tuesday); the game crawls (`TURN_CRAWL`) while she waits, and
  `TURN_ASK_SEC` game seconds of silence answer for him, unseen. **The wait is shown** (A2, 0.248.0, #349; Paweł watched Age of
  Judgment crawl and took seconds to find her answers): her window's frame blinks gold twice with her blip as it comes up, and
  the RPG sits under a 50% void checker (`ditherBlack` 0.5) until the answer (screen.md, A wait is shown). Flagged for Paweł,
  not changed: the crawl exists only to wait for an answer that could be given at full speed (both pills are the lie). **After the answer, in this order, one window at a time**
  (`turnLog` in the dev panel stamps each step with the clock): the pills go on the frame of the click; her reply types in
  her window ("Mhm. Don't stay up too late.", `TURN_TYPE_CPS`) and holds `TURN_REPLY_HOLD` after it has typed; the window
  closes and the readouts show; **Excel opens by itself** at `TURN_REPLY_SEC` after the answer (3.6 s: the same total the
  sims always had, so their seeded Monday doesn't move; a hurried window closes `TURN_SHUT_SEC` before Excel instead); only
  once Excel is up and no switch is running does `lie` come, then `cover` and `back`. A click on her window, Enter or Space
  answers the question with the first pill (both are the lie) and hurries her reply (finish the line, then close the
  window); `TURN_GUARD_SEC` after a window comes up they do nothing, so a held key or a double click doesn't answer for him.
  Her routine starts, and her first visit comes `TURN_FIRST_VISIT_SEC` after he is back at the game (or
  after `TURN_EXCEL_MAX_SEC` in Excel, so she cannot be avoided). Bots skip the opener and the callouts and play the allowance
  (the sim answers the first pill). "Monday, again" keeps the allowance hour; the opener and the callouts do not repeat
  (Paweł's open question: to ask again if the sims or the playtest make that look wrong).
  **Why the Heads-up once ignored a click** (#283; root cause, not the guessed one): the turn started the alt-tab to Excel
  and raised `lie` in the same frame; a Heads-up holds the night, so the switch's timer never ran down, and the blackout
  that swallows pointer input during a switch swallowed the click on Got it for good (Space is a key, which it doesn't
  block). Fixed twice: `lie` waits for Excel to be up and not switching, a Heads-up never shows during a switch
  (`tutorial.ts`), and the blackout lets pointer input through while a Heads-up is up. Her frozen window was a different
  bug: the old `bare` mode skipped her whole UI band, and the reused pixel buffer kept the last window's pixels (the same
  skip was the black band under her webcam); `bare` is gone and the band is drawn every frame.
  **Modals** (`modalsNow()`, `__lootnight.modals`): at most one window of the night's own takes input on a frame (the
  opener, the caught window, a Heads-up, the how-to, the inspect card, her turn window, a minigame); Got it lightens under
  the pointer and the cursor is a hand. Click, Enter and Space take the Heads-up, her turn window and the morning;
  `test/turn.ts` and `test/turnflow.py` (the scripted turn: click, Enter and Space, one window per frame) hold it. Not
  covered, on purpose: the phone's replies are touch only (decision 54), a Lesson's close box takes a click (or Esc, T6; Space is
  loot there, and a Lesson doesn't hold the game), and her other panel windows (snack run, cuddle) aren't modal.
  Rejected: the whole turn as a window over the monitor (her words stay in her panel); a scripted lie the player cannot
  fail (the pill is his); a 21:00 timer that fires over a fight (the question waits for a calm moment); new art for the town
  (the existing town, dimmed).

- **What the desk shows on the first Monday, and when** (#273; spec `claude/loot-night-prologue.md` section 5). Nothing is
  there before it is needed; each element comes in the first time the night uses it.
  | Element | First shows |
  |---|---|
  | The monitor (Age of Judgment's launch, 40 s) | 20:00, the first frame |
  | The boys' chat on the phone | 20:00, the phone in your hand on the right of the desk at its usual height, so Let's go shows (`main.ts`, off her panel, off the launch's middle; 0.199.0: it sat 300 px down and its bottom ran off the frame); its six bubbles land by stage, about 1.8 s to 27.9 s with no skip (`CHAT_LAUNCH_STAGE`, 0.220.0); the phone goes at Let's go |
  | Her panel: the shut door, your webcam, her name, Mood, Caught, Goodwill, Noise, her TV line and note | 20:00 (P4: the whole band from the first frame, so no black area; the values rest until 21:00) |
  | Her TV, her voice, her speech bubble | the allowance (her TV on the couch behind the door); her bubble and question window at the turn |
    | The game chat (the feed, the desk's log) | Ravenhold's welcome line, after the launch (`feedHidden`) |
  | The taskbar: Start, Age of Judgment, the tray (Sleep 23:00+, sound, cash, clock) | 20:00 |
  | The taskbar's Excel button, Tab | the turn's `excel` stage (`excelLocked` until then), with `lie` |
  | The keyboard and its key lights | 20:00 (the lights are the skills' keys; they light when the party uses them) |
  | The town's eight other buildings | lit and clickable once the party has been down (before: dimmed, "Later. The boys are waiting.") |
  | The YOU card above the game chat (tired, headset, fuel) | Tuesday (`on('tired')` and the rest) |
  | The phone ringing and lighting on the desk | Wednesday |
  | The Drink button, cans, the dog, the Home app | Thursday |
  | Her bedtime, the Sleep button's wake bar | Friday |
  The phone's move (it sat centred over her panel since #152) is the one change to an existing element: the door stays
  visible through the launch. Rejected: hiding the taskbar's Age of Judgment button until the launch ends (it is the
  launch's own window); the keyboard's lights lit before the first run (they are the skills' keys, there are none yet).

- **Later nights** (#196, T3; T7): one stopping thought at 20:00, `new_<day>`, one page per new thing (`NEW_TONIGHT`; the
  table's lines below are the old Heads-up's, the pages are in `docs/design/thoughts.md` §4.1), ending on the night's
  **target** page (a deck of three, never twice in a row; Sunday's is its own and its only page; Tuesday's and Thursday's
  would be four pages, so theirs is its own stopping thought at 20:00, `target_tue` and `target_thu`), then each thing's
  Lesson or Pointer at its first use. The How to hide and Tonight cards don't open.
  | Night | New tonight | Then, at first use |
  |---|---|---|
  | Tue | "You get tired now. Sleep from 23:00, or push on to dawn." / "When she's busy, hold your door open to watch her." / "Headset on: Zone for the party, but you can't hear her." | lean in's three (`lean1` her yoga at the door, `lean2` leaning in, `lean3` her tell); `headset` (after her first visit that passes, unless you found it); talking to her (T5: only the steps this player needs right now, back to back, each banked on its own: `chatTab` while she comes with the game in front, "She's coming to talk. Press Tab: Excel first."; `chatHs` with Excel up and the headset on, "She wants to talk. Press H to take your headset off." (she checks both as she opens the door); `chat` at her answers, "Pick a reply. How you answer moves her mood.", done at your first answer); `tired` (the first yawn, the Tired meter); `late` (01:00, the clock) |
  | Wed | "Your phone rings now. Answering can pay." / "Messages: a text can buy you time with her." | `ring` (urgent); `text` (her visit just ended, Text her usable: "Text her now. Her next visit waits longer, and her reply says where she is."); `buzz` (the first text's buzz at a face-up phone: "Phone buzzed. Face down: silent."); `goodwill` (its first gain: "{cause} pleased her. At 60 it forgives one catch."); `raid` (Raid night? first usable, 40 Goodwill) |
  | Thu | "The dog wants you too." / "Goblin Fuel fights tiredness." / "On snack runs she now checks your desk for cans." (the Home app has its own Pointer) | `dog` (1 s after he jumps up, `TUT_DOG_SEC`: his head ringed; the card says only "gently!" now); the Goblin Fuel window (`fuel`: opens by itself the first time you're tired with cans, or at the first reach for the drink; banked); `cans` (urgent, a snack run's footsteps with cans in sight, the Drink button: "She's looking at the desk now. Hide the cans: press G."); `home` (the Home app first usable); `battery` (its first spend: "Calls and gadgets drain your phone. Charge it on its home screen."); `call` (the boys' call at its first line: "Say no, nicely. A rude reply and they get louder.") |
  | Fri | "She goes to bed at midnight. Then your Noise can wake her." | `asleep` (a stopping thought when she goes to bed, the night's one more: "(She's out. Quiet now. If I get too loud, I'll wake her up.)"; no arrow: the waking bar sits under the box); `comebed` (a passing thought at her "come to bed"; a passing thought never shows over a visit, so it drops: flagged); `witching` (01:00, the clock) |
  | Sat | "The weekend. She's off, and she wants your attention." | `tease` (she wants a look, the webcam); `lap` (on your lap, her answers); `towel` (her ask, Bring it) |
  Cut: `hixx` (Hixx is in the party from Monday), `cuddle` (its window says it all). Lean in's wheel and right button
  are in the pause record (lean1's line) and the door's tooltip on lean nights ("Leaning, the wheel opens it wider and
  the right button looks closer."); the lean view itself has no tooltip (the pointer is his head there). The
  `headset` and `text` triggers watch her visit's end, the lean into your face after it included.
- **Words the player hasn't been told** (#196, section 6 of the spec): a made-up word never shows before its callout
  unless what it names carries a tooltip; design names never reach the player. **Q4** is a code name only (since
  0.232.0, J2: the player never reads it): the thing you type into is **the report**, its file **Sales Report.xls** (Excel's
  title, its taskbar button, "Saved as Sales Report.xls.", the sheet tab **Sales**, the boss's "report totals"; the desktop's old
  file is **Old Report.xls**), which `cover` explains on the first Monday ("Your sales report."). Rejected: renaming the code's
  `q4` (churn with no player value) and keeping the "FINAL_v3" file name (the spec named the file plainly). Excel's
  money header reads **Tonight's pay** (since 0.121.0 it shows tonight's Excel earnings, not the wallet: "YOUR MONEY"
  would have been wrong), HR's mail "Your pay is up 25%.", the morning "Excel pay: +$N", the Silent keys "Excel makes
  half the Noise.". New tooltips: **Hustle** (its chip; Excel's status bar, Windows 98 style: "Fresh at the desk: pay
  x3, fading over 15 s."), **Flow** (the dungeon's corner and the floor map), **Souls** (the panels' footer counter),
  **sleep debt** (the results card: its row only from Tuesday, a line under it with the rule), the **battery** (the
  phone's tooltip on the desk), the **Witching Hour** (the clock's tooltip from Friday, before 01:00: the boys say it
  at 20:00). The sweep (every player-facing string, `/tmp/tools/strings.py`) and where each word first appears is on
  #196.
- **The tutorial: one system, taught by playing** (#194, T1; spec `claude/loot-night-tutorial-handoff.md`; the
  registry `src/data/tutorial.ts`, the scheduler `src/systems/tutorial.ts`, drawn by `small.js` drawTut). It replaces
  the coach marks (#42). Every teaching moment is a callout in one of three forms, in one look that nothing else uses:
  the coach mark's glass callout with the gold top row, the **tutorial mark** (an open book, void on gold) at its left
  end before the title, and **one chime** (`pcSound.tutorial`: two soft notes a fourth apart, clean, not the console
  chain, not a Windows bell).
  - **The arrow** (T4, #268; spec `claude/loot-night-tutorial-arrow.md`; Paweł: no dashed lines round tutorial
    targets): every form points with one gold block arrow, 9 x 10 hand-pixelled pointing down (up, left and right are
    the same mask flipped or transposed, never rotated or scaled), a void outline, and shading by rule from the mask so
    the light stays upper left in every direction (a body pixel with its upper or left neighbour outside is pale
    `#fae299`; else one with its lower or right neighbour outside is copper `#c16229`; else gold `#f1a934`). It **bobs**
    `TUT_ARROW_AMP` (3) px toward the target and back every `TUT_ARROW_BOB_SEC` (1.2) s, whole pixels, from rest (the
    farthest) to `TUT_ARROW_GAP` (3) px from the target's edge; nothing else moves. It comes with the chime, goes with
    the callout, and follows its target every frame. **The callout sits behind it:** the callout's edge is the arrow's
    tail at rest plus 1 (its outline) plus 3 px, centred on the arrow's axis and slid along that edge to stay inside the
    frame. **Where:** the registry's `side` is where the arrow and callout sit (`dir` names the arrow's direction
    instead, when that reads better); the arrow points at the middle of the target's nearest edge, or along it at
    `anchor` (the loot Lessons, `loot` and `hold`, at the top of the drop's click area). With no room on that side it
    tries the opposite side, then the other two, and takes the first where arrow and callout both fit inside the 640 x
    360 frame and the callout clears the target (a drop by the bag panel puts it on the drop's left). The dev panel logs the side
    each callout took and whether it flipped. The arrow is the tutorial's alone: gold is the next action. Rejected,
    with it: the marching gold ring, the copper ring 1 px out and the callout's gold wedge (they are gone from every
    form). Not touched: the dashed rings that aren't tutorial highlights (the swap's drop frame and floor rings, the
    curio's run chip, the skill tree's ring, Excel's next cell) and the tooltip's bronze pointer.
    `python3 test/scripts/tut_arrow_stills.py` pins each callout on its real target and checks the frame and the
    target; its crops are what was reviewed.
  - **Lesson:** do it now. The arrow at the target, the callout behind it, a close box (✕: "Skip this tip (Esc)"); the game crawls (`COACH_SLOW`) until you do it, its moment passes, `COACH_MAX_SEC` real seconds, or ✕.
    The very first Lesson a player sees writes out "The game crawls until you do it."; after that a 5 x 5 hourglass
    at the top row's right end says it. **A Lesson has no Got it.** **No dead controls** (T5, #284; spec
    `claude/loot-night-tutorial-dead-buttons.md`): a control is drawn only if it does something, by form. A Lesson that
    names a key (`key` in the registry; the words write it as `[Tab]`, drawn as a keycap chip, one phrasing everywhere:
    "Press [Tab]") has a **clickable keycap** that does what the key does, and every route counts for the done test: the
    key, the keycap, a click on the arrow's target (it stays clickable through the crawl). A Lesson with a click target
    and no key (`portal`, `gear`, `path`, `snack`) has the ✕ only. **A click anywhere on a tutorial window's body does
    what its ✕ does** (#387, Paweł 2026-12-11: hunting for the ✕ is annoying; the path Esc already uses): a Lesson is
    closed (counted, as the ✕), a Pointer and a passing thought are dismissed. The click is swallowed (nothing under the
    window gets it), does nothing within `TUT_CLICK_GUARD_SEC` 0.35 s of the window opening, and a click outside it
    changes nothing. The ✕ stays drawn; a keycap keeps its own action. **The first drop's Lesson (`loot`, `keepOnClick`)
    keeps the nudge on its body:** closing it ends the first drop's wait (the party would walk past the item), so only
    its ✕, Esc or taking the item closes it. Not tutorial windows, so unchanged: her windows and chat, the minigames, the
    phone, the cuddle window, the note, the read panels (closing those means ignoring her, and ignoring costs). Rejected:
    every window closing on a click (that). A key that is not its key still nudges the keycap (2 px down and back over
    `TUT_NUDGE_SEC` 0.2 s, a soft tick, at most once a second); 3 wrong inputs in `TUT_NUDGE_HELP_SEC` 10 s turn line two into "Or click the key above." The keycap
    flashes gold to pale for `TUT_FLASH_SEC` 0.15 s when the action lands. Callouts take input above every app layer
    (the alt-tab blackout lets their clicks through, and Tab reaches `back` with Excel's cell in edit). **The X is not
    undone by its own trigger:** a Lesson closed with ✕ stays closed until its trigger lets go (`back` asserts its
    trigger every frame, which used to bring it straight back), then it shows once more, then is banked. The guided
    visit (`steps`) never waits forever: `TUT_STEPS_WAIT_SEC` 12 s, then it closes unbanked and shows once more next
    visit. The pause record shows each banked Lesson's keycap. The dev panel's Info tab logs a click or key that landed on
    nothing (`[dead: ...]`).
  - **Hint first, text second** (#302, Paweł 2026-12-08; spec `claude/loot-night-hint-first.md`): four first-run Lessons,
    `skills`, `loot`, `gear` and `path`, open with a hint. People who barely play learn the RPG by noticing and doing, so
    before the callout the thing itself blinks: a 1 px Moonwell **gold** outline on the Lesson's own target (skill slot 1
    and the desk keyboard's 1 key; the first drop's pillar; the ▲ item's bag cell, with the right hero's gear slot ringed
    in gold before the pickup when he is the hero picked, else his portrait glowing as for class gear, #121; each path
    card), on and off every `HINT_BLINK_SEC` 0.5 s, whole grid pixels, drawn on the callouts' own layer (clicks go
    through). **Done during the hint, the Lesson is banked silently and its text never shows**; else, after `HINT_SEC`
    (*start*: `skills` 8 s of battle time, `loot` 5 s, `gear` 12 s with the ghost hand at 6 s, `path` 6 s), the Lesson
    comes in as built. No crawl, chime, mark or arrow during a hint. One hint at a time, in the queue's place (only an
    urgent callout comes over one, and pauses it). Its clock stops wherever a callout may not show (rule 4, a still);
    `skills`' counts only in a fight with the game on screen and carries into the next fight. If a fight ends before its
    time while `loot` waits, `skills`' hint steps aside with its time kept, `loot`'s runs, and `skills` picks up in the
    next fight (my call: the first drop holds the party, so the next fight only comes once `loot` is done). A hint starts,
    and its text then comes, outside the 20 s spacing (a hint starts only after A1's 2 s gap and clear window, below). **The first drop waits** while `loot` isn't banked and its Lesson
    hasn't been closed or timed out: the party stands after the fight with no timer (`tutFirstDropWaits`), the existing
    "first chance is safe" rule. **The map waits** under `path`'s hint (no away pick). **The ghost hand** (#304, `gear`
    only: dragging onto a hero is the one input a non-gamer can't guess): at `GHOST_AT_SEC` 6 s into the hint, the open
    gauntlet (the pointer's own sprite) carries a 50% checkered copy of the item (the panel's own pixels of its cell) to
    the right hero's slot (his gear slot when he is the hero picked, else his party card) over 1.2 s, holds 0.3 s and
    thins out (a sparser checker, then gone) over 0.3 s; once per showing, drawn on the callouts' layer at whole grid
    pixels, no text. A press on the side panel stops it: the pointer is the player's. Done after it played, the hint
    ends **at ghost**. The overlay's log has a line per
    hint, ended **at hint**, **at ghost** or **at text**: how many found it alone. Only these four; later nights' and
    real-life Lessons are unchanged. `python3 test/hintfirst.py` plays a doer and a waiter through a fresh Monday.
    Rejected: a 2 s hint for `skills` (Paweł: the first dungeon visit is busy); dimming the side panel on the first run
    (parked until after the playtests).
  - **Pointer:** a meter or a word shows up for the first time. The same arrow and callout, no crawl, **no controls**; it goes after
    long enough to read it (#197: `TUT_POINTER_BASE_SEC` 5 s plus `TUT_POINTER_PER_CHAR` 0.12 s a character of its
    title and body, 9 to 13.5 s), on a click (anywhere on it or its target), or when its target is hovered.
  - **Thought** (T7, 0.258.0; replaces the Heads-up; spec `docs/design/thoughts.md`): what is going on and why, in his
    own words, dating-sim style; gold callouts keep the how. The opener's dialogue window in Graphite across the bottom
    of the frame (12, 270, 616 × 80), no name tab, every page in parentheses, typed with his blip. A **stopping
    thought** dims the frame and holds the night; a click anywhere, Space or Enter types the page out, then the next
    page, then closes; Esc closes it at once. A **passing thought** is one page, no dim, no typing, the game running;
    it goes like a Pointer (or a click on it). No buttons, no key, click or meter number in a thought.
  - **The words:** a title of at most 3 words, a body of at most 90 characters (a thought: at most 3 pages of two rows, his voice, thoughts §3), line one
    what to do with its key, line two why; one thing per callout; plain, second person, the game's own voice
    (`npx tsx test/tutorial.ts` checks every limit).
  - **The moment test** (T5, #270; spec `claude/loot-night-tutorial-moment.md`; Paweł: lines were true but had no root
    in the moment they appeared). Every callout passes three checks before it ships: (1) **what it names is on screen
    when it fires** (skulls, a room, a hero: if it might not be, the callout picks another variant or waits); (2) **no
    contrast with something not yet taught** ("only", "unlike", "instead", "more" need the other half already shown to
    this player; otherwise the line says what is happening); (3) **the scene shows the reason, the callout names it**
    (her pose, her note, the last-heard line, the webcam carry the why; a reason the scene can't show is spelled out).
    Stopping thoughts may name what isn't on screen yet (that is their job), but still pass check 2 and say something concrete
    (no "does more", no "new things"). Rejected: seeding the first map to always have skulls (a scripted lie, and it
    breaks when the player picks a map from the bag).
  - **Variants and slots** (`data/tutorial.ts`): `variants: [{ when, body }]` are tried in order when a callout shows;
    the first whose `when` holds (a test in `systems/tutwatch.ts`) and whose slots all have values picks the words,
    else the plain `body`, which has no slots. Slots are filled from the live state: `{hero}`, `{room}`, `{condition}`,
    `{item}`, `{cause}` (what last annoyed her, from the key each Mood rise passes to `addMood`; what last pleased her,
    from `addGoodwill`'s reason; what built Flow; a cause older than 15 s names nothing). A slot with no value never
    shows as a gap: its variant fails. The registry test fills every slot with its longest value (`TUT_SLOT_VALUES`)
    against the length rule. The dev panel's log shows the variant picked, the slots' values, and whether what it points at was on
    screen while it was up. A wording-only change keeps its `rev`.
  - **The rules** (`TUT_*` in `tuning.ts`): one at a time, the rest queued (urgent first: the footsteps, her at your
    door, her tell, a wind-up, a loot hold, the phone; then Lessons, then Pointers); 20 s between two that aren't
    urgent (`TUT_SPACING_SEC`; it was `TUT_GAP_SEC` until 0.247.0), Pointers at most one a minute while the night's clock
    runs, neither counting in town; a Pointer that can't show within 10 s of its trigger is dropped and waits for the next
    time (never shown late); never over a visit (except that visit's own Lesson), a minigame, Excel in front (unless it's
    about Excel); a chain (the guided first visit; lean in's three) skips the 20 s; done before its trigger: banked
    silently; stopping thoughts at most one at 20:00 and one more during a night (passing thoughts count as Pointers); triggered by first use, not by the schedule.
  - **One gate: a scene is never interrupted** (A1, 0.247.0, #348; Paweł 2026-12-10: callouts popped over "thrown out"
    and right after the previous action; spec `claude/loot-night-ui-fixes-1210.md`). `tutorialBlocked()` names what owns
    the screen: her scene frame (the opener, her evenings), any screen but the night (the title, the morning, the results,
    the cliffhanger), pause, the cards before the night, the launch, caught (and her caught picture), a still (its card a
    read panel), thrown out and the plain respawn, the wipe's hold, the town portal, the cathedral's doors, the floor's door
    and the march out (the route map opening), down the stair, the floor fading in, a boss door's wait (while you are away),
    a microsleep, her question on the first Monday, her note open, the cuddle's last look. While it is set nothing opens
    (callouts of every form, hints); one up when the scene starts goes back to the queue (a Pointer read half-way is
    banked); what comes due waits, never dropped (a Pointer's 10 s doesn't run there). Once the scene is gone the screen
    must be clear `TUT_AFTER_SCENE_SEC` 1.5 s (fades count as the scene) before anything opens, and `TUT_GAP_SEC` 2.0 s
    from one callout closing (or a Lesson done, before or during its hint) to the next opening, every form and the chains
    too (the turn's `lie` then `cover`: 2 s apart). An urgent callout (the footsteps, her at the door, her tell, a wind-up,
    a loot hold, the phone: danger now) skips the clear window and the gap, never the scene itself: with them, the guided
    first visit's `steps` was passed by when her footsteps came right after the cathedral's fade. A queued callout whose target isn't on screen when its
    turn comes waits `TUT_TARGET_GRACE_SEC` 1 s for it (a target gone for a frame, the phone going down after a call), then is skipped, not banked, and comes back at its next trigger (the dev log: "skipped: no target"). `npx tsx
    test/tutgate.ts`. My calls, for Paweł's review: the floor and the clear window spare urgent callouts (above) but not the chains; a hint's text follows its hint at
    once (one Lesson); hints don't take the target check (they have their own clock); a boss door's wait blocks only
    while you are away (back at the map, `bank` must be able to show).
  - **The bank** is the player's own settings (`lootnight.prefs`, `tutorial: { seen: { id: rev }, shows, off }`),
    not the save: a reload, a replay and a new game from Monday never repeat one. Banked when done (a Pointer: when
    shown; a stopping thought: its last page); closed without doing it, it shows once more at its next chance, then is banked. A
    callout's `rev` goes up when its mechanic changes and it is taught once more. An old save's coach marks are banked
    as their callouts on the first load (steps, ring, gear, windup, headset, lean in's three, the Goblin Fuel window,
    the dog).
  - **Pause, How to play** is the record: every callout banked so far, title and line, in six tabs (Your night, his thoughts in his words,
    parentheses kept; Your party, Hiding, Excel, Phone and home, You), newest first; How to hide's pictures at the top of Hiding (only those met);
    tonight's three stars in its corner; **Show tutorials again** (clears the bank) and **Tutorials: on / off**.
  - **A still holds every callout** (dungeon.md, Wipes, Stills): while one plays, no callout starts, and one up steps aside and comes back after. Show tutorials again never
    replays a still.
  - **Bots and sims run with tutorials off:** the headless sims never turn it on, and under automation
    (`navigator.webdriver`, the Playwright bots) it stays off unless a test asks (`window.__lnTutorials`). Seeded
    outputs don't move.
  - The dev panel's Info tab logs each callout: id, form, the clock, seconds on screen, how it ended (done, shown, got, closed,
    passed, dropped, waits), and any dead input (`[dead: ...]`).
  - **Esc closes the top window first, then pauses** (T6, #285; spec `claude/loot-night-esc-closes-first.md`; Paweł). One layer
    stack (`src/ui/layers.ts`), one Esc handler (`escKey` in `main.ts`). A window is anything over the game that takes
    focus; each registers with `esc: 'close' | 'safe' | 'pass'`, its own `up()` and the function its X (or safe button) runs.
    One press dismisses the topmost window that can be dismissed and **never also pauses**; with none, it pauses; inside the
    pause it goes back a level, then resumes. `close`: the phone (on a ringing call that is Decline, as its X, in a timed
    chat leaving it), the Goblin Fuel scene, the cuddle break, the curio card, a Lesson (skipped, as its X), item
    details, the service window, the plan, her photo, the pre-emptive menu. `safe`: a stopping thought (closes as its last page would; a passing thought is ambient, Esc ignores it), the Goblin Fuel
    inspect window (Later), the discard card (Keep), Let's go. `pass` (the player must choose): her question pills,
    Bag full. Excel keeps its own Esc (the macros pane, HR's mail) and otherwise pauses; there is no edit mode to cancel.
    Ambient things (Pointers, tooltips, the feed, the hourglass, the away chair) are not windows. **Key repeat is
    ignored** (a held Esc closes one window). **The guard:** a window less than `ESC_GUARD_SEC` 0.35 s old is skipped, so a
    panic press to pause never declines a call. Every X's tooltip reads "Close (Esc)", a Lesson's "Skip this tip (Esc)", the
    discard card's "Keep (Esc)"; How to play lists "Esc: close the top window, or pause." the dev panel's Info tab logs the last
    Esc presses (window, its age, what happened). Open call (Paweł's): Esc on a ringing call is Decline, the same as its X;
    revisit after the first playtests (the alternative: make it `pass`). Rejected: a hidden exception for the windows
    that cost something (a rule with exceptions is worse than a consistent one with a guard).
  - **Let's go's ask** (#173) has the same look with no close box ("Nothing else answers until you do."): a gate every
    night the chat holds it, not banked.
- **Her opening line** (`TIPS` in `src/data/tips.ts`, `src/systems/tips.ts`): "I'm watching my show, babe. Don't
  play all night, okay?" a few seconds into the first night (`TIP_HER_AT`), once per save, said through the door
  (#139). **No other tips** (#141, Paweł: no tutorial or meta tips in the game chat): the guild's first-time lines
  pinned in the feed are gone, and so are the instructions on feed lines ("Pet him!", "Click it!", "Take the plate!",
  "Bash, Ward or Taunt!", "Take the portal"...); a line says what happened and what it did. Kept: the replies to
  your own click that say why nothing happened ("Locked.", "Too early to sleep.").
- **Labelled cues on the first night:** the her-note names the hallway cue of each visit type (`VISIT_CUE`; a snack
  run's says to take the plate: there are no cans on Monday, #124) and,
  new, the cue that ends each activity (`END_HINT`: "The kettle clicked off. Tea, then maybe a snack run.").
  Later nights rely on the sound. Only **the first night ever played** (#195: `night1`, kept with the tutorial's bank
  once a night reaches its end), so a new game from Monday doesn't repeat them.
- Tests: `npx tsx test/tips.ts`, `npx tsx test/tutorial.ts`
  (the words and the rules), `python3 test/tutorial.py` (a Lesson in the browser, the bank across a new game, the
  record; screens: `test/shots/tut_*.png`), `python3 test/tutmonday.py` (a fresh first Monday from the title, the
  overlay's log and its spacing; screens `test/shots/tutmon_*.png`, the log `test/shots/tutmonday.log`),
  `python3 test/tutweek.py` (Tuesday to Saturday: each New tonight, each first use with its ring, only that night's
  things in its log; the Goblin Fuel window banked as `fuel`; the Q4 words gone; screens `test/shots/tutweek_*.png`,
  the log `test/shots/tutweek.log`).

## Decisions

- **The title screen** (0.132.0, #198 to #200; the redesign chat's design, Paweł's calls in the decisions log). The
  build's calls, for Paweł's review: DotGothic16 drawn at 16 px with its dots set 0.375 px right (they sit off the
  pixel grid at 16 px; there it renders crispest) and thresholded, one grid pixel a font pixel, rather than the
  canvas's smoothed 32 px (the stills' text is the browser's); the text placed where the stills' ink is (the spec's
  tops are its CSS boxes: the ink starts 1 px under), HALSKY LABS' right edge holding its last letter's 2 px spacing;
  the press sound's tail faded out from 2.2 s (the script cut it at 4 s mid-ring, at -31 dBFS); the title's own two
  cues decoded first, so the theme starts within the first second; until `press_start` has decoded a press clicks;
  a pad's buttons polled on the title; the theme on the PC's clean output, not through Age of Judgment's console
  chain (the title is the real game's). Rejected: drawing the title as HTML over the picture (off the grid); a theme
  through the console chain.
- **The title's intro** (0.133.0, #201; Paweł: "the title screen pops up too fast, fade it in... animate each part of
  the game title separately, in a logic order, according to their build"). The order follows how the lockup is made:
  the room, then the brush line written as a hand writes it, its hearts drawn after it, the banner that hangs under it,
  the carved letters that hang under the banner, then what the letters stand on and what spills from them (glow,
  heap, coins), the badge (a sticker on the frame), the words. Each piece moves the way its material would: the
  brush paints, the cloth unfurls and ripples (a travelling sine on each column, dying out by 3.1 s; kept to about
  1 px, long and slow, after Paweł found 4.5 px too much: a very gentle move, #202), the carved gold falls and lands heavy (the shake), the coins drop and get tossed. The parts are
  baked layers of the same picture, so the intro lands on it exactly and the picture stays the one source; the shake
  moves the whole frame by whole pixels over void. A press skips the intro rather than entering: a player who presses
  as it builds means "show me", and entering from half a title would skip the one beat that sells the game. Rejected:
  a plain fade of the whole picture (what Paweł asked to go past); animating the logo as one piece; drawing the parts
  live from vector shapes (two sources to keep in step, and off the 16 colours); a press that enters mid-intro.

- **Pointers stay long enough to read** (0.131.0, #197, Paweł: 6 s was too fast). 5 s plus 0.12 s a character (about
  8 characters a second, plus the moment it takes to notice one), so the shortest stays 9.3 s and the longest 13.5 s.
  It still goes early on a click or when its target is hovered, and the spacing is unchanged (a minute between
  Pointers from their start, 20 s after any callout ends). Rejected: a flat longer time (short ones would linger);
  holding it while the pointer is over it (the mouse is on the game while you play, so it would rarely help);
  a countdown bar on it (it would hurry the reading it's meant to give time for).

- **Later nights on the tutorial; the words** (0.130.0, #196, T3). New tonight at 20:00, then each night's things at
  first use; the built Lessons on the system (lean in's three, the headset, the phone, the dog, the Goblin Fuel
  window). Calls the spec left to the build, for Paweł's review: `text` fires when her visit ends (a text buys time
  then; at 20:00 it would sit on the Heads-up); `chat` rings what to do next (Excel, the headset, her answers) since
  its line has three steps; the dog's Lesson waits 1 s for his jump; `headset` moved from the visit's end to the
  watcher (a lean into your face after the visit skipped it); the money header "Tonight's pay", not "YOUR MONEY" (it
  shows tonight's earnings since 0.121.0); lean in's controls on the door's tooltip, not the lean view (the pointer
  is his head there); the Witching Hour gets the clock's tooltip from Friday 20:00 (the boys' chat says it before the
  01:00 Pointer); the sleep debt row hidden on Monday's results (no Tiredness that night). Rejected: a tooltip that
  follows the head in the lean view (it would cover what you lean in to see); `text` at Wednesday's start (it would
  point at the phone with nothing to buy time from); a New tonight line for the Witching Hour (Friday's one line
  stays one thing).

- **The first Monday without the cards; the intro window gone** (0.129.0, #195, T2). One Heads-up, then each thing
  as it first happens; the first visit guided and safe. Calls the spec left to the build, for Paweł's review: the
  Heads-up's third line names tonight's floor (the Tonight card was its only place); `skills` skips the spacing (floor
  1's fights last seconds: under the 20 s rule it missed fight after fight); `loot` comes right after it (the first
  drop falls in the same fight); the guided visit waits for 40 s down (in town she'd find the RPG's town on screen,
  with nothing yet to teach Tab); `shop` fires when Excel pays, not at 20:00 (at 20:00 the wallet's $50 already covers
  Flowers, and it would beat the first fight); her note's first-night cues keyed to the first night ever played.
  Rejected: the four cards kept as a How to play page (the record replaces them, filled as you go); a Heads-up per
  core thing (one at 20:00 is the rule); `skills` urgent (it would jump her footsteps).

- **One tutorial system, banked in the player's settings** (0.128.0, #194, T1; Paweł approved the spec 2026-11-29: the
  cards before the first Monday were overwhelming, and nothing should repeat after a restart). The coach marks become
  its Lessons; Pointers and Heads-ups are new; all three share the coach mark's look plus a book mark and one chime,
  so a player knows it's tutorial time. The bank lives in `lootnight.prefs` beside the music setting, so a new game
  from Monday doesn't teach again. Rejected: keeping it in the save (a new game would repeat Monday's lessons); a
  per-form look (the point is one look); the old bump order (a queue by priority with spacing replaces it: a bumped
  mark used to come back only at its next moment); turning tutorials off for the bots by a save flag (the Playwright
  bots and the sims are told apart from players by `navigator.webdriver`, so no save or test has to carry it).

- **Nothing answers until Let's go and the cards** (0.114.0, #173; Paweł fell into it: on a new game he clicked the
  portal before Let's go, which he hadn't noticed on the phone, and the party stood frozen in a dungeon that waited
  for the night to start). The hold refuses every other click and points at Let's go, the one way on: it breathes,
  and after a refused click or 6 s of waiting the coach ring and a callout point at it. Rejected:
  - Starting the night by itself when the player clicks into the game: Paweł asked for the click to be the player's
    (#142), and the cards after it would be skipped.
  - Letting the town be browsed and blocking only the portal: anything that moves the night (Excel, the door, the
    desk) has the same trap; one rule, one way on.
  - A blinking arrow across the screen at the phone: the coach marks already are the game's way of pointing.

- **Procrastination's tagline reads "Established: Eventually..."** (0.113.1, #171; Paweł: more readable, still
  stylized). Uncial Antiqua at 18 px read as a pattern ("esc. evencually"), so it is Grenze, semi-gothic, its spiky
  serifs kin to the New Rocker logo above it; the uncial font left the build. First Grenze Bold at 15 px; Paweł found
  it too bold to read (0.113.2, #172), so Grenze Regular at 16 px: at this size 500 and up land on two-pixel stems that
  close the counters, 400 keeps single-pixel stems and open letters. Rejected (set side by side at size): Almendra (its uncial E), Fondamento and Eagle Lake (thin
  strokes break up), New Rocker (the logo's own face, a twin), Cinzel (Age of Judgment's title).

- **The studio logos hold, and the next screen fades in over them** (0.100.0, #133; Paweł, 2026-11-27): a logo that
  animates out spends its last second taking itself apart; one that holds lets you read it, and the dithered fade
  carries you to the next.
- **Both studio logos are cracktros** (0.101.0, #133; Paweł, 2026-11-27, with two old scene logos as reference): the
  feel of the intros the pirate scene put before the games on the 16-bit home computers. Banded chrome on hard
  palette steps, a deep extrusion, sparkles, starfields, copper bars, a mirror reflection and a sine scroller, all in
  Moonwell 32; the sound through an 8-bit sampler chain, Procrastination's a 4-channel tracker jingle. Halsky Labs
  keeps its studio-gear sting (the red rule, the LABS badge, the fly-in that locks with an orchestra stab) with more
  detail, and PRESENTS is centred under the whole lockup between rules, bigger, so it no longer floats. Procrastination
  Studios was changed completely (it had gone from a wobbly badge to a sleek ring and hourglass, neither landed): a
  spiky chrome logo that drops in and bounces, STUDIOS signed at its corner, "Established: Eventually..." in Grenze Regular (#171, #172; it was "est. eventually" in uncial, hard to read),
  and the scroller carries the joke (the intro was due in March) and greets the boys. Rejected: Sora and Fredoka (too
  soft), the ring and hourglass (too corporate for the scene), copying a real group's logo or a real crack's text
  (original only), a scroller with real groups' names.
- **The boys chat while it boots** (0.101.0, #133; Paweł): the launch was 38 s, and five bubbles left long gaps. Four
  early lines set the mood (the intro you can't skip, "it's the best part", the crack intro look) and one lands as
  the password is typed: Lance logging in himself (0.102.0, #141: his "nine stars" line was dropped, he can't see
  your screen). None from 15 to 23 s, where the developer's scroller and the title's sounds stand alone (15 to 21 s before #151). Rejected: more lines
  later (the login has its own beats), a skip button (the wait is the joke and the theme).
  Lance's 23.4 s bubble answers Billy's unread patch notes (0.107.1, #156, Paweł: "would you like to know more?" made
  no sense there): he read all forty, healers got nerfed, obviously; the support main, like his login after it.
  Rejected: keeping the quote (it asked nothing anyone had raised), a line about the title on screen (he can't see
  your screen, #141). The skill tree keeps the quote when a node is bought, where it fits.
- **The chat ends 3 s before the town; the player starts the night with Let's go** (0.101.1, #135; 0.103.0, #142;
  Paweł): the last bubble lands 3 real s before the town on every launch (37.0 s on the first Monday, 29.4 s from the
  login), so it is read before the town comes in. The phone went down
  by itself at 38 s in 0.101.1; Paweł reversed it: the night starts when the player clicks the gold Let's go, which
  appears only then (no loading pill with a percentage before it: the monitor already shows the loading). Mike's Tab
  tip was dropped from the first Monday's chat: the game teaches it (the How-to cards then; since 0.129 the tutorial's
  Lessons, Pointers and Heads-ups, #194). Rejected: the phone going down by itself
  (the player should choose the moment), a dim pill before it's time (a button that does nothing).

- **The developer's logo holds 2 s longer; its scroller snakes** (0.105.0, #151; 0.105.1, #153; Paweł, 2026-11-28):
  at 4.4 s the sine scroller showed its first line and was gone, and its letters rode one wave that moved with the
  text, so the line looked like a still curve. 0.105.0 held the logo 8.4 s; Paweł found that too long and wanted
  "GREETZ TO THE WHOLE SCENE", so it holds 6.4 s and the first Monday's launch is 40 s (everything from the title on
  is 2 s later than before: the cue sheet, the theme, re-baked with its deep section running on, the tracker jingle
  with a bar more, the chat after 15 s, the login nights' T). The scroller starts sooner, runs at 110 px/s, and its
  wave stays nearly put on the screen while the text runs through it, each pixel column riding it, as the Amiga's
  did; the short message ("YO! THIS INTRO WAS DUE IN MARCH. GREETZ TO THE WHOLE SCENE.") is read whole before the
  title. Rejected: a slower scroller (a crawl reads as broken), taking the time from Halsky Labs (Paweł likes it as it
  is).
- **The first boot's phone sits over her panel** (0.105.0, #152; Paweł, 2026-11-28): the phone in your hand covered
  the left third of the monitor all through the launch, the logos included. On the first boot only it is centred on
  the left panel, covering you on the webcam, and the launch shows whole; after Let's go it reveals you. Every later
  night (a short login) it stays in its usual spot, so the phone in your hand is always where you look for it in play.
- **The launch has its own clock, and holds the night** (#127, Paweł's v2 redesign, approved 2026-11-27): one T for the
  monitor, the chat and the sound, started when the chat comes up, stopped by pause, running in real seconds (not the
  game's time scale), so the bubbles, the beats and the music never drift apart. Nothing starts the night before the
  town is in, and the close box is hidden: the launch is the waiting the night already did while the chat was up, and
  it is there to set the mood; at its end the gold Let's go appears (#142). Rejected: a button that cuts it all short
  (the boys' last line and the theme's downbeat would be skipped by most players; since 0.220.0 only the logos and the
  title skip, a stage at a time, or all before the login once seen, and the login and the load always play); drawing it as a video (it is the renderer's code, palette-exact, and stays editable). The
  sims never run it; the dev panel skips it.
- **From the login every night after the first Monday, loading fast** (0.99.1, #127; 0.104.0, #149; Paweł, 2026-11-27
  and 11-28): the whole launch every night would wear thin, and none at all would lose the ritual of logging in to the
  boys' chat. The login carries it: the same clock from T 25, the chat over the typing, the theme picked up at its
  offset (just before bar 2) and faded in. The 15 s login was still too slow on a new night or after a lost one
  (Paweł: "watching the long load after that is killing the pacing"), so from the Log in press the clock runs 4.8x:
  the connecting, verified and loading screens still show (it reads as a fast load, not a cut) and the town is in at
  7.4 s; the chat moved forward to land before the press. Replays and week two too (the spec's call, for Paweł's
  review). Week two has no chat, so its phone is empty: the night still waits for the login. Rejected: letting the
  night run under the login (the monitor showing it and her visits already coming); cutting from Log in straight to
  the town (no sense of loading at all). (The typing was left at 1x then; it runs 1.5x since 0.220.0, Paweł 2026-12-09.)
- **The launch shorter, with skips** (0.220.0; Paweł, 2026-12-09; `claude/loot-night-launch-skip.md`): the first boot is
  the first thing a tester sits through. The desktop and the DOS boot shorter, never skippable; the two logos and the title
  their length, a click or Space to the next stage; the login's typing faster, not skippable; the load 2 s every night. A
  player who has seen the launch skips everything before the login. The bubbles belong to stages, not clock times, so a
  skipped stage drops its own. My calls, for Paweł's review: the rates, the six bubbles and Mike's new line, no "click to
  skip" text, the 0.2 s dither, the theme not following the clock above 1x (it fades out over the load, so its last chord
  no longer lines up with the town on the first boot).
- **The goal before the night, the core loop coached in place** (0.41, #42; the card since 0.88, #101): the 0.39
  onboarding taught how to hide but not what you play for, and its feed lines were easy to miss while the RPG scrolls.
  From 0.41 to 0.87 tonight's goals were a sticky note on the monitor. It was unreadable at 1x and, enlarged to 2x
  (0.87), broke the main visual rule (one resolution: [screen.md](screen.md)), so it went (Paweł, 2026-11-27): the
  goals are a card after How to hide, in its look, a sentence each with what the star pays. Rejected: keeping a live
  goal list on screen (the desk has no room for it at 1x); the note at 2x. Coach marks slow the game
  instead of pausing it, so the first footsteps are still a timing lesson (press Tab while she walks), just a
  readable one. Rejected: a scripted tutorial level (teaches the script, not the listening); pausing on each
  coach mark (teaches acting on a frozen screen); a safe first visit (kept the first catch possible).
- **Four cards on the first Monday, one area each** (0.94, #124; Paweł: the two cards weren't enough for the first
  night, and some lines were pieced together from different areas). The party, How to hide, the job and Tonight; every
  line on a card belongs to its area, and the facts were checked against the rules (a snack run only checks the desk,
  so the old "Plates clinking: a snack run" sent players to Excel for nothing). Rejected: more tiles on the two
  cards (a card per area reads faster), a fifth card for the city (one foot covers what the first night needs), and
  teaching the floor map, the Merchant and the skill tree on their own cards (their first-time tips and screens do it
  in place).
- **Onboarding by happening, not by a tutorial** (0.39): the slice is meant to be understood within 2 minutes
  without being told. One card for the one rule you cannot learn by watching (Excel up before the door
  opens), then each system explains itself once, in a friend's or her voice, when it first shows up. Tips go
  to the feed, pinned, because on-screen toasts would cover the game and the door. Rejected: a scripted first
  visit (it would teach the script, not the listening); the old title screen's eight bullets (nobody reads
  them before playing); tips that repeat every night (noise after the first night).
- **No tutorial in the chats** (0.102.0, #141; Paweł, 2026-11-27): the game chat is the game's log and the boys' chat
  is the boys. The first-time tips that spoke in the guild's voice from the feed went (they read as the game teaching
  through a friend's mouth), the boys' 20:00 lines stopped naming tonight's new mechanic, and feed lines lost their
  instructions. Teaching lives where it says it is teaching: the tutorial's callouts (since 0.129 its Lessons, Pointers and
  Heads-ups, #194; the How-to cards and the old coach marks before them). Her opening line stays, as something she says. Rejected: keeping the tips under a TIP tag (still a tutorial
  in the chat), rewording the boys' hints as jokes that still carry the rule.

- **The morning in the redesign's look** (0.72, V10 #75): the page's morning draws from the game's numbers and lines
  (`render/morningView.ts`), never its sample text: the Tiredness the sleep debt leads to comes from `TIRED_BASE` and
  `TIRED_PER_DEBT`, the rewards from the star tuning, the chest's name from the item rolled. It shows the time and no
  day, and the button reads "Start night N": every night is Monday until the week (#56) names them, and "Tue 07:40" over
  "Start Monday night" would contradict itself. The results screen stayed as it was between the night and the morning
  (the redesign had no results screen) until #205. Rejected: folding the results into the morning (no room in the
  summary without dropping the near misses); the page's day and night names now.
- **The night's end as one pair in her PC-98 look** (0.135.0, #205; Paweł: the night summary was never redesigned,
  redo it with the morning's summary, in her PC-98 window). The results were the last old DOM card on a full screen;
  the morning's beige summary (7h) was the redesign's but read as a list of boxes. Now both are hers and speak one
  grammar (the name tab, the head line, heart-bulleted sections, medallion stars, dotted-leader status rows, the pink
  ▶ button), the night in plum over a night sky, the morning in beige over her CG, so the two read as one beat. My
  calls, for Paweł's review: the night sky behind the results (the desk frozen behind a card read as more of the
  night; the sky says it's over); the medallions landing with a bell each; the mood as her panel's word, not a number
  (the player never sees a Mood number); "Good morning", "Morning", "Rough morning" by ending; the key guard. Rejected:
  the Tonight sticky note and an Age of Judgment session card (Paweł picked her PC-98 window); a portrait of her on the
  results (no neutral portrait exists yet: the caught faces are angry, and her art is Paweł's).
- **The mornings drawn flat, with her face** (0.138.0, #208; Paweł: "make them just 2d (not faux 3d like what we
  have), use the likeness of the GF"). The 3D CGs showed her face down with only her hair and clip on the pillow, so
  the one moment built around her never showed her. Now they are drawn like her other windows: flat shapes in her 16
  colours with an ink outline, tones as 50% checkers, her head from the build's her (`tools/morning2d/her2d.py`), seen
  from the bed's side a little above, so her face and her feet share the frame. The morning rules stay (the thick
  duvet, her covered and comfy, only her feet out, suggestive only). My calls, for Paweł's review: green on her side
  facing you with a little smile (face down hid her); yellow with the blinds shut so her phone is the light; red with
  a pout (she went to sleep annoyed); her soles turned toward you (a 2D cheat; from the side they would be edge on).
  Rejected: the 3D ray-marched pipeline (`design-archive-0.158:design/redesign/page/tools/morning/`; it read as faux 3D, and a face from it
  would not have been hers); a close up of her face on the pillow (it lost the feet and the bed); her hair fanned round
  her head on the pillow (it read as a spiky halo; it falls to the side she lies on).
- **She reads as an adult woman in the mornings** (0.138.1, #209; Paweł on 0.138.0: she looked chibi, like a child).
  The first flat pass gave her a head almost half her length and feet half a head long. Now she is drawn to an adult
  woman's proportions ([eye-candy.md](eye-candy.md), the rule): her head about a seventh of her height, a narrower face
  with a chin, the eyes at mid-head, a nose and lips, a longer neck, a waist and a hip under the duvet, long legs, feet
  as long as her head. So the whole of her fits left of x 430, the shot is wider and her face smaller (about 55 px).
  Rejected: keeping the big head and cutting her legs off at the frame (the feet are the morning's point), a camera
  that shrinks her body in perspective behind a near head (a big head over a small body reads young again).
- **The week, with what the build has** (0.77, #56). The schedule is the week doc's, as data, so it can be edited
  without code. My calls, for Paweł to check: Make her tea and the towel (the handoff's Tuesday door moves, which the
  week doc dropped for lean in) came in on Thursday in 0.77 and 0.78, standing in for the smart home's bubble tea and
  door seal, which replaced them there in 0.79; "her on the desk after a pass" (Tuesday) is the build's lean into your face, the lap
  sit is #59's Saturday; Monday's 01:00 is a Sleep, not a forced end, so a rule nobody told you can't cost you a run;
  new games start with no cans; week two keeps everything on as a placeholder. The visit multiplier also speeds her
  routine: with Noise her odds were already near certain at each activity's end, so gaps and odds alone gave Sunday
  +25% instead of +60%. Rejected: tea and the towel on Tuesday (the week doc gives it to lean in) or dropped now
  (Thursday would have nothing to prevent with until step 6); replaying week one's rules in week two (easy with a
  week of RPG growth); one `SATURDAY_VISIT_MULT` (the handoff's: the week doc wants a ramp).
- **Nothing offers what is not on yet** (0.88, #103; Paweł after the first playtest: "why can't I put on headphones
  on night 1?"). The headset stays Tuesday's (Monday teaches listening; the headset trades hearing for Zone, which only
  makes sense once you know her sounds; decided 2026-11-27). What was wrong was Monday showing it anyway: the icon by
  his head, the head as a button with its tip, H lit on the desk keyboard. Before Tuesday none of them shows. Rejected:
  the headset from Monday (Tuesday loses one of its new things, and night 1 teaches two opposite things).
- **Taught the night it unlocks** (0.78, #56; the week doc 2b, grid doc 7m). The boys' chat is on the phone, in
  The Boys' chat, because everything on the phone happens inside it (decided 2026-11-24); it comes before How to hide
  so the night opens with the friends and the card only shows when there is a new tile. **Always text** (0.89.1, #108;
  Paweł: the boys always use their chat): Billy's voice note (a waveform and a transcript) from Tuesday and after the
  plug became their chat bubbles, like Monday's. Rejected: keeping the voice note for the nights that teach (the boys
  read as a group chat, and one format is one thing to learn). Tuesday's note opens
  with the night that runs to dawn ("no curfew tonight", since Hixx is in from night 1, #96), then lean in. The first chance is a
  scripted first visit of the night's new type, and safe as a let-go catch, so the first chat visit teaches by
  happening and a slow Tab can't cost the night. Rejected: a transcript bubble by the desk phone (the handoff's:
  outside the phone); a note in week two (nothing new to say); making the whole first visit a crawl (the coach
  marks already crawl the footsteps and her first time at the door).
- **Coach marks and tooltips in the redesign's look** (0.74, V11 #76). Coach marks are the game talking, so one look
  everywhere; their targets are the renderer's own rectangles (the DOM stand-ins they used to anchor on stay only for
  the tests). Tooltips follow the pointer's world; the RPG's card is drawn inside the battle area and the panel because
  its leather is lit by their light, and a free-floating copy would not match. Items keep the DOM card until the side
  panel's item details are redrawn (with the RPG's pieces, not real life's). Rejected: one tooltip look for everything
  (the grid doc's rule: real life is glass, the PC is Windows 98, hers are hers).
- **Pause, How to hide and the microsleep in the redesign's look** (0.73, V11 #76, grid doc 7k). Pause blacks out the
  whole frame (so it can't be used to peek) under a glass card with Resume (Esc) and How to hide. The How-to card's
  tiles are tonight's (the week, 0.77). The lids draw over a picture of the frame: closing at 20 fps (a per-pixel pass over the whole frame), shut only when
  the zzz changes. Rejected: the page's Tuesday card now (lean in isn't in the game yet).
- **Stars that reward greed** (0.63, #54; Paweł's brief from testing v0.48): the old ladder (survive, then Mood, then
  not caught) paid nothing for going deep, so the safe night and the greedy night scored the same. Now the RPG has
  its own star (Deep) and every star pays something the next night needs. Rejected: Deep counting only the run you
  end on (a wipe after a deep run would erase it); loot for Unseen or Sweet (loot only comes from the game, money
  rule 2026-11-19); a star for surviving (dawn and Sleep both survive; unplugged already gets none).
- **Earliest sleep 23:00.** Logging off at 20:00 used to earn 3 stars for free.
- **Tiredness replaced the sleep-debt effects table** (yawn at 4 debt, shorter timers at 8, and so on).
  A live meter makes even a little debt matter and gives the Goblin Fuel a job.
- **Slow pace after the first playtest:** turns about every 3.3 s, battles about 15 s, nights about
  8 minutes to bedtime. The first pace was too fast to watch the door.
- Mood drifts up 1 every `MOOD_DRIFT_EVERY_SEC` (30 s, was 20 s) to suit the longer nights.

## Planned

- Week two and the endgame: TBD (Paweł).
- Save between nights exists for progress only (party, bag, city, debt); a night in progress is not saved. Two saves happen inside a
  night. The town portal (#243): what it banks (gold, Souls, the run's items) is permanent. The town's autosave (#244): what a
  visit to town changes (selling, identifying, gear, the trees, buildings, the bag's switches) is written about once a second
  and when the page leaves, in town only. A reload mid-night comes back to the start of that night with all of that kept. The
  night's own gains (Goodwill, sleep debt, Q4's pay, the shop) and a run that has not banked are never in a save. Rejected:
  saving everything in town (a reload would keep a night's Goodwill and Excel pay); saving inside the dungeon (a run's loot
  would stop being at risk).
