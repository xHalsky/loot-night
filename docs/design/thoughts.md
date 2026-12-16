# His thoughts (the thought box; the Heads-up is retired)

Spec: `claude/loot-night-thoughts.md` (design chat, 2026-12-10), built in 0.258.0 (T7). `claude/loot-night-decisions.md`
wins over this. Her side of the same rules: `jessie.md` §3, guardrails 11 and 12.

**Since 0.324.0 (the onboarding route O2, #458):** a thought teaches only inside a step (`night.md`, The steps): a stopping
thought is a story page, a passing thought no longer teaches (the passing ones went; `listen`, `tired`, `sleep` and `witching`
are see steps). The box's look, his voice and the word lint below stand; the weights and the Pointer rules below are history.

## 0. Paweł decided (2026-12-10)

- Text that tells the player **what is going on and why** is his own thoughts, as in a dating sim, not a tutorial window.
  It is in world and on brand. Every situation that can be told this way moves to the thought box.
- The split: **thoughts say what and why. Gold callouts say how** (a key, a click, a meter). Lessons and Pointers stay
  gold. The Heads-up form is retired.
- **The thoughts are warm and human, not surgical.** His example: "Ok, I'm aiming for dungeon floor three today. If she
  doesn't see me playing and I keep her happy, this will be a perfect night!"
- **Jessie never gives, allows or controls anything.** She is not his warden. She wants to spend time with him and he
  knows it. The hour is still read as "one hour", but as his own plan or promise, never her ruling on his schedule.
- **She is never possessive.** The opener's line is **"One hour. Then it's our time."** (was "One hour. Then you're
  mine."). Her guardrail 11.
- **The plug stays** (funny to women and men in testing); **its words are softened** (her guardrail 12).
- **His voice rules (§3) are a standing rule** for every line he says or thinks, not only the thought box.
- **No arrow** on the stopping thoughts' pages (Paweł's answer on the stills, 2026-12-10: the Tonight note the spec's
  arrow pointed at was removed in 0.88.0).

The design chat's calls, for Paweł's review: the two weights, the look, the controls, the sound, the voice rules' details
and the word lint, every line, which Pointers moved, the nightly target page, Sunday's thought, the softened plug
wording.

## 1. The rule: thought or gold?

**If the line is about his night (her, the time, his body, the plan), it is a thought. If it is about a key, a button or
a meter, it is gold.**

- A thought never names a key, a click or a meter's number. "How" stays in the Lesson that follows at the first chance.
- Every thought passes the moment test (night.md, the moment test), check 2 included.
- The boys never teach. Thoughts are his, not theirs.

## 2. The thought box

| Weight | Replaces | The game | Ends |
|---|---|---|---|
| **Stopping thought** | Every Heads-up | Waits, the frame dimmed (the void checker) | A click anywhere, Space or Enter: types the page out, else the next page, else closes. Esc closes it at once |
| **Passing thought** | The Pointers about his night | Runs on, no dim | Like a Pointer: 5 s plus 0.12 s a character, or a click on it. Esc ignores it |

