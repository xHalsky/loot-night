# Her asides, and one rule for every answer to her

Copied from the project doc `claude/loot-night-her-asides.md` (approved by Paweł on 2026-12-07; updated 2026-12-09 for Jessie)
in 0.226.0. Built in 0.226.0 to 0.229.0; what the build did differently, and why, is in **As built** at the end. Values
marked *start* are in `T` (tuning.ts) and get tuned after the playtests. `claude/loot-night-decisions.md` wins over this.

## 0. Why

- She already asks questions you can't answer: "Still working, babe?", "What are you working on?" (idle in Excel,
  `herView.ts`), "Want tea? No? Okay." (`PEEK_PASS`), "Why is your door sealed? What are you doing in there?" (the
  seal). Paweł: when she asks, you should be able to answer.
- **One person, one rule** (Paweł): answering her in an aside and answering her in a chat visit must have the same
  consequences, so players learn one rule. So the chat's whole-visit scoring (2 of 3 sweet) goes; **every answer has
  its own effect, applied the moment it is given, from one table.** A chat is three asides in a row.
- **No free answer** (Paweł: what stops the player from always picking sweet?): each answer is a trade between her
  Mood and your time at the screen. The right answer depends on what the battle behind Excel is doing.
- **Guardrails** (Paweł, 2026-12-09): every line passes `claude/loot-night-her.md` §3. Rude answers make him the jerk,
  never her the joke; her reaction keeps her dignity.

## 1. Mood signs (read this first)

