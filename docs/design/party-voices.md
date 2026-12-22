# Loot Night: the party comes alive (the boys' voices, party bubbles, texts over the phone)

**Status: voices approved by Paweł (2026-12-02); the line pool is written** in `docs/design/party-lines.md` (for his
cuts and additions). The systems (sections 3 to 6) stay for his review. **Built so far:** the data (0.167.0, #248) and the dungeon's bubbles, the name tags, the idling and Ravenhold's steps (0.168.0, #249); the phone's text bubbles and the Noise buzz (0.169.0) and the away texts (0.170.0) are next. Decided so far: the buzz costs Noise (5c).
Precedence: the decisions log (`claude/loot-night-decisions.md`) > this doc > `docs/design/town-crowd.md` (for the bubble's
look) > the grid doc. (Built in 0.167.0 to 0.170.0, Issues #248 to #251; section 9 and the handoff prompt of the design chat's
copy are not repeated here.)

**Paweł's brief:** the party reads as a solo RPG's NPCs, not an MMO party of friends. He took:
- party speech bubbles in the dungeon, in the town bubble's look but bigger;
- banter between the three;
- texts while you're away from the game, shown as flat 2D bubbles over the lying phone (her texts use them too);
- making them look like players.

Not now: a story reason for pressing their skill keys (only if gameplay calls for it). **The game chat keeps only what the
player needs** (its fluff gets its own revision, separate from this). The boys need sharper personalities: Billy an
impatient charger who plays the mage, Mike a loot goblin.

## 1. How the voices are written (the research, applied)

1. **One comic lens each, tied to a want.** Every event is seen through one flaw, so the joke comes from the character,
   not from a gag (the sitcom "comic point of view"). A flaw only drives comedy when it blocks what the character wants.
2. **A role in the group and an opinion of each of the others** (BioWare's party process: what each one thinks of the
   rest decides the banter). Friction, not agreement: indifference is the killer.
3. **The lens carries the voice; typing style only supports it.** No catchphrases (they wear out and become memes).
4. **The name-cover test:** read a line without the name. Most lines should be clearly one person's. Short functional
   lines (wb, ok, go) are fine but are still typed in the speaker's style.
5. **They react to what you do** (Hades' reactivity), **and to each other**: Valve's follow-up rule. A line can
   call for a reply. The reply is picked when the line ends, by whoever fits best, and the exchange just stops if the
   situation changed.
6. **Memory:**
   - Lines leave the deck when said.
   - Facts expire, so a running gag isn't told twice in a row.
   - Running counts (Billy's pulls, Lance's revives, Mike's tally) quote true numbers.
   - Specific lines beat generic ones; generic ones are the fallback.
7. **Write many, keep the best;** check how each line makes the player feel. The away texts should feel urgent and
   funny, never like guilt.

## 2. The boys

| | **Billy** (Hudzor, Mage) | **Mike** (Hixx, Rogue) | **Lance** (Arkbishop, Priest) |
|---|---|---|---|
| Type | The charger | The loot goblin | The martyr healer |
| Lens | Standing still is losing | Every moment is a loot moment | Everything proves nobody thanks the healer |
| Wants | The next fight, the biggest number | The drop. All of them | One thank you (and his bed) |
| Flaw | No patience: pulls before the tank, then panics and blames lag, the tank, the healer | Greed dressed as fairness: still the calm organiser, but every rule he writes is for him; he'd sell anyone for an epic and explain why it's fair | Keeps score, passive-aggressive, secretly loves being needed |
| On Dutch | Needs him: no tank, no fight. The loudest when Dutch is gone | Dutch away is an opportunity: his share, his gold, his drops on the floor | Covers for him: he can guess why, and never says it |
| On the others | Demands heals from Lance; ruins Mike's plans by pulling | Lets Billy die if a chest is nearer; eyes Lance's drops | Keeps Billy's ledger; the only one who sees through Mike |
| Types | Bursts of short messages, no punctuation, capitals when it's happening, counts down | Calm whole sentences, numbers, rules, "technically", "we"; capitals for one thing only: a drop | One sentence, full stops, often a number or the time; never capitals, never "!" |
| Never | Waits, reads, says sorry | Panics, gives anything away | Hurries, shouts |

- **The pairs:**
  - Billy and Lance: he pulls and screams, Lance keeps the ledger.
  - Billy and Mike: Mike plans the loot, Billy's pull wrecks it.
  - Mike and Lance: Mike wants Lance's drops, and Lance is the only one who notices.
  - All three and Dutch: Billy needs him, Mike exploits him, Lance covers for him. That gives three angles on every
    absence.
- **From 2026-11-27:**
  - Billy stays loud and panicky, now with a cause: he caused it.
  - Mike stays the organiser, now greedy.
  - Lance is unchanged, only sharpened.
  - The film references stay (the friends' inside joke) under the existing rule: never named, an exact quote 5 words at
    most.
  - The existing ~50 lines are audited against the lenses (lines doc, section G).
- **The archetype, not the meme:** Billy is the reckless-charger type. Never the famous name or its shout (the town
  chat's no-memes rule). Mike's lines never call him a goblin: the Loot Goblin is the critter's name.
- Style rules unchanged: lowercase (shouts in capitals), short, no em dashes, no real people. They know she exists and
  that you hide from her, and they may mention her ("tell her i said hi"). **They never know or comment on what she is
  doing**, unless Paweł says so for a line (Paweł, 2026-12-22, #551; it narrows #251, which allowed any line that only says how
  things are, "he's not afk. she's home."). All they have is the game, the chat and the call: they can see Dutch stand still,
  not why. The one exception is Lance's "your mic is on. we hear her tv." in the week-two call, for when the calls come back.
  **They never teach.** A line that tells you what to do about her, or what the game will do ("she'll visit from time to time,
  so switch to Excel when you hear steps"), is teaching and stays out. Nagging you to come back isn't teaching.
- **Two questions before a line goes in (#551):** (1) can this speaker know it? (2) is it true every time its trigger can fire?
  `test/lines.ts` holds both: it forces each trigger in the wrong state, and fails a boys' line that names what she does or a room
  of the flat.

The samples that checked the voices are the opening rows of each group in the lines doc.

## 3. Party bubbles (the dungeon)

- **Look:** the town bubble (dark s1 plate, s3 edge with cut corners, 1 px tail, soft drop shadow, pops open from its
  middle row in 0.1 s), with the **character's name in his class colour**, then **up to three lines** of Tiny5 in moon,
  28 characters a line (*start*), about 120 px wide at most. A bigger plate, same font (the resolution rule).
- **Where:** over the speaker's head, following him, clamped inside the battle area. Never over:
  - an enemy's cast name and bar;
  - the skill bar;
  - the floor map or a curio window.

  If it would land on any of these, it waits.
- **One bubble at a time** in the battle area (as in town), shown 2.2 s + 0.08 s a character, 6 s at most.
- **In a fight:** one-line lines only, none while a boss winds up. Longer talk happens on the walk, at the loot stop and
  at the floor's door.
- **Dutch never speaks** (he's you). **A downed hero still talks** (in an MMO, the dead type): the bubble rises from his
  body.
- **Pace (*start*, lower than the town's, which Paweł found busy):**
  - Ambient lines: one every 25 to 45 s.
  - Triggered lines: at most one per 8 s.
  - About one turn in four is a thread.
- **Triggers:** the current in-dungeon pool's triggers (boss, wipe, crit, legendary, party low, Backstab...) **move from
  the phone to the bubbles**. New ones: the pull, a floor's start, a curio, the door, gold piles, the goblin, a hero down
  or revived, loot left on the floor, a run banked, and the stair onto a boss floor (BOSS_NEXT, #255: "check the bag", the party
  waits there for the player and does not take the stair itself).
- **As built (0.168.0, `ui/partyBubbles.ts`, `systems/party.ts`):** a moment that cannot be shown (a cast bar up, a
  curio's window, the floor map, Excel or the phone in front) is **held up to `PARTY_HOLD_SEC` (4 s) and tried again**,
  then dropped; a thread waits the same way and stops at its limit; a long line still up when a fight begins is cut. The
  ambient lines (FIGHT, WALK, AMBIENT, TOWN) keep their own 25 to 45 s pace and are not held back by the 240 s
  same-moment gap, which is for the moments with an event of their own. A hero out on a Backstab does not speak.
  The no-repeat rule compares the line as said (slots filled), so "it's {time}" cannot come twice in a minute's time.
- **Nothing goes into the game chat.** The phone's Boys' chat keeps the real-life talk: 20:00, the call, the plug, and
  the away texts.

## 4. Threads

- 2 to 3 lines, rarely 4.
- Each reply is picked when the line before it ends (Valve's follow-up), by the friend whose lens fits.
- If a fight starts or the state has changed, the thread just stops.
- Pair lines (one friend at another) carry a random chance, so they don't wear out.
- Threads never resolve into anything that touches the rules.

## 5. Texts over the phone

### 5a. Notification bubbles (every incoming text: hers, the boys', the boss's) (built, 0.169.0, #250; fixed 0.175.1; readability 0.208.0, #299)

- **A flat 2D bubble over the lying phone**, readable and not in perspective, drawn with the in-hand phone's own thread
  kit (`phone.js` `bubble`, at 1:1, no camera): incoming dark grey with moon Tiny5 text, hers in her warmer mauve, 4 px
  corners, and a tail pixel pointing down at the phone. Not the town or party plate. Round the whole bubble, tail
  included, a 1 px outline in the desk's darkest ink (void): the one addition to the kit, so each bubble reads over the
  desk and over the phone's own screen. Not a drop shadow, not the plate.
- **The screen wakes as well, dimmed.** Every text with the phone face up wakes the lying phone's screen as the Banners
  state (`deskScreen`: the lock screen with the sender-coloured banner block), from the frame the text arrives. The
  bubbles are what you read; the screen is cosmetic. So while any bubble is up (fading ones too) and for
  `TEXTBUB_LIT_AFTER_SEC` (1.5 s) after, the screen is a fixed 8 x 8 ordered dither of black over 90% of it (`TB_DIM`,
  palette-exact, no flicker, no alpha): a hint of the sender's colour, far darker than every bubble. The desk light takes
  the sender's tint (her pink, the boss's moss, The Boys' violet) at 10% of its strength (`TB_DIM_LIGHT`). The state's
  `dim` flag (`deskView`) carries it.
  - Full strength, unchanged: calls (ringing, also during a burst), low battery, the dead battery, pointed at (the idle
    phone) and the face-down glow. Her or the boss's waiting text holds the screen lit: dimmed while a bubble is up, and
    back at full strength the moment the last bubble goes (by then the screen is the reminder).
  - Then off, unless something holds it. Face down, in hand or in a call: unchanged.
- **The stack:**
  - Rises straight up from the phone's projected top edge, centred on it: the newest bubble's tail 3 px above the edge
    (a 2 px gap), older bubbles above it 2 px apart. At most 3 (a 4th pushes the oldest out).
  - Each bubble is at most 96 px wide, two lines then an ellipsis (the whole text is in the chat). Each shows 3.5 s + 0.06 s
    a character; it slides up 3 px and fades in over 0.15 s, and fades out over 0.3 s.
  - A run of texts from one sender shares one header, the top row INSIDE the run's first bubble, on its own fill: a 7 px
    avatar disc and the name in the contact's colour (her pink with the heart, Billy arcane, Mike ember, Lance gold, the
    boss moss: the one colour per contact of #119), the text under it. A sender change starts a new header in that
    bubble. Nothing is drawn as loose text over the desk or the screen. Her pink on her mauve measures 4.99:1 at native
    res and reads, so it needs no grey strip behind it (Billy's violet on the grey is the weakest, 3.23:1).
- **Never over** the game screen, the taskbar, the YOU card, the game chat or the keyboard (her panel is left of the
  desk). Every rect comes from the camera and `RSZ` in `desk.js`, none typed in (`PK.deskGeom()`).
  - **It may cover the phone.** The phone's top edge is only about 20 px under the taskbar, less than one headed bubble, so
    the stack starts lower, over the phone, as far down as the screen above needs (its top just under the taskbar), and the
    newest tail points down at the phone from there.
  - Where the stack would cross the keyboard (a slanted quad: the keyboard's left edge leans away from the phone) or a
    card, it shifts left, never right; if it cannot clear them, the oldest bubble goes.
- **A click on a bubble** picks the phone up at that chat.
- **Face down:** no bubbles (that is what face down is for); the glow flares as now. **Phone in hand:** none (you're
  reading). **During a call:** they wait.
- **The buzz's Noise chip** ("+4", N3) stands at the right end of the header row of the bubble that buzzed, on the name's line, still, never
  over the words (0.381.0); just left of her timer chip when both show. The bubble keeps room for it for as long as it is up.
- **A text that waits for an answer** (hers) carries a small gold timer chip, on the newest of her bubbles, with the
  seconds left. It goes with the bubble: the lock screen's banners go on showing her text until it is answered or times
  out.
- **As built** (`systems/texts.ts`, `render/deskView.ts`, `desk.js` `textBubbles`/`tbPlace`, `phone.js` `deskBubble`):
  - Who sends: her interrupt texts and her replies (Jessie), the boss's texts (Boss), and every line the boys post in
    their chat (Billy, Mike, Lance, in their colours). Courier, Mom and the boys' calls are calls: they ring, no bubble.
  - A click on a bubble opens the phone at its chat (her chat or The Boys); a click on the phone while one is up opens the
    newest one's. A pending interrupt wins, as before: the click answers it. Picking the phone up clears the bubbles.
  - A text that arrives face down, in hand or in a call is only in the chat: it does not float up when the phone is turned
    back.
  - Why the screen did not light (found 2026-12-04): the desk phone showed the Banners state only for an item in
    `n.interrupts` (her and the boss's waiting texts). `textIn` never made one, so the boys' chat, her answers and the
    away texts showed bubbles and left the screen off. Now `textsWake` feeds the same state from the bubbles' own clock.
  - Rejected: bubbles right of the phone, up and to the right (they landed on the keyboard); bubbles that wait out a
    face-down spell (a stale text a minute late); a header-less stack to fit the taskbar's gap (the header is the sender);
    the town and party plate (it does not read as the phone's); names as loose text over the desk, with a 1 px ink edge
    (0.169.0: they didn't read over the lit screen, Paweł 2026-12-08); a full-bright screen under the bubbles (it pulled
    the eye from the bubbles); a drop shadow, a plate or cut corners for the edge; alpha for the dim (not palette-exact).
  - The stack's rects include the outline (and the newest tail), so it keeps the same rules: its top one row lower to
    clear the taskbar with its outline, and the side and keyboard checks count the outline.
- Everything stays in the chat's history; an unread dot shows in Messages (desk.md).
- **Sound:** the text buzz on a burst's first bubble only (*start*).

### 5b. When the boys text (built, 0.170.0, #251)

- **Away** means the RPG isn't in front: Excel, mid alt-tab, the monitor off, away from the PC, the lean-in view. A peek at
  the door doesn't count (as the curio rule).
- **Three tiers** (*start*):
  - After 12 s of grace, a text every 7 to 12 s (a thread counts as one).
  - From 12 s, they notice; from 30 s, they nag; from 70 s, they give up or mutiny.
  - At most 10 texts an absence; after that, only events.
- **Events while away:** a wipe; a boss pulled; a rare-or-better held on the floor (Mike counts its timer down: real
  information, played as greed); a legendary in the bag; the party low; the goblin.
- **Coming back:** within 1 s of the game returning to front after 12 s or more away, one of them answers in a party
  bubble: a welcome back or a recap ("you missed a rare", "we died. i healed everyone. once.").
- **Memory:**
  - Absences tonight: the third in five minutes opens on "again?" lines, and Lance's cover stories run out.
  - Running counts are true: Billy's pulls, Lance's revives, Mike's tally.
- **As built** (`systems/away.ts`, hooked into the engine in `systems/party.ts`):
  - **What is away:** the RPG is not in front in the dungeon or on the steps in Ravenhold: Excel, mid alt-tab, the monitor
    off (hers or the cables'), a minigame or a pre-emptive action, her on your lap, the lean-in view. The phone in your
    hand, her interrupt, and a peek at the door are not (none of them changes the monitor).
  - **The clock** is `AWAY_GRACE_SEC` 12 s; only then is it an absence (and counted for "again?"). Back before that, it
    never happened: no text, no welcome back. The first text goes out at 12 s, then one every `AWAY_TEXT_SEC` 7 to 12 s
    on the party's own dice. A thread counts as one text and its turns follow `AWAY_THREAD_TURN_SEC` 2.5 s apart.
  - **Tiers:** `AWAY_NOTICE` until `AWAY_NAG_SEC` 30 s, `AWAY_NAG` until `AWAY_MUTINY_SEC` 70 s, then `AWAY_MUTINY`.
    About one text in four (`AWAY_DOING_CHANCE`) says what the party is doing instead (`AWAY_FIGHT`, `AWAY_WALK`),
    and with a rare holding on the floor half of them (`AWAY_HOLD_CHANCE`) are `AWAY_HOLD` with the hold's real seconds
    left (a rare or better item: a map or a feather holds the walk too, but it is no rare). {secs} is always the true number
    (seconds away, or the hold's timer).
  - **What a line needs** (#551): a line its trigger alone can't keep true carries a tag in the lines doc, `[dungeon]`, `[town]` or
    `[clean]`: pulling only in the dungeon, standing still only in town, "nobody died" only after a clean run. One small field, not a
    trigger per line (`NEEDS`, `needOk` in `systems/party.ts`). Lines about a mob, a wound or a rare sit in the fight's and the hold's pools.
  - **The cap:** `AWAY_MAX_TEXTS` 10 an absence, events included in the count, and events still go out after it.
  - **Events:** the wipe, a boss pulled (`BOSS_START`), a legendary, the party low and the goblin are rerouted to
    `EV_*`; a drop held (the hold's start, `loot.ts`: a rare or better, a map, a feather) says `EV_RARE` with
    the real timer, and calls it a drop or loot, never a rare (#553). A wipe's {gold} is the run's
    unbanked gold. An event in the grace waits for it (the newest `AWAY_EVENT_MAX` 2). The other bubble moments are
    dropped while away (not held for your return).
  - **The third absence in five minutes** (`AWAY_AGAIN_COUNT` 3 in `AWAY_AGAIN_WINDOW_SEC` 300 s, counted tonight) opens
    on `AWAY_AGAIN` with the real count.
  - **Coming back:** after `AWAY_BACK_MIN_SEC` 12 s or more, within `AWAY_BACK_WITHIN_SEC` 1 s of the RPG coming to the
    front, one bubble: `BACK_WIPE` (deaths and gold lost, real), else `BACK_BOSS` (the boss went down), else `BACK_EPIC`
    (a rare or better was left behind while he was away, not only dropped: #551), else `BACK_AGAIN`, else `BACK`. A text thread still going stops.
  - **Texts are not a voice over the party:** they have their own sink (the phone), do not hold the bubbles' one at a time
    nor their 8 s gap, and the buzz is 5c's (once per burst).
  - Rejected: holding a bubble's moment for his return (a stale line, and the welcome back says what happened);
    counting every wipe or text of an absence separately in the recap (one bubble, one line).

### 5c. The buzz costs Noise (Paweł, 2026-12-02) (built, 0.169.0, #250)

- **A face-up phone's buzz is Noise**, so the face-down flip is a real choice: silent, but no bubbles, and you miss her
  texts as they come.
- **Only buzzes make Noise:** a burst's first text (5a). The quiet bubbles after it don't. Every buzz counts the same,
  whoever sent it: hers, the boys', the boss's.
- **It goes through the existing hearing model.** It is one more Noise event at the desk, so how much she hears follows
  her room (`HEAR_DISTANCE`, the shower covering everything), and asleep it feeds the waking meter like any Noise. No new
  "nearby" rule.
- **Its size (*start*, tune in the playtests):** `PHONE_BUZZ_NOISE` 4, about the Noise of 2 s of typing, small next to a shouted reply on the
  call. The Silent keys and the headset don't touch it.
- **Face down:** no buzz, no Noise (as the phone's label already says, "Face-down: silent").
- **The boys' away texts are the main source**, so stepping away from the game costs a little more while she's near. The
  10-texts cap (5b) and the burst rule keep it small.
- **My calls, for Paweł's review:**
  - The size (2 s of typing).
  - Her texts buzz too: the same phone, the same rule.
  - One tutorial Pointer the first time a buzz adds Noise: "Phone buzzed. Face down: silent." (the tutorial spec's rules
    and its banking).

## 6. They look like players

- **Name tags** over every hero between fights: the town's tag look in class colours, hidden in fights and while speaking.
  Dutch's too (#374, Paweł 2026-12-20: his missing tag read as a bug in his own play). Rejected: none over Dutch (he is the
  player, the tags marking the other three as other players), the rule until 0.355.0.
- **On the walk and at stops** (cosmetic only: the formation is unchanged for the rules, and they're back in place before
  a fight):
  - Billy hops, runs a few steps ahead and back, spins.
  - Mike crouches over every corpse pile, drops behind and catches up running.
  - Lance sits down to drink at any stop longer than 2 s.
- **After a boss:** Billy jumps, Mike dances on the pile, Lance sits.
- **In Ravenhold:** the three wait together on the cathedral's steps with their tags (outside the 30-name crowd), talking
  in the town's bubbles ("ready?", "dutch inv", where's the tank, Mike eyeing the Auction House). They go in with you.
- The draw-order rule holds in every pose.
- **As built (0.168.0), drawn only, from the clock, no rule touched** (`idlePose` in `render/rpgView.ts`): Billy hops
  twice at a stop and now and then runs a step ahead and back on the walk; Mike crouches while the party stands over the
  fallen; Lance sits at a stop once it has gone on a while; after a boss all three hop. The formation and every position
  the rules read are unchanged. Real poses (a proper crouch, a sitting sprite, a dance) wait for the hand-made sprites:
  the crouch and the sit lower the body, the dance is not drawn yet. The name tags are small class-coloured text over the
  HP bar (none over Dutch, none in a fight, none over the one speaking).
- **Ravenhold, as built:** the three stand on and below the great door's steps (their own figures, not part of the crowd),
  tags in class colours, their line in the town's bubble (style B, one line, TOWN lines cap 26; a run banked says its
  longer line the same way). The crowd's own chat does not start while one of them speaks, and their tags are drawn
  before the crowd's names (the crowd's yield).

## 7. The pool (written: `docs/design/party-lines.md`)

| Part | Planned | Written (single lines; threads) |
|---|---|---|
| Dungeon singles, by trigger and speaker | ~160 | 285 |
| Dungeon threads | ~40 | 40 (126 turns) |
| Away texts, by tier, speaker and what the party is doing | ~220 | 180; 10 threads |
| Event texts while away | ~40 | 31 |
| Coming back | ~45 | 33 |
| Ravenhold, the party on the steps | ~30 | 19; 6 threads |
| The existing ~50 lines | audited | audited (section G) |

- **About 600 lines.** The away texts are the part to extend first: the player is off the game most.
- **One data file**, one row per speaker and trigger. A check (in the build) fails on any of: a line over its cap, an em
  dash, a banned term, a capital or "!" in a Lance line.
- The pool must last 3 nights with no line twice (decks persisted in the player's prefs, as the town chat's §4); the
  size is checked by counting absences and texts a night in the 48 seeded bot nights.

## 8. My calls, for Paweł's review

- Mike stays the organiser, now the loot goblin; Billy is the charger; Lance is unchanged.
- A downed hero still talks.
- The bubble's size (3 lines of 28), the pace numbers, the away tiers.
- The notification stack's place, face down shows no bubbles, the gold timer chip on her texts.
- The welcome back as a party bubble, not a text.
- The 12 s grace, the "about one in four" doing-text rate, and the recap's order (wipe, boss, epic, again).
- The buzz's size, her texts buzzing too, the buzz's Pointer (5c).
