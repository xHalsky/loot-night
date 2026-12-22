# Jessie (who she is, the guardrails, and the fixes for the current build)

Copied from the project doc `claude/loot-night-her.md` in 0.231.0 (J1). The build's own file for her systems is `her.md` in this
folder, so this one is `jessie.md`. Status: section 0 is Paweł's (2026-12-09, three passes). Everything marked "my call" is for
Paweł's review. `claude/loot-night-decisions.md` wins over this. Her evenings, notes and week: `evenings.md`; her lines:
`jessie-lines.md`.

## 0. Paweł decided (2026-12-09)

- The game must not read as one-sided or negative about women. Edgy and cheeky in a funny way, never negative.
- She is eye candy, and also her own person: a personality, smart, likeable. She is never a "monster", even though the
  design makes her the threat.
- **Her name is Jessie** (locked). A fixed name, no name screen. The game and he use it where it makes sense (her panel
  instead of "Babe", and wherever it is more human). He can still call her "babe" sometimes.
- **The boys never give bad relationship tips and never show her in a bad light.** They tease him about how he handles
  the relationship and hides his gaming, but they like him and they like her. Mike's "tell her its a work trip" is cut.
- **Billy's "careful with her tonight, they mostly come at night" stays** (Paweł: it's cute). It is the one allowed
  exception to guardrail 5.
