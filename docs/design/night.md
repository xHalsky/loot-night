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
| Monday | Her routine; the party of four (Hixx from night 1, [dungeon.md](dungeon.md)); her peek visits (she checks on you, no plate yet); Q4; **the lean: holding your door is the lean, the quick glance is gone** (the night opens with her on the couch, TV on, a yoga's length of calm); **she goes to bed at 00:00 and texts goodnight**: "night night" and the duvet selfie when her Mood is not red, "night" alone when it is (the selfie never unsends on Monday); the phone shows her chat only. Asleep means quiet: Noise does not exist yet. **Off until its night (O3):** Dutch alone uses skills (the others attack; their slots, and Dutch's 2 and 3, are empty sockets: stage layouts #488); no curios and no chest rooms (the save's first floor keeps its locked chest); every drop comes identified (no Appraiser); no Flow; the town lights the cathedral, the Merchant and the plots, the Forge, the Appraiser and the Auction House stand dark, there is no Skill Tree tab | x1 | 00:00 | 01:00, as a Sleep (no Tiredness yet) |
| Tuesday | **Noise** (the bar, the chips, his shout, her visits when it passes the mark, her waking bar); Tiredness, and the night runs past 01:00; **the whole party's skills (every hero's slots), the Goblin Fuel (the Drink button, 3 cans topped up each night; its step early in the night, before Tiredness rises: F5, #487), the Forge, the Appraiser (epics and legendaries drop unidentified from now), the skill tree** | x1.65 | stays up | dawn |
| Wednesday | Chat visits and her asides; snack runs (a plate; from now she looks for the cans: the `cans` step); **curios and chest rooms** (F5, #487: from Tuesday); her leaning into your face after a pass; **Goodwill (her panel's row, the feed lines, Forgiveness: before it the bank fills in the dark), front and back bonuses (the marks, the numbers, the card's lines), the Auction House**; the phone's Shop (Silent keys, Flowers, the Ergo chair) and Messages (the boys' chat, Text her, Raid night?) | x1.2 | stays up | dawn |
| Thursday | The headset; **Flow and the Zone (the corner's readout; before it Flow stays at its floor and does not build)**; run picks; the Halo Shard; the dog (first at 90 s, then every 120 to 180 s) | x1.3 | stays up | dawn |
| Friday | She goes to bed at 00:00 with her sheet mask before it, the waking meter, her texts (one in three with a selfie), the good-night walk-by; the Witching Hour after 01:00; "come to bed" after 01:00 with Coming, babe ([her.md](her.md)) | x0.85 | 00:00 | dawn |
| Saturday | The weekend: she's off and wants you: cuddle visits; 1 to 2 tease visits (look at her); her shower is a bath, and not a break (the phone and the dog go on); "Babe, towel!"; at Goodwill 70 a chat visit is her on your lap ([her.md](her.md)) | x1.9 | 01:00 | dawn |
| Sunday | The weekend, more: 2 to 3 tease visits | x2.3 | 01:00 | dawn |

- **Week two's first list** (`WEEK_TWO_ADDS`, on from the second Monday, never in week one): the phone ringing (the courier, Mom, the boss), the boys' call, the Home app with its devices and battery, the hall mirror, the wine (Saturday's first bath has one in week one, #623). O3 (#459, 0.330.0) gates the ids of the table above by night (`partyKeys`, `curios`, `forge`, `appraiser`, `tree`, `goodwill`, `zones`, `auction`, `flow`, `shard`: `on(id)` in the rules, never only the picture; the tree's rule, `buyNode`, came in late: #490, 0.357.0); **reference** things (the status row, Flee, bag-full trash, formation's swap and tooltips) are not gated: they come on with their system, taught by tooltip, never by a step. Souls are not gated: the plots cost them from Monday. O4 (#460, 0.329.0; spec `claude/loot-night-onboarding-route.md` §5, §10).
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
  the night's end ("Tuesday night"), the morning ("Tue 07:40", "Start Tuesday night"; after the plug UNPLUGGED, what
  it cost and "Tuesday, again"), the title ("Continue · Tuesday", read from the save).
- **The boys at 20:00** (grid doc 7m; `data/voice.ts`): every night of week one the phone rises into your hand while
  the night waits, at The Boys' chat. The boys are **Billy, Mike and Lance** (#102, #109; their characters are Hudzor,
  Hixx and Arkbishop, the cast of 2026-11-27): **Billy** is loud and panicky (he calls, he opens the chats), **Mike** the
  calm organizer (he posts the raid time), **Lance** dry and deadpan, a few words a line. They call **Age of Judgment**
  (the RPG's name in the fiction, #102) "aoj". Their lines riff on 80s and 90s action films and old MMOs and arena
  shooters (an inside joke for Paweł's friends) and read as plain gamer talk without them: no film, character or game is
  named, and a quote is kept exact only up to five words. **The first Monday** is their chat, live (`FIRST_CHAT`), paced
  to **the launch** (#127, below), its bubbles by stage since 0.220.0 (`CHAT_LAUNCH_STAGE`;
  `claude/loot-night-launch-skip.md` 3): seven, one at a time, each after the name and three hopping dots (1.6 real s,
  `CHAT_LAUNCH_TYPING`; a soft tick as each lands). Each belongs to a stage and its dots start a set number of real
  seconds into it; never two within 1.6 s of each other; **a skip drops
  every bubble of the stages it jumps over not yet landed, half-typed ones too.** The desktop: Billy "yo. realm's up"; his click on Age of Judgment:
  Mike "launching. never skipping this intro"; Procrastination Studios: Lance "good. it's the best part", then Billy "this intro
  looks like an old crack intro lol" (his own intro: the boys only ever see their own screens, Paweł 2026-12-09); the
  title: none (its sounds stand alone); the login: Mike's "anyone else's moon look weird in town", Billy's "probably a bug" (E6, #547; in Lance's place), then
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
  group chat, never like a tutorial; the tutorial teaches tonight's new things): the Eclipse's
  exchange first (eclipse.md, the teasers; `TEASE`), then two of their usual lines (`NIGHT_CHAT`). After the plug the boys react the same way (Billy
  "game over man. GAME OVER.", "tuesday again then.", Mike "dutch disconnected. just like that??", Lance "all that loot, gone like tears in rain"; two or
  three of them, then the night's teaser again; `replayChat`), under "Tuesday, again". These
  nights' chats are paced to the launch from the login (below): the dots start as the login fades in and the bubbles land
  1.6, 3.6 and 5.6 real s in, the last with the town (`CHAT_LOGIN_LAND`; 0.220.0); the replay's fourth 2 s after, with
  the town already in (`CHAT_LOGIN_GAP`); no button until the town; then Let's go (#142; `chatDown`), and the night starts (its stopping thought first, #196). The message stays in The Boys' chat
  until the next call; a screenshot stays for good. Week two has no chat (nothing new): the phone comes up empty while the login plays, Let's go
  with the town.
- **What the boys say in the dungeon** is not in the phone any more (#248, #249; [party-voices.md](party-voices.md)):
  Billy, Mike and Lance talk in bubbles over their heroes in the dungeon and on the cathedral's steps in Ravenhold, from
  the pool in [party-lines.md](party-lines.md). The phone's Boys' chat keeps the real-life lines (the raid invite, your
  missed call, Raid night, her on her way, a clean tab-out); `BOYS_MOVED` in `data/boys.ts` lists the moments that moved.
- **The launch** (#127, the v2 redesign; [aoj-world.md](aoj-world.md) §6 to §7b; `systems/launch.ts`,
  the screens `render/page/aoj.js` and `logos.js`, the sound `ui/launchSound.ts`): before the first night the PC
  launches Age of Judgment on the monitor while the boys' first chat comes in: launch seconds 0 to 40 (`LAUNCH_SEC`),
  about 21 real s from the player's click on the desktop. One clock for the monitor, the chat and the sound: T starts when the chat comes up,
  stops while paused, and runs at a rate per stage (`launchRate`, `LAUNCH_STAGES`, `LAUNCH_RATE`; real s in brackets):
  the desktop waits (below), the game starting 1.6x (1.25), Procrastination and the title 1x (6.4, 8.0), the
  login to the Log in press 1.5x (3.6, its typing faster), the load 4.8x (2.0, every night); the night's clock waits all
  through it. **The skips** (0.220.0; `claude/loot-night-launch-skip.md`): a click anywhere on the screen or Space
  (`launchPress`) takes a new player from Procrastination to the title and from
  the title to the login; the desktop (its icons answer instead), the login and the load never skip. **A player who has seen the
  launch** (the settings' `launch`, rev 1, set when T first reaches the login on any launch; the dev panel's New player
  wipes it) skips anything before the login straight to it, and his click on the icon goes there. Never in a stage's first 0.35 s (real,
  `LAUNCH_SKIP_GUARD_SEC`), never on a key repeat; Enter adds nothing, Esc still pauses; no "click to skip" label. A skip
  jumps T to the stage's start and lands with a 0.2 s 8 x 8 Bayer dissolve from the last frame
  (`LAUNCH_SKIP_DISSOLVE_SEC`); its sound fires nothing it jumped over and the theme and the rain pick up at the new T,
  faded in over 0.5 s. From the click, the first boot is about 21 s; clicking through, about 7; a seen launch, about 6. **The desktop waits for the player** (0.435.0, #619,
  the design chat's calls; `launchDesk`, `deskClick`): one click on Age of Judgment opens it, with the double click's sound. After 4 s with nothing opened
  (`DESK_BLINK_AFTER_SEC`) its icon blinks gold and Space opens it too. Four joke icons share one small window, one at a time, closed by its X or Esc: Recycle Bin (three gym
  plans), Work Stuff (loot screenshots, 412 objects), anniversary.txt, Sales Report.xls ("Last opened: 3 weeks ago. Open anyway?", one button, No; it never opens Excel). Nothing is under the phone, the taskbar has no
  game button until it runs, and the icons and the window are in the desk's colours on the old teal. Under automation it opens by itself after 2 s unless a check sets `__lnDesktop`. Rejected: a playable Windows, minigames, a fifth joke, any tutorial text.
  The beats: Windows 98, the click (0 to 3.2 s); the display mode switches to black and the clock steps to 10.6 (the DOS start-up lines and Halsky Labs were here until
  0.434.0: Paweł took out the DOS lines and one of the two logos, and Halsky Labs already opens the title screen); the theme comes in there at its offset, faded in over 0.5 s, as after a skip;
  **Procrastination Studios**, the developer, its sine scroller snaking under it (to 17; 2 s longer since #151 and #153 so the
  scroller can be read; redrawn for #133: it holds once it is in and the title fades in over it,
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
  or 20:00 chat: a short exchange on the night's first trip down (they are there already), a call you didn't take, a clean
  tab-out (only with the party in the dungeon), Dutch gone dark (Billy: once the RPG goes off the front while she is about, with the
  party in the dungeon; never at her first step, and nothing if he never leaves the game or was in Excel already: a line there told
  the player she was coming, #551), Raid night? open (not on Saturday or Sunday: the line is about Saturday), Raid night? after 23:00. Spaced: `BOYS_GAP_SEC` (40 s) between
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
| Night clock | In the dungeon, and in Excel or at the door from the town too (#644): 1 in-game hour per `SEC_PER_GAME_HOUR` (128 s since 0.188.0, A1 of `balance-targets.md`; it was 96), and a trip to or from the dungeon costs `COST_TRAVEL_MIN` (4 min, was 15), so a night to bedtime is about 8 real minutes of play and the stay to dawn about 18 (the clock's other minutes go to trips and builds). Her routine, the phone script, Tiredness, Sleep, bedtime and dawn run on this clock and moved with it; the pressure (the gaps between her visits, the dog, the phone) is in real seconds and did not. At `MENU_CLOCK_SPEED` (25%) while the floor map is open (the party waits at the stairs). | While you look at the town (see *Time stands still in town*); city actions cost fixed minutes instead (`COST_*_MIN`). | Bedtime, dawn, sleep debt, Tiredness. |
| Threat time | While a night runs, on every screen but the town. | The pause menu, and while you look at the town. | Her, interrupts, the dog, Mood drift, buff timers. |

**Time stands still in town, for her too** (#644, 0.453.0; `src/systems/standstill.ts`, `timeStands`; Paweł approved the rule on
2026-12-25 for the playtest, not for good). It stands only while he looks at the town: the party in town, the game in front,
nothing of real life under way. Then the clock and `threat` wait, and with them her routine, her visits, her Mood's drift, her
Noise bar's drain, new requests, calls and texts, the dog, the devices, the doorbell, Excel's macros and Hustle. Her loops go
quiet (the first Monday's hour keeps her TV). In Excel, from anywhere, in the switch to it and back, and at the door it runs.

- **Nothing new starts, anything started finishes.** Her walk to the door, a visit, a question, a scene, a ringing call or a waiting
  text, a text he is sending and her answer, the dog, a minigame, the drop beat, the first Monday's question: time runs till it is over.
- **The phone in his hand** leaves it standing (the design chat's call). What the town itself does goes on: the strangers' chat, the party, the music, the shops, the trees.
- **What is only drawn** (a Noise chip, his shout, his blink) counts by `viewSec`, which never stops, so nothing hangs on screen.
- **Told:** the taskbar clock's digits go to a quieter Graphite (`u4`), its tooltip and the cathedral's say when it runs, the `portal` step's
  record too; Gamble and Reroll show their minutes on their page. The playtest log's `night_end` has `townSec` and `townXl`.
- **As built still:** the floor map's quarter speed, with Excel in front too. What an evening of typing pays is #645.
- Why: Excel opened from town was free (a typing bot earned about $215,000 in a real hour), and a player who only looked at the town was
  unplugged in 6 to 9 minutes with the clock at 20:00. Now typing from town reaches 01:00 in 10.7 minutes and dawn in 21.3.

An item window or the full-bag popup slows nothing (#49): gearing is part of the juggle, done with the fight in
view, and her threats keep full speed either way.

**How a night ends.**

A night that ends in bed plays a scene with her first, and between 00:30 (01:30 at the weekend) and 03:00 leaves half the sleep debt: [bed-ladder.md](bed-ladder.md) (#626).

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

**The night's end and the morning: one question each** (0.452.0, #643; spec `claude/loot-night-night-end.md`; `render/page/nightend.js`, `render/resultsView.ts`, `render/page/morning.js`, `render/morningView.ts`). The night's end answers "how did
I do?", the morning "what did I get?"; nothing is said twice. Both are her PC-98 windows, 192 wide in the same place, and share one grammar (#205): a pink name tab with a heart ("Monday night", "Tuesday morning"), a head line, sections with a heart
bullet in rose, the stars as medallions (earned: a gold star on a rose disc in a gold ring; missed: the star's outline on a dark disc), status rows with dotted leaders, and her pink button with a ▶.

**The night's end.** A small plum window beside a picture (`resultsPic`):

| The night ended | Behind it | The window |
|---|---|---|
| in bed, all three rungs, and "Coming, babe" | `night_asleep`, in the bed scene's own frame | right (x 440, y 22) |
| Sleep with her Mood red | `morning_red`, the couch | left (x 8) |
| dawn, or out cold at the desk | the night sky (void dithering into plum, stars, a crescent moon) | the middle |
| unplugged | no night's end: the blackout, then straight to its morning | |
| its picture is missing (a release build) | the night sky | the middle |

The bed scene runs straight into it: her asleep doesn't fade, move or change, the window appears beside her in the same frame; Esc in the scene cuts to that picture. In it: the head line ("Logged off", "Bedtime", "Coming, babe", "Dawn", "Out cold") and the
clock; the three stars one under the other, each with why ("floor 9, you needed 3", "caught twice", "she went to bed upset"), landing one by one (from 0.35 s, 0.3 s apart: a swell to 1.3 and back), each earned one with a soft bell a step higher (`sfx.star`)
and twinkles; TONIGHT with the deepest floor (", new record!" in gold) and the run that was still going ("Banked at bedtime", or "Run lost" in crimson at dawn; none, no row). **Two one-tap questions for the playtest** (#275, G1 and G2 of
`balance-targets.md`): "How hard was that?" (1 easy to 5 hard) and "Play the next night?"; a tap picks, a second tap changes it, neither is needed, both go to the log (`tap`; tech.md). Her pink "Next morning"; Enter, Space or Esc too, after
`RESULTS_KEY_GUARD_SEC` (0.8 s), so a key held as the night ended doesn't skip it. Gone since #643: the star rewards, "She ended", the sleep debt and its rule, SO CLOSE, AT THE APPRAISER, the "x of 3 stars" line (`nearMisses` is still computed: the sims print it).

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
in a night-plum window at the bottom; the summary in her beige paper window on the right: the pink tab with the day ("Tuesday morning"; a replay "Tuesday, again"), the head line by how the night ended ("Good morning", "Morning", "Rough
morning"; "Unplugged" in crimson) and the time, THIS MORNING's status rows (Wallet, Gold, Sold overnight, Excel pay ([desk.md](desk.md))), one line on sleep debt ("You were up past 01:00. Sleep debt 3: tonight starts at Tiredness 19." or "No sleep debt:
tonight starts fresh."), and her pink button for the next night (Enter and Esc too). What the stars paid is their photos (below). **Unplugged** has no night's end, so its summary also has SHE PULLED THE PLUG, "Run lost" with what the run held, and the
playtest's two questions; its keys wait the same 0.8 s. **Playtest builds show AI placeholder pictures** (0.207.0; her two selfies and the towel moment have theirs too: her.md): `morning_green`, `morning_yellow`, `morning_red` and
`morning_unplugged` in `src/assets/scenes/placeholder/`, 640 x 360, drawn 1:1 in their own colours, wired in
`src/data/sceneArt.ts` (`MORNING_ART`: which picture each ending shows and which side its summary sits on). The red one's
couch fills the right, so its summary sits on the LEFT (x 8, a field of its entry, not a special case in code); the other
three keep it on the right. The yellow one (0.451.2, #642, Paweł): asleep on her front in the plum camisole, one strap slipped, her phone lit on the pillow, in 48 colours of its own; "She fell asleep waiting. Her phone is still lit." Paweł's `own/` files win with no code change. A release build never carries them: without an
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
  the item's name if the strip has room, else "1 item"; with a full bag "comes tonight". A star not earned shows none. The pictures are AI placeholders for the playtests (`star_breakfast`, `star_trust`,
  `star_chest`; her at the stove, her at the bedroom door with a mug, the glowing chest), each in **its own 24 colours**, taken from
  the picture and drawn 1:1: picture colours stay inside the picture, as with the Goblin Fuel can and the sponsor badge. Paweł
  repaints them; the release does not carry them. Without its picture Sweet shows the code-drawn Breakfast photo, Trust and Deep
  show no polaroid and get a row in the summary instead ("Trust ... Goodwill +20"). Layout (#643): one row that never follows the summary's height, its top at y 234, above the caption (y 256 on his chest, where there is no caption), in the
  order Sweet, Unseen, Deep outward from the summary, the first under it; on the red morning (summary on the left) two beside it and a third past her pillow. Never over her face. Decision: captions state the effect, not a mood line (the old "in your shirt" is gone).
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
- After 22:00 it rises `TIRED_PER_GAME_MIN` per in-game minute, only while the night's clock runs.
  A rested player reaches microsleeps around 00:30; one who stayed up to dawn starts the next night near 70.

| Tiredness | Effect (debuff icon I / II / III) |
|---|---|
| 30+ | Yawns blur the desk for 2 s, every `YAWN_EVERY_SEC` |
| 50+ | Microsleeps every 30 to 50 s: eyelids drift shut over 1.6 s, an almond closing from top and bottom, warm where the light comes through them, the view greying toward them. Any click or key snaps them open (that input does nothing else). Fully shut = dark with one faint seam, "zzz..." and "click or press any key", until you react; you can miss her shadow. |
| 70+ | Sluggish: phone timers 15% shorter, Flow builds 25% slower |
| 90+ | Wrecked: microsleeps come twice as often (`WRECKED_MICRO_MULT` 2; F3, #485). Tiredness never brings her to the door (the old +0.15 on her door rolls is gone; Paweł 2026-12-18 15:44) |

Goblin Fuel sets Tiredness to 0 and blocks microsleeps while its rush lasts; its crash brings Tiredness back (see [fuel-rush.md](fuel-rush.md)).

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
  studio's mark is the Halsky Labs card (0.367.0, Paweł 2026-12-20, `claude/loot-night-halsky-mark.md`): `HALSKY_CARD` (76 × 111,
  five Moonwell 32 colours, never scaled) drawn by `page/title.js` with its top-left pixel at (5, 5), over the picture; it dissolves in
  with the words. The old badge (HALSKY LABS, 118 × 47, bottom right) is gone from `title_base.png` (that corner pasted from
  `title_bg.png`) and from the intro's parts; the confirm box's checker covers the card as it covered the badge. One baked picture (`title_base.png` in `page/title_img.js`, written by `tools/title/make_img.py`) with what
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
    sponsor badge slid in from the right with an overshoot (3.65 s; no badge since 0.270.0); the words and the Halsky card dissolve in last (3.9 s). Then the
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
- **The first Monday, taught as a route** (the onboarding route, spec `claude/loot-night-onboarding-route.md`; the engine O2 #458, 0.324.0;
  Monday's steps O5 #461, 0.331.0; replaced the trigger tutorial of #195). A **step** is the only way the game teaches: the game pauses
  (`steps` runs her walk at `STEP_SLOW`; `dog`, `tease`, `lap`, `lean2`, `lean3` keep running), everything but the target darkens, one box
  at the bottom centre: his thought in parentheses on top (the why, optional), the gold line under it with its keycap (the how). **Do**
  steps end only when the player does the thing; **see** steps end on a click; **story** pages go page by page. Nothing closes itself and
  nothing queues; **no step opens within `STEP_GAP_SEC` (2 s) of the last one ending** (every step, urgent ones too; P1, 0.376.0); a step that can't open waits `STEP_DUE_SEC` of clear screen, then is let go unbanked. Once per player, banked in
  `lootnight.prefs` (pause > How to play: Show tutorials again, on / off). Tutorials off (bots, sims): no box, but the set-ups below still
  happen. The words are the registry's (`src/data/tutorial.ts`), the moments `src/systems/tutwatch.ts`.
  - **Monday's route** (20 steps, 4 of them stories; each at its set-up, never "whenever it happens"):
    - *The raid:* `tonight` (story, rev 3, after Let's go) · `portal` (do, town, only the cathedral lit) · `skills` (do, the first fight, as the
      first enemy is in reach; Dutch's slot 1) · `loot` (do, `FIRST_DROP_BEAT_SEC` (1 s) after the first drop lands, and 2 s after `skills` at the soonest) · `gear` (do, `GEAR_STEP_DELAY_SEC` (5 s) of game time after the pickup, at the first calm moment: no enemy, no scene, no step, no item in his hand; if he wears the item first, or it leaves the bag any other way, it is banked silently and never shows) · `path` (do, the first floor map) ·
      `home` (do, the first map after a floor that dropped loot, the town portal) · `merchant` (do, back in town with an item in the bag).
    - *The lie* (the first calm moment after 21:00): `lie` (story, rev 2) · `cover` (do, three cells) · `back` (do, Tab).
      He left Excel before `cover` (#363): it comes on the guided first visit, after `steps`, and `clear` after it; `back` is banked unshown.
    - *Her:* `steps` (do, the guided first visit 30 s after `back`, `TURN_FIRST_VISIT_SEC`; the safe first chance, it can't catch him; no give-up
      timer) · `clear` (do, she has left: "Working hard? Cute.") · `listen` (see, her next sound, ringing the last-heard line) · `lean1`
      (do, her TV on the couch, or her yoga video: his thought says which, #551; the first stretch scripted at a yoga's length with no visit while it lasts) · `lean2` (do, leaning) ·
      `lean3` (do, her first tell while leaning).
    - *Bedtime* (00:00): `bed` (story, she went to bed) · `phone` (do, her goodnight text buzzes it) · `selfie` (story, only once he has opened
      her photo).
  - **The set-ups** (they happen with tutorials off too): **the placed first drop** (`loot.ts` `placedDrop`, P1 #525): Monday's first pack (the first fight of a night on the first
    two floors, five enemies) holds all its drops and gold until its LAST kill: the first kill generates the item that upgrades Dutch and holds it
    (`Night.packHold`), the kills between roll their item and gold as always and throw them away (the same draws, so the random stream does not move),
    the last kill drops its own roll and the held item where it died. So `skills`, `loot` and `gear` come seconds apart, the fight making the gap
    before loot and a timer the gap before gear. Once a night (`Night.placed`); a wipe in the pack resets it; with the steps banked and with
    tutorials off it still happens; **the safe tell** (`lean.ts`, `LeanState.scripted`):
    the first lean ever has a safe stretch (`LEAN_FIRST_SAFE_SEC`), then her first tell, and it ends with her turning back, never seeing him;
    **the guided visit** (tutwatch `steps`); her first stretch on the couch (apartment.ts, O4); and from O8 (#464, `LOOT_HIGHLIGHT`) **one placed loot highlight a night**, Thursday to Saturday, week one only, once a night (`Night.hi`): Thursday the first floor that can hold one plans a goblin room (`curios.ts`), Friday the first elite or boss to fall adds a set piece for a hero in the party (a legendary if none fits), Saturday a legendary (`loot.ts` `highlightDrop`). They happen in the sims too (the drops are real): the 3-night sims are untouched, the 7-night campaigns shift from Thursday.
  - **Tuesday to Sunday** (O6 #462, 0.332.0; the same engine: the 20:00 story first, then each step at its set-up, each night's earlier steps
    banked as a player who has done them; the registry's `NIGHTS` lists them, the record shows them by night):
    - *Tuesday:* `new_tue` + `target_tue` (stories: Monday wiped me out, Jessie can hear me now, the Noise bar, the whole party's keys, Souls) ·
      `keys` (do, the first fight, a hero's first skill who isn't Dutch; his key is no answer) · `heard` (see, rings the Noise bar: his first
      shout, or the bar's first time past `NOISE_SOON`; the first kill of the first floor is a scripted level so the shout happens) · `tired`
      (see, first yawn) · `sleep` (see, 23:00) · the town, one at a time and each blocking until done: `forge` (an identified item in the bag),
      `tree` (a node to buy), `appraiser` (an unidentified item).
    - *Wednesday:* `new_wed` · `chatTab` (her first visit, a chat visit and safe) · `chat` · `snack` (her second visit: a snack run, scripted and
      safe) · `goodwill` (see, its first gain) · `text` and `shop` (the first calm moment after the snack) · `zone` (do, drag him back: a Ghoul
      joins the first fights, up to `ZONE_SETUP_FIGHTS`, so a hero is out of his zone) · `auction` (town, an identified item).
    - *Thursday:* `new_thu` + `target_thu` · `headset` (do, two seconds into the first run, her not at the door) · `flow` (see) · `dog` (do,
      90 s as built) · `picks` (do, the run bar's first fill) · `chatHs` (do, her first visit with the headset on is a scripted chat visit).
    - *Friday:* `new_fri` · `fuel` (do, rings the can at the first yawn; [G] opens it; the inspect window no longer opens by itself) · `cans`
      (do, her first visit after he has drunk is a scripted snack run, the cans on the desk) · `asleep` (see, 00:00) · `witching` (see, 01:00)
      · `comebed` (do, the gold Pointer).
    - *Saturday:* `new_sat` · `tease` (do, her first tease comes early: `TEASE_FIRST_SEC`) · `cuddle` (do, her first cuddle is scripted after
      the first tease when her mood is green; Yes goes to her) · `towel` (do, her first bath) · `lap` (do).
    - *Sunday:* `target_sun` (story) only.
    - **Set-ups are the browser game's** (`tutSetup`: live and the step not banked; bots and sims never have them, so the sims stay as they were;
      tutorials off do not stop them). The town's steps wait for the run card's OK. Decisions: `heard` opens on his first shout or the bar's
      first pass of `NOISE_SOON` (a level-up shout cannot take the bar to the mark); the `new_*` stories are revision 3 so an old bank does not
      hide the new thoughts; `goodwill` and `flow` are his thoughts; `comebed` stays a gold Pointer (#368).
  - **Met steps, any night:** `windup` (the first boss wind-up: the best answer he can cast right then, with its key: Bash 1 (not when the boss is braced), Taunt 2, Ward X; nothing he can cast: no step, #651; "Press [1] before the bar fills. Bash breaks it.") and `hold` (the
    first rare-or-better hold). Their moments are the game's own; nothing else may open a step.
  - **Decisions:** the thought of `skills` says "up to me", not "mine": the word check bans it (spec's wording was "mine", flagged). `home` took
    the old Home app's id (the Home app is week two). `cover`'s line no longer names the report; its ring does. The selfie's story sits over
    her open photo (the one thought allowed over the phone in hand); rejected: after the photo closes, when the phone in hand would still
    hold it back.
- **Gone from Monday** (spec section 9): the Pointers (`status`, `bagfull`, `skulls`, `mood`, `quip`, `raid`, `buzz`, `battery`, `call`, `bank`,
  `town`, `souls`), passing thoughts as teachers, the `peek` quick glance, hint blinks and the ghost hand, click-to-close.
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
  (440, 10: WEEK, the day, the time large, the week strip M to S with three stars under each letter: the stars each night of this week got, #539, saved as `weekStars`; empty until passed);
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
  from the first frame (P4, #283: Jessie and a happy Mood pill, "TV · now", her note "On the couch with her show.",
  Patience and Caught full, Goodwill 0, Noise 0; her stats rest still until 21:00). The clock stands still while he looks at the town and there is no Excel yet, so
  the hour is about 128 s of it; a still holds it. The town is lit at the cathedral only: the other eight buildings are dimmed,
  unclickable, "Later. The boys are waiting." (`townLocked`, until the party has been down once). If the party is still in
  town `NUDGE_SEC` (15 s) after Let's go, Mike says "hello?? cathedral." (the text bubble over the phone, once).
  **The turn** comes at the first calm moment after 21:00 (the party on a walk or the floor map; never in a fight, a hold,
  a still, a curio, a visit or a minigame): her voice from behind the door in her panel's speech bubble, "Babe? It's nine.
  You said one hour.", and her window with two pink pills, both the lie ("We are done already! I have to finish some work stuff now.", "Can't. The Q4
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
  Cut: `hixx` (Hixx is in the party from Monday), `cuddle` (its window says it all). The lean view itself has no tooltip (the pointer is his head there). The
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
  **sleep debt** (one line in the morning since 0.452.0; before it the results card's row), the **battery** (the
  phone's tooltip on the desk), the **Witching Hour** (the clock's tooltip from Friday, before 01:00: the boys say it
  at 20:00). The sweep (every player-facing string, `/tmp/tools/strings.py`) and where each word first appears is on
  #196.
- **The steps: the onboarding route's one way of teaching** (O2, #458, 0.324.0; spec `claude/loot-night-onboarding-route.md`
  §2, §3, §9; Paweł 2026-12-14: the trigger tutorial is scrapped, a fixed route, the game paused at each step, once per player).
  The registry is `src/data/tutorial.ts`, the engine `src/systems/tutorial.ts`, the moments `src/systems/tutwatch.ts`, drawn by
  `small.js` drawStep (`PK.step`). Every step looks the same (the look: #473, 0.336.0; spec `claude/loot-night-step-look.md`;
  **Paweł decided** the shape of it 2026-12-18): no frame round a target, a 1 px gold outline that follows the target's own
  pixels, `STEP_PAD` (2) px out from them (round, so corners are cut; the town's buildings use their click mask, the lying phone
  its body through the desk camera, every other target its rectangle), static, clipped to the target's own layer (the cathedral's
  spires stop at the battle area's edge). Everything else is dimmed: each pixel shaded down to the slot of **its own layer's**
  palette (Moonwell 32 for the monitor's picture, Graphite for the desk, her PC-98 16 for her panel) nearest to `STEP_SHADE`
  (0.4) x its colour, then the 50% void checker (void where x + y is even). Both ramp in from the outline to full over
  `STEP_RAMP` (6) px by a 4 x 4 Bayer threshold, so the dim thins out to the outline through the dither. The cut-out stays
  transparent: the live layers show through at full rate and the dim follows them (the step redraws every frame). The gold
  arrow bobs at the first target (tip 3 px from the outline at the bob's nearest point). One box in the thought box's look
  (lined paper, no name tab) **beside its target, behind the arrow** (its edge is the arrow's tail at rest + 3 px), centred on
  the arrow's axis and clamped in the frame and off her panel: his thought on top (optional), the gold line under it on a dark
  strip (the how, in the `head` face at twice the old size, its keycap 17 px tall), at most `STEP_BOX_W` (300) wide, two rows
  each. Sides tried in order: the step's own, the opposite, the other two; the first where the arrow and box fit and the box
  covers none of the target's lit area or outline, its arrow or her panel. None fits: bottom centre, and the debug overlay's
  Tutorial line says so. A story page with a target (`tonight` has none; `lie` page 3 points at the raid's taskbar button)
  is placed the same way; one without (`bed`, `selfie`) sits centred on the monitor's picture. **Rejected:** a rectangular ring round the target (the old look: it hid the shape and read as a button); a glow or pulse (no new effects); one shade table for the whole frame (the three palettes overlap but their slots do not mean the same, so the nearest-slot map is built per layer and chosen by region); the box fixed at the bottom centre (it sat far from what it named). **My calls, for Paweł's review:** the dim is a readback of the composed frame once a redraw (`gridFrame`, `present.ts`), shaded through the maps and painted into the step's own canvas; a box clamped off her panel rather than rejected; a longer thought makes a taller box, never a cut one (the long pages are listed in `test/steplook.ts`). One chime
  (`pcSound.tutorial`) as a step opens. Three kinds:
  - **do:** ends only when the player does the thing (its done test in `TESTS`, or a system's `tutDid`). No close: a real
    click off its targets or a wrong key reaches nothing and nudges the keycap (the dead-input log says so); the keycap
    does what its key does; Esc opens the pause menu over it. **Dim means dead** (#475, 0.337.0; **Paweł decided**: only what the
    step teaches can be touched, tooltips included; the rest is spec section 3b, my calls below): while a step is up, the lit
    area is the union of its targets' own shapes (`target`, plus the `also` ones: `gear`'s drag variant adds the wearer's party
    card) with their outlines, and the step's box. Nothing else answers: no hover state, no tooltip, no "can click" or "can
    grab" pointer, no click, right click, drag or wheel reaching what is under it; the pointer there is the plain Point of
    the layer it is over (the sword on the monitor, the arrow on the desk), and a click shows the keycap's nudge and the
    pointer's "not now" badge for 0.6 s. A press that lands on a target carries its moves and its release wherever they go (a
    drag, the lean's held door). Only the step's own key (its keycap's), the keys that also do its action (`allow`: the Run level step's R, #512) and Esc work; `cover` is typing and takes every key;
    the dev panel's backtick, F11 and a modifier alone pass. A target keeps its own hover and tooltip, and a tooltip card steps
    round the step's box and arrow (the renderer's cards, which sit under the dim, are cut out of it, so they draw whole). A do
    step whose target is not on screen kills nothing. One gate does all this: `deadAtFrame` in `main.ts`, read by the pointer's
    moves, the clicks, the keys, the pointer's state and the tips. A see step or a story page is the same, but a click anywhere
    goes on, and is used up. **Rejected:** gating by the target's rectangle (the cathedral's rectangle overlaps the Merchant);
    hiding the tooltips only (the clicks and the pointer would still say "alive"); a new "dead" pointer art (no new art).
    **My calls, for Paweł's review:** the pointer over the dim is the world's own Point, not a new one; the arrow's area counts
    as dead; the step's box answers its own clicks; held presses are carried (drags and the lean); `path` lights one rectangle
    round all three cards; a band-docked skill tip does not move for the box. The game is paused under it (time scale 0); `steps` (her first
    footsteps) runs it at `STEP_SLOW` 0.3 so pressing Tab while she walks is still the lesson; `dog`, `tease` and `lap`
    keep running (doing them takes game time). With the game paused a done test reads the player's input, not its effect
    (`lean1` is done when the door is held; `steps` when the switch to Excel starts). Lessons are do steps, and so are
    `zone` ("Drag him back."), `shop`, `text` and `comebed` (were Pointers; my call, for Paweł's review).
  - **see** (a meter or a word): holds the night; ends on a click anywhere, Space or Enter after `THOUGHT_GUARD_SEC`.
    `listen`, `tired`, `sleep`, `witching`, `asleep`, `flow`, `goodwill` and the other old Pointers.
  - **story:** his thought page by page (the night's 20:00 thought, `lie`, the goals), as the stopping thought was.
  - **Nothing closes itself and nothing waits in a queue.** A moment that can't open its step yet (Excel in front, a visit,
    its target not drawn, another step up) is held `STEP_DUE_SEC` 5 s of clear screen, then let go unbanked; its next
    moment brings it back. Under a scene (`tutorialBlocked()`: a still, thrown out, the cathedral's doors, her scene frame...)
    a step that is up waits, not drawn, and the due ones' clocks stop; the screen must be clear `TUT_AFTER_SCENE_SEC` before a
    step opens (an urgent one excepted, and the floor map's own steps, `onOpen`: `path` and `home` open with the map, or the
    player could pick a path before they name it, #476). A do step done as a scene starts (the cathedral's click) ends at once.
  - **A do step is only up while its action works** (#651, 0.454.0; claude/loot-night-step-traps.md). A do step stops the game's clock, and the clock is what ends
    a cooldown, a swap, a text on its way: a step he can't do froze the night. `systems/stepacts.ts` holds one check for every do step, made of the action's
    own refusal test (`castRefusal`, `canTakeDrop`, `altTabRefused`, `preBlocked`...; `keysHeld` is the key handler's own gate). Refused: no step, the game runs on, and it
    opens if the action works while its moment lasts (`windup`, `hold` and `picks` wait as long as theirs does), else it waits for the next one. Stops working
    while it is up: it closes unbanked. Doing it always banks it. The key, target and words are picked as it opens. No close box, no skip, no timeout.
  - **Once per player:** banked in the player's settings (`lootnight.prefs`, `tutorial: { seen: { id: rev }, off, v2 }`)
    when it ends; a new game, "Monday, again", a reload never bring a banked step back. Old banks move once (`v2`): `bank` is
    `home`, `souls` is `tree`, `peek` is `lean1`; a bank with `night1` (Monday played) has every Monday step banked.
  - **Pause, How to play** is the record, by night: every banked step, its title and its line, Monday to Sunday, then Any
    night; Show tutorials again (the bank cleared: they come back at their next moments) and Tutorials: on / off (off: the
    route's set-ups still happen, no box).
  - **Gone** (§9): the queue, its spacing and drop rules, Pointers, passing thoughts as teachers, the crawl, hint first and
    the ghost hand, two showings, the give-up timers, click-to-close, the book mark, and the callouts `peek status bagfull
    skulls mood rpLoud grace late quip raid ring buzz home (the Home app) battery call bank town souls` (reference now: a
    tooltip, the record). Rejected (the 0.39 to 0.94 era, reopened by Paweł): "a scripted route teaches the script".
  - **Bots and sims run with tutorials off:** the headless sims never turn it on, and under automation the browser game keeps
    it off unless a test asks (`window.__lnTutorials`); the tests' synthetic action buttons are never caught as a player's
    click (only trusted input is).
  - **Esc closes the top window first, then pauses** (T6, #285): a see step or a story page ends on Esc; a do step lets the
    pause open over it.
  - **Let's go's ask** (#173) wears the step's look: its pill cut out and ringed, its line in gold, clicks go through.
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
- **One question a screen** (0.452.0, #643; Paweł, 2026-12-25: both screens stay, the night's end takes the morning's look, the mock approved). A sheet of numbers between two pictures of her felt out of place, and both screens told the stars, the debt and the
  rewards. The design chat's calls: her asleep stays up from the bed scene and the stars land beside her; a reason under every star; the rewards only as photos; the two playtest questions on the unplugged morning, or they would be lost on the nights that
  went wrong. My calls: a missed star's name in lilac (purple on plum could not be read); "Run banked" when he is out cold; the night's end jingle goes with its screen, so unplugged has none; a third photo on the red morning past her pillow. Rejected: one merged
  morning screen; stars with no window. On the red night the couch comes twice in a row: known.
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
