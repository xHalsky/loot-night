# The desk: phone, Excel, Goblin Fuel, dog, the status row

Everything here is "real life" and uses the modern look (Inter, iOS, Windows). Every minigame window
has a grey circle with a red X just outside its top-right corner (`.mg-close`); closing counts as
ignoring the interrupt. While a minigame has your hands, skills are paused and Flow decays.

## Now

### The YOU card (desk, bottom right; #49)

Tired and Zone as bars, and the Goblin Fuel button (see Goblin Fuel energy break), each from its night (the week,
[night.md](night.md)): none on Monday (no card: the game chat takes the whole column), Tired from Tuesday, Zone with the headset
(Thursday), the button with Goblin Fuel (Tuesday, F5). Noise is a row in her panel ([screen.md](screen.md)).
**Laid out for each stage** (stage layouts #488, 0.347.0; Paweł approved 2026-12-19): one meter sits centred in the card, against the
Drink button; two stack 10 px apart as before; with no Drink button tonight the bars run to the card's right edge. Each meter's hover
covers its own row (the whole card's height when it is alone). Nothing moves within a night. Rejected: keeping ZONE's row empty before
its night.

| Meter | Rises from | Falls | Matters |
|---|---|---|---|
| Noise 0 to 100 | Every hero action `NOISE_ACTION`, crit, skill cast, level-up, boss kill, Treasure Vault, dog whining (never the Goblin Fuel break: F3, #485) | `NOISE_DECAY_PER_SEC` | Brings her sooner, scaled by how far she is ([her.md](her.md)); wakes her after midnight |
| Tired | See [night.md](night.md) | Goblin Fuel | Yawns, microsleeps, sluggish |

### The phone

One iPhone on the desk (iPhone proportions, Dynamic Island, left of the keyboard), one thing at a time. The screen
stays off until something arrives; it rings from Wednesday (the week; Monday and Tuesday you only pick it up for the
Shop and her chat). At 20:00 in week one it comes into your hand for the boys' chat in The Boys' (always text, #108)
([night.md](night.md), the week). **Fewer events, each worth taking** (#54, 3.2; `systems/interrupts.ts`): a night
has 4 to 6 of them before 01:00, each done in about 5 s with 1 or 2 taps.

**The night script** (`PHONE_SCRIPT`, made at 20:00 by `planPhone`; the dev panel shows what is left):

| When | Who | Answer | Ignore or fail | Decline |
|---|---|---|---|---|
| 20:30 to 21:30, once | Courier (call) | Two steps of his line and three replies, get the parcel left with a neighbour; one wrong reply and he leaves (`COURIER_TALK_SEC`). **Your new gaming mouse: skill cooldowns -`COURIER_MOUSE_CD` (10%) until dawn** | No parcel | No parcel ("he leaves a note") |
| about 21:00, once (+1 callback) | Mom (call) | `MOM_BEATS` (2) lines; her line's ending (… ? !) tells the reply (mhm / really?! / wow), tapped while a marker sweeps through a zone; `MOM_MAX_MISSES` (3). **Party fully healed, the fallen get up** | Mood +`MOM_FAIL_MOOD` and she calls your girlfriend (next visit soon) | Mood +`MOM_DECLINE_MOOD`, she calls back once in 40 to 60 s |
| about 22:00, once | Boss (texts, with an optional follow-up) | One row of sums (`BOSS_ROWS`), `BOSS_WINDOW_SEC`; wrong total -2 s. **Overtime pay +$50 (`BOSS_CASH`)** | Nothing ("The boss gave up. No overtime tonight.") | (texts can't be declined) |
| from Thursday, once a night (`NIGHT_SCHEDULE` friends), on the floor before a boss floor | The Boys (group call) | Billy calls (one of four openers), then Mike or Lance (#109): two steps of declining politely; a rude reply = Noise +8 on speaker and a miss, `FRIENDS_MAX_MISSES` misses = fail. **Raid buff: +20% damage, +10% speed until that boss fight ends** | Discord on the PC rings at full volume: Noise +`FRIENDS_FAIL_NOISE` (30); headset on: in your ears, no Noise | Group chat spam: Noise +`FRIENDS_DECLINE_NOISE` (15); headset: none |
| when she wakes (from Friday, in bed) | Her (text) | Tap "Five more minutes, love": waking `TEXT_REPLY_WAKE` | Waking +`TEXT_IGNORE_WAKE`, Mood +`TEXT_IGNORE_MOOD` | (texts can't be declined) |

Each time is picked in its window at 20:00; nothing comes before `PHONE_FIRST_SEC` (45 s) into the night. Money rule:
real life pays in dollars or buffs, never RPG loot or gold (the courier's parcel was an item; the boss paid gold).

**Every contact has a colour, one per person** (#119, Paweł; `CONTACT_COL` in `render/page/phone.js`), so a chat and
above all The Boys' group chat read at a glance. Their name is drawn in it wherever it appears: a group chat line's
"Billy:" (the rest of the line stays white), the typing dots' name, a chat's header and its member list ("Billy,
Mike, Lance"), Messages' rows and previews, a call's caller, the lock screen's banners. On the desk, where the text is
too small to read, a call fills the screen and a banner is a block in the same colour.

| Contact | Colour | Why |
|---|---|---|
| Jessie | her pink (d6) | her colour everywhere |
| Billy | arcane violet | he plays Hudzor, the Mage (the Mage's class colour) |
| Mike | ember | he plays Hixx, the Rogue (the Rogue's copper) |
| Lance | gold | he plays Arkbishop, the Priest |
| Mom | copper | her call's warm wallpaper |
| Courier | steel blue | |
| Boss | moss | he pays (dollars are moss) |

A group's own name ("The Boys (3)") stays white: its members carry the colours. The phone is drawn in the desk's
palette, where only the meaning colours, steel and ember stay saturated in every world, so the colours come from them
(cyan stays Zone's and crimson danger's). **A new contact gets a line in the table** and a colour nobody has; one
without falls back to a spare light colour picked by its name, so no contact's name is ever plain white, and a group
chat line colours only the names in the table (a line like "Note: ..." stays plain). Rejected: the name on its own
line above the bubble (taller bubbles, fewer lines on screen), and the boss white and Mom umber (white is the text
colour, and the desk's umber is grey in Graphite).

**One demand at a time from real life** (`systems/reallife.ts`): a phone event or the dog's arrival starts only when
nothing else asks for you (the phone, a minigame, a pre-emptive action, the dog, her visit), `REAL_LIFE_GAP_SEC` (15 s)
after the last thing did, and never while she is in the shower, during a boss wind-up or during a calm you earned
(tea, the Raid pass, Text her). Scripted events slide later; they never drop. Her bedtime text only waits for the
phone itself (she is awake and wondering; holding it back would let her walk in unannounced).

- **Calls rattle; a text buzzes once.** A call rattles every 1.4 s. A text (hers, the boss's, the boys') lights the
  lock screen with banners (every face-up text, even the boys' chat: it stays lit while a bubble is up and 1.5 s after), floats over the phone as a bubble (party-voices.md section 5a), and waits
  `TEXT_DEADLINE_SEC` (60 s). **The first text of a burst makes a short buzz** (`vibMsg`) that adds `PHONE_BUZZ_NOISE`
  (4: about 2 s of typing) to the Noise meter, once per burst (texts less than `PHONE_BURST_GAP_SEC`, 3 s, apart are
  one burst; the boss's follow-up half way through is a new one). The rest of a burst is silent. Face down, in your hand
  or in a call: no buzz and no Noise. The first buzz rings the Pointer `buzz` ("Phone buzzed. Face down: silent."). The boys' away texts (dungeon.md, "The boys text while you're away") are the main source: every 7 to 12 s while the RPG is out of front, at most 10 an absence.
- **Speaker or pick up, on every call.** On the incoming-call screen in your hand: **Speaker** answers with the
  phone back on the desk; your hands stay free (keep playing, skills still cast, the headset key works) but the
  call adds Noise +`SPEAKER_NOISE`/s while it lasts (none with the headset on: it plays in your ears). **Pick up**
  (tap the phone, slide to answer) is hands busy and quiet.
- **Touch only.** Every answer is a tap, a slide or a hold with the mouse; the 1 2 3 keys for Mom's replies and the
  boss's sums are gone.
- **Face-down is Do Not Disturb.** Grab and swipe it over (45 px), any time; it lies with its back up until you
  flip it back. Everything is silent: no buzz, no shake, no countdown ring; a call or a text only lights the desk
  around it (a soft cool glow). Whatever runs out meanwhile counts as ignored (Mom calls your girlfriend).
- **On the desk** (V3, #68; grid doc §7): the renderer draws it lying on the desk in perspective, half off the right
  screen's left edge, lit by the monitor and lighting the desk in turn. Off: dark glass with the monitor in it.
  Ringing: the caller's colours, the slide pill and a red **Decline** (a click declines without picking up), and
  one gold chip above it, "pick up · 8 s"; it jumps with the buzz and lights the desk in the caller's warmth. Texts:
  the lock screen with the newest banners. Face down: the back, and a cool glow round it for a call or a message.
  Pointed at, idle, a gold "pick up" chip. A click anywhere else on it picks it up.
- **In your hand** (V8, #73; grid doc 7f): the renderer draws the phone (`render/page/phone.js`, the live screens at
  its end; the view in `render/phoneView.ts`), 124 × 252 on the grid at 2x over the heroes' side of the battle area,
  its bottom running off the frame; it rises from below in 0.32 s. One night-mode OS in the desk's Graphite: gold is
  what you can tap (every reply, every timer), moss accept, crimson decline and misses, her pink is her. Screens:
  the incoming call (the caller's wallpaper and avatar, the ring's seconds in a gold chip, **Speaker**, slide to answer
  with the mouse, Decline); the lock screen (the two newest banners, "+N more", Face ID: hold the ring); the boss's
  Work chat (his texts, one row of sums, three gold totals); her text in her chat (her thread, the one reply); Mom's
  call (her line, the beat bar, mhm / really?! / wow, misses, End); the courier and the boys (their line, the time,
  the goal, three replies, a wine "She can hear it" strip on speaker). Every screen can be left (Decline, Put down,
  End, the back chevron, the home bar, the close box at the top-right corner, a click outside); leaving counts as
  ignoring. A bubble that would be cut is left out (#45). **A chat bubble is up to 92 px wide** (`BUB_W`, 82% of the
  screen's 112; #137, Paweł: at 74 they read cramped), theirs on the left and yours on the right, so a line wraps
  less; the call screens' single lines keep their own widths. **The close box** (#104) is the grey disc with the red cross
  drawn by the renderer at the grid's pixel (12 × 12, `PK.closeBox`, lighter when pointed at), not the old iOS DOM
  button. **A click outside the phone closes it** as the close box does, unless it lands on the RPG (the monitor) or on
  something that does something there (a button, a desk thing with an action, her panel's buttons, the door in the
  webcam, a window of its own).
- **The idle phone, picked up** (tap it on the desk): the home screen (the night, the big clock, the apps: Messages
  with an unread dot, and the Shop; from Thursday the battery widget instead of the clock, and Home, below). **Messages** lists Jessie and The Boys (3). **The unread dot** (#388, Paweł 2026-12-11; it replaces the count disc): a filled dot,
  9 px (7 px fill, 1 px void ring), at the top right of the Messages icon and at the right of each chat's row while that chat holds unread
  text; no number. Her pink (`d6`) if any unread is hers, gold otherwise (the boys' text alone). Reading clears it: opening her chat clears
  hers, opening the boys' chat clears theirs (`S.g.herSeen`, `S.g.boysSeen`, both saved, so a reload keeps it true). Only Messages holds
  messages, so Shop and Home never get a dot; the boss's texts have no row, so no dot. The dot is not a notification: bubbles, the buzz
  and Noise are unchanged. Rejected: a number (a count of boys' chatter is noise). Flag: the boys text all night, so the dot is gold for a
  quarter to half of a night when the phone stays shut (measured, seeds 1 to 3: 21, 27, 52 percent); gold also means "tap now".
  **Her chat is kept for good** (`S.g.herThread`, `systems/messages.ts`): her texts, your answers, Text her and her
  replies, across the nights, with a grey separator per sitting (the day, "Today 23:12", the time after a gap); the
  thread scrolls back like a smartphone's (#140): grab it and drag (it follows the pointer, a tap on a photo still
  opens it; let go and it settles on a bubble's edge), or the wheel, a bubble at a time; a floating chip at the bottom
  right goes back to the newest. The Boys' chat, her text and the 20:00 chat scroll the same way; Text her at the bottom (dim, with a lock and
  why, when it can't). **The Boys' chat** keeps their screenshots of the Eclipse (eclipse.md) and shows the last call's exchange (their lines, your replies, how it ended)
  until the next, and their lines between the calls ([night.md](night.md), #109), with Raid night? at the bottom (dim with "Needs 40 Goodwill" while it can't). Sending types the
  message into the chat (hands busy), then Delivered.
- **The Shop** (step 4.6, #55; grid doc 7i and 7f; `systems/shop.ts`, `data/shop.ts`): real-life things for dollars,
  the money Q4 pays. The header has the back chevron, "Shop" and the wallet; tabs **For you**, **For her**, from Wednesday **Extras** (the placeholder stock below; labels shorten to You / Her / Home / More when four tabs show) and, in week two, **Home** (the smart home's devices). Each row: an icon, the name, what it does, and the price as a button (gold when you can
  pay, dim when you can't) or its state: *owned*, *tonight* (one use, bought tonight), *full*, *soon*. Buying is
  instant, with a coin and a line in the feed; the phone is in your hand (hands busy) the whole time.

  | Item | $ (`SHOP_PRICE`) | Does |
  |---|---|---|
  | Goblin Fuel | 29 | `SHOP_FUEL_CANS` (4) cans into the drawer, up to its 8; *full* when it is |
  | Dog chew | 29 | His next visit comes `SHOP_CHEW_SEC` (2 min) later (bought while he is in: the one after); once a night |
  | Silent keys | 249 | Excel makes half the Noise (kept; #196: Q4 is a design name) |
  | Mini fridge | 599 | The energy break starts at the cold can on the desk, the drawer and the grab done (kept) |
  | Ergo chair | 899 | Tiredness builds at `SHOP_CHAIR_TIRED` (15% slower) (kept) |
  | New phone | 2,999 | The battery drains at `NEW_PHONE_DRAIN` (40% slower) (kept) |
  | Flowers (For her) | 49 | +`SHOP_FLOWERS_GOODWILL` (20) Goodwill at once; once a night |
  | Fluffy socks, Knee socks, Fury tee, Pajama set, Cat-ear hoodie (For her) | 79, 99, 129, 149, 199 | Her gifts (#91): she wears one per slot a night, +20 Goodwill the first time; each with a trade-off ([her.md](her.md)) (kept) |
  | Robot vacuum, Speakers, TV cast, Door seal (Home) | 899, 199, 149, 39 | Installed for the Home app (below) (kept) |
  | Hall mirror (Home, from Tuesday) | 199 | Furniture for lean in: past stop 3 it shows round the corner; she sees you in it too ([her.md](her.md)) (kept) |
  | Bubble tea (Home) | 25 | Listed as *Home*: it is ordered in the Home app |
  | **Extras, Wednesday to Saturday** (O8, #464; route §11.3; placeholders, plain names, code-drawn icons, real-life buffs only, never RPG loot or gold; two a night, priced against that night's pay: the good bot earns about 300, 670, 420 and 620 dollars Wed to Sat) | | |
  | Desk rug, Cold brew (Wed) | 149, 19 | The Noise bar drains `SHOP_RUG_DRAIN` (x1.4) faster (kept); Tiredness down `SHOP_BREW_TIRED` (20) at once, once a night |
  | Candle, Diffuser (Thu) | 39, 249 | Her Mood eases `SHOP_CANDLE_MOOD` (10) at once, once a night (its words: "calms her down a little"); her own visits come at `SHOP_LAV_VISITS` (a tenth fewer) (kept) |
  | Curtain, Hot cocoa (Fri) | 249, 29 | What she hears asleep fills her waking bar x`SHOP_CURTAIN_WAKE` (0.8) (kept); Mood eases 6 and Tiredness down 12, once a night |
  | Bath bomb, Blanket (Sat) | 49, 349 | +`SHOP_BOMB_GOODWILL` (15) Goodwill at once, once a night; a cuddle break lasts `SHOP_BLANKET_CUDDLE` (6) s longer (kept) |

  The Extras run to two pages by Saturday (five a page; "1 of 2", Next and back). **The gold dot** (route §8): a 2 x 2 dot in gold at the
  Shop icon's top right (both home screens) and at the Extras tab's edge while the Shop is not open, on a night that brings new stock
  (`shopNewStock`, week one only); opening the Shop clears it for the night (`Night.shopSeen`). The sims' bots never shop, so the stock leaves them
  untouched.

  What you keep is saved (`S.g.owned`); the one-use things reset each night. A thing is listed from the night its
  thing comes in (the week): Silent keys and Flowers Monday, the Ergo chair Tuesday, the Goblin Fuel, the Mini fridge,
  the Dog chew Thursday, the New phone and the Home tab week two. For her lists the flowers and her five gifts from Monday. The Goblin Fuel inspect window says where more cans come from.
- **The battery** (step 6.1, #57; grid doc 7j; `systems/home.ts`; FNAF's power), from Thursday: 100% at the start of
  every night. Every call or text you answer takes `BATTERY_ANSWER` (2%), each device use its own (below); the New phone
  makes everything `NEW_PHONE_DRAIN` (x0.6). It shows in the status bar (crimson from 20%), on the home screen's
  widget (the glyph, the %, "Phone" or "Low", "+40%" and the gold **Charge · 15 s away**, dim and "Full" at 100%), in
  the Home app's header and on the desk phone's lock screen. At 20% and 10% the desk phone wakes with a crimson block
  (`LOW_SHOW_SEC`). **Charge** takes you away from the PC for `CHARGE_SEC` (15 s; the empty chair, "Charging your
  phone" on the away card, preemptive.md) for +`CHARGE_ADD` (40%). **Dead at 0%:** black in your hand ("Dead. No
  calls, no texts, no Home app.", only **Charge it**), black on the desk (the empty battery as it dies). Nothing
  reaches it: what is due counts as ignored, so Mom calls your girlfriend, the boys ring Discord on the PC (Noise),
  the courier and the boss give up, her texts don't come (she keeps waking). Text her and Raid night? can't be sent.
- **The Home app** (step 6.2): the header (back, "Home", the battery, "Tap a device to use it."); the flat as room
  tiles from the build's plan (`ui/plan.ts`: Bedroom, Bath, Kitchen, Hallway, Living, You in gold), the installed
  devices on it as discs (a gold ring blinking: ready; a grey sweep and its time: resting; moss: on or running, the
  vacuum moving round its room). **It never shows where she is.** Under it the bubble tea card. Tap a device: its sheet
  rises (what it does with its condition, never whether it is met; a note; the vacuum's room chips; the battery before
  and after; one gold button with the cost, or why not now: resting, not enough battery, dead; Cancel).

  | Device | Battery (`HOME_BATT`) | Does | Rest |
  |---|---|---|---|
  | Robot vacuum | 20% | Runs `VACUUM_RUN_SEC` in the room you pick. If she is in that room or next door (`ROOM_NEXT`) she goes to stop it: her next visit `VACUUM_CALM` (45) s later | `VACUUM_REST` 3 min |
  | Speakers (a pair: kitchen, bath; tap the one you want) | 10% | A timer rings: she goes to check it, next visit `SPEAKER_CALM` (30) s later. From the 3rd in a night, Mood +5 | `SPEAKER_REST` 60 s, the pair together |
  | TV cast | 8% | While her show's credits roll (its end cue): Next episode, she stays on the couch for one more. Any other time nothing happens. Twice a night; the 3rd time she notices: Mood +10, she comes to your door | `TV_REST` 90 s |
  | Door seal | 4% a toggle | The towel's effect and downside: your Noise `SEAL_NOISE` (40%) quieter, her routine 30% slower, her steps half as loud; no light under your door; every visit "Why is your door sealed?" Mood +5 | none |
  | Bubble tea (an order) | 6%, $25 | The doorbell `TEA_DELAY_SEC` (120 s) later, sliding later while real life isn't free: she takes it to the couch, no visits for `TEA_CALM` (120 s). Asleep: it wakes her a bit (+30). Twice a night | |

  A device she has to walk to works while she is up: asleep she sleeps through it, the shower is hers. She walks to
  the room and stays there `CHECK_SEC`, then back to her own things. `npx tsx test/home.ts` checks every rule;
  `python3 test/home.py` the screens next to stills 103 and 113 to 120, 133 and 134. The sim's `HOME=1` bot installs
  everything and uses it where it works.

Sluggish (Tired 70+) shortens every call timer to `SLUGGISH_TIMER_MULT`. The dev panel has a button for each call (it skips the
one-demand rule). `npx tsx test/phone.ts` checks the script, the spacing, each event, speaker and Do Not Disturb.

### Excel and alt-tab

**Excel is the cover, and your job: Q4** (redesigned 2026-11-29, #182 to #186; the spec
`design-archive-0.158:design/q4/spec/loot-night-q4-handoff.md`, the approved reference `design-archive-0.158:design/q4/page/q4r.js`; `systems/q4.ts`,
`render/q4View.ts`, `render/page/q4.js`). Alt-tab (Tab or the taskbar buttons) flips the monitor between the game and a
maximised Windows 98 Excel over the whole game screen. Being on Excel is what passes her check; working in it pays
dollars into the wallet the Auction House and the Shop use. The RPG fights on behind it, recklessly
([dungeon.md](dungeon.md)).
- **The sheet:** one Excel 97 sheet laid out as tables in cells, each in its own space; no scroll bars, no gridlines,
  nothing hidden to scroll or slide to. Left: **the report** (North, South, East, West, Online down; Oct, Nov, Dec
  across; Total; a Review row where the stamps land) and **YOUR JOB** (the three steps in order, how to do each, what
  each pays; the step you're on is gold). Right: **TONIGHT'S PAY** (#196: Q4 is a design name; tonight's Excel
  earnings in the money numeral, each payment counting in as its coin lands; the wallet is the tray's; Hustle, Sort and
  Crunch chips (short forms when they'd reach the header's words; hovering Hustle's, the status bar says "Fresh at the
  desk: pay x3, fading over 15 s."), what a cell or the macros pay; the ledger line, what the last thing paid and why; the title and a bar
  to the next) and **MACROS** (all six, always on screen). The toys sit on the toolbar with their names; the title bar's
  file goes up a version with each Save (FINAL_v4, v5...); the status bar always says what to do now, or why a click
  didn't work (crimson), and shows the last key. One pixel grid: Tiny5, Silkscreen Bold for headers, Micro 5 for the
  stamps, one numeral built at the grid's pixel for the money (`Q4R_BIG`). Gold is what to do now, moss is money,
  crimson money spent or "not yet", grey the Intern and locked things (etched). Excel's own pointers (CSS cursors).
- **The loop:** type the sales (**a key a digit**: every figure has three digits, so three keys a cell, each digit in
  as you press it, left-aligned with a caret; the last one completes the cell and pays; any key but Space, or a click
  on the report), Sum each month (its Total turns gold `Q4_FULL_SEC` after its last cell: click it, AutoSum, or Space; it
  counts up `Q4_ROLL_SEC` and rolls a stamp), Save the report (**Ctrl+S**; with the mouse, the floppy or YOUR JOB's step
  3: it pays a bonus plus each stamp's extra again, and the report clears). `Q4_CELL`, `Q4_SUM` x the stamp, `Q4_SAVE`.
  **Space presses only what is gold** (a golden cell, a full month's Total, a charged Sort, the first hire): it never
  types and never saves, so the job takes a little thinking, not one key. A click on the report types a digit, or sums a
  full month; it never saves. Holding a key types one digit. The Intern's cells and Fill Down's come in whole, their
  digits rolling in `Q4_DIGIT_SEC` apart. Alt+M picks the macros (Up, Down,
  Enter buys, Esc leaves); Ctrl+D is Fill Down. Tab, G, H, the F-keys and Esc (nothing picked) stay the game's.
- **Nothing is silent:** every other click is busywork (it pays like a cell, and its joke is the ledger line: "Cut.
  Nobody noticed.") or a not-yet ding with the reason in the status bar ("Unlocks at Junior Analyst."). Excel's caption
  buttons are live ("Tab goes back to the game.").
- **What does nothing for the job is a little softer** (#203, as the taskbar's soft Start, #117), so the eye goes to
  what works: the caption buttons, the menu bar, the toolbar's New, Open, Cut, Copy and Paste, the zoom box, the name
  box and the formula bar, the column letters and row numbers, the other sheet tabs and their scroll arrows. Their
  labels are a step lighter (u4), their bevels lose the dark outline (`w98Soft`), the fields take the face colour, the
  toolbar icons' ink and gold soften (`Q4R_SOFT`), and none of them lights up under the pointer. A click on them still
  answers as busywork. Full strength: the floppy, the toys, the report, YOUR JOB, the macros' Buy, a golden cell.
- **Stamps** (`Q4_STAMPS`): none 70%, CHECKED x2 20%, TIDY x4 7%, BALANCED x10 2.7% (it shakes), AUDIT-PROOF x50 0.3%
  (the window shakes and the sheet flashes copper, so the room catches it); the first Sum of each sheet is CHECKED.
- **The toys** (on the toolbar; locked ones etched, they blink gold when a title unlocks them): AutoSum (start: the
  same as a full Total); Sort (Junior Analyst: charges `Q4_SORT_CHARGE` a cell you type; full, it clatters like a
  split-flap board, pays `Q4_SORT_PAY` cells, then everything x`Q4_SORT_MULT` for `Q4_SORT_SEC`); Fill Down (Junior
  Analyst: the rest of the month types itself, then it rests `Q4_FILL_REST_SEC`); PivotTable (Analyst: a quarter turn,
  `Q4_PIVOT_PAY` cells).
- **Golden cells** (only with Excel in front): the first `Q4_GOLD_FIRST_SEC` after a tab-in, then every
  `Q4_GOLD_GAP_SEC`, x`Q4_GOLD_HER` as often while she is in the room; on a filled cell, for `Q4_GOLD_LIFE_SEC`. Bonus
  (20 cells' pay, or 30 s of the macros if more), Crunch time (x`Q4_CRUNCH_MULT` for `Q4_CRUNCH_SEC`), Copy-paste.
- **Macros** (base x `Q4_MACRO_GROWTH` per one owned; locked until their title): Intern (from Junior Analyst: the first
  minute or two is yours to type; types a cell every
  `Q4_INTERN_SEC`, divided by how many; stops at a full sheet: the taskbar's Excel flashes gold "Excel · Sheet full"
  until you collect), VLOOKUP (+25% a cell), AutoSum (sums gold months and saves gold reports by itself after
  `Q4_AUTOSUM_SEC`; that lifts the cap), Conditional Formatting (each moves 2% of the stamps a rung up, 40% at most),
  Pivot macro (turns PivotTable `Q4_PIVOTM_TURNS` a second), Power Query (+100% of what the macros earn, added). They
  run all night, in the RPG and the town too (not while paused); Hustle doesn't touch them. The first Intern is saved
  up for from Q4's own pay: his Buy fills as Q4 earns and Space hires him once it is gold, so the wallet's starting
  dollars stay for the Shop.
- **Titles** by lifetime dollars (`Q4_TITLE_AT`: 8, 500, 1,500, 3,000, 4,000, 4,800): Intern, Junior Analyst,
  Analyst, Senior Analyst, Team Lead, Manager, Director; each x`Q4_TITLE_MULT` on all of Q4. **A promotion is mail from
  HR**: a 90s office mail client's read note (High importance, the body with what is new, clip art, HR's APPROVED stamp)
  zooming open from the tray `Q4_PROMO_DELAY_SEC` after the payment that earned it lands, with a new-mail chime and a
  party horn, chads, paper clips and sticky notes drifting down; any click or key closes it (or `Q4_PROMO_SEC`): it
  crumples into a ball and drops into the bin with a quiet crunch. Earned in the RPG, it waits for the next tab-in; the
  feed says "Mail from HR: you are a Junior Analyst." Q4 lasts across nights (the save: the title, lifetime dollars, the
  macros, the sheet, its version, Sort's charge); the morning shows what it paid.
- **Hustle:** right after an alt-tab into Excel what you do pays up to x`Q4_HUSTLE_MAX`, falling to x1 over
  `HUSTLE_DECAY_SEC`; it charges back up while the RPG is on screen (`HUSTLE_RECHARGE_SEC`). Short stints pay best.
- **Looking busy** (FNAF 2's mask): while she is in on a Peek and Excel is up, any Q4 action in the last `Q4_BUSY_SEC`
  runs her visit x`Q4_BUSY_MULT` (she leaves sooner); idle `Q4_IDLE_SEC` and her timer waits, her note asking "What are
  you working on?", until you act. It never causes a catch by itself; switching back to the RPG while she is there still
  does.
- **Noise:** each of your Q4 actions makes `Q4_NOISE` (the Silent keys from the Shop halve it). Typing fast is loud.
  The "of Greed" affix (gold a kill while Excel is up) is unchanged.
- **Sound** (`ui/q4sound.ts`): the Excel Clicker chat's own, made the way the reference page made them and at its
  levels (`Q4_SFX_GAIN` undoes the master): generated tones, not files. A cell is a note of a pentatonic scale (each
  month two semitones up, a fifth up in Crunch time; the Intern's quieter); your three keys climb to it (an octave
  under, a fourth under, the note), each with a key's click and thock, a Sum a chord, each stamp its thunk and
  bells, bills a ka-ching, Save a fanfare, the toys', busywork's tick, the not-yet ding; the promotion's two are made
  sample by sample (the reference's synthesis, seeded): the mail chime (`Q4_MAIL_VOL`), the bin's crunch about 8 dB
  under it (`Q4_BIN_VOL`), paper and plastic (not the RPG's trash can). A file in `src/assets/sfx/own/` named after a
  cue (`q4_cell`, `q4_mail`...) replaces it. Only with Excel in front.

**Alt-tab lag.** Every switch, both ways, takes `ALT_TAB_LAG_SEC`, a fixed 1.5 s (H1 of watching her, #478; it was a random 1.0 to
2.5 s until 0.340.0: with short warnings a random lag made a catch feel like dice; Quick Fingers still shortens it). No input
works meanwhile (only pause and debug); a second alt-tab is ignored; skills cannot be cast. Until it
finishes you count as still on the screen you left: she sees what you were switching from.

| Alt-tab on | Time until she checks | Outcome |
|---|---|---|
| Far steps | about 4.9 s | pass |
| Hallway | 2.9 s | pass (lag at most 2.5 s) |
| Handle | 0.9 s | caught (lag at least 1.0 s) |

Excel on screen when she looks is a pass. Verified by
`test/alttab.ts` (200/200 pass on the hallway cue, 200/200 caught on the handle cue).

**The switch looks like an old Windows mode change**, stretched over the lag: the last frame freezes
and tears; the desktop shows through (the launch's own: Age of Judgment, My Computer, Recycle Bin and
Old Report.xls, labelled in Tiny5) while the window shrinks toward the bottom left, where its taskbar button is, in
stutters, smearing stale copies; black with the monitor's mode box ("1024 x 768 60Hz / Analog", Tiny5 on dark green);
the new screen arrives blocky and sharpens. A Win9x hourglass cursor throughout; a relay click at the start, mode
change and end. The desktop and the mode box are drawn by the renderer (0.160, #237): they were system fonts (Tahoma,
monospace) drawn on the monitor canvas at its own resolution, the last text off the grid on the RPG's screen, with a
grey taskbar of their own inside the monitor that doubled the desk's. Rejected: keeping that inner taskbar (the real
one is right under the monitor).

### The Goblin Fuel inspect window

Once per save, the first time the drink matters (grid doc 7k): when you first get tired enough to yawn (`TIRED_YAWN`,
the Drink button lights) with cans in the drawer and nothing else asking for you, or when you first reach for it (G or
the Drink button), whichever comes first. A glass window over the dimmed right screen: "In your drawer" (and "New
tonight" the night the drink comes in, Thursday), the can at full size on an acid glow, bobbing; "Goblin Fuel", "100% greed. Tastes like a
loot drop."; what it does as + and - lines and how to pour it, from the tuning; the cans you have as eight slots
(`MONSTER_DRAWER`), the empty ones dark; "More in the Shop: $29 for four." (from the tuning);
Drink (G) goes on to the energy break, Later, the close box, Esc or Enter shut it. After that G and Drink go straight
to the break.

### Goblin Fuel energy break

The cans are not drawn on the desk (#49): the **Goblin Fuel button** on the YOU card (or G) is the can pack. It
glows gold from `TIRED_YAWN` while a can is left (time to top up). It is also the Snack run's tell: during a
visit's footsteps it reads "Hide cans", and a click (or G) shoves the cans under the desk (they come back out when
she leaves).

**Its music** (0.290.0, #409; `claude/loot-night-fuel-music.md`, Paweł 2026-12-12; `tools/sfx/fuel_music.py`, synthesised placeholders,
not AI, `own/` replaces them by name): Arena's loop (140 bpm, D minor) from the break opening, seamless; a Trick pour tier's 8-bit stinger when
its bonus is banked (once a tier a pour; two banked together play only the higher); the jingle the moment the thrown can lands (0.298.0,
#417: in the bin or on the floor, see the pace below; the try-out's end card and, in a night, the window closing 0.5 s after it). The loop stops at the jingle's silent
beat (`FUEL_MUS_SILENT_SEC`, 3.43 s in, over 20 ms). AGAIN, BACK, Esc or closing the break any other way cut it all over 0.2 s; AGAIN starts the
loop from its top. The loop dips 6 dB under a stinger (60% of its length, back over 0.4 s), 12 dB under the jingle, and 12 dB under her steps
and her voice (held 0.6 s past each, so a walk is one dip; back over 0.5 s): her footsteps are the warning and nothing here hides them. While
it plays the RPG's and Excel's music hold silent, keeping their place (Paweł, 2026-12-12), and come back when the jingle ends or the break
closes; effects play on. The tray speaker's music setting silences it. Levels (`MIX.fuel_mus_*`): the loop 6 dB under the fizz, the stingers
and the jingle at the fizz's level; Paweł tunes by ear. Paused, it is silent. In the try-out from the title (0.299.0, #418, Paweł 2026-12-12)
the title's theme holds silent the same way, keeping its place, under the loop and the jingle and through AGAIN, and comes back when the
jingle ends, when the break closes to the card and after BACK (it used to fade out and start again from its top).
- **Rejected:** the RPG's music ducked under the loop, or both at full (Paweł chose to hold it silent); no jingle in a night (Paweł: as the
  can lands). Not ducked: her TV's laughs, a plate, the tap (constant in an evening, they would hold the loop down).

Click the button; the desk's glass window opens over the right screen, which dims behind it (V5, #70; grid doc 7c):
"Energy break", "Hands busy: abilities paused", a close box, five step pills (done moss, now gold, to come dim), the
step's line, and the scene, 392 x 258 on the grid. `MONSTER_PER_NIGHT` (3) cans per night from Tuesday (F5, #487; a new game has none). Real life, so the desk's
world: Graphite lit by the monitor, the can in its own print colours, Tiny5. **One camera per scene**: every scene is
ray-cast through a pinhole camera in centimetres, so the desk, the drawer, the cans and the room share one
perspective (`render/page/ebreak.js`). The cursor does the handling (the game's pixel hand, open and grabbing, as a
CSS cursor); he appears only in the drink. The rules are `systems/monster.ts`, the physics `systems/fuelPhysics.ts`
(unchanged by the new look); `ui/monsterScene.ts` keeps each step's input and hands the renderer a view of it, and
the renderer's cameras say where things are on screen (`PK.ebMap`).

**Its pace** (0.298.0, #417; Paweł 2026-12-12: the break must feel snappy): each step cuts to the next almost the moment its last
action is done. The drawer on its thunk; the grab `FUEL_HOLD_GRAB_SEC` (0.35 s) after the can is set down (its settle bounce plays
out); the open `FUEL_HOLD_OPEN_SEC` (0.4 s) after the tab's pop (the pop and the first hiss); the drink `FUEL_HOLD_DRINK_SEC` (0.35 s)
after the can is empty. The drink's verdict (its share and boost, the Trick line) shows as it empties and at the top of the throw step
for its first `FUEL_DRINK_VERDICT_SEC` (2 s), until the throw's own verdict. **The throw ends on contact**: the frame the can drops in
below the bin's rim, or first lands outside it (the floor, or coming down onto the cabinet's top); a rim bounce plays on until one of
those. Its verdict (SWISH!, BANK SHOT!, IN OFF THE RIM, MISS) and the jingle come on that frame; `FUEL_TOSS_CLOSE_SEC` (0.5 s) later
the window closes (in a night) or the try-out's card comes. Unseen, the bin's cans settle at once and a miss's planned roll is kept at
its rest. The style is the one it dropped in with: a touch of the inner wall below the rim after that does not make it a rim shot
(it did before, in about 6% of entries). Measured in Chrome (`test/fuelpace.py`): 0.35 to 0.4 s from each last action to the next
step, the jingle 0 ms from the contact on the audio clock.
- **Rejected:** the old holds (0.75 s, 1.15 s, 1.3 s, and the throw's up to 2 s after it settled: Paweł, too long); waiting for the
  thrown can to come to rest before the result (the jingle then trailed the landing).

1. **Drawer** (from above the desk's front edge: the mouse mat and a black gaming mouse, the keyboard's corner, a
   receipt, coins, the white mug, the ring stains on his spot; the pedestal's two drawers; the floor's planks, cables,
   a power strip). Press anywhere below the desk's front edge and drag toward you (0.279.0, #396: every step's zone is
   the object plus a wide margin, and a drag only has to go the right way; doing the steps is the minigame, not hitting
   them): the drawer follows the hand, sticks for a moment, slides with a wooden rasp; let go past a quarter
   (`MONSTER_DRAWER_LETGO`) and it runs out by itself with a thunk. Inside: the cans lying down, a dead gamepad,
   batteries, a cable, a receipt.
2. **Grab**: press anywhere in the open drawer (it picks the front can) and drag up; it turns upright on the way. Let go
   anywhere over the desk top and it lands on its spot right of the mouse mat (the ring gold, then moss with a check, a
   tin clink). Let go over the drawer and it drops back.
3. **Open**: the whole can standing on the desk, from the front left, lit from the monitor's side: its branding in
   view (see The can below). The tab is a real can's (14 px wide, an 8 px ring, hinged on the rivet, code-drawn over the
   lid; at rest the low camera squashes it to a sliver, so it gets a blinking gold rim). Press on the can's top third or
   up to `MONSTER_TAB_ZONE_PX` above it and drag up about `MONSTER_TAB_PULL_PX`: it creaks, then the seal pops:
   "psssht", acid fizz out of the mouth.
   One can used. **The break makes no Noise** (F3, #485, Paweł 2026-12-18 15:57: the drink never brings her by any path): the
   opening, the coughs and the toss's clanks still sound for you, but nothing reaches her, awake or asleep.
4. **Drink** (a liquid-physics puzzle, close on him from his left, level with his glasses; the monitor at the far left
   with the game on its glass, the moonlit blinds behind him). **0.281.0 (#398):** he leans back in the chair
   (`MONSTER_LEAN`) and tips his head far back (`MONSTER_HEAD_TILT`), his face nearly straight up; no lips: his lower jaw
   drops open (`MONSTER_JAW`), comically wide (dark wine inside, teeth top and bottom, a crimson tongue, a lit edge so the
   opening reads on his dark shape), and stays open while the can is up. One model of him serves the picture and the
   physics (`systems/fuelPhysics.ts`, the renderer's numbers; `test/gfdrink.py` checks the drawn mouth is the catch). He sits left of
   the middle (`MONSTER_DRINK_SHIFT` (-86, 45), 0.292.0, #411: 40 px further left, so the IN YOU glass on the right clears the back of his
   head); the can may go from 230 px left of his mouth to 5 px right of it. **The drink is the break's one skill step** (0.295.0,
   #414; Paweł, 2026-12-12 10:25 to 10:51): you pour in bursts and let him swallow, watching the level in his mouth; tilt and wait,
   and he chokes. The step's line: "Tilt in bursts. Let him swallow, or he chokes." (the height lines still show what scores more;
   "hold Space to tilt" by his mouth only before the first sip). The can floats: one click picks it up and from
   then on it follows the mouse; bring the opening to his lips. **It is heavy** (0.285.0, #403): it trails the mouse on a
   spring (`MONSTER_CAN_SPRING`, `MONSTER_CAN_DAMP`: about 0.2 s behind, a little past), and swings like a pendulum, 2 px
   held close to his mouth to 4 px from `MONSTER_SWAY_HIGH` above it (`MONSTER_SWAY_*`). The can is see-through and the
   drink in it is one body: its surface stays level as the can turns and sloshes with the tilt. **What comes out is one
   rope** (#403): the hole lets through at most so many drops a second by the tilt, `MONSTER_FLOW_MIN` at `MONSTER_FLOW_A0`
   rad to `MONSTER_FLOW_MAX` at `MONSTER_FLOW_A1` on the tilt's square (gentle: slow and thin; steep: fast), and only as
   long as the drink reaches the hole. It **glugs**: while it flows, every `MONSTER_GLUG_SLOW` (gentle) to
   `MONSTER_GLUG_FAST` (steep) s the flow surges for `MONSTER_GLUG_SEC` (x `MONSTER_GLUG_BOOST`) and leaves faster (x
   `MONSTER_GLUG_SPEED`), so the arc jumps. Each drop leaves the hole along the can at the pour speed (`MONSTER_POUR_SPEED`,
   a little faster when full, with some of the can's own swing), then only gravity, and flies on its own path (the drops
   in the air no longer press on each other), so they all take the path the one before took: the rope is drawn through
   them in the order they left, from the hole to his jaw, a curve smoothed a little, about 4 px at the lip (thinner for a
   gentle pour), up to 2 px wider as it falls; only its last 12 px break into drops; a few stray drops beside it; a splash
   where they go in. A gap in the flow (the tilt eased off) parts it. What ran over his chin or he coughed up is drops,
   not the rope. The can is drawn 1:1 with the physics' can, so what you see is where it pours.
   - **Rejected:** the sideways push that spread the jet (0.281.0's `MONSTER_JET_SPREAD`): it fanned the drops into a
     spray that thinned out halfway, a shower, not a pour (Paweł, 16:29). Hold Space to
   tilt it toward him wherever it is (`MONSTER_TILT_SPEED`), let go and it eases back (`MONSTER_TILT_BACK`, 2.0 rad/s,
   faster than it tilts: letting go stops the flow; 0.295.0, was 1.0).  Tilting away from his mouth pours it on the floor. The drink is
   `MONSTER_FLUID_N` particles in a see-through can with a solid outline and a faint label. Only drops that land in
   his open mouth count; the rest hit his face, run off his chin and neck and fall away (spilled; no Noise, as before).
   **The mouth as a cup** (0.294.0, #413; Paweł, 2026-12-12 10:25 to 10:51; view only; it replaced 0.289.0's slide into the throat): his
   open mouth is see-through (the gap between his jaws shows his room; the lit edge round it and the teeth stay). What goes in fills it
   like a cup and drains at the bottom: the gap's pixels fill from the lowest up to a level, what is in his mouth over what it holds
   (`MONSTER_MOUTH_CAP`), eased over `MONSTER_POOL_EASE_SEC`. **It tops out at the brim** (0.296.0, #415; Paweł, 2026-12-12 12:22: lip to lip
   looked fake at his tilt): the lowest point of the opening's rim, the lower of his upper lip's front and his lower jaw's tip (at his tilt the
   jaw's tip); only the gap at or below that row holds it, and full puts the surface on that row; a flat surface with a moving highlight (`a6` on `a5`),
   darker with depth (`a5`, `a4`, `a3`), a few bubbles rising, an `a2` flicker at the throat's corner (the jaw's hinge) while it drains.
   While a drop went in within `MONSTER_INFLOW_SEC` the stream runs on from the rope's end straight down inside the gap at the rope's
   width into the pool, with a splash on its surface; meeting his jaw first it runs on as a `MONSTER_FILM_PX` film along the gap's floor
   into the pool, with a splash where it landed. The rope does not break into drops while it pours in. Past the brim the existing
   overflow drops run over his lower lip as he coughs. Liquid in his mouth is drawn only in the gap, never on his jaw or a tooth, over
   the tongue, in the acid ramp. The tongue shows only on the gap's pixels and only while his jaw is open `MONSTER_TONGUE_OPEN` or more:
   as it closes the tongue goes. The aim is the whole open mouth.
   - **Rejected:** each caught drop sliding to the throat with a rivulet (0.289.0): inside the mouth it read as a string, not liquid in a cup.
   - **Rejected:** the pool filling the whole gap from lip to lip (0.294.0 and 0.295.0).
   He swallows only `MONSTER_SWALLOW` (8) drops a second and his mouth holds
   `MONSTER_MOUTH_CAP` (8) (0.297.0, #416: 8, was 3.5 at 0.295.0 and 30 before; the cap was 14): pour faster and it fills to the brim and runs down his chin; enough of that at once is a cough (spray; no Noise
   since F3). His cheeks puff as his mouth fills ("mmf!"). **He gulps a mouthful at a time** (0.286.0, #404):
   each `MONSTER_GULP_MOUTHFUL` (6) drops swallowed is a gulp (at most one every 0.75 s; about every 0.96 s on a careful pour), or
   what is left in his mouth once nothing has come in for `MONSTER_GULP_FLUSH_SEC`; the level in his mouth is what shows how fast it
   fills him (0.295.0: the gulps keep one tempo; at 0.286.0's numbers they sped up as it filled). On each gulp a lump
   runs down the front of his throat and the glass steps up. **IN YOU is the glass on the right** (0.292.0, #411; Paweł, 2026-12-12: the
   amount drunk is the vital bar, and two progress bars confused): 14 x 160 in a plum frame, filled `a4` by what he has swallowed (by
   gulps), a pale top line and a highlight; HALF and FULL as lines across it at `MONSTER_DRINK_HALF` and `_FULL` with their names to its
   left (plum and dim until passed, then gold with a check); the can's crown on top; "IN YOU" and the % under it (gold from FULL). The
   Space key shows pressed while it tilts.
   - **Rejected:** the horizontal IN YOU bar under the score (0.282.0 to 0.291.0) and the Trick gauge on the glass.
   **The sounds** (0.286.0, #404; `tools/sfx/fuel_pour.py`, synthesised placeholders Paweł may replace): no pour sound (a can's pour
   is its glug and its fizz). The **fizz** (`fuel_fizz`, short quiet pops) plays while drops come out, following how many a second
   (`FUEL_FIZZ_*`: two copies of the loop, the second coming in on a steep pour, so it gets denser, not only louder); the **can's
   glug** (`fuel_glug`, five pitches) on each surge, higher as the can empties, as loud as the fizz; his **gulp** (`fuel_gulp`, three
   takes in turn) on each gulp, a little above; the **cough** (`fuel_cough`) on the overflow, on top. Each has its own `MIX` entry
   at the design chat's preview mix's levels (`goblin-fuel-pour-sound-preview-3.wav`).
   **Paweł's found sounds** (0.306.0, #428; `tools/sfx/fuel_found.py`, his recordings as given, source and licence to confirm before they
   ship): the **can set on the desk** (`fuel_can_desk`) at the set-down, in place of the tin tick and the low tone; the **can opening**
   (`fuel_can_open`, the pop and the hiss in one) at the tab's pop, in place of the synthesised pop and the `can` hiss; the **cough**
   (`fuel_cough`) is his recording, played at a random pitch of plus or minus 3% (`FUEL_COUGH_JITTER`) so repeats don't sound copied;
   his satisfied **ahh** (`fuel_ahh`), once a drink, only when the share drunk is `MONSTER_DRINK_HALF` or more, on the frame his jaw
   starts closing (the can's done: the physics lets go of it then, 0.35 s before the step's cut, so never later). A cough in the last
   `FUEL_AHH_COUGH_SEC` (0.6 s) makes it wait until the cough has finished. It is a plain cue, so the cut to the throw never stops it,
   and the break's music dips under it like a stinger (`FUEL_MUS_STING_DB`). Levels by RMS against the fizz (`fuel_found.py levels`): the
   desk and the opening at the old cues' loudness, the cough at the old cough's (+7.4 dB), the ahh 2 dB over the fizz; tune by ear.
   - **Rejected:** two rounds of synthesised coughs (the design chat's A to C, D to F): not realistic.
   **No UI tick in the break** (0.306.1, #429; Paweł, 2026-12-13): the generic UI tick (`sfx.click`) never plays in it: not on the
   drawer, the can, the pickup, the throw's press, a Trick callout (they pop silently), the close box or the try-out's AGAIN and BACK.
   - **Rejected:** a pour sound (water noise rising with the flow) and a splash in his mouth (the design chat's 16:35 list): Paweł
     (16:44) chose the fizz and the glug instead. The busier, higher fizz (E2) and the tonal gulp (C) were tried and dropped. When the can is empty: `MONSTER_DRINK_FULL` (85%) or more is the full
   rush (`RUSH_ROOMS`, 5 rooms), `MONSTER_DRINK_HALF` (60%) or more a short one (`RUSH_ROOMS_HALF`, 3 rooms), less is no rush (the can
   still counts tonight). The rush and its bill: [fuel-rush.md](fuel-rush.md).
   How it plays (`test/pour.ts`, 0.297.0, seeds 1 to 3, close): a skilled hand pours the whole can in one go, easing off while his mouth is
   half full, about 80% in 13 s, no cough (Paweł, 2026-12-12 12:22: the pauses dragged); pouring in bursts (tilt to a third full, let go
   until it is nearly empty) 83% in 19 s; a steady careful pour 75% in 14 s; tilting until his mouth is nearly full 70% in 9.5 s; holding
   Space the whole time 30% in 5 s, a cough. From high up a skilled or paused pour gets about 41 to 43%, with coughs (the rope in the air
   keeps landing). No way of just tilting reaches FULL.
   **The Trick pour** (0.282.0, #399; `systems/trick.ts`, numbers `TRICK_*`): the pour is scored like a skating game's
   combo. Each drop that goes down: `TRICK_DROP` (25) x its height (the fall from the hole: under 60 px x1, then x2
   HIGH POUR, x3 SKY POUR, x4 WATERFALL from 160) x the combo (+1 every 10 drops, at most x8). The combo's points are
   live (shown under the score) until it lands (`TRICK_LAND_SEC` 5 s off his mouth, so a pause keeps it: 0.295.0, was 0.5; the
   can let go or empty) and go into the score; a
   cough bails it (the live points are gone), and drops "CHOKED! COMBO LOST" into the callouts (crimson, wine as it falls). Four
   tiers (SIP 1,000, GULP 5,000, CHUG 12,000, GOBLIN 25,000; dev-only sliders) show as **a rank, top left** (0.292.0, #411): "TRICK
   POUR" (`tiny`, acid) over the score (`headL`, gold); under it four can-shaped pips, 8 x 11 (plum; gold once that tier is banked; an
   acid checker flickering while the live combo would reach it); from the first tier, the highest tier's name in gold beside them
   (nothing before); the live combo and the height's word under the pips. **The height lines** (Paweł, 2026-12-12: the player must see
   which pour scores more): only while the can is held, three dashed lines at his mouth's height minus `TRICK_HEIGHTS`, from
   `TRICK_LINE_PX` 120 to 22 px left of his mouth, each with its name at its left end above it (HIGH POUR, SKY POUR, WATERFALL; no x2
   to x4); dim `a3`, the ones the hole is above `a4`, the highest of those `a5` and its name `a6`; behind the can, the rope and the drops,
   over the room and him. **Rejected:** the vertical Trick gauge with tier names and notches (0.282.0 to 0.291.0): two progress bars confuse;
   its 12 hidden notches each pop one of Paweł's callouts once, in order, as the live combo passes them. The callouts are
   particles (0.291.0, #410; `render/trickCalls.ts`, numbers `TRICK_CALL_*`, view only): each pops in from 6 px below (pale `a6` for its
   first frame), rises 24 px over 1 s, slowing, drifting 3 px to its side (the sides alternate), and hangs; at most 3 hang, 15 px
   apart, a newer one pushing the older up (eased); after 1.3 s, or when a 4th comes (the oldest first), it falls under gravity from
   where it hung, drifting outward and dimming `a4` then `a3` for 1.1 s, behind the live ones; one new at most every 0.35 s (a burst
   ripples in, none dropped); the stack's base at (112, 196). They pop silently (0.306.1, #429: no UI tick in the break). The tier bonuses' gold lines under the
   callouts are gone (Paweł, 2026-12-12): the end verdict names them. **Rejected:** a new callout replacing the last (0.282.0: too fast). A tier's
   bonus comes when banked points reach it, real life only (F4, #486, Paweł 2026-12-18 15:44 and 15:57): SIP Extra fizz (this can's rush lasts `TRICK_SIP_ROOMS` 1 more
   room; the pips show it), GULP Sharp ears (her footsteps 2 s earlier and 1.5x louder for 3 real minutes), CHUG Clean burn (this
   can's bill, Tiredness and the crash, is skipped; the can still counts toward tonight's multiplier and the faint), GOBLIN MODE
   Lucky can (a can into the drawer if it has room). **Rejected:** Hush (the break makes no Noise since F3) and Wired (no microsleeps
   for the night made a second can pointless). The end card's line and a
   toast: "TRICK POUR 18,240: CHUG. Hush, Sharp ears, Wired." In the drink's end verdict the line wraps inside the scene, clear of the
   glass (0.293.0, #412; `render/verdict.ts`): too long, it breaks after the score's sentence, then by words. Never RPG loot or gold; never the boost or the crash.
5. **Toss**: from his chair, turned round, at the bin's depth (0.284.0, #401: the eye 85 cm up, 9 degrees down, f 330, so there is
   floor round the bin; #397's flat stage was 45 cm up, 1 degree down): a dark corner (the window and blinds, a radiator, a low
   cabinet with a plant, a little castle and game boxes, a dragon-eye poster), the mesh bin, last nights' misses lying about it.
   His hand is just left of the cabinet, about 1.7 m from the bin, and the cabinet is a body: a flat throw hits it, so you lob.
   One throw: press anywhere in the room and pull back (the pull is measured from where you pressed; slingshot, dashed reach),
   the first part of the arc shows, let go. The throw's 2D physics stands at the bin's depth (its bin on the bin, its floor on
   the floor): rigid capsules with friction and sleeping (`systems/fuelPhysics.ts`), the slingshot `MONSTER_TOSS_PULL` reach,
   `MONSTER_TOSS_LAUNCH` strength. The can in your hand and in flight is the pile's own ray-cast can on that plane. In: Swish,
   Bank shot (off the wall or ceiling) or In off the rim; a clean or bank shot gives a little Flow (`MONSTER_SWISH_FLOW`); hard
   bounces add Noise. Cans in the bin pile up for the night as bodies, seen through the bin's mesh (0.278.0, #395: behind its
   front wires, dimmed; they stay the 15 x 36 sprite).
   **A miss is a mess, for good** (0.284.0, #401, `systems/pile.ts`): it leaves the 2D throw the moment it lands (on the floor
   outside the bin, or coming down onto the cabinet's top, which at that depth is its front edge, so it falls off) and rolls in
   3D, 0.5 to 1.5 s from landing to still (`PILE_ROLL_SEC`, its rock included), to its own spot in a band round the bin
   (`PILE_BAND`, more toward you), and rocks once. A landing on cans hops off them; on a crowded floor it may be taken a little
   nearer you along the eye's line (the same place on screen). It rests in one of four ways and touches the floor, a can or
   the bin: on its side at any yaw (it rolls across its own line, so its yaw ends square to its way); standing on its lid or
   base (it rises from lying and wobbles); leaning, its foot on the floor and its top rim on the bin or a standing can; across
   a can that lies on its side, its foot on the floor (each tried at `PILE_ODDS` when there is something to lean on). No can goes
   through another, the bin, a wall or the cabinet at rest or in any frame of its roll (`test/pile.ts`). Each resting can is
   the drawer's ray-cast can, its label turned its own way, with a faint contact shadow; a sticky stain under some
   (`PILE_STAIN_*`). A tin clank as it lands, a rattle of soft tin ticks as it rolls, fading. Then it is dressing: never a body
   for a later throw. `S.g.floorCans` keeps the newest `MONSTER_FLOOR_CANS_MAX` (40) across nights, each its rest state and
   pose; a visit starts with room for one more (the oldest goes then, and a can that leaned on it with it). The toss's bake is
   made once a visit for that pile (in idle time before the break). Closing the window at this step sets the empty down by
   your chair, in the pile.
   - **Rejected:** real 3D physics for the landing (the throw is the approved 2D game; a planned roll is checked frame by frame
     against the pile instead); the floor's misses as bodies the next throw hits (#397: a wall of cans; Paweł, 15:32);
     quarter-turn sprites on the floor (the stack of bricks).

**The can** is B "Chest Burst" (chosen in the design chat; canvas https://claude.ai/artifact/35VGMvUbqxQJ7eqztBALP1):
a plum neck band with "100% GREED" in gold, an acid-green field, a gold comic burst, a crowned goblin bursting out of
a loot chest with a coin and a ruby held up, gold spilling over the lip, a plum band with "Goblin" over a gold "FUEL".
The renderer uses its pixel sprites (`render/page/cans_img.js`): 72 x 174 standing, 36 x 87 in the drink, 15 x 36
thrown and lying, and the cylinder in the drawer wrapped in the 36 x 87 one.

Effect (0.345.0, #484): a rush in rooms, then the bill (Tiredness and a crash in rooms), each can tonight doubling the next bill, the
4th can knocks him out. The whole rule, its numbers and what was decided: [fuel-rush.md](fuel-rush.md).

**The try-out** (#400, 0.283.0; playtest builds only, like Skip intro). A way to hand the minigame to people who will not test the
main game. On the title, once its intro has landed, an 18 x 43 can (`fuel_can18`, a placeholder baked once from the 36 x 87, its own
colours, 1:1 at grid (12, 293), its base 6 px above the BUILD line; no text, no tooltip) opens the break on its own; `?fuel` in the URL
opens it straight away from a cold load (no title behind it). Pointed at, the can gets a 1 px gold outline and lifts 1 px; at the end of
every 3 s cycle it jitters for 0.4 s by whole pixels within 1 px (`FUEL_CAN_*`; view only, `Math.random`, and still while pointed at).
- **What runs:** the night's own break (all five steps, the Trick pour scored) on a throwaway night (`ui/fuelTry.ts`): `S.g.night`,
  `S.g.monsters` (`FUEL_TRY_CANS`, 3 each try) and `S.g.floorCans` are lent for the visit and put back as they were on BACK; the screen
  stays the title, so nothing of the night runs; nothing saves meanwhile (`holdSaves`). The tier bonuses are named in their lines but
  never applied. The floor's pile grows through the visit and is gone after it; the bin starts empty each try.
- **The look:** a plain dark frame, the break's window in its middle (`FUEL_TRY_EB_X`), the monitor behind it dark too. At the end a card
  in the break's own colours and the atlas: TRICK POUR, the score (gold), the tier and its bonuses, the share that went down and where the
  can landed, the best (or NEW BEST!), AGAIN (gold) and BACK (with `?fuel`, AGAIN only). Space or Enter is AGAIN, Esc is BACK; in the
  break, Space tilts and Esc closes it to the card.
- **Kept:** the best score, in the prefs (`fuelBest`), apart from the save. **Logged:** `fuelTry` per try in the playtest log: each
  step's seconds, the share drunk, the Trick score and tier, the throw (in the bin, its style).
- **Rejected:** a dimmed title behind it (the brief allowed either; a dark frame reads as "a toy", needs no dim pass that would bring
  in-between colours, and ?fuel has no title to dim).

### The dog and the cables

A shiba stands on the floor; from Thursday (the week: first at 90 s, then every 120 to 180 s) he jumps up and rests his head and front paws on the desk edge
in front of the keyboard, whining (a little Noise). He keeps to the one-demand rule (the phone above): his
arrival slides later while something else asks for you, never drops. The renderer draws him on the desk (grid doc
7d) and on an overlay over the screen's bottom edge, so his ears rise in front of the taskbar. The first time, the
tutorial's `dog` Lesson rings his head ("Stroke his head with the mouse. Gently.", #196); his card says only *gently!*.

Pet him by moving the mouse across his head (no button: the cursor turns into a hand there). Speed is measured in grid
pixels: faster than `DOG_FAST` and he flinches (*gently!*, ears back, a little petting lost). One random spot (an ear
or the chin) is his favourite (×`DOG_SWEET_MULT`): eyes close, tongue out, hearts; elsewhere he just leans in. His
tail wags harder as he gets happier (no bars). Done: he licks your hand and lies down. Petted mostly on his
favourite spot (`GOOD_BOY_SWEET_SHARE`) he is a Good Boy and leaves a lucky sock on the desk while its buff lasts.
Ignored for `DOG_WAIT_SEC`, he gives up and lies down offended (*hmph*); after 1 to 3 ignores (random each time) he
slams into the desk instead: the desk jolts, *BONK*, and the monitor cables come out.

**Cable fix.** NO SIGNAL on the monitor (the party fights on, drops are lost; the side panel goes dark with the
screen). After the slam (`CABLE_SHOW_SEC`) the back of the monitor opens in a window over the screen, the same frame
as the Goblin Fuel break: 4 cables drawn from 9 plug shapes (HDMI, DisplayPort, figure-8 power, USB-A, USB-C, DVI,
VGA, Ethernet, 3.5 mm) in random colours from 9, sockets in random order, the legend at the top. Drag each plug to
the matching shape: it clicks in or bounces back. Back in within `CABLE_FAST_SEC` of the window showing and Flow
comes back too (the header counts it down). The window's close box hides it (the cables stay out, NO SIGNAL
stays); a click on the screen opens it again.

### The status row

Every state that changes the game, as a 13 x 13 square at the top right of the battle area (the dungeon: the fight, the walk, a
curio), with a hover tooltip that names it, says what it does in plain words and ends with how long ("8 s left.", "Until the next
floor.", "Until this run ends.", "Until dawn.", "All night.", "Until you take the headset off."). Spec and decisions:
[status-row.md](status-row.md) (#430).

- **Two groups, a fixed order by kind** (never by when a state started, so icons don't shuffle). AOJ first: run blessings (dashed
  frame), Last Stand, Taunt, Ward, Smoke Bomb, Heist, Sanctuary, Afterglow, Blood Frenzy, the party buffs, the mage's sulk. Then real
  life on a row of its own: Goblin Fuel, Sugar crash, Good Boy, Guilt, Zone (the headset: seconds until full, then "full"), Tired (30
  and up, its number, crimson at every stage), Sharp ears, Wired ("night"), the Witching Hour ("dawn").
- **Frames:** green good, crimson bad, dashed for this run. A sweep dithers over the icon as its time runs out. No new colours.
- **At most 12.** Past that the 12th is a plain well, "+N", whose tooltip names each hidden state and its line. The same fold runs
  when the room runs out, so no state is ever dropped without a sign.
- **The layout** (`hud.js` `statusSlots`, shared by the drawing and the hover regions): rows 16 px apart, 21 px between rows, from
  the top right leftward. With a curio card up a row holds 3 (right of the card); otherwise it runs left to the corner overlay's text.
  A slot that would touch the corner overlay, the curio card or its close box, a bubble, or an enemy's HP bar, tags or cast label is
  skipped (the frame lists those as it draws them).
- **Words:** one source (`render/statusWords.ts`) for Tired, Zone and the Witching Hour, shared with the YOU card's tooltips. Numbers
  from `tuning.ts` at draw time. Tired says only what applies now, then the next step.
- **Not here:** Noise, Flow, Goodwill, the hearts, Hustle, Hush, the bars of Zone and Tired (they stay on the YOU card), enemy states
  (their tags), and never the quiet easing. Not shown while Excel is up (the RPG is hidden). Not in town or on the floor map.
- **Taught** by one Pointer, "Right now", the first time a real-life icon shows: "What's changing your game shows up here. Hover one
  to see what it does."

## Decisions

- **Real money is dollars** (0.88, #105; Paweł after the first playtest). The same numbers relabelled (`SHOP_PRICE`,
  `BOSS_CASH`, Q4's pay, the Auction House's `CASH_PER_VALUE`): balance and friends' saves are untouched. The code kept
  the złoty names (`zl`) until 0.161, when they became `cash` (#238; an older save's `zl` loads as `cash`, so saves
  still carry over). Some prices read high in dollars (knee socks $99, the cat hoodie
  $199); they are tuned with the economy, not here. Rejected: converting at about 4 to 1 (a one-time conversion of
  every saved wallet).
- **A click outside puts the phone down** (0.88, #104): the phone covers the battle area and the desk, so reaching
  for the close box was the slowest part of putting it down. The RPG and anything with an action are left alone so a
  click there still does its own thing.

- **The phone in the renderer** (0.65, V8 #73). The DOM iPhone was the prototype's placeholder; the redesign's
  phone is the game's pixel OS, so the phone matches the battle area and the desk. Left out for now: the incoming
  call's Message button (no rule behind it; Speaker sits alone), the battery widget and the Home app (step 6; the
  Shop came in 0.76), her photos in the chat (fan-service step 5, #59). Rejected: keeping the DOM phone under the new look (two phone looks in one game).
- **The desk phone is drawn too, and declines on the desk** (0.66, V3 #68): the same OS seen lying down, through the
  desk's camera and in its light. Its red Decline stays clickable, so a call can be turned down without picking it
  up, as before; Speaker moved into your hand (pick up, then Speaker), which the redesign's ringing desk screen has
  no room for. Declining in your hand now counts as a decline too (it had counted as ignoring since 0.65: Mom called
  your girlfriend). Rejected: making the desk phone a picture you only pick up (a red button that does nothing).
- **The phone retune: fewer events, each worth taking** (0.64, #54 3.2; Paweł's brief from testing v0.48). A
  random timer every 20 to 35 s made the phone noise: Mood taxes you could only avoid by stopping play. Now a night
  script places 4 to 6 events, each pays something you want (a heal and revive, dollars, a cooldown mouse, a raid buff)
  and takes about 5 s. Speaker gives every call a choice (hands free but loud), face-down is an honest Do Not
  Disturb, and real life asks for one thing at a time. Ignoring the boss costs nothing: he is an offer, not a
  threat. Rejected: keeping the random timer with lower odds (still noise); Mood for ignoring the boss (a tax);
  the courier's loot parcel (money rule: loot only from the game); letting the one-demand rule hold her visits back
  too (she is the game's threat and isn't scripted; the rule shapes the phone and the dog around her; Paweł
  confirmed, 2026-11-24).
- **The Goblin Fuel break is hands-on physics** (0.49, #61). The fridge is out (he has no fridge at the desk; the
  cans live in the drawer). Drinking is a pour you control, not a timing bar: the three hold-and-release gulps
  were too simple. Lips on the rim count as in: without it the stream fell past his mouth and even perfect play
  stopped near 60%. Tilting back is slower than tilting forward so tapping Space can hold an angle; with a fast
  return (2.2 rad/s) a steady pour was close to impossible. One throw and misses stay for good: the growing
  mess is the joke (a gamer's room). Rejected: keeping the fridge step; a meter that pours for you; a throw that
  reloads until it goes in. The physics lives in `systems/fuelPhysics.ts` so the pour and the throw are tested
  headless (`test/pour.ts`, `test/toss.ts`).
- **Goblin Fuel, not Monster** (0.48.2, #60): a real energy-drink trademark can't ship on Steam. Gamers calling
  each other goblins is always funny, and it nods to the loot goblin. The can is acid green with a grinning goblin
  (the old black can with green claw marks was that brand's look). Rejected: Last Pull, ZZZERO, Crit Juice,
  Overtime; Mana, Meltdown and Midnight Oil are existing drinks.
- **Goblin Fuel is a button, not a can pack on the desk** (0.45, #49): it frees the desk and puts the stimulant next to
  the Tired bar it answers. It glows only when you are tired, so it asks for attention when it matters. Rejected:
  glowing during the snack run too (two meanings for one glow; the label change says it).

- **Face-down means silent** (0.44, #47): it used to keep buzzing, so flipping the phone did not buy the quiet
  the player asked for. Now the only sign is the glow under it, which you can watch or ignore. Rejected: no
  sign at all (you would never know you are missing a call); a dimmer buzz (still a buzz).

- **One phone, one notification at a time.** Several desk objects with countdown rings (the original plan)
  read as clutter; one phone is a real-world object you already know how to handle.
- **No Looks busy meter** (cut in 0.20): Excel on screen when she looks is a pass. The meter made players
  play Excel to fill a bar they did not watch, and it caught players who switched in time (the lag ate the
  time Excel needed to fill it). The reckless autopilot now carries the cost of hiding. Rejected: keeping
  the meter but filling it faster (the same thing with extra UI).
- **Q4 redesigned** (0.120.0, #182 to #186; approved by Paweł 2026-11-29, the decisions log's "Q4 redesigned"). The
  first Q4 (0.75) was a dashboard of toys: a big Σ, a fill flick, a pivot spinner, a Macros pane, a BALANCED stamp 10%
  of the time. Paweł's redesign makes it a job you can read: one sheet, three steps in order that each pay more, the
  money's cause and effect carried by particles, a stamp ladder in the RPG's rarity colours, and a promotion that is
  mail from HR (not a system dialog). Built as a port of the approved reference (design-archive-0.158:design/q4/page/q4r.js): its drawing as
  it is (render/page/q4.js) over the game's own stateful rules, so the build drew all 24 game-screen stills pixel for
  pixel (checked at the port, 0.120.0; the stills are in the tag design-archive-0.158). The big number is tonight's Q4 earnings (Paweł, after playing 0.120.0; 0.120.0 showed the
  wallet). My calls: the AutoSum macro waits `Q4_AUTOSUM_SEC` after a Total or Save turns gold (the spec gives no
  rate); Conditional Formatting bumps a share of the rolls a rung (the spec: "2% of the stamp odds move up the
  ladder"); the first Sum of each sheet is CHECKED (the spec; the reference only forced the first of a run); one
  promotion at a time, the next once the mail closes. The sounds in 0.120.0 were files baked after the page's, 12 to
  16 dB under its level: Paweł heard nothing; now they are the page's own, generated, at its level (0.121.0).
  **A key a digit** (Paweł, after playing 0.121.0; 0.122.0): every figure has three digits and takes three keys, the
  cell paying on its last; Space presses only what is gold (it never types or saves) and Save is Ctrl+S (the floppy
  or step 3 with the mouse; the report's click no longer saves), so the job asks for a little thinking, not one key
  bashed; the Intern unlocks at Junior Analyst, so the first minute or two is typed by hand. Before it (0.120.0,
  0.121.0): a key typed a whole four-digit cell, bashing typed several at once (0.121.0 queued them one at a time;
  Paweł wanted it tactile instead), Space typed and saved, and the Intern came at $15 from the start (in about one
  sheet, with the tab-in's Hustle). The pace (`test/q4pace.ts`, nonstop): Junior Analyst at 37 s to 1:52 with 4 keys a
  second (1:20 typical; 0.121.0: 18 to 47 s), Analyst at 2 to 4:50. In the night (the `q4bot` of `test/targets.py`: about 80 s of
  Excel in 6 s visits, a click a second) Q4 pays about $200 on Monday and $850 by Tuesday, $1,640 by Wednesday, $2,880 by Thursday
  (B10, #278: Flowers on night 1, the fridge on night 2, the chair on night 3, the whole durable Shop by Thursday; the surplus
  from then on is B11's known gap). Pay is `Q4_CELL` 0.1 (x2 on 0.05), `Q4_SUM` 1.5 and `Q4_SAVE` 3.0 (x2.5 on 0.60 and 1.20): the
  Intern and VLOOKUP pay in cells, so a cell's pay alone steers the macros' snowball (x4 on everything gave Tuesday +$1,500
  and $20,000 by Sunday). The first title, $8, comes after about 30 actions (B8: 32); the others (B9) are set against that
  curve so the promotions come about one a night, six by Saturday. Macros cost base x `Q4_MACRO_GROWTH` 1.2 (decided; was 1.5).
  If Q4 should pay more or less, `Q4_CELL`, `Q4_SUM` and `Q4_SAVE` together are the knob; the titles set the promotions' pace.
  Rejected: the reference's own replay of every action each frame (a night's log grows without end); the pointer drawn
  in the frame (a CSS cursor never lags behind a 30 fps screen).
- **Excel's dead parts softened** (0.134.0, #203; Paweł: grey out a tiny bit what looks clickable but isn't, so the focus
  is on what is). 0.120.0 had taken 0.91.4's soft look out of Excel (the reference drew every control at full strength,
  and every click answers). Back now, in the same soft look as the taskbar's Start, on everything an Excel user would
  try to click that only does busywork. My calls, for Paweł's review: the strength (labels one step lighter, not the
  etched look of a locked toy: that one means "later", these mean "not part of the job"); the name box and formula bar
  softened too (they still show what is typed); no hover on them; the active sheet tab Q4 stays full. Rejected:
  making them do nothing at all (a click that answers with a joke and a cell's pay is part of looking busy).
- **Q4 instead of Tetris** (0.75, step 4, #55). The handoff made Excel your job: it must be fun to touch, pay
  something on every action, level up fast and keep earning while you play, in dollars (the real-life money; gold
  stays the RPG's). The numbers are grid doc 7i's (2026-11-20), not the handoff's first ones: AutoSum $0.4, a cell
  0.15, a turn 1.2, titles x1.25, macros at base x 1.5^level and Power Query added, not multiplied (doubling made
  millions a night). Looking busy brings back a reason to act in Excel without the old meter's flaw: it never
  causes a catch, it only decides how long she stays. Rejected: keeping Tetris beside Q4 (two jobs on one sheet);
  Hustle on the macros (it would punish leaving Excel, the opposite of the RPG loop); a promotion dialog over the RPG
  (it waits for Excel, where it means something).
- **The smart home as the grid doc has it** (0.79, step 6, #57; decided 2026-11-20 with Paweł's approval of the
  mockups): the doubled battery costs, the speaker pair, the TV cast always tappable, Charge dim at 100%. It comes in
  on Thursday (the week doc; the handoff said Wednesday). My readings, for Paweł to check: the speakers rest 60 s and
  the TV cast 90 s (the page shows both resting; the handoff gives no rest); asleep or in the shower she ignores the
  devices; the doorbell wakes her a bit if she is asleep; a dead phone makes what is due count as ignored (the boys
  then ring the PC); the Home app draws the build's flat until the plan change goes in with lean in (#77). Measured
  with the `HOME=1` bot (every device, used where it works; Thursday to Sunday, 8 seeds a night): vacuum 1.1 to 1.4,
  speakers 2 to 2.5, TV cast 1.8 to 2, bubble tea 1, 0.1 to 0.6 charges, never dead, 3 stars, caught 0. The grid
  doc's typical night charges once; the bot uses the vacuum less (its 3 min rest). Rejected: lighting the TV cast
  only at the credits (it would tell a headset player where she is); the approved plan in the Home app now (it would
  disagree with the plan on the wall).
- **The Shop as the grid doc has it** (0.76, step 4, #55). Prices and effects are grid doc 7i's (Flowers 49, lowered
  from the handoff's 89 so the first night's Q4 at one click a second pays for them). Only Flowers is in For her:
  the gifts she wears (socks, tee, pajamas, hoodie) and their trade-offs come with fan service (#59), and the Home tab
  and the new phone's battery with step 6 (0.79). The free top-up to `MONSTER_PER_NIGHT` cans each night stays, from
  Thursday when the drink comes in (0.77); the Shop's pack is on top of it, so cans are never scarce yet.
  The chew is once a night so one purchase cannot push the dog off a whole night. Rejected: the shop in the morning
  (campaign.md's first plan: buying with the phone in your hand costs hands busy, which is the point); showing the
  her gifts dimmed as "soon" (a wall of things you can't buy on the first night); a Goblin Fuel price per can (four
  for 29 is one tap).
- **Excel as Tetris** (0.20 to 0.74) instead of a rhythm game: the rhythm game was too fast and gave nothing. Honest
  work paid (overtime gold) but was never required. Replaced by Q4.
- **No hands; he is only in the drink** (0.49.1, #62). The cursor handles the drawer, the can and the tab, and the
  can floats in the drink and the throw. Showing him in every shot (0.49.0) cluttered the drawer and throw shots
  without adding anything. In the drink he tips his head back, which turns his mouth up toward the can: drinking
  reads right and pouring is a little easier (a careful pour reaches full more often; holding Space still fails).
  The drawer and drink shots are drawn closer (less desk, more of what you handle); the open step shows the whole
  can so its branding is seen. Rejected: a hand holding the can (it covered the liquid), keeping the wide shots.
- **The energy break in the redesign's look, on the game's own physics** (0.68, V5, #70): the five scenes are the
  mockup's, ray-cast through one camera each; the drink's particles and the throw's rigid cans stay as they were
  (their tests and the feel of a careful pour carry over). The renderer draws them where the physics has them: the
  drink 1:1 at his lips, the throw on the bin's plane. The head stays at the physics' tilt: tipping it further as the
  can tilts (as the mockup's loop does) would move his mouth away from where the physics pours. Rejected: the mockup's
  continuous liquid driving the drink (a new pour to tune, and `test/pour.ts`'s marks would mean nothing).
- **The scenes are baked ahead in idle time** (0.68): a scene's static part is 0.2 to 0.7 s of ray casting on a slow
  machine, and the drawer needs one per 3 cm of pull, so the break bakes them in the browser's idle time during the
  night (about a minute on a slow machine), each pull past the first only the drawer's part of the picture. Opened
  early, the drawer moves in bigger steps until its pulls are ready, and the bakes go on between the break's frames.
  The break draws at 30 fps, and the right screen behind it four times a second. Rejected: baking on demand (the drawer
  stalled at every 3 cm); baking every scene at load (seconds at the title).
- **The dog and the cable fix in the redesign's look** (0.69, V6 #71). The dog is the renderer's shiba on the desk,
  his rise drawn on a transparent overlay so he comes up in front of the screen's bottom edge; the cable fix is the
  mockup's back-of-the-monitor scene in the energy break's window. Petting is measured in grid pixels now (the old desk
  canvas was 2x), so the numbers were converted, not retuned: `DOG_FAST` 2200 → 1100 and `DOG_PET_RATE` 0.0032 →
  0.0064 per pixel (the bots' strokes too, so the sims did not move). The flinch is held 0.6 s on screen: at the desk's
  15 fps a 0.4 s flinch could fall between frames. The fast fix counts from the window showing, not from the slam
  (`CABLE_SHOW_SEC`): the 1.3 s of BONK and NO SIGNAL are the dog's, not the player's. The cable window can be
  closed, as every interrupt must be escapable; the cables stay out until fixed. Rejected: keeping the DOM dog over
  the new desk (a different pixel scale in one picture); a stricter `DOG_FAST` (760, tried during the build: a normal
  quick stroke flinched); counting the fast fix from the slam (the window had not opened yet).
- **The inspect window opens when the drink first matters** (0.73, V11 #76; since 0.130.0, #196, it is the tutorial's
  `fuel`: banked in `lootnight.prefs` with the rest, so a new game doesn't show it again, and off when tutorials are). The handoff's call was "the first time you
  have cans"; in this build that is the start of the first night, right after the How-to card, so it would be the
  second card in a row before anything has happened. It opens instead the first time you get tired enough to yawn
  (the moment the Drink button lights and the drink is the answer) or the first time you reach for it, whichever is
  first, and only while nothing else asks for you. On the week's Thursday, when the drink comes in, that is still the
  night it arrives. Rejected: at the night's start (two cards in a row); only on G (a player who never presses it never
  learns what it does).
- **One click picks the can up; Space tilts it anywhere** (0.49.2, #62). Holding the mouse button down while
  tapping Space was easy to miss: one click without holding left the can floating and Space did nothing.
  Rejected: tilting only near his mouth (Space looked broken everywhere else).
- **Goblin Fuel is a boost you operate, not an interrupt.** Hands busy = danger if she peeks.
- **Alt-tab lag** (0.14; fixed at 1.5 s since 0.340.0, it was a random 1.0 to 2.5 s) against a 0.9 s handle stage: last-second saves
  are impossible by construction.
- **Decline costs less than ignoring, more than answering.** Holds for the new calls too: the boys declined =
  chat spam (15), ignored = Discord at full volume (30).
- **One reward call, one threat call** (0.28, #23): the courier only pays (a parcel, nothing lost but the
  parcel), so answering him is greed; the boys only cost (Noise) unless you handle them, and they reward the
  headset, the one time being deaf to her pays twice. Both are short dialogues instead of new verbs: the
  phone already has enough of those. Caps (2 couriers, 3 group calls a night) because once couriers stop at
  22:00 and Mom at midnight, the boys took most of the late slots (6 to 9 calls a night in the sim).
- **The courier is unforgiving, the boys forgive one rude line**: one wrong word and a courier leaves; your
  friends get louder first.

## Planned

- **Alt-tab crash** (parked idea, #16): repeated switches within 20 s risk a crash and a 15 s reload. Parked
  2026-11-16: lag plus the reckless autopilot (#15) should already make panic-switching costly. Revisit only if
  the sims show fake-outs are still free to react to.
- **Goblin Fuel stash in the kitchen fridge** (idea, #25): the desk holds 2 cans; a "Fridge run" pre-emptive
  action restocks, and backfires if she is in the kitchen or hallway.

- Real-life requests worth taking (her evening texts, dinner shout, laundry request): #23. Dropped 2026-11-19 for
  having no answer that pays: car alarm, neighbour drilling, verification SMS.
- The boys' call revealing the next node row (an interrupt payout): #29.
- Zyn as a second stimulant: #10.
- Desk upgrades (phone stand, quieter keyboard, shorter lag): #4. Choose a pet: #7.
- Every interrupt success pays out: [synergy.md](synergy.md).
- Alt-tab readability on short rolls: #8.