- **"Curfew" goes.**
- **The bath lean:** the redraw shows her enjoying her own moment, never a leering shot.
- **She knows about the lie only subtly in week one;** the ending confirms it (parked).
- **She knows he loves the game, but he has told her he is going to do some work** (Paweł, 2026-12-22, #552). She suspects and teases,
  and never says she knows. Neither of them talks as if tonight is a raid until she sees the game or he tells her. She may talk about
  him playing: Monday's opener and first hour (he promised one hour), a catch and a forgiven catch, the tease visits, the lap sit, the
  Raid night text (he asks her openly), the Eclipse's drop beat. General talk about his game is always fine ("I tried your game").
  Case against, given: his rude answers are a little less funny, and the lie is now said in the evening scenes too.
- **Glasses:** settled. Paweł's new caught placeholder has no glasses, so she wears none anywhere.

## 1. Why this is in the current phase

The gate needs testers outside the friend group to finish week one and ask for more. If women testers bounce off her,
week one fails the gate. So this is a playtest blocker for that half of the audience, not polish.

## 2. Who she is (the design chat's calls, for review)

- **Sharp.** Usually a step ahead of him. She sees through more than she says ("Mhm." at the turn is the model).
- **Warm.** She wants his company, not his obedience. Her requests are invitations, not orders.
- **Her own life.** Work she's good at, friends, a sister, her routines (yoga, her show, the bath, the sheet mask).
  Some of her lines are about her day, not about him.
- **Funny.** She gets the last word. Benchmark: "Fine. Enjoy your elves."
- **Her anger is earned.** He said one hour. Every time she's annoyed, the screen shows why.

## 3. The guardrails (rules for every future line, picture and system)

1. **The joke is on him.** His excuses, his obsession, his panic. Never her body, her intelligence, her emotions, or
   "nagging".
2. **She is never wrong to be upset**, and her reaction is in proportion to what he did.
3. **No warden, mom or nag coding.** No "curfew", "Okay, Mom", "the boss", "ball and chain", "permission". Chores are
   a light touch at most, never a pattern.
4. **She knows more than he thinks.** She is never the dupe.
5. **The boys are on both sides.** They tease him, they like her, they root for the two of them. They never advise
   lying, hiding from her or handling her, and never call her a threat or a monster in earnest. (Paweł's exception:
   Billy's "they mostly come at night", an affectionate joke.) Lance is her quiet ally.
6. **Rude answers land on him.** A rude pill makes him the jerk, not her the joke. Her reaction keeps her dignity.
7. **She shows, he never takes.** When she chooses to be seen (her photos, the tease, the lap sit, her outfits), the
   shot can be about how she looks. When the camera finds her without her knowing (the lean, the mirror), the shot is
   about what she's doing. **His daydreams are about him:** the joke is his distraction, she is a soft silhouette.
8. **The only monster is the zmora.** Caught faces are angry or exasperated anime, not horror.
9. **The game never endorses the lie.** He tells it (the premise); the writing treats it as a dumb thing he does, and
   the ending pays it off with honesty (parked).
10. **Her name in the UI, both in his mouth.** Every label, header and contact says Jessie. He uses her name when it
    matters (sincere, sweet, a promise) and "babe" in passing. She can call him babe.
11. **Never possessive, never in control of him** (Paweł, 2026-12-10). She wants time *with* him; she never owns,
    gives, allows, grants, bans or schedules his time. Her lines invite ("Then it's our time."), they never rule ("Then
    you're mine.", "One hour, that's it.", "You're not allowed."). Any limit in the game is **his own promise or plan**
    (he said one hour), so when she brings it up she is quoting him, not setting a rule. Jealousy of the game is played
    as teasing, never as a demand that he choose. Words that never describe her or come from her: *mine (about him),
    let you, allow, allowance, permission, curfew, grounded, not allowed, my rules, gave you, warden*. "The allowance"
    stays a design name only. `npx tsx test/thought.ts` lints every player string for this list and his (thoughts §3).
12. **The plug is her limit, not a punishment** (Paweł, 2026-12-10: it stays, it's funny). The words around it say she
    has had enough, and the screen has shown why (his doing). Never "you're done", "lights out" or anything parental.
    As built (0.258.0): the `mood` Pointer's variant reads "{cause} annoyed her. At 0 she's had enough and pulls the
    plug." (the spec said "At 100"; the player's Mood counts down to 0, so the build says 0: flagged), and the unplugged
    morning's summary "She'd had enough. The plug came out. No stars, and the cheaper half of your bag is gone." The
    other plug lines were swept and listed for Paweł (decisions log, T7 build notes), not rewritten.

**Tests (by eye, on every line about her):** Who's laughed at (him or the situation)? Would her best friend side with
him (if yes, rewrite)? Is there a reason on screen for how she acts? Does she get the last word when the moment is hers?
**Could her line be read as her deciding his time or owning him (if yes, rewrite)?**

**Testing with women:** don't prime them. After the end card, one open question: "What did you think of her?" Note what
they say about her unprompted.

## 4. Her name: Jessie

**Why fixed:** a player-chosen name makes her an avatar slot; a fixed name says she's someone. It costs no screen, no
typed text against the atlas, and the Steam page and trailer can use it.

**Checks it must pass:** "JESSIE" in capitals on her labels and "Jessie unsent a photo." on the phone fit at native size
(verified in 0.231.0: `test/scripts/jessie_stills.py`). Look-alike rule: two famous Jessies exist (an animated cowgirl, a
cartoon villain); never give her red hair in a braid, a cowboy hat or a uniform.

**Where her name replaces "Babe"** (built in 0.231.0): her panel's header; the phone's contact, her chat header and avatar
label; "Jessie unsent a photo."; the desk's text bubbles and banners; the caught window's, the cuddle window's and the
lean-in's name tabs; the scene frame's card (JESSIE) and dialogue tab; the opener's speaker; the feed's "[Phone] Jessie:".
Her window labels lose the word ("TOWEL!", "WINE?"). His pills keep "babe" where it's in passing ("Coming, babe"); her lines
that call him babe stay ("Babe? It's nine.", "Babe... come to bed.", "Baaabe.", the hall's "BABE?").

## 5. Line fixes in the current pools

**The boys** (as built in 0.231.0; see the CHANGELOG for done here, already done, not found):

| Where | Then | Now |
|---|---|---|
| Biomes §1, week one's end | Mike: tell her its a work trip | Gone since 0.217.1 ("dutch probably already thinking of new excuses"); Lance's "take her out saturday. then we raid." not added (flagged) |
| Tuesday 20:00 chat | Billy: no curfew tonight. play till you drop lol | Billy: no early night tonight. play till you drop lol |
| Tuesday 20:00 chat | Mike: hold your door open longer: you lean in and see what she's doing | Already gone |
| The replay's chat | Mike: tab out BEFORE she opens the door this time | Not in the build (the replay's Mike line is "dutch disconnected. just like that??") |
| C1b, away | Lance: he's gone quiet. she's winning. | Lance: he's gone quiet. good for him. |
| C4, absences | Lance: she's persistent. so are you. | Lance: mike misses you. so do i. a bit. (#551) |

Kept: Billy's "careful with her tonight, they mostly come at night" (Paweł), Lance's
"i know why you left.", "tell him i said hi.", "she can see you too. don't get weird".

**Her asides:** done in the asides build (`her-asides.md` §5 and As built).

## 6. The shower daydream

Keep it. It isn't spying: it's his mind wandering, so it passes guardrail 7 as long as the joke is on him. For the
redraw: frosted glass and steam, her a soft silhouette (hair up, a shoulder), no body detail; his side carries the joke
(a blush on the webcam, his hands slipping off the keys). Every picture of her: an adult woman.

## 7. Parked (behind the gate)

- 2026-12-09: the zmora gets her name or his pet name wrong in a text ("Jessica"): a tell.
- 2026-12-09: the good ending pays off the lie with honesty (he comes clean, or she shows she knew all along).