Mood in the code is how upset she is (`addMood(+x)` makes her angrier; `MOOD_RED` 75, 100 pulls the plug). The player
reads it the other way (her hearts go down when she's upset; decision 2026-12-01). Every number below gives both.
Toasts use `moodTxt()`.

## 2. The answer table (asides, chat visits, the lap sit, the lean-in)

| Answer | Player sees | `addMood` | And then |
|---|---|---|---|
| Sweet | Mood +3 | `ANSWER_SWEET_MOOD` −3 | **She stays:** her reaction line holds `ANSWER_STAY_SEC` (*start* 3) before she goes (or before the next question). You stay in Excel meanwhile; the party fights on |
| Meh | Mood +1 | `ANSWER_MEH_MOOD` −1 | She leaves now (in a run of questions: the next after `ANSWER_NEXT_SEC` 0.6 s, or her line's `readSec` if longer, 0.372.0; after the last, she leaves) |
| Rude | Mood −4 | `ANSWER_RUDE_MOOD` +4 | She leaves now **and leaves you alone:** her next visit comes `RUDE_DELAY_SEC` (*start* 30) later. In a run, one rude answer ends it (no more questions, so no silence cost). **She remembers it** (§4b) |
| Silence (her bar runs out) | Mood −4 | `ANSWER_SILENT_MOOD` +4 | Nothing gained: she waited her whole bar. In a run, the next question follows |

- The three pills are shuffled per question. **Nothing on a pill says what the answer will do** (Paweł, 2026-12-22, 0.399.0: players should think about what
  to say to her, not pick by her actions). They learn from her reaction and the Mood toast. The second lines of 0.228.0 ("she stays a bit", "a
  promise", "she leaves", "leaves you alone") are gone. The case against, on the record: rude's 30 s of peace is invisible now, so sweet may look
  like the only right answer; the playtest log's `answer` line shows it, and her reactions should say more before a hint comes back.
- **Goodwill stays a whole-conversation reward:** a chat or a lap sit that ends with 2 or more sweet answers gives
  `GOODWILL_CHAT`; a lean-in with 2 or more gives `GOODWILL_LAP` (Paweł, 2026-12-09). A separate meter, so the Mood rule
  stays one rule.
- **Removed:** `CHAT_PASS_MOOD`, `CHAT_MEH_MOOD`, `CHAT_BAD_MOOD`, `CHAT_HEADSET_MOOD`, the lean-in's `LAP_HAPPY_MOOD`,
  `LAP_RUDE_MOOD`, `LAP_SULK_MOOD`, and the 2-bad early end (replaced by one rude = end). Silence no longer counts as meh.
- **The lap sit** (`lapsit.ts`) uses the same table per answer; a rude answer ends it (she gets off). The mouse grab stays:
  a question ignored is silence and she takes your mouse; ignoring her "My turn!" too is silence again.
- **The lean-in** (`lap.ts`, Paweł 2026-12-09: the table too): the same table; a rude answer ends it; its `LAP_CALM_SEC`
  after it stays (a rude one adds `RUDE_DELAY_SEC`).
- What the chat sums to now (player's view): 3 sweet +9 (was +8), 3 meh +3 (was +2), one rude −4 and free, 2 sweet
  and a rude +2 (was +8: the rude answer was forgiven), **ignored entirely −12 (was +2)**. That last one is intended.

## 3. Asides

### When she asks
- **Peek, after she checked and believed the screen** (result `pass`): `QUIP_CHANCE` (*start* 0.2).
- **Idle in Excel:** when the report's "asked" flag (`q4.asked` in code) turns true during a pass and this visit has no
  aside yet, roll `QUIP_CHANCE` then, from the idle pool. Without an aside, "What are you working on?" shows as now.
- **The sealed door:** when the seal line fires, roll `QUIP_CHANCE`; on a hit the seal question is an aside from the
  seal pool (the `SEAL_SEEN_MOOD` hit stays).
- **Good night walk-by:** always asks (once a night), from the walk-by pool. It has no screen check, so you can answer
  from the RPG.
- **Caps:** at most `QUIP_MAX_PER_NIGHT` (*start* 2) a night, the walk-by not counted. Never on the visit right after
  a chat visit. Never on: chat, lap sit, snack run, cuddle, tease, come to bed, a caught visit, a lean (`lookOnly`),
  a fakeout.
- **The week:** a new `NIGHT_SCHEDULE` key `quip`, on from **Tuesday** (with chat visits). Monday has none.

### While she asks
- A visit result `quip` with its own timer `QUIP_SEC` (8, was 4: time to read three answers and choose, 0.399.0). While it is up she stays in the doorway: **switching
  to the RPG is a catch**, as for `pass` and `chat` (not on the walk-by).
- `q4Look()` doesn't hurry her during an aside: she waits for an answer.
- **Her voice (0.264.0, `claude/loot-night-her-voice.md`; every question of hers: asides, the chat's, the lap sit's with its "My turn!",
  the cuddle ask, the towel and the wine, the first Monday's turn):** the question **types into her window** at `HER_ASK_CPS` (30 a
  second) with the typing blip, and she **murmurs once at the first letter**, one of three (A "mm?", B "hm?", C "mm-hm?"), random, never
  the same twice in a row, on its own dice (`systems/herType.ts`; the files `her_ask_0` to `_2` from `tools/sfx/her_ask.py`, the design
  chat's recipe). **Her bar and her seconds start when the last letter is in** (the rules' timers wait: `herTyping()`), and her pills come
  up with it; the A2 blink on a question stays but its blip does not (the murmur was its sound). A question shown again (the headset off,
  a step that shows the line) is not typed or murmured again. The headset on: she is muffled, nothing types, nothing murmurs, and her
  time runs as before. Her reactions (the line after your answer) and the lap's bubbles by her head show whole, as before.
- Answer → the table (§2). Silence when `QUIP_SEC` runs out → the table's silence row, then she leaves.
- "Want tea? No? Okay." is out of `PEEK_PASS` (it is in the pool now).

### The headset (asides and chat visits alike)
- With the headset on she is muffled: her line shows as `"...?"`, no pills, a grey line "Headset on. (H)". Taking it off
  (H or his head) shows the line and the pills with the time left on her bar. Each question left unanswered counts as
  silence.
- This **replaces the chat's instant `deaf` result** (`CHAT_HEADSET_MOOD` +10, "Are you even listening?"). The worst
  case of a chat with the headset left on is now 3 silences: Mood −12 for the player.

### How it looks
- The dialogue window (bottom center, #378; `herask.js` `askWin`; big since 0.399.0, `claude/loot-night-big-answers.md`): the label (SHE ASKS, rose)
  and the seconds tiny, **her line and the answers in the `head` face**, her bar (pink), three pink pills, 18 tall. An answer too long for its pill
  wraps and the pill grows 12 a line; the whole pill is the hit area. The window is 236 wide and grows upward. While she types, the lines are
  already the whole question's, so no word jumps and the window doesn't grow under it. Mouse only: in Excel every key types a digit into the
  report. The chat, the lap sit, the lean-in, the cuddle ask and the first Monday's turn (its second answer takes three lines) look the same.
- A single button (the plate, the tea, the towel, the wine, Coming, babe) keeps what it costs under its name, tiny: an action with a price, not
  something you say to her.
- After an answer at the door: her reaction line (§5) in her bubble, at its usual size (#378); in the lean-in, in the window, big. Him: grin
  (sweet), flat (meh), smirk (rude).

### Teaching
- The chat step (`chat`, Wednesday) lights her whole window, so its box never covers what she asked (0.399.0). The old Pointer `quip` is gone with
  the old tutorial (2026-12-14); its text no longer speaks of costs under the replies.
- The chat's existing callouts: reword any line that says silence is safe or that the chat is scored as a whole.

## 4. Promises (some sweet answers)

Tagged in the pools (§5). A promise is a debt she comes back to collect. The pill doesn't say so (0.399.0); her "Holding you to that." does.

| Tag | What she collects | Kept | Broken |
|---|---|---|---|
| `bed` | She checks `PROMISE_BED_MIN` (*start* 10) game minutes later | The night ended by Sleep before then: nothing more | Not: a toast "\"Ten minutes, you said.\"", Mood −8 for the player (`PROMISE_BROKEN_MOOD` +8). One `bed` promise a night |
| `later` | Her next visit is a chat visit (through `apt.forceKind`, as the pre-emptive actions set it) | The chat's own rules | The chat's own rules |
| `tea` | Her next visit is a tea run: the snack run's shape with a cup ("Your tea."), the pill Take the tea (Tiredness −`TEA_TIRED`) | Taken | Not taken: the snack run's ignore rule |

- A promise visit still checks the screen as usual: more of her in your night.
- At most one pending `later` or `tea` at a time; a new one replaces it.
- **Kept and broken `bed` promises are counted in the save** for the week (her memory, `claude/loot-night-evenings.md`
  §5): her evening lines and sticky notes read them.

## 4b. She remembers rude answers (the design chat's call, 2026-12-09, for Paweł's review)

- The save counts **rude answers this week** (asides, chat visits, the lap sit, the lean-in; silence doesn't count).
- Her evening callback reads it (`claude/loot-night-jessie-lines.md` §2). Rude still works in the moment; it costs you
  with her later. No numbers change.
- Why: a rude answer buys 30 s of peace. If rude becomes the best play in fights, the game would teach players to be a
  jerk to her for loot. Her memory makes it a choice with a person on the other end.

## 5. The pools (`data/content.ts`, `HER_ASKS`)

Each entry: the question, its context (`peek`, `idle`, `seal`, `walkby`), three answers `[sweet, meh, rude]`, and an
optional promise tag on the sweet one. Every answer 26 characters or fewer. Drawn from a deck kept in the player's prefs
(as the party lines and town chat do), no repeat until a context's deck is spent, on the asides' own dice (never
`Math.random`, never the game's stream).

**peek**
| Question | Sweet | Meh | Rude |
|---|---|---|---|
| "Want tea?" | Yes please, love (`tea`) | I'm good, thanks | Do I look thirsty? |
| "Did you eat today?" | Not yet. Join me later? (`later`) | Yeah, something | Not now. I'm busy. |
| "Is it cold in here, or is it me?" | Come here, I'll warm you | Bit cold, yeah | It's you |
| "Can I steal your hoodie?" | It's yours now | Sure | Get your own |
| "Does this top look okay?" | You look amazing in it | Yeah, fine | It's a top |
| "Want to hear about my day?" | I always want to hear it. Just give me a minute. (`later`) | Sure, in a bit | Is it short? |
| "Can we watch something tomorrow?" | Your pick, I'm in | Maybe | If there's no raid |
| "Did you lock the front door?" | Checked it for you | Think so | Probably not |
| "Guess who texted me?" | Tell me everything | Who? | Don't care |
| "I beat my 5k time today!" | Look at you. Proud | Nice, nice | Cool. Can I work? |
| "Want anything from the kitchen?" | Just you. And tea? (`tea`) | No, thanks | Just quiet, please |
| "Bet I'd beat you at your game." | Probably. Tomorrow? (`later`) | Sure you would | You'd rage-quit |

**idle** (you sat idle in Excel)
| Question | Sweet | Meh | Rude |
|---|---|---|---|
| "What are you working on?" | Boring stuff. Missing you | Sales numbers | Work. Obviously |
| "Why is the cursor just sitting there?" | I was thinking of you | Loading, I think | It's thinking. Like me |
| "Is your boss keeping you late?" | Almost done. Then you | Yeah, report stuff | Someone pays the rent |

**seal**
| Question | Sweet | Meh | Rude |
|---|---|---|---|
| "Why is your door sealed?" | Keeping it cozy for you | Drafts. It's cold | Privacy. Look it up |
| "What are you doing in there?" | Planning a surprise | Work, babe | Nothing. Go |

**walkby**
| Question | Sweet | Meh | Rude |
|---|---|---|---|
| "Coming to bed soon?" | Ten minutes, promise (`bed`) | Soon-ish | Don't wait up |
| "Will you be long?" | Ten minutes, I swear (`bed`) | Not too long | As long as it takes |
| "Kiss me goodnight?" | Come here, Jessie | Night, babe | Busy, sorry |

**Her reactions** (picked per answer):
- Sweet: "Hehe. Okay." / "You're sweet." / "Mm. Good answer."
- Promise: "Holding you to that." / "I'm counting."
- Meh: "Mhm." / "Okay."
- Rude: "Wow. Okay." / "Fine. I'll leave you alone."
- Silence: "...Okay then." / "Hello? Wow."

## 6. Bots and checks

- **The good bot** answers after 0.6 to 1.5 s: rude when a boss winds up or a legendary holds on the floor, sweet
  otherwise. The idle bot never answers. Their dice are their own (`test/sim.ts`, `ansRand`).
- **Seeded nights:** Monday byte for byte the same. From Tuesday: the diffs (Mood, stars, depth) and how often the good
  bot answers rude, in the CHANGELOG.
- **Rules tests:** `test/answers.ts` (each row in a chat, an aside and the lean-in; one rude ends a chat with no silence
  cost; `RUDE_DELAY_SEC`; the headset; the walk-by from the RPG; the catch during an aside; the caps; each promise kept
  and broken; the week's counts), `test/lapsit.ts`. Browser: `test/herasides.py`.

## 7. Paweł's answers (2026-12-09)

- **`RUDE_DELAY_SEC` stays 30 s** for the playtests and is judged after them. Every answer goes in the playtest log (`answer`
  {where, k, hot}), so the logs show whether rude becomes the default in hard fights.
- **The snack run gets no aside:** it stays a quick moment, take the plate or not.
- **The pools' wording waits for Paweł's own pass.** The lines stay as written (and as rewritten in 0.230.0) until then.

## As built

Filled in as each part lands (0.226.0 the table; 0.227.0 the pool; 0.228.0 the asides; 0.229.0 the promises and the counts).

- **0.226.0, the table.** Every answer goes through `systems/answers.ts`. The reaction holds the visit: switching to the
  game during her sweet stay in a chat is a catch (she is still in the doorway). The lap sit's mouse grab and the lean-in
  are on the table as described above.
- **0.227.0, the pool.** `HER_ASKS` in `data/content.ts` exactly as §5; a deck per context in the prefs (`herBank`, its own
  generator; headless it starts from a fixed number, so a seeded night replays exactly: which question she asks decides its
  promise). The answers' order on screen is shuffled on the same dice.
- **0.228.0, the asides.** As §3. The window says **SHE ASKS** in capitals like her other windows' labels. The idle roll and the
  peek roll are separate (one aside a visit): a peek whose roll missed can still ask when you sit idle. The seal's roll comes
  first; on a hit the feed says only that she frowns at the seal and the question waits for the check (a caught visit drops it).
  The aside dice live in the night's state, seeded by the night (the deck's in the prefs), so a seeded night replays exactly.
  (The window moved to the bottom center in #378.)
- **0.229.0, the promises and the counts.** As §4 and §4b. My calls: `TEA_TIRED` 3, one point of sleep debt's worth
  (`TIRED_PER_DEBT`); a bed promise still open when the night ends by dawn or the plug counts as broken, with no Mood (the night
  is over); the tea run keeps the snack run's other rules (the cans on the desk still cost a can; ignored, "Fine. I'll drink it.");
  her check of a bed promise comes as a toast, she does not get up for it. The counts sit in the save as `herWeek` (`week`,
  `rude`, `bedKept`, `bedBroken`).
- **0.264.0, her voice on the desk (#372).** As §3's "Her voice". Built: the typing is game time in the night's state (`n.herTy`), so the
  seeded sims see the timer start; on the first Monday's turn (the game crawls) it runs in real seconds. The rules' timers (the aside's
  bar, the chat's, the lap sit's and its mouse, the cuddle ask's seconds, the towel's and the wine's, the turn's) wait while it types.
  The blips are the frame loop's (`herVoice` in `main.ts`), not the panel's 15 fps redraw, which redraws on each new letter.
- **0.230.0, the lines that didn't fit the new trades or the guardrails,** rewritten by the build chat on Paweł's word
  (2026-12-09: "use own judgement"; his own pass comes later). Old -> new:
  - Chat, "What should we eat tomorrow?", meh: "Pizza again?" (a jab at her) -> "Pizza, I guess".
  - Chat, "Do you still love me when I snore?", rude: "You snore?" (read kind) -> "Why do you think I stay up?".
  - Chat, "Should we get a plant for the balcony?", rude: "They always die" (the joke could land on her) -> "Plants need work".
  - Lean-in, "Do I look cute in this?", rude: "Is that my shirt?" (read cute) -> "Later. I am mid-fight.".
  - Lean-in, "Did you miss me?", meh: "You were gone?" (ruder than the rude one) -> "Sure, a bit.".
  - Lean-in, "Are you coming to bed soon?", sweet: "Five more minutes, I promise." (a promise she never collects) -> "Soon. Keep
    it warm for me.".
  - Lap sit, "Is that gold? Are we rich?", rude: "It is pretend gold, babe." (talked down to her) -> "Shh. I am counting it.".
  - The lean-in's guild chat: two lines rewritten, then all eight cut (#551): strangers can't see her and say nothing about her.
  - The first night's turn pill: "Can't. The Q4 report's due." -> "Can't. The quarterly report's due." (the player never reads
    "Q4"; the global rename is the Jessie batch's).