- **Look:** the opener's dialogue window in the desk's Graphite: frame lines, lined paper (`P.moon`) with dotted rules
  (`P.u5`), the text in the opener's dialogue font (`head`, `P.s2`), the blinking ▶ at the bottom right when a page is
  done. On the desk only, at grid (156, 270), 476 × 80: never over her panel (the left 148), so nothing she asks is ever
  under it (Paweł, 0.261.0, #368; rejected: the full-width window, which covered her answers). No name tab, no pink, no hearts, no studs: those are
  hers. Every page in parentheses. Graphite only (`PK.thought`, `src/render/page/small.js` `drawThought`).
- **Pages:** one thought, at most two rows of the box (the fit check in `test/thought.ts` lays every page out in the
  atlas at its longest slot value, 436 px a row: all 40 fit; Thursday's Goblin Fuel page was regrouped, same words, to stay
  three pages). A stopping thought has at most 3 pages; a passing thought is 1.
- **Controls:** no buttons. Nothing in the input guard (`THOUGHT_GUARD_SEC` 0.35 s) counts. Key repeat is ignored.
- **His blip:** `talkTick` with `THOUGHT_VOICE` 0.72 and `THOUGHT_VOL` 0.6, a lower, softer cousin of her typing blip
  (placeholder until Paweł's sound); typed at `THOUGHT_CPS` 30. The chime stays for gold callouts. A passing thought
  shows whole, no typing.
- **Rules:** stopping thoughts take the Heads-ups' place: at most one at 20:00 and one more in a night. Passing thoughts
  count as Pointers (at most one a minute, dropped after 10 s, never late). Never over a visit, a minigame, the phone in
  hand, the launch or the morning. Banked in `lootnight.prefs` like the rest, same two-showings rule, same `rev`. Bots and
  sims: off.
- **Pause, How to play** lists them first, in the group **Your night**, in his words, parentheses kept.
- **Esc:** a stopping thought is a `safe` layer (closes as its last page would); a passing thought is ambient.

## 3. His voice (a standing rule)

Everything he says or thinks: thoughts, his answer pills, his texts.

- **He likes Jessie and likes his game.** He wants both; he would rather not choose.
- **Warm, plain, a little excited.** Contractions. "Okay," "alright," a "!" when he's up for it. Short sentences, no em
  dashes or spaced dashes.
- **The joke is on him**, never on her. His lie is his embarrassment.
- **The hour is his.** He promised it, or planned it. Never her rule.
- **Never**, about her, anywhere: *gave me, lets me, let me, let you, allow, allowance, permission, curfew, grounded, not
  allowed, warden, her rules, my rules, she won't let, she makes me, in trouble, the boss, ball and chain, mine (her
  about him)*. "The allowance" is a design name only (docs and code). `npx tsx test/thought.ts` lints every player
  string; the hits that need Paweł's word are listed in it as known, not rewritten (decisions log, T7 build notes).
  The lint matches the words anywhere, so lines about something else are reviewed and listed in it: "mine" in the boys'
  and the town's loot talk and in his loot shout ("MINE. ALL MINE!", about the vault), "the boss" for the RPG's boss.

## 4. The lines (`src/data/tutorial.ts`)

`{floor}` is the night's floor target. Pages split by " / ".

### Stopping thoughts

| id | When | Pages |
|---|---|---|
| `tonight` (rev 3) | After Let's go, first Monday | (I promised Jessie one hour of raiding. Then it's our time on the couch.) / (Okay, I'm aiming for dungeon floor {floor} before nine. Let's go!) |
| `lie` (rev 2) | The turn, Excel open | (Great. I just told Jessie I'm working. Not my proudest moment.) / (But the boys are still down there. I'll keep raiding, and she can't catch me playing.) / (Okay, I'm aiming for dungeon floor {floor} tonight. If she doesn't see me playing and I keep her happy, this will be a perfect night!) |
| `new_tue` (rev 2) | 20:00 Tuesday | (Monday wiped me out. I'll get tired tonight. I can go to sleep from eleven, or push on till dawn.) / (Our door never shuts all the way. When Jessie's busy, I can hold it open and see what she's up to.) / (My headset puts me in the Zone with the boys. With it on, though, I won't hear her coming.) |
| `target_tue` | Right after `new_tue` | {target} |
| `new_wed` (rev 2) | 20:00 Wednesday | (My phone's going to ring tonight. Picking up can be worth it.) / (And if Jessie's waiting on me, a sweet text goes a long way. She'll know I'm thinking of her.) / {target} |
| `new_thu` (rev 2) | 20:00 Thursday | (The dog's figured out where I sit. He'll want me too.) / (I stocked up on Goblin Fuel. It keeps me awake. Jessie worries when she sees the cans, so they'd better be out of sight when she brings snacks.) / (And the Home app works now. The gadgets can buy me a few quiet minutes.) |
| `target_thu` | Right after `new_thu` | {target} |
| `new_fri` (rev 2) | 20:00 Friday | (Jessie goes to bed at midnight tonight. After that, I'll keep it quiet so I don't wake her.) / {target} |
| `new_sat` (rev 2) | 20:00 Saturday | (It's the weekend. Jessie's off work, and she wants some time with me.) / (Honestly? Me too. The raid can wait a minute when she comes by.) / {target} |
| `target_sun` | 20:00 Sunday | (Last night of the week. Floor {floor}, keep her happy, don't get caught. Let's finish strong!) |
| `asleep` (rev 2) | 00:00, she's asleep | (She's out. Quiet now. If I get too loud, I'll wake her up.) |

`{target}` is one of three, by the day so it never repeats two nights running: (Alright, floor {floor} tonight. If she
doesn't catch me and she stays happy, that's a perfect night!) · (Tonight's plan: dungeon floor {floor}. No getting caught,
and keep Jessie smiling.) · (Floor {floor}, a happy Jessie, and nobody the wiser. That's the dream.)

### Passing thoughts

| id | When | Page |
|---|---|---|
| `listen` | Her first sound after `clear` | (That's Jessie in the {room}. I can tell where she is by the sounds.) |
| `sleep` | 23:00, first Monday | (Eleven already. I can hit Sleep and call it a night. Either way, I'm done at one. Work tomorrow.) |
| `tired` | The first yawn | (I'm fading. Soon I'll start nodding off. Sleep is the only real fix.) |
| `late` | 01:00, Tuesday on | (Past one. Every hour I stay up now, I'll feel tomorrow. Dawn's at six.) |
| `witching` (rev 2) | 01:00 Friday | (The Witching Hour. The loot gets better now, but I'm burning through sleep fast.) |
| `comebed` (rev 3) | Her first "come to bed" | a gold Pointer on the pill, not a thought: 'Coming, babe' ends the night on her best morning. |
| `grace` | A wipe before the Gaoler's first kill | (We wiped. Nothing lost, though. We're still warming up.) |

## 5. What stays gold

Every Lesson and every Pointer that names a meter, a word or a button keeps the gold callout, the chime and the length
rule (night.md). Their words follow §3's never-list too.

## 6. As built (0.258.0): where the build differs from the spec, flagged for Paweł

- **No arrows** on `tonight`, `lie`, the `target` pages (Paweł) and `asleep` (its waking bar sits under the box itself,
  grid 8, 292, so there is no place for an arrow). The code still draws one beside a target clear of the box, for later.
- **Thursday's** `new_thu` plus the target page would be four pages: the target is its own stopping thought, as
  Tuesday's (the spec split Tuesday only).
- **`comebed`** is a gold Pointer on the Coming, babe pill again (Paweł, 0.261.0): a passing thought never shows over a
  visit, and her ask is one, so as a thought it never showed. It is a how, so a gold callout.
- **`grace`** says what the thrown-out still's own line already says.
- **The `mood` variant** says "At 0" where the spec said "At 100": the player's Mood counts down to 0.
- **A passing thought covers her panel's meters** for its 5 to 15 s.
