# Changelog

One entry per build. Newest first. The design bible describes the current game; this file records how it got there.
Versions before 0.14.0 predate the repository (they exist only as published artifact versions and zips).

## 0.454.0 (2026-12-26)

**A step no longer asks for something he can't do** (Fixes #651, claude/loot-night-step-traps.md). A step that asks him to act stops the clock, and the clock is what ends a cooldown. So a step for a skill on cooldown froze the night.

- One check for every do step (`src/systems/stepacts.ts`), made of the action's own refusal test. Refused: no step, the game runs on, and the step opens if the action works while its moment lasts. It stops working: the step closes, not banked. Doing it always banks it.
- **The wind-up** never asks for Bash on a braced boss or on cooldown, nor for a hero changing places. Taunt or Ward end the step now (it was never banked before, so the next SMASH brought it back). The "Brace for it" line is gone: nothing to press means no step. The hero and his key are picked as it opens.
- **The full bag** (`hold`, 0.453.7): if he makes room while the drop still waits, the step comes then.
- More freezes found and closed by the same check. Replayed in Chrome on 0.453.7: any key step while a text was being sent (the skills, the headset, the cans, Tab, Goblin Fuel), the first drop on a full bag, the phone lying face down, the Shop with a call waiting. By the rules only: the portal under the Pilgrim's oath, her towel while his hands are busy, the front and back step in the middle of a swap. The whole table is on the Issue.
- `gear` is banked when the item replaces a worn one (it counted pieces). `cover` ends if the month is full before the third cell.
- Moved, not changed: the refusals are functions now (`castRefusal`, `canTakeDrop`, `altTabRefused`, `gKey`, `keysHeld`...), used by the action and by its step.
- New `test/stepacts.ts` (the whole registry: a do step without a check fails it) and `test/steptraps.py` (every case in Chrome and Firefox, then a real Monday Gaoler). On 0.453.7 the same test freezes 13 times, and the Gaoler's second SMASH stops the night.
- `test/tutweek.py`: Tuesday and Thursday wait for the second 20:00 thought (Fixes #652). `test/tutmonday.py` drags an item to another hero when the step says so.
- No new words, art, colours or numbers. Seeded sims byte for byte the same.

## 0.453.7 (2026-12-26)

**A rare drop on a full bag no longer freezes the first run** (the `hold` row of claude/loot-night-step-traps.md, found with #363; #651).

- The `hold` step ("Pick up the item before the bar runs out") pauses the game until the item is taken. With the bag full the pickup is refused, and the bag is under the step's dim, so nothing on screen got out of it. It waits now for a held drop there is room for; the full bag shows as it always did.
- New `test/holdfull.ts`. Seeded sims byte for byte the same.

## 0.453.6 (2026-12-26)

**The good bot's after-fight Flee works again** (Fixes #532). Test only.

- Its rule read `fleeLoss().worn`, gone since 0.358.0 (NaN, never true). Worn gear comes home on a Flee now, so only this floor's finds count.
- The bot was not without any flee: since 0.380.0 it flees when a fight turns (#531). This is the older rule, after a fight.
- Measured (good bot, seeds 1 to 12, Monday to Thursday, before and after): flees after a fight 0 and 23, at the turn 81 and 67; wipes a night 0.38 and 0.29; depth 6.75 and 6.88; stars 2.92 and 2.90; the Bellringer by Thursday 3 and 4 of 12. The idle bot is byte for byte the same. The scoreboard (`targets.py`) was not rerun.

## 0.453.5 (2026-12-26)

**Monday's hiding steps always come, and the 21:00 freeze is gone** (Fixes #363).

- Leaving Excel within 0.5 s of closing his thought about the lie: `cover` never opened, and with it `clear`, `listen` and the lean's steps were lost for the night.
- Leaving 0.5 to 2 s after it, or pressing Tab while `cover` was up: the step paused the game in the middle of the screen's switch, which runs in game time and takes every key and click. The night was frozen; the only ways out were a reload or Tutorials off in the pause menu.
- Now a step never pauses a switch (`tutScale`), `cover` never opens or stays in one, and if he left Excel before it, it comes on her guided first visit, once he has hidden, with `clear` after it. `back` is banked unshown: he did it himself.
- The phone still in his hand at 21:00 (Monday's photo teaches picking it up, nothing teaches putting it down): no thought opens over it, so `lie` was dropped, and `cover` and `back` with it. Excel opening puts the phone down now, and `lie` is asked again while he is in Excel.
- `steps` itself could be lost: a wipe's scene over her first visit hid the lesson, and the one safe visit was spent. The next one caught him untaught. Now she sets out only when the lesson can show (`TUT_GUIDED_HOLD_SEC`, 90 s at most), and if it still didn't, she comes again, just as safe.
- Nothing changes for a player who waits: lie, cover, back, steps, clear.
- New `test/turnsteps.ts` (the rules: five moments of leaving, a wipe's scene before and during her visit) and `test/turnsteps.py` (Chrome, the real Tab). Seeded sims byte for byte the same.

## 0.453.4 (2026-12-26)

**The PC is silent in the cuddle on the couch too** (#650, Paweł). It is out of the room like the massage and the bath, but was not on that list.

- Nothing from the PC while he is with her; it comes back as he sits down again. Her kiss at the end is heard.
- Sound only: the seeded sims are byte for byte the same.

## 0.453.3 (2026-12-26)

**Out of the room the PC is silent, and rubbing makes no sound** (#648).

- Paweł: no rubbing sound at all, in both massages and with the lotion. Her voice, the bottle, the cushion, the foam and the glass stay.
- Paweł: out of the room Age of Judgment is not heard: while he rubs her feet, in the bath with her wine, with the towel, in the waiting scenes and while he brings her something. Nothing from the PC is: the chimes, the desk's music and the wipe's slam neither. It fades out as he leaves and comes back with the desk's picture.
- The desk teases and the clasp keep the raid lower but heard, charging the phone changes nothing, and the boys' buzz on his phone stays.
- Sound only: the seeded sims are byte for byte the same.

## 0.453.2 (2026-12-26)

**The massage: a softer push, and her toes give too** (#647). At full strength the skin's push read as a bent picture, and only the soles had it.

- Paweł: the drag and the pinch at 35% on her soles, and at 60% on her toes. The shading under his thumb is as it was.
- Each toe has its own area, 0 at its drawn outline: only the toe under his thumb moves. In every pose where he can rub one, in the bedroom and in the bath, where they curl under him.
- View only: the seeded sims are byte for byte the same, and so are where the sore spots are and what tickles.

## 0.453.1 (2026-12-26)

**The massage: holding still hurts in under a second** (#646). Any drift counted as rubbing, so a pointer that wiggled one pixel never hurt her and freed a sore spot in 3.2 s.

- Holding in one place, however it wiggles: "Ow!" at 0.8 s (it was 1.7), and the spot stops filling. Getting somewhere, however slow, never hurts, and frees a spot as fast as before.
- What counts is where his pointer has been: more than 4 px from where it was within 0.25 s is rubbing.
- The tickles, "too fast", the 3.1 s a spot, the half-spot loss, her lines and the ring are as they were. Of the 16 recorded hands only the two "ow" ones changed.
- The seeded sims are the same: the bot always rubs in circles.

## 0.453.0 (2026-12-26)

**Time stands still in town, for her too** (#644). The clock stopped in town whatever window was in front, so Excel opened from there was free; and her visits and Mood ran on while it stood, so a player who only looked at the town was unplugged at 20:00.

- **The rule:** time stands still only while he looks at the town, and then for her too. In Excel, at the door and in the dungeon it runs. Nothing new starts, anything started finishes: he can't duck into town to dodge her.
- **Told:** the clock's digits go quieter while it stands. Its tooltip, the cathedral's and the `portal` step's record say when it runs. Gamble and Reroll show their minutes on the page.
- The playtest log keeps, per night, the seconds in town and the seconds in Excel opened from there.
- **Sims before and after:** the good bot, seeds 1 to 18, 3 nights each: depth 6.0 to 6.2, stars 2.96 to 2.98, visits 4.6 to 4.5, wipes 0.41 to 0.39, cash $184 to $167 (all inside the noise). A bot typing in Excel from town reaches 01:00 in 10.7 minutes and dawn in 21.3, with 9 to 12 visits.
- Not fixed here: what an evening of nothing but typing pays (#645).

## 0.452.0 (2026-12-26)

**The night's end in the morning's look, one question a screen** (#643). A sheet of numbers stood between two pictures of her, and both screens told the stars, the debt and the rewards.

- **The night's end: how did I do?** A small window with the three stars and why each came or not, the deepest floor and the run that was still going. In bed it comes in beside her: she stays asleep there from the bed scene, with no fade and no dark frame. With her Mood red it is the couch, at dawn or out cold the night sky.
- **The morning: what did I get?** The money, one line on sleep debt, and the photos for the stars. The chest's photo names its item. No star list, no best stars. The photos are never over her face; on the red morning a third one was.
- **Unplugged** has no night's end: the blackout, then its morning, which says what the plug took and asks the playtest's two questions.
- Enter, Space, Esc and the button all go on; a held key doesn't. A release build shows the sky, and a row for each reward whose photo it doesn't have.
- No rule, reward, debt or save changed: the sims are byte for byte the same.
- `test/plog.py` and `test/cliff.py` had failed since her plug picture waits for a press (0.417.0). Fixed.

## 0.451.2 (2026-12-25)

**The yellow morning has a new picture** (#642). The caption said "Back turned. Her phone is still lit.", but in the picture she faced him and the phone was dark.

- Paweł's picture: asleep on her front in the plum camisole, one strap slipped, a small pout, her phone still lit beside her. In 48 colours of its own, because her panel's few killed the glow.
- The caption: "She fell asleep waiting. Her phone is still lit."
- When it shows, the summary, the stars, the photos and the other mornings are as they were. A release build has none of the picture and shows the code-drawn morning.
- View only: the sims are byte for byte the same.

## 0.451.1 (2026-12-25)

**The login is done on the keyboard** (#641). The Age of Judgment login had a pointer of its own that clicked the fields and the button, next to the player's.

- It is gone. He types "dutch", Tab, the password, Enter. The Account field has the caret as the panel lands; the caret holds still while he types and blinks when he pauses.
- Tab and Enter have a key's sound, the three mouse clicks are out, the password is typed a little slower.
- The login is as long as it was, still not interactive, and the boys' chat, the theme and the rest of the launch did not move.
- `test/login.py`: every key sound lands on what it does, on the first Monday and on a later night.
- View and sound only: the sims are byte for byte the same.

## 0.451.0 (2026-12-25)

**The tank top at the door** (#594). After yoga or the sheet mask, and when he woke her, she stood at the door in the white tee, then was in the black tank top in the caught picture.

- Paweł's picture: arms crossed, not buying it. On a check or a chat after those three she wears it at the door, in the caught picture and walking away.
- Every other reason to come keeps its own outfit. A snack, a cuddle and the tease stay as they were, as with the pink top.
- An AI placeholder like the others: a release build has none of it and shows the code-drawn her.
- View only: no rule, line, sound or price changed, and the sims are byte for byte the same.

## 0.450.4 (2026-12-25)

**Her pink glow is on the grid** (#360). When she leans into his face, the warm pink round her was a smooth browser gradient, finer than the game's pixels.

- It is drawn on the 640 x 360 grid now, in small steps mixed by a pattern. The same place, size, colour and strength. At x2 and x3 every grid pixel is one flat block (70,000 were not).
- `test/herbatch3.py` checks the whole screen, the glow included. Chrome and Firefox.
- View only: the sims are byte for byte the same.

## 0.450.3 (2026-12-25)

**Her tease at full Goodwill** (#540). Look at her with the bar full and she blows her kiss all the same, but the tag and her line claimed "+12" that never went anywhere.

- The look counts only what the bar took. With the bar full the tag says "full" while he looks, and the feed says "She blows you a kiss." with no number.
- Nearly full: from 97 the tag goes to "+3", then "full", and the feed says "Goodwill +3."
- The same for come to bed, and for the drop beat on Sunday, whose tag had the same fault.
- Goodwill itself, how long he looks, the sounds and her words are unchanged: the sims are byte for byte the same.

## 0.450.2 (2026-12-25)

**The week strip shows the stars he got** (#539). In her evening scenes the calendar's three stars under each day were always empty, because the save kept only the best grade ever.

- Each cell shows that night's own stars, for the week he is in. It is written when a night passes and saved.
- An unplugged night writes nothing, its passed replay does. Week two starts empty, and so does a save from before this version.
- How stars are earned is unchanged: the sims are byte for byte the same. New `test/weekstars.ts`.

## 0.450.1 (2026-12-25)

**The item tooltip says "Power 42"** (#599). The old tooltip box asked the pixel font for a diamond it doesn't have, so a placeholder box was drawn before the number.

- "Power N" in both of its lines, "Power ?" while the item is unidentified. The diamond on the cards stays: it is drawn, not text.
- New `test/itemtips.ts`: 235 tooltips (every slot, rarity, special, legendary, set, a map, the feather, the shard) have every character in their face.
- Words only: the sims are byte for byte the same.

## 0.450.0 (2026-12-25)

**The lotion** (#636). The third scene that waits for a night, from the dev panel only.

- Hold to squeeze and draw anything on her back. The bottle's level is all he has, and it never covers her whole back. She knows what he drew, whatever it was.
- Empty, or once he stops, he rubs it in. Her lines never stop his hands.
- Then "Back to work, mister", with slippery hands: his pointer slides past the button.
- The glow on her skin is soft, with a few pale highlights, in the picture's own colours. No bands.
- Seven AI placeholders. None of it is in a release build. The standard sims are byte for byte the same.

## 0.449.0 (2026-12-25)

**The tights** (#635). The second scene that waits for a night, from the dev panel only.

- Hold her toes and pull, any way he likes. They stick at her knees and at her heels until he really pulls.
- Let go and they snap back in his face, and she laughs at him. The last pull throws him over.
- Then her toes are free, and she lets him see it.
- The stretched cloth is worked out per grid pixel, so it shows no steps in any direction and needs no baked frames.
- Nine AI placeholders. None of it is in a release build. The standard sims are byte for byte the same.

## 0.448.0 (2026-12-25)

**Take my picture** (#634). The first of three scenes that wait for a night: only the dev panel starts it (Real life, "Waiting for a night"). No night, no pay, nothing saved.

- His mouse is a phone. She answers what is really in the frame: the lamp, her knees, half a face. A good one warms her up to the next pose.
- "My turn!" Then his own shots come up as polaroids, and the last one is him, as the webcam shows him, his mouth open.
- Left alone it ends by itself. Esc goes back to the raid.
- Four AI placeholders. A release build has no trace of the scene: not its code, its words, its pictures or its sounds.
- The standard sims are byte for byte the same.

## 0.447.0 (2026-12-25)

**Sunday: she gets ready for their night** (#633). On the Eclipse's Sunday with the towel her bath is short and early, so in the Eclipse she had nothing that kept her from his door.

- Once the Eclipse runs, the next thing she does is the mirror: brushing her hair, the cream, the bun. It lasts as long as her bath used to (120 to 150 s), on its own pictures and sounds. He can see it in the lean.
- Like the bath: no tease meanwhile, and a loud card doesn't bring her to check. A full Noise bar still does. No bedtime text about it.
- Her sheet mask or mirror before bed on Sunday stays as it was.
- Good bot, 16 seeded weeks. Sunday without the towel scene -> with it: visits 11.4 -> 11.4 (15.2 in 0.445.0), stars 2.50 -> 2.56, depth 11.1 -> 11.2, no catches. Monday to Saturday: the same.
- The standard sims are byte for byte the same.

## 0.446.0 (2026-12-25)

**"Unhook me?"** (#631). Friday has a desk tease of its own, by the rules of the other three: from 20:20, once a save, her Mood 10 better, nothing lost by leaving.

- She sits down between him and the raid. Two hooks: hold the clasp, push it in, then lift. Letting go early snaps it back. The first hook always catches again, once.
- It lands on his face. By the time he has pulled it off she is in his T-shirt. "Too slow."
- Nobody gets stuck: she offers a tutorial, then does it herself.
- Thirteen AI placeholders. A release has none of them, and no desk tease on Friday.
- Dev panel, Real life, "The big teases": Friday, the clasp.
- Good bot, 8 seeded weeks before and after. Monday to Thursday byte for byte the same. Friday: visits 5.9 -> 6.0, depth 9.5 -> 9.5, wipes 0.1 -> 0.1, Mood 8.1 -> 7.0 (lower is better), no catches.
- Idle bot, 12 seeded Fridays: visits 4.3 -> 4.7, caught 0.9 -> 1.3, depth 2.2 -> 2.2, wipes 8.2 -> 8.1, Mood 92 -> 79. She undoes it herself and it pays the same, so her Mood lasts longer, and so does the night.

## 0.445.0 (2026-12-25)

**The towel comes in the weekend** (#630). It takes the place of the save's first towel request, once a save.

- At the end of the first weekend bath in which he hasn't finished the massage: Sunday's if he did it on Saturday, else Saturday's. A bath with a finished massage has no towel request at all.
- On Sunday she has that bath before the Eclipse, never in it.
- She asks through the door as before, one answer, and his answer starts the scene. No 10 s away card.
- It pays the towel's Goodwill, given or teased. Ignored it costs what it did, and she asks again at the next such bath. The same if the party falls first, and that costs nothing.
- If he ignored the wine on Saturday she gets it herself, as before, and goes back into the water. So the towel still comes that night, and Sunday stays free for the massage's second try.
- Done, it is in the save at once: a reload doesn't bring it back.
- After the splash he drips in the webcam for a while.
- Before the Eclipse the bedroom massage she still wants comes before a look at his door.
- Good bot, 16 seeded weeks before and after, the massage done on Saturday (12 for the seconds away). Saturday: the same. Sunday: visits 11.3 -> 15.2, depth 10.9 -> 10.4, stars 2.6 -> 2.3, 29 -> 52 s away from the raid, no catches. The visits are not the scene's: her bath used to fall in the Eclipse and keep her from his door for two minutes.
- 8 weeks with the wine ignored: the scene on Saturday in all 8. Saturday's visits 12.5 -> 11.8, Sunday's 10.6 -> 10.5.
- The standard sims are byte for byte the same.

## 0.444.0 (2026-12-25)

**The towel: she comes up out of the foam for it** (#629). The scene with both its endings, from the dev panel. No rule of the night changes: seeded sims byte for byte the same.

- Hold the towel and give it to her, or pull it away. Once, and she is half out of the foam: "Seriously?" Twice, and she has it in one fist and pulls him in, foam, water and all.
- Both ways end on her, from her legs up to her face. Dry: "Eyes up here." Wet: "Nice try."
- Left alone, only clicking, or by Esc: everyone gets out.
- Seven AI placeholders. A release has none of them and keeps the towel as it was.
- Dev panel, Real life: "The towel", from the start or straight to either ending.

## 0.443.0 (2026-12-25)

**The hallway in the crack is the flat one, and so is a release's doorway** (#612; the design chat's patch).

- **The webcam's crack shows the same wall as the open doorway:** the poster, the bedroom, the pink runner. The old long corridor is gone from the game.
- **Walking by, she is on the runner and bigger** (118 px, was 79): the wall is two metres off, not a corridor's length. At your door nothing moved.
- The crack opens from the right, so it no longer reaches the kitchen, the living room or the bath. Her small kitchen pictures, the TV's flicker and the steam in it are gone: you hear her, and the lean finds her. Awake in the bedroom, her light still shows.
- **A release draws the same wall in code** behind her and in the crack.
- New: `tools/art/her_hall_far.py`, `test/scripts/crack_stills.py`. Removed: `tools/art/her_kitchen_far.py`. Seeded sims byte for byte the same.

## 0.442.0 (2026-12-25)

**The night ends in bed with her** (#626). Which scene plays depends on when he comes, and coming to bed pays.

- **With her** (until 00:30, at the weekend 01:30): the next night she doesn't come to his door before 21:00. Her text at 20:00 and a "Quiet evening" icon say so.
- **Late** (until 03:00): half the sleep debt of the night, rounded up. The spec's start value was none, but then a bot in bed at 02:00 every night had no debt all week, so this is the spec's own fallback.
- **Very late:** the scene, no pay. Red Mood, unplugged, dawn and out cold at the desk: as before. "Coming, babe" counts whatever her Mood.
- **The morning after** the first two: asleep on his chest, two lines of hers, then the summary.
- The visit a night's step waits for keeps its turn and comes after 21:00. The big desk tease waits till 21:00, and the massage behind it 40 minutes longer.
- Her panel no longer says she is on her way while nobody comes (#627).
- Dev panel, "End the night on her morning": to bed at 00:20, 02:00 and 04:00 for real.
- Good bot, 12 seeded weeks, a night on average, before and after. In bed in time every night: visits 6.98 -> 6.33 (-9%; Tuesday 3.8 -> 2.4), depth 8.6 -> 8.4, stars 2.88 -> 2.83. In bed at 02:00: sleep debt 12.4 -> 7.3, visits 7.98 -> 8.07, depth 9.6 -> 9.1, stars 2.81 -> 2.73. At 04:00: nothing moves. No catches in any.
- The standard sims: single nights byte for byte the same; in the 3-night good run only the debt (3 -> 2) and what follows from it. `NOBED=1`: all the same.

## 0.441.0 (2026-12-25)

**A save keeps what it should** (#628). Closing the game and pressing Continue forgot these; now they are saved.

- The boss relics won, and a relic choice still waiting.
- Which desk teases, fakeouts and weekday photos have already come (each comes once a save).
- The foot massages: finished ones, and why she is still waiting for one (#624).
- `test/savekeys.ts` fails on any new field that is neither saved nor listed as left out on purpose.
- Seeded sims byte for byte the same.

## 0.440.0 (2026-12-25)

**The bed ladder's scenes** (#625), from the dev panel's Real life tab ("Going to bed"). The night doesn't end in them yet (#626).

- With her: he brushes the hair off her face, "Hi.", the lamp, a kiss. Late: he fights her for the duvet. Very late: she mumbles. The morning after: asleep on his chest, two lines.
- The cloth bends per pixel in the picture's own 48 colours, about 3 ms a frame; no baked frames needed.
- Nobody gets stuck: left alone, she goes on by herself. A click moves her on, Esc ends it.
- 9 AI placeholder pictures, placeholder sounds. A release without them shows no scene.
- Seeded sims byte for byte the same.

## 0.439.0 (2026-12-25)

**The massages come back** (#624). **Paweł decided:** an ignored or missed foot massage comes again a night or two later, and her first line says why.

- Each is over only once he has finished it. Four reasons, each with its own line at the desk and in her room: he ignored her, he left early, his party fell, or her moment never came.
- Ignored or left: two nights later. The party fell or missed: the next night. From the second time on, and for the bath, always the next night.
- One massage a night, the bath first. On the Eclipse's Sunday she asks before it, 20:15 to 21:05.
- Good bot, 12 seeded weeks, each first ask ignored: the bedroom done on Thursday, the bath on Sunday, in all 12. Both ignored twice: the bedroom on Friday in all 12, the bath not within week one.
- A player who says yes the first time sees nothing new: the standard sims are byte for byte those of 0.438.0.
- A save where 0.438.0 had already spent a massage gets it back.

## 0.438.0 (2026-12-25)

**The massages come in the week** (#623). Tuesday the bedroom, Saturday the wine and the bath.

- Tuesday, 21:45 to 23:00, in a normal fight, at least 20 game minutes after the stolen mouse: "Babe? My feet are dying. Those heels." One answer: "Coming."
- Saturday, near the start of her first bath: "Babe, bring my wine?", then his hands. The bath waits for him. The towel comes at its end as before. This brings the wine back to week one.
- Never in a boss fight, a held rare drop, a step, a visit, the phone, Excel or Goblin Fuel: it comes at the next moment that fits.
- Finished, it pays Mood 10 and 60 minutes of the game's clock without a visit (about 2 real minutes). After the bedroom she sleeps through them. The glass pays the wine's Goodwill.
- Ignored on Tuesday, left early or the party down: nothing lost. Each is once a save.
- **Paweł decided (2026-12-25):** 60 quiet minutes on both nights, over the build's proposal of 30 on Tuesday. Playtests will tell.
- Whole seeded weeks, before and after. Good bot, 24 weeks: Tuesday visits 5.79 -> 4.33 (-25.2%), wipes 0.38 -> 0.29, depth 5.4 -> 5.6; Saturday visits 10.21 -> 8.67 (-15%), wipes 0.08 -> 0, depth 12.0 -> 10.9. Distracted bot, 12 weeks: Tuesday 5.67 -> 4.17 (-26%), Saturday 9.75 -> 9.75. No catches in any.
- The standard sims (good and idle, seeds 1 to 3): the single nights byte for byte the same. In the 3-night runs only Tuesday on moves. With `NORUB=1` all of them are the same.

## 0.437.0 (2026-12-24)

**The wine and the bath** (#622), on the massage's code, from the dev panel's Real life tab. Not in the week yet (#623).

- "Babe, bring my wine?", one answer, she holds the glass, then her foot out of the foam.
- One foot, three sore spots, toes that curl in waves, the long stretch, foam in his face.
- The wine can't be skipped once he stands there: Esc gives it to her too.
- 22 AI placeholder pictures. A release without them keeps the wine as it was.
- The foam and the cushion are drawn in each picture's own colours.
- Seeded sims byte for byte the same.

## 0.436.0 (2026-12-24)

**The foot massage in the bedroom** (#621), from the dev panel's Real life tab. Not in the week yet (#623).

- The approved prototype in the game: she asks, the way in, three hidden sore spots, the ring pointer, the dent, "Ow!", the tickles, the cushion, the long stretch, asleep, "dutch??".
- Played with the prototype's own recorded hands, the rules give the same poses, faces and lines at the same moments (`test/massage.ts`).
- 25 AI placeholder pictures, 48 colours a set. A release without them skips the scene.
- Placeholder sounds: her voice comes from her murmur's own synth; the cushion is a CC0 recording.
- Leaving, being left alone or a fallen party costs nothing.
- Seeded sims byte for byte the same.

## 0.435.1 (2026-12-24)

**She comes home to black beat A** (#615, Paweł's pick by ear).

- A new game plays A: one real take of a key, a lock and a door. It was B. Same length, so nothing after it moves.
- B and C stay in the dev panel's Real life tab.
- Paweł also approved the theme's later start (0.434.0).
- Seeded sims untouched: only the first Monday's opener reads this number.

## 0.435.0 (2026-12-24)

**A desktop you can click** (#619). The first Monday only. All the design chat's calls, for Paweł's review.

- **The desktop waits for the player.** One click on Age of Judgment starts it, with the double click's sound. After 4 s with nothing opened the icon blinks gold, and Space starts it too.
- **Four joke icons**, one small Windows 98 window: Recycle Bin, Work Stuff, anniversary.txt, Sales Report.xls. One at a time, closed by its X or Esc; the report has one button, No. Excel still arrives with the lie.
- Age of Judgment starts with a joke window open.
- **Billy:** "yo. realm's up" (was "yo. i'm here"). **Mike's** "launching. never skipping this intro" comes at the click.
- The taskbar has no game button until the game runs. The icons and the window are in the desk's colours; the wallpaper keeps its teal.
- The alt-tab's desktop is the same one, so it has the same five icons (My Computer and Old Report.xls are gone).
- A player who has seen the launch goes from the click to the login.
- Checks: `test/launch.ts`, `test/desktop.py`. Seeded sims byte for byte the same.

## 0.434.0 (2026-12-24)

**The first boot is shorter** (#618).

- **The DOS lines and Halsky Labs are out of the launch** (Paweł took out the DOS lines and one of the two logos; which one was the design chat's call: Halsky Labs already opens the title screen). From the desktop it goes to
  Procrastination Studios, out of the black. Then the title, the login and the load as they were.
- **The theme now starts with Procrastination Studios:** it picks up at its offset over 0.5 s, by the launch's own skip rule.
- The first boot with no input is about 22 s, from 28. Clicked through, about 8 s, from 11.
- Mike's, Lance's and Billy's bubbles land during Procrastination Studios, never two within 1.6 s.
- Nine sounds nobody hears any more are out of the build.
- Seeded sims byte for byte the same.

## 0.433.0 (2026-12-24)

**The den** (#617; `docs/design/intro.md`).

- **Between the couch and the desk:** his room from the doorway, the PC glowing like a promised land. Beams, a halo over the chair, dust, sparkles climbing with the harp, a white feather that lands on the seat and blows away. All of the
  light is drawn in code, to match the mock Paweł approved. No words.
- His harp and his choir, then only the PC's fan, which goes on at the desk until the game makes its first sound.
- It waits, dark, for a click, Space or Enter. A press works at any moment.
- **The harp's and the choir's licences are unconfirmed:** a release build now refuses them, as it refuses AI art.
- New: `test/den.ts`, `test/den.py`. Seeded sims byte for byte the same.

## 0.432.0 (2026-12-24)

**The intro: she comes home** (#615; `docs/design/intro.md`).

- **A new game no longer opens on the zip.** First a black beat that is only heard: keys, the front door, her bag, one heel on the wood, "Babe? I'm home." Then the hallway, her last shoe. She stands up, her coat sliding: "Help me out of
  this dress?" Then the bedroom, one line, and the zip as built. The order and both pictures are Paweł's.
- The old line "Unzip me? I've been in this thing since eight." is split in two between the hallway and the bedroom.
- **Real CC0 recordings,** each with its source and licence in `tools/sfx/intro/SOURCES.md`. Nothing synthesised. Three versions of the black beat in the dev panel's Real life tab; a new game plays B.
- About 18 s from New game to the zipper's blink at reading pace, 6 s for someone clicking through.
- **The zip's clack is CC0** ("Clicking and Clacking" by imnotdubMass, freesound 679982): nothing in the way of shipping it.
- New: `test/intro.ts`, `test/intro.py`. Seeded sims byte for byte the same.

## 0.431.1 (2026-12-24)

**His fingertip in the cuddle** (#616). One fingertip of his hand on her hip had kept its skin colour. Paweł sent the four pictures fixed; they are swapped in, baked the same way. Seeded sims byte for byte the same.

## 0.431.0 (2026-12-24)

**Her couch and cuddle pictures redone** (#613; `docs/design/couch-v2.md`).

- **She read as too young on the old couch, so those pictures are out** (Paweł's decision). His new ones are in exactly as sent: seven faces for Monday's opener and every evening, and the cuddle break's four. `couch_default` also plays neutral.
- **Her card's portrait** is its own 40 x 40 picture now, cut from the new default and scaled down.
- **In the cuddle he is a black shape up to his chin,** as in his dark room, and she never looks into the camera.
- One set of 48 colours for the couch and one for the cuddle: her blush, the lamp and his fingers on her tee hold, so no picture needs its own. Outside her head all the couch faces are the same pixels, so the 0.3 s dissolve changes only her face (my call: the faces' files differ there by JPEG noise only).
- `couch_eyes_closed` has no line yet: its source is in `tools/art/couch_src/`, not in the game.
- The eight old couch pictures are removed. A release build carries none of the new ones.
- New: `tools/art/couch_pass.py`. Seeded sims byte for byte the same.

## 0.430.0 (2026-12-24)

**The flat's new plan, the lean's minimap, the hallway across from his door** (#611; the design chat's patch, `docs/design/flat-plan.md`).

- **The plan on his wall matches the flat lean:** out of his door, left to right, living room, kitchen, a piece of wall, bedroom, bathroom. The sheet's note is new. His eyes flick left for the kitchen.
- **The same plan is a minimap in the lean's lower right corner,** with a cone for what the slit shows. It replaces the strip of four cells. It never shows her, nor hints where she is.
- **The hallway behind her** is the wall across from his door, Paweł's picture, at the door and behind all eight caught pictures. There the bedroom stands open, as in the corridor. Her cutouts are the same pixels in the same place.
- My call: the poster is painted out behind the caught pictures. Her head hid all but a corner of its black frame, a dark square in her hair.
- The narrow crack and a release's doorway still draw the old hallway: #612, not built.
- New: `test/plan.ts`. Seeded sims byte for byte the same.

## 0.429.0 (2026-12-24)

**The zip clacks with Paweł's own sound, and three new photo previews** (#606, #609).

- **Every step of the zip is his `clack.mp3`** (his decision, 15:09). It is a small tick and a clack 46 ms later: a step on its own plays the whole of it; when the pull runs, the steps come closer together than that, so they are the clack
  alone (my call). The pitch climbs on the way down as before. The catch and the stop are the same clack, lower. The three clicks of 0.428.0 are out, and so is the choice in the dev panel.
  **Before it ships:** the source and licence of `clack.mp3`, from Paweł.
- **Three photo previews in her chat are Paweł's crops:** the mirror photo (her mouth, the open collar, her bare shoulder), reading in bed (her legs, her shorts, her stomach) and the goodnight with his pillow (her mouth, her shoulder, the
  camisole's lace). The bubble is 74 x 54, wider and lower than his cut-outs, so each is centred on his. The other previews stay.
- Seeded sims byte for byte the same.

## 0.428.0 (2026-12-24)

**The zip's last picture, and a click for every step** (#608, #606).

- **The last picture is Paweł's `zip_open_zoomed_out_safe`** (his decision, 14:25), whole and untouched: the dress open below her hips, one strap slipped, black briefs that cover her. The zip runs 39 rows further
  down than in 0.426.0. It catches at her waist as before, her strap slips on the next pull, and then the picture under it is the real one; only its two rows of teeth stand closer together, so that they meet at the pull.
  `ZIP_LAST` 0 still makes her waist the end, if testers find it too much.
- **Every step is a click** (Paweł: "None of the zip sounds right, it needs to be more of a *click*"). The clacks with a thump under them are out. Each new one is over in 15 to 25 ms, from real CC0 recordings (VCSL's ratchet, claves
  and wood click, Kenney's metal click). Three to pick from in the dev panel: A ratchet (the default, my call), B pen, C switch. The pitch still climbs on the way down. The stop is a press stud going home.
- 32 steps over the longer way (they were 24), so a step is as long as before. Two clicks never land closer than 24 ms, so one slow frame doesn't bunch them.
- The new fan service rule (Paweł, 14:22) is in `CLAUDE.md` and the design bible (docs only, its own commit).
- Checked: `test/zip.ts`, `test/zip.py` at x2 and x3; every picture 1:1 in its own colours. Seeded sims byte for byte the same.

## 0.427.1 (2026-12-24)

- **The come to bed step no longer stops the night** (Fixes #610): the game runs under it and she stays lit beside the answer, so looking at her, waiting or "Coming, babe" all end it. Before, only the answer did, and it ends the night.

## 0.427.0 (2026-12-24)

- **Eight new photos of hers** (Fixes #609; `claude/loot-night-selfies-v2.md`): the four from the couch (her own view down her legs to the TV, one a TV stage), the mirror in his blue shirt, reading upside down, the yoga selfie in place of the
  headstand, and a goodnight photo with his pillow on Friday to Sunday. Only the pictures and their bubble crops change; every text, moment and price is as it was.
- Each has its own 48 colours: with 24 the wine turned brown and her blush went.
- The duvet photo of 0.423.1 stays for her late "its cold" texts. Dev panel: "Friday on: goodnight".
- Seeded sims byte for byte the same.

## 0.426.0 (2026-12-24)

- **The zip, further back** (#608; `claude/loot-night-big-teases.md` §6f): three pictures in Paweł's wider room. It catches at her waist ("Careful.") and stays there; on the next pull her strap slips off and the zip runs on to its end.
  `T.ZIP_LAST` 0 ends it at her waist.
- **Not built:** the handoff's last picture, with the dress open over her bare bottom. In its place Paweł's own open picture of 12:27 set into the wide room, the dress closed over her hips.
- **The step's CLACK** (#606): three new ones to pick from, all from real CC0 recordings, hard and short: A latch (the default), B block, C bolt. Dev panel buttons. The click cut from his zipper and its built ring are gone, his file too.
- 24 steps on the shorter way. Seeded sims byte for byte the same.

## 0.425.1 (2026-12-24)

- The desk teases' closer framings cut instead of dissolving: the dissolve showed two of her faces at once.
- The answer's tooltip goes with the answer when she smiles at come to bed.

## 0.425.0 (2026-12-24)

- **Come to bed fills the screen** (Fixes #603; `claude/loot-night-big-teases.md` §6e): once he has looked at her for 1.5 s, she is there in bed, the duvet held open, with her question and "Coming, babe" on the picture. A press beside it or Esc goes back to
  the raid. The visit's rules are as they were; the look only waits 5 s under the picture, and pays nothing extra for it.
- Dev panel: "Friday: come to bed".
- Seeded sims byte for byte the same.
- Found: the `comebed` step stops the game until he ends the night (#610, not fixed here).

## 0.424.0 (2026-12-24)

- **She comes to his desk, Tuesday to Thursday** (Fixes #602; `claude/loot-night-big-teases.md` §6e). Once a save each, from 20:20, in the middle of a normal fight, over the whole screen while the raid runs on under her, lower. Tuesday she has his
  mouse and he pulls it back three times; Wednesday he holds still while she leans in; Thursday he holds his hand on her knee. All the way: her last word and her Mood 10 better. Broken off or left alone: the raid at once, nothing lost.
- While she is there: no visit, no Noise, no phone, no dog, and drops wait on the floor. The skill keys and Space work, Esc and Tab break it off.
- Dev panel, Real life tab: a button for each.
- Sims, seeds 1 to 3: single nights (Mondays) byte for byte the same. 10 seeds of 5 nights, off and on: good depth 8.93 and 8.95, wipes 0.23 and 0.20 a night, no catches, her Mood at the end 4.8 and 3.5 (lower is better), visits 6.7 and 6.8;
  idle depth 2.75 and 2.73, catches 3.95 and 3.95.

## 0.423.1 (2026-12-24)

- **A new duvet photo** (Fixes #609): Paweł's picture, on her side in the grey tee, for her goodnights from Friday to Sunday and her late "its cold" texts. The bubble shows her face.

## 0.423.0 (2026-12-24)

- **The zip opens to the small of her back** (Fixes #608): Paweł's new open picture. The way is a third longer, the opening is a clean V that fills out as the pull goes down, and at the stop the strap slips off her shoulder.
- **A clack for every step of the zip** (Fixes #606): 32 steps, one metallic clack each, the pitch climbing an octave on the way down, so little pulls and one fast pull both sound right. The catch is a dull double, the stop
  a heavy one that rings out. The click is cut from the zipper Paweł sent. The recorded pulls of 0.422.0 and their files are gone.
- Her back's soft shine no longer breaks into near-white specks.
- Dev panel: "Monday: the zip", and the same with the pitch falling.

## 0.422.0 (2026-12-24)

- **Monday's zip sounds like a zipper** (#606): real CC0 zippers played whole, no more cut into pieces. Two versions for Paweł's ear: A, real tugs one after another while the hand moves; B, a jacket's pull whose
  tone rises and falls with the hand (`T.ZIP_SOUND`; A by default). Buttons for both in the dev panel's Real life tab. The catch and the stop are real clicks too.
- **The full-screen scenes wear the couch scene's frame** (Fixes #607): the stitched border, the heart crest, the place's plate, padding round it, no cards. The zip and the tee are baked again at 606 x 330, still 1:1.
- The bake reads the zip's end from the open picture, ready for the lower one (#608).

## 0.421.2 (2026-12-24)

- **The phone step opens her chat** (Fixes #605): the click it asks for opened the newest chat, so the boys writing after her hid her photo. While the step is up the phone opens on Jessie.

## 0.421.1 (2026-12-24)

- **His thought about her goodnight photo can be read** (Fixes #604): its box was drawn under the photo's window. Now it sits in front, at the photo's foot, and the photo stays lit while the rest dims.

## 0.421.0 (2026-12-24)

- **Monday's goodnight photo always comes** (Fixes #601; `claude/loot-night-big-teases.md` §4). Every Monday she goes to bed she sends the new photo, whatever her Mood: "Your side's cold.", or with her Mood red
  "Still mad. Your side's cold anyway." It never unsends. A replayed Monday sends it again. The bubble's crop is her face, one shoulder and its strap.
- The other nights she goes to bed keep "night night" and the duvet selfie: the spec speaks of Mondays only.
- `test/bedtime.py` runs with her Mood green at x2 and red at x3. Seeded sims byte for byte the same (the bots don't open photos).

## 0.420.0 (2026-12-24)

- **The game opens on the zip** (Fixes #600; `claude/loot-night-big-teases.md` §4). After New game, before the couch: "Unzip me? I've been in this thing since eight." The pull blinks gold, he drags it down, it
  catches once halfway ("Careful.") and she stops it at her waist. Then the tee, "Stop staring. Couch.", and the opener as it was. No timer. A click on the pull, Space or Enter moves it a notch.
- The two pictures are drawn pixel by pixel into one another, 1:1 in their own 48 colours; the edges are the open picture's own teeth. They are AI placeholders: a release skips the scene.
- The sound is one real zipper (RutgerMuller on Freesound, CC0) that follows the hand.
- Banked with the opener; Skip intro and the bots skip it. The dev panel's Real life tab has a button for it.
- New `test/zip.ts`, `test/zip.py`, `test/scripts/zip_clip.py`, `docs/design/big-teases.md`. Seeded sims byte for byte the same.

## 0.419.2 (2026-12-24)

- **RESUME works in the middle of the switch to Excel** (Fixes #598): Esc within the 1.5 s of an alt-tab opened the pause, and then no click did anything, only Esc got out. It was in 0.416.0 already. Found by
  `test/monkey.py`, which now names the switch and the step when it gets stuck. New `test/pausemenu.py`.

## 0.419.1 (2026-12-24)

- **A pause can always be left** (Fixes #597): with the game paused over her caught picture or the plug's blackout, RESUME and Esc did nothing (since 0.417.0). No key or click gets a player there. While paused, the pause menu gets every key and click.
- `test/leancost.py`: her spotted door line is read on a believed visit (a catch moves her words to her picture since 0.417.0).

## 0.419.0 (2026-12-24)

- **Seen at the door while she is in the hallway costs her visit, nothing else** (Fixes #593; `claude/loot-night-caught-visits.md` §2a, approved by Paweł). It cost Mood +8, often twice, and Flow, and she was
  in after 1.3 s, before the 1.5 s switch to Excel could end. Now she comes to check, with the hallway's normal warning (3 s from afar), so Tab pressed at once passes. Mood in all for one mistake with the game up: 31 before,
  15 now (one catch); with Tab at once: 31 before, the usual 5 off for a clean check now.
- That visit is always a check: she no longer shouts "What are you doing?!" and then brings a snack. The goodnight and the Eclipse's visits stay what they are.
- Found in the same code and fixed: holding the door while she calls for a tease made the tease vanish.
- Seeded sims byte for byte the same (those bots never hold the door). Six seeded 3-night runs of the careless lean bot, before and after: caught 0.06 and 0.00 a night, Mood 4.7 and 2.4, visits 8.7 and 8.7,
  depth 4.9 and 4.8.

## 0.418.1 (2026-12-24)

- **Nine sound levels were never read** (Fixes #595): they sat behind a comment in `src/data/sounds.ts`, so those cues played at the default 0.5. Read now: the hair dryer 0.45, the Souls, list, and respec cues 0.4,
  the skill tree 0.45 (1 to 2 dB quieter); the shower, the kettle's click and the build cue were 0.5 anyway. The kettle's full boil stays at 0.5, not its old 0.4: at 0.4 it was quieter than the stage before it, and
  the boil getting louder tells how long is left. New `test/mix.ts`. Seeded sims byte for byte the same.

## 0.418.0 (2026-12-24)

- **She bursts in** (Fixes #596; spec `claude/loot-night-caught-visits.md` §7g): on a catch the door hits the wall as her picture lands, bounces, and creaks back while she stares (`cg_burst`, Paweł's pick).
  When he goes back to the game while she already stands there, and for the cables picture, the same weight without a door (`cg_turn`). CC0 recordings only. The old chord stays where it was for the hallway crack and
  the dog at the desk. Seeded sims byte for byte the same.

## 0.417.0 (2026-12-24)

- **The caught visits** (Fixes #592; spec `claude/loot-night-caught-visits.md` §7). Why she came decides her picture and what she says; the price is the same ladder as before.
  Paweł's eight pictures replace the three old ones; WE NEED TO TALK. is gone, and no line says "again" on a first catch.
- **After the click an eye says what the visit cost:** CAUGHT flies to her panel, which counts it when it lands; LET OFF shuts, with the reason; SAFE is a small one on the Caught row.
- **The 3rd catch** turns the monitor off and nearly everything else with it, with "HDMI 2 / No signal". **The plug** is a scene now: her picture, a blackout, then the results.
- **The night is held while her picture is up** (a click, a key, or 20 s), so the monitor stays off for its full 8 s; about half of it used to pass under the picture.
- **Fixed on top of the patch:** a click did not put her picture away when she caught him in the middle of the switch to Excel, or away from the desk (she stayed the full 20 s); keys
  and clicks reached the game in the plug's blackout; the phone lit the whole desk in the dark, and Goblin Fuel was hidden by it; a tutorial step could open under the dark; SAFE showed after a chat in
  the Eclipse, when she never looks.
- The dev panel's Real life tab has a "Caught, each picture" row; its Unplugged morning plays the real plug.
- Seeded sims: the good bot byte for byte the same; the idle one differs, because she stands there for less time after a catch. 24 idle nights before and after: caught 2.08 and 2.08, Mood 58.2 and 58.1, depth 2.04 and 2.00, visits 2.96 and 2.75, unplugged 3 and 2.

## 0.416.0 (2026-12-23)

- **No snack bowl stands on the couch by itself any more** (Fixes #591; Paweł, 22:06: it looks bad in the game). Neither his picture (0.414.0) nor the older code-drawn one, in a release too.
  A bowl is there only when she holds it in her own picture: the couch fakeout's night.
- Pictures only: the seeded sims are byte for byte the same.

## 0.415.0 (2026-12-23)

- **The couch: her first picture and spotted, redrawn at the new height (#590).** Paweł's two pictures, at his own size and place in the living room.
- The first picture (her show's intro) and spotted showed only her head over the couch. Now her shoulders show too, so she no longer drops when she spots him.
- Spotted: the warm light along her cheek is her lightest skin tone; her 24 colours have no warm white and it came out cold.
- Pictures only: the seeded sims are byte for byte the same.

## 0.414.0 (2026-12-23)

- **The couch: Paweł's popcorn bowl, his new picture of her watching, and the fakeout's tell (#589).** His three pictures, at his own size and place in the living room.
- The normal couch night's snack bowl is his, on the couch's back in front of her, in place of the code-drawn one on the arm. It stays full all show (the old one emptied); how long her show has left is still on the TV: the line along its bottom, and its intro, episode, climax and credits. A release build keeps the code-drawn bowl.
- The second couch picture is his `couch_2_new`: her elbow on the couch's back, her tee over its edge.
- On the fakeout night her tell has its own picture, her head turned; it showed her back until now.
- Her old noticing picture had another bowl painted in, with her hand in it: cut out, or there would be two.
- Pictures only: the seeded sims are byte for byte the same.

## 0.413.0 (2026-12-23)

- **The couch fakeout has new pictures, made for the new living room** (Fixes #588; Paweł's two, 18:17): she sits and leans exactly where his guides put her, at his size. From behind she is cut
  along the couch's own outline; turned round, her forearms and the popcorn are on top of the couch, not behind it.
- On that night the code-drawn snack bowl on the armrest is gone: she has the popcorn with her.
- The seeded sims are byte for byte the same.

## 0.412.1 (2026-12-23)

- **Spotted in the lean in Monday's first hour, the feed no longer says "She gets up."** (Fixes #587; Paweł, 19:24). She may not come to him that hour, so she says "Enjoying the view?" and stays on the couch.
- The seeded sims are byte for byte the same.

## 0.412.0 (2026-12-23)

- **She notices him sooner in the lean, and staring always ends in being spotted** (Fixes #586; Paweł, 18:26). Her first glance comes after 2 to 4.5 s of watching (was 5 to 12), the next ones after 1.2 to 2.5 s.
- **Letting go no longer starts her over.** It used to: letting go and leaning straight back in gave him 280 s of watching in 5 minutes and she never saw him once. Now she remembers, and every glance leaves a mark on the
  red bar (0.3), dodged or not; the bar drains slowly, and only while he isn't watching her.
- Watching till spotted, median: holding on 10.6 s to 4.7 s (the save's first lean 19.6 to 9.4), letting go at every glance never to 9.9 s, looking off her at every glance never to 12.1 s.
- **Sims:** the seeded set is byte for byte the same (its bots don't lean). Bots that lean about 8 times a night, 18 nights each, before (0.410.1) and after: a 3 s look, spotted 0 and 0, visits 5.0 and 5.2, caught 0.00 and 0.06; a 6 s look
  that ignores her glance, spotted 0 and 5.1, visits 5.1 and 8.3, caught 0.06 and 0.28, stars 2.7 and 2.7.
- New: `test/scripts/stare.ts`, `test/leanstare.py` (every activity in Chrome with the real door).

## 0.411.0 (2026-12-23)

- **Leaning in, the door always opens to its full width** (Fixes #585; Paweł, 18:26). The wheel that opened it wider felt awkward and is gone, with its creak. The red bar fills at the rate it had with the door
  wide open. The door's tooltip and the pause record no longer name the wheel, or the right button that went in 0.406.0.
- The seeded sims are byte for byte the same (the bots don't lean).

## 0.410.1 (2026-12-23)

- **The feed's walk-past line no longer names the room** (Fixes #584; Paweł, 17:07): "She walked right past." His Monday thought still does: it teaches that sounds tell where she is.
- The seeded sims are byte for byte the same.

## 0.410.0 (2026-12-23)

- **Her panel no longer names the room** (Fixes #583; Paweł, 16:04): "TV · now", not "TV · living room · now". Finding her is what the lean is for.
- **One size for her in every lean picture**, checked by her face. Reading on the bed she was bigger than sitting on it; now she is a little smaller, further back. The couch pictures
  and its fakeout are bigger, the bath's smaller, sitting at yoga and the kitchen's tiptoe a little bigger, one yoga tell a little smaller.
- **In the sheet mask she sits on the cabinet**, not in front of it.
- The seeded sims are byte for byte the same.

## 0.409.0 (2026-12-23)

- **The bedroom is in the lean** (Fixes #581; Paweł's eight pictures, 2026-12-23). Each night she is on the phone or she reads in bed; later she sleeps, the lamp off. Until now its
  door was shut.
- She can glance at your door from there, by the same rules as the other rooms. Asleep she never does.
- **Reading has its own sounds:** pages, quicker and quicker, then the book shuts. On those nights nothing says she is on the phone.
- Her reply to a text fits what she is doing in there.
- The dev panel's Real life tab has the call, reading and asleep.
- The seeded sims are byte for byte the same.

## 0.408.0 (2026-12-23)

- **The bath has Paweł's three new pictures** (Fixes #580), made for the new bathroom: relaxed, noticing, spotted. She sits where he put her on the tub's rim.
- **The wine glass and the candles are his too** (Fixes #578). The glass empties and the candles burn down over the bath, as before, and now they can be read.
- The view sits lower at the bath, so the tub is in it and less wall.
- View only: the sims are byte for byte the same.

## 0.407.0 (2026-12-23)

- **The lean is a search now** (Fixes #579; Paweł, 2026-12-23): one close size, no wide view, a flat apartment of four rooms. He pushes the mouse left or right and the view
  scrolls that way until a nudge back, at a capped speed, so a quick swipe doesn't find her. Every lean starts on the dark wall in the middle.
- She is the same size in every room. Her kitchen, sheet mask and mirror pictures are cut again from Paweł's full-size files.
- A shut door stands in for the bathroom while she showers, and for the bedroom while she is in it.
- The hall mirror is parked: this view has no hall. The old camera, its painting and its tests are gone.
- View and the lean's feel only: the seeded sims are byte for byte the same.

## 0.406.0 (2026-12-23)

- **The lean closes in on her** (Fixes #577; Paweł, 2026-12-23): once his head is on her the view goes to 2.4 times in 0.3 s, framed for each pose, and
  widens again when he looks away. It was the right button's view; that button does nothing now. The kitchen and the hall mirror keep their size.
- The mouse is slower round her, so she is easy to keep in the slit.
- **Every picture of her in the lean is cut again from Paweł's full-size files**, so she is sharp this close. The eight old close-up pictures are gone.
- The old close-up's x1.5 on the red bar is gone with it: watching her this close costs what the wide view did.
- View and the lean's feel only: the seeded sims are byte for byte the same.

## 0.405.0 (2026-12-23)

- **The kitchen in the webcam shows her new look** (Fixes #576; Paweł, 2026-12-22 and 23): waiting for the kettle, reaching for a mug, holding it.
- **In the lean she holds the mug only once the water is poured.** Until then her noticing and spotted pictures have no mug, and reaching up has a new one.
  Her face is in the slit from the start, not behind the door's edge.
- **No steam.** It covered her; the water is heard.
- View only: the sims are byte for byte the same.

## 0.404.0 (2026-12-23)

- **Her speech bubble's tail points at her head** (Fixes #575; Paweł, 2026-12-23), in every pose, both fakeouts, the walk away and through the crack.
  The head is measured in the picture, so a new or redrawn one needs no numbers. The box stays put when her pose changes in mid-line.
- **With the door shut the tail fades into the wood**, so her voice comes from behind it (Paweł's B).
- **The little reaction bubbles over her are gone** (the heart, "...", ?, !, z).
- A three-line bubble no longer touches its first letter.
- View only: the sims are byte for byte the same.

## 0.403.0 (2026-12-23)

- **In the bath her hair is wet** (Fixes #574; Paweł's three pictures). They replace the ones with her hair up in a bun. Spotted has a picture of its own;
  it shared the warning's before.
- She stays in the same place in the tub when she looks up.
- View only: the sims are byte for byte the same.

## 0.402.2 (2026-12-23)

- **The tease fakeout's peek is 1.5 times bigger** (Fixes #571; Paweł: too small, it didn't read). Remade from his picture; its cut edge is still on
  the door frame, her fingers over it.
- `tease_stretch` is at her standing size: her raised hands used to be counted in her height, so she shrank by a tenth when she stretched.
- "Made you look." clears her old bubble, so the line comes with the jump.
- `test/doorsprites.py` reads the shower daydream's place and picture in one call (Fixes #572; test only).
- View only: the sims are byte for byte the same.

## 0.402.1 (2026-12-23)

- **From the kitchen she is awake, with the plate or the tea** (Fixes #570). A visit that started in the kitchen showed her bedtime picture, because
  the kitchen's outfit and come to bed's were both his hoodie. Come to bed is now read from the visit, not from the outfit.
- View only: the sims are byte for byte the same.

## 0.402.0 (2026-12-23)

- **She leaves in what she wore** (Fixes #569; Paweł, 2026-12-23). The walk-away was always the white tee. Now there is one for the towel, the
  black tank top and, after "Made you look.", the pink tube top. With no picture for it the door shuts at once.
- **The towel visit has a new picture**: wet-haired and annoyed. Straight from the shower or the bath for anything else she is friendlier; refused or
  answered badly, she turns annoyed. After a cuddle she is in the tee.
- **On the couch fakeout's night** she comes to the door in the same pink tube top, arms crossed.
- New `test/herwear.py`: every kind of visit from every room, the door and the walk-away in one outfit, at x2 and x3.
- View only: the sims are byte for byte the same.

## 0.401.0 (2026-12-23)

- **She notices him only while he sees her** (Fixes #566; Paweł, 2026-12-22). The lean's red bar rises only while Jessie is really in the slit.
  Look away from her and her next glance waits and the bar drains. It ran on a timer before, wherever he looked.
- **The lean ends on her.** On the couch his head drifted to the empty doorway, and at the sheet mask to a bare wall. Now it stops where she is.
- Monday's `lean3` step waits until she is in the slit.
- `test/leancost.py` reads her door lines from the game (Fixes #567; test only).
- The sims are byte for byte the same, the careless lean bot's too: with no view, she counts as seen.

## 0.400.3 (2026-12-22)

- **Bash's heavier mix** (Fixes #565; Paweł's pick of three). The struck wood, the drum and his body lead; the iron and the crack sit back. Same
  recordings, same three takes, same moment. `rpg_bash` 2.5 to 2.85, so it stands 7.9 dB or more over a sword blow on a laptop's speakers too
  (about 10 on good ones), no clipping.
- The sims are byte for byte the same.

## 0.400.2 (2026-12-22)

- **CHILLED, JUDGED and TAUNTED are said once** (Fixes #564), by their tag, as STAGGERED since 0.399.2. A Taunt on five enemies shows five words, not
  ten. The floating word returns only when two other tags leave no room for the mark's own.
- A mark spent while its word would still be flying no longer brings the word back in mid-air (0.399.2 could, for STAGGERED).
- The sims are byte for byte the same.

## 0.400.1 (2026-12-22)

- **Bash sounds real** (Fixes #563; Paweł: "sounds fake, too synthetic"). The noise bursts, falling sines and whistling chips are gone. The blow is
  made of recordings only: an iron plate, a slammed door, a struck wooden box, a hammer on iron, a drum, leather and mail. Three takes, never the
  same twice running. It lands at the same moment and as loud as before: 9.5 dB or more over a sword blow in the game's mix, no clipping.
- New CC0 source: the Versilian Community Sample Library (`tools/sfx/vcsl/`). Thanks to Versilian Studios.
- The sims are byte for byte the same.

## 0.400.0 (2026-12-22)

**Bash is heard** (Fixes #562). **Paweł (2026-12-22):** visually it's great, the sound has no impact and is barely heard. How it is fixed is the build chat's call, for his review. Sound only.
- **Why it was weak:** in the game's own mix a Bash stood 2 dB over an ordinary sword blow. More than half its energy was bass that small speakers don't play, the game's output compressor flattened it, and the music dipped at the
  press and was coming back when the shield landed.
- **Now** it stands about 9 dB over a sword blow, on good speakers and on a laptop's. The blow is baked again: a hard crack, an iron plate struck and stopped, wood splitting, his body a beat behind. It lands past the compressor. The
  fight and the music fall away from the press and come back after the hit.
- A crit's crunch and a broken shield now sound at the hit, not at the press. The clang of a broken Smash is louder, so it isn't lost under the Bash.
- With Excel in front it is muted, as before. The hit still lands 0.12 s after the press. The seeded sims are byte for byte the same.
- New: `test/scripts/bashsound.py` records the game's output and fails if a Bash is under 7 dB over a sword blow. **Not judged by ear:** nobody has heard it yet.

## 0.399.2 (2026-12-22)

**The words over a struck enemy** (Fixes #559). **Paweł decided (2026-12-22):** drop the floating STAGGERED and lift the number above the tags. View only.
- STAGGERED is said once, by the tag that stays. The floating word comes back only when two other tags (a chain, ENRAGED) keep the tag out.
- The number flies above the tags, with SHIELD BROKEN! over it. On the bosses and the flyers, whose bars hang high, it flies under the bar instead. This holds for every number over a tagged enemy, not only Bash's.
- The tags are drawn over every HP bar, so a neighbour's bar no longer cuts them.
- The seeded sims are byte for byte the same. `test/bashfirst.ts` checks every figure through the number's whole flight.

## 0.399.1 (2026-12-22)

**The cuddle step names the answer on screen** (Fixes #561). **Paweł decided (2026-12-22):** "Click Come here to go to her." It said "Click Yes", and there is no Yes. The rest of the step is unchanged. Text only.

## 0.399.0 (2026-12-22)

**Her answers, big and without hints** (Fixes #560). **Paweł decided (2026-12-22):** her lines and his answers in the big font, no hint of what an answer will do (players should think about what to say to her, not pick by her actions),
more time to choose. The face, the times and which buttons keep their second line are the design chat's calls, for his review (`claude/loot-night-big-answers.md`).
- **The dialogue window** draws every line of hers and every answer in the `head` face. A long answer wraps and its pill grows; the whole pill clicks. The lean-in uses the same drawing now.
- **No second line or tooltip** on any answer to a question: asides, the chat, the lap sit (with "a promise"), the cuddle ask. Single buttons (the plate, the tea, the towel, the wine, Coming, babe) keep theirs.
- **Time:** an aside 4 to 8 s, a chat question 5 to 8, a lean-in question 7 to 8, the cuddle ask 6 to 8. The lap sit stays at 10.
- **Added in the build:** her question no longer moves its words from line to line while it types; the Wednesday chat step lights her whole window, because its box covered the bigger question; 3 px of air where there is no bar
  between her line and the answers.
- The answer table, moods, pools, reactions and toasts are unchanged. Her bubbles at the door keep their size, and so do her reactions there: only the lean-in's reactions show in the window (#378).
- **Sims:** the seeded set (good and idle, seeds 1 to 3, a 3-night run) and six whole weeks before and after are byte for byte the same. The spec expected the idle bot to move; it is caught at the door before she can ask, and the good bot
  answers at once. A real player who doesn't answer waits longer.
- Found: the cuddle step says "Click Yes" and there is no Yes (#561).

## 0.398.1 (2026-12-22)

**Lance's text for a look at a clean tab fits over the phone** (Fixes #557). **Paweł decided (2026-12-22):** "dutch stopped moving. i kept everyone alive". It was cut with "..." before. Text only; every boys' text now fits, and
`test/lines.ts` has no exceptions left.

## 0.398.0 (2026-12-22)

**Bash hits** (Fixes #558). **Paweł (2026-12-22):** when he presses Bash it feels like nothing is happening; it is Monday's only skill, so it has to have juice. The look and its numbers are the design chat's calls (patch and spec
`claude/loot-night-bash-juice.md`), for his review. View and sound only.
- **What was wrong:** 0.352.0 copied the mock's pixel numbers onto a Dutch almost three times as tall. The lunge stopped short of everyone, the star was lost on a white target, and the number showed at the press, before the hit.
- **Now** he pulls back and charges all the way to the target, front, back or boss, with streaks and after-images. At the hit the game freezes for a moment, the room goes dark, and a ragged burst opens at the shield. Then a bow of
  force, sparks, chips, cracked flagstones, a harder shake, and the target thrown back. The sound is re-baked with more low end.
- **Added in the build:** he leaps at a flyer (the patch's shield passed under an Ironwing); an enemy killed by a Bash stands until the hit, then crumbles; with several targets the others' numbers and flashes wait for the contact too;
  his shadow runs with him.
- The hit still lands 0.12 s after the press. No rule, damage, cooldown or dice changed: the seeded sims are byte for byte the same.
- `test/bashfirst.ts` checks that the number, the HP and the fall wait for the contact and that the shield reaches every kind of target. Found: the words over a struck enemy pile up (#559), not fixed here.

## 0.397.1 (2026-12-22)

**Three texts, after the line audit** (Fixes #553, #554, #555). Text only.
- **A drop held while he is away** can be a map or a feather, so the boys no longer call it a rare: "LOOT. grab it", "dutch there's a DROP", "the drop despawns in {secs}", "the drop is about to despawn." Paweł left the words to the
  build chat, in gaming language.
- **Billy:** "dutch went dark. pulling anyway". The old line was cut with "..." over the phone. Paweł left the words to the build chat.
- **The Eclipse lines stay** (Paweł, 2026-12-22): they are flavour, as long as none plays the day after. A test now holds that at every hour of week two.
- Every boys' text is measured against the phone's bubble. One more is cut, Lance's clean-tab line: reported as #557, not rewritten.

## 0.397.0 (2026-12-22)

**What Jessie knows** (Fixes #552). **Paweł decided (2026-12-22):** she knows he loves the game, but he has told her he is going to do some work. The new lines are the design chat's calls, for his review.
Text only.
- **The evenings:** six of his answers talk about the report, not a raid at eight, and "Go play. I'll be here." is "Go work. I'll be here." Tuesday's send-off is always "Go. Save the spreadsheets.": the
  first evening says what he told her. The other nights are dealt as before.
- **The lean-in** comes after she believed Excel, so it asks about the report: "Do you love me more than that report?", "Who's winning, you or the report?".
- A good cuddle: "Okay, back to it. Love you." The lap sit: "Okay, nerd. Go play." The word lint's last lines about letting him play are gone from its list.
- Unchanged: Monday's opener and first hour, a catch, the tease, the Raid night text, the Eclipse's drop beat, general talk about his game.
- Not gameplay: the seeded sims are byte for byte the same.

## 0.396.0 (2026-12-22)

**No line says what its speaker can't know, or what isn't true when it plays** (Fixes #551). **Paweł decided (2026-12-22):** the boys may mention her, but never know or comment on what she is doing,
unless he says so for a line. The new lines and trigger changes are the design chat's calls, for his review. Text and its moments only.
- **Billy's "dutch went dark"** no longer comes at her first step (it gave her away, every night). It comes when he really leaves the game while she is about, with the party in the dungeon. If he never
  leaves it, or was in Excel already as she set out, nobody says it.
- Lance's clean-tab line only with the party in the dungeon; the siege on Saturday not on Saturday or Sunday; the first descent's exchanges no longer set a time for a raid they are already in.
- Tuesday's chat and the replay's: three lines that saw into the flat are gone.
- **The away texts:** lines about a mob or a wound wait for a fight, lines about a rare for a rare held on the floor (a map or a feather doesn't count). A line can carry a need (`[dungeon]`, `[town]`,
  `[clean]` in the lines doc): pulling only in the dungeon, standing still only in town, "nobody died" only after a clean run.
- **"You missed a rare"** only when one was really left behind while he was away, not when one dropped.
- The eight guild lines when she leans over the screen are cut. His thought at the door says yoga when she does yoga. A fake-out says the room she really went to, once she is there. "You smell like energy
  drink" only after a can. Two dragons are angels, and her sister wants them over next week.
- **Not built as written, for Paweł:** Lance's "legendary. in the bag." stays. That text goes out as the legendary lands in the bag (Light Fingers took it), so "on the floor" would be false.
- New: `test/lines.ts` (each trigger in the wrong state and the right one, no boys' line names what she does, a seeded week). Old draws are kept: the seeded sims (good and idle, seeds 1 to 3, a 3-night run) are byte for byte the same. **A whole seeded week is not:**
  a boys' text buzzes, a buzz is Noise, and a changed pool sends its texts at other moments. Six good-bot weeks before and after: visits 7.5 and 7.6 a night, no catches, average Noise 8.7 and 9.1, depth 9.2
  and 9.4.

## 0.395.1 (2026-12-22)

**During the Eclipse a stranger's event line waits 3 minutes before it comes again** (Fixes #550; amends #549). `TOWNCHAT_ECL_REPEAT_SEC` 45 to 180, a start value (the design chat's call, for
Paweł's review). None free: the turn goes to the usual chat.
- Measured, 40 crowds: the first repeat after 21:30 comes at 4.0 minutes of town (median; the soonest 3.1), after 00:00 at 3.6 (3.0). It was about 2 (the soonest 1).
- A turn falls back to the usual chat 1.5% of the time from 21:30, 1.9% from 00:00. The event keeps its third of the turns.
- Not gameplay: the seeded sims are byte for byte the same.

## 0.395.0 (2026-12-22)

**More Eclipse lines for the town's strangers, Wednesday to Sunday** (Fixes #549; amends #547). Text only; the design chat's lines, for Paweł's review.
- Wednesday 21 lines, Thursday 23, Friday 27, Saturday 31 (they had 9 or 10). Six older ones are shorter, to fit 26 characters.
- Sunday before 21:30: 16 lines and a count of the time by the half hour ("2 hours", "1 hour", "30 min. get ready"). From 21:30 seven more, from 00:00 four more.
- No event line comes twice in 15 minutes of town, Wednesday to Saturday. During the Eclipse one comes again after about 2 minutes, as its own 45 s rule allows.
- **Correction to 0.394.0:** its turn counts came from a test crowd that stood still and fell silent after 8 minutes. With a walking crowd (`test/scripts/eventlines.ts`) the chat has about 9 turns
  a minute; Monday's and Tuesday's share (1 in 8) and "none twice in 15 minutes" hold.
- Not gameplay: the seeded sims are byte for byte the same.

## 0.394.0 (2026-12-22)

**The town's strangers have more to say about the moon** (Fixes #548). **Paweł decided (2026-12-22 16:20):** more event lines on Monday and Tuesday, so the same ones don't come over and over.
- 16 more lines for both nights and 6 for Tuesday only, about the 5 on the login's plate: Monday has 20, Tuesday 26 (it was 4). "anyone else see the moon shrink?" is now "did the moon shrink?".
- The rate stays 1 turn in 8, and it now holds: 15 minutes in town say 13 of them in 78 turns on Monday, 16 in 84 on Tuesday, none twice (`test/eclipsedress.ts`).
- Not gameplay: the seeded sims are byte for byte the same.

## 0.393.0 (2026-12-22)

**The Eclipse is teased all week** (E6, Fixes #547; amends #538). **Paweł decided (2026-12-21):** the boys talk about it from a new game's first chat and send screenshots, and never remind
him of her; the town's strangers get lines; the town's moon is eaten a little more each night; her Saturday note says "Tomorrow is ours. ♥".
- **The boys at 20:00:** one exchange a night in the place of a usual bubble; Monday's hint is in the first chat. E5's hype lines are gone. A replayed night says its night's again.
- **Five screenshots**, Tuesday to Saturday, drawn by the renderer from the game's own pieces (`shots.js`, 312 x 186): a crop in the chat, a tap opens it beside the phone. No Goodwill. They
  stay in The Boys' chat, through calls and Raid night; unopened, the phone's dot is gold. Let's go's ask waits longer while one is unopened, and Esc shuts the picture before the chat.
- **The login's plate** grows from a moon and a "5" on Tuesday to the whole of it on Friday. **The town's moon** has seven stages. **The strangers:** 1 turn in 8, then 4, then 2.
- The dev panel's Real life tab opens each screenshot.
- Not gameplay: the seeded sims are byte for byte the same (good and idle, seeds 1 to 3, the 3-night run). `npm test` 113 of 113; Chrome at x2 and x3.

## 0.392.0 (2026-12-22)

**The Auditor heals less** (#545). **Paweł decided (2026-12-22 03:11):** his heal goes from 60% to 40% of his own health (`AUDITOR_HEAL`), so 0.391.0's fix doesn't make week one harder.
- **Gameplay, 0.390.1 > 0.391.0 > this.** The bot that never uses a skill, wipes a night (48 seeds): Monday 3.46 > 3.73 > 3.12, Tuesday 2.65 > 3.10 > 2.29. Average depth over a week
  (12 seeds): good bot 9.13 > 8.80 > 9.18, distracted bot 6.99 > 6.64 > 6.92. Stars and wipes of both inside the noise of 0.390.1.
- Rejected: 30% (that bot's Tuesday 1.44 wipes, clearly easier than before).

## 0.391.0 (2026-12-22)

**The front enemy is the one standing in front** (Fixes #545). **Paweł decided (2026-12-22 02:06):** fix it, with the numbers before and after. Bash, Dutch's and Hixx's own attacks and Frost's
second choice took the first enemy in the pack's list. An Auditor rolled first leads the list from the back row, so they went past the enemy in front (floor 2: 26% of packs, floors 3
to 11: 7 to 8% for Bash). Now: the front row first, then the row behind it, then the place at the back (`frontToBack`). Frost still goes for a healer first.
- **Gameplay, before > after.** Only fights led by an Auditor change, and they get longer: Monday's floor 2, 10.1 > 14.4 s, won 100 > 95%; floor 8, 37.6 > 43.1 s, won 96 > 95% (300 fights each).
- Full weeks, 12 seeds: good bot depth 9.13 > 8.80, stars 2.80 > 2.67, wipes 0.25 > 0.27; distracted bot depth 6.99 > 6.64, stars 2.69 > 2.80, wipes 0.70 > 0.87. Depth and wipes inside
  the noise; the good bot's stars just outside it; the distracted bot's gold in hand at a night's end 2969 > 2162.
- The bot that never uses a skill, 48 seeds: Monday wipes 3.46 > 3.73, depth 3.40 > 3.21; Tuesday wipes 2.65 > 3.10, depth 3.29 > 2.85 (Tuesday outside the noise).
- Seeded sims (good and idle, seeds 1 to 3, a 3-night run): none byte for byte the same. Nothing was tuned.
- Tests: `test/bashfirst.ts` checks 500 packs led by an Auditor; `test/ascendant.ts` no longer sorts its pack.

## 0.390.1 (2026-12-22)

**Her next tease after "Made you look." opens on its own picture** (Fixes #544). The fakeout's flag stayed on the visit, so a second tease or come to bed the same night
started with the fakeout's picture and could say its line again. Every visit now starts without it. The seeded sims are byte for byte the same (they carry no fakeout).

## 0.390.0 (2026-12-22)

**The dev panel's Real life tab: every moment of hers on a button** (Fixes #543). **Paweł decided (2026-12-22 00:44):** all her visits, selfies and the rest, so he can test each without
playing to it or waiting on chance. A test tool: no rule, number or tuning change; the seeded sims are byte for byte the same.
- **Her visits:** 29 buttons by what you want to see (passed, let go, caught 1 to 3, heard you, saw you peeking, just looks, asides, chat, lap sit, lean in, snack, cans, tea, cuddle,
  towel, wine, the teases, the fakeout, come to bed, the Eclipse's "Baby, wait."). Her walk to the door is skipped (a switch plays it).
- **Watch her:** every activity at every stage; she stays there until "Let her go" or a visit. Two switches for the next lean: she almost looks, she sees you.
- **Photos** (all eleven, one by one or all at once, her chat opened), **texts**, **notes**, **evenings**, **mornings**, her Mood and Goodwill.
- Each button plays the real moment through the game's own functions and takes over whatever of hers is on. No photo or fakeout is used up for the save.
- Every button works on Monday too, but for the cans (none before Tuesday: she brings the plate). The Eclipse's beat needs the dungeon.
- New: `src/systems/devher.ts`, `test/devher.py`. Found, own Issue: #544 (the next tease after the fakeout starts with its picture).

## 0.389.0 (2026-12-22)

**Her walk away after the drop beat** (Fixes #541). **Paweł decided (2026-12-22 00:28):** his second picture (an AI placeholder, it never ships), used as he sent it. The first one is not
used: her bare behind showed. Non-gameplay: the seeded sims are byte for byte the same.
- After the pout and after the toast she walks away with the glasses (`her_eclipse_leaving`), 0.9 s, then the door shuts. Before, the door shut at once.
- After the event picture the door still only shuts: she was with him, not in the doorway. Without the picture (a release) the door shuts at once.
- **My call, for Paweł's review:** one walk away for both endings.

## 0.388.0 (2026-12-22)

**The drop beat's pout** (#541). **Paweł decided (2026-12-21 23:46, 2026-12-22 00:13):** his picture (an AI placeholder, it never ships), used as he sent it, no repainting. Non-gameplay:
the seeded sims are byte for byte the same.
- Not looked at, she pouts in her own picture (`her_eclipse_pout`), on the same origin as the other three. Before, the calling picture stayed. Without it (a release) it still does.
- **Not in: her walk away** (`eclipse_leaving`). The picture shows her bare behind under the lifted skirt, which breaks the clothed rule. The leave beat is wired for it
  (`ui/door.ts`) and waits for a version with the skirt down; until then the door shuts at once, as before.

## 0.387.0 (2026-12-21)

**The event picture without the cold light** (#537). **Paweł decided (23:46):** the Ascendant's white and ice on her in the drop beat's event picture don't work; the picture keeps
its own 32 colours with the 4 x 4 dither. Her two lines ("There you are.", "Now go get it.") are approved.
- `tools/art/eclipse_pass.py`: the light's step is gone. Nothing else changed; the seeded sims are byte for byte the same.

## 0.386.0 (2026-12-21)

**The Eclipse's dressing** (E5, Fixes #538; spec `claude/loot-night-eclipse.md` §1 and §2; log 2026-12-21). **Paweł decided:** the login announces it from Monday, Sunday's
login, loading and town are the event's. Non-gameplay: the seeded sims are byte for byte the same.
- **The login, Monday to Saturday:** a SERVER EVENT plate beside the panel: the small eclipse, "Sunday, 21:30 to 01:00", "One Ascendant weapon.", "6 nights to go" down to
  "1 night to go". On the first Monday it stands on the left: the phone is on the right.
- **Sunday's login and loading:** the eclipse in the sky, "TONIGHT 21:30 TO 01:00", an ice bar and its tip.
- **Sunday's town:** the eclipsed moon, banners at the square's corners and by the great door, lantern strings, the saint under a cloth, and the Reliquary's altar with a white
  flame before it. The crowd gathers there. With a Reliquary banked the altar is named and a click opens it. The rest of the diorama is untouched.
- The town chat's five lines, Sunday only, about a third of the turns. The boys' line at 20:00, one a night Monday to Saturday.
- **My calls, for Paweł's review:** the spec has five lines for six nights and "6 nights" is true only on Monday, so Mike counts twice ("4 nights" on Wednesday, "1 night" on
  Saturday). Monday's chat has seven bubbles, one more on the login.
- New: `test/eclipsedress.ts`, `test/scripts/ecl_dress.py`.

## 0.385.0 (2026-12-21)

**The drop beat, "Baby, wait."** (E4, Fixes #537; spec `claude/loot-night-eclipse.md` §5; log 2026-12-21). **Paweł decided:** as the Reliquary drops
she calls from the doorway; hold Space to claim it, point at her to look, both at once if you can; a full look locks Sunday's Sweet star.
- 0.6 s after the Eclipsed falls the game crawls (a Lesson's speed) and she stands in the doorway, no footsteps, for 5 s. The party stands still
  until it is over. Whatever visit was on its way gives way to it at no cost. In a call or a minigame she waits for you.
- **The claim:** Space held 3 s, an ice ring round the Reliquary. **The look:** the pointer on her 3 s, a pink ring round it, eight rising notes; at 1.5 s she
  smiles. Let go, a ring waits; nothing drains. The claim still works after she has gone.
- **Looked at:** she raises a glass and goes happy; "keep her happy" is stamped and the Sweet star is yours whatever her Mood does after. **Only the loot:** she
  pouts, the ignored tease's Mood. **Both** (the second ring closes with the other still held): the event picture, "Okay. That's pretty.", one click.
- His thought as she calls, in his own style: "(Both. I can do both.)".
- **Music:** two synthesised stems, the Eclipse's choir and her slow song; the one he is on swells. **Verified:** both start on one audio time and share one
  loop point, so they can't drift. The RPG's music is silent under them.
- **Pictures:** three doorway sprites on one origin (her head never jumps as they step) and the event picture, 32 colours of its own with the 4 x 4 dither, her
  highlights in the Ascendant's two. **Verified:** the glasses' mint tint comes out grey. All four in the AI guard, each with a fallback (the built tease;
  the code-drawn eclipse).
- **Skipped, as the spec allows:** the monitor's light on her in the doorway. On a 148 px sprite it reads as a glowing outline.
- **Divergence, for Paweł:** the spec stamps the Tonight note, which left the game in 0.88.0. Instead a paper slip slides over the webcam with the stamp, and the
  status row keeps a heart ("locked") for the night.
- **My calls, for Paweł's review:** her two new lines ("There you are.", "Now go get it."); clicking and holding the Reliquary works as Space; the pout keeps the first
  picture and the door shuts on her with no walk away (the built pout and back view are in other clothes).
- **Sims** (the bots claim and never look, so she pouts once): good and idle, seeds 1 to 3, and the 3-night run: byte for byte the same. The 7-night campaign, Sunday, 8 seeds, 0.384.0 and
  now: good: visits 12.5, 12.6 (chat 4.2, tease 2.9, cuddle 2.4, peek 2.2, snack 0.8); catches 0; Excel 87, 91 s; rares 20.4, 20.5; stars 2.62, 2.75.
  Distracted: visits 13.1, 13.1 (chat 3.6, tease 3.0, cuddle 2.6, peek 2.1, snack 1.6); catches 0; Excel 272, 278 s; rares 10.2, 9.8; stars 2.12, 2.12. All noise but the pout. In 3 of the
  distracted bot's 8 Sundays the night ended before she could call: he fell too late, and the Reliquary was banked by the night's end.
- New: `test/beat.ts`, `test/scripts/ecl_beat.py`, `tools/art/eclipse_pass.py`, `tools/sfx/eclipse_music.py`.

## 0.384.0 (2026-12-21)

**Totality: the Eclipsed and the Reliquary** (E3, Fixes #536; spec `claude/loot-night-eclipse.md` §2 and §4; log 2026-12-21). **Paweł decided:** at 00:00 on
Sunday one Eclipsed joins the floor you are on; he drops the Ascendant Reliquary; it has to be banked; it opens on one weapon of the four.
- He is the floor's next fight at the first walk after midnight, scaled to the floor, not a boss (Flee works). His big move is the SMASH the player knows.
  Fled from, or the party fell: he is the next fight again until 01:00.
- The Reliquary lies in a white beam and the party stands by it until it is taken (Space or a click; E4 makes it a hold). Carried, it is in the status row; a wipe
  takes it, with no second Eclipsed that night (`ECL_SECOND`, off).
- Banked, it opens in town or first thing on the morning: "THE RELIQUARY OPENS", four columns, "Take it". One in a save.
- **My calls, for Paweł's review:** no Flee while it lies there; a night that ends (not unplugged) keeps it even unclaimed; a full bag puts the weapon in the hero's hand.
- **The targets, a flag for Paweł:** the spec asks for a first-try kill of 80% for the good bot and 60% for the distracted one. No setting gives both: harder only
  hurts the distracted one. 24 Sundays each at the chosen `ECL_HP` 20000 and `ECL_ATK` 40: the good bot 100% first try (a 36 s fight), the distracted 58%, and 91% by the
  night's end. Set by the distracted one, the friend who barely plays.
- **Sims:** good and idle, seeds 1 to 3, and the 3-night run: byte for byte the same. The 7-night campaign, 8 seeds, Sunday, 0.383.0 and now: good: visits 12.5,
  12.5 (chat 4.0, tease 2.9, cuddle 2.5, peek 2.2, snack 0.9); catches 0; Excel 76, 87 s; rares 20.2, 20.4; stars 2.62, 2.62. Distracted: visits 13.9, 13.1 (chat 3.4, tease 3.1,
  cuddle 2.9, peek 2.1, snack 1.5); catches 0; Excel 289, 272 s; rares 10.4, 10.2; stars 2.12, 2.12. He fell in 15 of 16, the first time in 11; every Reliquary was banked.
- New: `test/scripts/ecl_total.py`, a section in `test/eclipse.ts`; the bots claim, bank and open it, and don't flee from him.

## 0.383.0 (2026-12-21)

**The Eclipse** (E2, Fixes #535; spec `claude/loot-night-eclipse.md` §2; log 2026-12-21). **Paweł decided:** a server event on week one's
Sunday, 21:30 to 01:00 on the night's clock, totality at 00:00; rare drops x1.5; her visits at the same rate, costing time and never a catch.
- A drop's chance to be rare is x1.5 (`ECL_RARE`), taken from the commons; every other rarity keeps its chance and the dice are the same.
- A visit that would check the screen comes as a tease, a cuddle or a chat instead (`ECL_SWAP`). A chat asks with no check; the headset, the game
  coming back in front of her and an empty chair are no catch either. A woken visit or a spotted lean only looks.
- Her Mood stops one short of the plug while it runs (easing, never shown).
- Over the battle: the band (the moon being eaten, "THE ECLIPSE", "Rare drops x1.5 until 01:00", a bar to totality; then TOTALITY) with a tooltip,
  and a one-pixel ice rim on every enemy. White and ice only, the Ascendant tier's two.
- **My calls, for Paweł's review:** the three swapped-in visits are even odds; the hidden Mood cap; the woken and spotted ones only look.
- **Sims:** good and idle, seeds 1 to 3, and the 3-night run: byte for byte 0.382.0's. The 7-night campaign, 8 seeds, Sunday, before and after:
  | | good | distracted |
  |---|---|---|
  | visits | 12.5, 12.5 | 14.1, 13.9 |
  | peek | 5.4, 2.2 | 4.0, 2.1 |
  | chat | 2.5, 3.4 | 2.9, 4.2 |
  | tease | 2.1, 3.1 | 2.5, 3.5 |
  | cuddle | 1.6, 2.9 | 2.6, 2.1 |
  | snack | 0.9, 0.9 | 1.9, 1.8 |
  | catches | 0, 0 | 0, 0 |
  | seconds in Excel | 86, 76 | 282, 289 |
  | rares dropped | 13.8, 20.2 | 8.5, 10.4 |
  | stars | 2.62, 2.62 | 2.38, 2.12 |

  The distracted bot's stars moved by two Deep stars in eight nights (Unseen and Sweet are 8 of 8 both ways). The other six nights are the same to
  the byte. The idle bot never reaches Sunday. The bots were never caught on a Sunday before either, so the sims can't show that the event is kinder.
- New: `docs/design/eclipse.md`, `test/eclipse.ts`, `test/scripts/ecl_stills.py`.

## 0.382.0 (2026-12-21)

**The Ascendant tier** (E1, Fixes #534; spec `claude/loot-night-eclipse.md` §3; log 2026-12-21). **Paweł decided:** a tier above legendary, weapons
only, much better than legendaries, one per Eclipse; two new colours, white `#f7fbff` and ice `#a9dcff`.
- Four weapons, one per hero (`src/data/ascendant.ts`; placeholder names): Halo-Breaker, Last Feather, Corona, The Choir. Power and attack 1.5x
  the best legendary of the same floor (`RARITY_MULT` 4.5 against 3, every line a top roll, no downside, no dice).
- Two rules each, for their own hero: his ultimate is ready at the start of every fight (a curio's too), and one skill rule: Bash hits every
  enemy in the row; Backstab strikes twice; Fire leaves every enemy burning for 4 s; Mend also raises Ward for 3 s.
- **Swapped, for Paweł's review** (on #534): the spec's burning floor doesn't exist, so Fire burns the enemies; Mend already heals the whole
  party, so its rule is Ward.
- Kept for good (my call): it can't be unlocked, sold, melted, rerolled, listed or thrown away.
- The look: a white frame with an ice line and a glint crossing it every 2 s, ice light in the slot; its own card (the gap as "best legendary
  N"); a beam from the stone to the top of the battle area with motes and glints, "ASCENDANT RELIQUARY" flying up out of it.
- The two colours are two more slots of the RPG's palette, dithered by their own material only (`M_ASC`), so no other picture can show them.
- No source but the dev panel's Ascendant button until E3. The seeded sims are byte for byte the same.
- New: `test/ascendant.ts`, `test/scripts/asc_stills.py`.

## 0.381.0 (2026-12-21)

**The phone's Noise chip no longer covers the text** (Fixes #533). The "+4" on a text's bubble is the Noise chip of the phone's buzz (N3), not
a message count: it stood at the phone's anchor, where the bubbles stack. **Paweł decided:** it stands at the right end of the bubble's header
row, on the line of the sender's name; her waiting text shows it and her gold timer chip together.
- Right-aligned with the left side's 5 px; just left of the timer chip when both show. The bubble is as wide as the wider of its text and its
  header row (name, 4 px, chip, timer chip), and keeps that width after the chip goes, so nothing jumps. The header row's height is the same.
- It stands still there (the other anchors' chips still rise); its time, number and colours are unchanged. A text pushed out of the stack
  hands its chip to the next bubble's run.
- The timer chip is now counted in the header's width too: a short text of hers could have had it over her name.
- Widest cases: 82 px for "+10" with "58 s"; 94 px for a long text of hers. A full 88 px line makes a 97 px bubble, as it has since 0.169.0
  (not changed).
- View only: the seeded sims are byte for byte the same. New: `test/noisepip.py`.

## 0.380.0 (2026-12-21)

**FLEE lights gold when a fight turns** (K4, #531, of #377; spec `claude/loot-night-knight-cliff.md` §R4 and §R5; log 2026-12-21). The
design chat's call, for Paweł's review: the first fall is the first visible sign of a fight already lost, so the answer is a readable moment
and a way out.
- In a normal fight (never a boss fight), the first time a hero starts Hanging on or is downed, the FLEE plate's face turns gold (a pale top
  line, the label in void: the PICK plate's look) with one blink as it lights (`FLEE_LIT_BLINK`: gold, stone, gold), then steady until the
  fight ends (won, a wipe or a flee). Grace period included. No sound, no words, no step; the tooltip and Flee's rule, window and cost
  unchanged.
- The good bot flees then if the pack still holds more than half its total HP (the waiting ones counted at full); the greedy, no-skill and
  idle bots never. `NOTURNFLEE=1` turns it off.
- **Step 0** (on #531): Flee works in the middle of a fight (the window holds the fight, FLEE runs home 1.2 s later with the run banked);
  no rule test covered it, `test/kcliff.ts` does now. Flee is taught by nothing but its tooltip (the `bank` Pointer's Flee variant was left
  out at 0.358.0). **Found, own Issue #532:** the good bot's old Flee rule has not fired since 0.358.0 (`fleeLoss().worn` is gone; NaN).
- Measured (good bot, 12 seeds, Monday to Wednesday; before = 0.379.0): flees at the turn 0 then 86 (2.4 a night), left behind 10 items and
  209 gold in all (most flees in the grace period); wipes a night 1.28 then 0.44; the Deep star 35 then 34 of 36 nights. The Bellringer by
  Thursday (seeds 1 to 18): 5 of 18 then 7 of 18.
- **KEEP, flagged:** encounters 9.7 s (in band); the careful bot's wipes 0.10 and 0.19 a night (0.69 and 0.55 at 0.377.0: lower, allowed).
  Rows that passed both 0.377.0 runs and fail now: O2 (the Inquisitor in the week, 1 of 6 seeds then 0 of 6, both runs); in one of the two
  runs only: O1 (the Bellringer by Thursday, 2 of 6), R1 (no run from floor 1 reached a pick), B5 (2 nights without a build) and C8 (a boss
  fight's length). Not tuned (the spec's rule: stop and report).
- Seeded sims against 0.379.0: the idle runs the same (6 of 6); the good bot's depth 32 to 22 summed (the 3-night run: 7 to 3 on Tuesday, 10
  to 7 on Wednesday), wipes 13 to 1, Souls 915 to 1084.
- New: `test/scripts/kflee_stills.py` (stone, lit, won, a boss fight never lit; a GIF of the turn with the blink drawn on the game's
  clock; 0 pixels off the palette).

## 0.379.0 (2026-12-21)

**Hanging on** (K2, #529, of #377; spec `claude/loot-night-knight-cliff.md` §2 and §R2; log 2026-12-21). **Paweł decided:** a last-breath
state as a hit count shown as pips (2026-12-20 19:22); keep it, with two rules, unless the no-skill check shows a real cost (2026-12-21 17:25).
- The first normal hit in an encounter that would down a hero leaves him at 1 HP with 2 pips; each normal hit breaks a pip instead of taking
  HP; with none left the next downs him. 30% less damage and healing while he hangs on; healed to 25% he's out, the charge spent. The heavy
  moves skip it. It also opens K1's spread window.
- **One save a hero a fight:** Two Hands (the run card) and Hanging on never both save the same hero in one encounter; the first to fire
  spends both. **The charge back only at 25%:** a hero who starts an encounter under 25% (or downed) gets no fresh charge until a heal takes
  him there.
- The look (placeholder): crimson pips on his portrait (a broken one an empty socket with a moon crack), the rim pulsing crimson, faster at
  none left; a crimson edge round his figure; "HANGING ON" over him; a low heartbeat as he enters it, a quieter one per pip (`rpg_hang_on`,
  `rpg_hang_pip`, baked in `tools/sfx/aoj_sfx.py`). The portrait's tooltip in the spec's words.
- **The no-skill check (§R5; decides Hanging on):** no-skill, seeds 1 to 24, Monday to Wednesday: cleared after the first fall 9% with K1
  alone, 6% with Hanging on (3 points lower); wipes 2.69 and 2.54 a night (6% fewer). Under the real cost (5 points, or 10% more wipes): it
  stays.
- Measured (the three bots, K1 then K1 + K2; good / greedy / no-skill): cleared after the first fall 16 / 13 / 18% then 19 / 15 / 10%; wipes
  a night 1.28 / 1.89 / 2.33 then 1.28 / 1.83 / 2.50; Dutch first down without Taunt 69 / 67 / 47% then 50 / 50 / 40%; **the reading time**
  (the first Hanging on or fall to the second fall, median) 4.0 / 3.6 / 3.3 s then 8.8 / 9.0 / 6.0 s. Hanging on lasts 2.0 s on average
  (median 1.5 s); about half end downed, a third healed out.
- The Bellringer by Thursday (good, seeds 1 to 18): 5 of 18 with K1, 5 of 18 with Hanging on too (7 of 18 at 0.377.0). No drop for this piece.
- Seeded sims against 0.378.0: 0 of 12 the same; summed, the good bot's depth 28 to 32, stars 18 to 18, wipes 13 to 13, Souls 1133 to 915;
  the idle bot's caught 13 to 17, stars 4 to 2 (idle seed 1 Monday 1 to 3 catches).
- **Cut** (§R3): help him up (K3, #530, closed as not planned): it failed its own free-save test.
- Tests: `test/kcliff.ts` adds Hanging on and both rules; `test/scripts/kcliff_stills.py` (2 pips, none, a GIF of real hits breaking both).

## 0.378.0 (2026-12-21)

**Enemies spread their hits after a fall** (K1, #528, of #377; spec `claude/loot-night-knight-cliff.md` §1 and §R1; log 2026-12-21).
**Paweł decided** (2026-12-20): enemies spread their hits after the front hero falls, one of three answers to bouncing back from one hero
falling. **Re-aimed** (2026-12-21, §R): the 55% clear target retired; K1 ships if the Bellringer by Thursday holds.
- For `SPREAD_SEC` (4 s) after a hero is downed, a normal melee hit picks among all the living heroes with equal weight instead of 70/30 on
  the front two. A second fall restarts the window. Taunt still wins; the casters and flyers keep their picks; the five heavy moves (Smash,
  EXECUTE, the Abbot's hit, Shove, Hook) never spread. Nothing new on screen. `SPREAD_FIRST_TWO` (the front two only) is a switch, off.
- Measured (KTRACK, Monday to Wednesday, floors 1 to 10, normal fights; good 12 seeds, greedy 6, no-skill 8): the party cleared after the
  first fall 10 / 13 / 6% before, 16 / 13 / 18% after; wipes a night 1.50 / 2.28 / 2.62 before, 1.28 / 1.89 / 2.33 after; the reading time
  (the first fall to the second) 3.0 / 2.8 / 2.8 s before, 4.0 / 3.6 / 3.3 s after. No-skill, seeds 1 to 24: cleared 7% to 9%, wipes 2.79
  to 2.69 a night. The front two only (the switch): 12 / 11 / 11%.
- The Bellringer by Thursday (good, seeds 1 to 18): 7 of 18 before, 5 of 18 after; fights won 7 of 14, then 5 of 12. A drop of 2:
  reported, not blocking (spec §R5).
- Seeded sims (good and idle, seeds 1 to 3, the 3-night run) against 0.377.0: 0 of 12 the same; e.g. good seed 1 depth 2 to 3, stars 2
  to 3; good seed 2 depth 3 to 4; idle seed 2 caught 2 to 1; the 3-night good run depth 5 to 4 on Tuesday, 9 to 10 on Wednesday.
- New: `test/kcliff.ts` (the spread through the battle loop: 70/30 without it, equal in it, the front two, the Abbot, a fall opens it, it
  runs down), `test/scripts/kcliff.py` (the tables).

## 0.377.0 (2026-12-21)

**The fakeouts A, B and D** (#527; spec `claude/loot-night-fakeouts.md` §3 revised, §4, §5, §5c; log 2026-12-21). **Paweł decided:**
fakeouts of her go in, knowing and unknowing (A, B, D); D's reveal is a tube top and shorts, white (11:38); `B_preview` is in for the
playtest as B's bubble, its own picture, not a crop (11:38); the look approved (12:07); her blush in B gets more colours, her face only (12:08,
12:22); A2's tube top in a new pink, the closest to pink in her palette (12:22), D2's in the same pink (12:27).
- A: the first couch lean of a night from Tuesday shows A1 for every couch frame that night and A2 when she spots him. B: a weekday photo,
  "Saved you a spot.", its bubble its own picture. D: the first weekend tease escalation shows D1; looked at, D2 and "Made you look.".
- Once a save each, one a night, no dice, no cost beyond the built moments. Only with every picture loaded, so the sims and a release
  never meet one (`systems/fakeouts.ts`, `setFakeArt`).
- Art: `tools/art/fakeout_pass.py` (A and D in her 24, A2's and D2's tops flat rose from her panel's 16, D2 117 px wide; B and its bubble in their own
  24, her face's skin in 48 of its own). Seven AI placeholders.
- Seeded sims byte for byte the same as 0.376.0. New: `test/fakeouts.ts`, `test/scripts/fakeout_stills.py`.

## 0.376.0 (2026-12-21)

**P1: the first drop and the first equip, staggered** (#525; spec `claude/loot-night-first-drop-pacing.md`, amending the onboarding route §6 rows
`loot` and `gear`). **Paweł decided** (2026-12-20 16:19): `skills` at the first mob stays; the first loot AND gold of a game drop on the last enemy
of the first pack, so loot can't follow skills at once; `gear` waits 5 s after the pickup and never shows if he equips the item himself in that time.
No new words, callouts, hints or blinks. A gameplay change (the first pack's drops).

- **Step 0 (on the Issue):** the first drop was PLACED (`placedDrop`, the first kill of Monday's first two floors, replacing that kill's own
  roll); the first pack is 5 enemies, all on screen, nobody late (so no stop); `TUT_GAP_SEC` was a dead constant since the O2 engine (nothing
  read it), so the gap is new (`STEP_GAP_SEC`); every equip route ends in `bag.ts` `equipItemOn`; no shared "calm moment" test existed.
- **A. The first pack holds its drops** (`loot.ts` `packHoldStart`, `packKill`, `placedDrop`; `gold.ts` `dropGold(e, held)`; `battle.ts` the kill
  loop). Monday's first pack (the first `spawnBattle` of the night on floor 1 or 2) is held: kills before the last drop nothing (no item, no gold,
  no sound, no counter; their rolls are made and thrown away, so the random stream is **identical** to 0.375.0 to the end of the pack, checked by
  playing the same five kills on both trees: the next random matches on seeds 1 to 3); the first kill generates the item that upgrades Dutch
  exactly as before and holds it (`Night.packHold`); the last kill (nobody alive, nobody waiting off screen: late arrivals count) drops its own
  roll plus the held item where it died. A wipe in the pack resets the hold (`dungeon.ts` `wipe()`). With the steps banked and with tutorials off
  it still happens. Later packs, floors, odds, elites and bosses unchanged.
- **B. A gap between steps** (`tutorial.ts`): no step opens within `STEP_GAP_SEC` (2.0 s) of the last one ending, every step, urgent ones
  too (`TUT_GAP_SEC`, dead since the O2 engine, is gone). `loot` opens `FIRST_DROP_BEAT_SEC` (1.0 s) after the drop lands (`tutwatch.ts`), never
  before the gap. Taking the item before it opens banks it silently, as built; gold never closes it.
- **C. `gear` waits** (`tutorial.ts` `tutGearPick`, `gearTick`): the clock starts when the item lands in the bag, `GEAR_STEP_DELAY_SEC` (5.0 s) of
  game time, no countdown. At 5 s it opens at the first calm moment: no enemy standing or in the fight, no scene, no step open, no item lifted
  in his hand (`main.ts` `setTutHand`), and the gap; with a fight on it waits for the fight to end and then the gap. The item worn by any route
  before it opens (they all end in `equipItemOn`), or gone from the bag any other way (my call), banks `gear` silently, never shown.
- **The overlay log** (pause > dev panel, the tutorial log) now reads `(from 7.5s, opened 12.6s, waited for fight, gap)`: the pickup or landing
  time, the open time, and what a step waited for (`beat`, `gap`, `fight`, `scene`, `hand`).
- **Tests:** `test/firstpack.ts` new (the hold through the real battle loop on 12 seeds, Swarming's late arrivals, a wipe, who is held, the
  engine's beat, gap, calm moment, hand, both cancels); `test/firstdrop.py` new (Chrome: the real fight, the real clicks, the log); `route.ts`,
  `tutorial.ts`, `tutgate.ts`, `lean.ts` follow the gap.
- **Sims (seeded, good and idle, seeds 1 to 3, a 3-night run):** see the log: every run moves after the first pack, as the pack's other drops
  and gold are gone; 10 more good seeds: depth 3.50 against 3.50, Souls 169.0 against 170.5, stars 3.0 both.

## 0.375.0 (2026-12-21)

**V2: the leave beat** (#524; spec `claude/loot-night-visit-length.md` §3). **Paweł decided** (2026-12-20, his pictures 2026-12-21): she
turns, walks away, and the door shuts with its sound. View and audio only: seeded sims byte for byte the same as 0.374.0 (V1's).

- **Step 0:** the door's shut sound moves without touching the rules' file: `sfx.doorClose()` (still called by `endVisit`) now only asks for
  it, and the doorway's view (`ui/door.ts`) plays it when the door visibly shuts, `HER_LEAVE_POSE_SEC` (0.9) after the rules end the visit,
  or at once when there is no beat (a release, the lap, a cuddle). The feet: the planted foot's sole on the feet line (row 154) and its
  centre on the feet column (53), under the shadow; the lifted rear foot's toes reach row 158, the canvas's last row. Measured at x2 and x3:
  the shut comes 0.91 and 0.93 s after the visit ends.
- **The pictures:** `her_leaving` (neutral) and `her_leaving_smile`, AI placeholders through `tools/art/her_door_pass.py` (keyed, area
  downscale, her shared 24 colours, 1-bit alpha). Smiling after a pass, a sweet answer at the door or a taken plate; neutral otherwise.
- **Found and fixed with it:** during the beat her bubble dropped to the shut door's spot and covered her face; it now keeps its place above
  her until the door shuts.
- **Stills:** `test/scripts/leave_stills.py` (her line, the turn, the door shut at x2 and x3; a GIF at x2 with the sound log).

## 0.374.0 (2026-12-21)

**Monday's photo before 21:00** (#523; spec `claude/loot-night-weekday-selfies.md` §6) and **the `selfie` thought only on her goodnight photo**
(#522). **Paweł decided** (2026-12-21): one of her selfies on Monday, during his promised hour, with her show on; it teaches the phone.

- **When:** in his hour, once the route's `merchant` moment has passed (the step done, or its moment met with it banked or tutorials off), at
  the first calm moment (no demand, the real-life gap, no wind-up, no boss fight, no rare hold), before `MONDAY_PHOTO_BY` 20:50. Missed: none
  that night. `couch_intro` with "My show's on. Bye forever.", never unsent, once a save (the weekday pool skips it; "Monday, again" gets none).
- **Step 0 (by reading, then in Chrome):** all hour she is on the couch with her show, her routine held and the TV's timer at its start, so the
  TV is in its intro stage: nothing to script (a guard keeps it so). Her lean night's first-stretch calm is set at 20:00 and held through the
  hour, so the weekday calm test (which counts her own calm) would never pass: Monday's photo counts only what asks for him.
- **The `phone` step** shows on it with his thought "(Jessie's on the couch with her show. She sent me a photo.)" over the same gold line, and
  ends as built, when he picks the phone up (flag: the handoff says "ended by opening the photo" and also "keep its rules as built"; I kept
  the built rule). Banked, so her goodnight text at bedtime just buzzes. Window missed: `phone` at bedtime as before.
- **#522:** the `selfie` thought ("I should go to bed...") rang on the first photo he opened, so a weekday or Monday photo could bring it in
  the evening. Now only her goodnight photo (`duvet`) rings it.
- **Seen in Chrome** (`test/tutmonday.py`): the bot's first trip home had nothing to sell, so `merchant` came at 21:07, after the window: no
  Monday photo and `phone` at bedtime, the slow case as specced. The in-time case: `test/scripts/monphoto_stills.py` (x3, test/shots/monphoto/).
  The bot also clicks a held drop now (the hold step has no key, so Space is dead under its dim).
- **Sims:** byte for byte the same as 0.373.0 (the merchant moment is set by the step watch, which the bots don't run).
- **Tests:** `test/mondayphoto.ts` new; `test/tutmonday.py` checks either case.

## 0.373.0 (2026-12-21)

**Two weekday selfie previews reframed** (#521). **Paweł decided** (2026-12-21): the previews of `couch_intro` and `couch_climax` show more of
what makes them worth opening. View only: seeded sims byte for byte the same as 0.372.0.

- `couch_intro`'s bubble crop (90, 60): her shin and foot up on the table, the TV behind (was the TV's bottom edge and her toes).
- `couch_climax`'s bubble crop (54, 24): the funeral on her TV (was the TV's base and her knee).
- Both stay 1:1 crops of the picture. Paweł's framing for the legs is wider than the bubble's 74 x 54: the crop takes its shin and foot
  part; a shrunk thumbnail of the whole leg is the other way (not built, flagged).

## 0.372.0 (2026-12-21)

**V1: her lines get time to be read** (#520; spec `claude/loot-night-visit-length.md` §1 to §2). **Paweł decided** (2026-12-20): he can't read
her lines in the time she is at the door. A gameplay change: one reading-time floor on her visit and her reactions.

- **The formula:** `readSec(text)` = its typing (`HER_SAY_CPS` 30) + `HER_READ_BASE_SEC` 1.5 + `HER_READ_PER_CHAR_SEC` 0.04 a character.
- **A pass or caught visit** stays at least `readSec(her opening line + her verdict)`, from `VISIT_IN_SEC` 2.5 to `VISIT_STAY_MAX_SEC` 5.5,
  in real seconds from the door's opening: looking busy in Excel (her timer x1.5) no longer cuts it short. A catch later in the visit
  (switching back) stays for its own line from that moment (my call).
- **Her reactions** (a chat at the door, an aside): meh, rude and silence hold at least `readSec` of her line ("Mhm." 0.6 s to 1.8 s, "Fine.
  I'll leave you alone." 0.6 to 3.5 s). Sweet keeps `ANSWER_STAY_SEC`; the lap sit keeps its own.
- **Dev panel:** the three numbers as sliders, until a reload.
- **Step 0, verified by reading:** her opening bubble outlives the visit (it was never cleared); the pass line is a second bubble queued
  behind it, so before V1 it showed only after she had gone; Excel's look shortened her stay; nothing on the first Monday is tied to the
  2.5 s (the guided visit never hurries; "She's gone" comes when she goes).
- **Sims** (good and idle, seeds 1 to 3, the 3-night run; before 0.371.0): visits 46 to 43, catches 14 to 14 (all "missed", none from
  switching back), seconds in Excel 194 to 208 (good bot, +7%), depth 41 to 43, stars 22 to 21. One night's catches rose more than 20%:
  the idle bot seed 3's Monday, 2 to 3 (the idle bot never hides; the longer stays move her later visits). Not tuned.
- **Flag (not changed):** the snack run's take window (`SNACK_TAKE_SEC` 3 s) starts at her arrival, so a 40-character line leaves about
  1.7 s to act.
- **Tests:** `test/readtime.ts` new (the formula, every door line with every pass line while Excel is busy, a catch, her longest
  reactions); `test/answers.ts` waits for her reactions to be read. `test/sim.ts` reports `excelSec` with `EXCELSEC=1`.

## 0.371.0 (2026-12-21)

**Her mood word matches on her panel and the end screen** (Fixes #519). **Paweł decided** (2026-12-21): the two match. Her panel's pill now
says "a bit grumpy" and "really upset" like the end-of-night screen since 0.369.0; its colours are unchanged and both fit the pill. View
only: seeded sims byte for byte the same as 0.370.0. Flag: the Sweet star's condition still reads "she ends not furious" (held in the text
pass's section C, star.sweet).

## 0.370.0 (2026-12-21)

**Weekday selfies: the last couch photo** (Fixes #517). **Paweł decided** (2026-12-21): `couch_credits` is fine as it is; `pasta_closeup` is
what the pasta photo was meant to be. Seeded sims byte for byte the same as 0.369.0.

- `couch_credits` in: 180 x 240 in its own 24 colours, the bubble crop on the credits and her toes (53, 34; my call), an AI placeholder
  with the code-drawn selfie as fallback. Her show's end stage now has its photo.
- The `pasta` row is gone from `WEEKDAY_PHOTOS`: the kitchen's photo is `pasta_closeup` with "Bring a fork." (the spec's line for it);
  "Made too much pasta. It's yours now." stays a plain life text.
- Tests: `test/placeholder.ts` counts 40 (35 with a fallback); `test/photoart.py` and `test/scripts/weekday_stills.py` take the eighth photo.

## 0.369.0 (2026-12-21)

**Text pass 2026-12-20** (#518; spec `claude/loot-night-text-pass-1220.md`). **Paweł decided** (2026-12-20): his rewrites of day 1 and the
shared line pools go in for now, and no game text describes what she wears. Text only: seeded sims byte for byte the same as 0.368.0.

- **Section A** (65 rows) as written: the opener's pick and her line 5, the Monday steps (titles, gold lines, his thoughts, the records),
  the wind-up lines, her turn pills, the footsteps cue, her spotted door lines, the peek and catch toasts, the end screen's mood words,
  two morning lines, four party lines (`docs/design/party-lines.md`, regenerated), three of Lance's night chats, six of her answers.
- **Section B** (10 rows) with the design chat's minimal fixes: "yo. i'm here", lie page 2, the lean title "She's looking!", the boys'
  two lines, four morning lines shortened to fit her window, "drops spawn".
- **Section C** (16 rows) held as the spec says: the build keeps its text.
- **What she wears:** the good-night toast is her two lines ("Night, babe." "Don't stay up too late."), the quip toast "She stops at your
  door.", her panel's good-night line "Night, babe.". Her sprite is unchanged. The gift toast ("She's wearing ... you got her.") is
  flagged to Paweł, not changed.
- **Fitted by the build (my calls, flagged):** her turn pill "Need more time... my stupid boss wants the report tomorrow." (his line was
  248 px in the pill's 208 and was cut off); the stray space in "(I promised Jessie I'll be done in an hour.)" removed.
- **Tests:** the old wording in `test/tutorial.ts`, `launch.ts`, `week.ts`, `week.py`, `route.ts` and `thought.ts` updated. `test/herasks.ts`
  checks that each answer fits its pill in pixels (the 26-character cap belonged to the old side-by-side pills). The word lint allows
  "Let me just check the coast is clear" (no permission in it). `test/steplook.ts` lists `listen` in the living room (3 rows) with the
  known long pages.
- **Checked, no Issue:** the heart in "in the bath ♥ talk after" draws as a heart (the tiny face has U+2665), not a box.

## 0.368.0 (2026-12-21)

**Her weekday selfies** (#516; spec `claude/loot-night-weekday-selfies.md`). **Paweł decided** (2026-12-20): from Tuesday some of her
life texts carry a photo of what she is doing; opening one is a small trade, ignoring it costs nothing. Seeded sims byte for byte
the same as 0.367.0 (12 of 12): the bots never open texts and the photo has its own dice.

- **The rule:** the night's first life text at a calm moment (no visit, lean-in or interrupt, the real-life gap, no wind-up, no
  boss fight, no rare hold) carries a photo that fits her activity, the couch set by the TV's stage. At most one a night, each
  once a save (`g.photosSent`), own dice (`n.photoRng`). Never on Monday. Never unsent: the after-midnight 60 s rule is unchanged.
- **Opened:** Goodwill +`SELFIE_GOODWILL` the first time, as every selfie. **Ignored:** nothing.
- **Lines:** spec §5, the four new ones included (`data/jessie.ts` `WEEKDAY_PHOTOS`).
- **Art:** seven AI placeholders, 180 x 240 in their own 24 colours (`tools/art/selfie_pass.py`), each with its bubble crop, all in
  `AI_PLACEHOLDERS` with the code-drawn selfie as fallback. **Held back:** `couch_credits` (its TV's credits still read as letters
  at game size: the handoff's stop rule) and `pasta` (not in the archive). Neither is sent until its picture lands.
- **Tests:** `test/weekdayselfies.ts` new; `test/photoart.py` checks the seven at 1:1 and the release fallback; `test/lifetexts.ts`
  and `test/placeholder.ts` updated. Stills `test/scripts/weekday_stills.py` (x3, test/shots/weekday/).

## 0.367.0 (2026-12-21)

**The Halsky Labs mark** (#515; spec and asset `claude/loot-night-halsky-mark.md`). **Paweł decided** (2026-12-20): a vertical framed card
(an upright head with a sword through it, the HALSKY wordmark, a LABS banner, a dim frame), smaller than the first vertical. View only:
seeded sims byte for byte the same as 0.366.0 (12 of 12).

- **The asset:** `HALSKY_CARD` in `page/logos.js`, 76 x 111, V M B N T (void, moon, bone, stone-2, stone; Moonwell 32 only), stored as
  rows like the old mark; the spec's grid kept as `docs/ref/halsky-labs-mark.txt`. It replaces `HALSKY_MARK` (and `tools/halsky_mark.py`).
  **Flag:** the grid was copied from the spec by hand (one row came out 1 px long and was fixed; its frame and dotted line check out).
  `test/halskymark.py` compares Paweł's `halsky-labs-mark.png` pixel for pixel as soon as it is put in `docs/ref/`.
- **The title:** the card at (5, 5), drawn over the picture at 1 x, dissolving in with the words as the old badge did. **Verified first:**
  the badge was baked into `title_base.png` (bottom right, 510 to 627 by 305 to 351) and was an intro part (`studio`); that corner is
  pasted from `title_bg.png` (as the mock did) and the part is gone from `title_parts.json`. The confirm box's checker covers the card.
- **The launch sting** (`launchPublisher`, `halskyLabs`). **Verified first, and it diverges from the spec:** the sting plays on the
  monitor's 474 x 232 screen, not a 640 x 360 frame, so the card is centred there, at (199, 60) (the spec's (282, 124) is the centre
  of 640 x 360). And the old sting was not the mark alone: the mark sat beside a chrome HALSKY that flew in, with a red power-on line, a
  LABS badge and a glint. **Build call, sent to Paweł before building:** the card alone, as the card already says HALSKY and LABS. It
  rasters in on the old mark's beat (0.45 s), the old lock beat (1.42 s) gives it the flash of light, a lens streak across its wordmark
  and a burst of sparkles on its frame, PRESENTS opens under it at 2.0 s; the stars stay. The red line, the fly-in, the badge and the
  glint are gone, with their four cues (`hl_line`, `hl_fly`, `hl_badge`, `hl_glint`; the sounds stay baked). The timings that stay are
  unchanged. The other way (the old sequence with the card where the mark was) shows HALSKY and LABS twice.
- **Tests:** new `test/halskymark.py` (the asset = the grid, the title at (5, 5) pixel-equal at x2 and x3 in exactly the five colours,
  the corner clean, the box's checker over it, the sting's card centred and pixel-equal once in, nothing inside it at PRESENTS) passes
  in Chrome. `test/title.py` leaves the card's corner out of its comparison with the old stills; `test/prologue.py`'s Skip intro check
  waits for the next frame (it read the button in the same frame the opener started). `launch.py`, `titlebuttons.py`, `version.py`,
  `sound.py` pass. Firefox not verified for this version. `night.md` (the launch, the title, the intro) and `aoj-world.md` (the sting
  and its sound) updated.

## 0.366.0 (2026-12-20)

**The title's menu in the PC-98 style** (#514; spec `claude/loot-night-title-pc98-menu.md`). **Paweł decided** (2026-12-20): the plates
and their font read as modern mobile UI; variant A, one command window with an inverse bar on the focused row; Unscii-16; no dither pass.
View only: seeded sims byte for byte the same.

- **Two new atlas faces, `u16` and `u8`:** Unscii-16 and Unscii-8 by Viznut (public domain, `src/assets/fonts/unscii-LICENSE.txt`), baked
  ASCII only (a new `only` range in `tools/fonts/bake.py`; the other faces' bitmaps unchanged). **Verified first:** baked mono at 16 px
  and 8 px, all 95 glyphs of each match Unscii's own `.hex` bitmaps pixel for pixel, 8 px advance; kept as a check,
  `tools/fonts/check_unscii.py` (with the ASCII lines of the two hex files).
- **The window** (`title.js`: `tiWindow`, `tiRow`, `tiWedge`, `tiCapText`; `titleMenu.ts` geometry): 160 wide at (240, 262), 57 or 37
  tall, moon, void and steel border rows over navy, a 2 px void shadow; the night line in her pink in Unscii-8 set into the top border;
  bars 148 x 17 at y 272 and 292, the focused one gold with the 5 x 9 wedge, the others a moon label with a void shadow. The bars are the
  hit areas. The confirm box: the same window, 280 x 90 at (180, 135), its question in the border, its lines in Unscii-16, YES and NO as
  72 x 17 bars (NO gold, a focused YES crimson). Behind it, the 50% void checker as before.
- **Pressed** (my call in the spec): a gold bar turns pale gold while held; enters on release as before. **Build call:** a pressed YES is
  dark crimson #852e30 (pale gold under moon text would not read).
- **Flags for Paweł:** (1) **YES and NO sit left of the box's centre** as the spec places them (the pair's centre x 284, the box's 320);
  built as specced, centring them is one number. (2) **Week two's line** ("Week two is coming.") goes in the window's border like the night
  line. (3) The night line now shows with the window (after the intro), not with the bottom row's words. (4) DotGothic16 is drawn by
  nothing now; it stays baked.
- **Tests:** `test/titlemenu.ts` (the new geometry, 24 checks) and `test/titlebuttons.py` (the window, bars, wedge, pressed and box
  pixels, crisp and Moonwell 32 only at x2 and x3; behaviour checks unchanged) pass in Chrome; `test/title.py`, `test/tutmonday.py`
  and `test/scripts/steplook_stills.py` click New game's new bar. Firefox not verified for this version. `docs/design/title-buttons.md`
  §1, §2 and the as-built notes, `screen.md`'s type note updated.

## 0.365.0 (2026-12-20)

**The Bellringer at 85% of his HP and attack.** **Paweł decided** (2026-12-20, 23:25): easier at 85%, rather than easier floors 6 to 9.
`BOSS_TUNE` (0.361.0) `shark: { hp: 0.85, atk: 0.85 }`. Gameplay change.

- **Seeded sims** (good and idle, seeds 1 to 3, the 3-night run): byte for byte the same as 0.364.0, 12 of 12. None of them reaches floor 10.
- **Measured** (`test/scripts/bellbythu.py`, seeded good bots Monday to Thursday, seeds 1 to 18): by Thursday 6 of 18 (8 of 18 at 1.0 and
  at 0.8 earlier today). 10 of 18 seeds reach him (11 fights, 6 won; the wins last 19 to 68 s, three of them under C8's 40 s); the other 8 never
  reach floor 10 by Thursday. The change in his own numbers is smaller than the dice between runs: the fights roll differently once
  any number moves. **For Paweł:** as said before, he is not what holds the bots back; reaching floor 10 is. Playtests will say whether a
  player feels the 15%.

## 0.364.0 (2026-12-20)

The browser checks in Firefox (#506). No change to the game's code: the seeded sims are the same by construction.

- **Run:** the 42 main checks (`tools/firefox/main.txt`) in Playwright's Firefox 155 through new `tools/firefox/run.py` (each check as
  written, Chrome's launch turned into Firefox's). **No difference in the game was found.** 33 passed as they are; prologue.py passed once Chrome's autoplay flag became Firefox's prefs.
- **Differences that were the tests':** dimdead's hero tab (the random item sometimes fits that hero, whose tab is then lit: now a tab
  the step doesn't light), zones' second swap (checked against the order before it), fuelpace's contact-to-closed gap (the contact is
  seen up to two frames late in Firefox: 0.477 s against a 0.49 floor, now 0.466), q4 (Excel shut on the first Monday until the lie
  opens it, so the mouse half never typed: it opens Excel itself and passes in both browsers, 137 s and 213 s).
- **Not testable here (assumption, verify on a desktop Firefox):** sound. Headless Firefox in the build container has no audio output,
  so an AudioContext never runs (title.py's three sound checks, titlebuttons' press_start, fuelsound's gulp gaps). Device scales:
  pointer.py sets them with a Chrome flag, so in Firefox it ran at 1 only.

## 0.363.0 (2026-12-20)

The test sweep before the playtest (#505), and what it found in the game. Seeded sims byte for byte the same as 0.362.0 (12 of 12):
view and steps only.

**Game fixes the sweep found:**
- **Steps on her answers were stuck since 0.361.0** (#378's regression, caught by `test/tutweek.py`). The steps that ring her answers
  (Wednesday's chat, the snack run's plate, Saturday's cuddle, towel and lap sit) looked for them in her panel; they are in the
  dialogue window now. They find them there, and the outline is clipped to the window's layer.
- **R under the Run level step** (#512): the step swallowed every key but its own, so R did nothing. A step can now list keys that
  also do its action with no keycap drawn (`allow`); the picks step allows R. Its words are unchanged.
- **The cuddle step rings "Come here" only** (#513): side by side in the window, the two pills' union had its middle between them.
  **Flag:** the step says "Click Yes" and no pill says Yes (#513, the design chat's call).
- **#378 follow-ups:** a line of hers from the band becomes a bubble only when no bubble of hers is up (her spotted line at the door was
  lost under the lean's); her bubble is silent while the dialogue window is up.
- Filed, not fixed: her text's buzz chip covers her desk bubble's first letters for 1.2 s (#511).

**The sweep.** Every browser check run (`test/*.py`), each failure fixed in the test or filed. Fixed in the tests (stale against the
game as it is): aojsound (Bash is skill 1, the Gaoler's Smash timer), asks (her timer starts when her line has typed), away, bagfull,
classgear and curios (steps off), corpses, downed (the crop), excelaudio, fastboot (the band's times), her, home (week two's day),
herbatch3, hervoice, herwin (the plan's close box), juice (the hotkeys), lapsit, laplight, leanctl, leangain, pack, photoart, pickup,
plaintips, pointer, q4 (Monday, Hustle as charged), scale (the version line is DOM over the frame, hidden while it compares), small and
sound (trimmed to what they own; her loops are herstages.py's), status, stillsplay, textbubbles (waits for the chip, #511), tilesets and
walk (the floor's rooms; #189's hold has the door wait too), turnflow and waits (the dialogue window), tutweek (the cans step first on
Wednesday; the drops identified before the town, so the forge step is first whatever they roll), week (Monday's own checks), zones.
Deleted: `her_screens.py`, `rl_screens.py`, `redesign_chunks.py` (DOM windows that are gone, #405). New hook: `__lootnight.planHits`.

**Still failing:** downed.py's plate dither touches the dead group's inside columns (#355). Long runs: see the build notes.

## 0.362.0 (2026-12-20)

Light Fingers II at a fair price (#508), and B2 reads Tuesday (#490's follow-up). **Paweł decided** (2026-12-20): raise II to a fair
value; B2 as the build chat recommended.

- **Light Fingers II: 68 -> 780 Souls, flat** (`TREE_COST_NODE`, new `TREE_COST_FLAT`). Measured with new `test/scripts/lfprice.py`
  (seeded good bots, 8 seeds, Monday to Saturday, the bot that saves for Nimble, I, then II): at 68 both came on Tuesday; with the
  +15% step, 450 gave Wednesday twice, 520 once, 600 (780 as his third node) Thursday 5 and Friday 3. **Build call, for Paweł's
  review:** II is flat (no +15% a node), because with the step a player who buys it last in Hixx's tree would pay 1,950 and the four
  trees would cost 5,138 Souls (18.8 nights, B4 out of its band). Flat at 780: the same Thursday 5 and Friday 3 for the saver; the trees
  3,878 Souls (B4 in band, about 14 nights). I stays 45 (Tuesday for the saver; Tuesday or Wednesday for the usual plan). The usual plan
  and a player who saves for I only don't get II by Saturday. Respec refunds a flat node at its price (`test/tree.ts` caught it).
- **B2** (`test/targets.py`, balance-targets.md) reads Tuesday, the tree's first night. **Flag:** Tuesday's median is 4.38 nodes a run
  against "1 to 2": Monday's Souls (about 170) are spent on Tuesday's first trip. The target needs your number (or "after the first trip").
- Seeded sims byte for byte the same as 0.361.0 (no bot buys II in three nights). The scoreboard otherwise as 0.357.0's.
- **The Bellringer: not changed, a question for Paweł.** `BOSS_TUNE` (0.361.0) lets his HP and attack drop. Measured on seeds 1 to 18,
  Monday to Thursday (`test/scripts/bellbythu.py`): by Thursday 8 of 18 at 1.0 and 8 of 18 at 0.8 HP and attack; on 10
  of 18 seeds the bot never reaches floor 10 by Thursday; where it does, it mostly wins the first try (fights 22 to 106 s; at 0.8 some
  under 20 s, below C8's 40). He is not what stops the bots: getting to floor 10 is. Left at 1.0 until you choose.

## 0.361.0 (2026-12-20)

Two builds in one version (both view and steps only: seeded sims byte for byte the same as 0.360.0, 12 of 12).

**One dialogue system on the desk (#378).** **Paweł decided** (2026-12-11, spec `claude/loot-night-dialogue.md`; the lists and stills
approved 2026-12-20): if she wants an answer it's the dialogue window, if she's just talking it's her bubble, the band under his head
keeps only what he can hear, and no count of steps anywhere. Built: every window of hers that waits on you (pills, her question still
typing, the headset's "...?") now draws in the dialogue window at bottom center (the chat, the lap sit, her asides, come to bed, the tease,
the snack and the tea, the towel and the wine, the cuddle ask, the turn); its pills answer there (the real mouse, their tooltips, the Esc
stack). A line of hers with no answer (a reaction, a doorway line) goes to her bubble once, its narration to the feed; the band says what
is going on in the third person ("She is talking to you."). Counts gone: CHAT n/3, ON YOUR LAP n/3, SHE LEANS IN n/3. Her bubble is hidden
while the window is up. The lap sit's small `lapSay` window is gone. **Build calls, for Paweł's review:** the band's words when her line
moved to the bubble ("SHE IS IN / She is talking to you.", "HER / She is talking to you from out there."); the turn's reply types in the
window (as P4 had it); the overheard phone line stays in LISTEN. Stills: new `test/scripts/dialogue_stills.py` (real state, no mock; chat,
aside, a real click and her reaction bubble, come to bed, the lap sit, the headset, the towel, the quiet band) at x2 and x3,
`test/shots/dialogue/built_*`. The test hooks `herView().win` and `herHits` read the window and its pills where they are now.
**Flag:** `test/asks.py`, `test/lapsit.py`, `test/hervoice.py` and `test/herasides.py` fail on 0.359.0 the same way (sweep, #505).

**The floor map's steps open with the map (#476).** The `home` step ("Bank it") was queued when the map opened but waited the
1.5 s every step waits after a scene (the map opening is one), so a quick pick left it unseen (0.1 s, "passed"). Now `path` and `home`
(`onOpen`) open in the map's first frame; every other step still waits. **Build call:** this, rather than holding the map's pick.
`test/tutgate.ts` checks it; `test/tutmonday.py` passes again (its bot's picks wait for an open step in the same frame, and it OKs the
run card it now gets after banking).

Also in: `BOSS_TUNE` in tuning.ts (a boss's own HP and attack multipliers, all 1 here), for the Bellringer's pass next.

## 0.360.0 (2026-12-20)

Two real-life entries in the status row (#498). **Paweł decided** (housekeeping, 2026-12-20, from #430's audit): **She heard you**
(crimson ear, "soon": a loud run-pick card's check is waiting, until her visit starts; "You cheered at the screen. She's coming to
check.") and **Caught Nx** (crimson, "2x", all night; the tooltip says what the next catch costs, read from the catch rule: Mood, and from
two catches on "The next catch: she turns the monitor off." with the Flow reset; Guilt every time; the Goblin Fury tee's half Mood).
**Build calls:** the label "soon"; a new 11 x 11 placeholder icon for Caught (her door with a crimson !, existing colours); both count as
real-life entries for the row's first-time Pointer. View and words only: seeded sims byte for byte the same (12 of 12). `test/status.ts`
checks both on and off and the next cost; new `test/scripts/status498_stills.py` hovers each with the real mouse at x2 and x3
(`test/shots/status498/`).

## 0.359.0 (2026-12-20)

Shield Throw is back as Dutch's Bash card (#503, fixes #494). **Paweł decided** (housekeeping, 2026-12-20): "Bash also hits the last
enemy in line. Both are Staggered." The last enemy gets the whole Bash (hit, Stagger, stun, shield break, a stopped Smash). Dutch's
Tuesday pool is 2 again, so no pick opens empty after the loud cap (#494's dead pick). Bench (paired): clear time -6.5% over 180 runs,
damage taken -7.9%, frontier wipes -8.3% over 600, a boss fight -1.4%. **Flag:** at the band's low edge on clear time (8 to 20%), and a
rule card has no number to raise. **Build call:** the card bot takes it after Rally Cry. Seeded sims byte for byte the same (cards are
Thursday's). Still: the card fits at x2 and x3. Found on the way (noted on #505): `test/scripts/rp_stills.py` still opens the cards on
Tuesday, so it fails on 0.357.0 too.

## 0.358.0 (2026-12-20)

A wipe keeps the worn gear, loses the bag (#504). **Paweł decided** (housekeeping, 2026-12-20, for the greedy spiral #442): keep a
share, the Loop Hero way. After the Gaoler's first kill a wipe keeps every piece the heroes wear (found this run too: banked now) and
loses this run's finds in the bag and its gold; Souls stay as before. **Flag:** dungeon.md had rejected exactly this in #256 ("keeping
only what the party wears", when it was the whole penalty); Paweł's decision reopens it as the share kept.
What shows it: the stake ("unbanked 3 items · 420 g"), the tooltips and the run card count the bag only; worn gear never has the
dashed mark; the wipe hold crumbles the bag's finds only (`test/fallen.py`'s stills: Dutch's ring stays on him). The item card's
unbanked line adds "Worn by a hero, it is safe."
**Build calls, for Paweł's review:**
- Flee keeps worn gear too (it left this floor's worn finds before): a Flee must not cost more than a wipe. Its window drops the "N worn" count.
- A forced night end (dawn, unplugged) keeps worn gear the same way (dungeon.md said it took worn run gear), so the mark never lies.
- The Gaoler's first-kill still and feed line said "A wipe takes what you wear.", now untrue: changed to "A wipe takes the unbanked
  loot." The still's card is the design chat's words: say if you want other ones.
- The bank's card still counts the worn finds as the run's.
Found on the way and fixed here (#509): a run item taken off a hero, or swapped out, came back to the bag banked. Under the new rule
that would bank anything by putting it on and taking it off; the entry now takes the item's run mark and floor back.
New `test/keepworn.ts`; `test/thrown.ts` and `test/fallen.py` updated (they checked the old rule).
Sims (seeds 1 to 3, 3 nights; 0.357.0 → 0.358.0): identical on 9 of 12 lines (Monday is in the grace period); the good bot's seed 1
moves (Monday 5 runs instead of 7, Tuesday depth 5 → 7, Wednesday 8 → 9, gear ilvl 5.5 → 7.0 on Wednesday). Greedy bots (`GREEDY=1`,
seeds 1 to 6, 7 nights): wipes 56 → 49 in the week, Sunday 10 → 4 (the most on one night 4 → 3), Sunday depth 20.5 → 22.5 on average,
the party's gear share of attack on Sunday 0.33 to 0.82 → 0.76 to 0.89 (seed 5 had been stripped to 0.33). The seeded greedy bots
never spiralled this badly; the unseeded spiral of #442 is the case this answers.

## 0.357.0 (2026-12-20)

The tree is off on Monday in the rules too (#490). O3 (#459) said every gated id is `on(id)` in the rules, never only the picture; the
tree's screen was off on Monday but `buyNode` still took a buy, so the sim's good bot bought 8 to 12 nodes on Monday (the idle bot 7 or 8)
that no player could. Now `buyNode` refuses before the tree's night (Tuesday): no Souls spent, the refuse sound. **Build call, for Paweł's
review:** the gate is in the rule (the spec's way), not a bot that waits, so a dev call or any future caller is refused the same way.
`test/sim.ts` counts only buys that went through; `test/scripts/targets_consts.ts` counts the trees' totals on Tuesday (unchanged:
62 nodes, 3,329 Souls); `test/nights.ts` checks a Monday buy is refused and a Tuesday one goes through.

Sims (seeds 1 to 3, a 3-night run; 0.356.0 → 0.357.0): Monday's nodes 12, 11, 8 → 0 (good), 7, 7, 8 → 0 (idle). Monday's depth 4, 4, 4 →
3, 4, 3; wipes 4, 3, 4 → 3, 2, 2 (good), 6, 4, 6 → 8, 7, 7 (idle). The 3-night good run: nodes 18 and 29 → 17 and 23 by Tuesday and
Wednesday, Wednesday's depth 3 → 8 and stars 2 → 3 (noise: Tuesday's buys land on different nodes). The scoreboard (`test/targets.py`):
B2 (nodes on night 1, target 1 to 2) 2.1 → 0, so **flag:** B2's target predates O3 and can't be met with the tree off on Monday; it should
measure Tuesday (Paweł's call). Two scoreboard runs (it is not fully seeded: rows like A5 and B10 flip between runs): the Bellringer by Thursday 4 → 2 and 1 of 6
seeds (O1 fails), the Gaoler's first kill a night later on three seeds (2, 1, 1, 1, 2, 2 → 2, 1, 2, 3, 2, 2), the Inquisitor 1 → 0 of 6;
B4 (all four trees) 12.4 → 11 nights, still in band. The bots were a night of nodes ahead of a player, so the earlier boss pacing was
too kind: **flag** for the balance pass. Light Fingers re-measured: #508 (II on Tuesday for a player who
saves for it; not caused by this). Found on the way: `test/o8.ts` fails now and then (#507).

## 0.356.0 (2026-12-20)

Dutch's name tag (#374). **Paweł decided** (housekeeping, 2026-12-20; he asked for it from his playtest on 2026-12-10): Dutch gets the same
tag as Hixx, Hudzor and Arkbishop. Reverses party-voices §6 ("None over Dutch": he is the player, the tags marking the other three as other
players). Same rule as theirs: on the walk and at loot, never in a fight, hidden while he would speak (he never does), grey when he is down,
in his class colour (pale steel). Stills at x2 and x3, up and down (`test/scripts/tag_stills.py`, `test/shots/tags/`): clear of his plume
and his HP bar. **Flag:** Arkbishop's and Hudzor's tags nearly touch on the walk (before this change too). No rule change.

## 0.355.0 (2026-12-20)

Her heart mid-line (#502). **Paweł decided** (housekeeping, 2026-12-20): pixel a heart in her font for the bath text ("in the bath ♥ talk
after", drawn as a hollow box until now), and drop the guild chat's 👀 (#289: already gone since 0.334.2, nothing to do). **Build calls, for
Paweł's review:** the heart is the phone's own 5 x 4 heart, baked into the `tiny` face as a hand-drawn glyph (`CUSTOM` in
`tools/fonts/bake.py` now takes pixel faces too); mid-line it is in the text's ink (moon on her grey bubble), not pink: a text run has one
colour. At the end of a line the phone's pink sprite is unchanged. Only `tiny`'s atlas changed. Stills `test/shots/heart/` (new
`test/scripts/heart_stills.py`). No rule change.

## 0.354.0 (2026-12-20)

The grace-period line (#501). **Paweł decided** (housekeeping, 2026-12-20; settled rules §9's open item): after a wipe before the Gaoler's
first kill the run's card says "Nothing lost until the Gaoler falls." (was the placeholder "Nothing lost. You're still learning."). Same
length, so it fits where the old one did. **Flag:** the thrown-out still's card now reads "Nothing lost until the Gaoler falls." over "The
Gaoler throws out the fallen. Until he falls.": the same idea twice. Not changed (its caption is the design chat's); say if its third line
should go. Words only.

## 0.353.0 (2026-12-20)

The browser warns before the game is closed mid-night (#499; Paweł decided in housekeeping, 2026-12-20, from #79). **Paweł decided:**
for the playtest, closing during a night asks first, since the night is lost (only the town's fields autosave); resuming a night waits for
the Steam saves (#82). **Build calls, for Paweł's review:** the browser shows its own words (pages can no longer set the text), so "Tonight's
run is lost" can't appear in it; on while the night screen is up (the dungeon, town and real life), not on the title, in her evening or the
morning, nor when the dev panel's New player reloads; quiet under test automation unless a check asks, so other checks' reloads never hang.
New `test/leavewarn.py`. No rule change.

## 0.352.0 (2026-12-19)

Bash first, B2: the cast's feel (#493; spec `claude/loot-night-bash-first.md`, the approved mock). View only: the seeded sims are
byte for byte B1's (0.351.0). **Paweł decided** (as 0.351.0; 2026-12-19 08:16): the mock's feel is approved as drawn; Bash is a
shield slam, the icon changes. **My calls (design chat), for Paweł's review:** the timings and sizes as the spec lists them, the
placeholder icon. **Build calls, for Paweł's review:** below, marked.
- **The cast** (`BASH_FX` in tuning.ts): from the press, Dutch steps 1 px back with the shield up (0.07 s), lunges 6 px (7 on a boss),
  the shield 2 px ahead, no sword swing, and eases back. The rules still hit at the press; the picture lands at 0.12 s: until then
  the target keeps its HP bar, its wind-up and its tags, its numbers wait, and the old Bash arc is gone.
- **The contact:** a freeze of the battle's clock (0.06 s, 0.10 on a boss), the target moon white through it, a moon star then
  pale steel, a dithered ring on a boss, steel sparks (never gold), umber dust, the shake (2 px over 0.25 s, 4 over 0.45 s), a 3 px
  knock-back eased back while Staggered, the head a pixel back for 0.35 s, the HP chunk pale then draining. Reduced motion: no
  freeze, no shake. Bash's press has no hit-stop of its own any more (its freeze is at the contact).
- **A broken wind-up:** in the frozen frame a moon crack at the fill line and the name in moon; then 3 px shards fly and fall in
  their crimson and dark, the letters fall, both fade through the dither over 0.6 s; the floor rings collapse over 0.12 s; the boss
  stumbles 4 px; the Gaoler's ball flies off the whirl, bounces, lands with umber dust just short of its resting place, and he
  drags it back at 2.4 s.
- **Sound** (re-baked): `rpg_bash` whoosh under the lunge, the blow at 0.12 s with a short metal ring; `rpg_interrupt` an anvil clang
  and shard ticks at 0.12 s, the ball's thud about 0.9 s later; the wind-up's own sound cuts at the contact, not the press.
- **Icon:** a heater shield driven up through the red arc (placeholder, 13 x 13, the knight's tile).
- **Build calls:** the star and sparks sit at the target's near edge, not the shield's (in the arena the lunged shield stops 13 px
  short of the front enemy and over 100 px short of a boss; the mock had them touching). The ball falls in front of him once it is
  below his head (it starts behind him on the whirl's far side). The shards and dust fade out through the dither as the spec says
  (the mock's code faded them in).
- #495: the shake's uncovered edge was `#000` (off the palette); now Moonwell's void. Found on the way: #496 (`test/sound.py`'s her
  loops) and #497 (`test/juice.py`'s six casts) fail on 0.350.0 already, not fixed here.
- `test/scripts/bash_gifs.py`: the GIFs (real time and 1/4) and the palette count; `docs/review/bash-first/`.

## 0.351.0 (2026-12-19)

Bash first, B1: Bash is Dutch's skill 1, Taunt the tree's unlock (#492; spec `claude/loot-night-bash-first.md`). Gameplay.
**Paweł decided** (2026-12-18 19:19, 19:21, 20:51; 2026-12-19 08:16; 21:36 "yes", shipping with the KEEP misses below): Taunt is
boring as Dutch's first skill, and on Monday it's the only one a player has; Bash moves to slot 1 (key 1), Taunt becomes the tree's
first unlock; Bash is a shield slam (the icon changes, not the animation, B2); the mock's feel is approved. **My calls (design chat),
for Paweł's review:** the tree changes, the save migration, the teaching words, the balance targets and lever, the placeholder icon,
the B1/B2 split. **Build calls, for Paweł's review:** the node ids stay by position (below).
- **The slots:** Bash skill 1 (key 1, cooldown `BASH_CD` 8 now in tuning.ts), Taunt skill 2 (key 2). Dutch starts with Bash; Taunt
  only through the unlock `s2` (same place, same cost), never on Monday. Taunt's own rules unchanged (`TAUNT_DR`).
- **The tree:** the rule pairs follow their skill (Cleaving Bash and Concussion on skill 1's branch, need nothing; Hold the Line and
  Thorns on the unlock's), the stats too (Crushing, Bulwark), the autocasts too (a1 Bash, a2 Taunt). Rally Cry is Taunt's card (slot 2);
  the Last Lantern resets Taunt (slot 2).
- **Saves:** node ids stay by position, so an old save needs no rewrite: its bought unlock now gives Taunt, and a rule or stat
  bought on a branch reads that branch's new one (Cleaving Bash on r2a reads Hold the Line). Rejected: moving bought ids with their
  skill (a Taunt rule would sit under an unbought unlock). `test/bashfirst.ts` loads a real 0.350.0 save (`test/fixtures/`).
- **Teaching:** Bash's tooltip "Dutch slams his shield into the front enemy for {dmg}. It's Staggered (stunned) for a moment. It
  also breaks a SMASH the boss is winding up." The `windup` step names the best answer owned with its key ("Press [1] before the bar
  fills. Bash breaks it."; braced: Taunt [2], Ward [X]) and lights it. The Gaoler's meet line names only what the player owns
  (Monday "Boss: The Gaoler. SMASH hits everyone. Bash breaks it."; Ward and Taunt added once owned).
- **Balance (KEEP missed, accepted by Paweł):** the Gaoler for a fresh save is harder (Bash breaks one Smash, then he braces and the
  next lands in full; Taunt caught every one): harness 1:on 53% -> 39% (band 85-92, already out before). C7 attempt 1 -> 1.5. K2 on
  the no-skill row 40% -> 40%; Dutch first down in the good bot's falls 80% -> 51%. targets.py: A2, B2, B10, E2 (Saturday stars 2.5 ->
  2.8) lost; A5, B3, E1, O1, O2 won. Seeded good Monday: depth 4,3,2 -> 4,4,4, Souls 137,116,38 -> 208,196,118. The lever (BASH_CD 5,
  10, 12) moved none of it. Tables on #492.
- `test/sim.ts` `KTRACK=1`: the #377 Knight tracker rebuilt (counting only). Found: #494 (an empty pool opens a dead pick, reachable
  now that Dutch's Tuesday pool is one card).

## 0.350.0 (2026-12-19)

Goblin Fuel as a rush, F5: the night and the look (#487; spec `claude/loot-night-fuel-rush.md` §4, §6). Gameplay. **Paweł decided**
(2026-12-18 15:44): Goblin Fuel moves to Tuesday; **(15:54, my 15:44 calls approved)** 3 cans in the drawer on Tuesday, curios move from
Tuesday to Wednesday, the Fuel's step early Tuesday before Tiredness rises; the frantic look.
- **The week:** `fuel` is Tuesday's (the Drink button, the drawer topped up to 3 each night); `curios` Wednesday's, with the chest rooms
  that share it. Snack runs stay Wednesday's, so the first night with cans has no hunt for them.
- **The step:** `fuel` comes in a fight on Tuesday after the party's keys and before 22:00, once her sticky note is read (it covers the
  corner); the first yawn stays its fallback. His thought "(Goblin Fuel. A few rooms of going nuts. Then I pay for it.)", the gold line
  "Press [G] to drink: a rush for the lit rooms. Then a crash." (`rev` 2). It lights the Drink button and the corner's pips, which
  preview the rush's rooms and the crash while it's up (the moment test). The `cans` step moves to Wednesday (the first night with cans
  and snack runs); Friday's story drops its Goblin Fuel page.
- **His look** (the webcam, code-drawn): the rush: eyes wide, a too-wide grin, a bead of sweat, his shoulders bobbing with his leg
  (`RUSH_BOUNCE_HZ`); the crash: slumped lower, glasses down his nose, a slack mouth, a slow blink (`CRASH_BLINK_EVERY`,
  `CRASH_BLINK_SEC`). One sprite: his layers keep their order. AOJ unchanged.
- **My calls, for Paweł's review:** his leg and mouse hand aren't in any view (the webcam shows him from the chest up), so the leg is his
  shoulders' bob and the hand's twitch isn't drawn; no faster click sounds (there is no idle clicking to speed up); chest rooms move
  with curios (one id); the `cans` step and Friday's story as above; the step waits for her note.
- **Sims** (good and idle, seeds 1 to 3, the 3-night runs; before = 0.349.0): Monday the same. 3-night good: night 2 (Tuesday) the bot
  drinks once (Tired 53 at 01:00 → 6), depth 10 → 8, Souls 251 → 305; night 1 Souls 285 → 280. 3-night idle: depth 3,2 → 2,3, Souls
  77,95 → 95,96, Tired at 01:00 34,40 → 48,47 (no curios on Tuesday). Week (seeds 1 to 3): Tuesday good depth 5,5,4 → 4,4,4, Souls
  120,160,99 → 161,138,159, Tired at 01:00 55,53,53 → 3,3,3, one can each; Tuesday idle Souls 57,57,57 → 19,57,38 (no curios);
  Wednesday good one can each, Tired at 01:00 51,50,51 → 1,0,1, depth and Souls the same; Thursday good seeds 1 and 2 one can, Tired
  51 → 1; Thursday idle Souls 76,114,133 → 95,38,95. Catches unchanged everywhere but Wednesday idle seed 2 (4 → 3). Friday to Sunday
  the same. The good bot drinks at Tired 50+ (`FUELBOT=tired`), so a can lands near midnight, too late to move depth; Tired at 01:00 is
  low because its bill hasn't landed yet when the night ends.
- **A boss with a can:** `RUSH_ON_BOSSES` is off, so a can changes nothing in a boss fight (F2's bench, with the rush on the boss: the
  Bellringer's first-try wins 68% → 100% at x2 and at x1.5).
- Tests: `test/nights.ts` (curios and chests from Wednesday), `test/week.ts` (Goblin Fuel Tuesday's), `test/rooms.ts` (Wednesday),
  `test/stages.ts` (G lit from Tuesday), `test/answers.ts` (Wednesday's tea run with the cans hidden), `test/tutweek.py` (Tuesday's
  `fuel` step with the pips lit, Wednesday's `cans`). Review: `test/scripts/fuelrush_gif.py` (a GIF at x2 of the rush and the crash
  with him in the webcam).

## 0.349.0 (2026-12-19)

Goblin Fuel as a rush, F4: the Trick pour's tiers (#486; spec `claude/loot-night-fuel-rush.md` §5). **Paweł decided** (2026-12-18
15:44): CHUG becomes Clean burn, Wired goes; **(15:57, my call approved)** SIP becomes Extra fizz, Hush goes.
- SIP **Extra fizz:** this can's rush lasts `TRICK_SIP_ROOMS` (1) more room (on a pour of 60% or more; the pips show the longer rush).
  GULP Sharp ears and GOBLIN MODE Lucky can as built. CHUG **Clean burn:** this can's bill (Tiredness and the crash) is skipped; the can
  still counts toward tonight's multiplier and the faint.
- Hush (nothing left to silence since F3) and Wired go, with Wired's status-row icon and its line in the Tired tooltip. The end card's line
  names the new bonuses: "TRICK POUR 18,240: CHUG. Extra fizz, Sharp ears, Clean burn."
- Not changed: the break's steps, the pour, the Trick pour's scoring and callouts.
- Seeded sims (the 3-night runs and the week): byte for byte the same as 0.348.0 (the bots don't score the Trick pour).
- Tests: `test/trick.ts` (Extra fizz's rooms, Clean burn's skipped bill and counted can, no rush under 60%, Wired gone, the end card's
  words); `test/status.ts` without Wired.

## 0.348.0 (2026-12-19)

Goblin Fuel as a rush, F3: Tiredness stops calling her, and the break makes no Noise (#485; spec `claude/loot-night-fuel-rush.md` §3,
§5.0). Gameplay. **Paweł decided** (2026-12-18 15:44): Tiredness never brings her to the door; **(15:54)** at 90+ microsleeps come twice as
often; **(15:57)** the break makes no Noise (spills, coughs, clanks): the drink never brings her by any path.
- Her door rolls lose the Tired 90+ term (+0.15 a roll in `apartment.ts`). At Tired 90+ (`TIRED_WRECKED`) the microsleeps' countdown runs
  at `WRECKED_MICRO_MULT` (2). The Tired tooltip's 90+ line is "Your eyes close more often." (the next-step line follows).
- Opening the can, a cough and the toss's clanks add no Noise and wake nothing; their sounds still play. `MONSTER_QUIET_NOISE`,
  `MONSTER_COUGH_NOISE`, `MONSTER_CLANK_NOISE` are gone. The cough's line drops "(Noise)". SIP's Hush now has nothing to do (F4
  replaces it with Extra fizz).
- Seeded sims (good and idle, seeds 1 to 3, the 3-night runs): the same as 0.347.0 (nobody reaches Tired 90+ or drinks Monday to
  Wednesday). The week (Monday to Sunday, both bots, seeds 1 to 3): 39 of 42 the same. Thursday's idle bot (up to dawn, Tired 90+): seed
  1 her visits 9 to 8 (one peek fewer), the rest the same apart from the dice; seed 2 the same opening, then the night drifts: her
  visits the same count (8), but this time she pulled the plug before dawn (ending unplugged, Mood 94 to 100; wipes 10 to 9). Friday's
  good bot seed 1, the night of its one can: her waking bar's peak 73 to 71 (the can no longer adds Noise). Depth, Souls, catches,
  stars and cans unchanged in every run.
- Tests: `test/fuel.ts` (her door rolls with the same dice at Tired 0 and 100: the same 77 doors; the microsleep countdown x2 at 95;
  the break adds no Noise awake and wakes nothing asleep); `test/status.ts` (the 90+ line); `test/trick.ts` (Hush has nothing left to
  silence).

## 0.347.0 (2026-12-19)

Stage layouts, the YOU card (#488, the audit's last hole; spec `claude/loot-night-stage-layouts.md` §5). View only. **Paweł decided**
(12-19 08:58): build the proposal: one meter centred against the Drink button; Monday left as it is (no card, the game chat fills the
column).
- The YOU card lays out what's on tonight: Tired alone (Tuesday, Wednesday) sits centred in the card; Tired and Zone stack as before
  (Thursday on). **My call, for Paweł's review:** with no Drink button tonight (Tuesday to Thursday until F5 moves Goblin Fuel to Tuesday)
  the bars run to the card's right edge, so its right side isn't an empty space either. A lone meter's hover covers the card's height.
- Stills at x2 `test/shots/stages/you_card_x2.png`: Tuesday as now, Tuesday with Fuel moved (a local build with Fuel on Tuesday, not
  committed: what F5 will show), Thursday, Friday.
- Seeded sims: the desk's drawing only, byte for byte the same.

## 0.346.0 (2026-12-19)

Every panel designed for every stage: her panel and the skill bar (#488, #489; spec `claude/loot-night-stage-layouts.md` §3 to §6). View
only. **Paweł decided** (2026-12-18 19:02, 19:03): wherever UI is hidden, the panels are laid out to look good at every stage, from hidden
to full. **(19:14)** her panel approved as mocked; a slot that comes later is an empty socket (the packed, centred bar rejected).
- **Her panel (§3):** a sunken stats card anchored 3 px above the panel's bottom, one row per meter on tonight, 10 px apart: Mood,
  Caught (their own rows now), Goodwill from Wednesday, Noise from Tuesday; labels at x 8, values from 48, bars 76 wide, numbers at 139,
  the ear at 30. The card's top 333, 323, 313 by night; her note is lined paper down to it (51, 41, 31 tall). Asleep, the Noise row
  becomes **Waking** in its place and her window's ASLEEP bar goes; her note reads ASLEEP "She is asleep. Loud things can wake her." /
  "She is stirring. Keep it down." past the mark. The empty button slot (since #57) is gone. Her answers' window grows up from 2 px
  above the card (from Wednesday about 18 px higher than the old 329: it covers that much more of the webcam, as the spec flagged).
- **#489, Monday asleep:** no Waking row (nothing can wake her on Monday: Noise is Tuesday's) and the note "She is asleep. A quiet
  hour."; `test/stages.ts` checks nothing fills her waking bar on Monday.
- **The skill bar (§4):** the layout never changes; every slot not on tonight is an empty socket in its place: the other heroes' on
  Monday and Dutch's 2 and 3 on Monday. The socket: the slot's well, darker inside, the broken halo pressed into the leather in its own
  tone with a dark lip under it (Moonwell, no new colour). No key tab, frame, hover, hit, tooltip or click; its key does nothing, not
  even a refusal (`slotSocket`). A downed hero's socket stays a socket.
- **The desk keyboard (§5):** keys that do nothing tonight stay plain keys until their night: Dutch's 2 and 3 before the tree, the
  others' rows before their keys, G before Goblin Fuel (H as before). Every lit key's glow is now drawn per frame, as H's was.
- **My calls, for Paweł's review:** the halo's gap two pixels (wider read as a letter); the note shows as many of her lines as fit;
  the ASLEEP label kept the spec's caps; G added to the dead keys (the spec named the heroes' keys and 2 and 3); the socket check sits
  before the downed and locked checks, so a socket's key is silent everywhere.
- **The audit's holes, not built (stopped for Paweł):** the YOU card. Tuesday and Wednesday show TIRED alone with ZONE's row empty and,
  until F5 moves Fuel to Tuesday, the Drink button's place empty too. Proposal: one meter is centred against the Drink button (mock
  `test/shots/stages/you_card_proposal_x2.png`). Monday: the YOU card isn't drawn, the game chat fills the column, so the black is the
  chat's empty history, not a reserved box: proposal, leave it. The phone (Messages alone on Monday), the town's tabs, the floor map
  without Flow, the taskbar before Excel: no hole found (stills `test/shots/stages/audit_*`).
- **Found on the way:** the sim's bot buys tree nodes on Monday, which a player can't (#490); a socket is only an unowned slot, so the
  sims stay the same. `test/goblin.ts` fails now and then, unseeded (#491). `test/noisepanel.py` expected the far stage on a near room
  since H2 (0.341.0): it now uses the bedroom.
- Seeded sims (good and idle, seeds 1 to 3, the 3-night runs, and the week): byte for byte the same as 0.345.0.
- Tests: `test/stages.ts` (new: her rows and card by night and asleep, the notes, #489, the answers' bottom, sockets and their silent
  keys, the dead keys, Monday and Friday played past her bedtime with nothing moving); `test/ear.py`, `test/noisepanel.py` on the new
  geometry. Stills: `test/scripts/stage_stills.py`, `test/scripts/stage_audit.py` (test/shots/stages/).

## 0.345.0 (2026-12-19)

Goblin Fuel as a rush, F2: the rush and the bill (#484; spec `claude/loot-night-fuel-rush.md` §2, §2a to §2c; the bible's
`docs/design/fuel-rush.md`). Gameplay. **Paweł decided** (12-18): the rush and the bill in rooms; the multiplier x1, x2, x4 and the faint at
the 4th can; RUSH_ATTACK_MULT on a dev slider. **(12-19 00:20)** he can't pick x2 or x1.5, or whether bosses take the rush, before a
playtest, and wants something now that is easy to change.
- **The rush:** a can 85%+ IN YOU gives 5 rooms (60%+: 3) of attacks x`RUSH_ATTACK_MULT` (2) and cooldowns x`RUSH_CD_MULT` (0.6),
  Tiredness to 0, no microsleeps. Rooms tick in the dungeon only, when a fight is won or a stop is passed; a boss fight is one room.
- **The bill:** when the rush's last room is left, Tiredness +25 and 2 rooms of crash (attacks x0.75), both x the can's multiplier (cans
  tonight: x1, x2, x4), Tiredness capped at 100. Chaining as the spec's §2a: a can in a rush restarts it and adds its bill; a can in a
  crash ends it and the unpaid rooms join the bill. Under 60%: no rush, no bill, the can counts.
- **The 4th can:** before the pour, "Your head hits the keyboard. Out cold.", the night ends as Sleep with dawn's sleep debt, unbanked loot
  kept. The warnings after the 2nd and 3rd cans in the Drink tooltip and the inspect window; the drum-solo thought after the 3rd.
- The status row's Goblin Fuel and Sugar crash in rooms with the spec's tooltips; the Tired tooltip's last line; the inspect window and
  the Drink tooltip from tuning.ts at draw time; the pips (F1) now read the real rush, crash and bill. The old boost and crash numbers
  (`MONSTER_TIRED`, `MONSTER_BOOST_SEC`, `MONSTER_SPEED`, `MONSTER_CRASH_*`, `MONSTER_HALF_MULT`) are gone.
- **Verify first, found:** swings had a fixed length (`SWING_SEC` 0.42 s); at x2, 42 of 60 of the Rogue's stabs were cut short (x1 and
  x1.5 none). Hit and swing sounds at x2: 12.5 cues a second (8.4 without), at most 3 of one at once, the output's peak 0.20, nothing at
  full scale: no voice cap (`test/scripts/rushsound.py`). The boss bench with the rush on the boss: the Bellringer 68% first-try wins
  without a can, 100% at x2 and at x1.5. Both reported to Paweł before going on.
- **My calls, for Paweł's review (both switches, for the playtest):** x2 stays, and a swing shortens to `SWING_FIT` (0.9) of the gap to
  the next attack when attacks come faster than it lasts (the animation system's one change; at x1 and x1.5 every swing keeps 0.42 s, none
  cut short at any speed now). `RUSH_ON_BOSSES` false: a boss fight pauses the rush and the crash, his room spends nothing, his pip isn't
  lit, and the tooltips say "A boss fight pauses it."; the dev panel's Real life tab toggles it, next to the speed slider. The crash pauses
  too (one rule). The faint has no morning picture of its own yet; the crimson warnings are the Drink tooltip's red lines.
- Seeded sims (good and idle, seeds 1 to 3, the 3-night runs): the same as 0.344.0 but the two new log fields (`fuelCans`, `tired01`),
  since Fuel is still Friday's (F5 moves it). The week (Monday to Sunday, both bots, seeds 1 to 3): 39 of 42 the same; the 3 nights the
  good bot drank its one can (Friday seeds 1 and 2, Sunday seed 1) keep their depth, Souls, catches and stars. The sim's `FUELBOT`
  (tired, boss, none) and `RUSHMULT` choose how the bot drinks.
- Tests: `test/fuel.ts` (new: rooms in the dungeon only, chained bills, the night's multiplier, the 4th can, the boss pause and its
  switch, the swing's fit); `test/status.ts`, `test/loot.ts`, `test/trick.ts` and the Chrome checks moved to the night's fuel state.

## 0.344.0 (2026-12-18)

Goblin Fuel as a rush, F1: the rooms on the pips, the look only (#483; spec `claude/loot-night-fuel-rush.md` §2a, §8). **Paweł decided**
(15:54): the rush and the crash last a number of fights, and the pips the drink covers are highlighted so the player can plan. The rules
are not wired (F2): the pips read the night's `rushRooms`, `crashRooms` and `cansTonight`, which nothing sets yet. View only.
- The corner's pips: a 1 px frame round each pip, acid on the rush's rooms (from the room he's in), crimson on the crash's after them;
  what runs past the floor's door shows as "+N" after the door, acid for the rush, crimson for the crash. The same, dashed, while the
  desk's Drink button is pointed at (the next can's rush and its bill at tonight's multiplier).
- **Acid on the RPG screen:** the can's own green (`#b8e637`, the drink's acid ramp) as a UI-only slot after the RPG's 32 (by index,
  never in the dither), as Flow's yellow is. The spec says "no new colours (acid is the can's UI-only ramp)": it is the can's colour,
  new to this layer. Flagged.
- `RUSH_ROOMS` 5, `RUSH_ROOMS_HALF` 3, `CRASH_ROOMS` 2, `FUEL_BILL_MULT` [1, 2, 4] in tuning.ts (start values; only the pips read them).
- **My calls, for Paweł's review:** the frame 11 px wide round the 7 px pip, its bottom row clear of the "here" tick; neighbours share
  their edge, so a rush reads as one strip; the preview dashed (the same colours, every other pixel), the live rush solid.
- Stills at x2 and x3 (`test/scripts/fuelpips_stills.py`, `test/shots/fuelpips/`): a rush inside one floor, a rush that carries to the
  next floor, the preview with the real mouse on the Drink button, the crash alone.
- Seeded sims (good and idle, seeds 1 to 3, the 3-night runs): byte for byte the same as 0.343.0.

## 0.343.0 (2026-12-18)

Watching her, H4: the lean's cost (#481; spec §5, §6). **Paweł decided** (15:08): A, spotted, she comes to check; B, the door creaks
into the Noise bar. Gameplay. The Noise rework (0.318.0 to 0.324.0) is on `main` since 0.335.1, so B has its bar and chips.
- **A.** When the red bar fills: her bubble "Enjoying the view?", the lean ends and the door shuts, then she walks over: a peek from the
  room she's in (H2's near or far), never a fake-out or a look-only visit; Excel up passes, the game up is a catch. Her doorway line
  is a new cause of N4's first line: "Saw you peeking. Working hard?" / "Hi, spy." / "Done staring? Show me your report." (the design
  chat's start words). The spotted reward is gone (`LEAN_SPOT_GOODWILL`, `_GW`, `_MOOD` retired). Never in Monday's scripted first
  lean (it never spots) and never while the first Monday's turn holds her. The playtest log writes `spotted`.
- **B.** The slit opening (the turn finished) adds `LEAN_OPEN_NOISE` 5 x her hearing now to her Noise bar, with a chip at your door and a
  slower creak, from Tuesday (Noise's night; Monday nothing, no chip, no sound). A hold let go during the turn makes none. The wheel's
  two-notch creak stays.
- Monday's `lean3` gains his thought: "(If she sees me, she'll come and check.)" (start words).
- Found by the lean bot and fixed here: as she set out, the door's crack (still closing) saw her in the hallway, and `peek.ts` rushed
  her over as a hallway sighting (Mood +73, 1.2 s to the door). Spotted now shuts the door at once.
- Seeded sims (good and idle, seeds 1 to 3, the 3-night runs; the week DAY 0 to 6): byte for byte the same as 0.342.0 (no bot leans).
- **The lean bot** (`test/sim.ts`, `LEAN=careless|watch`, `LEANHOLD` 12, every 40 s, while she's where the lean shows), the week, seeds
  1 to 3, 0.342.0 against 0.343.0. *careless* (never lets go at her tell): spotted 61 to 50 times; each spotted visit walked over and
  the bot (instant) hid in time, 0 caught on them; catches 7 to 10 in all; Goodwill at the night's end summed 819 to 616 (the +10s
  gone); stars 38 to 37; depth 90 to 92. *watch* (lets go at the tell): never spotted; catches 4 to 6, Goodwill 935 to 850, stars 50 to
  48 (the creaks bring her sooner); depth 100 to 102.
- **Flag (a rule question for Paweł):** a spotted visit he hides from is a plain peek pass (Mood -5), so being seen costs only a slow
  hand; the bots can't judge that. Option: no pass Mood on a spotted visit. Not changed.
- `test/lean.ts`: spotted gives nothing and sends her (near and far); the creak's Noise by her room on Tuesday, none on Monday, none in
  the turn. `test/leancost.py` (Chrome, x2 and x3, the real mouse on the door): the creak's chip, her line, her near walk, the spotted
  door line, no Goodwill; Monday nothing. Stills `test/shots/leancost/`.

## 0.342.0 (2026-12-18)

Watching her, H3: her activities in stages, sound and picture (#480; spec §4, §6, §7; `docs/design/watch-her.md`). **Paweł decided**
(15:03, 15:08, 15:28, 15:33): every activity tells how long is left by its sounds or, for yoga and the TV, by sight; the TV gets audio;
the kettle keeps its length; yoga six poses, each with its own tell. View and audio only.
- `data/herStages.ts`: each activity a fixed list of stages (the spec's shares) before her end cue, read from her timer, no dice. Each
  stage's loop replaces the activity's one loop, its one-shot plays as it starts, its tick now and then; the end cues: the kettle's
  click, pour and stir (cocoa after 23:00, `COCOA_CLOCK`, a longer stir), the phone's "okay... okay" then "bye". 25 new placeholder
  sounds, synthesised (`tools/sfx/her_stages.py`): one table in `docs/design/watch-her.md` §7 for Paweł's sound pass. Her arrival makes
  no sound of its own now (the toilet's flush and the bath's tap are stages).
- The lean: the kettle's three pictures by its boil, the couch's bowl by the show, the sheet mask and the routine by what she does. The
  TV's four stages (intro bands flashing, the episode's cuts, the climax's faster warmer cuts and stronger light, the credits) and the
  yoga video's instructor in her six poses. No new colours.
- Yoga (batch 5, AI placeholders listed with their fallback): `tools/art/key_green.py` keys the green-screen JPEGs (0 green pixels kept
  in any opaque edge); `her_lean_pass.py` sizes them by her leg length, matched to the built sprites, each tell at its pose's size.
  Six poses (`her_lean_yoga_1`, `_warrior`, `_dog`, `_2`, `_bridge`, `_3`) and six tells (`_tell`, `_tell_warrior`, `_tell_dog`,
  `_tell_sit`, `_tell_bridge`, `_tell_lie`); all eight new files or none (then yoga's three stages and one tell).
- Monday's `listen` thought names the room's reach (near: "Right next door. From there she's here fast."; far: "Far away. I'd hear her
  coming for a while."), the spec's words for Paweł to rewrite.
- **Flag (Paweł's call, unchanged):** `yoga_warrior_curious` breaks the pose (arms up, a narrow stance).
- **Assumption, verify by ear:** the levels and how the stage sounds overlap through the door; review clips
  `docs/review/watch-her/stages_clear.mp3` and `stages_through_door.mp3` (every stage in order, about 2 minutes).
- Seeded sims (good and idle, seeds 1 to 3, the 3-night runs; the week DAY 0 to 6): byte for byte the same as 0.341.0.
- `test/herstages.py` (Chrome): every activity's stages in order, each loop and one-shot in the game's sound log, the end cues, cocoa
  after 23:00, the shut door's low-pass; every sound decodes. `test/yogaposes.py` (Chrome, x2 and x3): each pose and tell 1:1 in her 24,
  flat blocks, the TV's four stages; stills `test/shots/yoga/`.
- `npm test` 99 of 99 (`test/tutorial.ts` checks the near and far `listen` words; `test/placeholder.ts` counts her 88 sprites).
  `test/leansprites.py` passes unchanged (each activity's three pictures fall on the same timer marks as before).

## 0.341.0 (2026-12-18)

Watching her, H2: near and far warnings (#479; spec `claude/loot-night-watch-her.md` §2). **Paweł decided** (15:08): approved. Gameplay.
- From a room next to yours (`ROOM_DISTANCE` next: the living room, the kitchen, the hallway) her walk to your door skips the far stage:
  her end sound, then the hallway and the handle. The room is where she was when she decided to come (H1's `doorFrom`; walking between
  rooms counts as the hallway; woken, the bedroom). Every kind that walks (peek, snack, chat, cuddle, a Noise visit, a wake-up); the
  tease keeps its own call; a near fake-out walks past in the hall stage only. Footwear and Sharp ears on top, as before.
- `NEAR_SKIPS_FAR` (true) in tuning.ts; the dev panel's Real life tab flips it (until a reload) so Paweł can play both ways.
- **Flag (the spec's numbers):** `TELEGRAPH_SEC` counts the time left before she looks, so today's walk was 5 s in all (far steps 2,
  the hallway 2.1, the handle 0.9), not 8.9; near it is 3 s, not 3.9. With the 1.5 s lag, from her first hallway step he has 1.5 s
  to press Tab (the spec's worst case said 2.4). Built as the rule says (skip the far stage); the length is Paweł's call.
- Seeded sims against 0.340.0 (good and idle, seeds 1 to 3, the 3-night runs; the week, DAY 0 to 6): every run but one differs (the
  walks' timing moves the dice). The good bot is caught 0 times on every night before and after (it hides the instant she sets out;
  the bots can't judge feel). Week sums, good: stars 62 to 62, depth 121 to 111, visits 172 to 166; idle: catches 51 to 49, visits 130
  to 126. Near is about two thirds of her walks (good bot 112 of 166).
- Idle catches by night, 12 seeds each (the playtest log's `catch`): Monday 28 to 25, Tuesday 48 to 49, Wednesday 47 to 46,
  Thursday 11 to 10, Friday 12 to 12, Saturday 19 to 15, Sunday 35 to 35 (200 to 192). **Flag:** "at least as many each night" is not
  met on Monday and Saturday. Monday's catches per checking visit (peek or chat) are the same (28 of 35, 25 of 31); far walks lost
  catches too, and H2 changes nothing at the door, so I read it as the shifted dice, not the rule.
- The fluffy socks plus near leave only the handle (0.9 s): no bot buys them (0 such walks in the sims); with them on, every near walk
  (two thirds) is a catch unless he hid at her end sound.
- `test/watchher.py` (Chrome, x2 and x3): the real Tab both ways 1.5 s (the switch's record and the wall clock); near walks from the
  kitchen, the living room and the hallway go hall, handle, in at about 3.0 s with her steps in the sound log; far from the bathroom
  and the bedroom about 5.0 s; the toggle off makes the kitchen a far walk; a near fake-out passes in the hall only.
- `test/wardrobe.ts` walks her from the bathroom (far) for the footwear checks, and checks slippers from the kitchen: near starts in the
  hallway, still early. `npm test` 99 of 99 (`goblin.ts` failed once under load, passes alone).

## 0.340.0 (2026-12-18)

Watching her, H1: the alt-tab lag is fixed (#478; spec `claude/loot-night-watch-her.md` §3). **Paweł decided** (15:03): the lag is
fixed, not random. **The design chat's number:** 1.5 s, both directions (the old range's middle). Gameplay.
- `ALT_TAB_LAG_SEC` is one number, 1.5 s (was a random 1.0 to 2.5 s). Quick Fingers still shortens it. One random draw less per switch.
- The playtest log's `catch` gains `why` (missed: never hid; lag: the switch still running; back: back to the game while she watched;
  away: an empty chair), `room` (the room she set out from), `near`, `feet` and `cause`; `visit` gains `room`, `near`, `feet`, `cause`.
  The apartment records the room she was in when she decided to come (`doorFrom`). Log only: no rule reads them (H2 does).
- `test/alttab.ts` never resolved a visit (the first Monday's turn holds her; #482, on 0.339.0 too): it clears the turn now and asserts
  the lag is 1.5 s both ways, the hall cue passes and the handle cue is caught, 200 of 200 each.
- Seeded sims (good and idle, seeds 1 to 3, the 3-night runs; the week, DAY 0 to 6, seeds 1 to 3): they differ from night 1, because
  the stream lost the lag's draws. The idle bot's nights 2 to 7 are byte for byte the same (it never switches after Monday's turn).
  Catches (the playtest log's `catch`, summed over seeds 1 to 3): good 0 every night before and after; idle Monday 8 to 7, Tuesday to
  Sunday unchanged (12, 11, 3, 3, 7, 8). Monday over 12 seeds: idle 28 before, 28 after (the 8 to 7 is the shifted stream, one seed).
  Good Monday's 3-night run: night 3 depth 4 to 10, gold 2028 to 604 (the stream).

## 0.339.0 (2026-12-18)

A full bag the player can see (#477; view, words and log only: no rule, no `tuning.ts` rule number; the one new constant, `LOOT_NOPE_FLY_SEC`, is a view timing). **Paweł decided** (the design chat's handoff of 20:01): the status row's AOJ group gets a "Bag full" entry (crimson frame, "full", the three tooltip lines) while the bag is full; a refused drop click or Space flies "Bag full" up in crimson; the floor map shows the bag's state in crimson; the Merchant gets the existing gold dot while the bag is full; the playtest log counts the full bag per night. Not a step, not a callout, not a bigger bag, no auto-sell.
- What happened before (verified in code, reported first): a click or Space on a drop with a full bag was refused (`sfx.bagFull()`, the bag count shook crimson for `LOOT_NOPE_SEC`), the drop stayed on the floor; Light Fingers' auto takes were silent. A drop that lands on a full bag raised the "Bag full! The drop waits on the floor." toast. Rare and better drops sink after their hold, commons gutter at the left edge, leftovers vanish at the floor's end or the portal. Every bag entry counts toward full: items, maps, feathers and Halo Shards (`bag.length >= bagSize`, 18, +2 from the Treasury).
- Status row (`statusView.ts`): the entry `bag`/"full", `bad`, last in the AOJ group, only in the dungeon; the tooltip words are `BAG_FULL_LINES`. Placeholder pouch icon in `kit.js` (11 x 11, existing colours only). It goes the moment one slot frees (sell, salvage, trash, equip).
- Fly-up (`live.js`, `rpgView.ts`, `loot.ts`): a refused manual take starts `n.bagNopeFly`; "Bag full" in crimson rises one row above the drop's name for `LOOT_NOPE_FLY_SEC` (0.9 s), blinking off at the end. The drop is untouched.
- Floor map: the floor map has no corner overlay (that overlay is the fight scene's); its unbanked words are the second line of the Town portal plate. **My call:** "Bag full" in crimson goes under the Flow line at top left (x 20, y 29; y 20 when Flow is not on yet), with the same tooltip, clear of the plate, the cards and the note.
- Town (`isoframe.js`): a 2 x 2 gold dot on a 4 x 4 dark ring at the Merchant sign's top right while the bag is full, and the line "Your bag is full." in his tooltip.
- Playtest log: `night_end` gains `fullSec` (seconds in the dungeon with a full bag), `leftFull` (drops lost, sunk or left on the floor while it was full, auto-salvage-eligible commons included) and `refused` (manual takes the full bag refused). Sims write them through `PLOG_OUT`; the default sim JSON is untouched.
- Tests: `test/bagfull.ts` (25 rules checks), `test/bagfull.py` (Chrome at x2 and x3: the row next to other icons over a boss and a curio card, the tooltip under the real mouse, a real click and Space on a drop, the real floor map, a real trip to town, the Merchant's mark on and off). Stills in `test/shots/bagfull/`.
- Seeded sims (good and idle, seeds 1 to 3, the 3-night runs): byte for byte the same as 0.338.0.
- **My calls, for Paweł's review:** the pouch's look (a placeholder to redraw); the fly-up's 0.9 s and 8 px rise; the map spot under Flow; the Merchant's tooltip line; the log counts seconds in the dungeon only. The tooltip's "New loot stays on the floor" is a little off when auto-salvage eats commons (they are salvaged, not left); flagged, words as specified.
- Built on 0.338.0 (`wip-bot-bank`), which sits on 0.337.0 and 0.336.0 (both unreleased): the versions are linear, the code is independent of #471.

## 0.338.0 (2026-12-18)

The sim bot sells when it banks (#471; measurement tooling, no game code, no `tuning.ts` number). **Paweł decided** (the handoff of 18:59): a bank, mid-night or between nights, runs the bot's own town routine
(the sell and salvage rules it already used between nights, for the `good`, `careful` and `distracted` bots); time-costing town actions stay between nights; `SELLBAG=0` is the old bot; the board is re-measured, the targets stay;
a stall detector in the reports, and a board run with any STALL fails. Not a retune, not a new sell rule, no discarded seeds.
- `test/sim.ts`: `townRound(build)` is the old `cityRound` with a switch. On a bank it plans the builds the bot would make (gold, materials and levels are tracked virtually) so it sells and salvages exactly what it would have
  before building, and builds nothing. A wipe sells nothing (as before); idle, greedy and probe bots never sell. The old opt-in `SELLBAG=1` is now the default; `SELLBAG=0` turns it off. Every sale is logged by rarity,
  with whether the item was an upgrade for someone who could wear it (`BANKLOG=1` prints a `BANKS` line a night; the default JSON lines are unchanged).
- Stall check: 3 banks in a row at floor 1 or 2 with the bag at bagSize - 2 or more, in a night = `STALL bot <kind> seed <s> night <n>`. In `depth.py` (exits 1) and as board row `T1`.
- `depth.py` prints the sold table (sold and salvaged at banks and between nights by rarity, upgrades sold, gold from banks, what the bag still holds: items, shards, maps, feathers).
- Seeded sims (good and idle, seeds 1 to 3, the 3-night runs): `SELLBAG=0` is byte for byte 0.335.1's. New bot: the idle runs are byte for byte the same (it never banks). Good seeds 1 to 3 differ from night 1 on in gold
  (283 to 456, 248 to 518, 228 to 442; seed 3 also 3 more equips); the good 3-night run diverges on nights 2 and 3 (night 3: depth 2 to 8, checkpoint 1 to 6, 2 to 3 stars, gold 731 to 2153).
- **Paweł decided (option B, 19:59):** "bag full" counts items only. The routine sells items only, so feathers (up to 13), Halo Shards and maps stayed in the bag and the bot banked again at the first map: 20 STALL in the 7-night
  depth run and 4 on the board with every entry counted. With items only: 0 STALL on both. `BANKON=all` counts every entry again (the first 0.338.0 build). `SELLBAG=0 BANKON=all` is the 0.335.1 bot, byte for byte.
- Seeded sims with the new default: idle byte for byte the same; good seeds 1 to 3 differ from night 1 on (gold 283 to 292, 248 to 518, 228 to 442; seeds 2 and 3 end night 1 with a bag of 2 instead of 18).
- **My calls, for Paweł's review:** the STALL run count is 3 banks in a row (a night with 3 is a loop, one or two is a bad map); the routine is run as is (it sells epics and rares when short of gold; upgrades sold: about 0 to 0.2 a night);
  the board's boss rows (O1, O2) swing with the bot (O1 0 of 9 on the old bot, 4 with every entry counted, 2 of 9 on the shipped default), so a pass or fail on 9 seeds is not yet a finding.
- Measured values (targets unchanged), before (`SELLBAG=0`) and after, on `test/targets.py` with 9 good bots: see the build notes (`claude/loot-night-bot-bank-build-notes.md`) and `docs/design/balance-targets.md` (the bot).
- `docs/design/balance-targets.md`: "The bot" note (what it does on a bank, the stall check, measured this way from 0.338.0; earlier numbers are not comparable).

## 0.337.0 (2026-12-18)

Dim means dead (#475; spec `claude/loot-night-step-look.md` section 3b). **Paweł decided** (14:53): while a step is up, only what it teaches can be touched, tooltips
included. View and input only: no step's words, order, trigger or ending change, no rule changes, no new art, no new sound. The seeded sims (good and idle, seeds 1 to 3,
and the 3-night runs) are byte for byte the same as 0.336.0. Built on top of 0.336.0 (`wip-step-look`): if the look is rejected this branch is rebased.
- One gate (`deadAtFrame`, `main.ts`): a frame pixel is dead if a step is up, it is not in the lit area (the targets' shapes and outlines) and not in the step's box. The pointer's moves
  (stopped before every canvas's own handler, every hover state cleared), clicks, right clicks, wheel, the pointer's state (`ptrZone`), the tooltips (`drawTips`) and the keys ask it.
- Do step: a click on the dim reaches nothing, nudges the keycap and shows the pointer's "not now" badge for 0.6 s. See step and story page: a click anywhere goes on and is used up.
  Right click and wheel are dead everywhere under a step. A press that landed on a target carries its release (a drag onto another hero, the lean's held door).
- Keys: only the step's own key (and Esc). A step with no key named used to let every key through (Tab switched to Excel during `portal`); now none does. `cover` takes every key.
- A target keeps its own hover and tooltip. The renderer's cards (items, skills, hero and path cards) sit under the dim, so `PK.step` takes `holes` (the card's rectangle) and the card steps
  round the step's box and arrow (`tip.avoid`; the canvas and DOM tooltips too).
- `gear`'s drag variant has two targets: the item and the wearer's party card (`also: ['wearer']`, a new `tutRect` case); a step can list several targets, all lit, the arrow and box go to the first.
- Tests: `test/dimdead.py` (every layer under the dim, the target's tooltip above it, keys, Esc, wheel, right click, a see step's clicks). New test hook `window.__lnHover`.
- **Flags:** `test/tutmonday.py` fails its "guided first visit" check on 0.336.0 and on this version alike: the `home` step can open after the map is picked (#476, not fixed here).
- **Flags (my calls, for Paweł's review):** the pointer over the dim is the world's own Point; the arrow's area is dead; a step with a target off screen gates nothing; a band-docked
  skill tip does not step round the box; `path` lights one rectangle round all three cards.

## 0.336.0 (2026-12-18)

The step's look (#473; spec `claude/loot-night-step-look.md`, **Paweł decided** the look 2026-12-18). View only: no step's words, trigger or ending change, and
the seeded sims are byte for byte the same as 0.335.1 (see the build notes in the decisions log). **Stops here for Paweł's OK on the look**: the route's other steps are not rewired.
- No frame round a step's target. A 1 px Moonwell-gold outline follows the target's own pixels, `STEP_PAD` (2) px out (a round pad), static, clipped to the
  target's layer. Shapes: the town's buildings by their click mask, the lying phone by its body through the desk camera, every other target its rectangle.
- The dim is shade-down then the 50% void checker: each pixel goes to the slot of its own layer's palette (Moonwell 32, Graphite, her PC-98 16) nearest 0.4 x its
  colour (one map per palette, chosen by region), then the checker; both ramp in from the outline to full over `STEP_RAMP` (6) px by a 4 x 4 Bayer. The cut-out is
  transparent, so the live layers show through; the step redraws every frame (the 15 fps throttle is gone).
- The box sits beside its target, behind the arrow (edge = arrow tail + 3 px), centred on the arrow's axis, clamped in the frame and off her panel; side order:
  wanted, opposite, the other two; never over its target's lit area or outline, its arrow or her panel. None fits: bottom centre, and the debug overlay's Tutorial line
  says so. Story pages with a target are placed the same way; without one (`bed`, `selfie`, `tonight`, `lie` p1) the box is centred on the monitor's picture.
- The gold line and the keycap are in the `head` face (twice the old size; keycap 17 px); the box is as wide as its longest line + 28, at most `STEP_BOX_W` (300).
- New: `STEP_PAD`, `STEP_SHADE`, `STEP_RAMP`, `STEP_BOX_W` in `tuning.ts`; `src/render/stepLook.ts` (the look as pure rules); `gridFrame` in `present.ts` (the composed
  frame, read once a redraw, shaded into the step's own canvas). Tests: `test/steplook.ts`, `test/steplook.py`; `classdim.py` and `step_stills.py` updated for the new look.
- **Flags:** `lean2`'s target (the whole 68 x 290 corridor strip) leaves no room beside it, so its box falls back to the bottom centre and covers the strip's foot;
  eight thought pages need three or four rows at the box's width and make a taller box rather than being cut (`lie` x2, `sleep`, `new_tue` x3, `new_thu`, `target_sun`:
  Paweł's words, not changed). "Dim means dead" (spec 3b) is not in this version: #475. The cathedral drawn at 2x in 0.330.0/0.331.0 screenshots: #474 (not reproduced).

## 0.335.1 (2026-12-18)

**Paweł decided:** the ear's colour is lilac (0.335.0 had beige as a placeholder). `T.EAR_COLOR` is `'lilac'`; `test/ear.py` checks it. Flag, no change made: with a lilac ear
the waves at 1 and 2 are the ear's colour, and the strike at 0 (lilac on lilac) shows only where it leaves the outline. Closes #452. View only; sims untouched.

## 0.335.0 (2026-12-18)

The ear on her Noise row (#452; spec `claude/loot-night-noise.md` §3b, Paweł approved it 2026-12-14). It was built once and lost with the workspace on
2026-12-16 (stopped at the colour check); rebuilt. View only: the seeded sims (good and idle, seeds 1 to 3, the 3-night runs) are byte for byte the same as 0.334.0.

**Paweł decided (the spec):** a small ear at the left of the Noise row, 0 to 3 waves for how well she hears you right now, her 16 only; levels at the hearing multiplier
m: 0 waves at m 0 (the shower), 1 under 0.6 (the bath, the toilet, the sheet mask), 2 under 1.5 (her show, yoga, the phone), 3 from 1.5 (the kettle, the hallway);
lilac waves, crimson at 3, at 0 the ear alone crossed by one lilac line; never her room, never a number; blank asleep; its own tooltip.

- `earLevel()` in `systems/noise.ts` (the same `hearing()` the bar multiplies by, so the ear and the bar cannot disagree), `T.EAR_LEVELS`, `T.EAR_COLOR`; the view reads it
  (`herView.ts`), `ear9` draws it (`render/page/her.js`), a hit of its own after the row's (the last hit wins) with the tooltip: title "How well she hears you", the spec's line by level, foot
  "Loud things are cheaper when this is low."
- `test/ear.py`: each level at four of her activities (shower 0, bath 1, TV 2, kettle 3), the pixels (ear, lilac waves, crimson at 3, the strike at 0, no extra waves) at x2 and x3,
  blank asleep, the tooltip's words, the hit over the ear vs the row. Stills of every level in the three candidate colours: `test/shots/ear/`.

**My call, for Paweł's review: the ear's colour.** The spec says plum, and its own check says it fails: the stats' background is plum, so only the waves show. Of her 16, beige (the
row's label colour) reads best; lilac merges with the lilac waves. `EAR_COLOR` is `'beige'` for now (one word to change; `'plum'` and `'lilac'` are wired for the stills). The ear's
shape is a code-drawn 6 by 8 placeholder.

**Closed on the way:** #449 (N5) is superseded: the route spec keeps one `heard` step and retires the eight activity thoughts, and the ear's tooltip is where how-well-she-hears is told.

## 0.334.2 (2026-12-18)

Housekeeping from the backlog: two missing glyphs and the monkey's blind spot. Fixes #450, #467, #469, #470. No balance change: the sims are untouched (no rule changed; the sims never draw text).

- **#467:** the guild chat's "who is that?? 👀" is "who is that??" (the tiny font has no emoji; the text rules say atlas text only). `docs/design/screen.md` lists one asked-for missing glyph now, not two.
- **#470:** the item tooltip's power line used a ▲ and a ▼, which the tiny font lacks (a box on every hover). It is the item card's own form now: a moss "+ 4 power for Dutch" or a crimson "- 4 power for Dutch" (`ui/panels.ts`, `docs/design/loot.md`). The hero card's green ▲ is drawn as a shape and was never the problem.
- **#450, #469 (one gap):** `test/monkey.py` did not know the week-one stop, so every day after Sunday was the cliff screen and counted as STUCK. It presses the cliff through (map, chat, end card) and then uses the dev panel's carry-on into the repeat week, as a tester with the panel would. A full run: page errors 0, console errors 0, bad state 0, **STUCK 0** (days 8 to 13 are played now), missing glyphs only `silkb U+25C6` twice (the known ◆ in the silk face).
- Open: #466 (the pause that Resume doesn't lift) did not show in this run; the only thing that sets `paused` is Esc, so it stays open until it reproduces.

## 0.334.1 (2026-12-18)

Bug fix, found while looking at #468 (three Chrome tests failing). Fixes #468. No balance change: the tutorial is off in the sims, which are untouched.

- **A do step takes input only on its targets again.** Since O2 (0.324.0) a `//` comment in `src/main.ts` had swallowed the line that registers the
  "click off target" guard (`for (const t of ['pointerdown', 'click', 'contextmenu', 'wheel']) window.addEventListener(...)`), so a stray mouse click
  during a do step (the portal's "click the cathedral", the skills' "press 1") reached whatever was under it, with no nudge and no dead-input log.
  The comment is on its own line now. `test/tutorial.py` caught it (its "a real click off the target reaches nothing" check); the keys were never
  affected (the keydown guard has its own listener).
- `test/herasides.py` started on Tuesday, but the headset is Thursday's since O3 (0.330.0), so H did nothing there: it starts on Thursday now.
- `test/lean.py` already passes since O4 (the first stretch is Monday's).
- Not fixed, own issue: `test/tutorial.py` fails two more checks (a banked step coming back after a reload, the record) about one run in three
  while the machine is busy; five quiet runs in a row passed.

## 0.334.0 (2026-12-18)

O8, content for Thursday to Saturday (#464; spec `claude/loot-night-onboarding-route.md` §11.2, §11.3, §8). Content, not systems: one placed loot
highlight a night and eight placeholder Shop items with the gold dot. Everything the spec leaves open is my call, for Paweł's review (Flags).

**Paweł decided (the spec):** new placeholder Shop items appear Wednesday to Saturday (15:24); real-life buffs only, never RPG loot or gold;
placeholders for now.

- **Placed loot highlights** (`LOOT_HIGHLIGHT`, week one only, once a night, `Night.hi`): **Thursday** the first floor that can hold one plans a
  goblin room (never a boss floor, never the save's first floor); **Friday** the first elite or boss to fall adds a set piece for a hero in the
  party (a legendary if no set fits); **Saturday** the same kill adds a legendary. On top of the kill's own drops. Rare events go from 1 to 2 to 3.
  `genItem` takes `forceSet` for it.
- **The Shop's Extras** (a new tab from Wednesday; two items a night, `data/shop.ts`, numbers in `tuning.ts`): Wednesday Desk rug ($149, the Noise bar
  drains 40% faster) and Cold brew ($19, Tiredness down 20, once a night); Thursday Candle ($39, her Mood eases 10, once a night) and Diffuser
  ($249, her own visits 10% fewer); Friday Curtain ($249, what she hears asleep fills her waking bar 20% slower) and Hot cocoa ($29, Mood and
  Tiredness, once a night); Saturday Bath bomb ($49, +15 Goodwill, once a night) and Blanket ($349, a cuddle break 6 s longer). Prices sit against
  what the good bot earns (about 300, 670, 420 and 620 dollars Wed to Sat). Code-drawn 8 x 8 icons, plain words. The tab pages at five
  ("1 of 2", Next, back) and its labels shorten when four tabs show.
- **The gold dot** (§8): a 2 x 2 gold dot at the Shop icon's top right on both home screens, and at the Extras tab's edge, on a night that brings
  stock, until the Shop is opened.

**Before and after** (0.333.0 to 0.334.0; the seeded sims): the Monday and 3-night sims are byte for byte the same (12 of 12 lines): the highlights
start on Thursday. The 7-night good campaigns move from Thursday on (the extra drops shift the dice): seed 1 Souls 1,580 to 1,567 and the same
stalled bag (#471); seed 2 Bellringer killed night 4 to none (depth 10 to 12 became 6 to 7); seed 3 Souls 1,562 to 1,594 and 3 stars Thursday to
Sunday (before: 3, 2, 2, 3). Three seeds are a small sample: the campaign shift is dice as much as drops.

**Flags for Paweł (my calls, not decided):**
1. **Eight items, my effects.** The spec said "real-life buffs"; which buffs is mine. If a buff feels wrong in play, each is one line in `shop.ts`.
2. **Dollars are still in surplus** (B11, left as it is): the whole new stock is about 1,130 dollars against about 2,000 earned Wednesday to Saturday. Something is
   worth buying every night, but not everything is dear.
3. **Friday and Saturday come from an elite or a boss,** not from a map card. A player who never meets one on the night misses it (the Gaoler's floor 5 is a
   boss). Saturday's is a legendary, not a boss relic (the relic choice is run picks' and untouched).
4. **The Thursday goblin room is one room on one floor.** It is not a guaranteed catch.
5. **The gold dot is built for the new stock only.** The spec's other uses (the status row's first entry, the Flee button, a plot first affordable, the bag-full
   trash, the Halo Shard's button) are not in O8's checklist and are not built.
6. **No desk-phone dot:** the phone on the desk has no unread marker of its own (only the app icons do); the dot is on the Shop icon and the Extras tab.
7. **Week two** shows the Extras with no dot (nothing is new); its Home tab stays off in week one as O4 left it.

**Tests:** `npx tsc` clean; `npm test` 97 of 97 (`test/o8.ts` new); `python3 test/o8shop.py` (Saturday, the real mouse: dot, tab, two pages, a buy) and the
old `test/shop.py` and `test/unreaddot.py` pass. Stills: `test/shots/o8shop_*`.

## 0.333.0 (2026-12-18)

O7, the balance job (#463; spec `claude/loot-night-onboarding-route.md` §12, §14). §12's targets are in `test/targets.py`, the levers
that were measured smallest are in `tuning.ts`, and what a number could not do is listed under Flags for Paweł.

**Paweł decided (the spec):** Monday's enemy hidden HP is lowered until the good bot's Monday matches 0.328.0's; easing is never visible
(HP only, no new bar or icon); Souls a week back near 0.324.0's by the smallest lever; Bellringer by Thursday and the Inquisitor in the week
as the floors-of-rooms numbers said (4 of 9, 1 of 9).

- **Hidden enemy HP by night** (`NIGHT_SCHEDULE[].hp`, week one only, read in `makeEnemy` and the Gaoler's fight HP): Monday x0.27,
  Tuesday x0.45, Wednesday x0.40, Thursday on x1. The good bot's Monday after the route (Dutch's skills only) took 35.6 s an encounter and
  wiped on floor 1 to 3; at x0.27 it takes 12.8 s (0.328.0: 13.4 s).
- **The Ossuary's floors** `FLOOR_FIGHTS` [3, 4, 5] to [3, 3, 5]: the Crypt stays at 3 (the floor is 52 s, inside the 52 to 62 s band).
- **Visits** by night (`NIGHT_SCHEDULE[].visits`) 1, 1.65, 1.2, 1.3, 0.85, 1.9, 2.3 to 1.25, 1.1, 1.2, 1, 1, 2, 3.6, measured against the
  route's demand ramp (E1). Sunday's x3.6 pushes her door odds past 0.99, so on Sunday she comes at the shortest gap (11 s): `test/week.ts`
  now checks "between the shortest and the longest gap". Week two reads the same table.
- **`test/targets.py`:** new section O (O1 to O8, §12's rows); E1's row is the route's ramp (150, 112, 84, 63, 47, 35, 26 s); C5 counts boss
  wipes by the log's own `boss` flag (the old ids matched nothing).

**Before and after** (0.332.0 to 0.333.0; the seeded sims, `test/seed.mjs`):

| good bot | 0.332.0 | 0.333.0 |
|---|---|---|
| Monday encounter (seed 1, 2, 3) | 33.8, 35.2, 33.3 s | 12.0, 12.2, 11.4 s |
| Monday stars | 2, 2, 2 | 3, 3, 3 |
| Monday depth | 2, 2, 2 | 3, 4, 4 |
| Monday Souls | 38, 19, 38 | 154, 136, 79 |
| 7-night campaign, Gaoler killed (nights) | 4, 4, 4 | 2, 4, 2 |
| ...Bellringer killed | none, none, none | none, night 4, night 7 |
| ...Souls a week | 1009, 1086, 1083 | 1580, 1400, 1562 |
| idle bot, Monday wipes | 12, 11, 11 | 6, 7, 5 (stars 0, 0, 1; still ends asleep) |

The board (9 good bots, 36 bots in all; `python3 test/targets.py`, bots are not seeded so rows move 1 to 3 seeds between runs): Souls a week
median 1,613 (0.332.0: 1,200), O3 passes. Encounter by night Mon 12.8, Tue 7.3, Wed 7.0, Thu 6.4, Fri 6.8, Sat 8.3, Sun 9.0 s (0.328.0: 13.4,
9.5, 7.0, 6.4, 6.5, 7.9, 8.3). Demands a night: 3.7, 4.4, 4.4, 8.6, 9.4, 13, 15.9. Over the six runs I made while tuning, the Bellringer by Thursday was 0 to 4 of 9
seeds and the Inquisitor 0 to 2 of 9.

**Flags for Paweł (my calls, not decided):**
1. **The hidden HP lever is Monday to Wednesday, not Monday only.** Monday alone left Tuesday at 27.8 s an encounter (0.328.0: 9.5 s) and
   Wednesday at 15.7 s, so the same gap came back a night later. It is HP only, week one only, and gone from Thursday.
2. **The Bellringer by Thursday and the Inquisitor are not met by numbers I would stand behind.** The bots are not seeded in the board, so a
   run moves 3 to 4 seeds either way. The best lever I found was the Ossuary's third fight (0 of 9 to 3 of 9). The next ones would be the Crypt
   at 2 fights (Crypt floor 50 s, under its band) or the Inquisitor's HP; I did not take either. Do you want the Inquisitor in week one at all?
3. **Souls a week** is at 1,613 (about 1,700 wanted) with `FLOOR_FIGHTS` and the hidden HP as the levers; I did not touch Souls a fight.
4. **Wednesday's Noise visits (N1)** now run 4.4 a night against 8.7 in the 0.314.0 reference (the +30% never overshoots; the route's own
   Wednesday is thinner). Raising Wednesday's visits multiplier from 1.2 to 1.7 did not move it (5.2 against 5.3), so I could not
   reach it with this lever; I did not look for the cause.
5. **Rows now stale against their spec, left as they were:** C2 (a floor "about 40 s"; the floors-of-rooms bands are 52 to 62 s Crypt, 70 to 82 s
   Ossuary), B1, C3, C7. I did not rewrite them without your word.
6. **Week two inherits the new visits table** (it reads `NIGHT_SCHEDULE`); nothing else in week two moved.

**Found on the way:** #471, the sim bot portals from floor 1 all week when its bag fills with feathers, shards and maps (seed 1 of the
campaign, from Wednesday: depth 1 to 2, no Gaoler kill). The bot, not the game; not fixed so the sims stay comparable.

**Tests:** `npx tsc` clean; `npm test` 96 of 96 (`test/week.ts` updated: the visits by night, week two Monday, the longest gap).

## 0.332.0 (2026-12-18)

O6, Tuesday to Sunday (#462; the onboarding route, spec `claude/loot-night-onboarding-route.md` §7, §14). Each night's steps with their
set-ups, in the engine of O2 and the words of the spec where it has them. Anything the spec does not write is my call, for Paweł's review
(listed under Flags).

- **Tuesday:** `keys` (the first fight, a hero's first skill who isn't Dutch), `heard` (the Noise bar), `tired`, `sleep` (they got targets),
  and the town's `forge`, `tree`, `appraiser`, one at a time, each at its condition and each holding the next until it is done.
- **Wednesday:** `chatTab`, `chat`, `snack`, `goodwill`, `shop`, `text`, `zone`, `auction`. **Thursday:** `headset` (two seconds into the first
  run), `flow`, `dog`, `picks`, `chatHs`. **Friday:** `fuel` (rings the can at the first yawn; the inspect window no longer opens by itself),
  `cans`, `asleep`, `witching`, `comebed`. **Saturday:** `tease`, `towel`, `cuddle` (new), `lap`. **Sunday:** the plan story only.
- **Set-ups** (`tutSetup(id)`: the browser game only and the step not banked; bots and sims never have them, so the sims are byte for byte
  the same as on 0.331.0; tutorials off do not stop them): Tuesday's first kill is a scripted level (his shout rides on the Noise bar);
  Wednesday's first fights get a Ghoul so a hero stands out of his zone (up to `ZONE_SETUP_FIGHTS`, 3); her visits are scripted where a step
  needs one and safe on their first go (Wednesday's second visit a snack run, Thursday's first with the headset on a chat, Friday's first
  after he has drunk a snack run with the cans in sight, Saturday's first after a tease a cuddle when her mood is green).
- **The 20:00 stories** of Tuesday to Friday are rewritten for the new nights (`new_tue` to `new_fri`, revision 3, so a tester's old bank
  does not hide them; `new_sat` as built). The later nights' older callouts became his thought plus the gold line.
- **The town's steps wait for the run card's OK** (the summary stays over the town until clicked and covered the buildings), Monday's
  `merchant` and `home` included.
- **Fixed on the way:** Thursday's `chatHs` could never open once `chatTab` was banked and the Excel tab was not up (the trigger was an
  else-if behind `chatTab`).
- **Tests:** `test/route6.ts` (the spec's table: ids, kinds, revisions, words, set-ups off headless: 100+ checks), `test/tutweek.py` (each
  night in Chrome, real clicks and keys: Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday; stills `test/shots/week_*`), `test/tutorial.ts`
  and `test/tutgate.ts` updated. Seeded sims (good and idle, seeds 1 to 3, and 3 nights): identical to 0.331.0.
- **Flags, for Paweł** (the spec says one thing, the build does another, or the spec is silent):
  - `heard`: the spec says "the first time the bar passes the mark"; a level-up shout cannot take the bar to 50, so it opens on his first shout
    or when the bar passes `NOISE_SOON`, and Tuesday's first kill is a scripted level.
  - `comebed` stays a gold Pointer without his thought (your decision of #368).
  - The Ghoul on Wednesday's floor 1 is my way to put a hero out of his zone; if it feels unfair, `ZONE_SETUP_FIGHTS` is the knob.
  - The lines not written in the spec: the new 20:00 thoughts of Tuesday to Friday, and the thoughts of `keys`, `heard`, `forge`, `tree`,
    `appraiser`, `auction`, `cuddle`, `chatTab`, `chatHs`, `chat`, `snack`, `shop`, `text`, `zone`, `dog`, `picks`, `headset`, `fuel`, `cans`,
    `tease`, `lap`, `towel`; `goodwill` and `flow` are his thoughts now. All in `src/data/tutorial.ts`, for you to rewrite.
  - Run picks are Thursday's in the week table (`picks`), though their doc comments still say Tuesday.

## 0.331.0 (2026-12-17)

O5, Monday's route (#461; the onboarding route, spec `claude/loot-night-onboarding-route.md` §6, §14). The four chapters (the raid, the lie,
her, bedtime) as steps, with their set-ups and the words of §6. Anything outside §0 of the spec is my call, for Paweł's review.

- **Monday plays 20 steps, 4 of them stories** (it played 10 in a full run on 0.330.0, and about 29 callouts before the route): `tonight`,
  `portal`, `skills`, `loot`, `gear`, `path`, `home`, `merchant`, `lie`, `cover`, `back`, `steps`, `clear`, `listen`, `lean1`, `lean2`, `lean3`,
  `bed`, `phone`, `selfie`. A do step may now carry his own thought on top of the gold line (`TutDef.thought`, in parentheses; `skills`,
  `steps`, `home`, `lean1`).
- **Set-ups (they happen with tutorials off too):** the **placed first drop** (`placedDrop`: the first kill of Monday's floors 1 and 2 always
  drops an item that upgrades Dutch, once a night, `Night.placed`); the **safe tell** (the first lean ever: her first tell is a lesson, she
  turns back and never sees him, `LeanState.scripted`); `skills` opens as the first enemy is in reach (0.5 s into the fight, was 1.5 s).
- **Moments:** `gear` only straight after a pickup (the walk trigger went); `home` on the first map after a floor that dropped loot (the
  second map, since `path` takes the first); `merchant` back in town with an item in the bag; `listen` 2 s after `clear` (was 20 s). The
  old Home app step lost its id to the new `home` (the Home app is week two); `sleep` and `goodwill` steps open only from Tuesday and
  Wednesday (Monday's `sleep` thought went, §6).
- **Bedtime:** at her bedtime (`goodnight`, O4) `bed` is a story page; her goodnight text buzzes the phone and `phone` rings it as it lies on
  the desk (`phoneDesk`, clipped to the desk); opening the duvet photo brings `selfie`, shown over the photo (the only thought allowed over
  the phone in hand).
- **Words:** the gold lines and thoughts of §6, with one change: the `skills` thought says "up to me", not "mine" (the word check bans
  "mine"; the spec's line failed `test/thought.ts`). `cover`'s line no longer names the report (the ring does). Revs unchanged: wording
  alone never re-teaches an old save.
- **Flags for Paweł:** (1) "mine" and the lint above; (2) the selfie story overlaps the bottom of her photo window (placeholders); (3)
  `merchant`'s "lights with the step" is not built: the Merchant and the plots are lit from the first run home as before (a gating change, not
  a step); (4) `home` fires on the second map, not the first (the first is `path`'s); (5) the placed drop moves every Monday sim a little.
- **Sims (seeds 1 to 3, one Monday, tutorials off; 0.330.0 to 0.331.0):** good bot stars 2,2,2 to 2,2,2; depth 2,2,2 to 2,2,2; wipes 5,7,5
  to 5,6,5; gold 157,125,157 to 147,127,139; equips 23,9,13 to 10,9,7 (one item is Dutch's now). Idle: depth 1,1,1 to 1,1,1; wipes 12,12,11 to
  12,11,11. 3-night good run (nights 1 to 3): stars 2,2,3 to 2,3,3; depth 2,2,4 to 2,3,4. Monday stays hard (O7 is the balance job).
- Tests: `test/route.ts` (new: the placed drop, the safe tell, every gold line against the spec, 20 steps and 4 stories), `test/bedtime.py`
  (new: `bed`, `phone` with a real click, `selfie`), `test/tutmonday.py` plays Monday through (the raid, the floor map by the dev shortcut,
  home, the Merchant, the lie, her, the lean with the real mouse, to bedtime), `tutorial.ts` and `report.ts` updated to the new words.

## 0.330.0 (2026-12-17)

O3, off until its night (#459; the onboarding route, spec `claude/loot-night-onboarding-route.md` §4, §14). A system that belongs to a later night
does not run unseen and is not drawn: it is off in the rules (`on(id)`), not only hidden. **A gameplay change, and a big one for Monday: the
balance job is O7 (#463), not this version.**

- **New keys in `NIGHT_SCHEDULE`.** Tuesday: `partyKeys`, `curios`, `forge`, `appraiser`, `tree`. Wednesday: `goodwill`, `zones`, `auction`.
  Thursday: `flow`, `shard`. Week two and later: everything is on, as before.
- **The skill bar by night.** Before Tuesday only Dutch uses skills (`abilityUnlocked` is false for the others, their keys do nothing, not even a
  refusal), they attack as before, and their three slots are not drawn or clickable (the portrait and HP tube stay). Dutch's three slots stay.
- **The town by night.** The Forge and the Appraiser (Tuesday) and the Auction House (Wednesday) stand dark before their night: the same dark
  as the town before the first run (a checker of void over the building), no sign, no hover, no tooltip, no click (`townSpot` guards it too). The
  Merchant and the plots are lit from Monday. The Skill Tree tab is Tuesday's (two tabs before it).
- **Curios and chest rooms are Tuesday's.** Before it a floor plans neither, and a path card never promises a curio feature (the Elite Pack and the
  Goblin Den cards stay). The save's first floor keeps its locked chest (flagged in the report, not changed).
- **No Appraiser before Tuesday, so nothing drops unidentified.** Epics and legendaries are identified from Monday (a thing you cannot identify
  would sit in the bag, unwearable).
- **Front and back is Wednesday's.** `zoneOn` is false before it: no bonus, no mark on the bar, no bonus lines on the hero's card (the spot line stays).
  Swapping heroes (formation) is a reference thing and stays.
- **Goodwill is Wednesday's.** Her panel has no Goodwill row and the feed has no "Goodwill +N" line before it, and Forgiveness does not run. The bank
  still fills in the dark (Monday's selfie opens it, spec §6 "as built"), so Wednesday opens with what was earned. Flagged: spec §4 and §6 disagree.
- **Flow is Thursday's.** Before it Flow stays at its floor (x1.0, it does not build, a Monster swish is put back), and the corner's and the map's
  readout are not drawn. The Zone follows the headset (already Thursday's).
- **The Halo Shard is Thursday's** (was Tuesday's, `day >= 1`).
- **Not gated:** Souls (the plots cost them from Monday), the status row, Flee, bag-full trash, formation's swap and tooltips (spec: reference).
- **Seeded sims** (`test/sim.ts`, seeds 1 to 3, one night, 0.329.0 then 0.330.0): good bot, stars 3,3,3 to 2,2,2; depth 5,7,6 to 2,2,2; wipes
  1,0,0 to 5,7,5; levels 6,9,8 to 3,3,3; gold 369,613,520 to 157,125,157. Idle bot: depth 2,3,3 to 1,1,1; wipes 4,3,4 to 12,12,11. Monday with Flow on
  (alone) is 3 stars, depth 3 to 4; with the party's keys on (alone) 2 stars, depth 2: both gates cost Monday its strength, Flow most. Three-night
  runs drift from Tuesday on (curios, Flow): good seed 1 night 3 depth 6 to 4, gold 1466 to 226. Nothing in `tuning.ts` was touched: Monday's strength
  is O7's.
- **Tests:** `test/nights.ts` (new, 52 checks: every id off the night before and on from its own; Dutch alone; zones; Flow builds from Thursday;
  Forgiveness; the shard; curio plans; identified drops) and `test/offuntil.py` (Chrome, Monday to Thursday: dark buildings open nothing, the tree tab,
  Hixx's slots, Flow's readout; stills `test/shots/offuntil_*`). `between`, `curiorisk`, `routes` (Saturday), `gaoler`, `flee`, `echoes` (Thursday),
  `positions`, `tree` (Wednesday) moved to the nights that now hold their systems; what each tests is unchanged.

## 0.329.0 (2026-12-17)

O4, the week's moves (#460; the onboarding route, spec `claude/loot-night-onboarding-route.md` §5, §10; Paweł 2026-12-14 15:24 and 15:29:
"the lean moves to Monday, Noise moves to Tuesday", "holding the door always means the lean, the quick glance goes"). **A gameplay change:
every night's numbers move. The balance job is O7 (#463), not this version.**

- **The lean is Monday's, the glance is gone.** `lean` is a Monday key; holding the door is the lean from the first night (the 0.6 s turn
  stays, view only). The night's first stretch (was Tuesday's yoga) is now Monday's: she starts on the couch with the TV for a yoga's
  length with no visit, as the spec's chapter 3 has it. `lean1` waits until her first visit is dealt with (`steps`, `clear` banked), so it
  no longer stops the game at the first step into the raid. Removed with the glance: its `peek` Lesson, its watcher and its record tile
  (O2 had already put it in `REMOVED`). Her *peek visits* (she checks on you) stay: that is her, not your glance.
- **Noise is Tuesday's.** `noise` is a Tuesday key: before it `noiseAdd` returns 0, so nothing fills the bar, no chip, no shout, no
  visit from the mark, nothing wakes her; her panel's Noise row is blank (as asleep).
- **Her bed is Monday's at 00:00, with a goodnight.** `bed` 00:00 on Monday (the 01:00 end stays, the 00:45 warning too). As she goes to
  bed: "night night" (the spec's heart is dropped: the chat's face has no ♥) and the duvet selfie when her Mood is not red (the Sweet star's own test), "night" alone when it is, once a night
  (`goodnightText`, `goodnight` key). The selfie is kept: it never unsends in 60 s on Monday (that is Friday's rule), and goes with the night.
  Her good-night walk-by in the hoodie ("Night, babe. Don't stay up too late.") is the existing one.
- **The phone on Monday and Tuesday: her chat only** (the home screen's Shop icon, the boys' row in Messages and the boys' unread dot are
  Wednesday's).
- **The week** (`NIGHT_SCHEDULE`): Mon her, her peeks, the lean, the goodnight, Q4. Tue Noise, Tiredness. Wed chat visits and asides,
  snack runs, the Shop and Messages. Thu the headset, run picks, the dog. Fri Goblin Fuel, her bed with the waking meter, the Witching Hour.
  Sat cuddle visits, tease, lap sit, towel, bath. **Week two's first list** (`WEEK_TWO_ADDS`, on from the second Monday): the phone
  ringing, the boys' call, the Home app, the hall mirror, the wine. `friends1`: the boys' calls are 0 in week one. The first-visit
  scripts: Wednesday's is a chat (safe, early); Tuesday, Thursday to Sunday have none until O6.
- **Not here (O3, #459, "off until its night"):** the whole party's keys, curios, the Forge, tree and Appraiser, Flow, front and back,
  the Auction House and the Halo Shard had no gate in the rules yet (0.330.0 gates them). The step text and set-ups are O5 and O6.
- **Tests:** `test/goodnight.ts` (new, 16 checks); `week`, `answers`, `phone`, `home`, `lean`, `picks`, `asks`, `echoes`, `goblin`,
  `herVoice`, `preemptive`, `q4`, `trick` moved to the nights that now hold their systems (what each tests is unchanged); `lean.py`
  starts Monday. `npx tsc` clean; `npm test` 93 of 93. Chrome: `lean`, `flee`, `waits`, `noisechips`, `noisepanel`, `evening`, `prologue`, `plog` pass;
  `monkey.py`: 0 page errors, 0 bad state, STUCK 2 (week two, paused in town: #466 again), one missing glyph of mine found and dropped (the
  goodnight's ♥). `tutorial.py`, `herasides.py`, `photoart.py` fail the same way on 0.328.0 (#468).
- **Sims** (good and idle, seeds 1 to 3, one night, 0.328.0 against this): Monday, good: 3 stars all three seeds both times; her demands
  6, 4, 6 before and 4, 2, 2 after (no snack runs, no Noise visits); the bot's depth 6, 5, 6 before and 5, 7, 6 after; Noise average 8, 6, 9
  before and 0 after. Idle: caught 0, 3, 4 before and 1, 2, 2 after; stars 3, 0, 0 before and 1, 2, 2 after; seed 3 was unplugged at 23:55,
  now sleeps. Three-night runs differ from Tuesday (dice, and the week). The numbers the route needs are O7's job.

## 0.328.0 (2026-12-16)

The floor-rooms branch merged into main (0.326.0 the dark by depth, 0.327.0 Flee and the Halo Shard), and two of Paweł's calls
on it (2026-12-16 14:47, and his answer on the shard's rate).

- **The Halo Shard stays at `SHARD_DROP` 0.05** (#455; Paweł, 2026-12-16): the 0.327.0 note's "about 0.4 a night" was wrong
  (it counted shards still held at the night's end). Counted at the drop, the good bot finds about 1 to 1.7 a night from Tuesday
  at 0.05 (seeds 1 and 2, nights 2 to 4: 2 and 5), the spec's "about one"; at 0.12 it found about 4 (11 and 12), so a player would
  nearly always hold one and Flee's loss would rarely bite. Tried and not kept. The sims are unchanged by this version.
- **His vault shout is "MINE. ALL MINE!" again** (#447): 0.320.0 swapped it for "JACKPOT!" because the word lint matched
  "mine". The rule bans her saying "mine" about him (her guardrail 11, thoughts.md §3), not his loot shout: the lint now lists
  `data/shouts.ts` with the boys' and the town's loot talk as reviewed (`test/thought.ts`).
- Checks: npm test 92 of 92; flee.py and noisechips.py pass in Chrome; monkey.py 0 page errors, 0 bad state, but STUCK 3 on one run
  and 0 on the next (#466, intermittent); a missing glyph in the lap sit's guild chat (#467). Both are their own Issues.

## 0.327.0 (2026-12-16, branch wip-floor-rooms)

Flee (#454) and the Halo Shard (#455) (`claude/loot-night-floor-rooms.md` §3, §4; Paweł 2026-12-14 14:34, mocks m1, m3, m4 approved
14:42). Rebuilds the lost branch work. Words on the plate, the window and the cards are the design chat's; Paweł rewrites them.

- **Flee:** the plate under the corner (dimmed in a boss fight, its tooltip says why; not on the floor map); its window (the RPG holds;
  0.35 s guard; a click outside and Esc are STAY): "Flee to town?", this floor's finds as bag cells (crimson ring, 8 a row, 3 rows,
  "+N"), worn ones and "and N g", "Floor 2 comes home with you." (or "Nothing else is in this run yet."), STAY and FLEE, the shard's
  button when one is held; the grace period's variant ("Nothing is lost yet: you are still learning."). FLEE: the party runs off the
  left edge, the battle area dithers to dark, the town fades in, the run end card. This floor's items (bag and worn) and gold are left
  behind, the rest banked, Souls kept, 4 game minutes.
- **The bag:** the unbanked ring in crimson on this floor's finds, bone on earlier floors'; the item card's line "Found on this floor.
  Left behind if you flee."
- **The Halo Shard:** a bag entry (the rare frame, a placeholder broken arc in gold with pale sparks). From Tuesday, `SHARD_DROP` 0.05 a
  won fight (x3 after an elite or a boss), never a third held. Crushed from the Flee window (or a right-click in the dungeon, which opens
  it): the town portal's sequence from mid-floor, everything banked. Its card says what it does; in town it does nothing.
- **The bots:** the good bot flees by the spec's rule, or crushes a shard; the greedy and idle bots never. The sim reports flees, what
  was left behind and shards.
- **Not built, flags:** the gold counter's dashes for this floor's gold (the bag's ring only); the shard banks but doesn't sell or
  salvage yet; the held count is the bag's and the floor's (the Treasury holds no shards); the `bank` Pointer's Flee variant and the
  shard's passing thought (both forms went with O2: a step for O6, if wanted).
- Tests: `test/flee.ts` (what's left behind, what comes home, the grace period, the boss, the map, the guard, STAY, the shard, its
  drops), `test/flee.py` (Chrome x2 and x3: the plate, real clicks, outside and Esc as STAY, the shard's button, a real Flee, dimmed in a
  boss fight; stills `test/shots/flee/`).

**Sims** (gameplay: the shard's dice shift the seeds). The seeded set: the good and idle bots' numbers the same as 0.326.0 on
Monday (no shards, no flees); the 3-night run's later nights move with the dice. The week (DAY 0 to 6, seeds 1 to 3): the good bot
fled 0 times (the rule's three conditions rarely hold together); shards found 0 to 1 a night, about 0.4 on average (the spec's target is
about one a night: `SHARD_DROP` 0.12 would be the number to try, for Paweł); wipes a night 0.6 -> 0.2 (Tuesday to Sunday, mean of seeds; partly the dice).

## 0.326.0 (2026-12-16, branch wip-floor-rooms)

The dark by depth (#456, `claude/loot-night-floor-rooms.md` §2; Paweł 2026-12-14 14:34, mock m2 approved 14:42). Look only.

- Floor by floor toward each act's boss the room darkens: the background (its layers, the floor, the props) at `DARK_STEPS`
  [0, 0.07, 0.14, 0.22, 0.30] less light, then an 8 x 8 Bayer vignette to void toward the edges (`DARK_VIGNETTE` [0, 0.1, 0.2, 0.4,
  0.6]), by the floor's place in its act (the boss floor darkest). Floors 6 and 11 start light again. Town and the floor map never.
- Verified first: the renderer draws the background before the curio, the party, the enemies, the loot and every label (`darkBg`
  in `render/page/dungeon.js` runs between them), so none of those is touched. Palette-exact through the compose, no new colours.
- Stills x2 and x3 of floors 1 to 6 (`test/scripts/dark_stills.py`, `test/shots/dark/`).
- View only: seeded sims byte for byte the same as 0.325.0.

## 0.325.0 (2026-12-16)

Floors of rooms (#453, `claude/loot-night-floor-rooms.md` §1; Paweł decided 2026-12-14 13:50 and 14:34). Rebuilds the lost 0.325.0.
Gameplay: the numbers below are for Paweł; tuning waits for O7 (his call, 2026-12-14).

- **A floor is a corridor of rooms:** fights by act (`FLOOR_FIGHTS` 3, 4, 5, plus or minus 1, never under 2); an elite room
  (never first, `ROOM_ELITE_CHANCE` 0.35), the curio (as before), a locked chest (`ROOM_CHEST_CHANCE` 0.15), the goblin
  (`ROOM_GOBLIN_CHANCE` 0.1), one each at most, on distinct walks after a fight. A path card's feature is one of its rooms. Boss floors
  stay pack, pack, the boss; the save's first floor stays three packs with its locked chest after the first.
- **The pips** in the corner (mock m1): cleared, here, the next room's type, "?" for later ones, the door; a boss floor shows its three.
  The map's name left the line (no room for it next to the pips).
- **Not built, flag:** the room count on the path cards (the 98 x 46 card has no free row; left as it is, as the spec allows).
- **My call, flag:** the spec says the save's first floor is "exactly 3 packs, nothing else"; it keeps its locked chest after the
  first fight, so every first-run step sees what it saw.
- `test/rooms.ts` (new): the first floor, fights by act over 400 floors each, elite never first, stops distinct, boss floors, the
  path card's feature. Stills `test/shots/rooms/` (`test/scripts/pips_stills.py`).

**Sims.** Seeded week (DAY 0 to 6, seeds 1 to 3, the good bot; 0.324.0 -> 0.325.0): a Crypt floor 55 to 76 s -> 57 to 75 s (the C2
band 52 to 62); Souls a week 1372 -> 1311 (-4%); stars 3 every night as before; wipes 4.7 -> 4.3 over the week (mean of seeds). The 7-night campaigns
(seeds 1 to 3): the Gaoler on night 1 on all three as before (seed 2 killed him on night 6, after a wipe spiral of #442's kind); the
Bellringer met and killed on nights 5, 3, 7 -> 7, 7, 4 (it slips past Thursday on two seeds: for O7); the Inquisitor killed on seed 2's
night 7 -> on no seed; Souls a week 1287, 1649, 1803 -> 1434, 1791, 1363; wipes 17, 2, 1 -> 0, 1, 1.

## 0.324.0 (2026-12-16)

Onboarding O2 (#458, and #465): the step engine replaces the trigger tutorial (`claude/loot-night-onboarding-route.md` §2, §3, §9;
Paweł 2026-12-14: a fixed route, the game paused at each step, once per player). Rebuilds the lost 0.326.0. Everything below
outside §0 of the spec is my call, for Paweł's review.

- **One look, three kinds** (`systems/tutorial.ts` rewritten; drawn by `PK.step`, O1's look): **do** ends only when the player does
  it (no close; a real click off its targets or a wrong key reaches nothing and nudges the keycap; Esc opens the pause over it);
  **see** ends on a click, Space or Enter after 0.35 s; **story** goes page by page. Lessons are do steps; `zone` ("Drag him
  back.", it rings the party bar), `shop`, `text` and `comebed` are do steps now; `listen`, `tired`, `sleep`, `witching`,
  `asleep`, `flow`, `goodwill` and the old Pointers are see steps.
- **The game pauses under a step:** a do step sets the time scale to 0, a see step or a story holds the night. `steps` runs at
  `STEP_SLOW` 0.3; `dog`, `tease`, `lap`, `lean2` and `lean3` keep running (doing them takes game time). With the game paused a
  done test reads the input (the door held, the switch to Excel started); a do step done as a scene starts (the cathedral's
  doors) ends at once.
- **Nothing closes itself, nothing queues:** a moment that can't open its step yet is held `STEP_DUE_SEC` 5 s of clear screen,
  then let go unbanked; under a scene a step that is up waits, not drawn. No gap between steps.
- **Once per player** (`lootnight.prefs`): old banks move once (`v2`): `bank` is `home`, `souls` is `tree`, `peek` is `lean1`, and a
  bank with `night1` (Monday played) has every Monday step banked, so testers never see Monday again. Pause > How to play lists
  the steps by night (Monday to Sunday, then Any night); Show tutorials again and on / off stay there. **Flag:** the spec says
  "Options"; they live in pause > How to play, where they already were.
- **Gone (§9):** the queue and its spacing, Pointers, passing thoughts, the crawl, hint first and the ghost hand, two showings,
  the give-up timers (`steps`' 12 s), click-to-close, the book mark, and `peek status bagfull skulls mood rpLoud grace late quip
  raid ring buzz home (the Home app) battery call bank town souls`. Let's go wears the step's look.
- **#465:** `lean1` pointed at a fixed rectangle beside the door (`coachRect('lean')`); it rings the real door now.
- **Flags:** until O3, O5 and O6 the steps still come at the old moments, so `flow` and `shop` can open on Monday; `fuel` is still
  the inspect window until O6. Only a player's own (trusted) input is caught by a do step: the tests' synthetic action buttons
  go through.
- Tests: `test/tutorial.ts` and `test/tutgate.ts` rewritten for the engine; `test/tutorial.py` (new: the story, the portal and
  skills steps with real clicks and keys, off-target swallowed, a reload, the record); `tutmonday.py` plays a Monday through
  (no step traps); `lean.ts`, `stills.ts`, `lean.py`, `zones.py` (the drag back), `classdim.py` (the gear step over the dim),
  `status.py` (no step), `turnflow.py` updated; `ghosthand.py`, `hintfirst.py`, `skulls.py`, `tutclick.py`, `tutweek.py`,
  `tutwin.py` and two stills scripts deleted with what they tested.
- Tutorials off (bots and sims): seeded sims byte for byte the same as 0.318.0.

## 0.323.0 (2026-12-16)

Onboarding O1 (#457): the step's look (`claude/loot-night-onboarding-route.md` §2). Rebuilds the lost O1 (Paweł OK'd the look
2026-12-14 17:47; `lie` page 3's arrow on the raid's taskbar button, his call 17:46). Nothing is wired yet: O2 does that.

- `PK.step` (`drawStep` in `render/page/small.js`): the stopping thought's checker over the whole frame with a cut-out round each
  target and a 1 px gold ring outside it, the arrow at the first; one box at the bottom centre in the thought box's look, his thought
  on top, the gold line on a dark strip at its foot (with its keycap); no thought, only the strip on its frame. No new colours.
- Verified (§15): the coach canvas is one 640 x 360 layer over the monitor, her panel and the desk, so one mask cuts out targets on
  all three at once.
- Stills x2 and x3 in `docs/review/onboarding/` (`test/scripts/step_stills.py`, checks the cut-outs, the checker and the arrows): a
  do step (`gear`: the item and Dutch's slot), a see step (`listen`), a story page (`lie` p3), three cut-outs on three layers.
- Found again: the box covers the desk's bottom band (y 270 on), so the phone on the desk sits under it (`phone`, Monday ch. 4, needs
  the phone raised or the box moved for that step).
- Look only: seeded sims byte for byte the same.

## 0.322.0 (2026-12-16)

The floor's condition in the status row (#451, `claude/loot-night-floor-condition-icon.md`; Paweł decided 2026-12-14 10:55). Rebuilds
the lost 0.324.0.

- On a condition floor its map icon sits on a 15 x 15 iron plaque (option A): a stone ring with its corners cut, the well's frame in
  void, a rivet in each corner (my call: s6, the stone's light step). "floor" under it. Pinned to the corner slot, never folded into
  "+N" (the rules' cap of 12 and the renderer's fold).
- Tooltip: the name, the path card's lines from one source (`CONDITION_TEXT`) with the map card's bullets (moss +, crimson -), then
  "Until the next floor." A tooltip string's "+ " and "- " lines now draw as those bullets on the RPG's card. **Flag:** the path
  card's order (what it pays, then what it costs); the spec listed the cost first.
- Where: the dungeon (fight, walk, curio, the door); not on the floor map or the stair; not in town; Excel hides the row.
- `test/status.ts` (each condition, plain floor, map, stair, town, the cap), `test/condrow.py` x2 and x3 (the ring's pixels, the
  real mouse's tooltip with its bullets, 15 states, a curio card, a boss winding up, the map). Stills `test/shots/status/cond_*`.
- View only: seeded sims byte for byte the same as 0.318.0.

## 0.321.0 (2026-12-16)

Noise N4 (#448): her first line at your door names why she came (`claude/loot-night-noise.md` §3).

- On a peek, as she arrives, her bubble says why: past the mark "What was that? You okay?" (5 lines), full "WHAT was that?!" (3),
  her own visit "Hey you." (4). Each pool walks in order, never the same line twice in a row, on no dice. Her note then shows her
  check as before.
- Visits with their own opening keep theirs: the snack run, tea, a chat, the lap sit, the tease, cuddles, the towel, the wine, a
  wake-up (new `VisitState.woke`), the lean.
- `test/noise.ts`: each pool whole and never twice in a row, the line by cause on arrival, the openings that keep theirs. Stills
  `test/shots/noise/door_*` (`test/scripts/doorfirst_stills.py`).
- View only: seeded sims byte for byte the same as 0.318.0.

## 0.320.0 (2026-12-16)

Noise N3 (#447): chips at the source, and his shout (`claude/loot-night-noise.md` §3, the design chat's "His shout" of 2026-12-14).
Rebuilds the lost 0.320.0 and 0.323.0.

- **Chips:** "+N" gold on plum (N = what she heard; asleep, what went into her waking bar), "+0" lilac when she can't hear (the
  shower), at five places: his head, the keyboard, the phone, your door, the bezel. Events of `NOISE_CHIP_MIN` or more; at one place
  within 0.5 s they add up; they rise 6 px over 1.2 s. Steady clicking never chips; the speaker chips once a second, summed. None
  while she's on her way or at your door, or in the first Monday's turn.
- **His shout:** a spiky bubble over his head at the legendary yell, a boss kill, the vault, a level up and the wipe's slam; the
  pools in `data/shouts.ts` (every letter in the tiny face, "#@%&!" included; the vault's "MINE. ALL MINE!" became "JACKPOT!": the word lint (her guardrail 11) bans "mine", a flag for Paweł); the mic pool with the headset; never the same line
  twice in a row (no dice); a newer one replaces one, a level up doesn't; 1.6 s; grin, panic on the wipe; its chip on the bubble's
  top right corner. **Never over her** (in the doorway, the handle, the peek, the lean): no bubble, the chip at its source's place.
- Her "[Her] what was that??" toast is gone; the feed's "[You] You: ..." line says the shout's line.
- My calls, for Paweł's review: the Goblin Fuel can's sounds chip at his head; with her in the webcam the slam's chip goes to the
  keyboard and the others to his head.
- One flat layer (`#noiseFx`, 640 x 360, her 16 only, atlas text), over the desk and the note, under her lean-in.
- `test/noise.ts` (pools, letters, no repeat, replace rules, mic pool, merge, "+0", the speaker, no chip on her way or in the turn);
  `test/noisechips.py` x2 and x3 (each anchor, the bubble's colours, the chip on its corner, "+0" lilac, the doorway, her 16 only).
  Stills `test/shots/noise/chips_*`.
- View only: seeded sims byte for byte the same as 0.318.0.

## 0.319.0 (2026-12-16)

Noise N2 (#446): her panel says what she heard (`claude/loot-night-noise.md` §3).

- **The Noise row:** the mark at `NOISE_SOON`; gold under it, danger crimson past it; full, it blinks crimson and gold twice a second
  (game time). Asleep the row is blank, its slot kept.
- **Her note:** past the mark SHE HEARD YOU, "She'll come to check when she's done." (under a calm: "She heard you. She's busy for
  now."); full, on her way, SHE HEARD THAT, "She dropped everything. She is coming." in place of "Footsteps... is she coming?".
- **Found on the way, fixed in 0.318.0 before it shipped:** "full" read an exact 100, but each frame drains the bar before her
  routine looks, so a full bar never sent her. And a comment of mine had swallowed the reset of a new visit's check, result and chat
  (the weekend's week numbers in 0.318.0's table are the fixed ones; the seeded set didn't move). Full is now what her panel's number shows as 100 (99.5 or more). The sims didn't move
  (the bots never fill the bar); `test/noise.ts` checks it after a frame's drain.
- `test/noisepanel.py` (Chrome, x2 and x3, her panel's own pixels): gold, the mark, crimson, the blink, the three note texts, she
  comes when full, the row blank asleep, the tooltip awake and asleep (`window.__lootnight.herTip` for the test). Stills
  `test/shots/noise/panel_*`.
- View only: seeded sims byte for byte the same as 0.318.0.

## 0.318.0 (2026-12-16)

Noise N1 (#445): Noise is what she heard, and it decides when she comes (`claude/loot-night-noise.md` §2). Rules only; the panel
(N2), the chips and his shout (N3) and her first line by cause (N4) follow. This rebuilds the lost 0.318.0 (the workspace was
replaced on 2026-12-16 before it was pushed).

- **One entry point** (`systems/noise.ts`, `noiseAdd`): every Noise event adds its amount times how well she hears you right now
  (room x activity x the seal; the shower x0). The bar drains `NOISE_DRAIN` 1 a second (was 2), doesn't fill while she's on her
  way or at your door, empties when she reaches your door, and takes nothing during the first Monday's turn.
- **When she comes:** under `NOISE_SOON` 50 her own visit (the coin without its Noise term, the 40 s and 100 s gaps as before);
  past it she comes at her next end sound (no coin, no gap, never a fake-out) and finishes twice as fast (not in the shower or
  bath); full (`NOISE_NOW` 100) she drops it and comes that frame. Past the mark wins over her bedtime. `VisitState.cause` says why.
- **Calms:** a soft calm ignores the mark and breaks only at full; a hard calm (the Raid night, the lean night's first yoga) holds
  even at full (my call in #445 Step 0, for Paweł's review).
- **Asleep:** each event fills her waking bar x `SLEEP_HEAR` 0.8 x the seal, of Slumber, the pyjamas; the floor is gone
  (`WAKE_NOISE_FLOOR`, `WAKE_RATE` retired); the bar is 0 while she sleeps.
- **Sources rescaled:** `NOISE_ACTION` 0.3 to 0.1, `NOISE_ABILITY` 3.5 to 0.6, `NOISE_CRIT` 3 to 0.3, `Q4_NOISE` 0.5 to 0.2; the
  moments unchanged. Retired `NOISE_HURRY`, `PRE_CALM_BREAK_NOISE`, `DOOR_NOISE_CHANCE`, `NOISE_DECAY_PER_SEC`.
- Her panel's Noise tooltip says the new rule; the row's mark moves to `NOISE_SOON` (its look is N2's).
- `test/noise.ts` rewritten for the rules; `goblin.ts` and `q4.ts` put her in front of the TV before checking Noise. The sim's
  summary adds `causes` (why she came) and `quiet` (the share of the night of Silence is on).

**Sims** (seeded, DAY 0 to 6 x seeds 1 to 3, means; 0.317.0 -> 0.318.0):

| Night | Good visits | Good: by Noise | Good avg Noise | Of Silence on | Idle visits | Idle caught | Good waking, highest |
|---|---|---|---|---|---|---|---|
| Mon | 5.3 -> 4.7 | 3 of 14 | 91 -> 4 | 97% | 3.3 -> 3.0 | 2.3 -> 2.7 | |
| Tue | 10.0 -> 9.7 | 7 of 29 | 85 -> 9 | 91% | 6.0 -> 6.3 | 4.0 -> 4.0 | |
| Wed | 9.7 -> 9.3 | 7 of 28 | 91 -> 13 | 87% | 5.0 -> 5.3 | 4.0 -> 3.3 | |
| Thu | 8.0 -> 9.3 | 9 of 28 | 87 -> 12 | 82% | 8.7 -> 9.7 | 1.0 -> 0.7 | |
| Fri | 9.0 -> 6.0 | 3 of 18 | 88 -> 7 | 94% | 4.3 -> 5.0 | 0.3 -> 0.7 | 100 -> 59, 36, 31 |
| Sat | 11.3 -> 10.0 | 5 of 30 | 90 -> 7 | 93% | 6.7 -> 8.0 | 3.0 -> 2.3 | |
| Sun | 13.0 -> 12.0 | 3 of 36 | 87 -> 6 | 92% | 7.7 -> 6.7 | 1.7 -> 2.3 | |

Against §8: N3 (avg Noise under 40) and N5 (idle catches at least 70%) pass. **Missed, for Paweł (tuning waits for O7, his call):**
N1 Friday 6.0 against 7.7 (-22%, the rest within 20%); N2 20% (37 of 183) of the good bot's visits by Noise over the week (target 25 to 50%; the
idle bot's 2%); N4 Friday's waking bar peaks at 59, one short of "texts you". The good bot's wipes over the week 12 -> 14 (Monday seed 1's
first run wiped at floor 6 where 0.317.0 banked at 7 with 45% HP, then four wipes in a row: #442's spiral). Stars 3 every night, as before.
Of Silence (+Attack under 30 Noise) goes from 2 to 4% of a night to 82 to 97% (spec §5's flag).

## 0.317.0 (2026-12-13)

Run picks RP14: the pick log (#441), and two playtest-log fixes found on the way (#443, #444).

- **One log line per offer when its run ends** (`rp_offer_end`): the offer's number in the run, the three cards, the pick (or skip, reroll,
  still open), the card taken, how the run ended (banked or wiped) and why; the night is the line's `n`. No UI. A sample from a seeded run
  in `docs/design/run-picks.md` As built RP14.
- **#443:** `rp_offer` and `rp_pick` wrote their counts into `n`, the log's own night field: now `offer` and `taken`.
- **#444:** a run's end reason carried into the next night's first run (a Sunday wipe logged as `why: sleep`); a night with no run now
  clears it, and a Sleep bank logs `why: sleep` (was `portal`).
- Seeded sims byte for byte the same as 0.316.0.

## 0.316.0 (2026-12-13)

Run picks RP13: the last card round; the card list is frozen until the playtest (#440; `docs/design/run-picks.md` As built RP13 has the
per-card table).

- **Cut (8):** Brand, Turnkey's Chain, To the Last, Blind Panic, Overflow, Judgment, Dawnbreak, Hollow Bones (under the band on the fixed
  bench), with their code, numbers and status-row lines. 26 cards are left.
- **Kept and flagged:** Measured Blows (+4.4%) and Rally Cry (+1.2%), Dutch's only Tuesday cards.
- **Pyre:** 60% of max health over 3 s (was 30%), and bosses don't burn (the brief said half; no number fit with half: the Bellringer's
  summons kept setting him alight, 22 to 49% off his fight). The card says so. Flagged for the design chat.
- **Sunder's cap 70% -> 60%:** the Bellringer's fight was 27.5% shorter with it, over the 25% ceiling; now 24.7%.
- **The pools:** Tuesday Dutch 2, Hixx 3, Hudzor 3, Arkbishop 2 (was 3); every relic choice 2 cards (was 3); no card left for skill 2 or
  an ultimate but Confession.
- R3: 3 checks a night (PASS). Seeded sims: Monday byte for byte the same; the 3-night run's Wednesday: her visits 7 -> 6, Mood 1 -> 3,
  stars 2 -> 3, gold 1,856 -> 880, banked 8 -> 7, runs 9 -> 8.

## 0.315.0 (2026-12-13)

Run picks RP12: the card bench fixed (#439), and the greedy spiral measured (#442). Test tools only; the seeded sims are byte for byte the
same.

- **Boss mode measures the damage taken in the fight** (the band), its length for the 25% ceiling, each boss apart.
- **The Bellringer meets the good bot's own party:** `SNAP_GEAR=file` on `test/sim.ts` writes the seeded good bot's levels, gear and tree
  at each boss floor; `SNAPS=` gives them to the bench. Base: the Gaoler 60 of 60, **the Bellringer 58 of 60 (97%)**. The Inquisitor
  can't judge: no seeded good bot reaches floor 15 in week one.
- **Frontier mode: 600 runs** by default.
- **The greedy spiral (#442, report on the Issue):** `SPIRAL=1` logs each run's start and each wipe's gear; `STEPBACK=1` is a bot that
  starts a checkpoint lower after a wipe. The cause: a never-banking party wears only this run's gear, a wipe strips it (24 worn to 5
  in the worst case) and the next run starts at the deepest checkpoint, where the stripped party dies in about 20 s, again and again.
  Starting a checkpoint lower after a wipe: 2.01 -> 1.11 wipes a night, the worst night 20 -> 4.

## 0.314.0 (2026-12-13)

Run picks RP11: every card judged where it matters (#438; `docs/design/run-picks.md` As built RP11 has the per-card table).

- **The paired bench's two new modes** (`test/scripts/cardbench.ts`): `MODE=frontier` (every enemy grown 3 floors, 200 runs, wipes per run;
  the base wipes 0.40 a run) and `MODE=boss` (the Gaoler from full health, 100 runs: the fight's length, its wipes, the damage taken).
  A bench fix on the way: a wipe set the phase to `fallen`, which the bench counted as a victory (RP8's fair table is unchanged: no fair run
  wiped).
- **Retuned:** Sunder's cap 100% -> 70% (the Gaoler's fight 29.6% -> 24.0% shorter, under the 25% ceiling), Cold Bolt triple under 70%
  health (was double under half), Chain Fire's splash 125% (was 50%), Jackpot four epics an elite (was one), The Great Bell three more items
  (was two), Hollow Bones double (was triple: 34% off the Gaoler's fight), Pyre 30% of max health (was 20%).
- **Cut:** Hard Freeze (under 8% on the boss fight, as decided).
- **In band: 23 of 34 cards. Flagged, rule problems for the design chat: 11** (Measured Blows, Rally Cry, Brand, Turnkey's Chain, To the
  Last, Blind Panic, Overflow, Judgment, Dawnbreak, Hollow Bones, Pyre). Marked for Death is in on clear time; its boss gain is 21%, over
  20, under the ceiling.
- **The board, 0.310.0 -> 0.314.0:** R3 5.7 -> 3.0 checks a night (PASS); R1, R2 PASS; C3 9.5 -> 11 floors (FAIL, the checkpoint half);
  C4 3.8 -> 3.6 (PASS); C5 careful 0.19 -> 0.1, greedy 1.79 -> 4.14 (two bots' weekend spirals; six unseeded greedy bots read 2.05 on 0.310.0
  and 2.33 on 0.314.0); C7 the Gaoler on attempt 1 -> 1.5 (FAIL).
- Seeded sims: Monday byte for byte the same. The 3-night run's Wednesday: Mood 0 -> 1, stars 3 -> 2, gold 858 -> 1,856.

## 0.313.0 (2026-12-13)

Run picks RP10: cuts and rewrites (#437; `docs/design/run-picks.md` §5c and As built RP10).

- **Cut:** Iron Vow, Shield Throw, Long Con, Afterglow (and Afterglow's status-row entry and icon).
- **Rewritten (15):** Measured Blows (Slash hits the two front enemies), Rally Cry (who hit Dutch is Staggered when Taunt ends), Turnkey's
  Chain (Taunt back when Dutch takes a Smash or EXECUTE), To the Last (Last Stand brings the downed up at 30%), Marked for Death (Backstab
  marks the toughest, 6 s), Deep Cut (a Backstab kill: the whole cooldown back), Blind Panic (Smoke Bomb cancels every wind-up), Chain Fire
  (Fire splashes half on the enemies beside each target), Cold Bolt (double under half health), Brand (the next skill on Frost's target
  double), Judgment (Ward blocks one Smash or EXECUTE), Two Hands (once a fight, the first hero who would go down stays at 1, Smite heals
  him), Jackpot (every elite drops an epic), The Great Bell (bosses and elites drop two more), Pyre (a kill burns the enemies beside it,
  20% of max health over 3 s). Numbers in tuning.ts; every card has its own effect id (`fx`).
- **Tests:** `test/picks.ts` checks each rewrite, the cuts, every `fx` its own, the Tuesday pool (Dutch 2, Hixx 3, Hudzor 3, Arkbishop 3)
  and that every pair fills 10 picks with the loot cards after the loud cap. `test/status.ts` follows Afterglow's removal.
- Seeded sims: Monday byte for byte the same. The 3-night run's Wednesday: depth 9 -> 7, her visits 5 -> 7, Mood 4 -> 0, stars 2 -> 3,
  gold 2,020 -> 858, banked 7 -> 8, runs 8 -> 9.

## 0.312.0 (2026-12-13)

Run picks RP9: the loud cap (#436; `docs/design/run-picks.md` §5c, §6 and As built RP9; Paweł 2026-12-13 19:10).

- **After a night's 3rd loud card, offers show no loud card until morning:** the loud slot draws a normal card (hero or loot, the pair rules
  as the second slot). `RP_LOUD_CAP` 3 in tuning.ts; the count is the night's (`n.rpLoud`), across its runs.
- **R3:** 2.8 of her checks a good bot's night, max 3 (was 5.7); catches 0 with and without cards.
- Seeded sims: Monday byte for byte the same. The 3-night run's Wednesday: her visits 10 -> 5, Mood 0 -> 4, depth 8 -> 9, gold 1,295 -> 2,020,
  banked 6 -> 7, runs 7 -> 8.

## 0.311.0 (2026-12-13)

The bag dims what the selected hero can't wear (#435; `docs/design/class-dim.md`, Paweł's option A of 2026-12-13 16:41). View only.

- **With a hero selected, a bag item he can't wear is dimmed** in the dungeon's bag and the town's Inventory tab: a void checker
  (`CLASS_DIM_PATTERN`, the town services' 50%, tiled from the cell's top left) over the cell's floor, icon and power number. The rarity
  frame and its corner pixels, the green ▲, the lock, the fresh outline, the run's dashed ring, the selection and the red ring draw over
  it at full strength; the tutorial's blink, ring and ghost hand are on their own canvas above the panel. Changing hero changes it on
  the next frame. Not on worn gear, the item in hand, the Town tab's bag, the service pages (their own dim) or the item window.
- **One test, two looks:** `misfit()` beside `canWear()` in `systems/gear.ts`, read through `classLooks()` (`render/classDim.ts`) for both
  the dim and the red ring on hover (#113), so the two can't disagree. Boots, rings, trinkets, maps and feathers never dim; an
  unidentified item follows its slot.
- **Checks:** new `test/classdim.ts` (every hero, up and down, against every item kind; the view takes both looks from the one function)
  and `test/classdim.py` (Chrome, x2 and x3: a cell dims exactly when the real mouse brings the red ring; a dimmed cell differs from its
  clear self only by void at the pattern inside the frame; flat blocks, Moonwell 32 only; the Town tab never dims; gear's hint lit over
  a dimmed cell). Stills before and after: `docs/review/classdim/`, `test/scripts/classdim_stills.py`.
- Seeded sims (good and idle, seeds 1 to 3, the 3-night run) byte for byte the same as 0.310.0.

## 0.310.0 (2026-12-13)

Run picks RP8: the balance band (#434; `docs/design/run-picks.md`, As built RP8, has the per-card table).

- **Measured** every card (39: the 16 first cards, the 4 loud ones, the 9 relics, the 10 new ones) on a new paired run bench
  (`test/scripts/cardbench.ts`): the same 60 runs with and without the card. The brief's method (the card bot forcing one card on its own
  nights, `FORCE_CARD`, `test/scripts/cardband.py`) is built too, but its nights drift apart too much to read 8 to 20% (Gilded Floors,
  which touches no fight, moved clear time +11% there): a flag.
- **Retuned into the band** (numbers in tuning.ts; the cards' words follow): Overflow 60% of the overflow becomes the shield (new
  `RP_OVERFLOW_SHARE`; it was +23%), Sunder 10% a Stab up to 100% (+3.6 -> +9.2%), Kindling 50% (+3.4 -> +9.1%), Quickening 3 s (+5.8 ->
  +8.8%), Elite Blood three times (+7.6 -> +16%), Gilded Floors 15% bigger (+100 -> +12%), Blood Frenzy 30% a stack (+7.1 -> +17%), Hollow
  Bones triple (+5.9 -> +8.1%), Confession 70% (+4.6 -> +9.2%). In band as they were: Dawnbreak, Tally, Goblin's Scent, Deep Pockets,
  Break the Reliquary, Raid Call, Cell Key, Gaol Bell, Toll.
- **Flagged, kept as they were (rule problems for the design chat):** 20 cards under 8% (the heal cards, payoffs that rarely fire, rules
  with no number, per-run gains) and Set Hunter over (a rarity share). The list and what was tried is in the As built section.
- **Numbers moved into tuning.ts** (they were typed in the code): Toll's stun, Confession, Pyre's burn, Chain Fire's share, The Great Bell,
  Elite Blood, Set Hunter, To the Last, Hollow Bones.
- **Counters for the bench** (`BAND` in `systems/pacing.ts`: damage taken, HP healed, set pieces, gold dropped): counted only, nothing reads them.
- **Sims** (Monday byte for byte the same as 0.309.0; the 3-night run's Wednesday): depth 9 -> 8, wipes 0 -> 0, her visits 10 -> 10, stars 3
  -> 2, banked runs 5 -> 6, gold 995 -> 1,295.
- **Board** (0.307.0 -> 0.310.0, full): R1 PASS -> PASS (floor 1 in 36 of 36); R2 PASS -> PASS; **R3 3.2 -> 5.7 checks a night** (FAIL ->
  FAIL); R4 n/a; C3 10.5 -> 9.5 floors (FAIL); C4 3.6 -> 3.8 (PASS); C5 careful 0.43 -> 0.19, greedy 1.57 -> 1.79 (FAIL); C7 the Gaoler on
  attempt 1.5 -> 1 (FAIL).

## 0.309.0 (2026-12-13)

Run picks RP7: ten new cards (#433; spec `docs/design/run-picks.md` §5b).

- **Built** (Paweł decided 2026-12-13: if only cards that fit leaves too few early, add more): Measured Blows (Dutch's Slash), Rally Cry
  (Taunt), Sunder (Hixx's Stab), Deep Cut (Backstab), Cold Bolt (Hudzor's Bolt), Kindling (Fire), Two Hands (Arkbishop's Smite), Quickening
  (Mend), Deep Pockets and Gilded Floors (loot). Every hero now has three cards that fit from Tuesday. Start values in tuning.ts (`RP_*`);
  the cards' words read them, so RP8's retunes keep them true. Auto attack cards draw no moss dot (no well); the bar's mark and tooltip
  show them. The card bot's priority list gains them.
- **My calls:** see `docs/design/run-picks.md`, As built RP7 (Sunder on the Stab's target, Quickening never on Mend's own cooldown, Rally
  Cry counts each enemy once, Deep Cut's bleed adds up, Deep Pockets drops where the last pack fell, worded so).
- **Sims** (Monday byte for byte the same as 0.308.0; the 3-night run's Wednesday): depth 8 -> 9, wipes 0 -> 0, her visits 9 -> 10, banked
  runs 7 -> 5, runs 8 -> 6, gold 894 -> 995. The bot took none of the new cards in that run (its priority puts the boss answers and the loud
  cards first); the offers changed with the bigger pool.
- **Tests:** `test/picks.ts` checks each new effect; the no-repeat check covers 39 cards.

## 0.308.0 (2026-12-13)

Run picks RP6: only cards that fit (#432; spec `docs/design/run-picks.md` §5b).

- **Built** (Paweł decided 2026-12-13 16:30): a hero card is offered only while its hero owns its skill (`cardFits`: skill 1 and an
  auto attack card always, skill 2 and the ultimate once bought). The offer, the reroll and the no-dead-pick fallback draw from the
  filtered pool; loot and loud cards always fit. Before, a Tuesday player was offered To the Last, Dawnbreak and the rest for skills he
  didn't have (the card bot took Dawnbreak 3 times in the 3-night run).
- **The relic choice follows the rule** (my call, flagged): only a boss's relics that fit; one for a skill not bought waits for a later
  kill, and a boss whose remaining relics all need it offers no choice that time.
- **Sims** (good and idle, seeds 1 to 3: Monday byte for byte the same; the 3-night run's Wednesday): depth 8 -> 8, wipes 0 -> 0, her visits
  8 -> 9, banked runs 7 -> 7, gold 939 -> 894, rare-or-better drops 4 -> 11 (the bot took Break the Reliquary), encounter 9.4 -> 9.6 s.
- **Tests:** `test/picks.ts` gains seeded offers over four tree states (skill 1 only, skill 2 only, the ultimate only, all): no unfit card
  in any offer or reroll; the relic choice with skill 2 not bought.

## 0.307.0 (2026-12-13)

The status row: every state that changes the game, shown and explained (#430; spec `docs/design/status-row.md`). View and words only:
the seeded sims byte for byte the same as 0.306.1.

- **Built** (Paweł decided 2026-12-13, "critical"): the row at the top right of the battle area covers the party, the run and real life.
  New: Smoke Bomb, Heist, Sanctuary, Afterglow, Blood Frenzy; Zone, Tired (30 and up), Sharp ears, Wired, the Witching Hour. Goblin Fuel,
  Sugar crash, Good Boy and Guilt moved to the real-life group, which starts its own row. The order is fixed by kind.
- **Every tooltip** names it, says what it does (checked against each rule) and ends with how long; numbers from tuning.ts at draw time.
  The YOU card's Tired, Zone and Witching tooltips now share the row's words (`render/statusWords.ts`): Tired says what applies now and
  the next step ("From 70 the party misses more and you react slower" was vague; calls, not her, get shorter).
- **No state dropped:** the silent cap of 7 is gone; at most 12, the 12th a "+N" whose tooltip names each hidden state. The same fold
  runs when the room runs out.
- **Fixed (existing bug):** with 4 or more icons the row ran under the curio card. The layout (`statusSlots`, shared by the drawing and
  the hover) skips any slot touching the corner overlay, the curio card or its close box, a bubble, an enemy's bar, tags or cast label.
  Built as A2 (rows as wide as there is room; 3 a row beside a curio card), a divergence from the spec's A, flagged on #430 with stills.
- **Taught** by one Pointer, "Right now", the first time a real-life icon shows.
- Ten 11 x 11 placeholder icons (Moonwell 32). Stills x2 and x3 and a fight GIF: `docs/review/status-row/`.
- **Tests:** new `test/status.ts` (every entry on and off, its group, its last line, the order, the cap, numbers at draw time, the easing
  never shown, one source of words) and `test/status.py` (Chrome: nothing covered with a boss winding up or a curio card up, every state
  counted, the real mouse's hover on each icon, Excel hides it, the Pointer once). `npm test` 89 of 89.
- **Found:** #431 (Tired 90's +0.15 door chance typed in apartment.ts).

## 0.306.1 (2026-12-13)

No UI tick in the Goblin Fuel break (#429). Audio only: the seeded sims byte for byte the same as 0.306.0.

- **Fixed** (Paweł, 15:03, from his recording of the try-out): the title's focus tick (`sfx.click`, a 700 Hz square tone) played inside the
  minigame: at the drawer grab, the can grab, the can pickup, each throw press, each Trick callout (0.282.0, my call then), the break's
  close box and the try-out's AGAIN and BACK. All gone; the break never ticks. The callouts pop silently (the music's tier stingers carry
  the tiers). The title's own tick, the desk's can before the break and the title's can are untouched.
- `sfx.click` now logs itself (`ui_click`) in the sound log; `test/fuelfound.py` checks no tick in two whole breaks and on AGAIN.

## 0.306.0 (2026-12-13)

Goblin Fuel's found sounds (#428). Audio only: the seeded sims and `test/pour.ts` byte for byte the same as 0.305.0.

- **Built** (Paweł decided 2026-12-13, the decisions log's "Goblin Fuel's found sounds"): his four recordings, copied into the bank as
  given (`tools/sfx/fuel/found/`, `tools/sfx/fuel_found.py`). `fuel_can_desk` at the set-down (was the tin tick and a low tone);
  `fuel_can_open` at the tab's pop (was the synthesised pop and the `can` hiss; `sfx.pop` is gone); `fuel_cough` replaces the cough
  that read as a thud, at a random pitch of plus or minus 3% (`FUEL_COUGH_JITTER`); new `fuel_ahh`, once a drink of `MONSTER_DRINK_HALF`
  or more, on the frame his jaw starts closing (the can's done), waiting for a cough of the last 0.6 s to finish (`FUEL_AHH_COUGH_SEC`),
  never cut by the step change, the break's music dipping under it like a stinger.
- **Levels** (`python3 tools/sfx/fuel_found.py levels`, RMS over each file against the fizz): `fuel_can_desk` 0.09 and `fuel_can_open`
  0.36 (the old cues' loudness), `fuel_cough` 0.37 (the old cough's, +7.4 dB over the fizz), `fuel_ahh` 0.27 (+2 dB). Tune by ear.
- **Licence:** found sounds; `tools/sfx/README.md` lists each with "source and licence: from Paweł, to confirm". Not shippable yet.
- **Tests:** new `test/fuelfound.py` (two whole breaks with the real mouse: each cue at its moment from the sound log against the
  break's pace log, one cough sound per cough, the ahh once at HALF or more and never below, its wait on a cough, still sounding after
  the step changes, the music's dip; the clip `docs/review/goblin-fuel/found_sounds_break.mp4`). `test/fuelsound.py` checks the cough
  count and the ahh; `fueltry.play` takes a `hand`. `sound.py` 326 of 326 files; `fuelsound.py`, `fueltry.py`, `fuelmusic.py` pass.

## 0.305.0 (2026-12-12)

The title's buttons: Continue and New game replace PRESS ANY BUTTON (#426). Not gameplay: the seeded sims are byte for byte the same.

- **Built** (Paweł approved 2026-12-12; `docs/design/title-buttons.md`): at the bottom centre, once the intro has landed, the night that
  comes next in her pink, Continue (gold) and New game (bronze); with no save New game alone, gold. New game with a save opens a box
  ("START A NEW GAME?", YES crimson, NO bronze and focused); NO, Esc or a click outside close it with the save untouched, YES erases it
  and starts the first Monday. In a playtest build after week one, "Week two is coming." over New game alone (through the box); a
  release build never shows that screen. Up and Down (W and S) move focus, a pointer over a plate sets it, Enter, Space or a click press
  it (1 px lower, its shade band gone) and it goes on release; a key's repeat does nothing; Esc does nothing on the title. The first
  gesture unlocks sound; a click on a button enters in the same press, the theme starting with it (where it hadn't). PRESS ANY BUTTON,
  its blink, the two-press rule, the flash, the Bayer fade and the 1.35 s wait are gone (`TITLE_BLINK_*`, `TITLE_FLASH_SEC`,
  `TITLE_FADE_*`, `TITLE_NEXT_SEC`, `TITLE_DOUBLE_SEC` removed; `TITLE_BOX_GUARD_SEC` 0.35 added).
- **Divergences, flagged in the doc's As built:** the labels in DotGothic16 16 px (Silkscreen Bold 14 doesn't land on the grid); the
  focus arrow a right-pointing wedge, not a mouse pointer; a 50% void checker behind the box; New game opening the box clicks rather than
  `press_start`; the box ignores presses for 0.35 s; Left and Right move focus in the box; a click that enters starts the theme at full.
- **Tests:** new `test/titlemenu.ts` (the rules) and `test/titlebuttons.py` (Chrome: the four states at x2 and x3, palette and flat
  blocks, the save's bytes on NO, Esc and a click outside, keys, the box's guard, sound with no autoplay flag, music off; `release`).
  `test/title.py` (now passing in full, #384's press checks replaced), `test/tutmonday.py` (one click) and `test/cliff.py` (the stop's
  New game and box) follow the new rule. The playtest log gains a `title` event.

## 0.304.0 (2026-12-12)

Run picks RP5: the card bot, the sims, the targets R1 to R4 (#425). Gameplay from Tuesday (the bot now takes cards).

- **Built:** the good bot reads the cards 3 s (`BOT_CARD_SEC`) and takes by a fixed priority, and takes boss relics; the idle bot never
  opens them; `NOCARDS=1`. R1 to R4 in `test/targets.py` (R4 from a tester's log with `--plog`). The log's run-picks events documented.
- **My call (a rule change, flagged): a checkpoint's picks come only with the night's first run from it.** Given to every run they were
  farmed: the good bot started from floor 6, took the 2 free picks, banked, started again (about 20 picks and 5 to 6 of her checks a night;
  with the rule about 10 and 1.7 to 2.7).
- **Seeded sims (good and idle, seeds 1 to 3, and the 3-night run), before (0.303.0) and after:** Monday's six nights byte for byte the
  same. The 3-night run's Wednesday: depth 10 -> 8, wipes 1 -> 0, her visits 6 -> 8, Mood 11 -> 1 (happier), runs 4 -> 8, banked 2 -> 7,
  gold 1,261 -> 939, levels 14 to 15 -> 14; cards taken over Tuesday and Wednesday: Dawnbreak 3, Hard Freeze 3, Turnkey's Chain 3, Raid
  Call 3, Shield Throw 2, Overflow 2, Blood Frenzy 2, To the Last 1, Iron Vow 1, Jackpot 1.
- **The board (`test/targets.py`, 7 nights, before and after):** R1 PASS, R2 PASS (few runs), R3 PASS (3.0 checks a night), R4 n/a.
  C3 11.5 -> 11 floors a night, the best checkpoint up 1.7 -> 0.8 (FAIL both); C4 2.6 -> 2.5 (FAIL both); C5 careful 0.05 -> 0.62, greedy
  1.93 -> 1.71 (FAIL both; the careful jump is one unseeded bot stuck wiping on floor 6); C7 the Gaoler on attempt 2 (PASS both). 17 rows
  failed before, 22 after; the board's bots are not seeded for the game's dice, so rows that cards don't touch moved too (B8, Monday's Q4).

## 0.303.0 (2026-12-12)

Run picks RP4: boss relics (#424). The seeded sims byte for byte the same.

- **Paweł decided:** each boss kill adds a relic card to the pool for good (Loop Hero, made ours).
- **Built:** after a boss's still and its card, on the floor map, the RPG held: one of his relics not won (3, then 2, then the last), iron
  frames; Esc puts it off to the next map; Monday kills offer it too (it waits for Tuesday). The nine relics' effects. The dev panel's forced
  boss kills queue it. Stills `test/shots/rp/relic_x2.png`, `_x3`. **My call:** it comes on the floor map (no screen between his card and the
  map).

## 0.302.0 (2026-12-12)

Run picks RP3: loud cards and her check (#423). The seeded sims byte for byte the same (the bot never opens the cards).

- **Paweł decided:** one card of three is always loud: a big gain, and she comes to check, a real peek visit, never a fake-out, never
  Noise.
- **Built:** Break the Reliquary, Raid Call, Blood Frenzy, Jackpot; the check starts when the cards close and she can (after a visit
  under way, after the shower or the bath; asleep, it wakes her); Jackpot's is a chat; his thought "(She definitely heard that.)" the
  first time. `test/picks.ts`: a real peek, not fake, Noise 0, each case of where she is.

## 0.301.0 (2026-12-12)

Run picks RP2: the two-hero cap and the offer's shape (#422). The seeded sims byte for byte the same (the bot never opens the cards).

- **Paweł decided:** two heroes a run; every offer one hero card, one hero-or-loot card, one loud card; until the pair is set, two
  different heroes; each card once a run.
- **Built:** the offer in that shape (the loud slot comes with RP3: until then a second hero-or-loot card); with the pair set, hero cards
  only for those two; a slot with nothing left takes any card that keeps the pair, so no pick is dead. `test/picks.ts` runs 300 runs to the
  cap. **Flag:** before RP3 the last picks of a run can offer fewer than three (the pool is exactly 10 without the loud cards).

## 0.300.0 (2026-12-12)

Run picks RP1: the run bar and the pick (#421; the design chat's handoff of 15:11, spec `docs/design/run-picks.md`). Tuesday on. Gameplay
(new power in a run), but the seeded sims are byte for byte the same: the bot never opens the cards (the card bot is RP5), and the offers
have their own dice.

- **Paweł decided:** the run bar is a must, from Tuesday; three cards a pick, twists never stats; the RPG holds while the cards are up and
  real life doesn't; R or a click opens them; Skip always, 1 Reroll a run; no card repeats the tree, a legendary, a set, a zone bonus or a
  blessing.
- **Built:** the bar over the skill bar (the level plate, a mark per card, the moss fill, the gold PICK plate, PICK x3, the tooltip); kills
  fill it (`RP_*` in tuning.ts, the spec's start values); the three cards over the held RPG; Skip, Reroll, Esc; the moss dot on a twisted
  skill; reset on bank and wipe; 2 or 4 picks waiting from floor 6 or 11; the 12 hero cards and 4 loot cards (`data/cards.ts`); the
  first PICK plate blinks before the Lesson "Pick one. It lasts until this run ends."; the log's `rp_ready`, `rp_offer`, `rp_pick`,
  `rp_skip`, `rp_reroll`, `rp_end`. New `test/picks.ts`; stills `test/scripts/rp_stills.py` (R opens the cards and touches nothing else).
- **My calls:** the cards close by themselves when the battle area goes (Alt+Tab, a minigame), so the RPG never holds while you are away;
  the offer is drawn when the cards open and kept until a pick or a skip (closing never rerolls); Overflow's shield at most half max HP,
  gone with the fight. **Divergences:** Iron Vow drops "can't be stunned" (nothing stuns a hero); Elite Blood says "twice the items" (an early
  elite already drops 3). Until RP2 an offer is any three of the pool, and until RP3 there are no loud cards.

## 0.299.0 (2026-12-12)

Goblin Fuel try-out: the title's music holds under it (#418; Paweł 2026-12-12 12:33, brief 13:20). Audio only: the seeded sims byte for byte
the same.

- **Paweł decided:** in the try-out from the title, the title's music holds while the minigame plays, as the RPG's and Excel's do in a night.
- **Built** (0.290.0's rule): the title theme holds silent, keeping its place, while the break's loop or jingle plays and through AGAIN; it
  comes back when the jingle ends (under the end card), when the break closes to the card (its box, Esc) and after BACK. Before, it faded out
  as the try-out opened and started again from its top after BACK. The tray speaker's setting as before (off, it fades out). ?fuel has no
  title behind it, so no theme.
- **Measured** (`test/fuelmusic.py`, a new section: the title's can clicked for real, the page's output recorded): the theme's gain at most
  0.002 under the loop and the jingle and through AGAIN; back to 0.995 or more after the jingle, at Esc and after BACK; its place follows the
  audio clock through all of it (within 12 ms of sampling); its gain glides (at most 6.5 a second, the 0.15 s time constant's 6.7); no step
  in the output at the hold or a return bigger than the music's own in any 0.65 s.
- Found on the way: `test/prologue.py` flakes on timing, one check in about two runs, on 0.298.0 too (#420, not fixed here).

## 0.298.0 (2026-12-12)

Goblin Fuel's pace: cut on the action, the jingle on contact (#417; Paweł 2026-12-12 12:33, brief 13:20). View and flow only: the rules,
the sounds' files and the seeded sims byte for byte the same.

- **Paweł decided:** each step lingered too long after its action was done; it now cuts to the next almost at once. The final jingle starts
  the moment the can hits the floor or the bin.
- **The holds** (`FUEL_HOLD_*`): the can set down 0.75 -> 0.35 s (its settle bounce plays out), the tab's pop 1.15 -> 0.4 s, the can empty
  1.3 -> 0.35 s. The drawer already cut on its thunk.
- **The drink's verdict** shows as the can empties and at the top of the throw step for its first 2 s (`FUEL_DRINK_VERDICT_SEC`), same
  words and look, until the throw's own verdict.
- **The throw ends on contact:** the frame the can drops in below the bin's rim or first lands outside it (a rim bounce plays on); its
  verdict and the jingle then, the window (a night) or the try-out's card `FUEL_TOSS_CLOSE_SEC` (0.5 s) later. The bin's cans settle unseen;
  a miss's planned roll is kept at its rest, as before. My call: the style is the one it dropped in with (before, a touch of the inner wall
  below the rim after that turned about 6% of swishes and bank shots into rim shots at rest, without the Flow).
- **Measured** (new `test/fuelpace.py`, Chrome, x2, a whole break with the real mouse): last action to the next step 0.35 to 0.4 s (the drawer
  0.01 s), contact to closed 0.50 s, in ?fuel and in a night; the jingle 0 ms from the contact (audio clock) for a swish, a rim-in, a bank
  shot and a miss. GIFs `test/shots/gf/pace_fuel_x2.gif`, `pace_night_x2.gif`. `fueltry.py`, `fuelmusic.py`, `pile.py` pass.
- **Tests:** `test/pile.py` checks that a miss starts its roll and joins the pile at its planned rest (the rest of the roll goes unseen now;
  `test/pile.ts` checks it whole). `test/fuelmusic.py`'s pouring hand banks one combo a burst again (#419, broken since 0.295.0: bursts 1.1 s
  apart merged into one combo; now a burst until his mouth is a third full, then 6 s off); its checks unchanged.

## 0.297.0 (2026-12-12)

Goblin Fuel drink: he swallows faster (#416; Paweł 2026-12-12 12:22, brief 12:28). Gameplay change in the drink; the seeded sims byte for byte
the same (the sim bot never pours).

- **Paweł decided:** the drink in his mouth drains faster; the pauses between pours were too long and the minigame dragged. A skilled player
  pours the whole can in one go, only letting up here and there.
- **Numbers:** `MONSTER_SWALLOW` 3.5 -> 8 (the brief's value); `MONSTER_GULP_MOUTHFUL` 3 -> 6 (my call: at 3 he gulped 2.7 times a second, close
  to the #404 cap; at 6 at most one every 0.75 s). The cap (8), the tilt back (2.0), `TRICK_LAND_SEC` (5) and the step's line as 0.295.0.
- **`test/pour.ts` before and after** (seeds 1 to 3; share, seconds, coughs, Trick score; the skilled bot is new, measured on 0.296.0 too):
  - close: skilled 74% 21 s 0 to 1 coughs 3,658 -> **80% 13 s no cough 6,042**; in bursts 80% 28.5 s 6,158 -> 83% 18.7 s 6,450; careful 60% 15.5 s
    2,667 -> 75% 14.2 s 5,425; greedy 63% 16.1 s 683 -> 70% 9.5 s 4,725; feathered 35% 22 s 92 -> 61% 20.6 s 483; **holding Space 19% 6 s 117 -> 30%
    4.7 s 292**, a cough.
  - high: skilled 30% 10 s 125 -> 41% 8 s 775; in bursts 31% 12 s 200 -> 43% 8.6 s 350; careful 55% 14.7 s 675 -> **82% 13.1 s 5,917**; greedy 31%
    -> 40%; feathered 34% -> 59%; holding Space 18% -> 25%.
  - The test's targets now: holding Space under HALF with a cough; a skilled close pour about 80 to 90% (the bot's lower bound 78%: it averages
    79.7, 78, 80 and 81) in 12 to 16 s with no cough; in bursts 75% or more; no bot that just tilts reaches FULL; from high up less than close.
- **In Chrome** (`test/scripts/gf_pause.py`, the real mouse and Space): skilled 78% in 13.6 s of game time, Trick 5,750, no cough
  (`docs/review/goblin-fuel/pause_skilled_x2.gif`); in bursts 76% in 17.6 s (`pause_pause_x2.gif`); holding Space 29%, a cough (`pause_hold_x2.gif`).
- **Tests:** `test/pourSound.ts`'s tempo check is now "no faster than a mouthful at the swallow rate, steady" (the careful pour's gulps 0.96 s
  apart against 0.75 s). `test/gfdrink.py` (70 and 61% close, 44 and 49% high), `test/fuelsound.py`, `test/fueltry.py` (?fuel) pass. `npx tsc` clean;
  `npm test` 86 of 86.

## 0.296.0 (2026-12-12)

Goblin Fuel drink: the pool tops out at the lowest point of the mouth's rim (#415; Paweł 2026-12-12 12:22, brief 12:28). View only: the seeded
sims and `test/pour.ts` byte for byte the same.

- **Paweł decided:** the pool filled his whole mouth from lip to lip, which looks fake at his head's angle; it tops out where physics would let
  it, level with the front tip of his lower jaw.
- **Built:** the brim is the lower on screen of the opening's two front points, his upper lip's front and his lower jaw's tip (at his tilt the
  jaw's tip, the scene's row 174); the pool fills only the gap at or below it, and what is in his mouth over what it holds maps onto that region,
  so full puts the surface on the brim's row. Past full the existing overflow drops run over his lower lip as he coughs. Everything else from
  0.294.0 unchanged.
- **Checked:** `test/gfdrink.py`'s gap checks pass, and its new check: no pool pixel above the brim (the renderer reports the pool's top row;
  at x2 and x3, close and high, the highest was row 174). Stills x2 and x3: `docs/review/goblin-fuel/cup_low_*`, `cup_half_*`, `cup_full_*`
  (the level set with the view-only hook), `cup_over_*` (a real pour holding Space, his mouth at its cap); the GIF of a real pour into a full
  mouth `cup_space_x2.gif`. The old `cup_high_*` and `cup_brim_*` stills are gone (they showed lip to lip). `npx tsc` clean.

## 0.295.0 (2026-12-12)

Goblin Fuel drink: pour and pause (#414; Paweł 2026-12-12 10:25 to 10:51, brief 10:51). Gameplay change in the drink; the seeded sims byte for
byte the same (the sim bot calls the rules: it never pours).

- **Paweł decided:** the drink is skill-based: pour, pause, pour and control the tilt, never just tilt and wait for the can to empty; the mouth
  fills faster; overflowing makes him cough and loses the drink; the whole pour lasts at least twice as long (about 10 s), or more.
- **Numbers:** `MONSTER_SWALLOW` 30 -> 3.5, `MONSTER_MOUTH_CAP` 14 -> 8, `MONSTER_GULP_MOUTHFUL` 10 -> 3 (the gulps keep a steady tempo, one about
  every 0.86 s), `MONSTER_TILT_BACK` 1.0 -> 2.0 (the brief's start value 2.5, see below), `TRICK_LAND_SEC` 0.5 -> 5 (the brief's about 3, see below).
- **The step's line:** "Tilt in bursts. Let him swallow, or he chokes." "hold Space to tilt" by his mouth only before the first sip (a pause is
  now part of the pour, so it would nag at every one).
- **`test/pour.ts` before and after** (seeds 1 to 3; share, seconds, coughs, Trick score; before = 0.294.0 with the new pour-and-pause bot added):
  - close: pour and pause (new bot) 93% 4.7 s 0 coughs 8,000 -> **80% 28.5 s 0 coughs 6,100**; careful 97% 10.3 s 0 2,700 -> 60% 15.5 s 0 to
    1 2,700; greedy 89% 4.3 s 0 to 1 2,800 -> 63% 16 s 1 to 2 700; feathered 97% 6.8 s 0 8,600 -> 35% 22 s 2 100; holding Space 83% 4.1 s 1 600
    -> **19% 6 s 1 120**.
  - high: pour and pause 77% 6.4 s 0 16,900 -> 31% 12 s 2 350; careful 89% 10.3 s 0 7,800 -> 55% 15 s 2 700; greedy 58% 4.2 s 0 9,400 -> 31%
    10 s 2 1,000; feathered 90% 7.2 s 0 15,700 -> 34% 22 s 2 560; holding Space 57% 4.2 s 0 9,350 -> 18% 6 s 1 325.
  - The test's targets now: holding Space 25% or less with a cough; pour and pause 75 to 90% in 20 to 30 s, reaching his jaw 85% of the time;
    no bot that just tilts reaches FULL (85%); from high up less than close.
  - **The Trick pour fell:** only a controlled close pour keeps one combo (about 6,100, GULP at today's tiers); every other bot scores 100 to
    3,600. SIP 1,000 / GULP 5,000 / CHUG 12,000 / GOBLIN 25,000 are untouched: re-set them by hand with the dev sliders.
- **In Chrome** (`test/scripts/gf_pause.py`, a real mouse and Space): poured in bursts 75% in 26.5 s of game time, Trick 5,400, no cough
  (`docs/review/goblin-fuel/pause_pause_x2.gif`); holding Space 19% in 6.5 s, a cough (`pause_hold_x2.gif`).
- **Tests changed with it:** `test/pourSound.ts` (the gulps keep one tempo now instead of speeding up before the cough; the fizz louder poured fast
  by 1.25x, was 1.5x: 0.48 against 0.34); `test/gfdrink.py` and `test/fuelsound.py` pour in bursts (their old careful hand now coughs); `gfdrink.py`
  asks at least half close (its hand reacts slower than the bot: 60 to 62%) and keeps her away during its long pours (the coughs' Noise brought
  her in mid-test). `test/fueltry.py` (?fuel) passes. `npx tsc` clean; `npm test` 86 of 86.

## 0.294.0 (2026-12-12)

Goblin Fuel drink: the mouth as a cup, the tongue only when open (#413; Paweł 2026-12-12 10:25 to 10:51, brief 10:51). View only: the seeded
sims and `test/pour.ts` byte for byte the same.

- **Paweł decided:** the tongue goes when his mouth closes; inside the mouth the pour looked like a string; the mouth works as a container,
  filling and draining at the bottom (the throat), the stream joining the liquid with no visible break; past the brim it overflows.
- **The pool:** the gap's pixels fill from the lowest up to a level, what is in his mouth over what it holds (`MONSTER_MOUTH_CAP`; the brim is
  full), eased (`MONSTER_POOL_EASE_SEC` 0.08); a flat surface with a moving highlight (`a6` on `a5`), darker with depth (`a5`, `a4`, `a3`),
  bubbles rising, an `a2` flicker at the throat's corner while it drains. Gap pixels only, over the tongue.
- **The stream in:** while a drop went in within `MONSTER_INFLOW_SEC` (0.12), from the rope's end straight down inside the gap at the rope's
  width into the pool, a splash on its surface; landing on his jaw first, a `MONSTER_FILM_PX` (2) film along the gap's floor toward the throat
  into the pool, a splash where it landed. Past the brim, the existing overflow drops. The 0.289.0 slide and rivulet are gone
  (`MONSTER_THROAT_SLIDE_SEC`, `MONSTER_RIVULET_SEC`, `MONSTER_RIVULET_PX` removed).
- **The tongue:** only on the gap's pixels and only while the jaw is open `MONSTER_TONGUE_OPEN` (0.4) or more.
- **Checked:** `test/gfdrink.py` passes (liquid only in the gap: 0 outside, none on a tooth, at x2 and x3); stills x2 and x3
  (`docs/review/goblin-fuel/cup_empty_*`, `cup_low_*`, `cup_high_*`, `cup_brim_*`: the level set with the stills' `__lnPool` hook, view only;
  `cup_film_*`: nothing in his mouth, the stream runs along his jaw; `cup_closed_*`: the jaw closing, no tongue); a GIF of a real pour
  holding Space close (`cup_space_x2.gif`: at today's numbers his mouth fills only when you pour this fast). `npx tsc` clean.

## 0.293.0 (2026-12-12)

Goblin Fuel drink: the end verdict's second line ran off the scene (#412; found by the design chat on 0.289.0). View only: the seeded sims
byte for byte the same.

- The Trick pour's line started at the scene's middle (x 136) and, with all four tiers, ran to x 385 of 392, under the glass. It now wraps
  inside the scene (`render/verdict.ts`): when too long it breaks after the score's sentence ("TRICK POUR 10,050: GOBLIN MODE." / "Hush, Sharp
  ears, Wired, Lucky can."), then by words, never past x 326 (clear of the glass from 359 and its HALF and FULL names). Words unchanged.
- **Checked:** new `test/verdict.ts` (six-figure and real scores at every tier: every line inside, words unchanged, at most 3 lines; the
  longest ends at x 263); stills x2 and x3 of a real pour's GOBLIN MODE verdict (`docs/review/goblin-fuel/verdict_goblin_x2.png`, `_x3`).

## 0.292.0 (2026-12-12)

Goblin Fuel drink's HUD: him left, IN YOU on the glass, the Trick pour as a rank, the height lines (#411; Paweł 2026-12-12 09:47, 10:19,
brief 10:19). His place moves, so the pour's physics are re-measured; the seeded sims byte for byte the same (the sim bot never runs it).

- **Paweł decided:** move him left so the vertical bar does not cover his head; the vertical bar shows IN YOU, the vital one (two progress
  bars confuse); the Trick pour's level as four pips by the score, no text by them before the first tier; the height lines behind the can and
  the liquid, carrying only their names (HIGH POUR, SKY POUR, WATERFALL), no x2 to x4.
- **Him 40 px left** (`MONSTER_DRINK_SHIFT` x -46 to -86): the picture and the catch move together; the can's left limit follows his mouth
  (230 px left of it), and now its right limit too (`POUR_BOX.x1`, 5 px past his mouth: 480 before, 440 now). His right-most pixel is x 349,
  the glass's frame starts at 359: clear in every frame of the recorded pours.
- **IN YOU on the glass** (where the Trick gauge was): filled `a4` by what the old bar showed (it steps with each gulp), HALF and FULL lines
  with their names to the left (plum and dim until passed, gold with a check after), the crown on top, "IN YOU" and the % under it. The
  horizontal bar is gone; so are the tier names and notches on the glass.
- **The rank, top left:** "TRICK POUR" (tiny, acid) over the score; four 8 x 11 can pips (plum; gold when banked, with the lid's plum seam and
  a pale side; an acid checker flickering while the live combo would reach it); the highest tier's name in gold beside them from the first
  tier; the live combo and the height word under the pips.
- **The height lines** while the can is held: dashed at his mouth's height minus `TRICK_HEIGHTS`, from 120 to 22 px left of his mouth
  (`TRICK_LINE_PX`), names at the left end; dim `a3`, those the hole is above `a4`, the highest `a5` with its name `a6`. Drawn before the
  can, the rope and the drops, which clear them where they draw.
- **The step's line:** "Hold Space to tilt the can. Pour from higher up for a bigger Trick score." "hold Space to tilt" now sits by his mouth.
- **A cough that loses a live combo** drops "CHOKED! COMBO LOST" into the callouts' stream, crimson on the void outline, wine as it falls.
- **`test/pour.ts` before and after** (seeds 1 to 3, share down): close careful 95.7% -> 96.7% (10.6 -> 10.3 s), feathered 95.7 -> 96.7,
  greedy 87.7 -> 88.7, holding Space 83.7 -> 83.3 (a cough each); high careful 90.3 -> 89.3 (11.2 -> 10.3 s), feathered 89 -> 89.7, greedy
  and holding Space 58.3 -> 58.3 and 57.3. The same within a run's noise (the bots hold the hole relative to his mouth; the numbers differ
  only by the float path). Trick scores alike. The edge pour (`gf_rope.py edge`, from the scene's top): 68% (x2) and 66% (x3) in 10 s, was 64
  to 72% at 0.285.0: unchanged, since it is the top edge, not the left one.
- **Checked:** `test/gfdrink.py` passes (the drawn mouth is the catch, 0.0 px; his head inside the picture, x 206 to 346); stills x2 and x3
  (`docs/review/goblin-fuel/hud_early_*`: no tier, a line lit; `hud_tier4_*`: tiers reached, the highest lit line; `hud_close_full_x3`: past
  HALF and FULL, the pips flickering; `hud_close_half_x2`: past HALF) and a GIF of a real pour (`hud_pour_x2.gif`; the tiers lowered so they fire). `npx tsc` clean.

## 0.291.0 (2026-12-12)

Goblin Fuel drink: the Trick pour's callouts as particles (#410; Paweł 2026-12-12 09:32 to 09:46, brief 10:19). View only: the seeded sims
byte for byte the same.

- **Paweł decided:** the callouts popped up and were replaced too fast. Now each pops up, flies up slowly, then falls away like a particle,
  so the old one is still seen as a new one appears. The small gold tier-bonus lines under them (0.282.0) are gone.
- **The motion** (`render/trickCalls.ts`, numbers `TRICK_CALL_*`, no dice): a callout pops in from 6 px below in 0.12 s (pale `a6` for its
  first frame), rises 24 px over 1 s, slowing, drifting 3 px to its side (the sides alternate); at most 3 hang, 15 px apart, a newer one
  pushing the older up (eased over about a quarter second, at most about 4 px a frame); after 1.3 s, or when a 4th comes (the oldest first),
  it falls under gravity from where it hung, drifting outward and dimming `a4` then `a3` for 1.1 s, drawn behind the live ones; one new at
  most every 0.35 s, a burst rippling in, none dropped. The stack's base at (112, 196). Its look (headL, acid on a void outline, the plum
  shadow), its UI click and the music's stingers unchanged. A choke kind (crimson, wine as it falls) is in for #411.
- Callouts still queued when the drink ends go with the step: a high pour at the real tiers left none; with the tiers lowered for the stills
  5 were queued as the can emptied, and the last one or two never showed.
- **Checked:** new `test/trickCalls.ts` (a burst of 7 then 2 more: all 9, in order, at least 0.35 s apart, never more than 3 hanging, a
  newer always below the older, no jump, the 1st falls as the 4th comes, the pop's frame pale, a choke crimson then wine). A real pour at x2
  and x3 with the tiers lowered (`test/scripts/gf_callouts.py`): `docs/review/goblin-fuel/callouts_x2.gif`, the 4th coming as the 1st falls
  (`callouts_fourth_x2.png`, `_x3`), tier 4 reached with no gold line (`callouts_tier4_x2.png`, `_x3`). `?fuel`'s end card still names the
  bonuses (`test/fueltry.py` passes). `npx tsc` clean; `npm test` 85 of 85.

## 0.290.0 (2026-12-12)

Goblin Fuel's music (#409; Paweł approved the sound 2026-12-12 01:38; brief 07:58; his two answers after Step 0). Not gameplay: the seeded sims
byte for byte the same.

- **Step 0:** during the break a night played on whatever was on (Age of Judgment's music, or Excel's), at full; the try-out played nothing.
  The result shows on the try-out's end card; in a night the window closes as the can lands and the result is a toast. The bus ducks a
  gain stage with ramps (the title's dip, 0.276.0): no click (verified in the recording below).
- **Paweł decided (after Step 0):** under the break the RPG's and Excel's music hold silent (keeping their place) and come back when the
  jingle ends or the break closes; in a night the jingle plays as the can lands.
- **The files** (`tools/sfx/fuel_music.py`): the design chat's six WAVs as given (no level match, no edit), 44.1 kHz 96k mono MP3s (the pulse
  waves swirl at the desk's 32 kHz / 48k); the loop with the usual wrap-around pad. `fuel_music_synth.py` and `fuel_music_chip.py` (the pack's
  synth.py and chip.py) reproduce the WAVs byte for byte.
- **The rules of it** (`ui/fuelMusic.ts`, `audio.ts` fuelMusic*): the loop from the break opening; a stinger when its tier's bonus is banked
  (two in 0.15 s: only the higher); the jingle when the can comes to rest, the loop stopping at its silent beat (3.43 s, 20 ms); AGAIN, BACK, Esc
  or closing cut all over 0.2 s, AGAIN restarting the loop. The loop's own dip stage: -6 dB under a stinger (60% of its length, 0.4 s back),
  -12 dB under the jingle, -12 dB under her steps and her voice (`step`, `stepsoft`, `her_ask`, `babe`, `hum`), held 0.6 s past each (her steps
  come 0.45 to 0.8 s apart: a walk is one dip), 0.5 s back. The speaker's music setting silences it (back on mid-break, the loop starts again).
  Paused, silent. Numbers `FUEL_MUS_*`; levels `MIX.fuel_mus_*` (the loop 6 dB under the fizz, the cues at the fizz's level).
- **Checked** (`test/fuelmusic.py`, Chrome, the page's output recorded; the tiers stepped just over the banked score as the pour goes, so each
  combo reaches one): each stinger once in order at its bank, the loop -6.0 dB under each; the jingle once with the result, the loop -12.0 dB
  under it; the silent beat -96 dBFS (-39 before it); no click at the loop's 21 wraps or at AGAIN; AGAIN the loop from its top, nothing else.
  A night: the RPG's music to 0 and back after; her steps -12.0 dB throughout a walk, back to 0 dB after; the speaker off cuts it, on starts it.
  `npx tsc` clean; `npm test` 84 of 84; `sound.py` 323 of 323 files; `fueltry.py`, `fuelsound.py` pass. Clip with its sound:
  `docs/review/goblin-fuel/fuel_music_try_short.mp4` (the first 26 s with the four stingers, then the throw and the jingle).
- Firefox not verified.

## 0.289.0 (2026-12-12)

Goblin Fuel drink: into the throat, a see-through mouth (#408; Paweł 2026-12-11 19:11 to 19:14, brief 19:23). View only.

- **The open mouth is see-through:** the gap between his jaws no longer gets the dark wine fill; his room shows there (the dark wall under
  the blinds, the sill's line). The lit edge round the opening, the teeth and the tongue stay.
- **Into the throat:** the scene keeps each catch's point and time (view side, at most 24). A caught drop slides from where it landed to
  the mouth's corner at the jaw's hinge in 0.2 s, speeding up, a 2 to 3 px blob shrinking as it goes, and is gone there. While drops go
  in (the newest within 0.12 s) a rivulet joins the newest catch to the corner, 3 px down to 1 px, a slight wobble; the rope's end joins
  it instead of breaking into drops. Numbers: `MONSTER_THROAT_SLIDE_SEC`, `MONSTER_RIVULET_SEC`, `MONSTER_RIVULET_PX`, `MONSTER_CATCH_VIEW_CAP`.
- **The splash** is a few drops where they land (it was at a fixed point near his upper lip).
- **Liquid in his mouth** is drawn only on the gap's pixels and never on a tooth, after the tongue (so over it), in the acid ramp. A spill on
  his face, jaw, neck or body runs off as before.
- Checks: `test/gfdrink.py` (x2 and x3) still finds the drawn mouth is the catch, and now that the empty open mouth has no pixel in the old
  fill and that every frame with a catch draws liquid in the gap and none outside it or on a tooth. `test/pour.ts` and the seeded sims byte
  for byte the same; `npm test` 84 of 84; `fueltry.py` passes (?fuel). Stills x2 and x3 and a GIF each, close, high, onto his jaw and the
  empty open mouth: `docs/review/goblin-fuel/throat_*` (`test/scripts/gf_throat.py`, in ?fuel).

## 0.288.0 (2026-12-12)

The logo cue decoded once (#394; design chat 19:12). `loadBank()` loaded `title_logo` alone first (0.270.0) and again in the FIRST pass, so
`soundStatus()` counted one decode too many and `test/sound.py`, `launch.py` and `hervoice.py` failed "every file decoded". The FIRST pass
now skips it; it stays in FIRST (which keeps it out of the last pass). Load order unchanged: the logo, then the theme and the press, then
the rest. No test changed. Sims byte for byte the same.

Found on the way, their own Issues: #405 (two screenshot scripts look for windows that are gone), #406 (photoart.py and herwin.py fail in
week-one flows), #407 (laplight.py, classgear.py, tutmonday.py change between runs). `prologue.py` and `title.py` are off #394's list.

## 0.287.0 (2026-12-12)

Taunt shields Dutch (#377; Paweł's pick, 2026-12-11 19:09 and 19:40). Gameplay change.

- **While Taunt is up, Dutch takes `TAUNT_DR` 20% less from enemies' normal hits** (before armour; it stacks with Hold the Line's
  +30% armour). A taunted SMASH or EXECUTE keeps its own share (`BOSS_SLAM_TAUNT_PCT`). Taunt's tooltip says it: "He takes 20% less."
- **It does not fix the cliff** (the party after the first hero falls), and Paweł knew that when he picked 20%: measured with the
  counting-only tracker (good bot 12 seeds, greedy 6, the no-skill bot 8; Monday to Wednesday, floors 1 to 10, normal encounters):

  | Taunt reduction | 0 (0.286.0) | 20% (built) | 30% | 45% | 60% |
  |---|---|---|---|---|---|
  | party still clears after the first fall, good / greedy / no skill | 38 / 18 / 3% | 33 / 11 / 3% | 27 / 18 / 3% | 18 / 24 / 3% | 0 / 32 / 3% |
  | wipes a night, good / greedy / no skill | 0.39 / 2.33 / 1.46 | 0.31 / 2.50 / 1.46 | 0.58 / 1.89 / 1.46 | 0.81 / 1.94 / 1.46 | 0.33 / 1.50 / 1.46 |

  (K1's target is 55%; the good bot's falls are few, 4 to 28 encounters, so its row is noise.) The no-skill bot never casts Taunt, so
  nothing changes for it. The Gaoler harness (40 runs a row, 4 heroes): win% by gear row 43/20/5/0/0 -> 45/28/8/0/0 (40%: 63/28/5/0/0);
  how often the bots reach him 93/80/63/48/20 -> 95/85/78/57/63 (40%: 100/93/90/83/73). That jump at 40% is why the number is small.
- Seeded sims: idle seeds 1 to 3 the same; good seed 1 depth 6 -> 7, levels 7 -> 8 to 9; seed 2 runs 4 -> 5; seed 3 depth 5 -> 4; the
  3-night run depth 8 -> 10, levels 13 -> 14 to 15. The scoreboard, two runs each: before 24 and 24 rows pass, after 24 and 28; no row fails
  in both after runs that passed in both before runs; careful wipes 0.05 / 0.62 -> 0.07 / 0.07 a night, greedy 1.21 / 1.79 -> 1.93 / 1.50
  (within the scoreboard's own noise); an encounter 7.4 / 10.0 -> 10.6 / 8.6 s.

## 0.286.0 (2026-12-11)

Goblin Fuel drink: its sounds (#404; Paweł 16:44 to 16:52, brief 18:00). No pour sound: the fizz, the can's glug, his gulp, the cough, from the
design chat's pack (synthesised placeholders). Seeded sims byte for byte the same; `test/pour.ts` byte for byte the same as 0.285.0.

- **The files** (`tools/sfx/fuel_pour.py`, the pack's sound3.py; it still writes the pack's gulp, fizz and preview mix byte for byte):
  `fuel_fizz` (the fizz without its fades, one 3.29 s loop cut at quiet samples), `fuel_gulp_0..2` (the three takes), `fuel_glug_0..4`
  (the five glugs of the pack's `sfx-B-can-glug.wav`, each higher), `fuel_cough` (the pack's `sfx-D-cough.wav`). The glug's and the
  cough's recipe is not in the pack, so their WAVs are kept in `tools/sfx/fuel/` and sliced. The old `gulp` cue (2 files) is gone.
- **The fizz** plays while drops come out, by how many a second (smoothed 0.15 s; 8 a second, a careful pour, is the preview's level):
  two copies of the loop, the second (offset, 1.07x) coming in on a steep pour, so it gets denser. It fades out on its own within
  0.25 s when the drink stops calling it (closed, paused, put down).
- **The can's glug** on each surge (the rules' glug event, #403), the pitch by how much is left (five steps, low to high).
- **A gulp per mouthful:** he gulps every `MONSTER_GULP_MOUTHFUL` 10 drops swallowed (at 30 a second: at most 3 gulps a second), or what is
  left in his mouth after 0.4 s with nothing coming in; was every 6 drops (5 a second). Each plays the next of the three takes, sends a lump
  down the front of his throat (a placeholder of 1 to 3 px; there was no throat bob before, though desk.md said so) and steps the IN YOU
  bar (it shows what he has swallowed by gulps; the end shows it all).
- **The cough** (the existing overflow cough) now has its sound, on top.
- **Levels** (`MIX`): the preview mix's ratios on the baked files, the gulp kept at the old gulp's 0.5: `fuel_fizz` 0.79, `fuel_glug`
  0.25 (as loud as the fizz), `fuel_gulp` 0.5 (1.6x), `fuel_cough` 0.79 (2x). For Paweł to tune by ear.
- Tests: new `test/pourSound.ts` (a careful pour and Space held: one glug per surge, each higher; gulps at most 3 a second, 0.87 s apart
  careful against 0.33 s in the 1.5 s before the cough; the bar moves only on a gulp; the fizz silent until the first drop, 2.5x louder
  poured fast). New `test/fuelsound.py` (two real pours in Chrome, the game's sound log against the rules' counts, every cue decoded; clips
  `docs/review/goblin-fuel/pour_sound_careful.mp4` and `pour_sound_held.mp4` with the page's own sound). `sound.py`: 317 files, its old
  count failure unchanged (#394). `fueltry.py`, `gfdrink.py` pass. A still of the throat's lump: `docs/review/goblin-fuel/throat_gulp_x4.png`.

## 0.285.0 (2026-12-11)

Goblin Fuel drink: one rope from a heavy, swaying, glugging can, about 10 s for a careful pour (#403; design chat 16:29 to 16:52, brief
18:00). Gameplay in the drink, but the seeded sims are byte for byte the same: the sim bot never runs the pour's physics.

- **One rope, not a shower.** The drops' sideways push (`MONSTER_JET_SPREAD`) is gone: it fanned the jet into a spray that thinned out
  halfway. The drops in the air fly on their own (they no longer press on each other), so each takes the path the one before took. The
  renderer draws one stream through them in the order they left, hole to jaw, smoothed a little: about 4 px at the lip (thinner for a
  gentle pour), up to 2 px wider as it falls, only the last 12 px breaking into drops, a few strays, the splash. A gap in the flow parts it.
- **A heavy can.** It trails the mouse on a spring (`MONSTER_CAN_SPRING` 11, `MONSTER_CAN_DAMP` 0.55: about 0.2 s behind, a little past)
  and swings like a pendulum, 2 px close to his mouth to 4 px high up (`MONSTER_SWAY_*`).
- **The tilt sets the flow; it glugs.** The hole lets through `MONSTER_FLOW_MIN` 3 to `MONSTER_FLOW_MAX` 50 drops a second by the tilt
  (on its square: gentle is slow and thin, steep is fast). Every 0.75 s (gentle) to 0.45 s (steep) the flow surges for 0.15 s and leaves
  faster, so the arc jumps (`MONSTER_GLUG_*`). Swallowing as before (30 a second, the mouth holds 14), so pouring fast still coughs.
- **How it plays** (`test/pour.ts`, seeds 1 to 3; before 0.284.0, after 0.285.0):

  | pour | close before | close after | high before | high after |
  |---|---|---|---|---|
  | careful (new bot: tilts while under 8 drops a second come out) | none | 96%, 10.6 s | none | 90%, 11.2 s |
  | steady (feathered) | 94%, 6.4 s | 96%, 6.7 s | 77%, 6.7 s | 89%, 7.2 s |
  | greedy (till his mouth is nearly full) | 78%, 3.9 s | 88%, 4.3 s | 53%, 3.8 s | 58%, 4.2 s |
  | hold Space | 61%, 3.5 s, cough | 84%, 4.2 s, cough | 53%, 3.8 s, cough | 58%, 4.3 s |

  The rope reaches his jaw in every quarter-second it flows, every run. Trick score: careful close about 2,700, steady close 8,500,
  careful high 7,800, steady high 15,450 (CHUG); the tiers are unchanged, for Paweł to set by hand.
- Seeded sims (good and idle, seeds 1 to 3, a 3-night run): byte for byte the same. `test/gfdrink.py`, `test/fueltry.py` (?fuel) pass.
- Stills x2 and x3 and a GIF each, close, high and from the scene's edge: `docs/review/goblin-fuel/rope_*` (`test/scripts/gf_rope.py`).

## 0.284.0 (2026-12-11)

Goblin Fuel: the misses as a mess, not a wall (#401; design chat 15:41, brief 16:56). Gameplay in the throw, but the seeded sims are byte
for byte the same: the sim bot never runs the throw's physics (it swishes by the rules).

- **A miss leaves the 2D throw as it lands** (`systems/fuelPhysics.ts`): on the floor outside the bin, or coming down onto the cabinet's top
  (a launch that grazes its corner flies on). It is no longer a body; the floor's misses never block a throw. Only the bin's cans are bodies.
- **It rolls in 3D** (new `systems/pile.ts`): 0.5 to 1.5 s from landing to still, its rock included, to its own spot in a band round the bin,
  more toward you. Four rest states: on its side at any yaw, standing on its lid or base, leaning on the bin or a standing can, lying across
  a can on its side. Every frame of the roll is checked against the pile, the bin, the walls and the cabinet (a 0.3 cm margin while it
  moves); a landing on cans hops off them. `PILE_*` in tuning.ts.
- **The pile is the renderer's own ray-cast can** (the drawer's), its label turned its own way, a faint contact shadow, a sticky stain under
  some, baked once a visit for that pile (grouped behind a bounding box: the toss's bake about 0.5 s with 40, in idle time). The can in your
  hand, in flight and rolling is the same can, cast live. A tin clank on landing, a rattle as it rolls.
- **The camera up:** eye 85 cm, 9 degrees down, f 330 (was 45 cm, 1 degree, f 360).
- **The save:** `floorCans` keeps each can's rest state and pose (base, axis, label turn, what it leans on, a stain), the newest 40; a visit
  starts with room for one more; a lean whose support goes goes with it. An older save's 2D misses load laid on their sides in the room.
  Closing the break with the empty in hand sets it down by the chair, in the pile.
- **Throw numbers** (`test/toss.ts`, unchanged sweep): 12 of 84 in (swish 2, rim 7, bank 3), the same as 0.283.0; reach 591. Of the misses,
  55 land on the cabinet's top and 87 on the floor (a sweep of 142).
- **My calls, flagged:** the flight drawn as the 3D can (else the 15 x 36 sprite shrank to the 3D can's size as it landed); the bin's cans
  stay the sprite (behind the mesh); a can landing on the cabinet falls off its front edge; on a very crowded floor a miss can be put down
  in the nearest free spot with no roll (1.3% of a player's throws, 2 of 250 in the test); about 20% of misses end standing, leaning or
  across, the rest on their side.
- Tests: new `test/pile.ts` (headless), `test/pile.py` (Chrome), `test/scripts/pile_stills.py` and `pile_gen.ts`; `test/toss.ts` rewritten
  for the new hand-over. npx tsc clean; npm test 83 of 83; seeded sims byte for byte the same.

## 0.283.0 (2026-12-11)

The Goblin Fuel try-out on the title (#400; design chat 16:23). Playtest builds only. Not gameplay in the main game: the seeded sims
are byte for byte the same.

- **The can:** `fuel_can18.png` (18 x 43, Paweł's bake from the 36 x 87), 1:1 at grid (12, 293) once the title's intro has landed.
  Pointed at: a 1 px gold outline, 1 px up, the click pointer. Every 3 s a 0.4 s burst of whole-pixel jitter within 1 px (view only).
  Listed in the placeholders, no fallback, marked parked: a release never draws it, so the release does not wait for its own file.
- **The try-out** (`ui/fuelTry.ts`): a click on the can, or `?fuel` from a cold load, opens the night's own break on a throwaway night
  (the night, the drawer's cans and the floor's cans lent and put back; the screen stays the title; saves held). All five steps and the
  Trick pour; the tier bonuses only named. A plain dark frame, the window in the middle. The end card: the score, tier, share, throw,
  best; AGAIN and BACK (`?fuel`: AGAIN only); Space/Enter AGAIN, Esc BACK. Endless cans; the floor pile lasts the visit.
- **Kept and logged:** the best score in the prefs (`fuelBest`); a `fuelTry` playtest-log line per try (each step's seconds, share,
  Trick score and tier, the throw).
- **My calls, flagged:** a plain dark frame over a dimmed title; the can holds still while pointed at; the shake comes at the end of
  each 3 s cycle (the first 2.6 s after the intro lands); the bin empties each try (the floor pile carries); closing the break (Esc or
  its box) goes to the end card; the break's window line "Hands busy: abilities paused" stays as in the night.
- Tests: new `test/fueltry.py` (x2 and x3: the can 1:1 at rest and pointed at, the gold outline, the click pointer, the shake within
  1 px and a GIF, a real click opens it, three whole tries with the real mouse and Space, AGAIN and BACK, the save and the game state
  byte for byte the same, the title's intro not replayed, the best through a reload, the log's lines, `?fuel` cold, its keys, the break's
  sounds heard; `release`: the build goes through without the can's own file, carries none of its bytes, draws no can, ignores `?fuel`).
  npx tsc clean; npm test 82 of 82; seeded sims (good and idle, seeds 1 to 3, 3 nights) byte for byte the same.

## 0.282.0 (2026-12-11)

Goblin Fuel: the Trick pour (#399; Paweł, 13:15 to 13:22). Gameplay (four real-life bonuses), but the seeded sims are byte for byte
the same: Monday to Wednesday has no Goblin Fuel and the sim bot never pours, so it never scores.

- **Scoring** (`systems/trick.ts`, `TRICK_*` in tuning.ts): 25 a drop that goes down x its height (under 60 px x1, x2 HIGH POUR, x3
  SKY POUR, x4 WATERFALL from 160) x the combo (+1 every 10 drops, at most x8). The combo is live until it lands (0.5 s off his mouth,
  the can let go or empty); a cough bails it (its points gone, x1 again).
- **The gauge and the callouts:** score top left (`headL` gold), the live combo under it (`tinyL` acid, "+4,610  x6"), the height word
  under that; the IN YOU bar moved under them. A 14 x 160 glass on the right in a plum frame, four tiers (SIP 1,000, GULP 5,000, CHUG
  12,000, GOBLIN 25,000), the can's crown on top, TRICK POUR under it. The 12 notches (a pixel at each edge) each pop Paweł's callout once
  and in order, big in `headL` acid on a void outline with a plum shadow, mid-left, 1.2 s, the next replacing it no sooner than 0.3 s.
- **The bonuses**, when banked points reach a tier (each keeps the ones below): SIP Hush (this break's coughs and the toss's clanks make
  no Noise from then on), GULP Sharp ears (her footsteps start 2 s earlier and play 1.5x louder for 180 real s), CHUG Wired (no
  microsleep for the rest of the night), GOBLIN MODE Lucky can (a can into the drawer if under its 8). The lines banked show in gold
  under the callout; the end card and a toast: "TRICK POUR 18,240: CHUG. Hush, Sharp ears, Wired."
- **My calls, flagged:** (1) the notches and callouts follow the score plus the live combo; the bonuses only banked points. A feathered
  pour keeps one combo the whole can (its pauses are under 0.5 s), so going by banked points only, the meter sat still until the can was
  empty and all the callouts came at once. So a bail can lose a bonus the callouts already teased. (2) Hush works from the moment SIP is
  reached, not back to the break's start. (3) A callout plays the UI click; no sound was specced. (4) "QQ BITCHES!" kept as Paweł asked
  (flagged against the 12-09 rule).
- **Reach** (headless, `test/pour.ts`'s pours, three seeds): close and careful about 7,500 to 8,000 (GULP); from near the top, careful,
  11,200 to 12,200 (CHUG, just); holding Space 600 to 1,300 (often nothing: a cough bails). GOBLIN (25,000) needs about 70 drops at x4 in
  one combo: no bot reached it. **Assumption: reachable by hand?** Paweł has the sliders.
- Tests: new `test/trick.ts` (the score, the landing at 0.5 s, the bail, the heights, the 12 notches once each and in order, each bonus
  in the rules, the end line). Stills (`test/scripts/gf_trick.py`, tiers lowered for the run): `docs/review/goblin-fuel/trick_*`, a GIF
  of a high pour.

## 0.281.0 (2026-12-11)

Goblin Fuel's drink: he leans back, his jaw drops, the pour is a real jet that widens with its fall (#398; Paweł, 12:35 to 13:06).
Gameplay (the drink's physics), but the seeded sims are byte for byte the same: Monday to Wednesday has no Goblin Fuel and the sim
bot never pours (it drinks 0.9 through the rules). The pour's own numbers are below (`test/pour.ts`).

- **Him:** a lean back in the chair (`MONSTER_LEAN` 0.2 rad about his hips), his head back `MONSTER_HEAD_TILT` 1.1 rad (was 0.3),
  all of him moved (-46, 45) px so his head and jaw stay in the picture (checked: x 246 to 386, y 125 to 229 of 392 x 258). No lips:
  the lower jaw opens `MONSTER_JAW` 0.75 rad about a hinge in front of the ear; inside dark wine, teeth top and bottom, a crimson
  tongue, a lit edge so the opening reads on his dark shape; open while the can is up.
- **One model of him:** the physics had its own head (a pivot, an 8 x 7 mouth ellipse, rough face and body outlines) that met the
  drawn one only at the lips at 0.3 rad. Now `systems/fuelPhysics.ts` uses the renderer's numbers (the profile, the torso, the pivot,
  the lean, the jaw); its px are the scene's plus a fixed `DRINK_OFF`. `test/gfdrink.py` checks the drawn open mouth is the catch to the
  pixel.
- **The jet:** a drop leaves the hole along the can at `MONSTER_POUR_SPEED` (90 px/s full, 60% of it nearly empty), then only gravity,
  with a sideways push of its own (`MONSTER_JET_SPREAD` 280 px/s/s, from its place in the can, never a die), so the jet widens with its
  fall. **Before, drops left at the fluid's own slosh speed (measured 40 to 560 px/s), a fan nobody could aim from high up.** Drawn as
  a core thinning as it speeds up, a spray as wide as the drops have spread, drops in its last stretch, a splash in the mouth.
- **What counts:** only drops inside the open mouth (the drawn opening); the rest hit his face, neck or body and run off. The near-mouth
  snap (`MONSTER_LIPS`) is gone. Swallowing, the mouth's cap and the cough stay; the boost's 60% and 85% marks stay. The held can may go
  up to the picture's top (`POUR_BOX`; it stopped at 60 px).
- **Before and after (`test/pour.ts`, three seeds):** before (lips on the rim): holding Space 50% (nothing), tilting until his mouth
  is full 72%, a feathered tilt 90%. After, held close: feathered 94%, until full 78%, holding Space 61%; held near the top: feathered
  77%, holding Space 53%. In Chrome with the real mouse and Space (`test/gfdrink.py`): close 94 to 96%, from the top 61 to 70%.
- **Flag:** holding Space the whole time close to his mouth now lands just over the half mark (61%: half a boost), where it was 50%
  (nothing). The bigger catch (the whole open mouth) does it. The marks were left alone (the boost is being redone).
- **Flag:** spills still make no Noise (the spec says "today's spill rules (Noise)"; there are none for spills).
- Stills: `docs/review/goblin-fuel/drink_close_x2.png`, `drink_high_x2.png` (and x3).

## 0.280.0 (2026-12-11)

Goblin Fuel's toss: one flat stage, the longer throw, the misses on the floor line (#397; Paweł, 12:35 to 13:02). Gameplay (the toss's
physics), but the seeded sims are byte for byte the same: they are Monday to Wednesday, Goblin Fuel starts Thursday, and the sim bot
never runs the throw's physics (it calls the rules with a swish). The numbers that moved are the throw's own (`test/toss.ts`, below).

- **The camera** drops to the bin's height: the eye 45 cm up, 1 degree down, 30 cm left, f 360 (was 115 cm up, 9 degrees down, f 486).
  The floor is a thin strip and everything stands on one line. The 2D physics is drawn on the plane it is: last nights' misses lie where
  it put them (`MISS_Z` and `floorAt`'s made-up depths are gone), so they pile up physically by the bin, on the cabinet, on each other.
- **The longer throw:** the hand moves from (272, 146) to (20, 112), just left of the cabinet, about 1.7 m from the bin (the spec said
  x 50: that is inside the cabinet). **The cabinet is a body now** (it was only in the picture): its top and sides are statics, so a
  flat throw hits it and a short one stays on top; you lob. `DESK_T`, a ledge at 44 cm that matched nothing in the room, is gone. The
  room's left side and its top moved out of the picture (they were at x 0 and y 0, about 114 cm). A pull is only ever back (forward
  the can would start inside the cabinet).
- **Strength:** `MONSTER_TOSS_LAUNCH` 13 -> 17, `MONSTER_TOSS_PULL` 62 (both moved to tuning.ts). At 13 a full pull already reaches the
  far wall from the new hand, but bank shots nearly vanish: over 1,537 pulls (angle x strength) the old throw scored 16.3% (rim 186,
  swish 44, bank 21); the new one at 13 scored 5.1% (bank 2), at 17 7.7% (rim 65, swish 31, bank 23). So 17: about half the old hit
  rate (twice the distance, as asked) with the old number of bank shots. `test/toss.ts`: 12 of 84 in (swish 2, rim 7, bank 3), the best
  full pull reaches x 591 (the bin's right edge is 542), four misses by the bin pile up and move each other.
- An older save's misses lying where the cabinet now stands are moved to the floor beside it when the toss opens.
- **Flag (art):** the toss can is still the 15 x 36 sprite; at this lens it should be about 12 x 29 (Paweł draws it). Not resampled. So
  the drawn cans are bigger than their bodies and overlap a little in a pile.
- **Flag:** the room's top is a wall at the picture's top edge (about 160 cm): a very high lob bounces off it there, and it counts as a
  bank shot as the old ceiling did.
- Stills: `docs/review/goblin-fuel/toss_*` (an aim, a flight over the cabinet, the pile), x2 and x3.

## 0.279.0 (2026-12-11)

Goblin Fuel: wide grab zones in every step, and a real pull tab (#396; Paweł, 12:35: "it is not a skill game; doing the steps is the
minigame"). Input and view only: seeded sims byte for byte the same.

- **Zones** (each the object plus a wide margin; a drag only has to go the right way): the drawer, anywhere below the desk's front edge
  (was 52 x 20 round the handle bar), drag down, let go past a quarter (`MONSTER_DRAWER_LETGO`, was half) and it slides open by
  itself; the grab, anywhere in the open drawer (the front can), let go anywhere over the desk top and it snaps to its spot; the tab,
  the can's top third or up to `MONSTER_TAB_ZONE_PX` (30) above it, a drag of `MONSTER_TAB_PULL_PX` (20, was 18) up; the toss, press
  anywhere in the room, the pull measured from where you pressed (was 40 physics px round the hand).
- **The tab** at a real can's proportions: 14 px wide with an 8 px ring hole, hinged on the rivet, the ring away from you, the nose
  over the mouth; lifting turns it about the rivet; at rest a blinking gold rim. Code-drawn over the lid until Paweł redraws the can's top.
- Hints: "drag the drawer open", "drag a can onto the desk", "pull the tab up", "pull back anywhere, let go".
- Tests: new `test/gfzones.py` (x2 and x3, the real mouse: each step pressed at its zone's edge away from the object; the drawer let go
  at 32% opens by itself; pressed above the desk edge nothing). `test/ebreak.py` runs through. Stills: `test/scripts/gf_stills.py`,
  `docs/review/goblin-fuel/`.

## 0.278.0 (2026-12-11)

Goblin Fuel's toss: a can in the bin is behind the bin's front (#395, found by the design chat). View only: seeded sims byte for byte the same.

- A can lying in the bin was drawn over the bin's front wires and rim (its depth was the camera's forward depth, the bake's a ray's
  length, so the can won). Now the toss's bake records which pixels are the bin's front (a wire or the rim, or a hole in the mesh)
  and which are its inside seen through the top. A can in the bin shows only through the holes, at half light (`BIN_SEEN`); the wires
  and the rim stay over it; where the inside is seen through the top it shows as it is. The thrown can is drawn in front of everything
  in flight and goes behind the front once it drops below the rim.
- Stills: `docs/review/goblin-fuel/bin_before_after_x2.png`, `bin_x2.png`, `bin_x3.png` (`test/scripts/gf_stills.py bin`).
- The Goblin Fuel rework's spec is in `docs/design/goblin-fuel-rework.md` (its As built grows with #396 to #399).

## 0.277.0 (2026-12-11)

Skip intro moves to the top centre of the frame (#393; Paweł, 12:25 and 13:47: a debug button for now). View and input only: seeded sims byte for byte the same.

- The testers' Skip intro button was in the lower left, over the opener's text box and the night view's room label. It now sits at the frame's
  top centre (grid x 280, y 4), the same spot on every screen it shows on (the opener; the launch's desktop, login, loading and the boys' chat
  while the night is held). Nothing under it matters there (the opener's top edge, sky). Top right was rejected in Step 0: on the last held screen
  it covers the town panel's Skill Tree tab label. Behaviour, the screens it shows on, the colours and the release rule (off) are as before.
- Tests: `test/version.py` (x2 and x3: the same spot on the opener, the launch and the chat; gone on the desk; no Skip intro in a release).
  Stills: `test/scripts/skip_stills.py` (the sheet in `test/shots/skip/`).

## 0.276.0 (2026-12-11)

The title's logo cue is heard over the music (#392; Paweł, 12:25, approved 13:47). Sound only: seeded sims byte for byte the same.

- The title theme dips 6 dB (`TITLE_DUCK_DB`) while the logo cue sounds: from 0.7 s into the cue (where it starts to sound) to its end, on 0.3 s ramps
  (`TITLE_DUCK_*` in tuning.ts). The dip is a gain stage on the theme's path only; the cue is not dipped. A press that skips the intro, the speaker
  (music off) or leaving the title brings the theme back to full at once (0.1 s).
- `MIX.title_logo` 0.8 -> 1.6 (+6 dB). Measured on the page's own output (Chrome, a cold load): the cue's loudest peak -18.6 -> -13.9 dBFS (+4.7: the
  dipped theme under it takes part of the gain), the cue windows +5 to +6 dB, the theme alone after 7 s unchanged (-39.4 dBFS rms). Never near clipping:
  the other loudest game cues peak at -10 to -14 dBFS. A literal "just under clipping" would be 8 to 12 dB louder than any of them, so I stopped
  at +6 dB (Paweł approved). Graph: `docs/review/title/logo_duck_levels.png`.
- Not changed: the cue file, its timing, the 0.270.0 decode-early fix, the theme's level anywhere else.
- **Assumption, verify by ear:** how it sounds. The numbers are measured, not heard. Firefox not verified.
- Tests: new `test/titleduck.py` (the dip's gain sampled through the intro: none before 0.6 s, 0.501 under the cue, back at full after; a press mid-cue
  restores it within 0.25 s; music off never dips); `test/scripts/title_logo_levels.py` records the page's output.

## 0.275.0 (2026-12-11)

The version in every scene (#389; Paweł, 12:22, approved 13:47). View only: seeded sims byte for byte the same.

- The build's version string, bare (no "placeholder art"), at the bottom edge just right of her panel (grid x 154, y 352), in every scene: atlas `tiny`,
  Graphite's one grey (`#828b96`) with a 1 grid px void shadow, a DOM overlay in `#stageTop` drawn by the frame's own pass, last, no click.
  A playtest build shows it on every screen but the title (which draws its own BUILD line); a release shows it on the pause (and its record) and the title only.
- Why there: the bottom left is taken (her Mood, Goodwill and Noise bars on the desk, the morning's caption box, the scene frame's edge). It is dim
  over the pale strips of the results and the caught screens (a grey on pale).
- No test needed a mask: the whole-frame and colour tests I ran (`cuddlewin`, `fonts`, `sceneframe`, `starpola`, `leansprites`, `doorsprites`, `herbatch3`,
  `weekmap`, `evening`, `leanctl`, `note`, ...) pass with it. Failures seen in the browser tests were the same on 0.274.0 (see the log).
- Tests: new `test/version.py` (x2 and x3, and `release`). Stills: `test/scripts/version_stills.py`, the sheet in `test/shots/version/`.

## 0.274.0 (2026-12-11)

The lean-in's look: the view follows the mouse, and slower (#390; Paweł, 12:28). Input only: seeded sims byte for byte the same.

- **The sign:** mouse right now shows more of the flat's right side. It looked left before: the eye's plan y falls as the lean grows and the
  camera (aimed at the gap) turns with it, so the flat slid right on screen. Flipped in the mouse handler; the stops, the drift and the
  rules are as they were.
- **The gain:** `LEAN_GAIN_PX` 400 CSS px for the whole lean (was 250); still CSS px, so x2 and x3 feel the same (50 px is 0.125 at both).
  The move hint's threshold is a share of the lean (`LEAN_HINT_MOVE` 0.06) and scales with it (15 px became 24).
- **A dev-only slider** in the dev panel's Real life tab (200 to 800 px, live). It exists only in a Vite dev build (`import.meta.env.DEV`);
  the playtest and the release have none. His number goes into `tuning.ts`.
- **Flag, found on the way (own Issue):** `npm run dev` does not load in this workspace (Vite 8.3.8 cannot resolve a module of the pagekit
  bundle), and did not before this change; the slider was tested in a development bundle (`NODE_ENV=development vite build`).
- **Tests:** `test/leanctl.py` (new sign and gain, x2 and x3), new `test/leangain.py` (a development bundle: the slider's range, start, live
  drag and clamp; the real build: none, gain 400). `lean.py` (its drag helper follows the new sign and gain), `leansprites.py`, `tutweek.py`, `pointer.py` passing; sims byte for byte the same; 81 of 81 tests.

## 0.273.0 (2026-12-11)

An unread dot on the phone's Messages icon and on each chat's row (#388; Paweł, 12:22). View only: seeded sims byte for byte the same.

- **The dot:** filled, 9 px with a 1 px void ring, top right of the Messages icon and right of the row; her pink if any unread is hers, gold
  otherwise (the boys alone); no number. Existing palette slots only. The count disc (grid spec 7f; hers only) is gone.
- **The boys' unread is new state:** `boysSeen` (saved) marks how much of their chat you have read; `boysPush`, `boysUnread` and `boysRead` in
  `systems/messages.ts`; boys' and the party's posts now go through `boysPush` (trim keeps the mark). Opening their chat, or the phone on
  it, clears it. Old saves start read. Hers is as before (`herSeen`).
- **No dot** on Shop or Home (they hold no messages) or for the boss's texts (no row). Flag, not added.
- **Flag:** the boys text all night; with the phone shut the Messages icon is gold for 21, 27 and 52 percent of a night (bot, seeds 1 to 3).
  Gold elsewhere means "tap now", so the dot may mislead. Paweł's call: keep, or show the boys' dot only for a few seconds, or never.
- **Tests:** `test/unread.ts` (logic, in `npm test`) and `test/unreaddot.py` (Chrome at x2 and x3: the dot's exact pixels and colours, only
  the dot changes, flat whole pixels, rows, clearing, save, reload). `phone.py`, `chats.py`, `home.py` unchanged and passing.

## 0.272.0 (2026-12-11)

A click anywhere on a tutorial window closes it (#387; Paweł, 12:22: hunting for the X is annoying). View and input only: seeded sims byte
for byte the same.

- **What changed:** a Lesson's body used to nudge its keycap; it now does what its X does (counted as closed; the Esc path). A Pointer's and
  a passing thought's click-to-close were already there; all three now share one guard: nothing within `TUT_CLICK_GUARD_SEC` 0.35 s of the
  window opening (a click meant for the game never closes it). The click is swallowed; a click outside the window changes nothing; the X
  stays drawn; a keycap keeps its own action. A stopping thought is unchanged (a click anywhere pages it, with its own 0.35 s guard).
- **`loot` keeps its nudge** (`keepOnClick` in the registry): closing the first drop's Lesson ends the first drop's wait, so the party would
  walk past the item. Its X and Esc already close it as before (flag: that is not "only taking the item closes it", Paweł's 12-09 line).
  Every other Lesson's close only counts a show; none changes the game.
- **Not touched:** her windows and chat, the minigames, the phone, the cuddle window, the note, the read panels.
- **Tests:** new `test/tutclick.py` (a real mouse at x2 and x3: a Lesson, a Pointer and a passing thought each: a click 0.2 s in does nothing,
  one after it closes and banks as the X does, nothing underneath got it, a click outside reaches the game, the X is still drawn, `loot`
  keeps its nudge). `test/tutwin.py` updated: a Pointer's and a passing thought's control is `tutBody`; a Lesson's body is a click-to-close
  (after the guard), `loot`'s the nudge.

## 0.271.0 (2026-12-11)

The music speaker silences the title's logo sound too (Paweł, 12:19, answering 0.270.0's question). With music off the cue never starts;
turned off while it plays, it stops. `test/title.py` checks both (music off: no logo sound; sound running: it plays). Title only: sims byte
for byte the same.

## 0.270.0 (2026-12-11)

The new title (#385; the design chat's BWITTL_title.zip). The title only: no in-game palette, the launch's sting, the logo's design or the
intro's timings changed.

- **The painting:** her in the door on the left, the window in the middle, him at the desk on the right (`tools/title/photo/source/`). The
  title's own palette: the painting's 32 colours plus 20 kept, 46 (title only). Her features re-drawn at grid size.
- **What moves:** the game on his monitor in the monitor's perspective (Paweł's marked quad) with a flicker and a scan band; the rain on the
  painted window; the hall door's light breathing (never on her); her blink; the glint, sparkles and dust as before.
- **The logo** at 0.68, top left (170, 12), centred on LOOT's O's and lower, scaled from the existing parts (`title_parts_src.*` kept as the
  source; the node bake not run). **PRE-ALPHA PLAYTEST** under it; the bottom left now **BUILD v...**. **No sponsor badge, no mirror, no twist
  hint** (reverses #254; `TITLE_TWIST` now does nothing, the meta's twist is empty).
- **HALSKY LABS** is the studio's mark now (`tools/title/photo/studio_logo.py` from his head, 118 x 47), a part bottom right, dissolving in
  with the words; the old text is gone.
- **The logo's sound** (`tools/sfx/title_logo.py`, cue `title_logo`, `MIX` 0.8, a placeholder): once, locked to the intro's clock, only where
  sound already runs as the intro starts; decoded before everything else (about 0.2 s in on a cold load) and started at the intro's time, not
  at all past `TITLE_LOGO_LATE_SEC` 0.6 s (it is silent until 0.7 s); a press that skips the intro stops it. Measured in the real build: LOOT's
  hits 7 to 18 ms after the file's own (the recording's latency).
- Seeded sims byte for byte the same. `test/title.py`'s reference stills re-made (`08-twist` is `08-hall-dip`; its text check reads PRE-ALPHA
  PLAYTEST in place of HALSKY LABS); its six old failures are #384. Stills and a clip with sound in `docs/review/title/`.

## 0.269.0 (2026-12-11)

His hand on the door in the lean view (#382; D of `claude/loot-night-lean-control.md`; `docs/design/lean-control.md`). Art only.

- **The placeholder:** Paweł's Gemini hand, the shadow version he picked (dark, lit only on the fingertips at the gap), through the new
  `tools/art/lean_hand_pass.py`: keyed, the door edge's line removed outside the hand, box-downscaled by 6 (majority), 213 x 185, the desk's
  Graphite only (s1, s2, s3, u5, u6, void). Re-running the pass reproduces it byte for byte.
- **Placed** at the leaf's edge, lower left of the slit, the fingertips 4 px into the gap, the bottom off the frame; it moves with the edge
  when the wheel opens or closes the door, and is on the door through the turn. Nearest layer: only the lean's UI draws over it.
- **An AI placeholder:** listed with a fallback, in `AI_PLACEHOLDERS`; a release shows the code-drawn hand (`leanHandCode`).
- Seeded sims byte for byte the same as 0.268.0. `test/leanctl.py` checks the hand at x2 and x3 (1:1 flat blocks, 0 pixels outside Graphite,
  moving with a notch); `test/leansprites.py release` checks the code-drawn hand. Stills `docs/review/leanctl/5_hand_narrow_x2.png`, `6_hand_wide_x2.png`.

## 0.268.0 (2026-12-11)

The lean's control redone: the hold is the turn, the mouse looks, it opens on the hallway, the move hint (#381; A, B, C and E of
`claude/loot-night-lean-control.md`, copied to `docs/design/lean-control.md`). D, his hand, is #382.

- **A, the turn:** holding the door, he swivels and leans to the crack in the webcam (front, mid-swivel, leaned from behind with the crack's
  light on his ear and jaw) while the battle slides off to the right and the inside of the door slides in from the left, the slit shut, over
  `LEAN_DELAY` in step with the rules' hold. Then the slit opens to the dragged width (`LEAN_OPEN_SEC` 0.3). Let go during the turn: a glance,
  it plays back; let go leaned in: back in `LEAN_OUT_SEC` 0.3. View only.
- **B, the mouse looks:** leaned in there is no pointer; horizontal mouse movement from wherever the mouse is moves his head, relative,
  `LEAN_GAIN_PX` 250 CSS px for the whole lean (the same at x2 and x3). No pointer lock. Leaving the window lets go of the door.
- **C:** every lean opens on stop 2 (straight down the hallway, `LEAN_HALL_U`) and drifts to her old stop over `LEAN_DRIFT_SEC` 0.5, eased;
  in no room the lean reaches it stays on the hallway. A mouse move takes over on that frame.
- **E:** a gold "move" with two pixel arrows under the slit until the player has moved his head once; banked in the settings (`leanmove`).
- **The "Leaning in" Lesson** counts only the player's own moves (the drift would have done it for him).
- **Gameplay:** the head's position feeds the mirror's x2 (the sheet mask), so on a mask night it starts about 0.5 s later. The sim bot
  never holds the door: seeded sims byte for byte the same as 0.267.0.
- New `test/leanctl.py` (x2 and x3); `test/lean.py` moves the head relatively now; `test/leansprites.py` opens the slit fully before its frames.
  Stills and two GIFs in `docs/review/leanctl/`. Found on the way: #383.

## 0.267.0 (2026-12-11)

Jessie's sticky note, bigger (#380; spec `claude/loot-night-note-size.md`; `docs/design/evenings.md` §3). View only.
Paweł: testers cannot find the 14 x 14 note on the bezel. Also: the dialogue window sits one pixel higher (#379).

- **Size and place:** 64 x 64 at grid (158, 4), its top edge on the bezel's top rail, the rest over the screen's top left. Tilt 0.04 rad (0.16 would
  shear a 64 px square), still drawn in pixels. Shadow 2 px; the click area its rectangle plus 2 px.
- **Dressing (placeholder, Paweł redraws it; her 16 only):** a glue strip (skin over a tan line), four lines of seeded plum handwriting, a small rose
  heart, a lifted lower right corner (a cut, a beige flap, a tan fold). Painted in the note's own pixels, so the tilt leaves no gaps.
- **Scenes:** while `tutorialBlocked()` names a scene the small note is not drawn and takes no click; it returns unread. This folds in #337 (the note over
  a playing still taking its click). An open card is left as it is.
- **Covers, as Paweł accepted:** the corner overlay (floor, Flow), Excel's menu bar and, in town, the Appraiser, until she is read.
- **Not changed:** when the note appears, how many, its lines, what reading it does, the 4-step zoom, the card, the close, Esc, the log.
- **Dialogue window (#379):** its bottom is one pixel above the frame's bottom edge, so its drop shadow is the last row (Paweł's call).
- Seeded sims byte for byte the same as 0.266.0. `test/note.py` clicks inside the new rectangle and checks the hide for a still, the turn's question,
  caught, the wipe's hold and a microsleep.

## 0.266.0 (2026-12-11)

The dialogue window moves to bottom center (#379; spec `claude/loot-night-dialogue.md` section 2b). Position only.

- **Placement:** the plum window with the Jessie tab (`herask.js`) is centred on x 320 with its bottom on the frame's bottom edge and grows
  upward, over the keyboard, the taskbar and the bottom of the monitor. Covering them is intended (Paweł): her questions take the focus.
  One `askPlace()` places both the lean-in's window (the only moment in the build that uses it today) and the generic `askWin` that
  #378 wires for the rest, so every moment lands in the same place.
- **Clicks:** the window and its tab swallow clicks (`block` rects from the renderer, `askCovers` in `main.ts`); only the pills answer. Nothing
  under it is clickable or hovered through it. Pills moved with the window.
- **Not changed:** the window's look, size, text, pills, timing and rules. Seeded sims byte for byte the same as 0.265.0.
- `test/dialoguepos.py` (new): centre, bottom edge, a click on each pill, no click through the margins, the gaps, the body or the tab.
  Stills in `docs/review/dialogue/`.

## 0.265.0 (2026-12-11)

Heavy hits read: telegraph and impact (#375; spec `claude/loot-night-hits-and-knight.md`, Batch A, Issue A2; `docs/design/dungeon.md`).
Paweł, playtesting: the Gaoler's Smash wind-up reads, but the hit has no impact and he could not tell who was hit. View and sound only.

- **Step 0 (on #375):** Smash and EXECUTE drew a claw slash and a `-N!` float per hero and nothing else: none of the #192 hit feel
  (flash, knockback, shake, hit-stop) that normal hits get. Hook and Shove do no damage. Only Smash can be Bashed. The Abbot has no
  telegraphed move.
- **Before the hit:** a crimson ring at each target's feet under every character, pulsing faster as the bar fills; Smash's joined along
  the floor. The rings tell the rule's truth at the bar's end: Taunt slides them onto Dutch, Ward turns them gold, only if it will
  still be up when the bar ends. They follow a hero who moves.
- **On the hit:** his flash held 0.12 s, a 2 px recoil, the lost chunk of his HP bar pale 0.4 s then draining, floor dust; the battle
  area shakes 3 px (party-wide) or 2 px (one hero) in whole grid px, and holds the impact frame 0.07 s. Answered: 1 px, no hold, the
  answer flares. A Bash that interrupts Smash: the bar snaps and empties.
- **Sound:** `rpg_heavy`, a deep thud from the AOJ synth (`tools/sfx/aoj_sfx.py`), under Smash's and EXECUTE's own cues; muted in Excel.
- The browser's reduced-motion setting turns the shake and the hit-stop off. Numbers in `T.HEAVY`.
- Seeded sims byte for byte the same (the new data is `juice`, count-seeded, never the game's RNG). `npx tsc` clean, `npm test` 80 of 80.
  GIFs at x2: `docs/review/heavy/` (`test/scripts/heavyhits.py`, real key presses for Taunt, Ward and Bash).
- **Flags:** at the Gaoler's first Smash a hero loses about 10% (`GAOLER_REF_HERO_HP`), so its pale chunk is 2 px; the GIFs use his 4th
  Smash. Not done: Dutch's nameplate (#374): skipped on purpose by `party-voices.md` §6 ("None over Dutch"), waiting for Paweł.

## 0.264.0 (2026-12-10)

Her voice on the desk (#372; `claude/loot-night-her-voice.md`, `docs/design/her-asides.md` §3 and As built, `her.md`, `screen.md` Audio).
Paweł decided: every question of hers on the desk makes a sound, so a player deep in Age of Judgment knows she spoke; her bubbles type in
and stay longer; the sound is a pleasant voiced murmur, three of them (A "mm?", B "hm?", C "mm-hm?"). The design chat's calls (§1 of the
spec) are built as written and are for Paweł's review.

- **Her questions type** into her window at 30 letters a second (`HER_ASK_CPS`) with the typing blip, and **she murmurs once at the first
  letter**: one of three, random, never the same twice in a row, on its own dice (never `Math.random`). Which lines: her aside, the chat's,
  the lap sit's (with "My turn!"), the cuddle ask, the towel and the wine, the first Monday's turn. Her tea, the plate and come to bed are
  not questions and keep the A2 blip.
- **The timer starts at the last letter.** Her bar, her seconds and her mouse hold while she types; her pills come up with it. The typing
  is game time in the night's state (`n.herTy`; real seconds on the turn, where the game crawls), so the sims see it.
- **Her bubbles** (at the door, from behind it) type in with the blip, the box the whole line's size so it never resizes, and hold typing +
  2.5 s + 0.06 s a letter, at most 8 s (`HER_SAY_*`; the turn's question keeps its own hold).
- **A2 (0.248.0):** her questions still blink gold twice, but without the dlg_blip: the murmur was their sound. Her other waits keep it.
- **Headset on:** no typing, no blip, no murmur, `"...?"` as before. Taken off, the line is whole, with no second murmur and the time left.
  A question shown again is not typed or murmured again.
- **Sound:** `tools/sfx/her_ask.py` (the design chat's recipe, ported; `python3 tools/sfx/make.py 'her_ask_*'`) bakes `her_ask_0` to `_2`;
  `MIX.her_ask` 0.7 (the blip's 0.35 + 6 dB), loud bus. A guess by ruler: Paweł tunes it by ear.
- **Sims** (good and idle, seeds 1 to 3, and the 3-night run): byte for byte the same. The bot answers all 29 questions in them at once
  (6 first-Monday turns, 23 in the 3-night run), before any bar matters; the timer start is covered by `test/herVoice.ts`.
- **Tests:** `test/herVoice.ts` (rules and view) and `test/hervoice.py` (Chrome: the murmur once, the blip per letter, none on the blink,
  the headset silent) are new. `answers.ts`, `asks.ts`, `lapsit.ts`, `herasides.py` and `waits.py` now let her finish typing before they
  time an ignored question: the only expected change. `sound.py` passes (every file decodes, `her_ask` included).
- **Flags for Paweł:** (1) the spec says the old bubble hold was "3.5 s + 0.06 s a character"; the code's was `1.6 + 0.055 s`, 2.6 to 6 s.
  (2) The spec says questions type "faster than the scene frame", but the opener's `PROLOGUE_CPS` is also 30; both are 30. (3) The towel and
  the wine already had a voiced "babe, towel!" through the door (`sfx.babe`); they now murmur too. (4) Her reactions after your answer and
  the lap's bubbles by her head still show whole. (5) The blip over the murmur is an assumption: listen to it in Chrome. Firefox not
  verified.

## 0.263.0 (2026-12-10)

The lean view's apartment is one painted placeholder (#371; `docs/design/her.md`, The apartment as one painting). Paweł decided: generated
placeholder paintings for the lean view's apartment and the doorway's corridor (0.262.0), matched to the game's own 3D apartment.
Drawing only.

- `lean_apartment.png`, the view from the door gap's point. The raycaster keeps geometry and depth; a first-bounce hit on static geometry
  takes the painting's colour (projected into its camera), dithered in screen space (BAYER8, ±11, luminance-weighted nearest of the
  lean's 24 through a 32-level LUT). Code colours stay for the doors, the activity's boxes and props, the TV's screen, the lamp glows and
  the mirror's glass with all seen in it; the mirror wall outside the glass, and all of it without the mirror, is the painting's.
- The main view samples a smoothed copy at the lean's lens; the close-up the full picture. Missing or loading: the code's colours.
- **Frame time:** a lean frame 5.7 ms against 21.1 with the code's colours (close-up 9.3 against 21.1; headless Chrome, median of 40):
  static hits skip the lighting.
- Flags: the plain walls break into big salmon, beige and grey patches (the 24 colours, as the brief expected); the painted couch sits a
  few pixels off the code's, so her head reads a little loose at stage 2; the close-ups are soft but read.
- Seeded sims byte for byte the same. `test/scripts/lean_pano.py` (stills and timing); `leansprites.py` and `lean.py` pass.

## 0.262.0 (2026-12-10)

The doorway's corridor is a painted placeholder (#370; `docs/design/her-sprites.md`). Paweł decided: generated placeholder paintings for the
corridor behind her and for the lean view's apartment, matched to the game's own 3D apartment (the lean view is 0.263.0). Drawing only.

- In the doorway (every visit, and the leaving pose) `corridor.png` (184 x 336, the opening's size) is drawn 1:1 into the door's canvas
  where 0.260.0 called `drawHallway`; her panel's dither colours it. The dark strip at the opening's left edge, her shadow, the emote and
  her sprite stay on top, unchanged. No hall light over the painting (its light is painted in).
- The peek crack keeps the code-drawn hallway (its lit rooms and her figure there tell where she is), so the crack and the open door look
  different (flagged).
- An AI placeholder with a fallback: without it (a release), 0.260.0's code-drawn corridor under the hall light. The brief said the old flat
  wall; Paweł's 0.260.0 decision was never a flat wall (flagged).
- Seeded sims byte for byte the same.

## 0.261.0 (2026-12-10)

His thought box moves onto the desk; `comebed` is a gold Pointer again (#368; `docs/design/thoughts.md`). Paweł decided both. View and
text only.

- **The box** keeps its look and height and sits on the desk only: grid (156, 270), 476 × 80, was (12, 270), 616 × 80. It never covers her
  panel, so her window, her answers and her stats stay readable under any thought. Passing thoughts still never show over a visit;
  a stopping thought still dims the whole frame (the game waits).
- **Thursday's thought** regrouped to fit the narrower box in 3 pages, same words: the dog and the Goblin Fuel share the first page.
  `test/thought.ts` lays out at 436 px a row and now also checks a stopping thought has 3 pages at most.
- **`comebed`** (rev 3) is the pre-0.258.0 gold Pointer on the Coming, babe pill: "'Coming, babe' ends the night on her best morning."
  As a passing thought it could never show (her ask is a visit). `test/tutweek.py` expects it again.
- Seeded sims byte for byte the same.

## 0.260.0 (2026-12-10)

The doorway shows the real corridor behind her (#367; `docs/design/her-sprites.md`). Pawel decided: every doorway visit shows the real
apartment corridor, not the old flat cream wall. View only.

- **The corridor:** in the doorway (every visit, and while she turns to leave) `drawHallway` fills the whole opening, the same picture the peek
  crack shows. Her feet, scale, poses, contact shadow and emote did not move; the dark strip at the opening's left edge stays.
- **One her:** `drawHallway` takes a flag to skip its own figure. The doorway never draws a hallway her and never sets `doorSprite` from it
  (the leaving pose has stage idle, so the old `v !== 'in'` guard alone would have drawn a second her).
- **The hall light:** a warm screen wash over the corridor (rgba 255,214,150 at .55 to 255,190,120 at .18, radial from the top centre), only in
  the doorway. The crack keeps its dim hallway. Room lights in the corridor are as `drawHallway` decides them.
- Seeded sims (good and idle, seeds 1 to 3, a 3-night run) byte for byte the same. Stills: `test/scripts/doorway_stills.py`.

## 0.259.0 (2026-12-10)

Her sprites batch 4: the bedtime routine at the mirror, the bath, the wine still; the towel still's hair (#366; `docs/design/her-sprites.md`,
§7 0.259.0). Pawel decided: the mirror routine alternates per night with the sheet mask, its steps in order; the bath comes back as
pictures; the pictures ship as they are ("as placeholders these will work"); the wine request gets a still. All view only.

- **The routine:** on her bedtime bathroom slot each night shows the sheet mask or the routine (`bedRoutine`: a hash of the night and the
  save's evening dice, never the game's stream). Brushing, cream, the bun by her timer; her tell, spotted, the focus. Same slot, length,
  sounds and rules: a different picture, nothing else.
- **The hall mirror:** on a routine night her reflection is `mirror_her` (clear 1:1, fogged her outline in the wash); the sheet mask keeps
  the rig's. Found: that reflection is a standing side view at the bathroom sink, not a seated one.
- **The bath:** `bath_1` for every stage, `bath_tell` for the tell and spotted, the focus cut from `bath_1`; the foam's edge under the tub's
  near rim. The code's foam stays under the rim and the rig's leg isn't drawn under the picture; the candles and the glass stay the code's.
- **The wine still:** `wine.png` on the right screen while you bring her wine, as the towel's.
- **The towel still:** the hair-recoloured file swapped in, byte for byte (only her hair differs, in its own 14 colours).
- 12 new files, each in `PLACEHOLDER_ART` and `AI_PLACEHOLDERS` with the old art as its fallback (the rig, the sheet mask's pictures, the
  rig's reflection, the dimmed screen). `tools/art/her_lean_pass.py` gained the batch's sizes and `--only`.

View only: seeded sims byte for byte the same. `npx tsc` clean; `npm test` 79 of 79 (`herpose.ts`: the frame map, tonight's pick 100 to 100
over 200 nights, the same on a reload); `leansprites.py` (x2, x3, and `release`), `photoart.py` (and `release`), `lean.py` pass.

## 0.258.0 (2026-12-10)

His thoughts replace the Heads-ups; her lines never possessive (T7, #364; spec `docs/design/thoughts.md`, her guardrails 11 and 12 in
`docs/design/jessie.md`). Pawel decided: what and why is told as his own thoughts, dating-sim style; how stays in the gold callouts. Jessie
never gives, allows or controls anything; the hour is his own promise. The plug stays, its words softened.

- The thought box: the opener's dialogue window in Graphite across the bottom (no name tab, no pink, pages in parentheses), typed with his
  blip (lower and softer than hers, `THOUGHT_*` in `tuning.ts`). A stopping thought dims and holds the night; a click, Space or Enter goes
  page by page, Esc closes it. A passing thought is one page, the game running, gone like a Pointer. No buttons.
- Every Heads-up is a stopping thought (`tonight`, `lie`, `new_tue` to `new_sat`, `asleep`); the target page ends each night's (a deck of
  three); Sunday has its own. Seven Pointers about his night became passing thoughts (`listen`, `sleep`, `tired`, `late`, `witching`,
  `comebed`) plus the new `grace`. Pause, How to play: a first group, Your night.
- The opener: "One hour. Then it's our time." The unplugged morning: "She'd had enough. The plug came out. No stars, and the cheaper half
  of your bag is gone." The `mood` Pointer's variant: "{cause} annoyed her. At 0 she's had enough and pulls the plug."
- New `test/thought.ts`: the fit check (all 41 pages in two rows), his voice, the word lint over every player string (four of her lines
  listed as known, for Pawel), "allowance" only in code and docs, the opener.
- My calls, flagged: no arrows anywhere (Pawel on `lie`; `asleep`'s bar sits under the box); Thursday's target page split out like
  Tuesday's; `comebed` drops (a passing thought never shows over a visit, and over it the box would cover the Coming pill); the `mood`
  line says At 0, not At 100 (the player's Mood counts down); `grace` repeats the thrown-out still's line.
- Tests adapted to pages: `tutorial.ts`, `tutgate.ts`, `tutorial.py`, `tutwin.py`, `turnflow.py`, `tutmonday.py` (the bot no longer hides
  on its own before `steps` is taught: it beat the Lesson to its first frame), `tutweek.py`, `hintfirst.py`, `ghosthand.py`.

Tutorials off: seeded sims byte for byte the same. `npx tsc` clean; `npm test` 79 of 79; `tutmonday.py`, `tutweek.py`, `turnflow.py`,
`tutorial.py`, `hintfirst.py`, `ghosthand.py`, `prologue.py`, `morning.py`, `evening.py`, `sceneframe.py`, `zones.py` pass; monkey 0 errors, STUCK 1 (as before); `tutwin.py`
fails only its six known `skills`/`loot` checks (#319); `waits.py` fails its towel check, as on 0.257.0 (#365).

## 0.257.0 (2026-12-10)

The selected hero's card lit (B2, #352; `claude/loot-night-ui-fixes-1210.md`). Pawel: the selected hero's card background (where Lvl and power
sit) is highlighted too, not only the gold frame. Of two options he picked A.

- The selected card: a bronze glow pooling up from its bottom (Moonwell's loot ramp, the way a rare item lights its slot in the bag), under
  the gold frame as before. Its level and power go light (moon) on it, as its name already was, so no dark text sits on the dither.
- Rejected: B, a lit bronze nameplate under the portrait (read redder, like a separate plate).
- Stills at x2 and x3, Dutch and Hixx selected: `docs/review/partycard/b2_built_*`.

View only: seeded sims byte for byte the same. `npx tsc` clean; `npm test` 78 of 78; `zones.py`, `equipfx.py` pass.

## 0.256.0 (2026-12-10)

The lap sit lit by the monitor (#362; `docs/design/her-sprites.md`, the lap screen light). Pawel decided: in the webcam she is lit by the
monitor only, with a flicker that follows the battle, so you can tell something is happening on the screen without looking at it.

- `her_lap_<face>_L0..L3` (16 AI placeholders, 148 x 266, the lap faces' place; her 24 and the room's own greys): L0 darkest, L3 brightest.
- Idle: L0 and L1 at random, each held 0.15 to 0.4 s. A big battle moment: L3 0.12 s, L2 0.15 s, then idle; a new one restarts it.
  Numbers in `tuning.ts` (`LAP_LIGHT_*`). View only, on the page's clock, its own dice: the game's `Math.random` is never called.
- Hooks: none added. The battle's existing render signals: `n.juice` (a cast, an ultimate, a crit, Backstab, EXECUTE, a skill's hit of
  power 1.6 or more) and `n.floorLoot` (an item dropping).
- The game has no reduced-motion or flash setting. My call: the browser's `prefers-reduced-motion` holds her at L1.
- Fallback: all 16 or none; then `her_lap_<face>` (0.253.0), then the code-drawn lap. A release shows the code's.
- My calls for the design chat's numbers as given; the spec's own flag stands: at L0 her skin reads close to a darker skin tone.

View only: seeded sims byte for byte the same. `npx tsc` clean; `npm test` 78 of 78 (new `test/lapLight.ts`: idle, holds, the flash,
restart, every hook kind, reduced motion, a fresh sit, no `Math.random`); new `test/laplight.py` (every face at all four levels 1:1 at the
same place, x2 and x3; idle L0/L1; a cast, a crit and a drop each L3, L2, idle; without the files, the plain face); `herbatch3.py` both modes,
`lapsit.py` pass. GIF: `docs/review/b3/lap_light_x2.gif`.

## 0.255.0 (2026-12-10)

Her sprites, batch 3: caught's second and third pictures, and leaving (#359). Pawel decided: two more caught pictures (glaring;
pointing mid-shout) and `leaving` (her back, a wave).

- Caught: `caught_2` for the second catch of a night, `caught_3` for the third and later; the first stays `caught`. A rung without its
  picture shows `caught`, else the baked faces.
- `her_leaving` (the doorway canvas, her shared 24): when she leaves after a visit she shows it for `HER_LEAVE_POSE_SEC` (0.9 s, view
  only, `tuning.ts`), the doorway still open behind her, then goes as before. Not off your lap or into a cuddle; the shower daydream
  waits for her to be gone (found by `test/doorsprites.py`). The door's shut sound still plays as the rules end the visit (my call).
- In `PLACEHOLDER_ART` and `AI_PLACEHOLDERS` (`caught_2`, `caught_3`: fallback the first picture or the baked faces; `her_leaving`: she
  goes as before). A release shows the code's.

Art and view only: seeded sims byte for byte the same. `npx tsc` clean; `npm test` 77 of 77; `test/herbatch3.py` both modes (each rung
1:1 live on the caught screen and flat; leaving 1:1 in the doorway, then gone); `doorsprites.py`, `caught.py`, `lapsit.py` pass.

## 0.254.0 (2026-12-10)

Her sprites, batch 3: her evening's six missing faces (#358). Pawel decided: the six faces as edits of the opener's picture.

- `evening_neutral`, `_laugh`, `_sleepy`, `_teasing`, `_tired`, `_upset` (410 x 242, the opener's 15 colours) fill the slots neutral,
  laughing, sleepy, teasing, tired, upset (`EVENING_ART`); smile keeps `intro_scene_default`, smirk `intro_scene_liar`. Each differs from
  the opener only in a box round her head, so the 0.3 s dissolve changes only her face. Teasing no longer borrows the smirk.
- In `PLACEHOLDER_ART` (fallback: the opener's pictures, teasing the smirk) and `AI_PLACEHOLDERS`. A release falls back.
- Fixed on the way (#361): the scene frame's cached canvas was keyed on whether there was a picture, not which; two faces with the
  same view returned the first one.

Art and view only: seeded sims byte for byte the same. `npx tsc` clean; `npm test` 77 of 77; `test/herbatch3.py` both modes (each slot's
still 1:1 in the frame, only her head differs, a live evening 1:1 and flat at x2 and x3); `prologue.py`, `evening.py`, `sceneframe.py`
pass.

## 0.253.0 (2026-12-10)

Her sprites, batch 3: the lap sit (#357). Pawel decided: his own composition (her beside him, her arm round his neck), four faces, and the
back of her head over the battle from `lap_back_proper` (arms down). AI placeholders for the playtests; he redraws them.

- The webcam: `her_lap_smile`, `_blush`, `_pout`, `_wink` (148 x 266, the view at grid size, her place baked in), drawn raw over him,
  clipped to the view. The face by the code's rule (`lapFace`): she has the mouse wink, last answer sweet blush, rude pout, else smile.
- Over the battle: `her_lap_back` (640 x 360) replaces `lapOver`'s figure, the same left third (crown at 212, 94; nothing left of x 148).
  Her line by her head stays.
- Verified (Chrome, x2): his head bob moves only his silhouette under her arm, the picture stays put (`docs/review/b3/lap_bob_x4.gif`).
- In `PLACEHOLDER_ART` (fallbacks: the code-drawn her on his lap, `lapOver`'s figure) and `AI_PLACEHOLDERS`. A release shows the code's.

Art and view only: seeded sims byte for byte the same. `npx tsc` clean; `npm test` 77 of 77 (`herpose.ts` the face rule, `placeholder.ts`
52 sprites); `test/herbatch3.py` both modes (each face 1:1 over him above her window, the back 1:1 over a fight, flat blocks at x2 and x3).

## 0.252.0 (2026-12-10)

Her sprites, batch 3: her questions (#356; `docs/design/her-sprites.md`, copied over from the project's spec with the build's §7 kept).
Pawel decided: five pictures for her lean-in, each face with its own gesture. AI placeholders for the playtests; he redraws them.

- `her_leanin_smile`, `_blush`, `_wink`, `_pout`, `_neutral` (220 or 248 x 330, her shared 24) replace the code-drawn lean-in. On the grid,
  right and bottom edges on the frame's, sliding along the old path in whole grid px; the dim and the pink glow as built.
- The face (`leaninFace`, view only): smile until a sweet answer, blush after one, wink after two; pout after a meh or rude answer and
  leaving with "Fine. Enjoy your elf."; neutral leaving with "Okay, nerd. Have fun.". The three hand gestures are in the pictures.
- My calls: leaving after two sweet answers ("Love you!") keeps the wink; the code's 3 px breathing bob is dropped for the pictures.
- In `PLACEHOLDER_ART` (fallback: the code-drawn lean-in) and `AI_PLACEHOLDERS`; all five or none. A release shows the code-drawn her.
- Found on the way: #360, the pink glow is drawn at stage resolution, not on the grid (not changed: the brief keeps it as built).

Art and view only: seeded sims byte for byte the same. `npx tsc` clean; `npm test` 77 of 77 (`herpose.ts` gained the face table,
`placeholder.ts` counts 47 sprites); new `test/herbatch3.py` (each face 1:1 at the frame's bottom right, its pixels flat blocks at x2
and x3; `release`: the code-drawn lean-in). Stills: `test/shots/b3_leanin_*_x2.png`.

## 0.251.0 (2026-12-10)

Her card, Mood and Goodwill bigger (B4, #354; `claude/loot-night-ui-fixes-1210.md`). Pawel: the labels, hearts and bar were too small for
their space on her card in the scene frame (the opener, her evenings). A layout fix, not a polish pass: her card is UI he may redraw.

- Labels "Mood" and "Goodwill" in `head` (cap 10, the face her activity uses; was `tiny`, cap 5).
- Hearts: new hand-pixelled 13 x 13 sprite (rose, plum outline, pink shine; empty purple with a lilac outline) on a 24 px pitch, drawn at
  its own size, never scaled (was 7 x 6 on 10).
- The Goodwill bar is 9 px tall (was 5) and as wide as the hearts' row; its two marks follow it. `bar9` takes an optional height; her panel's
  bars keep 5.
- The two rows are centred between the card's rules (the space was mostly empty). Portrait, name, mood pill, Activity and the pin row are untouched
  (the existing test checks the top of the card is byte for byte the same).
- Stills at x2 and x3 (5, 3, 1 hearts; Goodwill empty, half, full), before and after: `docs/review/hercard/` (`test/scripts/hercard_stills.py`).

View only: seeded sims byte for byte the same. `npx tsc` clean; `npm test` 77 of 77; `test/sceneframe.py` (new checks: hearts filled by count, the bar's
height and fill), `prologue.py` and `evening.py` pass.

## 0.250.0 (2026-12-10)

The "!" on a portrait (B3, #353; `claude/loot-night-ui-fixes-1210.md`). Pawel: a red "!" sometimes shows on a hero when the bag holds
nothing better for him; it looks like a bug, and a badge you cannot act on teaches the wrong thing.

- **Was:** the "!" showed when a hero's power was under 85% of the party's best (`POWER_BEHIND`), whatever the bag held. It
  disagreed with the bag's green ▲ whenever a hero lagged with nothing for him in the bag (Pawel's case), whenever he had an
  upgrade waiting but was not 15% behind, and it never moved when the bag changed.
- **Now:** one test, `upgradesHero` (identified, his to wear, adds Power in its slot), used by the ▲ on a bag cell and by the "!".
  A hero has the "!" only while the bag holds an item that is an upgrade for him. A downed hero has none (as before, #235). The item
  in your hand does not count (its cell shows no arrow while it is lifted). `POWER_BEHIND` is gone from `tuning.ts`.
- New `test/badge.ts`: a seeded run of 400 gear changes (drops, some unidentified, maps and feathers, equips, bins, heroes down and
  up, a tidy-up that must leave no "!" anywhere). Every step, for every hero, the "!" equals the rule written out again, and a "!"
  is on a portrait exactly when an arrow is on a cell. On seeds 1 to 3 the old rule disagreed with the new one on 311 to 487 steps.
- Stills: `docs/review/partycard/b3_*` (no upgrade: none; a mage's staff: Hudzor only; Hudzor down: none).

View only: seeded sims byte for byte the same. `npx tsc` clean; `npm test` 77 of 77.

## 0.249.0 (2026-12-10)

Thinner party portrait outlines (B1, #351; `claude/loot-night-ui-fixes-1210.md`). Pawel: the outlines are too thick, so the equip glow
(the portrait lights up when you grab an item for that hero) barely shows.

- **Was:** a 22 x 24 box with a 2 px border: the 1 px class-colour ring plus a 1 px lit bevel inside it. The glow's own ring
  (class colour again) sat right outside, so ring, bevel and glow ran together into one thick frame.
- **Now:** a single 1 px class-colour ring (corners dark) hugging the 18 x 20 art, which has not moved: the card's layout is the
  same. The glow's solid ring and checkered halo hug that ring, so the glow reads as its own thing. Kept: the zone mark, the
  downed state (the ring goes grey, the tombstone), the gold selected frame, the gold equip flash in town (now hugging the ring).
- Stills at x2 and x3, before and after, with the glow on: `docs/review/partycard/` (`test/scripts/partycard_stills.py`).

View only: seeded sims byte for byte the same. `npx tsc` clean. `test/classgear.py` and `test/downed.py` each fail a check on
0.248.0 too (#355, not fixed here).

## 0.248.0 (2026-12-10)

A wait is shown (A2, #349; `claude/loot-night-ui-fixes-1210.md`). Pawel: moments where the game waits on him read as the game
running badly; worst, her question on the first Monday, when he watched Age of Judgment and took seconds to find her answers.
Step 0 (every wait in week one, what stops and why) is on #349; the one he hit is the turn at 21:00, where the whole game crawls
at x0.25 for up to about 56 real seconds.

- **The waiting thing says so** within 0.3 s: its frame blinks gold twice (`WAIT_BLINKS`, `WAIT_BLINK_SEC`), with her soft blip
  for her windows (every window of hers with pills) and the RPG's select tick for its own (a rare+ holding the walk: its bar's
  frame; the route map: the cards' frames, again when you come back to it; a curio's card). Her pills keep their pink.
- **A frozen layer reads as paused:** the RPG under a 50% void checker while her question crawls the game, gone at the answer.
- **Flag, not changed (Pawel decides):** the turn's crawl exists only to wait for an answer that could be given at full speed.
- Already shown, unchanged: read panels (their ▼), the tutorial's own waits, Let's go's ring, menus and screens of their own.

View only: seeded sims byte for byte the same. Checks: `npx tsc` clean; `npm test` 76 of 76; new `test/waits.py` (each wait: the
cue within 0.3 s of the first frame the wait was seen, the frame's gold pixels on, off, on, off; the turn's checker on, then off
at the answer). Review GIFs before and after: `docs/review/waits/turn_before.gif`, `turn_after.gif` (`test/scripts/waits_gif.py`).

## 0.247.0 (2026-12-10)

One gate for tutorial callouts (A1, #348; `claude/loot-night-ui-fixes-1210.md`). Pawel: callouts popped over "thrown out" and
right after the previous action. A scene is never interrupted now.

- **`tutorialBlocked()`** names what owns the screen (the list is on #348 and in night.md: her scene frame, the stills, thrown
  out and the respawn, the town portal, the cathedral's doors, the floor's door and the stair, the floor fading in, a boss door's
  wait, a microsleep, her question, her note, caught, pause, the launch, the cards before the night, the other screens). While it
  is set nothing opens; what comes due waits, never dropped (a Pointer's 10 s doesn't run there); a callout up when a scene
  starts goes back to the queue.
- **After a scene** the screen must be clear `TUT_AFTER_SCENE_SEC` (1.5 s) before a callout opens; **between two** at least
  `TUT_GAP_SEC` (2.0 s) from one closing (or a Lesson done) to the next opening, the chains too.
- **A target gone** when a callout's turn comes: it waits `TUT_TARGET_GRACE_SEC` (1 s), then is skipped, not banked, and comes
  back at its next trigger.
- **Renamed:** the old `TUT_GAP_SEC` (20 s between two that aren't urgent) is `TUT_SPACING_SEC`, unchanged. Setting it to 2.0
  would have made callouts ten times as frequent.
- **My calls, for review:** an urgent callout (the footsteps, her at the door, her tell, a wind-up, a hold, the phone) skips the
  clear window and the gap, never the scene (with them the guided first visit's `steps` was passed by after the cathedral's
  fade); `cover` comes only after `lie` is banked (their order was the 20 s spacing's luck); a boss door's wait blocks only while
  you are away; hints skip the target check.

Tutorials only (the bots play without): seeded sims byte for byte the same. Checks: `npx tsc` clean; `npm test` 76 of 76 (new
`test/tutgate.ts`: a callout forced during thrown out, a still, a read panel's waiting card and her scene frame shows 1.5 s after
it; the gap; the target; the list); `test/tutorial.py`, `tutmonday.py`, `tutweek.py`, `hintfirst.py`, `turnflow.py`, `zones.py`
pass; `test/tutwin.py` fails only its six old `skills` and `loot` checks (#319, as on 0.246.0); `test/skulls.py` fails as on
0.246.0 (#350, the test). Tests updated for the new timing (a bot that reads before it acts; a wipe's scene answered). Review
GIF: thrown out on a fresh save at x2, `docs/review/tutgate/thrown_out_x2.gif` (`test/scripts/tutgate_gif.py`).

## 0.246.0 (2026-12-10)

The couch as Pawel's mockup (#347): her watching TV and eating chips, sitting behind the couch's back with the code-drawn bowl at her
hand instead of a picture plastered over the couch.

- **The couch** and the chips bowl on its armrest moved 4 units along the room in the lean scene (`CDY`, about 20 px right on screen).
  The couch moved in 3D, so its armrest's front face shows a little more than in the mockup.
- **Her couch frames** sit 10 px lower behind the back and 5 px right (stages 1 and 3, tell, spotted; stage 2 already sat low, so only
  right). My call, for review: all her couch frames, not only the tell the mockup showed, so the tell and spotted don't jump 10 px
  against a stage frame.
- **`couch_tell`**: the generated bowl cut out of the placeholder and her fingers moved down into the code-drawn bowl.

Checks: `npx tsc` clean; `npm test` 75 of 75; `test/leansprites.py` (new: her picture's cut, its last 4 rows, hidden by the couch's
back in stages 1 and 3, tell and spotted; `release` the rig) passes; seeded sims byte for byte the same.

## 0.245.0 (2026-12-10)

The lean close-ups cut at the bottom (#346). Pawel: the yoga and sheet-mask close-ups floated in space, the framing wrong. Both pictures
are crops, and centred on the framing their bottom cut sat mid-frame over the wall. A new anchor, `'frame'`: the picture's bottom row
on the view's bottom edge, the close-up re-aimed so that row's height on her lands there (the yoga: the floor she sits on; the mask:
her lap over the tub's edge). The cuts never show and the room behind her matches; she sits lower in the frame, the wall above her.
Kitchen and couch close-ups unchanged.

Checks: `npx tsc` clean; `npm test` 75 of 75; `test/leansprites.py` (new: each close-up's cut on the view's bottom edge) passes;
seeded sims byte for byte the same.

## 0.244.0 (2026-12-10)

Her hallway far off the wall (#345). Pawel: walking far in the hallway, she was too close to the wall. Her feet stood at canvas x 210,
where the right wall's floor line is (x 215 at her depth), so half of her overlapped the wall. Her far feet stand at x 180 now (`HALL_X`;
the code-drawn fallback too): about 7 grid px of floor between her and the wall; a mid crack still shows all of her.

Checks: `npx tsc` clean; `npm test` 75 of 75; `test/doorsprites.py` (new: her right edge clear of the wall's floor line; `release` the
code-drawn her) passes; seeded sims byte for byte the same.

## 0.243.0 (2026-12-10)

The shower daydream: Pawel's picture under the cabin's fog (#344; `docs/design/her-sprites.md`, batch 2). Pawel decided: the daydream is
the whole `daydream_shower_2`.

- **The picture** (72 x 72, its own 24 colours, the polaroid rule) replaces the frosted cabin in the bubble: drawn raw by her panel,
  clipped to the bubble's circle (r 32), following its bob.
- **The fog** (my call, for review): the cabin's own fog and clear laid over it with the renderer's 8 x 8 Bayer, in the picture's
  lightest colour: from 0.12 of the pixels at the shower's start to 0.62 at its end (`DAYDREAM_FOG`), cleared as the water stops.
- **Placeholder:** in `PLACEHOLDER_ART` (the code-drawn cabin as fallback) and `AI_PLACEHOLDERS` (62 now); a release shows the cabin.

Checks: `npx tsc` clean; `npm test` 75 of 75; `test/doorsprites.py` (the daydream at its start, middle, end and water off: nothing in
the bubble outside its own 24, the picture 1:1 under the fog, flat blocks at x2 and x3; `release`: the cabin) passes; seeded sims byte
for byte the same.

## 0.242.0 (2026-12-10)

Her doorway `come_to_bed` in the tank top (#343; `docs/design/her-sprites.md`, batch 2). Pawel decided: no hoodie in any sprite; her
bedtime look is the tank top. `her_come_to_bed.png` swapped for batch 2's version: the same 106 x 159 canvas and feet line, its skin
matched to batch 1 before the pass (checked beside `stand_neutral` at x3), 0 px outside her 24. Art only: `npm test` 75 of 75,
`test/doorsprites.py` passing, seeded sims byte for byte the same.

## 0.241.0 (2026-12-10)

Her hallway peek: far, near and caught sprites (#342; `docs/design/her-sprites.md`, batch 2). Pawel decided: hallway sprites for the
peek.

- **Through the peek's gap** she is a sprite now: `hallway_far` (79 px) at the hallway's end, `hallway_near` (141 px) at your door,
  and `hallway_caught` from "What are you doing?!" until she comes in. Feet where the code-drawn her's were, drawn raw in her 24,
  clipped to the gap (the doorway sprites' path: the hallway is the same canvas).
- **A view-only flag** (`n.peekCaught`): set when she spots you peeking, cleared when she comes in; no rule reads it.
- **Placeholders:** 3 more in `PLACEHOLDER_ART` (the code-drawn her as fallback) and `AI_PLACEHOLDERS` (61 now); a release shows the
  code-drawn her.

Checks: `npx tsc` clean; `npm test` 75 of 75; `test/doorsprites.py` (the three hallway cases added: the pose, 1:1, 0 px outside her 24,
flat blocks at x2 and x3; `release`: the code-drawn her) passes; seeded sims byte for byte the same.

## 0.240.0 (2026-12-10)

Her lean view: the kitchen and the sheet mask as placeholder sprites, and a tell picture per activity (#341;
`docs/design/her-sprites.md`, batch 2). Pawel decided: a tell picture per lean activity, so the warning and the spot look different;
the sheet mask in the tank top.

- **The kitchen and the sheet mask** replace the rig (3 stages, tell, spotted, focus), as yoga and the couch did in 0.239.0. The bath
  keeps the rig.
- **Her tell has its own picture** in all four activities (`yoga_tell`, `couch_tell`, `kitchen_tell`, `mask_tell`): her head turning,
  eyes not yet on you. Spotted stays for "Enjoying the view?". View only: the tell's timing is unchanged.
- **Sized against the lean camera** (`tools/art/her_lean_pass.py`, batch 2's cutouts added; batch 1's ten sprites come out byte for byte
  the same): in the kitchen her full height is about 660 px (the spec estimated 550), so the slit shows her from the waist up; at the
  sheet mask her seated figure is 168 px; each focus 2.4 x its stage, the kitchen's placed with her hair on the framing's aim.
  `couch_tell` is the batch's own sprite (its full-res cutout keeps the couch's outlines).
- **Placeholders:** 14 more in `PLACEHOLDER_ART` (the rig as fallback) and `AI_PLACEHOLDERS` (58 now); an activity uses its sprites only
  when all six load; a release shows the rig.

Checks: `npx tsc` clean; `npm test` 75 of 75; `test/leansprites.py` (now every frame of the four sets, the tell and spotted apart, 1:1,
nothing of her 24 out of place, at x2 and x3 flat blocks; the bath keeps the rig; `release`: the rig) passes; seeded sims byte for
byte the same as 0.239.1.

## 0.239.1 (2026-12-10)

Her `tease_lean` doorway sprite leans on the right-hand frame (#340). Pawel: on the left she leaned on the open door and looked
wrong; the code-drawn her leaned on the other side. The batch's picture is mirrored (the file itself, no scaling), its cut edge
(column 76) under the doorway's right frame, the emote over her head. Art only: `npx tsc` clean, `npm test` passing,
`test/doorsprites.py` (a new check of the edge) passing, seeded sims byte for byte the same.

## 0.239.0 (2026-12-09)

Her lean view: yoga and the couch as placeholder sprites (#339; `docs/design/her-sprites.md`). Pawel decided: as 0.238.0, her placeholder
sprites, one shared set of 24 colours; a lean activity ships only when its five pictures exist.

- **Yoga and the couch** show the batch's sprites instead of the rig (3 stages, spotted for her tell and when she sees you, focus for the
  closer framing). The kitchen, the sheet mask and the bath keep the rig until batch 2.
- **Sized against the lean camera** (`tools/art/her_lean_pass.py`, new; run3.py's snap ported, the shared 24 not recomputed): her standing
  158 px, her head on the couch about 24 px (the rig's own sizes at the third stop), each focus picture 2.4 x its stage (the lens). The
  batch's estimates held for the camera, but the cutouts were not at one scale: each is sized by its own measure (her-sprites.md §7).
- **Drawn raw** in her 24 into a layer of the lean renderer, z-tested like the rig: the couch back hides her below its top edge; a nearer
  prop clears her pixels. The snack bowl stays code-drawn.
- **Placeholders:** 10 more in `PLACEHOLDER_ART` (the rig as fallback) and `AI_PLACEHOLDERS` (44 now); a release build shows the rig.
- **Not changed:** the lean's rules, the red bar, the timers, her tell's timing.

Checks: `npx tsc` clean; `npm test` 75 of 75; new `test/leansprites.py` (every frame of both sets drawn 1:1, no pixel of her 24 out of
place, at x2 and x3 every grid pixel a flat block; the kitchen keeps the rig; `release`: the rig everywhere); `test/doorsprites.py` and
its `release` pass (the release check now starts a real night and checks the code-drawn her shows); seeded sims byte for byte the same
as 0.237.0.

## 0.238.0 (2026-12-09)

Her doorway sprites (#338; `docs/design/her-sprites.md`). Pawel decided: generated placeholder sprites of her, one outfit for the alpha,
one shared set of 24 colours (they break her 16 as the polaroids do); he redraws every one, no AI art ships.

- **14 poses** in the webcam's doorway in place of the code-drawn her (`src/assets/her/placeholder/her_<pose>.png`, the batch's files as
  they are; `leaving` and `leaving_2` failed and are not in: she leaves as before). One 106 x 159 canvas, its feet where hers were.
- **Drawn raw** in their 24 colours: her panel dithers the webcam as before, then draws the sprite's own pixels clipped to the doorway
  (her emote stays on top), then her UI. No structural change was needed.
- **Which pose** (`data/herSprites.ts` doorPose, view only): the table in her-sprites.md §3 and her.md, How she looks. A peek shows
  `peek_around` for her first second in the doorway (`HER_PEEK_POSE_SEC`), its cut edge under the right frame.
- **Placeholders:** each sprite in `PLACEHOLDER_ART` (with the code-drawn her as fallback) and `AI_PLACEHOLDERS` (34 now). The set shows
  only whole; a release build shows the code-drawn her and is refused if a sprite's bytes are in it.
- **Not changed:** rules, timings, lines, UI colours, the toes under the door, the caught screen, the lap sit; outfits and her gifts no
  longer show on her in the doorway (accepted for the alpha).

Checks: `npx tsc` clean; `npm test` 75 of 75 (new `test/herpose.ts`); new `test/doorsprites.py` (every case of the table: its pose, 1:1
against its PNG, 0 px outside her 24, at x2 and x3 every grid pixel a flat block, peek_around's edge; `release`: the code-drawn her);
`test/her.py`, `wardrobe.py`, `tease.py`, `herasides.py` pass; `test/herwin.py` fails its Esc check now and then on 0.237.0 too (timing);
seeded sims byte for byte the same as 0.237.0.

## 0.237.0 (2026-12-09)

The Bellringer's and the Inquisitor's stills, two Gemini placeholders in place of the code-drawn ones (#336;
`claude/loot-night-boss-stills.md`). Pawel decided: `The_Bellringer_2.jpeg` and `The_Inquisitor_3.jpeg` are the placeholders for
`bellringer_dead` and `inquisitor_dead`; direction only, he redraws both. He chose them over the design chat's notes on them.

- **Only the pictures change.** When the stills play, their cards, timing, click wait, hold-while-away, sound (none) and once-per-save
  are as they were. Bots still skip both; the seeded sims (good and idle, seeds 1 to 3, the 3-night run) are byte for byte the same
  as 0.236.0.
- **The pass** (`tools/art/fakepass.py`, parameters per still in its header; sources `tools/art/src/bellringer_dead_src.jpg` and
  `inquisitor_dead_src.jpg`): gamma 0.80 and contrast 1.12 (darker sources), spread 38, the renderer's 4 x 4 Bayer, 334 x 232, Moonwell
  32 only, drawn 1:1. New in the script: `--band N` (a picture of 232 - N rows with N rows of void under it), `--void-band N` (force the
  bottom N rows void) and the crimson guard's floors as flags (defaults are the Gaoler's, so `gaoler_dead` and `the_fall` still
  reproduce byte for byte; checked).
- **The Bellringer** has no empty bottom band, so its picture is the source cut at the top (the dark vault ceiling) to 334 x 195, with 37
  rows of void under it; nothing real is under the card, and the picture is not stretched. **The Inquisitor** is cropped as the
  Gaoler's (centre) with its bottom 37 rows forced to void (the source's own band is dark, not empty, and the dither put dots in it).
- **The crimson guard** needed its floors lowered: the Gemini crimson is duller than the Gaoler's, and the Gaoler's guard caught 0
  px on the Bellringer's seam and 1 on the Inquisitor's eye ring. Bellringer 150 / 100 / 70: the seam (32 px), none of Hixx's hood.
  Inquisitor 140 / 80 / 100: the eye ring (47 px, 7 of them on Hixx's hood). Candle flames and the copper bell stay orange (the guard's
  blue-over-green test; counted, 0 crimson px there). The Inquisitor's ember and halo sparks are orange-red in the source and a few
  pixels: they are not crimson (flagged).
- **Release guard:** both ids join `AI_PLACEHOLDERS` (20 now); `npm run build:release` is refused and names both until
  `own/bellringer_dead.png` and `own/inquisitor_dead.png` exist; a bundle carrying their bytes is refused (`test/placeholder.ts`).
- **Retired:** `tools/stills/boss_stills.py` (it wrote both files, so running it would have overwritten the new pictures).

Checks: `npx tsc` clean; `npm test` 74 of 74; `test/stillsplay.py` passes for both (1:1, the card, the click wait, once, then the map);
a x2 and a x3 run: every game pixel a flat 2 x 2 or 3 x 3 block, the picture as the PNG; both PNGs 334 x 232, 0 pixels outside Moonwell
32, the bottom 37 rows void; re-running the pass reproduces both byte for byte. Contact sheets `tools/art/out/<id>_sheet.png`, GIFs
`docs/review/stills/<id>.gif`. Found on the way, not fixed: her sticky note draws over a playing still (#337).

## 0.236.0 (2026-12-09)

J6, her morning line (#335; `claude/loot-night-evenings.md` §6, the lines `claude/loot-night-jessie-lines.md` §8). Pawel decided: one
line of hers on the morning screen.

- **Her line** by how the night ended, first match wins: unplugged ("Coffee's on. The plug stays where I put it."), caught 3 or
  more, her Mood red, up to dawn, came to bed, caught once or twice, Sweet, otherwise.
- **On the morning screen:** her beige paper with her name on the pink tab, over the caption's left end (192 x 36; clear of the
  summary and the photos in every scene), typed in with her blip. The button works at once.
- **Before building (how the build does it today):** the morning had the narration caption (the plum window) and the summary;
  nothing of hers in her own voice. The night's results only knew caught yes or no; they now carry the count (not saved).

Checks: `npx tsc` clean; `npm test` 74 of 74 (new `test/morningline.ts`); `test/starpola.py` and `test/cuddlewin.py` pass; sims
byte for byte the same as 0.235.0; the monkey 0 errors, 0 bad state, 1 stuck: the paused city on day 13 that earlier runs show
too, now its own Issue (#334). Stills of every case: `test/shots/morningline_sheet.png`.

## 0.235.0 (2026-12-09)

J5, her life texts (#333; `claude/loot-night-evenings.md` §4, the lines `claude/loot-night-jessie-lines.md` §7). Pawel decided: texts
about her own life.

- **1 or 2 a night**, Tuesday to Sunday, about her own evening, through her existing texts: her chat's history and the bubbles over
  the lying phone. No answer needed, no timer chip, no cost for ignoring.
- **Matched to what she's doing:** her show (TV), yoga, the kitchen (making tea, her only kitchen activity), the bath, getting
  ready for bed (on her phone after 23:30, or her sheet mask); the any-lines with anything but the shower; the dog line from
  Thursday. **Never** asleep, during a visit, her lean-in or a cuddle, or within 3 game minutes of any text of hers.
- Their own dice, seeded by the night. Numbers in `tuning.ts` (`LIFE_TEXT_*`). Logged: `life_text`.
- **Before building (how the build does it today):** her texts already go through `textIn` (the bubbles; the first of a burst
  buzzes for `PHONE_BUZZ_NOISE` 4 when the phone is face up) and `herSay` (her chat). Nothing tracked when she last texted;
  `textIn` now keeps that for the spacing. Her other texts are not held back by the life texts.

**Sims (the buzz's Noise):** good and idle seeds 1 to 3 (Monday, no texts) and the 3-night run (3 texts on Tuesday and Wednesday)
byte for byte the same. Tuesday and Wednesday, good and idle, seeds 1 to 3 (12 runs): the good bots unchanged; 2 of the 6 idle runs
a floor apart (depth 5 -> 4 and 3 -> 4); sums the same (Mood 590, stars 17, depth 65, catches 23). With the buzz's Noise taken out
those two return to 5 and 3: the buzz is the only thing that moves.

Checks: `npx tsc` clean; `npm test` 73 of 73 (new `test/lifetexts.ts`). Still of the longest line over the phone:
`test/shots/lifetext_x2.png` and x3.

## 0.234.0 (2026-12-09)

J4, her sticky note (#332; `claude/loot-night-evenings.md` §3, the lines `claude/loot-night-jessie-lines.md` §6). Pawel decided: a
sticky note a night; a click zooms it to a card, another click closes it and removes it.

- **On the bezel:** a 14 x 14 square of her pink paper with rose scribbles, on the monitor's top edge left of the webcam, leaning
  right, Tuesday to Sunday (Monday none). The pointer's can-click over it.
- **Which:** caught last night, broke the ten minutes last night, Thursday, Saturday (told first or told Mia first), else the day's.
- **A click** grows it to a 160 x 120 card in the middle of the frame in 0.2 s (`NOTE_ZOOM_SEC`), four steps, no alpha: her paper
  tilted about 4 px across, tape, her line in the dialogue face, "J" in the corner. **Another click anywhere** closes it, does
  nothing else, and the note is gone for the night. Esc closes it too (the layer stack's `note`). Before Let's go it's refused.
- **The night runs on** under it; hidden while paused. Logged: `note`, `note_read` (the minute).
- **Before building (how the build does it today):** nothing similar existed (the only "note" was `giftFirstNote`, a toast when she
  first wears a gift). The bezel is 5 px thin, so the note overlaps the screen's top edge by 7 px (over the sky in town,
  Excel's title bar in Excel). The card is its own full-frame canvas over the desk (z 8), under the phone in your hand.
- **Flag:** Tuesday's "Fed the dog." comes two nights before the dog does (Thursday).

Checks: `npx tsc` clean; `npm test` 72 of 72 (new `test/note.ts`); new `test/note.py` passes at x2 and x3; the monkey 0 errors, 0
bad state, 0 stuck (its missing eyes emoji in Tiny5 is in earlier runs too). Sims byte for byte the same as 0.233.0. Stills:
`test/shots/note_bezel_x2.png`, `note_card_x2.png`, and x3.

## 0.233.0 (2026-12-09)

J3, her evening before the night (#331; `claude/loot-night-evenings.md` §2 and §5, the lines `claude/loot-night-jessie-lines.md`
§2 to §5, now `src/data/jessie.ts`). Pawel decided: a short evening scene with her before every night from Tuesday (the arc on
Tuesday, Thursday and Saturday, a pool on Wednesday and Friday, Sunday fixed, no repeats in a save); she remembers.

- **Where:** the morning's button and the title's Continue play it before the night starts, in the opener's frame (picture, when
  card at 19:55, her card, her lines typed with the blip, the menu). Then the fade, then the boys' 20:00 chat as always.
- **Its shape:** her callback (her memory, first match wins), the scene's two or three lines, three answers with their trade
  under each, her reaction, her send-off (a deck).
- **The trade** at the launch: warm "she's happier · starts 15 min late" (Goodwill `EVENING_WARM_GOODWILL` 5, the night's clock
  starts `EVENING_WARM_DELAY_MIN` 15 game minutes late); quick "on time" (nothing); rude "on time · she's hurt" (`ANSWER_RUDE_MOOD`,
  a rude answer she remembers). Her card ticks to the night's numbers on the answer.
- **Slots:** Tuesday, Thursday, Saturday her presentation (Saturday "told first" after a warm Tuesday or Thursday, else "told Mia
  first"); Wednesday, Friday the pool, dealt from the save's own dice; Sunday fixed; a replayed night a pool scene and the
  déjà-vu callback; Monday and "Monday, again" none. Every scene once in a save; out of scenes, no evening.
- **She remembers** (saved, this week): nights of work, catches, dawns (and in a row), unplugs, rude answers (the evening's too),
  bed promises kept and broken, and last night. Numbers she says are true.
- **Her routine and a later start** (reported before building): the game clock runs in the dungeon only; her routine keeps its
  times (shower 21:30, phone windows, bedtimes, tiredness from 22:00), so a 20:15 start makes the night 15 game minutes (about
  32 s of dungeon) shorter and those things come 32 s sooner after Let's go. Real-second things (visits, the phone's first 45 s,
  the dog, the boys, asides) don't move. The night's toast says the real start.
- **The runner:** the opener's, made to take a script (the opener plays step for step as before; `test/prologue.py` passes). The
  menu takes three rows with a second line each; two rows draw as before.
- **Pictures:** 8 face slots (`evening_<face>`), all falling back to the opener's two placeholders (smirk and teasing the smirk,
  the rest the default). No new AI pictures.
- **Dev panel**, Night tab: Evening now, and every scene by name.

Checks: `npx tsc` clean; `npm test` 71 of 71 (new `test/evening.ts`); new `test/evening.py` passes; `test/prologue.py` and
`test/sceneframe.py` pass; the monkey 0 errors, 0 bad state (its one stuck spot, a paused town on day 13, is in earlier runs too;
evenings don't run under automation). Stills: `test/shots/evening_typing.png`, `evening_menu_x2.png`, `evening_menu_x3.png`,
`evening_reaction.png`.

**Sims:** the bots skip the evening: good and idle seeds 1 to 3 and the 3-night run byte for byte the same as 0.232.0.
**The always-warm bot** (`EVE=warm`, Tuesday and Wednesday, good and idle, seeds 1 to 3; before -> after):

| | Mood (sum) | Stars | Depth | Catches |
|---|---|---|---|---|
| 12 runs | 590 -> 588 | 17 -> 17 | 65 -> 60 | 23 -> 23 |

Goodwill at the night's end, good bots: up in 4 of 6 runs (41 -> 69, 43 -> 92, 76 -> 85, 63 -> 64), down in 2 (73 -> 61, 67 -> 39:
a different night once the clock shifts). 3-night good seed 1: depth 8 -> 9, stars 3 -> 3, Goodwill 76 -> 85, cash 329 -> 209.
Read: warm costs a little depth (the shorter night), stars don't move, Goodwill mostly up. Small, as intended.

**Flags for Pawel:**
- "Unplugged last night" (lines doc §2) never fires: every unplugged night is replayed, and the replay row comes first.
- Rude's Mood 4 doesn't show on her card: a heart is 20 Mood, so she stays five hearts and "happy". The spec says the effect is
  shown, not told.
- Three answers say "Raid at eight" / "Raid's at eight"; the boys say the raid is at 11 (the night itself starts at eight).
- Week two: the arc and Sunday never repeat, so its evenings are pool scenes, and the pool's eight run out about a week and a
  half in (then no evening). Past the gate; not designed further.
- My calls: the dawn streak and last night carry over a new week; "Night {n}" counts tonight; a beat never shown counts as not
  warm for Saturday; Skip intro uses nothing up; a reload after the launch, before the night saves, shows the evening again.

## 0.232.0 (2026-12-09)

J2, "Q4" leaves everything the player reads (#330; `claude/loot-night-evenings.md` §8, `claude/loot-night-jessie-lines.md` §9).
Pawel decided (2026-12-09 14:49): "Q4" changes globally in everything the player sees. The design chat's call: "the report", its
file "Sales Report.xls". Code keeps `q4` (identifiers, save keys, tuning, file names), like `cash`; CLAUDE.md says so.

Every player string that said Q4 (or Q3), grepped across Lessons, Pointers, Heads-ups, How to play, tooltips, HR mail, her lines,
the boys' lines, pills, captions and the title (the dev panel excepted):

| Where | Before | After |
|---|---|---|
| The `cover` Lesson | The Q4 sales report. Type anything: it pays real money. | Your sales report. Type anything: it pays real money. |
| The first night's turn, his pill | Can't. The quarterly report's due. (0.230.0; Can't. The Q4 report's due. before) | Can't. The report's due. |
| Excel's title bar | Microsoft Excel - Q4_report_FINAL_v3.xls (the v counted the saves) | Microsoft Excel - Sales Report.xls |
| Excel's status bar after Ctrl+S | Saved as Q4_report_FINAL_v4.xls. | Saved as Sales Report.xls. |
| Excel's sheet tabs | Q4 · Q3_old · Sheet3 | Sales · Old · Sheet3 |
| Excel's File > Open tip | Q3_old.xls can wait. | Old Report.xls can wait. |
| The taskbar's Excel button | Excel · Tab / Excel / Excel · Sheet full · Tab | Sales Report.xls · Tab / Sales Report.xls / Sales Report.xls · Sheet full · Tab |
| The PC desktop's file icon | Q3_report.xls | Old Report.xls |
| The boss's text (and the phone's sample thread) | need the Q4 totals for the deck | need the report totals for the deck |

Not found anywhere else: no HR mail, Pointer, tooltip, How to play record, boys' line or caption carried "Q4" (Excel's money
header already said "Tonight's pay", the morning "Excel pay", HR "Your pay is up 25%."). Her asides were already clean.

- **No collision:** "report" is already the word in Excel's own status lines ("Report done. Save it: Ctrl+S.", "Save the report:
  Ctrl+S") and the boss's "Report fixed."; the run card and the morning summary never say "report".
- **Widths:** the taskbar's longest label (131 px with its padding) fits before Sleep; the sheet tabs fit their 42 px; the turn's
  pill is shorter than before. Stills checked at x2.
- **My calls, for Pawel's review:** the "FINAL_v3, v4..." file-name joke goes with the name (the spec names the file plainly; say if
  "Sales Report_FINAL_v3.xls" should come back); the Q3 file and sheet became "Old Report.xls" and "Old" (same problem as Q4).
- **Flag, not changed (hard rule: no real brands):** Excel's title bar says "Microsoft Excel", and the macros are called VLOOKUP,
  PivotTable and Power Query, real product names.
- New `test/report.ts`: no player string in `src/` says Q4 or Q3. Sims byte for byte the same; `npm test` 70 of 70.

## 0.231.0 (2026-12-09)

J1, Jessie: her name in every label, and the boys' line swaps (#329; spec `claude/loot-night-her.md`, copied to
`docs/design/jessie.md`; with it `docs/design/evenings.md` and `docs/design/jessie-lines.md`).

Pawel decided (2026-12-09): her name is Jessie, fixed, in the UI instead of Babe and in his mouth when it matters; he can still say
babe; the boys never give bad relationship tips; "curfew" goes.

- **Her name** replaces "Babe" as a label, header, contact and speaker: her panel's header; the phone's contact, her chat header,
  avatar label and lock-screen banners; "Jessie unsent a photo."; the desk's text bubbles ("Jessie" with her heart); the caught,
  cuddle and lean-in windows' name tabs; the scene frame's card (JESSIE) and dialogue tab; the opener's speaker; the dead phone's
  "If Mom calls, she gets Jessie instead."; the feed's "[Phone] Jessie: ...". Her window labels lose the word: TOWEL!, WINE?
  (and the heard line). Kept, as the spec says: her lines that call him babe ("Babe? It's nine.", "Babe... come to bed.",
  "Baaabe.", the hall's "BABE?", "Babe, towel!" in her voice) and his passing "Coming, babe". Code ids (`'babe'`) stay.
- **The fit** (the spec's assumption, verified): "Jessie" is 40 px in the head font (Babe 32) and 22 px in Tiny5 (Babe 17); it fits
  every slot at native size, "JESSIE" on the scene frame's card included, and "Jessie unsent a photo." (76 px). Stills at x2 and x3:
  `test/scripts/jessie_stills.py` (test/shots/jessie_*).
- **The boys' swaps** (her.md §5, live data grepped):
  | Swap | Here |
  |---|---|
  | Tuesday 20:00, Billy "no curfew tonight. play till you drop lol" | done: "no early night tonight. play till you drop lol" |
  | Lance away, "he's gone quiet. she's winning." | done: "he's gone quiet. good for him." (party-lines.md, regenerated) |
  | Lance away again, "she's persistent. so are you." | done: "she misses you. so do i. a bit." |
  | Week one's end, Mike "tell her its a work trip" -> Lance "take her out saturday. then we raid." | already done another way (0.217.1, "dutch probably already thinking of new excuses"); Lance's line not added: it would be a fourth bubble (flagged) |
  | Tuesday 20:00, Mike "hold your door open longer..." (cut) | already gone |
  | The replay's chat, Mike "tab out BEFORE she opens the door this time" | not found (the replay's Mike line is "she pulled the plug? mid-raid??") |
- **Guardrail flags** (listed, not rewritten): Billy's "afk 5 min. real life aggro." when she comes to the door (her as an enemy,
  if only a gamer's word); Lance's Saturday "she's bored. you're the entertainment.".
- New `test/jessie.ts`: no string literal in `src/` uses "Babe" or "BABE" as her name or label (her own lines to him and his
  "Coming, babe" allowed). The party-lines check: 0 failures. Sims byte for byte the same. Tests renamed with her.

## 0.230.0 (2026-12-09)

Her lines that didn't fit the answer table or the guardrails, rewritten, and every answer in the playtest log (#328, #327). Pawel decided: rewrite them with my own
judgement; his own pass comes later. Text only.

- **The chat:** "Pizza again?" -> "Pizza, I guess" (meh, no jab at her); "You snore?" -> "Why do you think I stay up?" (a rude
  pill that is rude, on him); "They always die" -> "Plants do not drop loot" (the joke on him, not her plants).
- **The lean-in:** "Is that my shirt?" -> "Later. I am mid-fight." (rude reads rude); "You were gone?" -> "Sure, a bit." (meh
  no ruder than rude); "Five more minutes, I promise." -> "Soon. Keep it warm for me." (no promise she would never collect). Its
  guild chat: "selling: girlfriend patience potions, 5g" -> "selling: excuses, 5g. bulk price for Dutch"; "bro is AFK, his girl
  is in the way" -> "bro is AFK. good for him".
- **The lap sit:** "It is pretend gold, babe." -> "Shh. I am counting it." (no talking down to her).
- **The first night's turn:** "Can't. The Q4 report's due." -> "Can't. The quarterly report's due." (the player never reads
  "Q4"; the rest of the rename is the Jessie batch's).
- #327 closes: no player text says "Patience" any more (her panel's tooltip key keeps the code name; Lance's "out of mana. and
  patience" is his own).
- **The playtest log** gains `answer` {where: aside, chat, lapsit or lean; k: sweet, meh, rude or silent; hot: a boss winding up or a
  legendary on the floor}, so the playtests show whether rude becomes the default in hard fights (Pawel 2026-12-09: keep
  `RUDE_DELAY_SEC` at 30 s and judge it after the playtests).
- Sims byte for byte the same as 0.229.0.

## 0.229.0 (2026-12-09)

Her answers, part 4 of 4: promises and her memory of rude answers (#326; `claude/loot-night-her-asides.md` §4 and §4b).

- **Promises** (`systems/promises.ts`): a sweet answer tagged in the pool is a debt she collects. `bed` (her walk-by's "Ten
  minutes, promise"): she checks `PROMISE_BED_MIN` 10 game minutes later; still up, "Ten minutes, you said." and Mood -8 for the
  player (`PROMISE_BROKEN_MOOD`); one a night. `later`: her next visit is a chat. `tea`: her next visit is a tea run, the snack
  run with a mug ("Your tea."), Take the tea for Tiredness -`TEA_TIRED` 3 (my call: one point of sleep debt's worth). One `later`
  or `tea` waits at a time; a new one replaces it.
- **Her memory** (§4b, the design chat's call): the save keeps `herWeek`, this week's rude answers (asides, chats, the lap sit,
  the lean-in; silence is not rude) and bed promises kept (Sleep before she checked) and broken (she checked, or the night
  ended another way, with no Mood then). A new week starts them again. Nothing reads them yet (her evening lines, the next
  batch); no numbers change with them.
- **Seeded sims.** Monday byte for byte the same. Tuesday and Wednesday against 0.228.0: only seed 1 moved (a `later` promise
  brought an extra chat: Goodwill 56 -> 76 by Wednesday, depth 10 -> 8). Over the four versions against 0.225.0: Mood (code
  sign, + is worse) summed 582 -> 590, stars 18 -> 17, depth 72 -> 65, catches 23 -> 23; the 3-night run Mood 1 -> 1, stars
  3 -> 3, depth 10 -> 8. The good bot answered rude 2 times in 65 answers by Wednesday (3%), both during a boss wind-up.
- **Tests.** `test/answers.ts` covers each promise kept and broken, the tea run, the week's counts in every place, silence not
  counted, a new week, and the counts in the save. `test/walkby.ts` expects her question at the door.

## 0.228.0 (2026-12-09)

Her answers, part 3 of 4: her asides (#325; `claude/loot-night-her-asides.md` §3).

- **When she asks** (`systems/asides.ts`): from Tuesday (the week's new `quip` key), after she believed the screen on a peek,
  when you sit idle in Excel during it, and at the sealed door, each a `QUIP_CHANCE` 0.2 roll; always on her good-night walk-by.
  At most `QUIP_MAX_PER_NIGHT` 2 a night (the walk-by not counted), never right after a chat visit, never on a chat, lap sit,
  snack run, cuddle, tease, come to bed, a lean, a fakeout or a caught visit. Monday has none.
- **While she asks** (`QUIP_SEC` 4): she stays in the doorway, so the game on screen is a catch (not on the walk-by, answered
  from the game); being busy in Excel doesn't hurry her. An answer is the table's; her bar running out is silence, then she goes.
  The walk-by's old toast question ("Don't stay up too late.") is the aside now; "Want tea? No? Okay." left the peek's lines
  (it is in the pool).
- **Her window** for the aside, the chat and the lap sit: the label, the seconds or the instruction, her line, her bar, three
  pills stacked full width with what each costs you under it ("she stays a bit", "a promise", "she leaves", "leaves you alone";
  no Mood number), growing up from above her stats; her reaction after an answer. The headset: "...?", no pills, "Headset on. (H)".
  His face: grin, flat, smirk.
- **Teaching:** the Pointer `quip` ("She asked" / "Answer her. Under each reply: what it costs you.") on the pills the first time;
  its record in How to play. The chat's Lesson already said only "How you answer moves her mood".
- **Seeded sims.** Monday byte for byte the same. Tuesday and Wednesday against 0.226.0: only seed 1 had asides (the rolls missed
  on seeds 2 and 3 in two nights); its Wednesday Mood (code sign) 0 -> 3, depth 8 -> 10, one rude answer (a boss wind-up). The
  idle bot unchanged (never in Excel when she checks, so no believed peeks). Against 0.225.0 over 0.226.0 to 0.228.0: Mood summed
  582 -> 594, stars 18 -> 17, depth 72 -> 67, catches 23 -> 23; the good bot answered rude 3 times in 61 answers (5%).
- **Tests.** `test/answers.ts` covers the asides (each row, the catch, the headset view, the caps, the idle and seal contexts, the
  walk-by from the game, Monday none). New browser check `test/herasides.py` (a real click on a pill; the headset and H; the chat's
  second lines; stills `test/shots/herasides_*`). `test/lib/headless.ts`: stubs for a rule test that imports a view.

## 0.227.0 (2026-12-09)

Her answers, part 2 of 4: her asides' pool (#324; `claude/loot-night-her-asides.md` §5).

- **`HER_ASKS`** (`data/content.ts`): the pool exactly as written for Jessie (12 peek, 3 idle, 2 seal, 3 walk-by), each answer
  26 characters or fewer, the promise tags on the sweet answers (`tea`, `later`, `bed`). Nothing shows it yet: the asides come in
  0.228.0.
- **The decks** (`systems/herasks.ts`, `herBank` in `ui/prefs.ts`): one per context, kept in the player's prefs, so no question
  repeats until its context's deck is spent, across nights and new games. Their own generator: never `Math.random` (the seeded
  nights) and never the party's or the town's. In the browser it starts from the clock; headless, from a fixed number, so a
  seeded night replays exactly (the question decides its promise).
- **Line checks** (Pawel's to decide, nothing rewritten): the chat's, the lean-in's, the lap sit's and the guild chat's lines
  against the new trades and the guardrails; the list is in `docs/design/her-asides.md`, As built.
- New `test/herasks.ts`. Sims byte for byte the same as 0.226.0 (nothing reads the pool yet).

## 0.226.0 (2026-12-09)

Her answers, part 1 of 4: one answer table for every answer to her (#323; spec `claude/loot-night-her-asides.md` §2, copied to
`docs/design/her-asides.md`).

Pawel decided (2026-12-07): when she asks, you can answer; one answer table for asides, chat visits and the lap sit; no free
answer. (2026-12-09): the lean-in (`lap.ts`, which the doc did not name) uses the table too, keeping its Goodwill for 2 or more
sweet answers and its calm after.

- **The table** (`systems/answers.ts`, numbers in `tuning.ts`, *start*): sweet Mood +3 for the player (`ANSWER_SWEET_MOOD` -3) and
  her reaction holds `ANSWER_STAY_SEC` 3 s before she goes or asks again; meh Mood +1 and the next after `ANSWER_NEXT_SEC` 0.6 s;
  rude Mood -4, a run of questions ends, her next visit comes `RUDE_DELAY_SEC` 30 s later; silence Mood -4 and nothing gained.
  Each answer's reaction ("Hehe. Okay.", "Mhm.", "Wow. Okay.", "...Okay then.") shows in her window and the feed with its Mood.
- **The chat**: no more whole-visit scoring or 2-rude end; one rude ends it; Goodwill `GOODWILL_CHAT` for 2 or more sweet. The
  headset no longer ends it on the spot ("Are you even listening?", Mood -10, gone): she is muffled ("...?", no pills, "Headset
  on. (H)") and each question left unanswered is silence. Her sweet stay keeps her in the doorway, so the game on screen then
  is a catch. Removed: `CHAT_PASS_MOOD`, `CHAT_MEH_MOOD`, `CHAT_BAD_MOOD`, `CHAT_HEADSET_MOOD`.
- **The lap sit**: the same table; a rude answer gets her up; the mouse grab stays (an ignored question is silence and she takes
  your mouse; ignoring "My turn!" too is silence again); Goodwill as the chat.
- **The lean-in**: the same table; a rude answer ends it and adds `RUDE_DELAY_SEC` to its `LAP_CALM_SEC`; Goodwill `GOODWILL_LAP`
  for 2 or more sweet. Removed: `LAP_HAPPY_MOOD`, `LAP_RUDE_MOOD`, `LAP_SULK_MOOD`. Its two toasts no longer say "Patience" (#327).
- **The good bot** (`test/sim.ts`) answers after 0.6 to 1.5 s on its own dice: rude when a boss winds up or a legendary holds on
  the floor, sweet otherwise. The idle bot never answers. The sim's summary gains `answers` (only when there were any).
- **Seeded sims.** Monday (good and idle, seeds 1 to 3) byte for byte the same. Tuesday and Wednesday (good and idle, seeds 1
  to 3; before -> after): Mood (code sign) summed 582 -> 591, stars 18 -> 17, depth 72 -> 65, catches 23 -> 23. The idle bot is
  unchanged (it never answers and ignores no chat it is in). The good bot answered rude 2 times in 58 answers by Wednesday (3%),
  both on seed 2 during a boss wind-up, each ending a chat with no Goodwill; with fewer, longer visits it ended Wednesday with
  Goodwill 59, 43, 63 (was 93, 85, 62). Seed 3's Tuesday depth 6 -> 2 is the careful bot banking at floor 1 ten times in a row
  after the run diverged (its bag-nearly-full rule), not the table.
- **Tests.** New `test/answers.ts` (each row in a chat and the lean-in, one rude ending a chat with no silence cost, the delay,
  the headset's three silences, the catch during her stay). `test/lapsit.ts` follows the table.

## 0.225.0 (2026-12-09)

The cuddle break redesigned: the window in the scene frame's look, a new board, and the picture of the two of them on the couch
with four faces (#322; spec `claude/loot-night-cuddle-window.md`, which replaces grid doc 7g's look).

Pawel decided: the cuddle break shows the two of them on the couch, her head leaning into him, with four faces (AI placeholders,
playtests only, he repaints them); the window and its board are redesigned in the scene frame's look because the old one was plain.

- **The screen.** The right screen shows the picture at 1x (492 x 360) instead of the battle dimmed to 42%. The window moves to the
  right screen's 8, 150 (bottom left, over his hoodie); her face ends at row 149 and the window's frame starts at 150, so it is
  never under it (`test/cuddlewin.py` finds her face as the pixels the four pictures change and checks it).
- **The window** (268 x 204, her 16 colours only): the scene frame's frame and studs (`sfFrame`, so it matches the opener), a plum
  body with a quiet heart lattice, the rose name tab, the purple header ("CUDDLE BREAK" in Jersey 10, the hint in Tiny5, a crimson
  close box with a cream cross drawn as pixels), a sunk board, the heart (lilac stitches ahead, a 2 px rose track with an ink edge
  and a cream shine behind), warmth filling the heart from the bottom, her breath in a ring of 11 with a halo at 14 and floating
  hearts, too fast in crimson with its little box, the hand, the purple footer with the bar and the 60% mark. No glyph needed baking.
- **Her face**: a smile on opening and off her breath, eyes closed on it, annoyed while too fast and on pulling away, sleepy on a
  pass, a smile after a fail. Hard cuts, each held at least `CUDDLE_FACE_HOLD_SEC` 0.3 s. After the end the window stays frozen with
  her last face for `CUDDLE_OUTRO_SEC` 1.6 s (her visit's own linger), nothing to click; then the game is back.
- **Placeholders.** `cuddle_smile`, `cuddle_eyes_closed`, `cuddle_annoyed`, `cuddle_sleepy` in `PLACEHOLDER_ART` with a fallback and in
  `AI_PLACEHOLDERS` (18 now). The release build carries none of them and shows the new window over the dimmed battle; the guard
  refuses it if any one's bytes get in. The picture shows only when all four are in, so a half-redrawn set never mixes. The old
  code-drawn close-up in the window's corner (#87) is removed.
- **No rule change.** The heart keeps the build's curve at half scale (144 x 108 on the grid), so the catch radius (17 px on the grid)
  and "too fast" (450 px/s) are exactly as before; only the heart's centre moved, with the mapping. Seeded sims (good and idle,
  seeds 1 to 3, a 3-night run) byte for byte the same as 0.224.0.
- **Tests.** New `test/cuddlewin.py` (and `release`). `test/herwin.py` and `test/placeholder.ts` follow the new spot and counts.

## 0.224.0 (2026-12-09)

The morning's star polaroids: a caption that states the effect, and a picture for each earned star (#321).

Pawel decided:
- The Breakfast polaroid's caption states the effect: "Breakfast" left, "Sleep debt -1" right, replacing "in your shirt".
- Three placeholder pictures, one per star reward (Breakfast for Sweet, Trust for Unseen, a chest for Deep), made outside the game
  as AI direction tests. Playtests only, never shipped, Pawel repaints them (the scene frame's exception, 2026-12-08).
- The pictures use their own colours, 24 per picture, taken from the picture itself, not her 16 and not Moonwell (approved after
  comparing four palettes; picture colours stay inside the picture, like the Goblin Fuel can and the sponsor badge).

The design chat's calls, built as written: Unseen "Trust" / "Goodwill +20"; Deep "Chest" / "1 item"; "Sleep debt" (the summary's
own term); "Sleep debt 0" when the night left no debt to take, and the polaroid still shows.

- **Captions** come from `morningView().polas` (one entry per earned star, from the game's numbers in `tuning.ts`). Sweet's right
  text reads the debt the night left (`results.debtAfter`, which is before the reward), so it says 0 when there was none.
- **Pictures:** `star_breakfast`, `star_trust`, `star_chest` (100 x 66, the fitted PNGs as attached, not resampled) in
  `assets/scenes/placeholder/`, listed in `PLACEHOLDER_ART` with a `fallback` and in `AI_PLACEHOLDERS` (14 now). `tools/art/fit_polaroids.py`
  (Pawel's script) is kept for refits; the AI originals are not in the repo. The renderer draws them over the index frame in their
  own colours at compose time, 1:1 (the same way the morning CG is), so no palette slot gained a colour; a picture of another size
  is not drawn. Without its own picture Sweet shows the code-drawn Breakfast photo (its caption now the new one); Trust and Deep draw
  no polaroid (the summary still lists the reward). The release build carries none of the three.
- **Layout** (my call, flagged: the old code only ever drew Breakfast, under the summary). With the summary on the right the first
  earned photo is under it, where Breakfast always was, and the others sit beside it toward the picture, above the caption strip,
  Sweet, Unseen, Deep outward. On the red morning (summary on the left; Sweet never pays there) they sit in a row beside the summary.
  (The old code could not meet this: Sweet needs Mood under red, so it never pays on a red morning. A red morning with Deep and
  Unseen shows two photos in a row beside the summary, clear of her face.)
- **Tests.** New `test/starpola.ts` (captions, the debt 0 case, only earned stars, every caption fits the 100 px strip, "+" and "-"
  are in the atlas) and `test/starpola.py` (each picture has at most 24 colours; a picture only for an earned star, 1:1; nothing
  outside the picture rectangles gets a new colour; the real morning at x2 is the PNG nearest-neighbour; the x3 contact sheet,
  `test/shots/starpola_x3.png`). `test/placeholder.ts` counts the three (11 with a fallback, 14 AI placeholders).
- **Sims:** non-gameplay; the seeded sims (good and idle, seeds 1 to 3, a 3-night run) are byte for byte the same as 0.223.1.

## 0.223.1 (2026-12-09)

Front and back, closing the balance gap (#318). Pawel decided: keep the bonuses as they are and make enemies hit harder. He also
picked new names for the three that clashed with tree names, and kept the rest as built.

- **Enemies.** Two new numbers: `ENEMY_ATK_MULT` 1.15 (every enemy's attack: packs, lone enemies, a boss's normal hits; not a
  Smash or EXECUTE, which are a share of max HP) and `ENEMY_HP_MULT` 1.1 (every enemy's HP but the Gaoler's, whose HP comes from
  his kill time). The HP is my call on top of "hit harder": harder hits alone left fights about 20% shorter than 0.222.0.
- **How they were picked.** The scoreboard is too noisy for a 5% target: two runs of the same 0.222.0 build gave careful-bot wipes
  of 0.07 and 0.74 a night. Three instruments, against 0.222.0:
  - the Gaoler harness (`test/gaoler.ts`, floors 1 to 4 then the boss, 100 runs a row): a fully geared bot that answers his Smash
    wins on its first try 44% (was 40%) and reaches him 87% (85%); a half-geared one 6% (2%) and 65% (62%). This is what decided
    the numbers: attack x1.3 and HP x1.2 (the first pick) took the half-geared bot's reach to 35%.
  - the scoreboard's combat rows with 12 good bots: an encounter 9.0 s (8.2), careful wipes 0.15 (0.74), greedy 1.36 (1.21), a
    boss fight 47.6 s (47); the Gaoler on attempt 1 (2) on this run.
  - the fight bench (`test/scripts/zonebench.ts`, no gear): clear time x1.00, wipes 23 (78). It has no gear, so it overrates
    Stand fast; read it for clear time only.
  - Seeded sims (good and idle, seeds 1 to 3, a 3-night run): wipes 16 to 12, depth reached 25 to 36 summed.
- **Names** (Pawel): Hold the line is now **Stand fast**, Sanctuary **Haven**, Focus **Clarity** (the tree's Hold the Line,
  Sanctuary and Focus keep theirs). Kept as built, by his answers: the zone mark (for the playtests), the bonuses on normal hits
  only, Mentor raising Point blank's upside only.
- **Tests.** `test/goblin.ts` keeps the party alive with Last Stand as well (Haven caps HP at max, so the old 1e9 HP trick no longer
  held at floor 30). `test/gaoler.ts`'s quick pass takes the first seed that reaches him and allows for the Ritual's chant in his
  HP. `test/sim.ts` takes `TOVR` (tuning overrides as JSON), like `test/gaoler.ts`'s `TUNE`.

## 0.223.0 (2026-12-09)

Formation bonuses by zone, front and back (#318; spec `claude/loot-night-formation.md`, which wins over handoff-redesign 1.6
and grid doc 5d). Any swap used to be a loss: home positions cut a hero to 70% outside a narrow band, and a swap only moved
the same four neighbour auras to someone else. Now spots 1 and 2 are the front, 3 and 4 the back, and each hero has one bonus
per zone, so every order does something different.

- **Rules.** Gone: home positions, `OUT_OF_POSITION_MULT`, the four neighbour auras (`AURA_*`, `aurasOn`, `auraTaken`,
  `auraCrit`, `auraCd`, `auraRegen`). New (`ZONE_*` in tuning, the spec's start values unchanged): Hold the line and Rearguard
  (Knight), Cutthroat and Lookout (Rogue), Point blank and Focus (Mage), Martyr and Sanctuary (Priest). Hook and Shove flip
  zones and the bonuses in the same frame. A downed hero gives none. The four aura nodes (Shield Brother, Sly, Mentor, Halo)
  now make both of that hero's bonuses 50% stronger.
- **What he sees.** The hero card (battle hover and the party card) shows his two bonuses with their real values, the active
  one with the moss +, the other dimmer, then "Spot 2 of 4."; no line names another hero. The skill bar loses the aura glyphs
  and the crimson x0.7 tab; each portrait gets a zone mark (a bone chevron on a void plate, right at the front, left at the
  back, grey when down) that flashes pale for 0.3 s on a zone change, while the new bonus's name floats over him in moss.
- **Teaching.** The `outpos` Lesson and its watcher are gone; a Pointer `zone` comes the first time a hero changes zone, at his
  mark: "{hero} moved to the {zone}. His bonus changed. Hover him to read it."
- **The sim bot** still puts the line back after a Hook, now when a hero is in the other zone from his default (was: out of
  his home positions). After a Shove inside the front it leaves the line alone, as before.
- **Balance, not met: the default order is much stronger than 0.219.0** (the target was within 5%). The old auras were worth
  almost nothing: a controlled bench (`test/scripts/zonebench.ts`: 60 seeded fights at each of 7 floor and level pairs, the
  default order, skills on cooldown, enemies scaled to a geared party's fight length) gives 82 wipes of 420 with every aura at
  zero and 78 with them. With the spec's numbers: clear time x0.91 and 5 wipes (was 78); the lowest party HP 0.87 (was 0.68).
  One at a time: Hold the line 25% alone takes wipes from 78 to 24, Focus 10% to 53, Cutthroat 25% clears 4% faster and
  changes no wipes, Sanctuary 0.5% does almost nothing. Even every value at 20% of the spec leaves 57 wipes. Scoreboard
  (`test/targets.py` against 0.222.0, which had the same combat as 0.219.0): 22 pass before and after; newly failing A2 (stay
  to dawn 17.3 to 15.5 min), B5 (longest run with no build 1 to 2 nights), B8 (Q4's first promotion 32 to 19 actions), C5
  (careful wipes 0.07 to 0.12 a night, greedy 1.43 to 2.68: the stronger party goes deeper); newly passing A5, C4 (night 1
  runs end at floor 3.4, was 2.7), C8 (a boss fight 46 s, was 38.1), E2; C1 (an encounter) 7.2 to 6.0 s. Seeded sims (good and
  idle, seeds 1 to 3, a 3-night run): wipes 16 to 10, depth reached 25 to 38 summed. **No number was moved**: the values stay the
  spec's until Pawel picks how to close the gap (in the log).
- **Tests.** `test/positions.ts` (every front pair and the bonuses that should and should not be on, the three-hero save, Hook and
  Shove in the same frame, downed, Sanctuary, Martyr never on him or the downed, the cards), `test/tree.ts` (the node x1.5 on
  both values), `test/tutorial.ts` (the `zone` words), new `test/zones.py` (in Chrome: a real drag across zones, the marks, the
  flash, the floats, the Pointer once and banked, the cards; stills at x2 and x3 with `ZK=3`).

## 0.222.0 (2026-12-09)

The week-one cliffhanger's map picture (#317; design chat's brief). Paweł picked a Gemini isometric overland map; it replaces the
code-drawn one of #312. Playtest builds only. Nothing else about the cliffhanger changes (when it shows, the card, the click wait,
the boys, the end card, once per save, the dev panel entry).

- **The picture.** `placeholder/week_one_map.png`, 334 x 232, only Moonwell 32: Ravenhold in the angel's ribs lit and clear, everything
  beyond it under a dark "coming soon" veil, four spots keeping their light (the crypt door, the foundry tunnel, the hive's maw, one
  crimson eye among the far ribs). No text, no icons. Drawn 1:1 by the still component with no second dither (checked pixel for pixel
  at x2 and x3).
- **The pass.** `tools/art/week_one_pass.py` (new) and its source `tools/art/src/week_one_map_src.jpg`. `python3 tools/art/week_one_pass.py
  <src> <out.png> <sheet.png>` reproduces the committed PNG byte for byte (`test/weekmap.py`); needs numpy, scipy and Pillow. It now
  reads the palette from the renderer's `engine.js` like `fakepass.py` (it had the hexes hardcoded); the output is byte for byte
  unchanged.
- **The old generator is deleted** (`tools/stills/week_one_map.py`; git has it): it wrote to the same file and would overwrite the new
  picture if anyone ran it.
- **The release guard.** The picture is now an AI placeholder (`AI_PLACEHOLDERS`, 11): the release is still refused until
  `own/week_one_map.png` exists (it names `week_one_map`), and refused if the picture's bytes are in the bundle.
- **Not as hoped: the card covers the picture's bottom 37 rows** (`STILL_CARD_H`), which hides Ravenhold's lower wall, the gate and the
  two lanterns. Not cropped or edited, as the brief says; the picture is to be redone with that band empty.
- Sims byte for byte the same (nothing in the rules moved).

## 0.221.0 (2026-12-09)

AI placeholder pictures for her two selfies and the towel (#316; the design chat's handoff). Playtest builds only; same rule as the
mornings and caught.

- **The selfies.** `selfie_hoodie.png` replaces the mirror selfie (she wears his hoodie now), `selfie_bed.png` the one under the duvet,
  each the whole photo 180 x 240, 1:1 in the photo window. The bubble crop (74 x 54) starts at x 53, y 38 (hoodie) and x 53, y 68 (bed)
  (`SELFIE_ART`, `data/sceneArt.ts`). Unchanged: the 60 s, "Babe unsent a photo.", Goodwill +5, the window, the close box. Every jersey
  variant (`jersey:fury`, `:cathoodie`, `:pjset`) shows the hoodie picture, so her gifts do not show in it while the picture is in.
- **The towel.** While you bring her a towel the right screen shows `towel.png` 1:1 (492 x 360) in place of the dimmed screen, the away
  card on top, moved to the left of the screen (x 8, was 160) so she is fully visible (Paweł); the wine's away keeps the dimmed screen
  and the card where it was. The right screen's chair is not drawn over the picture (it would sit
  on her hand); the webcam's empty chair is unchanged. Decoration only: no timer, Goodwill or Mood change.
- **The away card's "back early" hint** moved inside the card (a hairline, then "Close box: back early" in the card's grey, the card 10 px taller)
  so it reads over any picture; every away card has it, wine and charge included (Paweł: redesign it, in the game's style).
- **Placeholder rules.** Listed in `PLACEHOLDER_ART` with a `fallback` and in `AI_PLACEHOLDERS`: a playtest build carries them (the title
  says "placeholder art"); the release does not wait for their `own/` files, shows the code-drawn selfies and the dimmed screen, and is
  refused if their bytes are in it (`test/placeholder.ts` now 10 AI placeholders, 8 with a fallback). Paweł's `own/` files win.
- **Tests.** `test/photoart.py` (new): the bubble crop and the window equal the pictures pixel for pixel, the right screen equals the
  towel outside the card, and `python3 test/photoart.py release` builds a release and checks the fallback art. Sims byte for byte the same.

## 0.220.0 (2026-12-09)

The launch shorter, with skips (#315; `claude/loot-night-launch-skip.md`, which wins over aoj-world §7 and §7b and the 0.104.0
fast boot for the launch). The first boot is the first thing a tester sits through.

- **A rate per stage** (`launchRate`, `LAUNCH_STAGES`, `LAUNCH_RATE` in tuning): the desktop 1.6x, the DOS boot 2x, Halsky Labs,
  Procrastination and the title 1x, the login to the Log in press 1.5x (faster typing), then the load in `LAUNCH_FAST_SEC` (2 s) on
  every night, the first boot included. Measured in Chrome, no input: desktop 1.8, engine 1.5, publisher 4.5, developer 6.3, title 8.1,
  login 3.6, load 2.2 s; **the town at 27.9 s** (was 40). Later nights: the town 5.7 s after the login fades in (was 7.4).
- **Skips:** a click anywhere on the screen or Space (`launchPress`). A new player: Halsky Labs to Procrastination, Procrastination to the
  title, the title to the login; the desktop, the DOS boot, the login and the load ignore it. A player who has seen the launch (the
  settings' `launch`, rev 1, set when T first reaches the login): any stage before the login goes to it. Never in a stage's first
  0.35 s, never on a key repeat; Enter adds nothing, Esc still pauses; no label. It lands with a 0.2 s 8 x 8 Bayer dissolve from the
  last frame. Clicked through 1 s into each: the town at 12.7 s; a seen launch clicked at once: about 6 s.
- **Sound:** a skip stops what sounds and fires nothing it jumped over; the theme and the rain pick up at the new T, faded in over
  0.5 s. Above 1x the theme no longer resyncs to T (at 1.5x the 0.1 s rule would restart it about five times a second) and fades out
  over the load, every night, so its last chord no longer lands with the town.
- **The chat by stage** (`CHAT_LAUNCH_STAGE` replaces `CHAT_LAUNCH_AT`): six bubbles, each's dots a set real time into its stage, no two
  within 1.6 s (1.8, 3.6, 6.5, 10.1, 23.9, 27.9 s with no skip); a skip drops the jumped stages' bubbles not yet landed, half-typed ones
  too. Mike's DOS-boot line is now "launching. never skipping this intro"; cut: Billy's patch notes, Lance's healer nerf, Billy's night
  spawns. Later nights (`CHAT_LOGIN_LAND`): the dots start at the login's fade in, the three land 1.6, 3.6 and 5.6 real s in.
- The pointer's hourglass now shows in the load only (it showed whenever the clock ran fast).
- Gameplay untouched: seeded sims (good and idle, seeds 1 to 3, a 3-night run) byte for byte the same. `npm test` 65 of 65
  (`test/launch.ts` rewritten for the rates, the chat by stage and the skips; `test/say.ts`, `test/week.ts` for the cut line).
  `test/launch.py` adds the skips with the real mouse and Space at every stage at 0.1 and 1 s, a held Space, nothing from a skipped
  stretch firing, the seen flag and a seen launch's click in the desktop; it passes (its "every sound decoded" check passes again).
  `test/hold.py` and `test/week.py` updated for the shorter times. Review media: `test/scripts/launch_review.py`.

## 0.219.0 (2026-12-09)

Act 3, the Iron Saint (Issue E, #314; `claude/loot-night-biomes.md` section 5). Built in one go with 0.218.0 (they share the renderer file and the
rules plumbing), so both entries ship as this one build.

- **Iron Saint set** for floors 11 to 15 (16 and deeper keep the iron look): hull plates, ribs, organ pipes with crimson vents, tracery,
  the great eye (the room's light, behind the mob) and a tear in the hull with the moon; stone darks and crimson only. Code-drawn
  placeholder (`render/page/biomes.js`), own boss vault on floor 15 (the Inquisitor's hall: two eyes, two judgment seats under broken halos;
  the Gaoler at floor 20 stands in it too).
- **Hollows on 11 to 15 are bare frames** (stats unchanged); the Guardian keeps his shield; their corpses use the Revenant heap.
- **`inquisitor_dead`** (JUDGMENT PASSED / He kept the way down. / Other angels fell. Not all are dead.): once per save after his first kill,
  before the floor map; the card waits for a click. Placeholder picture by `tools/stills/boss_stills.py`, listed in `config/placeholders.ts`
  (the release build now waits for its own/ picture). No still on entering act 3. Dev panel: "Inquisitor dies".
- No balance or pacing change; seeded sims (good and idle, seeds 1 to 3, a 3-night run) byte for byte the same, `npm test` 65 of 65,
  monkey 0 errors. Pacing (C3) is not part of this.

## 0.218.0 (2026-12-09)

Act 2, the Ossuary, and the premise still at floor 6 (Issue D, #313; `claude/loot-night-biomes.md` sections 3 and 4).

- **Ossuary set** for floors 6 to 10 (the HUD says "Ossuary"): umber walls of skulls and long bones, a jewelled saint, a chandelier of bones;
  front and back parallax like the crypt's; own boss vault on floor 10 (a bronze bell hung over a bone hall). Code-drawn placeholder.
  `actOf`, `tilesetOf`, `placeOf` in `data/floorNames.ts` (the act is the floor's block of five).
- **W7, `the_fall` plays at the first descent to floor 6**, in the dark beat between the path pick and the floor fading in (the descent is held
  at the stair); a run that starts at floor 6 or deeper from the picker holds at the door. Once per save; `parked` is off in
  `config/placeholders.ts` (the release build now asks for its own/ picture).
- **`bellringer_dead`** (THE BELL FALLS SILENT / Under the bones, iron. / Something inside it is awake.): once per save after his first kill,
  before the floor map; the card waits for a click. Dev panel: "Bellringer dies".
- Bots (the sims) never play the three stills (`botSkips`), so the sims are byte for byte the same (a build decision, flagged). Rules tests in
  `test/stills.ts`, the browser run in `test/stillsplay.py`, the looks in `test/biomes.py`.

## 0.217.2 (2026-12-09)

The boys never advise on a girlfriend (#311; Paweł approved the four rewrites). They may tease his schemes; they never tell him how to
handle her. Text only:

- `voice.ts` Monday: "and careful with her tonight, they mostly come at night" is now "night spawns are the worst. all of them".
- `voice.ts` Friday: "if she texts 'come to bed' it's a trap. or is it" is now "friday. dutch is on thin ice. again".
- `voice.ts` Saturday: "siege night. does she know it's siege night?" is now "siege night. dutch has no plan. as usual".
- `boys.ts` cleanTab: "it's all in the reflexes" is now "spreadsheets. very convincing, dutch".

The borderline lines listed on #311 (Lance's "your mic is on. we hear her tv.", the party's cover lines) are left as they were. Party
lines check 0 failures (the pool is unchanged), sims byte for byte the same, `npm test` 65 of 65 (`test/week.ts` now looks for the new Monday line).

## 0.217.1 (2026-12-09)

Week-one cliffhanger, third bubble reworded (Paweł's request on #312). Mike's last line is now "dutch probably already thinking of
new excuses" (was "dutch already practicing his q4 face"). Text only (`data/voice.ts` `WEEK_ONE_CHAT`, `docs/design/night.md`); it wraps
to three lines in the phone's bubble and fits. Sims byte for byte the same, `npm test` and `test/cliff.py` pass.

## 0.217.0 (2026-12-09)

The week-one cliffhanger (#312; `claude/loot-night-biomes.md` section 1). Once per save, after the first Sunday is passed (whatever
the stars or the floor), the morning's button, now Continue, plays Age of Judgment's own news instead of starting the repeat week:

- **The map**, a still through the still component (`STILLS.week_one_map`): Ravenhold in the angel's ribs, the cathedral ringed as
  cleared, three dark sites beyond the walls (a cold glow under snow; smoke and a forge light; a green glow in a marsh). One line,
  "Beyond Ravenhold. Next week.", waiting for a click. No names, icons, elements or mechanics. A code-drawn placeholder
  (`tools/stills/week_one_map.py`), registered with the release guard.
- **The boys**: Mike, Billy, Mike, three bubbles over the morning after their typing dots (`WEEK_ONE_CHAT`; they tease, never advise).
- **The end card** in the results' look, "End of week one." and Continue, to the title. No question, rating or prompt anywhere.
- **The stop**: in a playtest build the title then says "Week two is coming." and no press goes on. The dev server carries on; the dev
  panel has "Carry on past the week-one stop" and a "Week-one map" button.
- An unplugged Sunday does not show it; its passed replay does; a second passed Sunday never does (`S.g.weekOne`, saved). The playtest
  log has `cliff` shown and end (night 6, the Sunday's clock).
- New `systems/cliff.ts`, `render/page/cliff.js`, `render/cliffView.ts`, `T.CLIFF`; the still card can be one centred line; the
  phone's chat screen can drop its Let's go button. `test/cliff.ts` (rules) and `test/cliff.py` (the flow, stills in `test/shots/cliff_*.png`).
  `test/morning.py` starts on Thursday so its unplugged step still comes before the first passed Sunday.
- Gameplay: no night's rules change; the seeded sims (good and idle, seeds 1 to 3, a 3-night run) are byte for byte the same.

## 0.216.0 (2026-12-09)

Week-one depth report (#310). Test only: no gameplay, no tuning.

- `test/sim.ts` prints one `DEPTH` line a night with `DEPTH=1` (deepest floor, best checkpoint, and the night and attempt each
  boss was first met and first killed, read from the playtest log's boss events). The default output is unchanged.
- New `test/scripts/depth.py [nights] [seeds] [--out file]`: both bots (good, and the scoreboard's distracted one), seeds 1 to 3,
  seven nights. The table is on the Issue.
- Seeded sims (good and idle, seeds 1 to 3, a 3-night run) byte for byte the same.

## 0.215.1 (2026-12-09)

The town portal's sounds retuned (#309): more pleasant and pronounced. All six cues are now in D minor: a rising two-voice
glide with a low D under it and a bright chord at the top, a soft low pad for the dark, a pad and a bell run for the portal
opening, one chime a step higher for each hero (with his boot), a falling glass run and a soft deep thump for the close.
About 3 dB louder on the capture. Still synthesised placeholders. Sound only: sims unchanged.

## 0.215.0 (2026-12-09)

The town portal is a teleport home (#309; docs/design/town-portal.md).

- **What it does:** the Town portal on the floor map no longer cuts to Ravenhold. A teleport sound, the map dithers to
  black, a dark beat (the run banks and saves here, 0.7 s), Ravenhold fades in with an upright violet portal in the square
  in front of the saint, the three friends step out one by one (rank 1 first), the portal closes in a flash, the run card
  shows, and 2.5 s after the last one is out they walk slowly home to the cathedral's steps.
- **Rules:** the battle area and side panel answer nothing for the first 1.9 s; Tab, the phone, the desk and her panel always
  do. The walk blocks nothing: shops and plots open as usual; only the cathedral click ends it. A reload, the night's end or
  a still mid-sequence keeps the run (banked) and never replays it; the walk is never saved. Banking is unchanged.
- **How:** `systems/townportal.ts` (the clock in game seconds, so the sound cues stay in step), `TP_*` in `tuning.ts`, the
  portal and the friends' come-out and walk in `render/page/isoframe.js`, `sfx.tp` in `ui/audio.ts`, the music out and in.
- **Flags:** three friends come out (Dutch has no figure in town), so the timeline is the spec's with three; the run card
  stays until clicked (as since #225), not 2 s; bots call the arrival directly, so the sims are byte for byte unchanged.
- **Tests:** `test/townportal.ts` (rules), `test/townportal.py` (the browser: lock, Tab, the walk, the cathedral, the save).

## 0.214.0 (2026-12-09)

A click on a still could do nothing, about one in four times (#301).

- **The bug:** a still's click area was built with the renderer's current width and height, read before the still sets
  the battle area's size. Whichever frame drew last decided it: after the side panel drew, the area was the panel's
  140 x 232, so a click on the right 194 px of the battle area (the middle of the screen, where players click) hit
  nothing. The next frame might be right, so the next click worked. Same in the Gaoler's thrown-out still
  (`fallenSkippableHit`). Both now use the battle area's own 334 x 232.
- **Found by:** a 24-click loop on `the_fall` (dev hook): 7 lost before, 0 after. It also explains the three
  `stillsplay.py` failures of #301 (the_fall's click, seen, the cathedral click), which now pass.
- **Test:** `test/stillsplay.py` asserts the area is 334 x 232 in every frame.
- **Drawing only:** seeded sims byte for byte the same.

## 0.213.0 (2026-12-09)

Taking gold no longer closes the `loot` Lesson (#306), the party card's level steps aside for a 3-digit power (#305),
and two stale browser tests brought up to date (#307).

- **Paweł decided:** only taking the item banks `loot`. Space keeps its order (leftmost first, so gold before the item)
  and stays the slower way; the mouse is the quick one. Dropping the "walks past" line from the Lesson text was
  accepted ("gold is plenty").
- **#306:** `takeGold` no longer calls `tutDid('loot')`. The first drop waits (0.211.0), so a Space press that takes the
  gold leaves the Lesson and the blink up and the next press takes the item. `test/tutorial.ts` covers both sides.
- **Text:** `loot` now reads "Click it, or press [Space]." (the party no longer walks past the first drop).
- **#305:** the party card says "L1" instead of "Lv1", and the level is left off when it would touch the ◆ power
  (a 3-digit power with a 2-digit level, a 4-digit power). Drawing only.
- **#307:** `test/tutmonday.py` closes the "Let's go" card (the opener), ignores the hint stage's log entries and treats
  skills, loot, gear and path as one chain; `test/tutorial.py` banks the text's `buzz` pointer first so the call's
  Lesson is the one up. Test-only.
- **Left open:** `tutmonday.py` still fails "Pointers at most one a minute", a different pair each run (#308).
- **Sims:** good and idle, seeds 1 to 3, byte for byte the same. `npm test` 63 of 63.

## 0.212.0 (2026-12-09)

The ghost hand: gear's hint shows the drag once (#304, H3 of `claude/loot-night-hint-first.md`).

- **Paweł decided** (the spec, approved): dragging onto a hero is the one input a non-gamer can't guess, so at 6 s into
  `gear`'s hint the open gauntlet carries a 50% checkered copy of the item to the right hero's slot over 1.2 s, holds
  0.3 s and fades. Once per Lesson showing; it stops if the player touches the panel. No text.
- **The layer** (spec: the pointer canvas or the panel's renderer, verify which): neither. The pointer canvas holds one
  sprite and follows the real mouse; the panel's renderer covers only the panel. It draws on the callouts' own 640 x 360
  layer (pointer-events none), the gauntlet from the pointer's own sprite data, the item from the panel's own pixels.
- **Tests:** new `test/ghosthand.py` (hands off: the ghost at 6 s, once, the text at 12 s; a press on the panel stops it
  and it doesn't come back). GIFs in `docs/review/hint-first/`. Tutorials only: seeded sims byte for byte the same.
- **My calls, for Paweł's review:**
  - The target: his gear slot when he is the hero picked, else his party card (a drop there equips him too).
  - The fade: a sparser checker (every fourth pixel) for its last half, the hand gone; no alpha.
  - "Touches the panel" = a press on it (pointerdown); moving over it doesn't stop it.
  - Drawn at the callouts' 15 fps, so the drag moves in whole-pixel steps.

## 0.211.0 (2026-12-09)

Hint first, text second: four first-run Lessons open with a gold blink on the thing itself (#302, H1 of
`claude/loot-night-hint-first.md`).

- **Paweł decided:** the RPG is taught by noticing and doing, not by more text. Before `skills`, `loot`, `gear` and
  `path` show their text, the thing blinks gold; done during the blink, the Lesson is banked silently and its text never
  shows. The skills hint waits much longer than 2 s: 8 s of battle time, carried into the next fight.
- **The hint:** a 1 px Moonwell gold outline, 0.5 s on and off, on the Lesson's own target (skill slot 1 and the desk's
  1 key; the first drop; the ▲ item, with the right hero's slot ringed or his portrait glowing; each path card). No crawl,
  chime, mark or arrow. After `HINT_SEC` (*start* 8, 5, 12, 6 s) the Lesson comes in as built.
- **The first drop waits** while `loot` isn't banked (no timer); **the map waits** under `path`'s hint.
- **The overlay** logs each hint, ended at hint, at ghost or at text.
- **Tests:** new `test/hintfirst.py`, a fresh Monday played twice: the doer (every one of the four "at hint", no text)
  and the waiter (first fight cut at 3 s: skills' text at 8 s of battle time in the next fight; the first drop still on
  the floor 5 s into its hint; gear at 12 s, path at 6 s). `test/tutorial.ts` adds the hint rules. Tutorials only: seeded
  sims byte for byte the same; `npm test` 63 of 63. GIF and logs in `docs/review/hint-first/`.
- **Bugs found:** #306 (Space at the `loot` Lesson takes the gold pile and banks it; the item walks off); #307
  (`test/tutorial.py`, `test/tutmonday.py` stale before this).
- **My calls, for Paweł's review:**
  - The spec as written deadlocks for a player who waits: `skills` carries into the next fight, but the first drop holds
    the party and `loot`'s hint waits for `skills`. So when a fight ends before its 8 s while `loot` waits, `skills`' hint
    steps aside with its time kept, `loot` runs, and `skills` picks up in the next fight.
  - The map doesn't wait under the `path` Lesson today (spec mismatch): with the player on screen it never picks for him;
    it picks only after `MAP_AWAY_SEC` away. I added the wait under the hint only; the Lesson is as built.
  - A hint starts, and its text then comes, outside the 20 s spacing (a hint is silent). Only an urgent callout comes
    over a hint, and pauses it.
  - The outlines draw on the callouts' layer (pointer-events none), on the targets the Lesson's arrow finds.
  - The right hero's slot ring is steady during `gear`'s hint (the item's cell is what blinks).

## 0.210.0 (2026-12-08)

The equip payoff: an upgrade put on shows itself (#303, H2 of `claude/loot-night-hint-first.md`).

- **Paweł decided:** equipping an upgrade visibly makes the hero stronger (a non-gamer learns the ▲ by seeing it).
- **An upgrade** (his power goes up): his sprite in the fight flashes gold for 2 frames; his ◆ on the party card and the
  hero strip counts up from the old power to the new over 0.5 s with a green ▲ beside it; the save's first upgrade only,
  a green "+N" rises 12 px over him and fades over 1 s. **A downgrade or a side step:** the number just changes.
- **Checked first:** equipping had no visual before (the `rpg_equip` sound and a LOOT feed line), so nothing to fold into.
- **Tests:** new `test/equipfx.py` (the flash, the count, the "+N" once, nothing on a downgrade, town). Stills and GIFs in
  `docs/review/hint-first/`. Effects only: seeded sims byte for byte the same; `npm test` 63 of 63.
- **My calls, for Paweł's review:**
  - In town (no sprite) his card's portrait gets a 1 px gold frame for 0.2 s instead of 2 frames: 2 frames of a thin frame
    don't read.
  - The first "+N" in town rises over his card.
  - The spec's "moss ▲" is the bag's existing green ▲ (Moonwell g6), not a new colour.
  - On the 33 px party card, his "Lv" steps aside while the ◆ counts (the ▲ didn't fit beside both).
  - The "+N" fades by stepping down the green ramp (palette-exact), not by alpha.

## 0.209.0 (2026-12-08)

Age of Judgment's read panels wait for a click (#300; spec `claude/loot-night-read-panels.md`).

- **Paweł decided:** the Gaoler's death and the thrown-out scene faded too fast after the text showed. Every AOJ panel meant
  to be read waits for a click, shown by a blinking down triangle in its lower right, as old console RPGs did; a 20 s
  timeout moves it on.
- **The ▼:** gold, 7 x 4, 4 px in from the card's bottom right, 0.5 s after the card has risen, blinking 0.5 s. Press 1
  finishes the rise, press 2 reads it (click, Space, Enter); 0.35 s between presses. Esc opens the pause and leaves the card
  up (layer `read-card`, 'pass'). No sound on read (a skip played none).
- **The wait:** 20 s after the ▼, counted only while the RPG is on screen; with Excel up the card stays and its clock stops.
  Seen is saved when it is read. The save's first waiting card shows a dim "click" left of the ▼ after 4 s, once per save.
- **Where:** the still component (gaoler_dead and any later still: a dummy entry waits with no code, tested) and the
  Thrown out card. The fade out starts on the read. The first scene keeps its rule: nothing skips it before the card.
- **His bubbles** in the scene stay timed but hold 2.5 s + 0.06 s a character, one after another; the turnkeys, the dark,
  the still and the card move with them (`thrownBeats`). The cost: the first scene's card now comes at 16.4 s (was 7.6);
  the pooled lines put it at 15.1 to 16.9 s. Later scenes still skip from 2.7 s.
- **The sweep** of every AOJ text panel (read, status, choice) is on #300 for Paweł to approve; nothing else changes yet.
- **Bots** (every headless run) read a card where the old timer ended: seeded sims byte for byte the same; `npm test` 63 of
  63 (`test/thrown.ts` and `test/stills.ts` test the wait as a player). `test/fallen.py` passes with the wait, Excel, Esc
  and Enter. `test/stillsplay.py`: the wait's checks pass; its click checks are flaky from before (#301). GIFs:
  `docs/review/read-panels/` (`test/scripts/read_panels_gifs.py`).

## 0.208.0 (2026-12-08)

The phone's text bubbles, readability (#299; spec `claude/loot-night-phone-bubbles-fix.md` §D).

- **Paweł decided:** the names over the bubbles were plain text with no background and didn't read over the desk and the
  lit screen; while bubbles are up the phone's screen lights only slightly, a hint of the sender's colour, much darker
  than the bubbles; calls and notifications without bubbles keep their full light.
- **Names inside the bubble:** the header row (the 7 px avatar disc and the name in the contact's colour) is the top row
  inside the run's first bubble, on its fill, the text under it. 0.169.0's ink edge on names is gone; nothing is drawn as
  loose text outside a bubble.
- **An outline:** 1 px of the desk's darkest ink round every bubble, tail included. The text rows stay pixel-identical to
  the in-hand thread's bubble.
- **The screen dimmed:** while any bubble is up, plus the 1.5 s tail, the lying phone's screen is the Banners render under
  a fixed ordered dither of black over 90% of it (palette-exact, no flicker) and the desk light is at 10%. Her waiting
  text after the bubbles go, calls (also during a burst), low battery, pointed at and the face-down glow: full strength.
- **Her name:** her pink on her mauve measures 4.99:1 at native res and reads, so no grey strip behind it.
- **Stack rules unchanged:** the same anchor, left-only clamp, max 3, 96 px, timings, buzz, Noise, click and gold chip.
  The rects now include the outline, so the stack's top sits one row lower to clear the taskbar with it.
- **Tests:** `test/textbubbles.py` adds the outline, the name inside the bubble, the dim flag on with a bubble and off for
  a call, the screen darker than every bubble with the sender's violet still in it, a call at full strength, and her
  waiting text back at full once its bubble goes. The frame time with bubbles matches without (16.9 ms against 16.9 ms
  over 3 runs). New `test/scripts/textbubbles_stills.py` (before and after at native res). Visual only: seeded sims byte
  for byte the same; `npm test` 63 of 63.

## 0.207.0 (2026-12-08)

AI placeholder pictures for the four mornings and caught, playtests only (#297, Paweł's handoff).

- **Paweł decided:** five 640 x 360 AI placeholder pictures (`morning_green`, `morning_yellow`, `morning_red`,
  `morning_unplugged`, `caught`) replace the morning CGs and the caught portrait in playtest builds, drawn 1:1 in their own
  colours (no scaling, recolouring, re-dithering, flipping or cleanup). The red morning keeps the intro's room as drawn, not
  mirrored.
- **The red morning's summary sits on the left** (x 8 instead of 440), so her face on the couch stays clear. It is a field of
  each morning's entry in `src/data/sceneArt.ts` (`MORNING_ART`), not a special case in code.
- **Caught:** one picture on every rung. The text window, cost lines, the 0.8 s scare and timing are unchanged; where the
  shake shows the frame's edge it repeats the picture's edge column, as the scare does today.
- **Release builds** don't carry them: with no `own/` file they fall back to the code-drawn art (the `tools/morning2d/`
  CGs, the red one's summary back on the right, and the baked caught faces; the generators stay). The guard refuses the
  release if any of the five pictures' bytes are in the bundle: `test/placeholder.ts` shows it refused with one included and
  passing without. Paweł's `own/` files win with no code change.
- **Tests:** the shown pictures match the files pixel for pixel; `test/morning.py` and `test/caught.py` pass; non-gameplay:
  seeded sims byte for byte the same; `npm test` 63 of 63. `test/week.py` has one stale check, from before this change (#298).
- **My calls, for Paweł's review:** one caught picture for all rungs; the red morning's summary on the left; the release
  falls back to code-drawn art instead of refusing to build. The pictures' two greys (`#53495f`, `#8f7ea0`) have no slot in
  her palette; they show as drawn, since the files are placeholders.

## 0.206.0 (2026-12-08)

Every pointer at 2/3 of its size (#296, Paweł: the pointers are too big).

- **Redrawn, not scaled:** each sprite is drawn again by hand on the grid at about 2/3 of its pixels: the game's arrow 12 x 16
  to 8 x 11, the hand and fist 15 x 14 to 10 x 10, the sword 18 x 18 to 12 x 12, the gauntlet fist 18 x 15 to 12 x 10, the open
  gauntlet 12 x 13, Windows' arrow 12 x 17 to 9 x 12 (plus its shadow), the cell cross 12 to 9, the fill cross 11 to 7, the
  hourglass 7 to 5 and the no-entry 9 to 7. Same colours, states and hotspot places; the badges' places scaled with them.
  Shrinking the old sprites by 2/3 would have drawn them with pixels smaller than the grid's (the one-pixel-size rule).
- **Tests:** `test/pointer.py` (every zone at k 2 and 3, real device scales) passes; non-gameplay: seeded sims byte for byte the
  same; `npm test` 63 of 63.
- **My calls, for Paweł's review:** the small sprites' pixels (they are placeholders either way); at this size the sword's
  hilt is a 2-pixel crossguard and a 1-pixel pommel gem, and the no-entry's slash is 2 pixels wide so it doesn't read as a target.

## 0.205.1 (2026-12-08)

Windows 98's pointers are grey, not blue (#295, Paweł: grey or white like a system pointer, but not blue and not the real
one; he likes the size). The same shapes and size as 0.205.0: Graphite `u6` body (Win98's button grey), a moon bevel, a `u5`
grey edge, a void outline and a hard `u2` drop shadow. Non-gameplay: seeded sims byte for byte the same.

## 0.205.0 (2026-12-08)

The pointer, after Paweł's first look at 0.204.0 (#295).

**Paweł decided:** the PC's (Excel's) pointer looked too much like the system pointer, so a player takes it for his own: make
it stylised and as big as the Age of Judgment and game pointers; hovering loot or gold shows grab; Age of Judgment's grab is an
open gauntlet hand, not the sword (not distinctive enough).

- **Windows 98's pointers are drawn by the game now,** at k like the others (no more CSS cursors at x2): the arrow with its
  stem, the fat cell cross over Excel's report, the thin fill cross. Stylised as Win98's title-bar blue (`wblue`, `wnavy`) with
  a moon bevel, a void outline and a hard Graphite `u4` drop shadow; every colour a palette slot. Windows still has no hand or
  no-entry; the hourglass shows on its arrow while input waits.
- **The open gauntlet:** an open gilded gauntlet (the fist's own colours and cuff) over everything you can grab in Age of
  Judgment: heroes, bag and gear items, and now loot and gold on the floor. The fist while dragging, the sword for the rest.
- **Loot and gold on the floor** show grab in real life's sense too: the open gauntlet over a drop's or a pile's click area.
- **Tests:** `test/pointer.py` checks the open gauntlet over a hero, a bag item and a floor drop, and Windows' own arrow and
  cell cross; the contact sheet has a Windows row. Non-gameplay: seeded sims byte for byte the same; `npm test` 63 of 63.
- **My calls, for Paweł's review:** the blue-and-bevel look for Windows (picked so it can't pass for any OS cursor and still
  says Win98); the open gauntlet's pixels (a placeholder in the fist's key, palm hotspot); the loot goblin stays "can click"
  (a catch, not a pickup); the open gauntlet is a little taller than the fist, so the drag start moves the picture by a few
  pixels (the hotspot stays put).

## 0.204.0 (2026-12-08)

The in-game pointer (P1, #293; claude/loot-night-pointer-handoff.md, approved by Paweł to build now for his test).

**Paweł decided:** the OS cursor goes; one game pointer in real life; inside the monitor's picture the PC decides (Age of
Judgment: a gilded sword, picked over a gauntlet; Windows 98: the pointers built for Excel); a pointer: game / system setting
for his test.

- **What it is** (`ui/pointer.ts`; where things are: `ptrZone` in `main.ts`): the sprites as the handoff drew them, every colour
  a palette slot. The game's pointer (arrow, open hand, fist) everywhere in real life, even where a real-life window sits over
  the monitor; the sword (and the gauntlet fist while dragging) on the game screen; Windows 98's CSS cursors over Excel, the
  taskbar, the first boot's desktop and the studios' logos. States in the handoff's priority: holding, wait (hourglass), not now
  (no-entry, and 0.6 s after a refused click), pressed, can grab, can click, point. The webcam's eye, the lean and the cuddle's
  hand are kept as built.
- **The way back:** "Pointer: game" on the pause card and in the dev panel's Info tab (`lootnight.prefs`: pointer). System is the
  pointers from before P1, exactly: nothing a canvas says with its CSS cursor changed. The dev panel shows the pointer and state.
- **Tests:** new `test/pointer.py` (each zone at k 2 and 3 with the real mouse, no OS cursor in the frame, the hotspot on its
  pixel, real device scales 1.25, 1.5 and 2, game and system; it writes the contact sheet and the edge GIF, kept in
  `docs/review/pointer/`). `test/scale.py` hides the sprite for its screen-against-backing-store comparison (it isn't part of
  the picture). `npm test` 63 of 63; the seeded sims byte for byte the same; the monkey 0 errors, 0 bad state, 0 stuck.
- **My calls, for Paweł's review:**
  1. **DOM sprite, not CSS cursors** (not tested first, reasoned): Chromium swaps a custom cursor image over 32 CSS px for the
     system arrow wherever it would cross the window's edge, and ours is 36 x 48 (the arrow) and 54 x 54 (the sword) from x3, so
     the game's pointer would turn into the OS one along the frame's edges; a CSS cursor's hotspot is also a whole CSS px, which
     at 1.25 or 1.5 isn't a grid pixel. Headless Chrome doesn't put the OS cursor in a screenshot, so I couldn't watch the
     fallback happen. The cost of the sprite: it follows the mouse a frame behind the hardware cursor. If that feels laggy,
     say so: the CSS route stays possible at x2 only.
  2. **The shade** is Graphite's `d5` #8e858d (the neutral grey nearest #9b9b9b). **Pale gold #fae299** (the game's pointer's
     "can click") is Moonwell's, not Graphite's (Graphite has no gold of its own); kept, not a new colour.
  3. **Zones with no clear owner:** the studios' logos in the launch (3.2 to 17 s) keep Windows' arrow, since the handoff starts
     the sword at the Age of Judgment logo; the alt-tab's blackout shows the sword with the hourglass over the monitor (the game
     changing display modes) and the arrow with it elsewhere; the dev panel and Skip intro use the game's pointer.
  4. **"Can click" that was hard to know:** a locked tree node still answers a click (it selects the node and says why), so it
     shows can click; its dim Buy button shows not now. A skill on cooldown or an ultimate not charged shows can click (they
     refuse with a sound, so a click on one gives the 0.6 s not now).
  5. **Not what the handoff said / the build:** Excel's pointers stay at x2 whatever k is (as built in 0.120.0), so at x3 they
     are smaller than the game's.
- **Found on the way:** `test/q4.py`'s "the first open" check fails on 0.203.0 too: #294.

## 0.203.0 (2026-12-08)

The typing sound is lower and rounder (#292, Paweł: he likes the pitch changes and the cadence, but the sound itself was annoying
and too high; "lower frequency, pleasing pops").

**Paweł decided:** keep the pitch steps and the timing; change the sound to lower, pleasing pops.

- **The sound** (`tools/sfx/dialog_blip.py`, re-baked `dlg_blip_0..3`): was a narrow pulse over a triangle at 1.3 to 2 kHz; now a
  plain sine that starts a minor third sharp and settles onto its pitch in ~12 ms (the pop), a faint octave over it for the first
  few ms, a soft attack, a quick fall, low-passed at 2.2 kHz, ~55 ms. The four pitches keep their steps (a major pentatonic, now
  G4, A4, C5, D5 instead of E6, F#6, A6, B6). Measured: the spectral centroid fell from about 2,380 Hz to 420 to 610 Hz.
- **Unchanged:** the cadence, the detune, the silences, `ui/talk.ts` and every number in `tuning.ts`. The mix is 0.35 (was 0.3),
  since low tones sound quieter at the same level.
- **Tests:** `test/sound.py` decodes the new files; `test/prologue.py` unchanged and green. Non-gameplay: seeded sims byte for byte
  the same.
- **Flag, my call (unverified by ear):** the pitch register (G4 to D5) is my read of "lower". If it should go lower still (a
  third octave down: `FREQS`) or be softer or rounder, say so; the level is `MIX.dlg_blip`.

## 0.202.0 (2026-12-08)

The opener: her question stays up under the answers, and her lines type with a soft blip (#291, Paweł's two requests).

- **The question stays.** The press after "Let me guess. The boys are online." brought the menu up but started the same line
  typing from the first letter again. Going on to a step that shows the same line now keeps it as it is, whole
  (`systems/prologue.ts`, `next()`); the menu and "What do you say?" come up under it.
- **A typing blip** (`dlg_blip_0..3`, mix 0.3): a soft ~30 ms pip per letter, four pitches a step or two apart (E6 to B6), each
  detuned up to 4%, in the spirit of a 90s dating sim or a tactics RPG's dialogue (original synthesis, nothing sampled:
  `tools/sfx/dialog_blip.py`; yours in `own/` win as for every cue). Spaces and punctuation are silent; a press that finishes
  the line is silent (more than 3 characters in a frame); never more than one blip a frame or closer than 30 ms. It is
  `ui/talk.ts` (`talkTick(line, typed, voice)`), the one call every scene frame's dialogue makes, so any character can use it
  later (`voice` is a pitch multiplier; today only her, 1). Numbers in `tuning.ts` (`DIALOG_BLIP_*`).
- **Tests:** `test/prologue.py` checks the blips while a line types, silence when a click finishes it, that her question is
  whole the moment the answers come, and that nothing types while the menu waits; `test/sound.py` decodes the new files.
  Non-gameplay: the seeded sims are byte for byte the same.
- **Flag, my call, for Paweł's ears (unverified: I cannot listen here):** the blip's pitch, length and loudness are a first
  guess. If it is too sharp, too busy at 30 letters a second, or not "that" sound, say what to change (lower, rounder, every
  second letter) or send a reference; the tuning is `DIALOG_BLIP_*` and the pitches `FREQS` in the tool.

## 0.201.0 (2026-12-08)

Her palette follows the art, and her card loses Patience (#290; Paweł's answers to the 0.200.0 flags).

**Paweł decided:** bring the palette to the art; drop Patience and make the card look right without it; the default picture is
right as built; the week strip's empty stars stay for now (TBD).

- **The palette** (`render/page/her.js`, `PC98`): thirteen of her 16 colours are now the opener pictures' own hexes (void
  #09080b, plum #2f131e, purple #4d2f59, lilac #a280c2, denim #466e9e, pink #d89b92, skin #ffd7c6, beige #edd7b5, tan #b68d6e,
  brown #6f3b2e, moon #f1ecd8, crimson #d5354f, cyan #6dbac0), so the cards, the frame and the picture are one set. Every
  window of hers (her panel, the results, the morning, the caught screens) moves with it, by a few levels a channel. The
  baked pictures (morning CGs, caught stills) are matched to indices by their old hexes (`PC98_BAKED`) and shown through the
  new palette: not one pixel moved, nothing to re-bake. Colours keep their meaning.
- **Her card has no Patience.** Mood (hearts) and Goodwill (the bar) are spaced on a 22 px pitch and centred between the two
  rules, so the card reads whole. `patience` is gone from the view model and the hide keys. Her panel in the night already
  says Mood (#223), so nothing else changed.
- **Tests:** `test/sceneframe.py` follows the card; every other test unchanged and green (`npm test` 63 of 63). Non-gameplay:
  the seeded sims are byte for byte the same.
- **Flag, my call, for Paweł (the one that needs you):** the pictures use 15 colours and her palette has 16 slots, but three
  slots are not the art's: her rose #ee6688 (hearts, rails, her name), gold (the stars, the Noise bar, "a bit annoyed") and
  moss ("happy", money). The art has two greys that fit no slot (#8f7ea0, the wall; #53495f), so they stay inside the art,
  which is drawn as it is. To give them slots, two of rose, gold or moss would have to go (or the palette grow to 18, against
  "her PC-98 16"). Left as it is; say if you want one of those.

## 0.200.0 (2026-12-08)

The scene frame: the opener on a reusable 90s dating-sim frame, with the two placeholder pictures (#288, the design chat's
handoff, `claude/loot-night-scene-frame.md`). The lines, the choice, the sound, the banking and the skip rules are unchanged.

- **The frame** (`render/page/sceneframe.js`, `PK.sceneFrame`): 640 x 360, her 16 PC-98 colours. The picture in a framed window
  (art 410 x 242, 1:1), the when card (WEEK 1, the day, the time large, the week strip with three stars a day), her card
  (portrait, BABE, her mood word, Activity, Mood hearts, Goodwill with its marks, Patience, a map pin and where she is), the
  dialogue window (her name on a pink tab, lined paper, a blinking ▶), and the answers as a menu over the picture. Every field
  of both cards can be hidden per scene (`hide`), and her card's rows close up. `render/sceneFrameView.ts` reads the cards from
  the live state; the opener overrides only its clock (19:58) and has no night yet (Mood and Patience full).
- **Fonts, checked first:** the atlas had Jersey 10 (`head`, cap 10, 18.67 px) and 16 px faces, but no heart, ▶, moon or pin in
  any pixel face and nothing large enough for the clock. Baked **Jersey 15** as `headL` (27 px, cap 15, a font pixel = a grid
  pixel, OFL, `src/assets/fonts/jersey15-*`); the dialogue and answers use Jersey 10 (DotGothic16's thin i and l read as one
  stroke: "Llar"). The heart, ▶, moon, pin and stars are 1-bit sprites. Stills at 1x and 3x: `test/shots/scene_font_*.png`.
- **The pictures:** `src/assets/scenes/placeholder/intro_scene_default.png` (every line) and `intro_scene_liar.png` (line 4b
  only), 410 x 242, drawn as they are: the frame does not recolour, re-dither or scale them. Swap between them is the 8 x 8
  Bayer dissolve, `PROLOGUE_DISSOLVE_SEC` 0.3 s (line 5 goes back the same way). No blink, no flicker, no TV light over the
  picture: `PROLOGUE_BLINK_*`, `render/page/prologue.js` and `prologue_img.js` (the old code-drawn pictures) are gone.
- **Input:** a click, Space or Enter finishes a line and the next press goes on (the guard is unchanged). In the menu hovering a
  row or the up and down arrows move the heart (it stays where it is when the pointer leaves), a click, Enter or Space picks
  the heart's answer, 1 and 2 pick directly. The opener still takes its own input only (the topmost modal), the testers' Skip
  intro still skips it, bots and sims never play it.
- **AI art never ships:** both pictures are AI placeholders, listed in `config/placeholders.ts` (`AI_PLACEHOLDERS`). The release
  build was already refused while a listed placeholder has no `own/` file and loaded each as nothing; now it is also refused,
  naming the file, if either one's bytes are in the finished bundle (`vite.config.ts`, `generateBundle`). `test/placeholder.ts`
  shows both: the release without them builds, and with the blanking switched off (`LN_ART_NOBLANK=1`) it is refused.
  Playtest builds carry them and say "placeholder art".
- **Tests:** `test/prologue.py` follows the new frame (menu hover and click, the dissolve, the picture on screen in its own
  colours, all five ways to pick); new `test/sceneframe.py` shows the frame with four card fields hidden and the rest
  unchanged; `test/scripts/sceneframe_stills.py` makes the stills. Non-gameplay: the seeded sims (good and idle, seeds 1 to 3,
  and a 3-night run) are byte for byte the same as before.
- **Flags for Paweł / the design chat (not silent wins):**
  1. `intro-scene-default-410.png` was not attached; `intro-scene-snaptest-410.png` came in its place. Built with it as the
     default (the open-eyed neutral; the other file is the half-lidded smirk). Say if that is wrong.
  2. The pictures' 15 colours are not the game's PC-98 hexes (e.g. #d5354f, #2f131e, #a280c2 against #d23c5a, #331122,
     #aa88cc). Matching them would recolour them, so they are drawn raw. Decide: re-snap the art to the game's palette, or
     bring the palette to the art.
  3. The save keeps only the best star grade, not one per night, so the week strip's stars are all empty (what the opener
     needs); the frame already draws filled ones when a per-night record exists.
  4. Her panel has hearts and a Goodwill bar but no "Patience bar": Mood (five hearts) and Patience (a smooth bar) both read her
     one mood meter (hearts = ceil((100 - mood) / 20), the bar = (100 - mood) / 100). Tell me if Patience should be something else.
  5. The spec's "pink" is the mockups' hot pink, the palette's `rose`; the palette's `pink` is a dusty tone. Built to the mockups.
  6. Her portrait is a 40 x 40 crop of the default picture's face (no separate portrait art yet).
  7. Found on the way, not fixed: the monkey run reports a missing glyph, U+1F440 (an eyes emoji) in the guild chat line in
     `systems/lap.ts`, drawn as a hollow box. Pre-existing; its own Issue.

## 0.199.0 (2026-12-08)

The first boot's phone sits higher, so Let's go shows (Fixes #287, Paweł's report with screenshots).

- **The cause:** in the launch the phone in your hand sat at the desk's right edge, 300 px down (#273). At 2x it is 504 px
  tall, so its bottom ran 84 px past the 720 px frame (126 px at 1920 x 1080) and the Let's go button was off the screen.
- **The fix:** the first-boot phone keeps its place at the right edge but takes the usual height (top 224), the same as every
  later time it comes up. Checked at 1280 x 720: the whole button and "the night starts" show, and the Let's go callout sits
  to the left of the phone pointing at the button. Non-gameplay: the seeded sims are byte for byte the same.

## 0.198.0 (2026-12-08)

The dev panel's key is the backtick, not F1 (#286, Paweł's call). On his keyboard the F keys are media keys, so F1 meant
holding a modifier every time.

- **The key:** `` ` `` (tilde with Shift), read by its place on the keyboard (`event.code === 'Backquote'`), so it is the same key
  on any layout. No modifier needed; with Ctrl, Cmd or Alt held it is left to the browser. A held key toggles once, not
  every repeat. F1 no longer does anything. The key's header in the panel says "` to close".
- **Nothing else changes.** The game uses Space, Enter, Esc, Tab, H, G, L and T; none is the backtick, and the toggle runs
  before Excel's typing sees a key. The panel is still dev only: how and whether it is hidden in the release build is TBD
  (Paweł), so it is still on in `build:release` and New player is not gated yet.
- **Where F1 was named:** the tests that open the panel (`launch.py`, `scale.py`, `sound.py`, `scripts/tooltips.py`) press
  `Backquote`; comments, `CLAUDE.md`, `docs/playtest.md` and the design bible say "the dev panel" or "the backtick key".
  Non-gameplay: the seeded sims are byte for byte the same.

## 0.197.0 (2026-12-08)

F1's dev panel: tabs, the system font, fewer buttons, New player (#286; spec `claude/loot-night-dev-panel.md`). Built from
Paweł's reference patches (made against 0.195.0), with the Info tab's dead-input and Esc lines from 0.196.0 carried over.

- **Plain DOM in the system font (12 px), fixed to the window's top left, outside the frame** (a button moves it to the
  right). It was drawn in the atlas's pixel faces inside the frame: hard to read and too many buttons for one screen. The one
  exception to "text from the baked atlas only", scoped to F1's panel (Paweł's decision).
- **Five tabs:** Night, Real life, Loot, Sound, Info. Sound cues are grouped by name prefix with a filter box (typing in it
  fires no game key). Speed x2 added. Cut: random Visit, Bath, Calm +30 s, Hixx, Hook, Shove, Unplug, `text: atlas`. Their
  actions stay in `main.ts` for `test/monkey.py`. Kept: Gaoler dies, The Fall.
- **New player (wipe save):** two clicks within 4 s; removes `lootnight.save.v3` and `lootnight.prefs` (tutorial bank, party
  and town chat decks, music switch), stops both from writing again (the reload's pagehide would put the save back), reloads
  to the title. The playtest log stays. F1 stays open through a new game.
- **Open for Paweł:** F1 is still on in the release build, so a player could wipe their own save in two clicks. Recommended:
  gate New player behind the same flag as Skip intro. Not done.
- No rule, number or tuning change. Seeded sims (good and idle, seeds 1 to 3, the 3-night run) byte for byte the same as
  0.196.0. `npx tsc` clean, `npm test` 63/63; `test/fonts.py`, `sound.py`, `scale.py` pass; `test/launch.py` still fails
  "every sound decoded" as on 0.195.0; `test/monkey.py` 0 errors, STUCK 1 (as on 0.195.0).
- Not verified: the system-font look in Firefox, Safari and on a Windows display; the wipe through the real pagehide path
  there.

## 0.196.0 (2026-12-08)

**No dead controls in the tutorial; Esc closes the top window first** (#284 T5, #285 T6; specs `claude/loot-night-tutorial-dead-buttons.md` and `claude/loot-night-esc-closes-first.md`, Paweł's brief of 2026-12-08).
- **Root causes** (on #284). (1) The Lesson's X closed it as `closed` (not banked), but `back` asserts its trigger every frame and the chain rule re-showed it at once: the X looked dead. Now a Lesson closed with its X stays closed until its trigger lets go (`suppressed` in `tutorial.ts`), then shows once more, then is banked. (2) The alt-tab blackout runs in game time, so under a Lesson's crawl (0.25) it lasted about 8 real seconds; `back` and `clear` waited for the switch to END, so the callout stayed up with its inputs swallowed. They are done when the switch to the game starts (`tutwatch.ts`).
- **Controls by form**: a Lesson = ✕ and, when it names a key, a clickable keycap (`key` in the registry, `[Tab]` markup, one phrasing "Press [Tab]"); no Got it on a Lesson. A Lesson with a click target and no key (`portal`, `gear`, `path`, `snack`) = ✕ only. A Pointer = no controls, dismissed by a click. A Heads-up = Got it only (click, Enter, Space, Esc), no ✕. Every route counts for a done test: the key, the keycap, the arrow's target (clickable through the crawl). Wrong input nudges the keycap (2 px, 0.2 s, soft tick, at most once a second); 3 in 10 s turn line two into "Or click the key above."; the keycap flashes gold to pale 0.15 s when the action lands. Callouts take input above every app layer (the blackout lets them through). The guided visit never waits forever (`TUT_STEPS_WAIT_SEC` 12). The pause record shows each banked Lesson's keycap. The F1 log shows dead inputs.
- **Found on the way**: a keycap click sent a keydown with no keyup, so a Space click left Space "held" (`lootSpace` repeating, taking every drop). The tap now releases.
- **Esc**: one layer stack (`src/ui/layers.ts`) and one Esc handler. Each window registers `esc: 'close' | 'safe' | 'pass'`, its `up()` and its X's own function. One press dismisses the topmost closable window and never also pauses; none = pause; inside the pause = back a level, then resume. Windows where the player must choose (her question pills, Bag full) pass to the pause. Excel keeps its own Esc (macros pane, HR's mail). Key repeat is ignored; a window less than `ESC_GUARD_SEC` 0.35 s old is skipped (a panic pause never declines a call). The plan, the discard card, her photo, Let's go and the Heads-up moved onto the stack. Tooltips: "Close (Esc)", a Lesson's "Skip this tip (Esc)", "Keep (Esc)"; How to play lists "Esc: close the top window, or pause." F1 logs the last Esc presses. Open call (Paweł's): Esc on a ringing call is Decline, like its X.
- Seeded sims (good and idle, seeds 1 to 3, and a 3-night run): byte for byte identical to 0.195.0 (tutorials stay off in bots and sims).
- Tests: `test/tutorial.ts` (lint: no Got it on a Lesson, no ✕ on a Heads-up, a key only with a `key` field; the scheduler: ✕ stays closed under a per-frame trigger, nudge, help, dead log, the 12 s cap, the flash), `test/tutwin.py` (A: every control of all 58 entries clicked in the game, in Excel with a cell in edit and with the phone open; B: key, keycap and target routes with the crawl on; C: Esc on every window, the stacked cases, the guard, key repeat, Excel's own Esc, the Esc log). `test/herwin.py` and `test/tutorial.py` press Esc past the guard / with the Lesson first. `npm test` 63 of 63, `npx tsc` clean.

## 0.195.0 (2026-12-07)

**"The Judgment" still is out of the game for now; Skip intro moves to the lower left** (#266, W7; `claude/loot-night-judgment-still-issue.md`).
- `the_fall` no longer plays between the cathedral doors and floor 1: the first run goes straight down, as before 0.180.0. Gone with it: the party holding at the doors for the still (the 5 s hold), the `stillHolds` clause for the doors,
  `fallAtDoors` / `fallDue`, and the `__lnDay` hook's seen-flag push. Tutorial callouts start as with no still. A save that already has `the_fall` seen keeps the flag. It comes back at the first descent to floor 6, together with the Ossuary (W7); the trigger is not built.
- Kept: the `STILLS.the_fall` entry (with a comment pointing to W7), its placeholder picture, its source in `tools/art/src/`, the fake pass parameters, F1's "The Fall". `gaoler_dead`, `gaoler_thrown_out` and the still component's rules are untouched.
- Release build: `PLACEHOLDER_ART` entries take a `parked` flag; a parked one is exempt from the missing-`own/` check and from the title's "placeholder art" line, so `npm run build:release` no longer fails for `own/the_fall.png`. Its stand-in bytes are still blanked in release builds.
- Seeded sims (good and idle, seeds 1 to 3, and a 3-night run): byte for byte identical to 0.194.0 (the bots go through `travelToDungeon`, never the gate).
- Tests: `test/stills.ts` (the doors cases became "disabled" cases), `test/placeholder.ts` (parked), `test/stillsplay.py` (F1 hook plays it in town; the first click goes straight to floor 1; `gaoler_dead` as before), `test/pickup.py` (no seen flag). `npm test` 63 of 63, `npx tsc` clean.
- **Skip intro** (testers' button) moved from the game chat on the right to the lower left of the screen, since the phone sits on the right for the intro: above the opener's text box and above the night view's room label.

## 0.194.0 (2026-12-07)

**The turn: one window at a time, no bar, readouts from the boot** (#283, P4; spec `claude/loot-night-turn-fixes.md`, Paweł's playtest of 2026-12-07).
- **Root causes** (reproduced on a fresh Monday first; clips on the Issue). Got it ignoring a click: not her window keeping the mouse. The turn started the alt-tab to Excel and raised `lie` in the same
  frame; a Heads-up holds the night, so the switch never ended, and the alt-tab blackout (a capture listener that swallows pointer input while `n.switching`) ate the click on Got it for good. Space is
  a key, which the blackout never touched. Her frozen window: the old `bare` mode skipped her UI band, so the reused pixel buffer kept the last window's pixels (and her pills had no hits). The same skip is the black band.
- **Fixed**: `lie` is raised only once Excel is up and not switching; a Heads-up is blocked during a switch (`tutorial.ts`); the blackout lets pointer input through while a Heads-up is up. `bare` is gone: her
  band is drawn every frame, from the boot (Babe, happy, "TV · living room · now", "On the couch with her show.", full Patience and Caught, Goodwill 0, Noise 0).
- **No time bar** on the turn's question. After the answer, in order: pills gone, her reply types in her window (`TURN_TYPE_CPS` 30) and holds `TURN_REPLY_HOLD` 1.6 s, the window closes, Excel opens, then `lie`.
  Excel still opens `TURN_REPLY_SEC` 3.6 s after the answer, so the seeded sims' Monday is byte for byte what it was (good and idle, seeds 1 to 3, and a 3-night run: identical). Her reply no longer rides
  in the speech bubble. The F1 overlay logs each step with the clock (`turnLog`).
- **Input**: click, Enter and Space answer her question (the first pill: both are the lie) and hurry her reply; `TURN_GUARD_SEC` 0.35 s (real seconds, the game crawls) after a window appears they do nothing.
  Space also takes the morning. Got it lightens under the pointer and the cursor becomes a hand. `modalsNow()` (`__lootnight.modals`) lists the windows that take input.
- Her question window is slimmer (name-only pills) so it ends above her stats.
- Tests: `test/turn.ts` extended (the guard, the order, the hurry, the log); new `python3 test/turnflow.py` plays the turn in the browser three times (answer and Got it by click, by Enter, by Space), asserting one
  window per frame, her window gone before Excel, `lie` never during a switch. `npm test` 63 of 63, `npx tsc` clean. `test/tutmonday.py` already failed on the previous build (its title step; unchanged by this).
- Not done as the doc asked: phone replies take no keys (decision 54, the phone is touch only); a Lesson's close box takes a click only (Space is loot); her other panel windows (snack run, cuddle) aren't modal.

## 0.193.0 (2026-12-07)

**Balance pass report** (#282; balance pass step 8). No rule or number changes.
- The report for Paweł is `docs/review/balance-pass-report.md`: the scoreboard before (0.186.0) and after (0.192.0), what moved and why, every missed target and what it would take, and the calls for review. Final board: 25 pass, 15 fail, 3 info.
- The dated entry is in `claude/loot-night-decisions.md` (2026-12-07).
- `test/baselines/targets-0.192.0.json` is the saved scoreboard to compare the first playtest logs against.

## 0.192.0 (2026-12-07)

**Failure and recovery** (#281; balance pass step 7; targets F2, F3). Rules and numbers; no art or flow changes beyond the card's line.
- **Grace period (F3, decided)**: until the party first beats the Gaoler, a wipe loses nothing. The run's items and gold are banked as on a portal, nothing crumbles in the hold, and the run end
  card says `GRACE_LINE` (`data/gaoler.ts`, placeholder "Nothing lost. You're still learning.", **TBD: Paweł writes it**); the line is logged on `run_end` (`grace`). It replaces the Gaoler's mercy
  (a wipe kept only what the party wears). The thrown-out still's middle line reads the same constant (it said "You keep what you wear. The run's loot stayed below.", now untrue; one place to edit). After his
  first kill a wipe costs the run as before. Scoreboard F3: 5 grace wipes lost 0 items, 21 later wipes lost 98.
- **Quiet easing (F2, decided)**: `systems/ease.ts`, `EASE_*` in `tuning.ts`. A night unplugged twice in a row is eased from the third attempt, one step an attempt, at most two, gone when the night is passed.
  Levers: enemies' max HP -10% a step (the Gaoler's too), her visit timer x1.1 a step, her tell before a catch +0.3 s a step. The log records each step (`ease`, night, step). The idle bot, unplugged by Tuesday,
  gets steps 1 and 2 on its third and fourth attempts. **Enemy damage is not eased** (the spec's -5%): the check found that damage shows as a number on every hit (the hero's floating "-34"), and the
  spec says to ease what the screen doesn't show. No tooltip or panel shows an enemy's max HP; bars are fractions. New `test/ease.ts`; `test/thrown.ts` checks the grace; scoreboard rows F1 to F3 read the log.
- `npm test` 63 of 63, `npx tsc` clean.

## 0.191.0 (2026-12-07)

**The coupling** (#280; balance pass step 6; targets C9, C10, E1 to E6). Numbers only.
- **Demand rhythm (E1)**: her visit rate in `NIGHT_SCHEDULE`, Tue/Thu/Fri/Sat/Sun x1.2/1.2/1.2/1.4/1.6 to x1.65/1.3/0.85/1.9/2.3. Seconds between demands Mon to Sun
  103/112/50/41/26/34/32 became about 100/80/50/36/32/32/29 (week one's row 97/81/48/34/38/27/24, within 20%; Monday swings 100 to 116 run to run). The good bot's stars
  Mon to Sun 3/3/2.7/2.7/2.8/2.5/2.7 became 3/2.6/2.6/2.5/2.7/2.5/2.5 (row 3/3/3/2.5/2.5/2/2, within 0.5), so E2 passes. E3 (the idle bot is unplugged by Tuesday), E5 (never unplugged,
  a distracted player) and E6 (every catch followed a cue) pass; E4 is the playtest. `test/week.ts` reads the visit rates from tuning.
- **C10, how long a party survives alone** (measured, **not met**): 107 s at the frontier, 114 s three floors below, 111 s at a boss floor (targets 15 to 20 s, about 60 s, a wind-up can wipe).
  `PACK_ATK_MULT` 1.0 to 2.0 brought the frontier to 16.7 s and the boss floor to 23 s, but three floors below still survived 180 s (1 of 4 wiped), a good player wiped 1.1 a night and a greedy one 5.9
  (C5 wants 0.5 to 1.5), so it went back to 1.0. What it would take: the enemy attack curve per floor (`ENEMY_ATK_GROWTH` 1.15) is too flat for "15 s at the frontier, 60 s three floors below"
  (a ratio of 4 over 3 floors needs about 1.5 a floor), which also moves C3, C4 and C5: a design call on how steep the floors get.
- **C9, manual skills' share** (measured, **not met**): manual 55% of party damage (target 34 to 46%); autocasts alone deal 1.05 of the manual damage (0.4 to 0.6). The bot casts manual skills and autocasts on the same
  cooldown logic, so the ratio can only be about 1 from numbers: the difference between a hand and an autocast is the timing against a boss wind-up, and a bot does not play that. It needs a rule (an autocast with a
  cost, such as a power factor), or the playtest log's cast timing instead of the probe.

## 0.190.0 (2026-12-07)

**The fights and the loot** (#279; balance pass step 5; targets C1 to C8, C11, D1 to D7 of `docs/design/balance-targets.md`). Numbers only, plus the
night-2 legendary rule. Every value is in `tuning.ts` with its target id. The board (`python3 test/targets.py`, 0.189.0 to 0.190.0, 12 good bots):
- **Encounters (C1, C11)**: `PACK_HP_MULT` 1.25 to 3.4, `PACK_ATK_MULT` 0.7 to 1.0. An encounter 4.8 s to 8.6 s (8 to 12). It is a narrow edge: 3.7 sent the
  good bot into a wall of wipes at floor 6 (careful 0.7 a night) and 3.4 gives 7 to 9 s run to run. **C11 stays failing**: the party is at 100% HP after a floor
  (median) at every setting tried; attack alone makes the party untouched or dead, never at 50 to 80%. It needs the enemies to hit in the middle of a fight (a design call).
- **Bosses (C7, C8)**: new `BOSS_HP_MULT` 14 on every boss but the Gaoler (fixed since #255). A boss fight 12 s to 44 s (40 to 70). The Gaoler falls on attempt 2 (median), the other bosses on 1 to 2.
- **Loot (D1, D2, D5)**: `DROP_CHANCE` 0.35 to 0.26 (an item every 1.3 s to 3.6 s; 3 to 5), `RARITY_WEIGHTS` legendary 0.15 to 0.018, shifts `[-0.6, 0.4, 0.13, 0.05, 0.005]`.
  A rare or better every 11 s to 33 s (24 to 36). Legendaries by Sunday 1 to 3 a bot (target 1 to 2; the median is 2).
- **The first legendary (D3, decided)**: night 2, never night 1. Odds 0 on night 1 from every source (random drops, bosses, the Deep chest, a gamble, a shift); night 2
  guarantees one at a random drop between `LEGEND_FIRST_DROPS` (6 and 12) of the night; an earlier legendary spends it; a night 2 that ends early keeps it; no pity after.
  `LEGENDARY_FIRST_BY` is gone. 12 of 12 bots on night 2 (0 of 6 before). New `test/legend.ts`. A 10 to 30 window missed night 2 for one bot in sixteen (12 drops that night).
  Checked: nothing in night 1 (the guided first loot, the Gaoler's drops, the Deep chest, the Appraiser) promises or shows a legendary.
- **Floor and night length (C2, C3, C4)**: `LOOT_LINGER_SEC` 4 to 2, `PACK_PLANT_SEC` 1 to 0.5, `PACK_PACE` 75 to 150, `WALK_SEC` 4 to 2 (the pack's walk 4.1 s to 2.1 s). Night 1 runs end at floor 4 (3 to 5, C4 passes).
  **C2 and C3 stay failing** (a floor 52 to 62 s, mean, against 40; best checkpoint +1.2 a night against 3). Two causes that numbers don't reach: the boss floor every 5th takes
  40 s of boss plus two fights, and the good bot banks after nearly every floor because its bag (18) fills in one floor at an item every 3.6 s and it only sells at 20:00
  (357 of 369 runs end in a portal). `SELLBAG=1 npx tsx test/sim.ts good` sells the bag on a bank: a floor 39 s (C2 passes), the best checkpoint +1.7 a night (C3 still short), but the economy of 0.189.0 then
  needs a new pass, so the scoreboard's bots keep their bags. Tried and **dropped**: `BATTLES_PER_FLOOR` 3 to 2 (floor 45 s) because it ripples through the Vault music stems, the routes and the curios (design).
- **Economy re-tuned for the new fights (#278's rows)**: `SOULS_PER_FLOOR_BASE` 15 to 18 (238 to 274 a night), `CITY_GOLD_MULT` 3.5 to 2.5 (builds Tuesday to Friday 0.4/1/1/0.5 to 0.5/1.6/0.8/1.1).
  **B2 (3 nodes a run on night 1) and B7 (Tuesday 0.5) still miss**; both count per bank, and the bot banks more often (above).
- **Not reachable by numbers (reported)**: D4 (about 16 up arrows a night against 2 to 3: a drop every 3.6 s with item power rising 12% a level; it needs fewer, longer-lasting upgrades), D6 (no 2-piece set bonus reached by anyone),
  C5 careful 0.14 a night (target none, close), C9 and C10 (arrive with #280). D7 is a rule (`test/stars.ts`, passes).
- Tests: `test/echoes.ts` asks for its legendary on a later day; `test/routes.ts` plays the party at level 30 with three tries; `test/goblin.ts` keeps the party alive for the goblin's walk;
  `test/sim.ts` gets `PHASES=1` and `SELLBAG=1`; `test/targets.py` gets `N_GOOD`. `npm test` 62 of 62, `npx tsc` clean.

## 0.189.0 (2026-12-07)

**The economy** (#278; balance pass step 4; targets B1 to B13 of `docs/design/balance-targets.md`). Numbers only, every one in `tuning.ts`
(or the city's table in `data/city.ts`) with its target id in a comment. The board (`python3 test/targets.py`, 0.188.0 to 0.189.0): B1 to B13
all pass (11 of 13 failed before; B11 is the known gap and stays `info`).
- **Souls (B1)**: `SOULS_PER_FLOOR_BASE` 3 to 15. 142 a night became 290 (200 to 350 every night; 2,093 by Sunday). Tried 24 (385) and 17 (296, Sunday 372).
- **Tree costs (B2, B3, B4)**: `TREE_COST` stat 20 to 10, unlock 40 to 30, rule 40 to 30, autocast 60 to 70, ultimate 120 to 30; Light Fingers 60/90 to 45/68.
  Nodes on night 1: 0.4 to 1.75 a run; the first ultimate on night 3 and all four by Sunday for 6 of 6 bots (0 of 6 before); the four trees take
  11.5 nights. The step stays +15% (**decided**). Rejected: everything ×0.75 (first ultimate on night 5), the ultimate at 90 and 45 (3 of 6 bots all four).
- **Buildings (B5, B6, B7)**: new `CITY_GOLD_MULT` 3.5 on every gold price; Library I 350 to 500, Treasury I 400 to 600, every level 2 up (850 / 1000 / 1100).
  Builds a night Tuesday to Friday: 2.7 / 1.8 / 2.2 / 1.7 to 1.5 / 1.3 / 1.0 / 1.2. Scraps at ×2 changed nothing and were dropped.
- **Q4 (B8, B9, B10, B13)**: macros ×1.5 to ×1.2 per one owned (**decided**). `Q4_CELL` 0.05 to 0.1, `Q4_SUM` 0.60 to 1.5, `Q4_SAVE` 1.20 to 3.0;
  `Q4_TITLE_AT` 75/600/3,000/12,000/50,000/200,000 to 8/500/1,500/3,000/4,000/4,800. The first promotion after 32 actions (was never on Monday), 0.86 a night
  (six by Saturday); Flowers on night 1, the fridge on night 2, the chair on night 3. The macros' base costs did not need retuning: pay in cells steers the snowball
  (×4 on all three gave Tuesday +$1,500). Dollars pass the whole durable Shop ($2,650) on Thursday: **B11's gap comes one night before Friday**, logged, not tuned
  (the decision is to leave it).
- **Goodwill (B12)**: `GOODWILL_CHAT` 8 to 10. The peak by Wednesday 36 to 64 (run to run) became 65; Thursday 89.
- **Tests**: `test/q4.ts` reads the first title, the Intern's price and the macro growth from `tuning.ts` instead of $75 and ×1.5 (its first block holds the
  first title out of the way, the loop is not about HR's mail). `test/targets.py`: `N_Q4=8` env for more q4bots when tuning B8 to B10 (one golden cell moves a night).
- **Buy and equip rates** (`python3 test/scripts/usage.py [logs] [--out file.md]`, `test/baselines/usage-0.189.0.md`): every node, Shop item and legendary, flagged
  `never` and `ALWAYS`; it reads the testers' exported logs as well. On the good bot: 48 of 70 nodes always bought, 18 never (the b side of both rule pairs, the autocasts' a1 and a2 for three heroes, q2 for three): the bot's fixed plan, so a finding about the bot and a question for the playtests. The bot buys nothing in the Shop
  (the Shop's rates come from the testers' logs), and **the log has no `equip_legend` event in 6 runs although 5 legendaries drop a run** (D3, D5 and #279: to check whether the bot never equips them or the event is not reached).

## 0.188.0 (2026-12-07)

**The longer night** (#277; balance pass step 3; targets A1 to A5 of `docs/design/balance-targets.md`; `docs/design/night.md`). Two numbers move.
- `SEC_PER_GAME_HOUR` 96 to 128 (**decided**: the dungeon clock a third slower; A1). Her routine, the phone script, Tiredness, Sleep,
  bedtime and dawn run on the game clock and move with it. The pressure (the gaps between visits, the dog, the phone) is in real
  seconds and did not: nights hold more demands. Monday's allowance is still one game hour, now about 128 s of play (the turn comes at
  about 114 s of play, was 72: inside the first two minutes, so the tutorial's first chance holds).
- `COST_TRAVEL_MIN` 15 to 4 (A1, A2; **a call for review**). The clock alone does not make the night longer: a run pays the travel
  cost twice, the bot makes 5 to 9 runs a night, and that is 150 to 270 of the night's 300 clock minutes spent in the town portal, so
  at 128 s an hour a night was only 5.9 min (8 min of travel: Monday 8.1, later nights 5.6). At 4 a night is 7.2 min and the stay to
  dawn 17 min. The trip's tooltips and plate read the number (4 minutes). Re-check when loot is slower (#279): fewer runs will lengthen
  nights, and travel can go back up.
- **The bot's two stalls are fixed** (`test/sim.ts`, no game change): after equipping, the selection stayed set and the bot never chose its
  path at the stairs; and a refused portal (the Pilgrim's oath) left it there for good. Both showed up as 100 to 300 s with no reward (A5)
  and had inflated every earlier night's length. The 0.187.0 baseline was re-taken with the fixed bot (`test/baselines/targets-0.187.0.json`).
- **Scoreboard, 0.187.0 numbers to 0.188.0** (26 bots): A1 4.3 min to 7.2 (PASS), A2 9.5 to 17 min (PASS), A4 6.5 s (PASS, was and is),
  A5 worst 46 s to 35 s (PASS); A3 is a playtest number. E2 and the rest moved by noise. Greedy bot wipes went from 0.5 to 4.9 a night
  (it never banks and the night is longer): C5, for #279. `test/plaintips.py` now expects "4 minutes".

## 0.187.0 (2026-12-07)

**The balance scoreboard** (#276; balance pass step 2; `docs/design/tech.md`). No game number moves. New `test/targets.py` runs the bots
and prints every measurable target of `docs/design/balance-targets.md` section 2 with its value, the target and PASS or FAIL, `--save`
and `--vs` for before and after (the baseline: `test/baselines/targets-0.187.0.json`). New in `test/sim.ts`: a **distracted** bot
(`DISTRACT=0.4`: tabbed out to Excel about 30% of the time, in bouts of 8 to 20 s), a **greedy** bot (`GREEDY=1`, C5), a Q4 bot
(`DISTRACT_BOUT=6`, B8 to B10), and **probe nights** (`PROBES=alone:k,dmg:M|N|A`) for C10 (seconds a party survives alone, k floors
below the record, at the frontier and at a boss floor) and C9 (manual, autocast and weapon damage, from a new `BATTLE_STATS.split` in
`battle.ts`, measurement only). The sim's summary gains `firstKill`, `ckpt`, `next2`, `hpAt`, `promoAt`, `q4Acts` and `probe`.
`test/scripts/targets_consts.ts` prints the constants and the trees' total cost the board needs.
**The baseline, 0.187.0 (26 bots, about 6 min):** 12 pass, 26 fail, 3 info, 8 measured by the playtest. Passing: A2, A4, B5, B6, C2, C4,
C5, C6, C8, E3, E5, E6. The long gaps: a night is 4 min (not 8) from Tuesday on, because town trips and builds spend game minutes with
no real time; Souls are 54 a night (200 to 350); no ultimate in week one; Q4 gives no promotion in a week of 80 s a night; fights are 3.6 s
(8 to 12); items drop every 1.3 s (3 to 5); the party is at 99% HP after a floor; a party alone never wipes (180 s cap) at any depth;
manual skills are 56% of party damage (40%) and autocasts alone match them (about half wanted); the first legendary comes on night 1,
the first boss falls on attempt 1, the best checkpoint barely moves (6 for the week). Two things look like bugs and not tuning: a bot stuck on a peek visit
for 100 to 300 s (A5), and the distracted and good bots are never caught (E4 to E6 are tested by the idle bot's catches only).
The board is noisy by a few percent between runs (the game's RNG is not seeded); a value near its line can flip.

## 0.186.0 (2026-12-07)

**The playtest log** (#275; balance pass step 1, `docs/design/balance-targets.md` section 3; `docs/design/tech.md`). No balance number
moves. The game now writes one line per event, local only, kept in `lootnight.log` across sessions: the night, the clock, the
floor, the real seconds into the night, and the event (runs and how they ended, boss attempts, wipes with the cause and whether
he was away, every switch away and the casts missed in it, each earn and spend, drops, equips (up or not), legendaries and sets,
visits and their tells, unplugs, the screens). **Export log** is a new button in the pause card (the card is a little taller)
and downloads it as `.jsonl`. The night results gain the two playtest questions, "How hard was that?" (1 to 5) and "Play the next
night?" (Yes, No), one tap each, in the results' own PC-98 look; they never block going on. The sims write the same events with
the same names (`PLOG_OUT=file`). New `test/plog.py` (Chrome). `npx tsc` clean, `npm test` 61 of 61. `test/launch.py`,
`discard.py`, `herwin.py` and `rl_screens.py` already fail on 0.185.0 the same way (sound decode, a 30 fps frame, the drag swap,
herwin's warmth, DOM cards the redesign removed); unchanged by this.

## 0.185.0 (2026-12-05)

**The angel's ribs go to the back layer, and get bigger** (#274, Paweł). The ribs had a front pass, drawn after everything,
so they crossed the cathedral and the buildings. They are now one pass before the ground and every building (`cAngelRibs()`
in `isotown.js`): three pairs spanning 92, 138 and 184 px either side of the middle (they were 66, 96, 126), thicker, in a
paler stone so they read behind the block. The crimson heart-light at their crown is behind the cathedral too and shows only
where it leaves a gap. `docs/design/city.md` follows. `test/towniso.py` passes (every building's own pixels still hover it).

## 0.184.0 (2026-12-05)

**The opener** (P1, #271; spec `claude/loot-night-prologue.md` section 1; docs/design/night.md, Onboarding). A new game's first time
goes title, opener, launch: a short visual novel, full frame, before the desk. She is on the couch under a blanket, her TV's
light flickering on her, and gives you one hour.
- **The picture:** flat 2D in her 16 colours (`tools/morning2d/prologue.py`, a stand-in until Paweł draws it): she smiles, or
  raises an eyebrow on the "Liar." line, open-eyed or mid-blink (four baked pictures; the TV's flicker is the page's). The
  adult rule is checked by the script (`--check`): head 69 px, shoulders 1.6 heads, the figure 2.4 heads from crown to the
  blanket's fold, an oval face with a chin, the eyes at mid-head, long lashes; cosy clothes, no age cues.
- **Her paper window** (the morning's) across the bottom: her name on the pink tab, the caption (Monday, 19:58), the line
  typed in at 30 characters a second, her two pink pills for the choice ("Raid night. A big one." / "Nope. Tonight's all
  yours."; only line 4 changes, nothing is kept), a pink triangle that blinks when a line is done. A click, Space or Enter
  finishes a line, the next press goes on; a press within 0.35 s of a finished line does nothing. Six lines, about 30 s.
- **Sound:** her TV, clear (the living-room loop), and a soft FM pad (`prologue_pad`, `tools/sfx/prologue_music.py`: four
  chords, a glassy bell now and then, 64 s loop), a stand-in for Paweł's music. No title theme (it faded at the press), no voice.
- **Banked** as `prologue` (rev 1) in `lootnight.prefs` with the tutorials: a second new game goes title, launch; Show
  tutorials again brings it back. The testers' Skip intro skips it (its button is up during it); a player has no skip. The
  bots and the Playwright tests do not play it (they have no tutorials; `__lnTutorials` turns it on).
- **Tests:** `test/prologue.py` (the flow, the choice and its picture, the typing and the presses, the sound, the bank, the
  second new game, Skip intro, automation); `test/scripts/prologue_video.py` (stills of both states and a video with sound).
  `test/monkey.py` plays the opener like a player (it has tutorials on, and the opener needs a click).
- My calls: the opener plays when tutorials are live and `prologue` isn't banked, even with the tutorials switched off in the
  pause record (it is the premise, not a tip); the window's top row carries the caption on the right; the pad is four 16 s
  chords in D, nothing like the title's theme.

## 0.183.0 (2026-12-05)

**The first Monday's allowance and turn** (P2, #272; spec `claude/loot-night-prologue.md` sections 3 and 4, approved 2026-12-02 with
Paweł's corrections of 2026-12-03; docs/design/night.md, Onboarding). The first Monday in story order: she gives you an
hour, then asks, and you lie.
- **The allowance, 20:00 to 21:00 (`TURN_AT`):** her TV on the couch, her routine, visits, requests and Mood held, no Excel
  yet (its taskbar button and Tab are not there), her panel only the door and her TV. A still holds the allowance's clock. The
  town before the first run has only the cathedral lit; the other eight buildings are dimmed, unclickable, "Later. The boys
  are waiting." The boys' chat has two new last bubbles (Billy's "and careful with her tonight..." without "11 sharp", then
  Mike's "we're at the cathedral. get in"); Mike nudges once, "hello?? cathedral.", 15 s after Let's go if the party is
  still in town (a text bubble over the phone). `portal` (rev 2): "Click the cathedral to join the raid.", 6 s after Let's go.
- **The turn:** at the first calm moment past 21:00 (a walk or the floor map, no callout up for 20 s, no still, no visit)
  her voice from behind the door and her window with two pills, both the lie ("Done! Just work stuff now." / "Can't. The
  Q4 report's due."); the game crawls while it is up; unanswered it answers for him, at no cost. Her "Mhm. Don't stay up too
  late.", then Excel opens by itself, her routine starts (her panel's readouts come in) and the guided visit follows 30 s
  later: `steps`, her "Working hard? Cute.", `clear`. In that visit she does not wait for him to look busy.
- **Tutorial:** `tonight` rev 2 (the allowance), new `lie` (the old `tonight` lines, now true), new `back` ("Back to the
  raid:" / "Excel is your cover. Press Tab to go back to the raid."), `cover` moves to the turn and the guided visit is
  `steps` and `clear`. Copy marked *start* in the spec is placeholder.
- **Balance** (seeded Monday sims, seeds 1 to 4, before > after): good bot visits 4.75 > 2.75, depth 6.0 > 5.75, gold 374 >
  380, stars 3 > 3, no catches either way; idle bot catches 2.75 > 1.25, visits 4.0 > 2.5, stars 1.0 > 2.0, Mood 78 > 44.
  Monday is easier by the first hour's visits, as the spec expects.
- My calls, for Paweł's review: the allowance is week one's Monday only ("Monday, again" keeps it); `portal` counts from
  Let's go (the last bubble lands 3 s before it, #135); the question waits for a quiet moment instead of firing at 21:00;
  Excel stays up to `TURN_EXCEL_MAX_SEC` (45 s) so she can't be avoided; the town's buildings open once the party has been
  down; `back`'s title is four words, the lint has one exception for it. Details on #272.

**The desk fills in** (P3, #273; spec section 5; docs/design/night.md, the desk table):
- The game chat isn't on the desk until Ravenhold's welcome line; the Excel button comes with the turn; her panel is the
  shut door until her routine starts.
- The phone in your hand during the first launch moves right and down, off her panel, so the door shows (it was centred
  over her panel, #152).
- The town before the first run is dimmed with a dithered shade (three of four pixels) and the cathedral breathes gold.
- Her moment window stacks two pills that do not fit side by side.

## 0.182.0 (2026-12-05)

**Callouts that read the moment** (T5, #270; spec `claude/loot-night-tutorial-moment.md`, approved by Paweł 2026-12-04, which
calls it T4; docs/design/night.md, the tutorial; her.md, the snack run).
- **The moment test** beside the length rule: what a callout names is on screen, no contrast with something untaught, the
  scene shows the reason and the callout names it.
- **Variants and slots** in the registry: `{hero}`, `{room}`, `{condition}`, `{item}`, `{cause}` filled when a callout
  shows; a slot with no value fails its variant and the next is tried, down to a plain line with no slots. The registry
  test fills each slot with its longest value. F1 logs the variant, the slots and whether the target was on screen.
  Mood rises now carry a cause key, Goodwill gains already had their reason; neither draws dice.
- **The snack run shows why she doesn't look:** her phone in her other hand, lit, eyes down on it, and her note says
  "Made you a plate. Hang on, Mom's texting." (stand-in until Paweł's pose). From Thursday she looks up at the desk as she
  comes in (`SNACK_GLANCE_SEC` 1.4 s). The mechanic is unchanged. `snack` and `cans` say so; Thursday's New tonight
  says "On snack runs she now checks your desk for cans." (its Home app line goes: the Home app has its own Pointer).
- **The floor map:** `path` names skulls only when a card has them, else "Hover a path to read it."; the new `skulls`
  Pointer comes on the first later map with skulls, on the worst card's skulls, naming its condition. The map is never
  seeded for it.
- **The other lines:** `listen` names the room, `bank` comes when a hero is under 40% with this run's loot in the bag
  (not on floor 2) and names him, `gear`, `outpos` name the hero, `shop` the item it covers, `mood`, `goodwill`, `flow`
  what moved them; talking to her is `chatTab`, `chatHs`, `chat`, only the steps needed, each banked on its own;
  Tuesday's New tonight says what the door and the headset do; `text` and `battery` rewritten to the test.
- Wording-only changes keep their `rev`; the new steps are new callouts.
- Checks: `npx tsx test/tutorial.ts` (the lint and the resolver), `python3 test/skulls.py` (seeded: a first map without
  skulls shows the hover line and `skulls` fires on the first with them; a first map with skulls banks it),
  `test/tutmonday.py` and `test/tutweek.py` assert every callout up half a second had its target on screen.
  Seeded nights (good and idle seeds 1 to 3, a 3-night run) are byte for byte the same as 0.181.0.
  `tutmonday.py` now also fails on a `buzz` before the first fight; 0.181.0 does the same (#269).

## 0.181.0 (2026-12-05)

**The tutorial points with an arrow, not a dashed ring** (T4, #268; spec `claude/loot-night-tutorial-arrow.md`, approved by
Paweł 2026-12-04; docs/design/night.md, the tutorial).
- The marching gold ring, the copper ring and the callout's wedge are gone from every coach mark, in all three forms.
- A hand-pixelled 9 x 10 gold arrow with a void outline, shaded by rule from its mask (pale top and left, copper bottom
  and right) so the light stays upper left in all four directions. It bobs 3 px toward its target and back every 1.2 s in
  whole pixels (`TUT_ARROW_GAP`, `TUT_ARROW_AMP`, `TUT_ARROW_BOB_SEC`); nothing else moves.
- The callout sits behind the arrow (about 10 px farther from its target than with the wedge), centred on the arrow's
  axis. With no room on its side the arrow tries the opposite side, then the other two.
- A Heads-up that points (`asleep`) leaves its target undimmed, with no outline.
- Every target checked in the game (`test/scripts/tut_arrow_stills.py`, 46 stills): each arrow and callout inside the
  frame, no arrow over its target, no callout over its target. One anchor added: `loot` and `hold` point at the top of the
  drop's click area. The only flips: those two on a drop right by the bag panel go to its left.
- F1's tutorial line and log say which side each arrow took and whether it flipped.
- A test hook pins a callout up past every rule (for the stills). `test/lean.py` now waits a moment for its first coach
  mark (it checked the frame after the trigger, before the callout came up).
- No rule changed: seeded nights (`--import ./test/seed.mjs`, good and idle seeds 1 to 3, a 3-night run) are byte for
  byte the same as 0.180.1. `test/tutorial.py`'s six failures are the same before and after (since 0.169.0 a text buzz
  beats its phone ring).

## 0.180.1 (2026-12-05)

**F1 no longer makes the game flicker** (#267; docs/design/screen.md, Debug).
- The panel's live numbers (frame ms, the threat timer, the visit clock) change every frame, so the whole panel, sound board
  included, was rebuilt every frame: some 300 to 400 new word canvases a frame, each then style-read by the frame.
- Now the panel is four boxes (the live lines, the buttons, the live lines under them, the sound board), read every
  `DEBUG_LIVE_SEC` (0.25 s), and a box is rebuilt only when its words changed. The frame reads the panel's CSS once per word
  canvas instead of every frame.
- Measured headless (software rendering), F1 open against closed: title 60 fps against 60 (was 15); dungeon about 21 against 32
  (was 8.5, with stalls up to 430 ms; now none past 150 ms). The rest of the dungeon's cost is the browser compositing the
  panel, not the game's code (the JS per frame is the same open or closed).
- `test/fonts.py` reads F1's last line from its new box (`#dbgBoard`). No rule changed; no balance numbers.

## 0.180.0 (2026-12-05)

**Two stills: the Gaoler falls, and the Judgment** (#266; the stills handoff `claude/loot-night-stills-handoff.md`; docs/design/dungeon.md
"Wipes", Stills).
- **`gaoler_dead`** now uses Paweł's retouched source and his placeholder (the JPEG stand-in of 0.179.0 is replaced); his keys
  rattle once under it.
- **`the_fall`, new:** THE JUDGMENT / Iron angels fell burning and died where they landed. / Ravenhold was built on one of them.
  The first time a save's party goes through the cathedral doors to a run at floor 1, after the doors open, before floor 1
  loads; the launch's far thunder under it, low and pitched down. The party waits at the doors until it has played on screen
  (held while the RPG is away); never twice on a save; a new game plays it again. My call on where, for Paweł.
- **No tutorial callout overlaps a still**: nothing starts under one, and one up steps aside and comes back after.
- **Fixed:** in town the doors' fade to black was drawn over a still, so `the_fall` played black; and a click to skip a still or a
  wipe's screen that landed over a hero started a party drag instead (in town the party stands mid-screen).
- **The fake pass is Paweł's method now** (`tools/art/fakepass.py`): the palette and the 4 x 4 Bayer read from the renderer,
  `--offset` (share from the top), `--gamma`, `--contrast`, `--spread`, a contact sheet per still in `tools/art/out/`. It
  reproduces both of his PNGs from his sources pixel for pixel.
- Both ids are in `PLACEHOLDER_ART`: the release build fails until Paweł's `own/` art replaces them.
- F1: "Gaoler dies" and "The Fall". Tests: `test/stills.ts` (new), `test/stillsplay.py` (new, both stills in the game),
  `test/placeholder.ts`. GIFs: `docs/review/stills/`.

## 0.179.0 (2026-12-04)

**Wipes: back to town, and the Gaoler throws you out until his first kill** (#256 B; docs/design/dungeon.md "Wipes"; the handoff
`claude/loot-night-gaoler-gate.md` 5 and 6).
- **The Sextons' death screen is cut** (Paweł: Age of Judgment is a mock MMO; a wipe sends you back to town like any MMO). Kept:
  the losses at the fall, the 2 s hold, the skip from 2.7 s (never the save's first wipe), the unseen rule, the death cries.
  After the hold: black, a short loading screen ("Ravenhold", "Returning to town", the bar, 1.5 s), the town with the run end
  card. Their sprites, scene, title and four sounds (bell, grind, heave, breath) are gone; the world doc's §5b is retired.
- **Until the Gaoler's first kill a wipe keeps what the party wears** (`gaolerMercy`, saved as `gaolerDown`). Worn items
  found this run stay on and are banked; the bag's run items and the gold still go. Checked first (6.1): a wipe did take
  worn gear found in the run. His scene plays instead of the loading screen: the hold, his three bubbles (over him on floor 5,
  at the right edge with his voice far off elsewhere), the enemies stepping back, two turnkeys (the Gravediggers) walking in,
  bending and taking the fallen by the ankles, the drag; in the dark the doors and the bodies in the water; the still on the
  cathedral steps with its card (THROWN OUT); the town and the run end card ("Thrown out", "Kept what they wear"). The first
  scene's script is fixed and can't be skipped until one has been watched to its end on screen; later ones draw from pools,
  no line twice in a row. New sounds: his voice (a growl through the muzzle), his keys, the drag, far thunder.
- **His first kill:** his last words, the feed line once per save, his mercy off, and **the first-kill still** (THE GAOLER
  FALLS) after his loot, before the floor map (which waits under it).
- **One still component** (`data/stills.ts`): black, the picture, the three-line card in the bottom 16%, a fade; skippable from
  2.0 s; held while the RPG is away; seen once per save. A new still is a data entry and a picture. Cinzel is baked with every
  capital now, so a new card title needs no re-bake.
- **Placeholder art:** `gaoler_dead`'s stand-in made by the fake pass from Paweł's test image (contact sheet in `tools/art/out/`).
  The release guard now also loads every placeholder file as nothing in a release build, so none of its bytes ship even
  with the `own/` files in (they did before: `test/placeholder.ts` checks it).
- **Retry check** (section 7): the `equipRate` 0.5 bot that wipes at the Gaoler keeps its worn gear, runs floors 1 to 4 again
  equipping everything, and wins its second attempt 96% of the time (142 of 200 came back; the prepared bot's first attempt 94%).
- Tests: `test/thrown.ts` (new), `test/fallen.py` (rewritten), `test/placeholder.ts`, `RETRY=1 npx tsx test/gaoler.ts`; GIFs
  `python3 test/scripts/gaoler_gifs.py`. Balance: the fight is unchanged; only what a wipe before his kill costs (worn gear).

## 0.178.0 (2026-12-04)

**The town portal only on the floor map; skill tooltips off the fight and short; no tooltip on the Equip buttons** (#258, #259, #263, #260;
docs/design/dungeon.md Runs, screen.md). Built in another session as 0.177.0, applied over 0.177.1 as 0.178.0.
- **Extraction only between floors** (#258, Paweł: a "one more floor" gamble). The Town portal plate is gone from the dungeon
  floor; it is only on the floor map. The rule says so too (`canLeaveDungeon`: the map's phase, not under the Pilgrim's
  oath), so no other path leaves mid-floor. Down on the floor the corner gets a third line while the run holds something,
  "unbanked 3 items · 120 g" (hovered: lost if the party dies, banked by the portal on the floor map), so the stake stays in
  sight. The plate's label drops a zero part ("bank 120 g", was "bank 0 · 120 g"). The portal's tooltip loses the fight
  and floor-loot lines and says it opens only here. The tutorial's `bank` pointer (rev 2) comes when the map opens after
  floor 2 or with a hero under 40%: "A wipe loses this run's loot. The portal keeps it. It opens only here."
  The map's away pick never banks (look away at the map: one more floor), as before.
- **Skill tooltips dock at the top of the battle area** (#259), over the band, centred on the hovered skill's column, not
  next to the pointer above the bar where they covered the fight. Rejected: below the bar (off the monitor, over the
  taskbar and the phone). Other tooltips unchanged.
- **Skill tooltips cut to the point** (#263, Paweł). The head: "Ward · X · 14 s cooldown" (the real cooldown, every reduction
  in: `cooldownOf` in battle.ts, which the cast now uses too); an ultimate shows "40% charged". The dark lines: one short
  line only on the skill that leaves a mark ("Taunted enemy targets the caster.", was "Taunted: it attacks only the knight.
  With Ward up..."; Staggered, Chilled and Judged rewritten the same way); skills that cash a mark in (Backstab, Fire,
  Ward) say it in their bright line already. Removed: the cooldown explainer and "Locked. Buy it in town..." (the
  tutorial will teach the skill tree). Frost's bright line drops ": Bash shatters it" (its mark line says it, with the
  number). Autocast's line shortened to "Autocast on. Right-click to switch."
- **The Item details Equip buttons have no tooltip** (#260): "Dutch +4" says it all. The other buttons keep theirs.
- Tests: the rule tests that left mid-floor now end the floor first; `pack.ts` checks the portal is refused mid-floor, opens
  on the map and stays shut under the oath; `plaintips.py` hovers the stake line and the map's portal; `runcard.py` and
  `scripts/juicevideo.py` end the floor before the portal. No balance change in the sims: the good bot already banked only
  at the map (good: 3 runs, 4 floors before and after). Players who used the mid-floor portal as an emergency exit lose it:
  watch wipes in the playtests.

## 0.177.1 (2026-12-04)

**No red veil when dragging an item over the fight** (#257; docs/design/loot.md). Paweł: the player is taught that the fight
is a discard zone, so the screen need not turn red. The crimson dither, the border and the "Release to discard" plate are
gone (`DISCARD_TINT`, `DISCARD_TINT_HOT` removed); the zone, its rules and the bin's glow are unchanged. `test/discard.py`
now checks there is no veil.

## 0.177.0 (2026-12-04)

**A downed hero kneels; a wiped party lies down** (D1 #262; docs/design/dungeon.md "A downed hero kneels; a wiped party lies down"). Art only.
- Paweł on 0.176.0: a downed hero can still be revived, so he no longer lies down. He reels and sinks to his knees, dark (0.55),
  and on the walk **limps** along with the party, hunched, the bad leg's step short and dipping. A revive gets him up off his
  knees under the relight sweep.
- **The prone bodies are the wipe's:** when the last hero dies he falls all the way, landing on his cry's thump, and the ones
  kneeling go over in turn (from 0.5 s, front first, 0.15 s apart).
- **Dutch falls forward onto his shield** (Paweł), head toward the enemy, sword arm flung out ahead; the others as in 0.176.0.
- **The hold shows the bodies:** its vignette closes in on the party, not the screen's centre, a cold light comes up on them,
  and their tone rises to 0.85 over the 2 s (`DOWN_POSE.wipeTone`). Before, the party at the screen's left edge was gone into
  the dark by about 1.5 s.
- Tests: `npm test` 58 of 58, `test/downed.py` and `test/fallen.py` pass. Stills: `test/scripts/down_pose_stills.py`. Balance: none.

## 0.176.0 (2026-12-04)

**A downed hero lies down** (D1 #262; docs/design/dungeon.md "A downed hero lies down"; spec: the project doc `claude/loot-night-down-pose.md`). Art only.
- Paweł: the dead hero was the standing figure darkened, which read as a hero still up. Each hero now has his own prone body
  (`render/page/prone.js`: Dutch on his back with the shield half under him, Hixx curled under his hood, Hudzor face down by
  his grimoire, Arkbishop on his back with the pole along him), head left, drawn from a spine that goes over, never a rotated
  frame. The fall lands on each cry's body-fall thump (measured: 1.03 to 1.65 s, not the spec's 0.5 s) with dust and the gear
  clattering; the get-up is the fall played back under the relight sweep, which climbs the body from the feet. On the walk the
  body lies and slides with the party. A down hero with no death seen (reload) lies at rest, never mid-fall.
- The dead tone is lifted from 0.3 to **0.55** (`DOWN_POSE.dark`): a body this low was lost against the floor (Paweł's call).
- New: `systems/downpose.ts` (the view's pose from the death clocks), `T.DOWN_POSE`, `test/scripts/down_pose_stills.py`.
  Not built: the Sextons' lift from the prone pose (the death screen draws from standing sprites), the Spark glint (Paweł to say).
- Balance: none. Nothing in the rules reads the pose; `npm test` 58 of 58, `test/downed.py` clean.

## 0.175.1 (2026-12-04)

**Phone text bubbles fixed: position, look, and the screen lights** (#261; docs/design/party-voices.md 5a; spec: the project doc `claude/loot-night-phone-bubbles-fix.md`).
- **The screen did not light because** the lying phone showed the Banners state only for an item in `n.interrupts` (her and the
  boss's waiting texts). `textIn` never made one, so the boys' chat, her answers and the away texts floated bubbles and left the
  screen off. `textsWake` (systems/texts.ts) now feeds the same state from the bubbles' clock: every face-up text lights the lock
  screen from that frame, in the sender's colour (the desk light takes her pink, the boss's moss, The Boys' violet), while a
  bubble is up plus `TEXTBUB_LIT_AFTER_SEC` (1.5 s). Face down, in hand and in a call are unchanged.
- **Look:** the bubbles are the in-hand thread's own bubble (`phone.js` `bubble`), flat at 1:1: dark grey with moon text, hers in her
  mauve, 4 px corners, a tail pixel pointing down at the phone, and a header (7 px avatar and the name in the contact's colour)
  per run of one sender. At most 96 px wide, two lines then an ellipsis. They slide up 3 px and fade in over 0.15 s (a new
  palette-exact dither fade, `FADE_I` in the engine) and fade out over 0.3 s. The gold timer chip and click-to-open stay.
- **Position:** the stack hangs from the phone's projected top edge, centred on it, older bubbles straight up. The phone's top edge
  is only ~20 px under the taskbar, less than one headed bubble, so (Paweł's call) the stack starts lower, over the phone, with its
  top just under the taskbar. It shifts left, never right, to clear the keyboard's projected quad and the cards, and drops the
  oldest if it cannot. All rects come from the camera and `RSZ` (`PK.deskGeom()`); none typed in.
- Tests: `test/textbubbles.ts` (the Banners state for every sender, the lit-time, the other phone states), `test/textbubbles.py`
  (rects against the keyboard, game screen, taskbar and cards; the lit screen on real pixels; a native-resolution comparison with a
  thread bubble: identical but for the 12 outside-corner pixels). No balance change.

## 0.175.0 (2026-12-04)

**Discard by dragging onto the fight, and the T key** (#257; docs/design/loot.md; spec: the project doc `claude/loot-night-discard-drag.md`).
- Drag a bag item, a worn piece, a map or a feather onto the dungeon battle area and release: it is destroyed, nothing back.
  While you drag, the picture gets a crimson veil and the plate "Release to discard", the bin glows, and the field ignores
  pillar hover, the goblin and the skill bar. No zone in town, on the floor map, at a curio, over the phone, Energy break or
  Cuddle, on the death screen or in Excel. Released elsewhere: it flies back. Equip is still the party cards and gear slots.
- Protection: a locked item is refused ("nuh-uh", no veil). Common, uncommon, rare, maps and feathers go at once with the feed
  line "Discarded: <name>." in their colour. Epic, legendary and unidentified ones open a confirm card in the Item details spot
  (Discard / Keep, the grey cross and Esc are Keep, T again is Discard); the item stays until you choose.
- T on a hovered item (bag, gear, map, feather) follows the same rules, in town and in the dungeon.
- A discard is never a floor drop: no pillar, no hold timer. With the BAG FULL card open, the drag or T swaps the item for the new
  drop, as clicking it does; with a floor drop waiting, discarding frees the slot and the hold keeps running.
- First time the bag is full, the tutorial pointer (`bagfull`, rev 2) says "Drag an item onto the fight, or hover it and press T,
  to throw it away." The spec asked for a pinned feed tip, which stopped existing with #141; the pointer is the same slot today.
- The trash can, Drop, auto-salvage, locking and Light Fingers are unchanged. Tests: `test/discard.ts` (rules, in `npm test`),
  `test/discard.py` (the drag, the card and T in the browser). No balance change.
- For Paweł's review (his calls): the field discards even over hero sprites; no zone in town; T again confirms; the tip; the
  feed line.

## 0.174.2 (2026-12-04)

**Elites drop more on floors 1 to 4** (#255, 3; docs/design/dungeon.md, Gear supply). Paweł's pick after 0.174.1: more early
supply from elites and the boss, not from every kill.
- `EARLY_ELITE_DROPS` (3): on floors 1 to 4 an elite pack's lieutenant drops three items, the first a rare or better (was
  one). `EARLY_DROP_MULT` stays 1 (off). The Gaoler's own drops come after the fight and are unchanged.
- **It helps less than hoped.** 5 of 6 slots in 70% of runs (64% before; target 90%), 28 items found against 27: the bot meets
  few elites, since an elite is a route card and the away pick never takes one. Six drops per elite gives 69%, so the count
  is not the limit; how often an elite appears is.
- The Gaoler table is unchanged within noise (80 runs a row, 4 heroes): 93 / 76 / 31 / 5 / 0% and 33% never answering. The
  rows that missed in 0.174.0 still miss (28 to 31 at half gear, 5 at a quarter, 33 never answering).
- Pace: good bot depth 5.7 against 6.1 (16 seeded nights), wipes 0.19 against 0.06 (3 of 16 nights on the Gaoler's floor).
- Needs Paweł's call: a guaranteed elite route card before the Gaoler (floor 3 or 4) would raise the supply on every run.
- `test/echoes.ts` flaked about 1 run in 8 since 0.174.0 (the boss-enrage check): its fixture left the boss's reserve in, and a Shaman
  joining healed the now much bigger boss back over the 25% line. The fixture clears the reserve; 30 runs in a row pass.

## 0.174.1 (2026-12-04)

**Gear supply: the early-drops knob, off** (#255, 3; docs/design/dungeon.md, Gear supply). Paweł's answers: the party is
always four heroes (the three-hero numbers in 0.174.0 are dropped), and the gear supply gets more early drops.
- `EARLY_DROP_MULT` (x`DROP_CHANCE` on floors 1 to `EARLY_DROP_UNTIL`, 4). At 2 the 5-of-6-slots target is met (97% of runs
  against 63%; 31 items found against 27) and the Gaoler table after retuning (KILL 40) is 91 / 76 / 33 / 7 / 0% with 24% never
  answering and 1% half gear never answering (200 runs a row, four heroes): five rows inside the table, two a point out
  (76 and 7), the never-answering row 16 points short.
- **But it moves the first night.** 16 seeded good-bot nights: depth 6.1 at 1 (as shipped), 4.9 at 1.5, 3.7 at 2, with
  visits 4.6 / 4.4 / 3.3. Each extra drop costs pickup time, so the night's clock runs out before floor 5. That breaks "floors
  1 to 4 and pacing unchanged", so the knob ships at **1 (off)**: 0.174.1 plays as 0.174.0.
- Needs Paweł's call: cheaper pickups for the early drops (so the extra items do not cost the time), or the early elites and the
  boss dropping more instead of every kill, then the table is re-run.

## 0.174.0 (2026-12-04)

**The Gaoler is a real first boss** (#255 A; the wipes are #256 B; docs/design/dungeon.md, Bosses). Until now he was the floor's
enemy with a big move every second action: a prepared party won 99% of the time and a bare one 24%. Now his fight is a fixed
one, and the gear in the bag decides it.
- **Fixed HP and a clock.** HP is `GAOLER_REF_PARTY_DPS` (332, measured) x `GAOLER_KILL_SEC` (42), so a prepared party needs
  about 42 s. Smash comes on a clock (8 s, then every 9 s), costs every hero 10% of a prepared hero's max HP (not armor,
  as before), and from the third Smash each is 0.35 heavier than the last (x1, x1, x1.35, x1.7 ...). The chain never resets.
  Smash #1 and #2 cannot kill a full-HP hero, however bare (checked). The boss shows a CHAIN tag and "Smash x3" from the third.
  Bellringer and Inquisitor are unchanged (their rules still use `BOSS_SLAM_*`).
- **Gear supply.** Auto-salvage never eats an upgrade for someone in the party. On floors 1 to 4 a drop weights an empty gear
  slot of the party `EMPTY_SLOT_BIAS` (30) against 1.0. Nothing equips for the player.
- **Boys and the door.** The party never takes the stair onto a boss floor by itself while you are away: it says it waits.
  A BOSS_NEXT trigger (9 singles, 3 threads) says "check the bag". A boss wipe puts a line on the run card by the fight's
  state (boss above half HP: the fight was too long, else so close), then the answer. Never a readiness number.
- **The harness.** `test/gaoler.ts` plays seeded nights with a bot that wears `equipRate` of the upgrades it finds and
  answers Smash or never does. `npm test` runs its 10 rule checks and a 5-run quick pass; `STRICT=1` fails on a table miss and is
  not in `npm test` yet (below).

Before (the old Gaoler, four heroes, no Souls) and after, wins per 200 runs (80 for the old):

| Gear worn | all | 75% | 50% | 25% | none | all, never answers | 50%, never answers |
|---|---|---|---|---|---|---|---|
| Table | 85-92 | 60-75 | 30-45 | 8-15 | 0-3 | 40-55 | 0-10 |
| Old | 99 | 91 | 80 | 50 | 24 | 27 | 1 |
| 0.174.0 | 93 | 73 | 28 | 3 | 0 | 36 | 1 |
| 0.174.0, 95 Souls (100 runs) | 91 | 71 | 38 | 4 | 1 | | |

- **Four rows are outside the table:** 93 (prepared, band to 92), 28 (half gear, band from 30), 3 (quarter gear, band from 8) and
  36 (all gear, never answering, band from 40). The first two are inside the sampling noise (about 3 points at 200 runs); the other
  two are 5 and 4 points short. More than twenty short sweeps (40 to 80 runs) did not find a setting that fits all rows: making the away row
  higher lifts the prepared row over its band. With 95 Souls (slot-2 skills) everything but the quarter-gear row fits.
  `STRICT` stays out of `npm test` (CI blocks releases on it) until Paweł picks a setting or loosens a row.
- **A party of three** (no Hixx) wins 25 / 8 / 3 / 0 / 0 / 5 / 0%: the numbers above are for four heroes. Which party is the
  first attempt's? Open question on #255.
- **Gear supply:** the bot has 5 of 6 slots per hero in 63% of runs with all gear worn (the target was 90% of runs; 4 heroes
  = 24 slots, and the drops on four floors, about 27 items, are the limit, not the bias: 72% at bias 200 against 63% at 30, in 80-run sweeps).
  Needs more early drops or a pity rule, or a relaxed target. Open question on #255.
- **Pace unchanged** (16 seeded nights each, bias on vs off): good bot depth 6.1 vs 6.0, end clock 1:03 vs 1:05, Noise 74 vs 76,
  wipes 0.06 vs 0.06; idle bot depth 4.8 vs 4.9, caught 2.31 vs 2.31, wipes 1.12 vs 1.12. Slots filled 22.4 vs 19.0 of 18+.
- **Other:** `LN_TEST=1` in `npm test` runs a quick pass of the new harness; the Souls row shows that a fresh save answers with
  Taunt alone (slot 2 needs the s2 node, about 95 Souls). The Bellringer's and the Inquisitor's wipe lines are mine and are
  placeholders. The Gaoler's HP is fixed: if the boss rotation repeats him at floor 20 he is not scaled.
- Also in this build, from the same issue's setup (committed earlier, Refs #256): the Gaoler's "thrown out" still as a
  dev-only placeholder with its fake pass (`tools/art/fakepass.py`) and a release-build guard that refuses placeholder art
  (`src/config/placeholders.ts`, `vite.config.ts`, `test/placeholder.ts`).

## 0.173.0 (2026-12-04)

**The twist hint returns, in a mirror where the vinyl poster was** (#254; docs/design/night.md, the title screen).
Paweł's answer to the two calls left on #253: the hall picture behind her would reflect her back, but the framed vinyl
poster beside her hangs exactly where her face would show in a mirror.
- The poster is a framed mirror in the picture now: a 2 px frame, dark blue glass with a faint warm sheen from the hall
  door, and her reflection in it, cut from the painting itself (her head and shoulders at the painting's own resolution,
  flipped, at 0.7, darker and cooler, faded into the glass), so it matches the art and follows it when he redraws her.
  `tools/title/photo/bake.py`: `MIRROR`, `REFLECTION`, `mirror()`. Outside the frame (x 190 to 234, y 191 to 272) the
  picture is bit-identical to 0.172.0 (checked: 0 pixels differ).
- The twist is back as designed in #198: every 17 s, for 0.22 s, the reflection's two eyes go crimson (2 x 2 px each,
  easy to miss on purpose). Checked in the build: the frame differs from the same frame without the twist in exactly
  those 4 pixels at t 16.9 and 33.9, and in none at 16.7, 33.7 or 0.9. `TITLE_TWIST` stays Paweł's switch.
- The title's reference stills are remade for the mirror, and `08-twist` is added (`test/scripts/title_stills.py`,
  `test/title.py`).
- #209: Paweł's call, nothing to change. She reads as an adult in the reference character he gave the generator, and
  the painting is a placeholder until he redraws the art by hand and makes her look older.
- No rule or balance change: the good and idle sims are as in 0.172.0. A title frame costs 1.3 ms (intro frames at most
  8.7 ms) on this machine today.

## 0.172.0 (2026-12-03)

**The title screen on Paweł's painting** (#253; docs/design/night.md, the title screen). The title's background is now
his painting (the room over his shoulder, her lit in the hall doorway); the lockup, the Goblin Fuel badge, the text, the
intro and the press fade are what they were, and everything that moved before moves now.
- The picture: the painting cropped to its centre 16:9, scaled to 640 x 360 and put into the title's 16 colours with the
  overlay's own 8 x 8 Bayer dither (`tools/title/photo/bake.py`; the source is kept in `tools/title/photo/source/`). The
  logo parts, their shadows and the badge do not depend on the room behind them, so the parts atlas is unchanged
  (checked: the old room plus the atlas rebuilds the old picture with 0 pixels different).
- What moves, re-aimed: the Shadow Crypt fight on his monitor's lit glass (89 x 44 px, cut by his shoulder); the window's
  city and rain on the painting's own skyline (four blocks of flats, the TV mast and its beacon); dust warm in the hall
  door's light and cool above the monitor and by his head, none in front of her, each speck dark on a lit wall and light
  in the dark; her blink (the whites of her eyes painted with skin, 0.18 s every 4.7 s). The moving parts never paint
  over the lockup or the badge.
- `title.js` reads those places from the meta (mast, sky, city, dust zones, blink and twist pixels) in place of the old
  picture's numbers. The cool dust no longer leaves its zone after 3.7 to 9 minutes on the title (the old formula went
  negative).
- **The twist hint is off**: it was her reflection in the hall mirror and the painting has no mirror (`twist: []`;
  `TITLE_TWIST` stays, and draws nothing). A call for Paweł on #253 (answered in 0.173.0, #254: the poster is the mirror).
- **The adult-woman rule (#209), flagged for Paweł on #253:** she is lit now, where the old title had her as a backlit
  silhouette. Her proportions measure as an adult's, but the hoodie, the bare legs and the round face lean young at
  this size; the fix would be in the painting.
- Tests: `test/title.py` compares the live frames to stills that are now the build's own
  (`python3 test/scripts/title_stills.py --ref`; the twist still became a blink still), all pass; a title frame costs
  2.2 ms (0.171.0: 2.6 ms, same browser, steady state); `npx tsc` clean; 55 of 55 rule tests; monkey 0 errors, 0 bad
  state; the bot sims (good, idle) still run; no rule code changed (the diff is the title's drawing, a comment
  in `tuning.ts` and the version), so no balance numbers moved.

## 0.171.0 (2026-12-03)

**Ravenhold's chat: a variety pass** (#252; docs/design/town-chat.md). The players in town said the same 51 lines in any
order. Now 256 sincere lines in nine categories, ten personas fixed per name, two-turn threads that never resolve, decks
saved across visits and reloads, and a pool of 33 names of which a third of the street's cast changes each night.
- The lines: 163 singles and 42 two-turn threads (93 turns), each with a category (party, trade, chore, prep, newbie,
  opinion, flex, guild, greet) and a place (the gate, the square, a building's door, any). The voice is the test: sincere,
  no memes, no real game or film, no em dash, 26 characters at most after the slots are filled, nothing about her, the
  room or the night, advice that never teaches. Slots read the live game: `{floor}`, `{role}`, `{building}`, `{n}`,
  `{price}`, `{rarity}`, `{name}`.
- Ten personas (recruiter, waiter, prepper, know-it-all, trader, newbie, flexer, guilder, excuser, social), each with
  category weights and a few lines of their own. A name has one persona for good: Vex asks for a tank on any night.
- The cast: 33 names, 3 or more a persona. Each night's town shows 13 figures as before (4 at the gate, 7 runners, 1
  dancer, Sir Pwnsalot at the portal), rolled the first time that night's town is drawn; `TOWNCHAT_ROTATE` 4 seats change
  from the night before, and a regular who left can come back.
- Picking: speaker, then category by his persona (a door pulls chore and trade up), then a card from that category's
  deck. Decks are drawn without replacement and kept in the prefs bank (`prefs.town`, apart from the save), with a
  15-minute no-repeat by template. About one turn in four starts a thread (`TOWNCHAT_THREAD_P`); the second line comes
  0.5 to 1.0 s after the first from the nearest on-screen player of the right persona; still one bubble at a time.
- The deck did not reset on a town load before (the used-set lived for the page session); it was lost on every reload,
  and 51 lines lasted about 5 minutes. `PLAYERS` held 12 fixed names plus the portal runner.
- Same as before: the bubble's look and timings (2.2 s + 0.08 s a character, 2.6 to 4.4 s, a 1.2 to 3.4 s gap), one
  bubble at a time, buildings, hover, tooltips, panel, clicks. A 20-minute seeded run says 10.2 bubbles a minute against
  the old town's 10.6. The widest bubble is 152 px (the old one's was 147).
- Rules and balance unchanged: the engine uses its own seeded dice (0 draws from `Math.random`) and no rule reads it.
  Seeded sims (`good` and `idle`, seeds 1 to 3, Monday, Thursday and Friday, and a 3-night run) print byte for byte the
  same summary as 0.170.0; 16-night unseeded runs of each, before and after, agree within their noise. The town's frame
  time: 5.09 ms against 5.33 ms (`test/scripts/townperf.py`).
- Threads are 16 to 18% of the turns, not a quarter: the 15-minute no-repeat spends a limited thread pool faster than it
  refills. 42 threads were written (the brief said about 30) to hold it there. For Paweł to cut or add to: the table in #252.
- Docs: `docs/design/town-chat.md` (the spec, with "As built"), `town-crowd.md` §2's line list is now a pointer to the pool,
  `party-voices.md` allows talk about the player's life and girl as long as it never teaches (#251's reply).
- New: `src/data/townchat.ts`, `src/systems/townchat.ts`, `tools/townchat-check/check.ts`, `test/townchat.ts`,
  `test/scripts/townperf.py`; `test/crowd.py` checks the cast, the personas and the threads.

## 0.170.0 (2026-12-03)

**The party's voices, part 4: away texts and coming back** (#251; docs/design/party-voices.md section 5b). While the RPG is
not in front the boys text you; when it is back one of them answers.
- Away is Excel, mid alt-tab, the monitor off, a minigame or the cables, her on your lap, the lean-in view (in the
  dungeon or on the steps in Ravenhold); a peek at the door is not. After `AWAY_GRACE_SEC` 12 s it is an absence: a text
  every `AWAY_TEXT_SEC` 7 to 12 s over the phone and in The Boys' chat, noticing until 30 s, nagging until 70 s, then
  giving up or mutinying. About one in four says what the party is doing, and with a rare holding on the floor Mike
  counts its real timer. At most `AWAY_MAX_TEXTS` 10 an absence (a thread counts as one), then only events.
- Events while away go out as texts: a wipe (with the gold it cost), a boss pulled, a rare held on the floor, a legendary,
  the party low, the goblin. The other bubble moments are dropped while you are away. The third absence in five minutes
  opens on "again?" lines with the real count.
- Coming back after 12 s or more, within a second one of them answers in a party bubble: a recap if something happened
  (wipes with the real deaths and gold, the boss down, an epic), "again", or a plain welcome back.
- The buzz is 0.169.0's: each burst of texts buzzes once and adds `PHONE_BUZZ_NOISE` 4, so stepping away costs a little
  Noise while she is near. Texts are no voice over the party: they use the phone's own sink, so the bubbles' one at a time
  and 8 s gap are untouched.
- Text and Noise only. The party draws from its own dice (the seeded nights are untouched). Seeded sims (good and idle,
  seeds 1 to 3, Monday to Thursday, and Friday seeds 1 and 2) print byte for byte the same summary as 0.169.0, though the
  texts do fire in the Friday ones (the good bot has 2 absences, the idle 1). A seeded 150 s
  absence (`test/away.ts`): first text at 12 s, 10 texts, all three tiers, one welcome back 0.03 s after returning. Frame
  time with a text up within 1 ms (`test/away.py`: 16.1 vs 17.3 ms).
- New: `src/systems/away.ts`, `test/away.ts` (rules) and `test/away.py` (Chrome); `party.ts` got a second sink and the
  absence's hooks; `loot.ts` says `EV_RARE` when a hold starts; `dungeon.ts` notes a wipe's gold.

## 0.169.0 (2026-12-03)

**The party's voices, part 3: texts over the phone, and the buzz** (#250; docs/design/party-voices.md section 5a and 5c).
Every incoming text now floats over the lying phone, and the first of a burst makes Noise.
- The bubble: a flat grey chat bubble in the desk's own pixels, the sender's name in his or her colour (Babe, Boss,
  Billy, Mike, Lance), Tiny5. Up to 3 (`TEXTBUB_MAX`), each up for `TEXTBUB_SEC` 3.5 s + `TEXTBUB_PER_CHAR` 0.06 s a
  character, then a `TEXTBUB_FADE` 0.3 s close. Stacked up and to the right of the phone, newest nearest it; a run from
  one sender shares one header. It stays on the desk and the keyboard: under the monitor, right of her panel and the
  phone, left of the YOU card.
- Who sends: her texts and replies, the boss's, and every line the boys post in their chat. A text that arrives face down,
  with the phone in hand or in a call is only in the chat. Her text waiting for an answer carries a gold timer chip (the
  seconds left) on its newest bubble.
- A click on a bubble picks the phone up at that chat (her chat, or The Boys); a click on the phone while one is up opens
  the newest one's.
- The buzz: the first text of a burst (texts less than `PHONE_BURST_GAP_SEC` 3 s apart are one burst) buzzes once and adds
  `PHONE_BUZZ_NOISE` 4 Noise, through the one Noise meter, so the hearing model decides what she hears. Face down: no
  buzz, no Noise. The first one rings a tutorial Pointer, "Phone buzzed. Face down: silent." (`buzz`).
- Balance: Monday to Thursday seeded sims (good and idle, seeds 1 to 3, and the 3-night campaign) are byte for byte the
  same. From Friday (`DAY=4`, the phone and the boys are on) the buzz applies: idle seed 1 average Noise 5 to 6, idle seed
  2 11 to 12, good seed 1 ends 4 s later (`gwEnd` 31 to 51 from one shifted event), good seed 2 unchanged.
- New: `src/systems/texts.ts`, `test/textbubbles.ts` (21 checks) and `test/textbubbles.py` (frame time with bubbles within
  1 ms of without: 16.3 vs 15.6 ms; click; face down). The old "only calls buzz" rule in desk.md is now "a text buzzes
  once".

## 0.168.0 (2026-12-03)

**The party's voices, part 2: the bubbles** (#249; docs/design/party-voices.md sections 3 and 6). Billy, Mike and Lance
now talk in the dungeon, in bubbles over their heroes, and wait on the cathedral's steps in Ravenhold.
- The bubble: the town's look, bigger (up to 3 lines of 28, the name in the class colour, pops open in 0.1 s), over the
  speaker, clamped to the battle area, one at a time. It is never over an enemy's cast bar, a curio's window, the floor
  map or a pending Backstab; it waits (up to `PARTY_HOLD_SEC`, 4 s) and is said when the spot is free, or dropped. In a
  fight only one-line lines; a long line is cut when a fight begins. Dutch never speaks, a downed hero still does.
- Pace: ambient lines `PARTY_AMBIENT_SEC` 25 to 45 s (they keep their own pace, apart from the 240 s same-moment gap),
  moments at most one per `PARTY_BUBBLE_GAP_SEC` 8 s, about one turn in four a thread. The dungeon's moments moved from
  the phone to the bubbles and gained the pull, a floor's start, a curio, the door, gold, the goblin, a hero down or
  revived, loot left and a banked run (in Ravenhold, as a town bubble). Nothing goes into the game's chat any more for
  them; the 20:00 chat, the call and the plug stay on the phone.
- Name tags over Hudzor, Hixx and Arkbishop between fights (hidden in fights and while one speaks). Cosmetic idling,
  drawn only: Hudzor hops and runs a step ahead and back, Hixx crouches over the fallen, Arkbishop sits at a stop, all
  three hop when a boss goes down.
- Ravenhold: the three stand on the great door's steps with their tags (outside the crowd's thirty names) and speak the
  TOWN lines in the town's bubble (cap 26); the crowd's own chat waits while one of them speaks.
- Found and fixed on the way: the 15 min no-repeat rule compared a line's template, not what was said, so a "{time}" line
  could come twice; it now compares the filled text.
- Balance: unchanged. The seeded sims (`good` and `idle`, seeds 1 to 3, and the 3-night run) are byte-identical to
  0.167.0. The live area's frame cost with the bubble and tags on or off is the same within noise (13.8 ms each, headless
  software rendering; `PK.benchLive`).
- Tests: `test/bubbles.ts` (new: where a bubble may not be, one at a time, fight one-liners, the 8 s gap, a seeded 20 min
  soak that checks every frame, Ravenhold); `test/party.ts` and `test/boys.ts` follow.

## 0.167.0 (2026-12-02)

**The party's voices, part 1: the lines as data** (#248; docs/design/party-voices.md, party-lines.md). Billy (the charger),
Mike (the loot goblin) and Lance (the martyr healer) get a line pool of their own: 548 single lines and 56 threads
(181 turns) in 156 rows, kept in `docs/design/party-lines.md` and generated into `src/data/party.gen.ts` by
`tools/party-lines/gen.py`. The old in-dungeon lines of The Boys' chat are replaced by it (section G of the lines doc);
the real-life ones (the raid invite, you missing their call, Raid night?, her on her way, a clean tab-out) stay on the phone.
- `systems/party.ts`: which line, who says it, when it may not be said. Decks per pool (no line again until the rest
  are said), no line again within 15 min, 240 s between two lines for one moment, one voice at a time, a thread's next
  turn picked when the line before it ends and dropped if its moment has passed. Slots `{time} {pulls} {revives} {secs}
  {floor} {gold} {deaths} {n}` read live game data. Its own random generator and its decks live in the player's prefs
  (`lootnight.prefs`), not in the save: no repeat across visits, nights or a new game.
- Until the bubbles (0.168.0) show them, the dungeon's lines still land in The Boys' chat, 40 s apart as before.
- `tools/party-lines-check`: counts the lines and fails on a cap breach (fight 28, bubble 56, away 60, Ravenhold 26,
  slots counted at their largest), an em dash, a banned term, or a capital or "!" in a Lance line. 0 failures.
- Balance and play: unchanged. The seeded sims (`good` and `idle`, seeds 1 to 3, and a 3-night run) are byte-identical
  to 0.166.0: the party draws nothing from the game's random, and the old draws are kept.
- Tests: `test/party.ts` (new); `test/boys.ts` follows the split.

## 0.166.0 (2026-12-02)

**Text: the browser draws none** (#247). A playtester's Opera 141 on Windows at devicePixelRatio 1.25 passed every
whole-pixel test and still showed jumbled text, and the taskbar's tooltip titles smeared on Paweł's own machine:
runtime font rasterizing (hinting at 8 px, a faked bold, fallback, load timing) differs from browser to browser. Every
word is now cut from a 1-bit atlas baked from the font files.

- **The bake** (`tools/fonts/bake.py`, `tools/fonts/README.md`): FreeType in mono mode, no anti-aliasing, no hinting, at each
  face's own size, from the woff2 files in `src/assets/fonts/`. 15 faces, one PNG and one JSON each in `src/assets/glyphs/`
  (committed), and the same bits as a string in `src/text/glyphs.gen.ts` (the game never reads a PNG back: no
  `getImageData`, so a browser that perturbs canvas readback cannot perturb text). Pixel faces: `tiny`, `silkb` (Silkscreen
  Bold, its own atlas), `micro`, `tinyL`, `black` (kerning baked), `head`, `dot16`. Display faces at the sizes the art uses:
  the logos' five and the webcam panel's three.
- **The drawing** (`src/text/atlas.ts`): `layout` (the engine's `glyphs()` now calls it) and `drawText`/`drawDisplay`/
  `textCanvas`, whole pixels only, tinted. The layout is the browser's: advances from the font, the pen in fractions, the
  width rounded once, `snap` faces a glyph at a time.
- **Nothing else draws text:** `fillText`, `document.fonts`, `FontFace`, every `@font-face` and `font-family` are gone from
  the source and the build (the woff2 files are only the baker's input now; the build is 0.17 MB smaller). The logos' masks
  (`typeMask`) and the webcam panel's `z`, `plan` and marks come from the display atlases. F1's panel, Skip intro and the
  drag ghost's name are one atlas canvas per word (`ui/domtext.ts`), shown on a second frame above their DOM boxes; the
  `?` of an unidentified item is pixels, not SVG text.
- **Widths:** unchanged. "Hello" and "Age of Judgment" measure the same as Chrome measured with the real fonts, in six
  faces (`test/atlas.ts`); the six taskbar tooltip layers are byte for byte the old build's. Glyph by glyph, `tiny`, `micro`,
  `tinyL`, `black` and `head` are bit-identical to Chrome's at ratio 1; `silkb` differs in three accent marks; `dot16`
  in about 4 to 8 pixels of each round dot (the cut was the browser's call, and is the baker's now). The logos' masks can
  move by up to 1 px (whole-pixel glyph placement, baked kerning).
- **Missing characters** draw a hollow box in every build and warn once in the console in dev (or with localStorage
  `lootnight.textcheck` = 1). No face has Polish ą ć ę ł ń ś ź ż (and capitals), → ←, ▲ ▼ ◆ ♥ ♫ ✕ ≈ (list in
  `docs/design/screen.md`). The game asks for two, and they show as boxes until decided: 👀 in the guild chat
  (`systems/lap.ts`), and a ♥ in the middle of a line in `data/preemptive.ts`.
- **F1** shows `text: atlas · v0.166.0` on its last line (the panel is wider, its words are the atlas's).
- **Checks:** new `test/atlas.ts` (PNG = JSON = the game's bits for 1,508 glyphs, the layout rules, the browser's widths);
  `test/fonts.py` rewritten: Chrome at devicePixelRatio 1, 1.25, 1.5 and 2 (grid scale 2, 2, 3, 4), the six tooltips, F1 and
  Skip intro are the same pixels at every scale, each grid pixel one k x k block, no DOM text node, `document.fonts` empty,
  and a hash to compare in another browser. `test/scale.py` leaves a 3 px margin round F1 (its box is the browser's).
  The monkey reports the missing characters it ran into (only 👀). Firefox could not be installed in this session, so it
  and Opera still need the one-line run in `tools/fonts/README.md`.
- **Also:** `present()` rounds a box on a half grid pixel the same way at every scale (+ 1e-3).

## 0.165.0 (2026-12-02)

**The boss floor's music: the Vault** (#246). The boss floor had the Crypt, then Judgment. Now it has its own slow, heavy
build-up (composed and rendered in the design chat) that says something big is coming; Judgment is unchanged.

- **What plays when:** the map with "the boss waits below": the Crypt fades out over 2 s and three stems start together
  (A at -6 dB, B and C at gain 0). The stairs bring A to full over one bar, from the next bar line; the first cleared fight
  brings B in the same way, the second C. When the boss's pack waits in the corridor (Judgment's trigger, unchanged) the
  stems fade out over 0.12 s on the Vault's next beat, the drop plays, and Judgment starts 1.5 s after it (coming in over
  0.08 s). The Abbot on a boss floor gets Judgment as now and the Vault resumes at its stems; a load starts at the stems
  earned; a portal from the map gives Ravenhold.
- **One clock:** `systems/vaultmusic.ts` has the rules (which stems are earned) and a director that returns timed
  commands on the audio clock (beat and bar lines counted from the Vault's own loop position); `ui/vault.ts` plays them.
  The three stems start from one time and loop together; a stem that is not playing sits at gain 0 and keeps running.
  Pause holds it, the tray speaker and Excel in front silence it, the drop included. Own files in `own/` replace it
  (`aoj_vault_a/b/c` layer, one `aoj_vault` plays whole from the stairs, `aoj_vault_drop`).
- **The encoder pads (MP3), and that can break a 64 s loop:** each stem is baked with 0.25 s of wrap-around on both sides
  (as every loop here), the loader starts and loops all three from one point (the earliest of the three found) so they
  stay aligned and the loop is exactly 64.000 s, and the drop's own encoder silence is skipped so it lands on the beat.
- **Level:** one gain on all three stems and the drop, `MIX.aoj_vault` 0.24, sets the full stack (-16.4 LUFS as baked) as
  loud as the Crypt as played; the stems are not rebalanced, so A alone is 6 dB under the Crypt and the map's A 12 dB.
- **Build:** `python3 tools/sfx/make.py aoj_vault` (the generator is vendored as `tools/sfx/vault_music.py`, seed 1305; its
  output is byte-identical to the package's WAVs). 22,050 Hz stereo at 64 kbps: +1.6 MB (the build is 11.5 MB).
- **Checks:** new `test/vault.ts` (the stems earned, a seeded boss floor on the real systems, the Abbot, a load, a portal,
  the beat and bar math) and `test/vault.py` (in Chrome: three stems decode to one length and loop 64.000 s with no click
  at the seam, the stems come in on bar lines, the drop on a beat with Judgment 1.5 s later, pause, the speaker, Excel).
  `test/music.py`'s portal check waited a flat 400 ms and failed before this change too: it now waits for the dungeon.
  No rule changed; the seeded bot nights are unaffected.
- Docs: `screen.md` (Audio: the Vault, with the decisions and the rejected alternatives), `dungeon.md`, the READMEs.

## 0.164.0 (2026-12-02)

**Loot goblin: speed by depth, the back lane, a catch animation** (#245). He used to run 55 px/s on every floor in front
of the party and just vanish when caught.

- **Speed scales with depth:** `GOBLIN_SEC` is gone. He runs `GOBLIN_SPEED` (55 px/s on floor 1) x `min(1.6, 1 + 0.05 x
  (floor - 1))` over `GOBLIN_RUN_PX` (330): 6.0 s on screen on floor 1, 5.0 on 5, 4.1 on 10, 3.75 from floor 13 (the cap, so
  a deep one can still be caught after Excel and an alt-tab). Steady speed, fixed at spawn (`n.goblin = { t, dur, caught,
  x }`; `systems/goblin.ts` has the one spawn helper, used by a won battle, the Goblin Den and the debug button). His legs
  scale with it so his feet don't skate.
- **Back lane:** he runs at y 190 behind the party (the `behind` hook), dimmed like a back-lane enemy; his gold glints
  stay bright. His hit box stays on top of the heroes and the loot.
- **The catch, 2.9 s:** grabbed (a gold-white flash, ears up, eyes wide, the bitten coin pops out), the sack rips and the
  gold pours out, the last coin spins down, "awww...", and he scuttles off. The drops are still rolled at the click; they
  spill out of his sack at 0.30, 0.55 and 0.80 s in arcs and their pillars show as they land. A second click does
  nothing; leaving the floor mid-animation keeps the drops ("Left behind").
- **Richer when deeper (the optional part):** +1 coin in the heap every 3 floors (9 to 15); from floor 10 one glints orange.
- Numbers in `tuning.ts`: `GOBLIN_SPEED`, `_PER_FLOOR`, `_MAX`, `GOBLIN_RUN_PX`, `GOBLIN_CATCH_SEC`, `GOBLIN_SPILL_AT`,
  `GOBLIN_SPILL_FLY`, `GOBLIN_FLEE_MULT` (plus `GOBLIN_SPILL_DX`, `GOBLIN_SPILL_CLAMP` for where the drops land).
- **Checks:** new `test/goblin.ts` (time on screen on floors 1, 5, 10, 13 and 30, the cap, the escape freezing at a catch,
  no second catch, drops inside 24..300 when caught at x 10 and x 315, the portal mid-animation, an escape still escaping).
  Seeded bot nights (seed 7, good and idle) are identical to 0.163.0: the bots never catch goblins. `python3
  test/scripts/goblin.py` shoots the run and the beats.
- Docs: `dungeon.md` (the goblin's rules and the rejected alternatives), `aoj-world.md` (the poses), `screen.md`.

## 0.163.0 (2026-12-02)

**A general town autosave** (#244; follows #243). A reload in town still lost what the visit had done since the last full
save: selling and identifying, equipping, the skill trees, the bag's switches (the Forge, the Merchant's gamble and building
already saved). Now they are saved as they happen.

- **How:** `autosave()` in `systems/save.ts`, ticked once a second of real time from the frame and run at once on
  `pagehide` and when the page goes hidden. Only in town between runs with the night on. It compares the town's fields
  (`TOWN_FIELDS`: heroes' gear, bag, bag size, gold, Souls, buildings, trees, autocast, pending listings, pity, uid,
  auto-salvage, seen, tips) with what the save holds and writes just those into it when they differ. A new game with no
  save gets a whole one on its first change.
- **What it does not save:** the night's own gains (Goodwill, sleep debt, Q4's pay, the shop), so a reload can't be used
  to keep a night's gains; and anything in the dungeon, so a run's Souls and loot stay at risk until the portal banks them.
- **New test `test/autosave.ts`:** a sale, a bag switch and an equip survive a reload; the night's gains and a run's
  Souls do not; no change writes nothing; the second's tick; a new game's first change. Seeded bot nights (seed 7, good and
  idle) are identical to 0.162.0; no tuning value changed.
- Docs: `night.md` (with the rejected alternatives), `tech.md`, `screen.md`.

## 0.162.0 (2026-12-02)

**Bug: a run banked at the town portal was lost on a reload** (#243). Reported as "banked gold shows 100 again after a
reload"; reproduced headless, and it was not only gold: the gold, the Souls and the run's items the portal banked were
all gone, back to the last save (a night's end, the morning, a build, a wipe or a sink). The cause was none of the four
guesses: gold is in the saved fields, `load()` restores it and nothing resets it on boot. `returnToTown()` banked the run
in memory and never called `save()`, and the design said a night in progress is not saved.

- **The town portal saves** (`systems/dungeon.ts`, one line). What a run banks is permanent; a reload mid-night comes
  back to the start of that night with it kept. A run that has not banked is still never in a save (its gold lives in the
  run, not the purse). The night itself is still not saved.
- **New test `test/portalsave.ts`:** banks 150 gold, 30 Souls and an item through the portal, reloads (serialize, then
  load into a fresh state) and checks all three; then a second run that never banks, saved in the middle of it, and the
  unbanked gold is not restored. It fails on 0.161.0 (6 checks) and passes now.
- Seeded bot nights (good and idle, seed 7) are identical to 0.161.0. No tuning value changed.
- Docs: `night.md`, `tech.md` and `screen.md` say what saves now. Same class, not changed: selling and identifying at the
  Merchant and the Appraiser, equipping and the skill tree change saved fields mid-night and are kept only at the next
  save (open question in #243: a general town autosave).

## 0.161.0 (2026-12-02)

**Cleanup pass, no gameplay changes** (#238; the code audit of 0.158.0, the Project doc `claude/loot-night-audit.md`,
worked through on the `cleanup` branch, one commit per step). Seeded bot nights (good and idle, seeds 1 to 5 and 7, a
4-night campaign) come out identical to 0.160.0's; the monkey test shows 0 page errors, 0 console errors and 0 bad state
before and after.

- **Tests run on every release.** `npm test` runs every `test/*.ts` and fails on any FAIL; the Pages workflow runs it
  before the build. Fixed two stale tests: `launch.ts` still expected the How-to cards (gone since 0.129), and `asks.ts`
  failed about one run in five (her ignored-towel peek could roll a lean in the doorway, which has no check). New:
  `test/monkey.py` (the audit's random player through two weeks in the build) and `test/savecash.ts`.
- **`design/` archived** (64 MB, 591 files: old handoff packages and diverged copies of the renderer) in the git tag
  `design-archive-0.158`. Kept: the title's stills and the Halsky Labs logo source in `docs/ref/`, the title's bake in
  `tools/title/`.
- **About 2,400 lines of the renderer nothing reached** went: the fallbacks that kept Excel with Tetris, the Mac OS
  taskbar and the old town panel in the build, the F1 "Redesign frame" and the mockup's scenes, the pre-iso town, the
  How-to cards, the old coach marks and tooltips. Dead TypeScript exports, unused locals and 11 unused tuning keys went
  too, and so did `deliverPackage` (the courier's parcel, an RPG item from real life). `GATE_OPEN_SEC` stays: the
  cathedral doors' 0.95 s was written into the renderer, now it comes from tuning.
- **The money is `cash` in the code** (it said `zl`, from when it was złoty): `S.g.cash`, `SHOP_PRICE`, `BOSS_CASH`,
  `START_CASH`, `CASH_PER_VALUE`. The save key is unchanged; an older save's `zl` loads as cash.
- **`test/` holds checks that can fail;** the 33 scripts without one (review stills, videos, balance reports) moved to
  `test/scripts/`, 18 one-off or broken ones were deleted.
- **Docs:** the README, ROADMAP and the bible no longer contradict the game (Custom Nights, the How-to cards, the
  birthday gift); the superseded plans are in `docs/design/archive/`.
- **Release items:** `npm run build:release` turns Skip intro off (the playtest build keeps it); the tab reads "Baby,
  wait. I'm trying to loot!"; Pixelify Sans, Inter and Patrick Hand are bundled (they came from Google Fonts), so the
  build needs no network.
- Found on the way, not fixed here (Issues): #239 (herwin.py's cuddle check), #240 (Resume during the Goblin Fuel
  break, from the monkey), #241 (browser checks that fail on main as well; none fails because of the cleanup).

## 0.160.0 (2026-12-02)

- **The taskbar tooltips' titles are crisp** (#237; Paweł: Age of Judgment, Excel and Sleep smeared and doubled,
  windowed and fullscreen, their body text crisp). The cause wasn't the browser's synthetic bold: the Windows tooltip
  drew its title in Tiny5 twice, a pixel apart, as a hand-made bold. The title is now Silkscreen Bold 8 px, drawn once
  (the grid spec's headers), underlined as before. Every taskbar tooltip (the clock, music, money too) has it.
- **Every face is registered under its own name at the weight its file is** (Silkscreen 700; Tiny5, Micro 5,
  Jacquarda Bastarda 9, Jersey 10, DotGothic16 400; the logos' Cinzel 900, Syncopate 700) and the text engine asks for
  exactly that (`700 8px "Silkscreen"`). All of them load before the first frame that draws text (the engine's canvas
  only exists after). `font-synthesis: none` on the root: the browser never fakes a bold, slant or small caps.
- **A dev font check:** in dev (or with localStorage `lootnight.fontcheck` = 1) a draw that asks for a face, weight or
  slant the page hasn't loaded warns in the console, once per font.
- **The audit** (every canvas and DOM text style):
  - Fixed: the overstruck tooltip title (above); `silk`, a style for a face never registered (Silkscreen 400, no
    file; unused) removed; Silkscreen's 700 file was registered as a regular face (it looked right; a later "bold"
    would have been faked on top); the logos' files registered without their weights.
  - Fixed: the alt-tab's Windows was the last text off the grid on the RPG's screen: system fonts (Tahoma bold, MS
    Sans Serif, monospace) drawn on the monitor canvas at its own resolution, with a grey taskbar of its own. It is now
    the renderer's: the launch's desktop with its Tiny5 labels (no pointer) and the monitor's mode box in Tiny5.
  - Fixed: Jersey 10 (the big headings) sat 1/16 px off the pen and its advances run 0.06 % short; it is nudged and
    set a glyph at a time on whole pixels. No heading today changes a pixel (checked); long ones would have.
  - Fixed: DOM weights that aren't loaded: `<b>` (700) is now 600, the loaded bold of Pixelify Sans and Inter; two
    unused rules at 700 and the close button's Inter 900 now ask for loaded weights.
  - Checked, no change: Tiny5 8 and 16, Silkscreen 8, Micro 5 11, Jacquarda Bastarda 9 13 land on whole pixels; no
    canvas text asks for a weight or slant; no italics anywhere; Patrick Hand's bolds were already 400.
  - Left as they are (calls in #237): DotGothic16 on the title (its dots aren't square at any size); her and the
    desk's glass tooltip titles stay Tiny5; the webcam picture's "zzz", "plan" and her emote marks (Patrick Hand,
    Inter, drawn into the picture the panel dithers); the DOM's last words load from Google Fonts at run time.
- Tests: `test/fonts.py` (before/after stills of the taskbar tooltips; every style loaded and on whole pixels; the DOM's
  visible text on loaded weights; no warnings from the dev check). Sims identical; the launch, the other tooltips and
  No Signal identical to the pixel.

## 0.159.0 (2026-12-02)

- **Ravenhold's crowd walks the whole square and both streets** (#236; Paweł marked the area on a screenshot: nobody
  walked the blue streets, and the square's front was empty). The walkable ground now runs to the square's front edge,
  where the front rim's homes hide whoever passes behind them, and along both streets to the diorama's edge. Walkers
  pick a spot along a street a quarter of the time; each quarter of the ground now holds 0.8 to 1.2 times its share.
- **Fewer townsfolk:** 18 (was one per 120 px² of ground, 57). They are the background; the players are the city.
- **Traders and guards, a third kind of town NPC that never leaves its spot.** Four traders behind stalls on the
  streets (potions, fish, arms, cloth): a counter with their wares, a cloth over its front, a striped awning on poles,
  a lantern; the trader faces his counter and now and then raises a hand, calling his wares. Six guards of the Church
  (helm, wine tabard, shield, halberd) at the foot of the great door's steps, on each street and where each street
  leaves the town, turning slowly from side to side. Walkers go round them. The smith and the bard posts are gone.
- Tests: `test/crowd.py` checks the posts never move, townsfolk on the streets and at the square's front (some behind
  the front homes), and the spread against each quarter's share of the ground. Town frame cost unchanged (about 6 ms).

## 0.158.0 (2026-12-01)

- **A downed hero is unmistakable on the skill bar** (#235; Paweł's playtests: a downed group read as a skill on
  cooldown or blocked, so he pressed dead Hixx's skills, and he missed the death watching the cooldowns). His group
  dies with him and overrides every other state: void wells without icons, DOWN in crimson across the two skill wells,
  the ultimate's frame black copper with its gem out, the HP tube empty with a crimson cap, the rail over it dark; no
  cooldown sweep, combo or answer glow, queued tick, autocast loop or blocked plate on it (the blocked dither skips it
  and its plate moves over the living). His aura's glyph on the pilaster goes grey. No "!" on a dead hero's card.
- **His death plays out** (1.2 s): the portrait flashes crimson, the icons break into chunks that drop and heap (the
  enemies' crumble), then dither out, the frame and the rail go dark, DOWN comes up. Deaths together are 0.3 s apart.
  The taskbar blinks once, whatever is in front (Excel too).
- **Each hero has his own death cry,** three takes each (`rpg_cry_*`): the goblin's source-filter throat, played
  straight, through the RPG's console chain: a breath drawn in, the cry, the voice breaking, a ragged end, then his
  body hitting the floor with his kit, the old toll under it. Dutch inside his helm, Hixx cut off through his teeth,
  Hudzor breaking into falsetto, Arkbishop an old man's tremor. Replaces the one toll for all four.
- **A dead hero's skill pressed answers** and never casts: the group shakes 1 px twice, a dull knock, and by a key his
  card over the group ("Hixx · down / Skills return on revive."); hovered, his tooltip says the same. A revive lights the
  group again with a sweep and a chime.
- **Two of Paweł's calls wait behind switches, off in this build:** the greyscale portrait with a tombstone
  (`DOWN_TOMB_LOOK`) and the cry heard through Excel at a low level (`DOWN_CRY_IN_EXCEL`). The review stills show both.
- Rules, bots and sims unchanged (seeded nights identical byte for byte). Tests: `test/downed.py` (the cry and the
  blink, the stagger, the death's stills, nothing leaking onto a dead group, blocked, a press by key and by click, the
  tooltip, Excel with call (a) off and on, the revive, crisp and palette-exact at x2 and x3 with the look off and on);
  `test/aojsound.py` brought up to date (Backstab's cast is heard as he vanishes, #228; a wipe reaches town after the
  death screen's hold, #234).

## 0.157.0 (2026-12-01)

- **A party wipe plays a death screen: the Sextons** (#234, Paweł's spec). The rules don't change: every loss is
  applied and saved at the fall. Then a 2 s hold that can't be skipped (enemies stand, the music fades, the dirge, the
  light dims with a dithered vignette, the HUD goes out, the run's unbanked items grey and crumble out of the bag and
  off the heroes one by one, the run's gold counts down), a dither to black and a bell, and the scene: the cathedral's
  doors at the top of wet steps in the rain, two Sextons (the Church's blind iron constructs) carry the four heroes out
  on their shoulders and heave them down into a heap in the puddle, walk back in, the doors boom shut. THE PARTY HAS
  FALLEN, the floor, what was lost, the Souls kept; the iron saint's spark flares and Dutch's gauntlet closes. Then the
  city, where the saint's spark glints once. 9.4 s to the city.
- **Skip** from 2.7 s with a click or Space (0.4 s fade), never on the save's first wipe. A screen watched to its end
  clears the run card; a skipped or unseen one leaves it. Not in front: it plays out unseen and the taskbar blinks. Esc
  pauses it, the night ending aborts it, a reload never returns to it (the losses are in the save).
- **Lore** (the world doc, §5b): the Spark, a sliver of the angel's heart-ember every sworn hero carries, is why the
  Souls stay; the Sextons carry the dead up to be relit and, since the defilement, cast them out to the saint.
- **Sound:** a bell, the doors' grind and boom, the Sextons' steps and heave, the bodies landing, a choir's breath and
  rain (`rpg_fallen_*`, through the AOJ chain, muted in Excel); the dirge retimed to end inside the hold.
- The GAME chat: "The party has fallen on floor N. The Sextons carried them out to the saint."
- **Bots** skip at 2.7. 16 seeded nights before and after: depth 6.0 to 5.94, gold 398 to 397, wipes 4 and 4 (event
  timing moves a little with the extra seconds; SEED=7 alone: gold 184 to 210).
- Tests: `test/fallen.py` (the losses in the save at the fall, the first-wipe block, every beat's sound, the skip,
  the card, a still of every beat).

## 0.156.0 (2026-12-01)

- **The crowd lives in random states and wanders the whole town** (#233; Paweł: they bunched in the middle, always
  moving, "like a bunch of bees"). Townsfolk and players stand about most of the time (by someone, they face each
  other), stroll to a spot nearby or cross to anywhere on the walkable ground, and walk to a building's door, fade out
  into it and later fade out of a door; players also run with a hop now and then, and go up the steps into the great
  door and come back out of it. Measured over four minutes: about 60% standing, 30% walking, 10% inside, the four
  quarters of the ground holding 16 to 32% of the townsfolk (was: everyone moving all the time along routes through the
  middle). Replaces 0.154's street graph (`ISO_STREETS`, gone) and the portal runner every 7 s.
- **The cathedral's name plaque shows only while it's hovered**, like the other buildings' names (Paweł: always on,
  with the bubbles, too busy). The gate's four players now stand in the forecourt by the steps.
- Tests: `test/crowd.py` checks a seeded four-minute crowd (where people stand, how much they stand and walk, how they
  spread) and the chat as before; `test/towniso.py`, `test/town.py`, `test/entrance.py` pass. Rules, bots and sims
  unchanged; the town's frame no slower than 0.155.0.

## 0.155.0 (2026-12-01)

- **The diorama is a solid block** (#232, Paweł: no catacombs on the edges, no cut-off look). Its two front faces are
  plain stone (the left in the moon's light, the right in shade, darker toward a straight bottom edge, the top edge and
  the near corner lit). The earth strata with their ragged bottom and the crypt's vaulted passage (dark bays, crimson
  glows, candles, skulls) are gone. Static layer only: rules, bots, sims, the crowd and the clicks unchanged.

## 0.154.0 (2026-12-01)

- **Ravenhold's crowd, direction B** (#231; Paweł's pick; the spec `docs/design/town-crowd.md`, the package in
  `design/crowd/`), placed on the isometric town by `town-iso.md` §5. People are drawn after the rain with contact
  shadows, sorted by i + j and hidden where the depth map says something nearer stands, through the actor pass:
  57 townsfolk (one per 120 px² of walkable ground, the spec's start) at 9 px, and 13 Age of Judgment players at
  11 px in rarity-coloured gear with a light at their feet and decluttered name tags. Seven run the streets at three
  times the pace and hop now and then, four wait on the cathedral's steps (two hop), one dances by the saint, and one
  walks up the steps into the great door every 7 s and dissolves in it.
- **One MMO chat bubble at a time** on a runtime scheduler (real time, `Math.random`): a random player who shows on
  screen, never the same twice in a row; a random line from 51, none again until the list is used up; 2.6 to 4.4 s,
  then 1.2 to 3.4 s of nothing. Names and the bubble never cover a trade sign, the cathedral's plaque, the hovered
  building or the docked card; "free buffs at fountain" became "free buffs at the saint".
- **The town's data, not the crowd's:** `isoWalkable` (the walkable mask), `isoOnSteps`, `ISO_STREETS` (the street
  graph the routes are generated from) and `ISO_PLACES` (door, gate, the runner's way, the square, each building's
  door) in `isotown.js`. The port of `npcB`, `playerFig`, `nameTag`, `chatBubble`, `MMO_LINES`, `RAR` and the cast is
  `src/render/page/crowd.js`; the frame is the end of `isoframe.js`. The old walkers are gone; the Training Grounds'
  sparring pair are B's townsfolk.
- Engine: a depth gate in `put` and `mulEllipse` (`PUT_DEP`, with an ordered-dither fade); the compositor sums round
  lights a row at a time over their own spans instead of testing every light at every pixel of the row (same picture;
  it pays for the players' lights).
- Tests: `python3 test/crowd.py` (two minutes of positions: nobody off the walkable ground or on a building's pixels;
  a chat log on real time: gaps, durations, no player twice in a row, no line again before the list is used up);
  `test/towniso.py`, `test/town.py`, `test/entrance.py` pass. Rules, bots and sims unchanged (seeded good night
  identical). The town's frame, headless Chrome, 36 runs of 40 frames: median 7.7 ms before, 7.8 after; best 6.1 before, 6.7
  after (noisy machine; about 0.6 ms).

## 0.153.0 (2026-12-01)

- **Ravenhold is an isometric diorama** (#230; the redesign chat's spec `docs/design/town-iso.md`, Paweł's v4; the
  package in `design/town-redesign/`). It replaces the 0.147 to 0.149 town (the walled city, the warrens, the
  buildings of `townlore.js`, removed). The cathedral's great door at the head of a big square; the eight buildings in
  two rows of four along the back edges, each reading as its trade with its work on the pavement; plots as parchment
  plans at level 0, the building from level 1 with its level as pips on its sign; the crypt as a passage in the cut;
  rain, smoke, sparks. Ported from the mockup's `mockC.js` and `mockCb.js` into `src/render/page/isotown.js`,
  `isobuild.js`, `isokit.js` and `isoframe.js`; the static layer is cached per set of plot levels.
- **Hit-testing by each building's own pixels:** the layer's tag map (the building with its props, the cathedral's
  whole mass) answers the hover and the click, not a box (town hit regions carry a `mask`); the trade signs click as
  their building. Stray tagged pixels far from a building's lot are dropped from its tag.
- **The UI:** the hover halo round the building's pixels, the trade signs, the name on hover, the cathedral's plaque
  always, "Ravenhold" top left, and the tooltip docked in the bottom corner on the hovered building's side (the left
  row and the cathedral left, the right row right), with the game's words. The side panel and every click's effect are
  unchanged.
- **The cathedral's doors** (#210) open on the new great door: the leaves swing in on crimson dark; the same sound and
  timings.
- **People:** the crowd is its own task (next); until then twelve of the old townsfolk walk the lanes and the square
  and six stand about, sorted by i + j and hidden by the depth map. The sparring pair in the Training Grounds are the
  old townsfolk too.
- Tests: `python3 test/towniso.py` (stills; every building and the cathedral hit by its own pixels and not by a point
  in its box off them); `test/town.py` and `test/entrance.py` click the new buildings (entrance's phase check no longer
  races its screenshots); `test/townlore.py` went with the old buildings. Rules, bots and sims unchanged; the town's
  frame in F1 10.8 ms before, 11.2 ms after (headless Chrome).

## 0.152.0 (2026-12-01)

- **Backstab goes behind them** (#228, Paweł's spec). Hixx vanishes, appears behind the most wounded enemy (a
  Staggered one first, anywhere in the pack, a tie to the one furthest back) and stabs twice at 2x, both crits, x2 on
  a Staggered one; a normal enemy left under 25% dies (never an elite, a boss, the Abbot or a swarm). A kill gives back
  half the cooldown (once a cast). Its target dead on his way: he goes for the next; nobody left: he comes back and the
  whole cooldown is given back. He keeps his place in the line (a Hook or Shove moves where he comes back to); while
  out he can't be targeted and doesn't auto-attack or autocast; the fight isn't won until he's back. Cooldown 8 to 10 s.
  **Ambush:** the kill line rises to 40%. **Widow's Kiss:** on a Chilled enemy he steps on to a second and stabs it too.
- **Its look**, about 0.7 s: an ember bracket on the target, his eyes flare and he sinks; smoke, a dither-out, a plum
  afterimage, a shadow streak along the walk line under everyone; behind the target, mirrored, over the front layer;
  the thrust (blood out of its front, ember sparks, a 2 px shake and a hit-stop), the reverse slash (a bigger crimson
  X), the execute (two frames of a void silhouette on a crimson flash, then the crumble, 3 px); back into the line. His
  new poses (a thrust from the hip, a reverse slash from shoulder height) keep the near arm in front of the body. The
  name shows where he appears, no icon. Five new sounds (vanish, appear, two stabs, the execute), 3 to 5 dB over the
  blows. The boys' line stays.
- **Balance** (48 seeded Monday nights, before -> after): depth 5.81 -> 5.94, floor-5 wipes 2 -> 4, Hixx's share of the
  damage 30% -> 28%, Backstab per fight 1.27 -> 1.57 casts, 0.50 -> 1.30 kills, 0.10 executes; its biggest number 385 ->
  303, still the biggest outside the ultimates (Fire 202). Under half a floor: not tuned. Without skills unchanged
  (4.94). `python3 test/backstab_balance.py`, `python3 test/backstab.py`, `python3 test/backstabvideo.py`;
  test/loot.ts and test/positions.ts follow the new rules.

## 0.151.0 (2026-12-01)

- **Exact pixels at any Windows display scaling** (#229, a playtester: smeared Tiny5 and banding on a laptop at 125 %).
  The scale k was already counted in device pixels; the picture wasn't. The browser drew the ×2 DOM stage through a
  CSS `scale(k / dpr / 2)`, each canvas upscaled by `image-rendering: pixelated`, and with a letterbox at
  devicePixelRatio 1.25 and 2.25 the layers landed between device pixels and were resampled: about 60 % of grid
  pixels were not whole k × k squares (1, 1.5, 2 and 3 were exact). Now **one canvas is the picture**
  (`src/ui/present.ts`): its backing store is the frame in device pixels, 640k × 360k, on a whole device pixel and sized
  to itself, and every frame the game's canvases are copied into it with `drawImage`, smoothing off, in the DOM's paint
  order (their opacity, blur and clipping kept). The game's canvases stay in the DOM unseen and take the pointer; the
  pointer is mapped back through the frame's own k, devicePixelRatio and letterbox (`canvasXY`, `frameXY`).
- **Re-fits when devicePixelRatio changes without a resize** (another monitor, a browser's zoom): a `matchMedia`
  resolution query, set up again after each change, and a check every frame (DevTools' ratio override fires no event
  at all). The window's size counts the visual viewport, floored.
- **Fullscreen:** a FULLSCREEN F11 button at the title's top right (gold when pointed at; WINDOWED in fullscreen) and
  F11 anywhere, through the Fullscreen API. Where the page can't go fullscreen the button isn't drawn and F11 stays
  the browser's. A 1080p laptop at 125 % gets ×2 in a window and ×3 in fullscreen.
- **F1 shows the scale** (×k, devicePixelRatio, the frame's size in device px as the browser reports it, the letterbox)
  for a playtester's report, and **Show grid**: a line between grid pixels every 8, brighter every 32.
- `python3 test/scale.py`: Chrome at a real device scale (`--force-device-scale-factor`, what Windows does; DevTools'
  emulation lays fractional ratios out differently) for devicePixelRatio 1, 1.25, 1.5, 2, 2.25 and 3, windowed and at
  a 1920 × 1080 screen's size: the screen equals the backing store, every grid pixel a whole square, the Show grid on
  the boundaries, real mouse moves at the corner pixels' edges, the Fullscreen button; then a ratio change mid-game.
  At devicePixelRatio 1 (where the old way was exact) the frame equals the browser's own drawing of the same canvases
  pixel for pixel in the title, town, F1, dungeon, phone, energy break, dog, pause, lap sit and morning. Sims
  unchanged (drawing only).

## 0.150.0 (2026-12-01)

- **The run end card stays until you click OK** (#225, Paweł: "Run banked" went too fast). A gold OK on the card; a
  click anywhere on it closes it; the next run clears it. `RUN_CARD_SEC` is gone. `python3 test/runcard.py`.
- **The rogue's weapon icon is two crossed daggers** (#226), so it reads apart from the knight's sword at a glance.
- **The trash takes a drop anywhere along the footer** (#227, Paweł: no aiming for the small bin): from the panel's
  right edge 90 px in (`TRASH_DROP_W`), under the bag; the bag's cells keep their drops. `test/trash.py` checks both,
  and now waits for the cathedral's doors before its dungeon part (it had been failing since 0.139).
- Ravenhold's look is approved as built in 0.149.0 (Paweł).

## 0.149.0 (2026-12-01)

- **Ravenhold is a walled city** (#224, Paweł on 0.148.0: the homes only made a T, everything was disjointed and plain;
  every building on a square plot, no grass, all the rest housing, like Kowloon). The placement stays. Each of the
  eight buildings stands in the warren, homes behind and beside it, a dark rim cutting it out (a first try with walled
  lots was rejected the same round: the walls behind the buildings read as wasted space). The two north-south streets
  and the middle lane are gone: everything that isn't a building, a lane, the avenue, the plaza or the court is
  warren, including beside the cathedral behind its ribs. The lamp posts went (the warren's lanterns light the lanes). No grass anywhere (bare trampled earth under it all, the cliff's grass lip gone).
- **The warren reads as a city:** roofs are slabs seen from above, lighter than the walls; ground floors darken
  toward their foot; windows sit in a grid per stack, some stacks well lit and most dim; taller stacks and more towers;
  guild cloths hung down the walls (a gilt glyph, some lit from behind), paper lanterns under the eaves, rooftop
  shrines with a candle, rooftop poles strung together with ropes. The Appraiser loses its ladder and the Treasury's
  buttresses are slimmer, to fit their lots. Sims unchanged (drawing only).

## 0.148.0 (2026-12-01)

- **Ravenhold laid out like the UI it is** (#224, Paweł: the buildings were chaotic; logical and symmetric, the
  cathedral top middle and the plaza in the centre, no building over another or another's name). The four services
  in the top row, the four plots in the bottom row, two each side of the middle, mirrored: Appraiser, Merchant,
  cathedral, Auction House, Salvage Forge; Library, Training Grounds, avenue, Inn, Treasury. The inner pairs flank the
  middle (selling; attack and health), the outer pairs the rest (working on items; cooldowns and the bag). Each
  building sits in its own slot with its name on the street below and its sign high in the gap beside it; none touch.
  The warrens fill the blocks beside the plaza, two towers flank the avenue, a strip runs along the bottom; the
  streets moved with the slots, and so did the lanterns, the walkers and the crowds.
- **An unbuilt plot shows its building as a plan:** the Lv 1 building on self-lit parchment, in faded sepia with
  inked edges, no light or smoke (the building sites with their materials are gone).
- The Training Grounds and the Inn are drawn to fit their slots; the Salvage Forge drops its crane and slag heap for
  an anvil and a trough, its chimney shorter. "Ravenhold · town" moved to the bottom corner (it covered the Appraiser).
  The renderer can move a whole drawing (`OX`, `OY` in `put`, `at()` in the town). Sims unchanged (drawing only);
  `test/town.py` clicks the new spots.

## 0.147.2 (2026-12-01)

- **The warrens in colour: stone, brick, whitewash, a little iron** (#224, Paweł: all the homes wooden brown made that
  part of the map a brown blob). The ground floors are mostly grey rubble stone and rose brick; the rooms above are
  brick, stone, whitewash in timber frames and planks, a few painted green, iron plates rarely. Roofs mostly plate and
  slate. Textures are coarser (a mortar course every third row) and lighter, so each room's colour reads through the
  dither and the night. Sims unchanged (drawing only).

## 0.147.1 (2026-12-01)

- **The homes are warrens: homes built on homes, filling every block between the streets** (#224, Paweł on 0.147.0:
  the seven shacks left everything around the buildings empty, and the flavour homes need to be stacked and cramped,
  like a walled city, organic, not a strategy game's map). Each block is filled in rows from its back to its front
  with stacks of mismatched rooms (planks, plaster, scrap plates, brick), 1 to 6 storeys, upper rooms jutting out on
  struts or set back, their feet out of line; dark alleys with plank bridges; cluttered roofs (huts, barrels, coops,
  stovepipes that smoke); small windows, about one in five lit; balconies, ladders, stairs, pipes, lanterns; laundry
  strung over the roofs. The services keep the streets round them as breathing room. The wayside shrine is set into
  the warren by the plaza. Seeded, so the warrens never change; sims unchanged (drawing only).

## 0.147.0 (2026-12-01)

- **Ravenhold is built from the fallen angel** (#224, Paweł picked B of the three mockups). Every named building is
  made of the wreck: the Appraiser one of its eyes on a scaffold, the Auction House a hall under a fallen wing, the
  Merchant a shop in a fallen helm, the Salvage Forge a smelter in the breached breastplate; the plots too, once built:
  the Library vaulted by a section of the spine, the Treasury a vault crowned with blades behind a joint's round
  plate, the Training Grounds fenced with feathers, the Inn under a fallen pauldron. Unbuilt plots are still their
  building sites.
- **The homes are poor, and fewer** (Paweł: "the town is focused on important infrastructure ... normal people just
  scrape by"). 14 stone houses and the chapel became 7 patched shacks (scrap plates over holes, sagging patched roofs,
  stovepipes, one small window) and a wayside shrine, with laundry, a vegetable patch and junk between. More room
  between the buildings: the Library narrowed off the cathedral's left rib, the Auction House moved right off its
  right one (their hover boxes with them), the Treasury's sign moved to its left wall.
- **An iron angel saint replaced the fountain:** wings raised, head bowed, hands joined, the gilded broken halo with its
  crimson spark; candles on its plinth, cloth offerings, pilgrims kneeling. The plaza's market stalls and strings of
  lights went. The saint is kept out of the rain's puddle pass.
- The mockup switch (`PK.townStyle`, `__lnTownStyle`) and directions A and C are gone; `python3 test/townlore.py` now
  shoots the town built and unbuilt and each building close up. Sims unchanged (drawing only).

## 0.146.1 (2026-12-01)

- **Mockups: Ravenhold's buildings in the Age of Judgment's lore, three directions** (#224, Paweł asked whether the
  buildings went through the lore redesign: they hadn't). A, the Church's town; B, built from the angel's wreck; C,
  the penitent folk-horror town; each redraws the four services in their own footprints with their own life
  (`render/page/townlore.js`, `PK.townStyle`, `test/townlore.py`). Not in play: the game draws the town as before.

## 0.146.0 (2026-12-01)

- **Gold sinks: the Merchant gambles, the Salvage Forge rerolls a stat** (#221, Paweł approved both). From week two
  gold had nothing to buy (14-night bot campaigns: the city done by night 11, then about 1,000 g a night of gold and
  loot with nowhere to go). Each building gets a second page, two tabs under its name.
  - **Gamble** (Diablo 2's way): pick whose class gear (Knight, Rogue, Mage, Priest) and a slot; pay 50 + 35 g per
    floor of your record depth (floor 10: 400 g) and 5 minutes; the item lands in the bag on a GAMBLED card. Odds:
    uncommon 50%, rare 33%, epic 13%, legendary 4%; epics and legendaries come unidentified, like a drop. A gamble sells
    back for about 36% of its price on average; about one in six is epic or better.
  - **Reroll** (Diablo 3's Mystic): pick an item, then one of its stats; pay and choose between the old stat and two
    new rolls. A floor-10 rare costs 110 g; every reroll of the same item costs 1.5x the last (each item's price shows
    on its cell). The main stat keeps its kind; a minus stays a minus; no stat twice; the two new rolls always differ.
  - New `systems/sinks.ts`, `genItem` takes a rarity, a slot and a class (drops unchanged: the seeded sims give the
    same numbers). Tests `test/sinks.ts`, `test/sinks.py`. The bots don't gamble or reroll yet.
- The gold tooltip and the town map's Merchant and Forge cards name the new uses.

## 0.145.0 (2026-12-01)

- **Run, banked and unbanked are back, explained in every tooltip** (#222, Paweł: "trip" was way off and confusing,
  and so were "safe" and "kept"; people know what a run is). 0.144.0's word swap is reverted in the toasts, the run end
  card, the tutorial, the portal plate ("bank 2 · 45 g") and the blessing chip ("run"). The tooltips keep 0.144.0's
  plain explanations, in the game's own words: the gold counter "Banked: 180. Unbanked: 45 (lost if the party dies).";
  the town portal "Unbanked now (lost if the party dies): 2 items and 45 gold. The portal banks them: yours for good.";
  Sleep "Banks this run, like the town portal"; an item from this run "Unbanked (the dashed outline): lost if the
  whole party dies." `test/plaintips.py` fails on "trip" or "carried" now.
- **Her Mood reads down** (#223, Paweł: "+6 Mood will always read as good"). Every Mood change in the toasts says which
  way her hearts go: "Mood -6" when she gets upset, "Mood +20" after a good cuddle. The hearts on her panel are labelled
  Mood (were Patience: two names for one meter), a heart per 20 of 100, and their tooltips say so; the results' Sweet
  line reads "her Mood ended 4 too low". The rules are unchanged (they still count her anger up to the plug), so the
  seeded sims give the same numbers; only the idle sim's results text moved.

## 0.144.0 (2026-12-01)

- **Tooltips in plain words** (#222, Paweł: "banked" and "run gold" aren't intuitive even for a long-time player; the
  town portal's and Sleep's tooltips don't say what they cost or mean). Every tooltip now has a title and says what
  clicking does, what it costs (time on the night's clock, gold, Souls, Noise) and what that means, in 2 to 5 short
  lines, for a player who has never played an RPG. The gold counter: "Safe: 180. Carried: 45, picked up on this
  trip", when carried gold becomes yours and when it's lost. The town portal: 15 minutes of tonight, what becomes
  safe, where the next trip starts, the blessings ending, what stays on the floor; in a fight, why it's shut. Sleep:
  ends tonight, keeps the trip, and what 01:00 means for tomorrow. Also rewritten: Flow, Souls, the way down, the
  starting floor, buildings (in words: "every hero hits 10% harder", what you're short of), the town services,
  blessings ("You get / The price / Lasts until this trip ends"), the curios' choices, skills (what a mark does, the
  cooldown, the ultimate's charge), heroes (the marching order, auras), items (carried, locked, unknown), maps, the
  Phoenix Feather, the desk's tray and meters, her panel, the phone's actions. New: the starting floor, the record,
  the wallet, the services' buttons, Drop, Use now, Leave it, the loot goblin.
- **One set of words across the game**: a run is a **trip**, unbanked loot is **carried**, banked is **safe** or
  **kept**, a wipe is "the whole party dies". The toasts ("Home safe from floor 7: kept ..."), the trip's end card
  ("Home safe" / "Party wiped out"), the warnings, the tutorial's portal callout ("Keep it") and the portal plate
  ("keep 2 · 45 g", was "bank") say the same.
- One tooltip format for every look (`ui/tipText.ts`: lines split by a newline, a title on top); the game's
  state-filled texts in `render/tips.ts`. Windows' yellow tooltips draw the title bold and underlined; every look
  leaves a little room between lines. The tray's speaker, wallet and clock each have their own hover area (the
  clock's covered the speaker). New `test/plaintips.py`: hovers about 30 tooltips, fails on the old jargon or a
  missing title. No balance change: the seeded good sim is the same; the idle one's results text changed with the
  words.

## 0.143.0 (2026-12-01)

- **Gold drops on the floor, picked up Diablo 1's way** (#219, Paweł). A kill leaves a pile of coins 40% of the time
  (elites and bosses always), bigger the tougher the enemy and the deeper the floor, in three looks: a few coins, a
  heap, a hoard (a boss's). Taken by a click, Space (the leftmost drop, gold or item) or Light Fingers (I takes gold
  too); it needs no bag slot. The coins jump off the stone and stream into the gold counter, spinning, and the counter
  swells; new sounds: coins landing on the stone, a hoard spilling, Diablo-style coins in the hand on pickup
  (`rpg_golddrop`, `rpg_goldhoard`, `rpg_goldpick`). The party stays after a fight while gold lies there; a pile left
  goes at the left edge. New `systems/gold.ts`, tests `test/gold.ts` and `test/goldfloor.py`.
- **The gold counter counts the run's gold** (#220, Paweł: "stuck on 100g"): it showed only banked gold, and the
  dungeon's gold is the run's until the town portal or Sleep, so it never moved in a run. Now it counts both, the
  run's part dashed (unbanked), the tooltip splitting them.
- Balance (16 good bot nights, before -> after): depth 5.9 -> 5.8, banked gold 235 -> 401 a night, a player who sells
  the bag ends with 916 -> 985 g. The bots take gold like loot (test/sim.ts). The seeded sims' baselines move.

## 0.142.0 (2026-12-01)

- **The skill keys run down the keyboard in the starting order** (#218, Paweł: Hixx is second in the order but had
  the lowest row): Dutch 1 2 3, Hixx Q W E, Hudzor A S D, Arkbishop Z X C (ultimates 3, E, D, C). The keys stay with
  the hero wherever he stands (an enemy's Hook or Shove reorders the party mid-fight; keys by slot would remap under
  the fingers). The skill bar, the tooltips and the desk keyboard's backlight (Q W E ember, A S D arcane, Z X C gold)
  follow. `test/between.py` presses the new keys and waits for the way in (#211).

## 0.141.2 (2026-11-30)

- **Excel's music, redone as the corporate lounge** (#216, Paweł on 0.141.1: it sounded like retro JRPG town music).
  A diatonic progression arpeggiated with no beat is a town theme, so now downtempo electronic: a clean straight beat
  the whole way (kick on one and three, finger snaps on two and four, a hat on every and), a sub bass, filtered chord
  stabs on the offbeats with a ping-pong echo, a pad ducking under the kick; no tune, no arpeggio, no piano, no bells,
  a two-chord vamp (Fmaj9, Em9). 84 BPM, 68.6 s loop, `MIX` 0.14 (as loud as played).

## 0.141.1 (2026-11-30)

- **Excel's music, downtempo** (#216, Paweł on 0.141.0: way slower, too energetic): 80 BPM (was 120), the pluck in
  soft eighths (was sixteenths), the piano holding each chord (was pulsing eighths), the bass held, the pad still (no
  pumping), a half-time beat in the middle third only (was four on the floor with claps throughout), no riser or clap
  roll. 72 s loop; `MIX` 0.13 (as loud as played).

## 0.141.0 (2026-11-30)

- **Excel's music is a clinical corporate job** (#216, Paweł: the business theme sounded too much like Age of
  Judgment's music; the player should feel the change from the videogame to the job). The 90s hold music shared the
  Crypt's tempo (96 BPM), a tune over a beat and a hall. Now the stock music of a corporate video: 120 BPM on a grid,
  C major on four chords over and over, no tune, only patterns (a synth pluck in sixteenths, a clean piano pulsing
  eighths, a pumping saw pad, a sine bass, four-on-the-floor kick, claps, shaker, a riser into the top), hi-fi, dry,
  bright. 64 s loop (was 80), `MIX` 0.11 so it plays as loud as before.
- **The trash can plays the Drop sound** (#217): the item window's Drop (`rpg_drop`), the same act; the bin's own cue
  is gone from the build.

## 0.140.1 (2026-11-30)

- **The exit door's dark is vague** (#213, Paweł on 0.140.0: the lit opening at the end read as a long corridor; the
  exit leads up or down, so it must stay universal): no shape in the doorway any more, only a soft warm glow somewhere
  deep in the dark, dithered in from the black and breathing like a far flame, its warmth across the sill. Render only.

## 0.140.0 (2026-11-30)

The first biome gets its three looks, the front layer stays put in a fight, and the exit door goes down (Paweł's
playtest notes, #213, #214, #215).

- **Three looks for the first biome** (#215, `render/page/tilesets.js`): floor 1 is **the Defiled Cathedral's nave**,
  above ground at night (clustered piers, pointed arches, stained glass dark in the rain with lightning far off, pews,
  a saint pulled down, a torn banner, a marble floor with a crimson runner); the floors under it are **the Shadow
  Crypt**, tombed up and three times as long (twelve bays: burial shelves, a sealed tomb door, a charnel wall with a
  bone chandelier, a caved-in wall with roots, a dance of the dead, a chained skeleton, cobwebs; a 2,100 px front
  layer with chains, a cracked pier, a standing coffin, a fallen angel, a lantern and more); a boss floor is **the boss
  vault** (rust and old-blood stone, crimson cracks breathing like a heart, crimson lanterns and braziers, cages, a
  judgment seat, the angel's iron hand through the wall, a colossal broken halo behind). Each has its own far hall,
  arcade, floor, front layer, mist and light. The look follows the floor (`tilesetOf` in `data/floorNames.ts`).
- **The cathedral's name: the Defiled Cathedral** (#215): its sign, its card ("Purge what woke below"), the HUD on
  floor 1 ("Defiled Cathedral · floor 1 ..."), the feed going in ("The Defiled Cathedral." or "The Shadow Crypt: floor
  N." from a checkpoint).
- **The front layer in a fight** (#214): no longer swapped for a fixed one with its pillar pinned left; it stays where
  it stands and turns see-through, a 16-bit dither mesh over a real blend, whenever the party stands (a fight, loot, a
  curio), eased in and out.
- **The exit door** (#213): opens onto darkness with a small light far in and low, no stair going up.
- Rules unchanged: the seeded sims (`SEED=7`, good and idle) match 0.139.0 byte for byte.
- New screenshot test: `test/tilesets.py` (each look walking, in a fight, see-through, the exit door).

## 0.139.0 (2026-11-30)

Into the dungeon in stages (#210, #211; Paweł's playtest notes: clicking the portal and being shown the floor at
once was too abrupt; the party should enter every floor through a door, as it leaves by one).

- **The cathedral replaces the Dungeon Portal** in Ravenhold (#210): the Church's great west front under the angel's
  ribs, dark and menacing in the town's style: soot-black stone, two towers with crimson lancets and slate spires
  running off the map, a steep gable with the broken halo, a crimson and violet rose window, a deep pointed portal
  round iron-bound doors, buttresses, gargoyles, steps, fire bowls, graves. Its hover outline is crimson.
- **Going in:** a click on it (or Enter the dungeon) swings its great doors open onto the nave's dark with a heavy,
  creaky sound (`rpg_cathedral`), the town fades to black, and the run starts (`systems/gate.ts`, `GATE_*`: about
  1.45 s, game time). The portal Lesson is done at the click, so the doors never open at the Lesson's crawl.
- **The way in, every floor** (#211): each floor starts with the party coming in by a door on the left, the mirror of
  its exit: it opens as the floor fades in, the heroes step out of the dark one by one and walk to their places, then
  the walk begins and the door shuts behind them (`rpg_doorshut`) and goes away with the corridor (`ENTRY_*`, about
  2.2 s; party skills work and cooldowns run meanwhile). Floor 1 from town is the cathedral's great door: taller, the
  rainy night of Ravenhold behind it, cold light spilling in, booming shut behind them (`rpg_greatshut`).
- New sounds: `rpg_cathedral`, `rpg_greatshut`, `rpg_doorshut` (`tools/sfx/aoj_sfx.py`).
- Texts: the town's sign and card read Cathedral ("Down into its crypt"), the feed "The cathedral: floor N.", the
  Lesson "Click the cathedral. The night's clock only runs down there."
- The portal that will take runs to the later levels once the first biome is beaten is #212 (designed with the
  second biome); the floor picker stays meanwhile.
- **Balance** (about 2.2 s more a floor; `test/balance.py 16 good`, before -> after): depth 5.8 -> 5.8, the night ends
  1:01 -> 1:03, stars 3.00 -> 3.00, wipes 0.12 -> 0.00, gold a night 211 -> 217, visits 3.9 -> 3.6. Seeded single
  nights differ (their timing moved).
- Tests: `test/entrance.py` (new: the town's doors, floor 1's great door, floor 2's interior door, frames and a
  sheet); `test/between.ts`, `test/pack.ts`, `test/aojsound.py`, `test/hold.py` updated for the way in.

## 0.138.1 (2026-11-30)

She reads as an adult woman in every picture (#209; Paweł on 0.138.0: "the GF looks too chibi. She looks like a child.
We need to make sure every picture depicts a woman, as per strict steam requirements").

- **The mornings redrawn to an adult woman's proportions:** her head about a seventh of her height (it was almost
  half her length), an oval face tapering to a chin with the eyes at mid-head, a nose and lips, a longer neck; under
  the duvet her shoulder, waist and hip and long legs with her knees drawn up; her feet as long as her head. The shot
  is wider so all of her fits left of the summary. Yellow lies the same way with her back to you, his tee on her back,
  her phone on your pillow by the wall.
- **Breakfast** (the photo under the summary): a smaller head, wider shoulders, a waist under the shirt, longer legs.
- **The cuddle close-up:** an adult face (it was round with tiny features) and her neck.
- **The jersey selfie:** the jersey's number is 99 (17 could read as her age); her head drawn to an adult proportion.
- Checked and already adult: her doorway and panel sprite, the caught portraits, the lap sit, the lean-in views.
- The rule is in `docs/design/eye-candy.md`: proportions, face, no age cues, a check before any picture of her ships.
- `test/morning.py`, `test/herwin.py` and `test/selfies.py` pass; seeded sims identical.

## 0.138.0 (2026-11-30)

The mornings drawn flat in 2D, with her likeness (#208; Paweł: "make them just 2d (not faux 3d like what we have), use
the likeness of the GF").

- **Four new CGs** in her 16 colours, drawn like her other windows (flat shapes, ink outline, 50% checker tones), seen
  from the bed's side a little above so her face and her feet share the frame:
  - green: asleep on her side facing you with a little smile, in your tee, hugging your pillow, her feet out at the
    foot end, soles to you, the sun through the blinds in stripes;
  - yellow: the blinds shut, her back to you, her phone lit on the pillow past her face, one foot out;
  - red: on the couch wrapped in the lilac duvet, a pout, the TV the only light;
  - unplugged: the empty bed in grey light, the duvet folded back on her side, her clip on her pillow, the note with a
    heart on yours.
- Her head is the build's her (long black hair with its cool sheen, pointed bangs, blush hatching, the pink clip, no
  glasses). The morning rules hold: the thick duvet, her covered, only her feet out.
- New tool `tools/morning2d/` (`ink.py` the flat inking kit, `her2d.py` her head, `scenes.py` the four scenes;
  `python3 tools/morning2d/scenes.py --bake` writes `src/render/page/morning_img.js`, 34 KB for all four, was 43 KB).
  Stills in `design/morning2d/`. The 3D pipeline in `design/redesign/page/tools/morning/` is no longer used.
- `test/morning.py` passes; seeded sims identical.

## 0.137.0 (2026-11-30)

The last two pieces from the UI audit (#207).

- **Her questions when she leans in** use her PC-98 window (grid doc 7m) instead of the prototype's DOM bubble and
  white pills: her name on a pink tab, SHE LEANS IN 1/3 and her seconds, her line, her time in a pink bar, your three
  answers as pink pills (rose under the pointer). Her picture stays the prototype's (Paweł's art). The DOM `#lapUi` and
  its styles went.
- **She turned the monitor off** (her third catch): the monitor's own message box drifting on black, as NO SIGNAL
  does: MONITOR OFF, "She turned it off: 7 s", "The party fights on." (`PK.monitorOff`; it was canvas text in
  Pixelify Sans).
- `test/tutweek.py` looks for the morning's "Excel pay" row (#205 made it a status row). Seeded sims identical.

## 0.136.0 (2026-11-30)

The RPG's last DOM windows, in the renderer (#206; the UI audit after Paweł: update every window the latest redesign
never touched).

- **Item tooltips** in the bag and gear are the RPG's card (grid doc 5c): the name in its rarity's colour, kind, item
  level and power, the stats in moss or crimson, the special affix, a legend's rule, a set and its bonuses, and the power
  change for the selected hero as a bullet (or why he can't wear it). `render/itemCard.ts`; the card's kinds take a
  colour (`h:epic`, `b:g6`, `k:crimson`) and heads wrap.
- **The item window** (a click on an item) is a card over the panel's top block: the item's cell, its name and power,
  its stats two to a row, then plates two to a row: Equip for each hero who can wear it (his class colour down the
  plate, the power change with an arrow), Use now, Drop; a close box. **Bag full** is the same card with a crimson
  moulding, the swap line, a timer groove and Leave it.
- **The run end card** over the town is the RPG's card in the middle of Ravenhold: Run banked (moss) or Party wipe
  (crimson), the deepest floor, what was banked or lost, the Souls, the blessings.
- The Appraiser's DOM toast is gone (the panel's reveal, 6b, shows it). `ui/town.ts` and the DOM item windows went.
- **Tests:** `classgear.py`, `cast.py` and `tips.py` read the renderer's card and window (`__lootnight.itemUi`);
  `classgear.py`'s "shakes in hand" check fails as it did before this build. Seeded sims identical.

## 0.135.0 (2026-11-30)

The night's end, redesigned as one pair in her PC-98 look (#205; Paweł: the night summary was never redesigned;
redo it together with the morning's summary, in her PC-98 window).

- **The results** are the renderer's now (the last old DOM card on a full screen): a night sky and her plum window. A
  pink name tab ("Monday night"), the head line (how the night ended), the count, three star cards whose medallions land
  one by one with a soft bell each (`sfx.star`), what each asked and what it pays in the morning, the numbers as
  dotted-leader rows (deepest floor, record, her mood's word, sleep debt), SO CLOSE, AT THE APPRAISER, and her pink
  Next morning button. Enter, Space or Esc go on too, after `RESULTS_KEY_GUARD_SEC` (0.8 s).
- **The morning's summary** speaks the same grammar on her beige paper: the name tab with the day, a head line by how
  the night ended (Good morning, Morning, Rough morning, Unplugged), LAST NIGHT's medallions with what each paid,
  THIS MORNING's status rows, the note, the pink button. The CGs, the caption and Breakfast stay.
- `test/morning.py` goes through the new results (renderer, no DOM card, the key guard, the pink button);
  `test/week.py` presses Enter there. Seeded sims identical.

## 0.134.0 (2026-11-29)

Two notes from Paweł on Excel.

- **What does nothing for the job is a little softer** (#203; Paweł: grey out a tiny bit what looks clickable but
  isn't, so the focus is on what is). In the taskbar's soft Start look (#117): the caption buttons, the menu bar, the
  toolbar's New, Open, Cut, Copy and Paste, the zoom box, the name box and formula bar, the column letters and row
  numbers, the other sheet tabs and their arrows. Labels a step lighter, bevels without the dark outline, fields in the
  face colour, no hover. A click on them still answers as busywork. The floppy, the toys, the report, YOUR JOB, the
  macros and a golden cell are as they were.
- **Excel's music is 90s office hold music** (#204; Paweł: the mall wave sounded too much like Age of Judgment's music,
  an RPG town, not a corporate job). F major, 96 BPM, 32 bars: a clean chorused electric guitar on the tune, a DX
  electric piano comping (and taking the chorus), a synth bass in eighths, a light dry drum machine, a small dry room.
  No strings, flute, vibraphone or hall. Same 80 s loop; `MIX` 0.14 to 0.13, so it plays at the same loudness (the
  file is 0.7 LU louder).
- **Tests:** `test/q4.py` and `test/excelaudio.py` pass (its wording follows the new track); seeded sims identical.

## 0.133.1 (2026-11-29)

- **The banner's wave is gentle** (#202; Paweł: it waved too much). As it unfurls the cloth swells about 1 px (was
  4.5), in a wave about twice as long and less than half as fast, the front lifting 1.5 px (was 3.5); it settles from
  2.3 s over 0.8 s. `TI.wave` and `TI.banner` in `page/title.js`. The intro still lands on the picture exactly.

## 0.133.0 (2026-11-29)

The title's intro (#201; Paweł: "the title screen pops up too fast, fade it in").

- **The title builds itself** over 4.25 s, in the order the lockup is made: the room dissolves in from void (Bayer,
  1 s) with the theme fading in under it; "Baby, wait" is painted on left to right; its three hearts pop in one by one;
  the cloth banner unfurls from its left tail like a flag and ripples until it settles; LOOT's letters drop in one by
  one and land with a shake; the glow blooms behind them, the heap rises, the coins drop onto the stack while the loose
  ones are tossed out of the heap; the sponsor badge slides in from the right; the words dissolve in last. Then the
  glint's first sweep and the prompt's blink. Timings in `TI` (`page/title.js`).
- **A press during the intro skips it** to its end and does nothing more (where sound is blocked it also brings in the
  theme); the next press enters.
- **The layers come from the bake:** `logo4.mjs` tags each pixel it writes with its part, `final6.mjs` writes the room
  without the lockup (`title_bg.png`) and each part with its drop shadow (`title_parts.png` and `.json`), and checks
  they stack back to `title_base.png` exactly. The intro's last frame is the picture pixel for pixel.
- `TITLE_THEME_START_SEC` 0.05 → 1.0 (the theme fades in with the room).
- **Tests:** `test/title.py` adds the intro (void at 0 s, the picture exactly at its end, its frames' cost at most
  about 6 ms, a press during it in a fresh tab); the tests that read the title wait for the intro (`week.py`,
  `titleaudio.py`); `tutmonday.py`'s first press now also skips it. Seeded sims identical.

## 0.132.0 (2026-11-29)

The title screen (#198, #199, #200; spec `claude/loot-night-title-handoff.md`, package `design/title/`). It replaces
the title's stand-in (#195, 0.129.0); same place in the flow, same kept lines.

- **The picture and what moves** (#198): a PC-98 title in 16 Moonwell colours, full frame at the game's whole-number
  scales: the room over his shoulder, her in the doorway with the hall mirror, the lockup ("Baby, wait", I'M TRYING TO,
  LOOT in carved gold), the Goblin Fuel sponsor badge. One baked picture (`tools/title/make_img.py` puts it in the
  renderer) with the handoff's overlay ported as it is: the fight on his monitor, the city and the rain, the glint
  and sparkles on LOOT, the dust, her blink, the twist hint in the mirror (`TITLE_TWIST`, on). It matches stills 01
  to 07 pixel for pixel outside the text; a frame costs about 2 ms.
- **The text:** PRESS ANY BUTTON and HALSKY LABS in DotGothic16 at 16 px (new font, Fontsource, OFL), the next night,
  the version and the sound line in Tiny5, palette-exact with a 1 px void outline, where the stills have them.
- **The press** (#199): any key, mouse button or pad button (key repeats ignored); its own sound, the prompt flashing,
  an 8 × 8 Bayer fade from 0.5 s over 0.7 s, the next screen at 1.35 s (was 350 ms). No save: the first Monday's launch
  from the Windows desktop; a save: the next night's login. **Where the browser blocks sound** the first press brings
  in the theme (a 0.6 s fade in, the blink restarting) and the second enters; where sound runs, or music is off in the
  tray, one press enters.
- **The sound** (#200): `title_theme` (a seamless 68.571 s loop, a little under the launch's theme) and `press_start`
  (a UI confirm) from the handoff's `title_sfx.py` through `tools/sfx/title_music.py`; replaceable from
  `src/assets/sfx/own/`. The press's tail now fades out from 2.2 s (the script cut it mid-ring at 4 s). The theme
  follows the tray's music setting; the title's two cues decode first.
- The stand-in's HTML and CSS are gone.
- **Tests:** `test/title.py` (new: the stills, the text's places, the frame's cost, the press in fresh tabs with sound
  blocked and running, music off, a key's repeat, a new and a saved profile, the theme's seam); `test/titleaudio.py`
  (new: both presses recorded for the ear); `test/tutmonday.py` is the blocked case now (two presses, then 1.7 s);
  `test/week.py` reads the title from the game. Seeded sims identical.

## 0.131.0 (2026-11-29)

Tutorial Pointers stay long enough to read (#197).

- Paweł: the callouts that go by themselves left before they could be read. A Pointer now stays 5 s plus 0.12 s a
  character of its title and body (`TUT_POINTER_BASE_SEC`, `TUT_POINTER_PER_CHAR`): 9.3 s for the shortest
  (Goodwill), 13.5 s for the longest (Raid night?), most about 11 to 13 s, against 6 s for all before. A click or
  hovering its target still ends it early; the spacing is unchanged.
- `test/tutorial.ts` checks a Pointer is still up just before its time and that every Pointer stays 9 to 15 s.
  The fresh Monday (`test/tutmonday.py`) passes its spacing checks with the longer Pointers. Seeded sims identical.

## 0.130.2 (2026-11-29)

The boys' call Lesson says what the call asks (#196).

- `call` read "Pick a quiet reply. A loud one, she hears." The call has no quiet or loud replies: the right one says
  no nicely, a rude one makes the boys louder (Noise on speaker). It reads "Say no, nicely. A rude reply and they get
  louder." now, the call's own goal line in the tutorial's voice.

## 0.130.1 (2026-11-29)

The guided first visit's footsteps Lesson is back (#196).

- 0.130.0 stopped queuing a callout whose moment wasn't on yet. Her visit asks for `steps` a frame before her
  footsteps start, so the first Monday's guided visit lost its first step (Tab). The check is gone; the chat
  Lesson's own trigger skips a chat already lost, which was what it was for.
- `test/tutmonday.py` now checks the guided visit: steps, cover and clear, in order, each done by doing it.
  Seeded sims identical.

## 0.130.0 (2026-11-29)

Later nights on the tutorial, and the words (#196, T3 of the tutorial).

- **New tonight** at 20:00 on Tuesday to Saturday: one Heads-up, one line per new thing (Tuesday: tired, the headset
  and the door, her chat; Wednesday: the phone, Messages; Thursday: the dog, Goblin Fuel, the Home app; Friday: her
  bedtime and your Noise; Saturday: the weekend). Sunday has none.
- **Each night's things at first use:** `chat` (her footsteps on a chat visit; its ring follows the next step: Excel,
  then your head while the headset is on, then her answers), `tired` (the first yawn), `late` (01:00), `text` (her
  visit just ended), `goodwill` (its first gain), `raid` (Raid night? first usable), `dog` (1 s after he jumps up),
  `cans` (a snack run's footsteps with cans in sight), `home`, `battery` (its first spend), `call` (the boys' call),
  `asleep` (a Heads-up when she goes to bed), `comebed`, `witching` (01:00), `tease`, `lap`, `towel`.
- **The built teaching on the system:** the dog's first-time card is the `dog` Lesson (his card says only "gently!");
  the Goblin Fuel window is banked as `fuel` in the player's settings (a new game doesn't show it again; off with
  the tutorial); the `headset` Lesson now waits for her visit to end, the lean into your face after it included (it
  was skipped when she leaned in).
- **Q4 is a design name:** Excel's money header reads "Tonight's pay", HR's mail "Your pay is up 25%.", the morning
  "Excel pay: +$N", the Silent keys "Excel makes half the Noise.". Q4 stays as the report's name only.
- **Tooltips:** Hustle (its chip: Excel's status bar), Flow (the dungeon's corner, the floor map), Souls (the footer
  counter), the battery (the phone on the desk), the Witching Hour (the clock, from Friday), lean in's wheel and right
  button (the door, on lean nights). The results card shows sleep debt from Tuesday, with its rule under it.
- Fixed on the way: the New tonight trigger used the night's first 0.2 s (a long first frame skipped it); a callout
  whose moment isn't on is no longer queued (a lost chat filled the log); Excel's chips shorten before they reach the
  header's words.
- **Tests:** `test/tutweek.py` (new): Tuesday to Saturday, each New tonight, each first use with its ring, only that
  night's things in its log, `fuel` banked, the Q4 words gone. `test/small.py` and `test/lean.py` turn the tutorial
  on for the window and the Lessons they check. Seeded sims (good, idle) identical.

## 0.129.0 (2026-11-29)

The first Monday without the cards, and without the intro window (#195, T2 of the tutorial).

- **The intro window is gone** ("Loot Night · Raid night. Your guild needs you...", Start Monday night). A stand-in
  title until the title screen is built: black, PRESS ANY BUTTON, "Play with sound: her footsteps are your warning.",
  the night that comes next for a returning player, the playtest version in the lower left. Any key or mouse button
  is the page's first user gesture: the launch's sound plays (checked in a fresh tab). No save: the first Monday's
  launch; a save: the next night's login.
- **The four How-to cards are gone** (0.94.0, #124): after Let's go the night starts. On the first Monday one Heads-up
  ("Raid night": the boys are online and she thinks you're working; loot deep, don't get caught playing; three stars
  with tonight's floor), then the core as it first happens: the portal, skills (1.5 s into the first fight), the
  first drop (`loot` rev 2: click or Space), gear, the first floor map, Sleep at 23:00.
- **The guided first visit:** her first visit waits until the party has been down 40 s (at most 120 s after Let's go),
  comes as a peek that can't catch, and teaches Tab, the report (three cells) and Tab back, back to back.
- **When it first matters:** listen, peek (hold the door), the wind-up (the best answer bought, with its key), the
  first hold, bank it, the town, Souls, the Shop (when Excel pays), the snack run's plate, her patience hearts, Flow,
  out of position, a full bag.
- Her note's first-night cues (the end of each activity, each visit's hallway cue) belong to the first night ever
  played, not to every Monday.
- Fixed on the way: a Space keyup with no night running threw (the title's press); the away window's and the
  inspect window's buttons lost their hand pointer every frame (since 0.85.0, the lean's cursor reset).
- **Tests:** `test/tutmonday.py` (new): a fresh Monday from the title; its overlay log holds no two callouts within
  20 s outside the guided visit, Pointers a minute apart, one Heads-up, and one Heads-up and one Lesson before the
  first fight. `test/onboarding.py` removed (the cards and the old title). `test/week.ts`, `test/tips.ts`,
  `test/lean.ts`, `test/hold.py`, `test/week.py`, `test/small.py`, `test/stars.py` on the new flow. Seeded sims (good, idle) identical.

## 0.128.0 (2026-11-29)

Paweł approved one tutorial system (spec `claude/loot-night-tutorial-handoff.md`); T1 of three (#194): the system.
The audit of the build against the spec is posted on #194.

- **The registry** (`src/data/tutorial.ts`): every callout's form, revision, group, title, line, target and flags, the
  audit's wording in. Titles of 3 words, bodies of 90 characters, Heads-ups of 3 lines of 60 (`test/tutorial.ts`
  checks them; two of the spec's titles were 4 words: "Talk to her", "Look at her").
- **Three forms, one look:** Lesson (the ring, the callout, the crawl), Pointer (6 s, a click, or its target hovered),
  Heads-up (centred, the frame dimmed, the game waiting, Got it with a click, Enter or Space). The book mark, the one
  chime (two soft clean notes), the crawl written out on the very first Lesson, an hourglass after.
- **The scheduler** (`src/systems/tutorial.ts`): one at a time, urgent first; 20 s apart, Pointers one a minute while
  the clock runs (`TUT_*`, *start*); a Pointer dropped 10 s after its trigger; never over a visit (bar its own
  Lesson), a minigame, the launch, the morning, Excel (unless about Excel); chains back to back; done before the
  trigger banks silently; Heads-ups one at 20:00 and one more a night.
- **The bank** in `lootnight.prefs` (not the save): two showings at most, `rev`, an old save's coach marks banked.
  Pause, **How to play** is now the record (five tabs, newest first, tonight's stars), with **Show tutorials again**
  and **Tutorials: on / off**.
- **The coach marks moved onto it:** the footsteps (`steps`, now ringing the Excel task button), the phone (`ring`),
  the old "loot" mark (`gear`: it taught equipping), the wind-up, the headset, lean in's three (cut to the length
  rule). Her-at-your-door goes (the visits' own Lessons replace it in T2). Let's go's ask takes the look.
- **The F1 overlay** logs each callout (id, form, clock, seconds, how it ended).
- **Bots and sims run with tutorials off:** headless never turns it on; under automation it is off unless a test asks.
  Seeded sims (good, idle) identical before and after.
- **Tests:** `test/tutorial.ts` (new), `test/tutorial.py` (new; replaces `test/coach.py`), `test/lean.ts` and
  `test/lean.py` on the new Lessons.

## 0.127.0 (2026-11-29)

Paweł: remake the skill effects with more detail (fire a bigger fire with particles, not an orange circle; the healed
hero flashing for a split second, more magic particles); buffs and heals should show the skill's icon, a bit bigger and
more detailed than on the bar, rising and fading over the skill's name, to show who did what (#193).

- **The skills' effects, remade** (`src/render/page/skillfx.js`, new): each layered (a flash, a body, particles, what
  lingers, its light) and seeded per effect.
  - **Fire** (Hellfire and Cataclysm's blows): a lance, a fireball bursting, then a second of fire on each enemy:
    nine swaying tongues of flame (pale heart, gold, copper, wine tips), wisps tearing off, embers, smoke over its
    head, coals under it.
  - **Frost:** ice spikes bursting up round its feet and shattering into falling shards; snowflakes, a cold mist.
  - **Bash:** a star of rays that reads over the enemy's white flash, a ring of dust over the floor, cracks, chips,
    stun stars.
  - **Backstab:** a shadow's streak to its back, a crimson X, blood. **Taunt:** three thick crimson rings, a ring on
    every enemy. **Last Stand** gets its own: the rally in gold, a blaze and gold fire at every hero.
  - **Smoke Bomb:** glass, a solid cloud thrown out, then thin puffs over the lanes.
  - **Mend and every heal:** the healed hero flashes white (new: `juice('heal')`, Miracle's heals too), a rune ring,
    a shaft of light behind him, green and gold motes spiralling up, crosses, twinkles.
  - **Ward:** a gold dome over the party with a lattice and rising runes.
  - **Ultimates:** Heist a fountain of coins bouncing on the floor; Cataclysm the sky flashing and comets on every
    enemy; Miracle shafts from above behind each hero and feathers.
- **Crisp colours:** the effects sit on the palette's exact steps and skip the vignette. Before, colours between steps
  (and "orange" taken from the umber ramp, which tops out in beige) dithered into mush. Shafts of light pass behind the
  heroes instead of covering them.
- **Who did what:** Taunt, Last Stand, Smoke Bomb, Heist, Mend, Ward and Miracle show their bar icon over the caster,
  over the name: the bar's own picture at 2x, redrawn with Scale2x and shaded (lit top-left edges, shaded bottom-right),
  outlined, a glow in his colour behind; it pops in, rises with the name and fades out.
- **Durations:** each skill's effect its own length (`VFX_SEC`: Fire 1.0 s, Frost 0.95, Bash 0.75, Backstab 0.55,
  heals 1.0); the cast's name and icon live 1.1 s (`JUICE_SEC.cast`; the slot's press and the hero's flare keep
  their old timing). Frost's second target gets the full effect.
- **Unchanged rules:** drawn only, no new RNG calls: the seeded sims (good, idle) are identical. A busy moment draws in
  about 23 ms a frame in headless Chrome (20 before).
- **Tests:** `test/juice.py` runs the game at a tenth of its speed so each frame lands at the cast's real age (it used
  to drift by the screenshots' own time) and covers Heist and Miracle; `test/skillfxvideo.py` (new) records the
  battle area scaled up, every skill at full and quarter speed, with sound.

## 0.126.0 (2026-11-29)

Paweł: the AOJ gameplay lacks the tactile feel (a skill clicked feels like nothing happens; the effects too subtle, no
good unique sounds); no normal attack, the party's or the enemies', has crunch or hit feel; every AOJ UI click should
have its own crunchy sound (choosing a floor card had none) (#192).

- **Measured first:** the blows sat about 15 dB under the music in play, the skills about 9, Mend about 20, the UI's
  tick about 40 (so most clicks were silent); the blows' crunch stopped at 3 kHz under a sub-heavy thump; nothing on the
  bar or the hero answered a press; the skills' effects were 8 to 14 px across.
- **Sound:** every blow re-baked with a crack where it lands and a crunch to 5.5 kHz, drier, the deep sub thinned, at
  64 kbit/s (2 to 6 kHz now a third of a blow's first 80 ms, was a tenth); the skills' sounds with a hard opening each
  (Mend a bright bell, Ward the barrier slamming up, Taunt a roar); a press sound under every skill pressed; the mix
  (`AOJ_SFX_GAIN` 0.45 to 0.7, the blows' `MIX` about level with the music, crits and skills over it, the ultimates
  the loudest); the music steps back 2.5 dB in a fight and dips under skills, crits and ultimates; each blow a little
  off-pitch. A UI family: tab, select, hover, the seal, close, toggle, tick, press, on every AOJ click (the floor card
  gets a tick under the pointer and the seal when chosen, the floor dial its pawl, Walk past its latch).
- **Picture:** a blow's target white for an instant and knocked back, a flash, rays and flying chips; a hero hit
  flashes crimson; the screen shakes and the picture holds still an instant on crits, casts and ultimates; a skill
  pressed flashes its slot, flares its hero, puts its name over him; the skills' effects about twice the size; an
  ultimate a pillar of light.
- Visual and audio only: 48 seeded nights unchanged (the moments are seeded by a count, not the game's RNG). Fixed
  on the way: `test/aojsound.py` still waited for the old auto-pickup.

## 0.125.0 (2026-11-29)

Paweł: a small Skip intro button for testers, straight into the town (#191).

- **Skip intro** (testing only, `TEST_SKIP_INTRO`, false for release): a small dashed button in the game chat while the
  launch, the boys' chat and the How-to cards hold the night, every night. A click ends the launch and its sound, puts
  the boys' chat down (kept in The Boys' thread) and closes the How-to cards: the town, the night running. The coach
  marks still come as their moments do. `test/skipintro.py` (new).
- The How-to cards' Loot tile says to click a drop or press Space (it still said the front hero picks them up).

## 0.124.0 (2026-11-29)

Paweł on 0.123.0: let the party stay after a fight so the loot can be collected (shorter with none on the floor); a
generous grab area (clicking moving loot isn't fun; it's about clicking, not precision); rare loot waits in front of
the party, not after they walked over it at the left edge (#190).

- **The party stays after a fight** `LOOT_LINGER_SEC` (4 s) while loot lies on the floor, `LOOT_LINGER_EMPTY_SEC`
  (0.5 s) once it's clear, with none, or with nothing on it that fits in the bag. The vault's drops and a curio's fight
  too.
- **Each drop's click area** reaches 18 px each side (`LOOT_GRAB_HALF`, split at the midpoint with a neighbour), from
  its pillar's top to the skill bar; over the heroes' click area, under the goblin's.
- **Rare and up stop in front of the party** (`LOOT_HOLD_X`, x 162, past the Knight's shield) and hold the walk there,
  facing it; one that fell behind that point holds where it lies. Commons and uncommons still go on to the left edge.
  The look back is gone.
- 48 seeded bot nights, before -> after. Monday: a floor 39.6 -> 43.1 s, depth 5.83 -> 5.73, gold 224 -> 217, holds 0.27
  -> 2.25 a night, rare+ lost 1.0% -> 0.7%, stars 3.00. Tuesday: a floor 39.7 -> 41.2 s, depth 5.77 -> 5.98, gold 228 ->
  232, holds 0.42 -> 2.02, rare+ lost 2.5% -> 2.5%. Sim baselines updated.

## 0.123.0 (2026-11-29)

Loot is picked up by hand, and Hixx learns Light Fingers (#189; Paweł approved the spec, the project doc
`claude/loot-night-manual-pickup.md`, on 2026-11-29). Replaces the front hero walking over the drops (#95, handoff 1.3)
and 0.117.0's door placed beyond the loot.

- **A click on a drop's light pillar takes it** (hover: its name over it in its rarity colour), mid-fight too; **Space**
  takes the oldest (leftmost), held one every 0.15 s. It lifts with a squash and flies in an arc into the bag's next
  slot (or to the Souls counter with auto-salvage), trailing sparks of its rarity, more the rarer; the slot's yellow
  outline, the feed line and the rarity's sound as it lands. A full bag: the "nuh-uh", the bag's frame flashes, the
  drop stays. Nobody walks to the loot; the walk no longer hurries for it, packs and the door no longer wait for it.
- **Loot you leave:** a common or uncommon gutters out at the left edge. Rare and up (maps and feathers too) stop 24 px
  in and **hold the walk**: the party stands, the last hero turns to look back, a bar drains under the item (rare 8 s,
  epic 12 s, legendary 20 s), the pillar flickers faster and breaks up in its last 3 s; taken, the walk goes on; run
  out, it sinks into the stone with a low thud and a dull bell (`rpg_lost`, new) and "Lost: [name]." Where the door
  stops the floor, a rare+ still lying there gets its hold. Not watching: the taskbar's Age of Judgment button lights
  in the item's colour with the bar along its bottom, flashing at the end, and **the PC's own sound** (new,
  `ui/pcsound.ts`: a "window wants you" chime, a tick a second, a dull drop) plays through Excel and the headset.
- **Light Fingers I and II** on Hixx's tree (after Nimble): commons and uncommons, then everything, fly to the bag by
  themselves. Costs 60 and 90 Souls under the tree's +15% rule (II was 120 in the spec; see below).
- **The bots pick up by hand** (0.6 to 1.5 s a drop while watching, nothing while away; at a full bag a rare+ replaces
  the cheapest unlocked item), and the F1 overlay shows lost, holds, seconds held and legendaries lost per run.
  48 seeded nights, Monday, before -> after: depth 5.83 -> 5.83, gold 224 -> 224, rare+ items a minute of combat 3.54
  dropped (all picked up but what a full bag skipped) -> 3.46 dropped, 3.45 taken, stars 3.00, wipes 0.08 -> 0.00; lost
  at a full bag 24.1 a night before, now 20.2 commons and uncommons at the edge and 0.10 rare+ (1.0% of the rare+
  drops: the holds are long enough), 0.27 holds a night, no legendary lost of 54. Tuesday: depth 5.90 -> 5.77, gold
  228 -> 228, rare+ 4.16 -> 3.69 dropped (3.67 taken), 2.5% of rare+ lost.
  Light Fingers for a player who saves for it: I on Tuesday (night 2.2), II on Friday (night 5.0; at 120 Souls it was
  Saturday, 5.9); with Souls spread over the four trees and the city, neither in the first week. Early-night report on
  the Issue. Sim baselines updated.

## 0.122.0 (2026-11-29)

Paweł on 0.121.0: filling cells and saving shouldn't be on Space (a player would press Space for everything); save only
with Ctrl+S, so it takes some thinking, not bashing; the Intern comes too fast, let the player type and have fun
first; a cell takes as many keys as it has digits, three-digit figures typed one by one, with sound as satisfying (#188).

- **A key a digit.** Every figure has three digits (100 to 999); each key types the next digit of the cell you are on,
  left-aligned with a caret, and the third completes it: it flashes, pays, flies its coin. A click on the report types a
  digit too. Bashing six keys is six digits, two cells, one after the other. The Intern's cells, Fill Down and
  Copy-paste still come in whole. 0.121.0's typing queue is gone (nothing to queue).
- **Space presses only what is gold** (a golden cell, a full month's Total, a charged Sort, the first hire); otherwise
  it dings and says to type with the other keys. **Save is Ctrl+S**; with the mouse, the floppy or YOUR JOB's step 3.
  A click on the report types or sums, never saves. YOUR JOB: "Type the sales: 3 keys".
- **The Intern unlocks at Junior Analyst** (`Q4_MACRO_AT`); HR's mail says "And you can hire an Intern." 0.120.0's
  saved-from-Q4 rule for the first hire is gone (not needed).
- **The sound:** each of your keys is a key's click and thock and a short note climbing to the cell's own (an octave
  under, a fourth under), the third key the cell's note itself, the pentatonic scale climbing cell by cell as before.
- **The pace** (`test/q4pace.ts`, new: nonstop, six seeds): with 4 keys a second Junior Analyst at 37 s to 1:52 (1:20
  typical; 0.121.0's 18 to 47 s), Analyst at 2:04 to 4:50; with 6 a second 38 s to 1:39. In the night (`sim.ts`, a key
  a second, only while she is in; `python3 test/campaign.py 8 4`): Q4 pays $2.1 on Monday (0.121.0: $8.1), the wallet
  never under $50 on Monday (Flowers stay a Monday buy), $120 after four nights (0.121.0: $166). Pay not tuned:
  `Q4_CELL`, `Q4_SUM`, `Q4_SAVE` together are the knob if Q4 should pay more. 48 seeded bot nights (good): depth 6.0
  -> 5.8, gold 229 -> 235, stars 3.00 -> 3.00, the night's end 1:02 -> 1:02. Sim baselines updated (idle unchanged).

## 0.121.0 (2026-11-29)

Paweł on 0.120.0: the cells fill in too fast, and bashing the keyboard fills several at once, not one by one; no sound
in Excel at all (the Excel Clicker chat's sounds were excellent); the big number should show only tonight's Q4
earnings (#187).

- **One cell at a time.** Every key started a cell at once, so keys landing in one frame typed together (the reference
  page did the same). Now a key while a cell types lines up the next one (`Q4_TYPE_AHEAD`), and keys beyond that are
  just typing (a key's tick). The digits come `Q4_DIGIT_SEC` 45 ms apart, not 30: a keyboard types at most about three
  cells a second. The caret waits on a lined-up cell.
- **The Excel Clicker sounds.** 0.120.0's cues played, but as files baked after the page's sounds, 12 to 16 dB under
  the page's level. Now `ui/q4sound.ts` makes them the way the reference page did (`q4rBlip`, `q4rSynMail`,
  `q4rSynCrunch`, `q4rSounds`), generated in the game at the page's level (`Q4_SFX_GAIN` undoes the master's 0.35);
  the mail chime and the bin's crunch at the page's `Q4_MAIL_VOL` and `Q4_BIN_VOL`. A file in `src/assets/sfx/own/`
  named after a cue still replaces it. The baked `q4_*` files and `tools/sfx/q4_sfx.py` are gone.
- **The big number is tonight's Q4 earnings**, counting in as each payment lands (the open question in the Q4 handoff,
  decided). The wallet stays in the tray; the Buy buttons still fill by it.
- Balance unchanged (the seeded sims are byte for byte the same: the bot clicks once a second, under the cap). The
  stills that type faster than the cap or show the wallet after a hire (02, 03, 06 to 09, 11, 17, 18) differ from the
  package on purpose; the rest match pixel for pixel.

## 0.120.0 (2026-11-29)

Q4, the Excel clicker, redesigned (approved by Paweł on 2026-11-29; the spec and the Issues are
`claude/loot-night-q4-handoff.md`, the package `design/q4/`). Built as a port of the approved reference page
(`design/q4/page/q4r.js`): its drawing as it is, over the game's own rules. Fixes #182, #183, #184, #185, #186.

- **#182, the screen:** one Excel 97 sheet laid out as tables in cells: the report (regions, Oct to Dec, Total, a
  Review row for the stamps) and YOUR JOB on the left; Q4 TONIGHT (the wallet in a numeral built at the grid's pixel,
  the chips, the ledger line, the title bar) and all six MACROS on the right; the toys on the toolbar with their names;
  the file's version in the title bar; no scroll bars, no gridlines. Tiny5, Silkscreen Bold, Micro 5. Excel's part of
  0.91.4's dimmed dead buttons is gone (its caption buttons are raised again and answer); the taskbar keeps its soft
  Start. The build draws all 24 of the package's game-screen stills pixel for pixel (`test/q4stills.py`).
- **#183, the loop and the input:** type the sales (any key, or a click anywhere on the report), Sum each month (its
  Total turns gold), Save the report (Ctrl+S); Space presses whatever is gold; Alt+M picks the macros; Ctrl+D fills;
  holding a key types once; Esc leaves the macros (or closes HR's mail) before it pauses. Every other click is busywork
  (it pays like a cell, the ledger says the joke) or a not-yet ding with the reason in the status bar. Hustle, Noise
  (every action `Q4_NOISE`), looking busy and the save follow handoff 2.9. A save from before keeps its title and the
  macros that still exist.
- **#184, macros, toys, golden cells, promotions, stamps:** the Intern (stops at a full sheet: the taskbar's Excel
  flashes "Excel · Sheet full" until you collect), VLOOKUP, AutoSum (sums and saves by itself), Conditional Formatting,
  the Pivot macro, Power Query; Sort's charge and split-flap, Fill Down and its rest, PivotTable's quarter turns;
  golden cells (Bonus, Crunch time, Copy-paste; three times as often while she is in); titles at $75, $600, $3,000 and
  on, each a mail from HR that zooms open, gets HR's APPROVED stamp and crumples into the bin (any click or key, or
  6 s; earned in the RPG it waits for the next tab-in); the stamp ladder (none, CHECKED, TIDY, BALANCED, AUDIT-PROOF
  with its shake and copper flash). Gone: the big Σ, the fill flick, the pivot spinner, the Macros pane, AutoFill, the
  promotion dialog.
- **#185, particles and sound:** coins, bills, sparks, ink, stars, paper, embers, chads, paper clips and sticky notes
  as data with their times, drawn by the reference's own code. Sounds through `tools/sfx/q4_sfx.py` (the PC's sound
  card, stand-ins): a cell is a pentatonic note, a Sum a chord, the stamps' thunks and bells, the ka-ching, Save's
  fanfare, the toys' and the ding; the promotion's chime and the bin's crunch are the reference's synthesis ported
  (the same samples as `design/q4/audio/`), the chime about 4 dB over Excel's music, the crunch about 8 dB under it.
  Excel's sounds only play with Excel in front.
- **#186, numbers and pace:** every number in `tuning.ts` (`Q4_*`, marked start). The first Intern is saved up for from
  Q4's own pay (the wallet starts at $50: otherwise the first Space would hire him with the Flowers money).
  **Balance** (`test/sim.ts`'s bot now works in Excel at one action a second, only while she is in; `python3 test/campaign.py 8 4`,
  which now prints Q4's pay and the wallet each night): Monday's Q4 $15.6 -> $8.1 (0.119.0's numbers at the same rate), Monday's wallet at the end $65 ->
  $56, never under $49: Flowers stay a Monday buy (from the starting $50, as before); after four nights $184 -> $166.
  48 seeded bot nights (good): depth 5.7 -> 6.0, gold 222 -> 229, stars 3.00 -> 3.00, the night's end 1:01 -> 1:02.
  Sim baselines updated (idle unchanged).
- Tests: `test/q4.ts` (the rules: the loop and its pay, 1,000 seeded Sums within their odds, golden cells, the toys,
  the macros, the mail, Hustle, busy, the save), `test/q4.py` (keys only and mouse only from a new save to Junior
  Analyst, every click answers, the caption buttons, the taskbar), `test/q4stills.py`, `test/q4frames.py` (the full
  frame) and `test/q4video.py` (a promotion with its sound).
- Docs: `desk.md` (Excel and Q4, a decision entry), `handoff-redesign.md` step 4.1 to 4.4 point to the new spec,
  `tech.md`. The package is in `design/q4/`.

## 0.119.0 (2026-11-29)

Paweł on 0.118.1: the steps are too fast, all wrong: real steps, only 3 or 4, "thump, thump. thump, door creak"; and
the next floor shows up too fast after choosing the path: the sound should play with a short delay, the floor showing
up with a fade (#181).

- `rpg_descend`: three heavy steps at a walking pace in the stair's ring (0, 0.5 and 1.16 s: thump, thump. thump), then
  the latch and a real door's creak pitched down, opening in the same stair (at 1.56 s). The harp is gone.
- A path taken no longer starts the next floor at once: a new `descend` phase. The map fades to black (dithered) over
  `DESCEND_FADE_SEC` (0.35 s), the screen stays dark while the steps play, and at `DESCEND_SEC` (1.62 s, the door) the
  next floor starts and fades in over `FLOOR_FADE_SEC` (0.9 s). Nothing can be clicked while it is dark.
- **Balance:** 1.62 s more per floor. 48 seeded bot nights (good): depth 5.8 -> 5.7, gold 231 -> 222, stars 3.00 ->
  3.00, the night's end 1:02 -> 1:01. Sim baselines updated; `test/routes.ts` waits out the descent.
- `test/tooltips.py` fails (no shots taken) before this change too (not touched here).

## 0.118.1 (2026-11-29)

Paweł on 0.118.0: the trash approved; the route choice's sound too simple, lacking fidelity, the steps' weight and the
reverb of steps in a medieval staircase (#180).

- `rpg_descend` rebuilt: each step has the body's weight in it (a low-mid thump, a real boot recording pitched down,
  the stone's knock, the heel's click, the sole scuffing a beat later) and its hero's own layer from recordings (the
  knight's plate and mail, the rogue's soft leather, the mage's robe, the priest's staff). A new stairwell reverb
  (`stairwell` in `aoj_sfx.py`): a stone tube's flutter of close echoes and a dark ring, at full rate, the lows kept out
  of it; the steps wind down into it, duller and further. The door and the harp sit in the same stair. 64 kbit/s
  (`gamehq`). Mix 0.6 -> 0.42 (a little under the floor-cleared sound, as before).
- Sound only: sims unchanged.

## 0.118.0 (2026-11-29)

Paweł: the trash should sound like emptying the recycle bin in Windows 98; taking a route should sound like the
party walking down stairs and doors opening, short but pleasant, so the click feels good (#179).

- **Trash** (`trash`): a sheet crumpled in two quick squeezes (crackles in clumps over a dry rustle), dropped in the
  tin, a rustle as it settles. Made from scratch in the spirit of the old desktop's bin, dry and clean like a PC's own
  sound (not through the console). Mix 0.5 -> 0.4 (the same loudness).
- **Route choice** (`rpg_descend`, replaces `rpg_page`): eight quick steps down a stone stair, the four heroes in turn
  (the knight's mail, the rogue's soft boots, the mage's robe, the priest's staff), duller as they go down; the latch,
  a short swing of the next floor's door, a breath of air, a harp rising D, A, D, F sharp. Through the console chain.
- Sound only: sims unchanged.

## 0.117.0 (2026-11-29)

Paweł: the floor ends when all battles are done; the level scrolling should stop and the party march to the right
end of the screen and through a visible door (#178).

- **The floor's door:** after the last fight (and any curio behind) the corridor's end comes up from the right: a
  wall of ashlar closing the corridor, a pointed arch with iron-bound oak double doors on a stone sill, the broken halo
  gilt on the keystone, a candle each side. It is placed beyond any loot still lying ahead, so the walk picks it all up.
  At its spot the scroll stops, the doors swing in onto a stair going down (a cold light from below), and the party
  marches to it on the stopped floor and steps through, one by one, into the dark. The route choice opens when the last
  is through. New `exit` phase (`systems/dungeon.ts`), `DOOR_*` and `EXIT_*` in `tuning.ts`; party skills and
  cooldowns work during it as on the walk.
- The foreground's twisted pillar is eased aside while the door comes up, so it never hides it.
- A new sound for it (`rpg_door`): the bolt, the hinges groaning, the leaves dragging and landing against the walls, a
  cold breath up the stair.
- **Balance:** about 1.5 s more per floor. 48 seeded bot nights (good): depth 5.9 -> 5.8, gold 225 -> 231, stars
  3.00 -> 3.00, the night's end 1:04 -> 1:02: within the nights' spread. Sim baselines updated.
- `test/boss.py` fails on a missing skill button before this change too (not touched here).

## 0.116.0 (2026-11-29)

Paweł on 0.115.0: the goblin should be visibly hunched, carrying a bag way too heavy for him (greed); lore-friendly;
his sounds too low fidelity and simplistic, PS1-era; he laughs when he escapes and is disappointed when caught (#177).

- **Look:** a crypt goblin, a thief the Gaoler couldn't keep, bent double under a tithe sack bigger than he is, sinking
  on every step, the load swaying him, his head thrust out under it; one fist knotted in the burlap (the Gaoler's broken
  manacle on the wrist), one more coin in his teeth, a Penitent's candle stub on his crown, long torn ears swept up and
  back with a dark contour. The sack: the broken halo stamped in wine, wax seals, a patch, a tear the coins dribble from,
  gold, a saint's gilt halo and an angel's iron feather sticking out. He lights himself (the gold, the coin, the
  candle), so he reads off the beam too. The click area covers him and the sack.
- **Voice:** a new source-filter throat (`tools/sfx/throat.py`): glottal pulses with jitter, shimmer and rasp, breath
  riding them, five moving formants, [h], [k] and the nose; laughs built as real laughter is (h-onset calls with their
  own pitch arcs, slowing and falling, a gasp in). It replaces the old cackle (sine harmonics under three peaks).
- **The three cues:** appears: he staggers in (feet, the hoard grinding in the burlap on every step, puffing), heaves
  it with a grunt, the relics clank, he snickers. Caught: "ack!", the sack rips, the hoard pours and bounces, the relics
  land, a coin spins down, a crushed "awww...", a sniff, a whimper. Got away: he laughs at you as he runs off, fading
  down the corridor. Baked at 64 kbit/s (`gamehq`, the same 22,050 Hz) instead of 40. Levels in `sounds.ts` matched
  (A-weighted) to the old cues, the escape laugh raised to the others' level: goblin 1.27 -> 1.35, goblincatch
  1.21 -> 1.09, goblinlost 0.63 -> 1.08.
- Visual and sound only: sims unchanged.

## 0.115.0 (2026-11-29)

Paweł: the loot goblin still has its old look and sound; redesign both (#176).

- **Look:** drawn in code like the roster (`lootGoblin`, `render/page/foes.js`), outlined as an actor: a green
  goblin running hard under a burlap sack of stolen gold bigger than itself (an iron band, a patch, coins at the mouth
  and dribbling from a tear), leaf ears up and back, mismatched gold eyes, a fanged grin with a gold tooth, a gilt
  shard of the broken halo for a crown, a coin in its fist. Its gold lights the floor around it. The prototype's
  12 px block sprite (`GOBLIN` in `ui/monitor.ts`) is gone.
- **Sound:** the three cues re-baked through the AOJ chain (`tools/sfx/aoj_sfx.py`, new `cackle` and `scuttle`):
  appears: clawed feet on stone, the sack clinking, a rough wet cackle (was a high giggle); caught: a shriek, the sack
  rips, gold pours and bounces on the stone; lost: a mocking cackle, its feet and gold fading down the corridor.
  Their levels in `sounds.ts` match the old cues' loudness (A-weighted): goblin 1.0 -> 1.27, goblincatch
  1.07 -> 1.21, goblinlost 0.82 -> 0.63.
- Visual and sound only: sims unchanged.

## 0.114.2 (2026-11-29)

Paweł on 0.114.1: the light shafts taller; the lower rarities are barely visible behind corpses (#175).

- Taller pillars: common 30 -> 56 px, map 34 -> 60, uncommon 38 -> 64, rare 64 -> 88, epic 80 -> 104, legendary
  96 -> 120; commons and maps three pixels wide too. Each holds full strength for its first 18 px
  (`LOOT_PILLAR_FULL`, a corpse pile's height) before fading: faded from the foot, the part clearing the pile was the
  faintest.
- Visual only: sims unchanged.

## 0.114.1 (2026-11-29)

Paweł: normal enemies' drops have no light pillar and get lost, especially in a pile of corpses; a pillar for every
drop, bigger for rare items (#174).

- Every drop on the floor rises a pillar of its rarity light (`LOOT_PILLAR`, `render/page/live.js`): common 30 px and
  one pixel wide, a map 34, uncommon 38 and three wide, rare 64 (was 57), epic 80 and five wide, legendary 96. Each is
  dithered as densely as a rare's so a common one reads in the debris; rare and up add a soft shaft of light; the glow
  pool widens with rarity (uncommon's light is green now, not cold).
- Visual only: sims unchanged.

## 0.114.0 (2026-11-29)

Paweł: after the town comes in on a new game, block everything but Let's go: clicking the portal first froze the party
in a dungeon until Let's go and the cards; and show the player he has to click it (#173).

- **The night holds until Let's go and the How-to cards** (`ui/hold.ts`): every action but Let's go and the cards'
  Next and Close (and the debug ones) is refused while the boys' chat or a card is up, from the game, the desk, her
  panel or the phone; so are a bag drag, the door and the plan. A refused click gives a soft "nope" (`sfx.nope`).
- **Let's go asks for you:** it breathes while it waits; after a refused click (4 s, `LETSGO_NUDGE_SEC`) or once it has
  waited 6 s (`LETSGO_HINT_SEC`) it blinks faster, "press to start the night" turns gold, the phone shakes on the
  click, and the coach marks' gold ring marches round it with a callout ("Press Let's go on your phone to start the
  night."). The coach layer takes a target rectangle and a mark with no close box for it.
- `dbgDay` (F1, "play this night") now skips the chat as well as the cards. `test/small.py` had been playing a night
  still held by the chat; it now fails only the away card's close box, as before this change.
- `test/hold.py` (new). Sims unchanged (input and visuals only).

## 0.113.2 (2026-11-29)

Paweł on 0.113.1: the tagline's font is too bold, hard to read; slimmer (#172).

- "Established: Eventually..." is Grenze Regular at 16 px (was Bold at 15): single-pixel stems, open letters. At this
  size the 500 and 600 weights land on two-pixel stems like the Bold. The Bold's file leaves the build.
- Visual only: sims unchanged.

## 0.113.1 (2026-11-29)

Paweł: on the Procrastination logo, "est. eventually" becomes "Established: Eventually...", in a more readable face
that still fits (#171).

- The tagline in its band reads "Established: Eventually..." in Grenze Bold, 15 px (`gren`, SIL OFL 1.1, the licence
  beside it): semi-gothic, its spiky serifs kin to the New Rocker logo, clear at the launch's size. Uncial Antiqua is
  gone from the build (it was only used here). Same band, gradient, timing.
- Visual only: sims unchanged.

## 0.113.0 (2026-11-28)

Paweł: actions that take time should carry danger, alt-tab mid-bar loses the reward and brings another risk (#169);
curios should be rarer, never the first thing on a floor, randomized, with one on a new game's first floor (#170).

- **A curio's timed action needs your eyes** (#169): picking the lock (8 s) and sneaking past the Abbot (6 s) fail if
  the game is not in front while the bar fills (Excel, mid alt-tab, the monitor she switched off). You get nothing,
  the taskbar blinks, and the trap springs: the chest's lock jams and its alarm brings a pack of the floor's (a fight
  that is not one of the floor's three, nothing extra after it; the chest stays shut); the Abbot wakes roaring and his
  tithe is lost even if you beat him. Before, the pick paid out wherever you were. The buttons say it in short
  ("8 s. Alt-tab: jams", "6 s. Alt-tab: wakes"), the tips in full; the bar reads "Eyes on it: 4 s".
- **Curios rarer, after a fight, never first** (#170): one at most a floor, on `CURIO_FLOOR_CHANCE` 30% of battle
  floors (was 1 or 2 on every one, `CURIO_PER_FLOOR` gone), on the walk after the first fight, the second, or the walk
  out, at random. A path card's curio always stands, on one of those. A new game's first floor has the Locked chest
  after its first fight.
- Balance (seeded bot nights, 8 seeds, the good bot, before -> after): curio choices 11.5 -> 3.75 a night; gold
  271 -> 229; rare or better in the bag 3.25 -> 2.1; depth 6.25, stars 3.0 and wipes 0.12 unchanged; a floor 38.1 ->
  36.7 s. The idle bot's night is the same in depth, catches, wipes, gold and stars. The sims' baselines move with it.
- `test/curiorisk.ts` (new): where curios stand (4,000 floors), the first floor's chest, the jam and its alarm, Tab
  mid-pick, the woken Abbot's lost tithe, the tithe when fought on purpose.

## 0.112.0 (2026-11-28)

Paweł: a music on/off button, the speaker in the PC's taskbar, for both the RPG's and Excel's music (#167); and Excel's
track way slower, light on drums, synthy, mall wave, almost elevator music (#168).

- **The tray's speaker** (#167): left of the wallet and the clock, a Win98 speaker with its waves; click it and the
  music goes (Age of Judgment's and Excel's, each holding its place silently), the game keeps all its sounds; muted,
  a crimson x. Kept in `lootnight.prefs` (`ui/prefs.ts`), apart from the progress save: it survives a reload and a new
  game. Its tooltip says which way it is.
- **Excel's music is mall wave now** (#168, `tools/sfx/excel_music.py` rewritten): Eb major, 72 BPM (the funk was
  112), 24 bars, an 80 s loop. A wide string pad, a soft FM piano, a vibraphone carrying the tune, a synth flute in the
  middle, a round soft bass; the drums a soft kick, a cross-stick and a shaker, barely there. A big atrium hall, a warm
  tape master. The tune about 3 dB over the band. Same level in play (`MIX` 0.14, re-levelled by LUFS).
- `test/excelaudio.py` checks the speaker (off, the fight still sounding, Excel's track off too, kept over a reload and
  a new game, on again) and now waits for a fight to begin, not a pack in the corridor (it flaked 1 in 4).
- Sims unchanged.

## 0.111.0 (2026-11-28)

Paweł: Excel should mute the RPG and play an 80s corporate funk quietly (#164); the game's taskbar button should blink
briefly when it chooses for you while you are not in it, for the dread (#165); the town music should start with the
town, not after the chat and the How-to cards (#166).

- **Excel in front shuts Age of Judgment's sound** (#164): its music and effects alike, from the moment you press Tab
  toward Excel (`AOJ_MUTE_SEC` 0.25 s, a gain after the RPG's glue in `ui/audio.ts`). The game plays on behind Excel
  and its music runs on silently, so you come back mid-phrase. The audio-first cues no longer reach you in Excel.
- **Excel's own music: an 80s corporate funk** (#164, `tools/sfx/excel_music.py`, `mus_excel`): original, F major,
  112 BPM, 32 bars, 68.6 s loop. FM electric piano and slap bass, muted funk guitar, synth brass, a string pad, a synth
  lead with an echo, a drum machine with a gated snare; a light tape master. It plays quietly once Excel is in front
  (`MIX` 0.13, about 9 dB under the RPG's music) and picks up where it was left each time (`DESK_MUSIC_FADE_IN_SEC`,
  `DESK_MUSIC_FADE_OUT_SEC`). A second music slot in `ui/audio.ts` (`deskMusic`), on the game's output, not the RPG's.
- **The taskbar asks for you** (#165, `ui/attention.ts`): when the game chooses for you while Excel is in front (the
  safest path when nobody picked, a curio done the loud way or walked past, a boss pulled without you), the Age of
  Judgment button blinks three times (`TASK_BLINK_FLASHES`, `TASK_BLINK_ON_SEC` 0.4) and stops; it stops at once when
  you switch back. The flash while the party is in trouble stays.
- **Ravenhold starts as the town comes in** at the launch's end (#166), under the boys' chat and the How-to cards.
- `test/excelaudio.py` checks all three; `test/sound.py` checks the new loop. Sims unchanged (sound and UI only).
- The build grows to 6.9 MB (the funk is 415 KB).

## 0.110.1 (2026-11-28)

Paweł on 0.110.0: he likes the tracks, but the melody instruments overpower them (#163).

- **The melody sits inside the band** in Ravenhold and the Crypt. Measured on the stems, the flute stood about 14 dB
  over everything else in both; now about 4 (A-weighted, where it plays). It has a bus of its own in `aoj_music.py`
  (`TOWN_BUSES`, `CRYPT_BUSES`) sharing the console's 24 voices: lower, a small dip at 2.6 kHz, a little more hall.
  Ravenhold's music box keeps its intro level (it was +2 dB, never over) and only echoes under the flute at the end.
  The Crypt's answers already sat 2 dB under the band and stay.
- Re-levelled to 0.110.0's loudness by LUFS (`MIX` town 0.58, dungeon 0.5; the boss unchanged at 0.68). In a fight
  the effects measure 6 to 8 dB under the Crypt (unweighted).
- `ps1.Sequencer` can send a note to a bus of its own (`_bus`); without one everything renders as before: Judgment
  and the launch theme re-bake byte for byte.
- Sims unchanged (sound only).

## 0.110.0 (2026-11-28)

Paweł on 0.109.1: the RPG's effects are too loud against the music and should sound like one source (#161); the town
should be cozy, sad and hopeful, and the dungeon theme less sedated (#162).

- **One AOJ bus** (#161): the RPG's effects and its music now go through one roll-off (`AOJ_TOP_HZ` 9,500 Hz) and one
  shared glue compressor (`AOJ_GLUE_DB` -22 dB), so they breathe together like one speaker. The effects come in
  `AOJ_SFX_GAIN` 0.45 (about -7 dB) under the music; the blows' own `MIX` came down a little more (slash 0.3 to 0.22,
  and so on). Measured in Chrome in a fight on the Crypt: the effects alone sit 2 to 6 dB under the music alone, their
  peaks under its peaks (before, the blows landed 2 to 5 dB over it). The audio-first cues (legendary, full bag,
  goblin, hero down, enrage, wipe, the SMASH wind-up) were raised by the same 7 dB, so they still cut through.
- **Ravenhold rewritten** (#162): 80 s, D major with its borrowed minor iv, 72 BPM. A music box alone by the fire,
  then the flute over a harp, warm strings and a round bass; the middle falls to B minor under a humming choir and
  lifts on C major. Rain, a bell far off, a soft brushed beat.
- **The Crypt rewritten** (#162): 80 s, D minor with a Dorian lift, 96 BPM (was 60). A driving bass and string
  ostinato, a lofi breakbeat, the organ and choir; the flute carries the theme, the choir and strings answer, a harp in
  the third part, a bell and timpani marking the sections. No crashes or brass stabs, so it doesn't tire and leaves
  Judgment its weight.
- The music is re-levelled to the new files (`MIX` town 0.46, dungeon 0.38, boss 0.68), each still about -32.5 dB
  A-weighted as played. `LOOP_SEC`, `test/sound.py` and `test/music.py` take the new loop lengths.
- Sims unchanged (sound only).

## 0.109.1 (2026-11-28)

Paweł on 0.109.0: he doesn't hear the new music (#160).

- **The music is about 9 dB louder** (`MIX` town 0.59, dungeon 0.83, boss 0.72; were 0.22 to 0.26). Measured as
  played (A-weighted) it was about -41 dB: 9 dB under each blow, as quiet as her TV through the shut door. The files
  were levelled on their loudest drum hit, so most of each track sat well below that. Now it is about -32 dB, as loud
  as you hear a blow. In the build it is over her TV through the shut door and about level with it while you peek.
- `test/music.py` now measures the game's output in Chrome: with nothing but the town's music it comes out at about
  -38 dBFS.

## 0.109.0 (2026-11-28)

Paweł's notes: her sounds overpower everything and give away where she is by their loudness; the TV is annoying; the
RPG needs music (#158, #159).

- **Her sounds come through your door** (#158). While it is shut, everything of hers is low, dull and quieter
  (`DOOR_SHUT_LOWPASS` 550 Hz, `DOOR_SHUT_GAIN` 0.38). A peek's first crack brings her back full and clear, so a quick
  peek also tells you what she is doing. Leaning in and her in the open doorway do the same; let go and it shuts.
- **No room makes her quieter or duller** (#158). The volume and wall low-pass by room are gone (`APT_ROOM_GAIN`,
  `APT_ROOM_LOWPASS`): you find her by what you hear, not by how loud it is.
  - Her steps still grow as a visit comes down the hall to your door.
  - Your Noise still reaches her by distance.
- **The dog at your desk and your own door are on your side of the door.** Your door's handle, creak, opening and
  shutting move to a new room bus with the dog. The headset still muffles them; the door does not.
- **The TV comes out of a TV** (#158). The show, its laugh track and its credits are re-baked through a small set's
  speaker: no lows and no air, a boxy cabinet, squashed flat by the set's compressor, a little grit. They are also
  lower in the mix.
- **Music in play** (#159), in the flavour Paweł asked for: the King's Field revival (Lunacid, Queen's Domain), King's
  Field mixed with lofi. Three original loops in D:
  - **Ravenhold** (the town, 77 s): D Dorian, a harp over warm strings, a flute, a brushed beat, a far bell, rain.
  - **The Crypt** (the dungeon, 64 s): D Phrygian, an organ drone and a choir, a music box in a huge hall, a lone
    flute, a slow heavy beat, a toll, drips.
  - **Judgment** (a boss or the Abbot, from his pack waiting in the corridor, 60 s): a driving low-string ostinato,
    choir stabs, dark horns with the theme, timpani, bells, a harder beat.
  - They use the console's own instruments (the launch theme's) with a lofi beat, tape wow and flutter, a warm
    low-pass and vinyl crackle. Each is an exact loop.
  - They sit under her sounds and crossfade over 1.6 s. Paused, the music holds its place silently. There is none
    during the launch.
- The build is about 6.2 MB (the music adds 1.2 MB).
- Sound only: the seeded sims (good and idle) are identical.
- Tests: `test/sound.py` (the door shut, peeking and let go; the music's loops); `test/music.py` (the track by
  place, a boss, paused, none in the launch).

## 0.108.0 (2026-11-28)

Paweł on 0.107.0: the battle sounds sounded awful, like empty pots or porcelain on porcelain, no weight, too tiny
(#157).

- **The cause:** the blows and the falls were built from Kenney's light metal, tin and plate recordings and from
  synthesised iron left to ring, with little low end. Measured, 90 to 100% of a blow's tail above 400 Hz sat in a few
  tones (a pan's ring).
- **Every battle sound is rebuilt on weight.** Each blow is a body hit (Kenney's heavy punches), a low thump whose
  pitch drops fast, the body's thud, a dense crunch and a short edge. They are balanced by band like a struck body
  (about 45% under 120 Hz, 30% at 120 to 500 Hz, 20% at 500 to 2,500 Hz). The weapon's own sound sits on top: a
  blade's hiss and the meat under it, a mace's heavier thud, a bolt's crackle. The tails ring half as much (about
  50%, from 90 to 100%).
- Rebuilt this way:
  - every blow both ways, crit, combo, shield break, Bash, Backstab, Frost, Fire's blast, Taunt's shield, Last Stand's
    slam;
  - the big moves and their wind-ups;
  - every fall, the bosses' and the Abbot's included, and a hero going down;
  - the metal in the roars, the pack seeing the party, loot landing on the stone.
- **Pieces land as thuds and grit, iron is struck and stopped, chains are thick and dull.** Nothing in battle rings
  any more except the bells, the choir and the organ. The blows have less reverb.
- The blows sit a little louder in the mix (they are less shrill now).
- Sound only: the seeded sims (good and idle) are identical; every file decodes; `test/aojsound.py` passes.

## 0.107.1 (2026-11-28)

Paweł's note: in the first Monday's chat, Lance's "would you like to know more?" made no sense (#156).

- **Lance answers Billy's patch notes instead:** "i read all forty. healers got nerfed. obviously." He is the support
  main, as in his login right after it. Same bubble, same time (23.4 s). The skill tree keeps the quote for a node
  bought, where it fits.
- Text only: the seeded sims (good and idle) are identical.

## 0.107.0 (2026-11-28)

Paweł's note: the RPG's sounds were the prototype's blips. With the 32-bit look they should sound like the console
game it looks like, more detailed and crunchier, every action with its own sound, and each enemy kind and each boss
falling with its own (#155).

- **Every RPG sound is new, made the way the launch's sound is:** each cue is layered (Kenney impacts pitched down
  for weight, synthesised iron, chain, grit and debris, the console's sampled choir, organ, brass, harp, bell and
  timpani). It then goes through the console chain: a little drive for the crunch, the sample's own low rate, the 4-bit
  ADPCM round trip, the console's reverb. Iron, stone, chain, bells, choir and fire: the world's materials, played
  straight. 95 cues in `tools/sfx/aoj_sfx.py`, baked like the rest (`python3 tools/sfx/make.py 'rpg_*' 'die_*'`).
- **Each weapon its own blow:** the Knight's sword on iron, the Rogue's dagger, the Mage's crackling bolt, the Priest's
  mace with a small bell. A crit adds a heavy crunch over it.
- **Each skill its own:** Taunt, Bash, Backstab, Smoke Bomb, Fire, Frost, Mend, Ward, a combo, a shield broken. The
  ultimates too: Last Stand, Heist, Cataclysm, Miracle.
- **Sounds that were missing:**
  - Enemies hitting the party: steel on mail, a bite from the Ironwings and Cherubs, the Confessor's hex and its dark mend.
  - Misses: Smoke Bomb, a dodge, a drowsy swing.
  - The fallen: one fall per kind and its own for each boss and the Abbot (see below).
  - The crypt: the portal there and back, a floor cleared, a boss slain.
  - Loot: drops clinking on the stone (a rare or better glints), the looter picking them up.
  - Curios: approached, the lock picked, the chest, the reliquary's stone lid, a curse, each blessing its own.
- **The fallen fall with their own sounds:** the Hollow's helm rolling, the Guardian's shield, the Revenant's rods and
  heart-lens, the Penitent's cage and candle, the Confessor's grille and censer, a Cherub's porcelain face per body,
  the Ironwing's last shriek, the Vigil's rotor winding down, the Gravedigger's coffin lids. The bosses get bigger
  ones: the Gaoler's ball and chain running out, the Bellringer's last cracked toll, the Inquisitor's blade-feathers
  and sword, the Abbot's mace and the tithe spilling. Several at once follow each other a beat apart.
- **The big moves:**
  - Each wind-up has its own sound, as long as the move: the Gaoler whirling the ball faster and faster, the
    Bellringer hauling the rope, the Inquisitor drawing the sword, the Penitent's hook, the Gravedigger heaving.
  - The wind-up is cut where the move lands, into its own blow. Bash stopping a SMASH has its own sound, and a
    wind-up stops when its maker dies.
  - Battle no longer borrows real-life sounds: the apartment door latch was the Hook and the summon, and the desk slam
    was SMASH, EXECUTE, Shove and the smashed chest.
- **Each boss roars its own way when ENRAGED.** The Abbot roars that way when he wakes, too.
- **Audio-first, redone:**
  - Legendary: the choir on D major, the brass, two bells.
  - Full bag: a "nuh-uh" on a dull iron bell.
  - Hero down: armour crashing, a low toll.
  - Party wipe: a dirge on the organ and the funeral bell, then his desk slam (real life).
  - The goblin keeps its giggle.
- **Mix:** the blows come about once a second all night, so they sit quiet under everything. Skills are a step up;
  the big moves, the bosses' falls and the audio-first cues are the loudest. The party sits a little left in the
  stereo field, the enemies a little right. Real life keeps all its own sounds.
- Sound only. Nothing in it draws a random number in the game's logic, so the seeded sims (good and idle) are
  identical. The build is about 4.7 MB (the RPG's files at 22,050 Hz, 40 kbps).
- Tests: `test/aojsound.py`, every action's own cue in a real fight (51 checks); `test/sound.py`, every file decodes.
  For listening: `python3 tools/sfx/aoj_reel.py /tmp/out` writes every cue in groups and a short fight.

## 0.106.0 (2026-11-28)

Paweł's note: enemies just vanished at 0 HP. Now they crumble and leave a corpse (#154).

- **Enemies crumble to the ground.** The figure breaks into small chunks that fall under gravity, a little apart and
  staggered. Its eye-lights go out and dust rises where the chunks land. Over 0.9 s its pile dithers in over them.
- **Each kind has its own pile of iron bones** (the roster is iron under the cloth), with the figure's own pieces on
  it:
  - The Hollow: his helm, greatsword and kite shield. The Guardian: under his great halo shield, cracked. The
    Revenant: his skull, and his heart-lens going dark.
  - The Penitent: his head-cage and snuffed candle, with a last thread of smoke. The Confessor: his grille with its
    glow going out, his crozier and censer.
  - A Cherub: a broken wing, the porcelain head and the little halo. A swarm leaves one per body it loses.
  - The Ironwing: one wing broken upward. The Vigil: its rotor fanned out.
  - The Gravedigger: his spade driven into the floor.
  - The bosses and the Abbot have their own, bigger piles: the Gaoler's ball and chain, the Bellringer's cracked bell,
    the Inquisitor's wings and headsman's sword, the Abbot's halo mace and fallen banner.
- **Corpses lie 9 s, then dither out** over 1.2 s. They move with the floor as the party walks, and the party walks
  over them. A new floor, the town or a wipe clears them. Enemies that run when their boss falls leave nothing.
- Visual only. Nothing in it is random, so the seeded sims (good and idle) are identical. A lying pile costs no frame
  time (each is drawn once and kept); a falling one costs about what a living enemy does.
- Tests: `test/corpses.ts` (the rules), `test/corpses.py` (every pile, the fall frame by frame, a real kill).

## 0.105.1 (2026-11-28)

Paweł's note on 0.105.0: the Procrastination part shorter, and its greetz (#153).

- The scroller says "YO! THIS INTRO WAS DUE IN MARCH.   GREETZ TO THE WHOLE SCENE." It runs at 110 px/s (was 100) and
  is read whole before the title.
- The developer's logo holds 6.4 s (10.6 to 17), 2 s less than 0.105.0 (4.4 s before #151). Everything from the
  title on is 2 s later than before #151, so the first Monday's launch is 40 s.
  - The first Monday's chat after 15 s lands at 23.4, 29.6 and 37.0 s. Let's go comes at 40 s.
  - The later nights' login starts at T 25, and the fast part runs from 30.4. The town still comes 7.4 s after the
    chat.
- Re-baked: the tracker jingle has one bar more than the original (44 rows; 0.105.0 had two more), and the theme moved
  to the new times. The review mix is re-made (42 s).
- Tests follow the times.

## 0.105.0 (2026-11-28)

Paweł's notes on 0.104.0: the trash can in one colour, the Procrastination logo longer with a snaking scroller, and
the first boot's phone moved off the monitor (#150 to #152).

- **The trash can is one colour** (#150): its lid is now the body's tan tin, not crimson. The glow when you drag an
  item over it stays.
- **Procrastination Studios holds 4 s longer, and its scroller snakes** (#151):
  - The developer's logo is on screen 8.4 s (10.6 to 19 s; was 4.4). Everything from the title on is 4 s later, so the
    first Monday's launch is 42 s (was 38).
  - Moved with it: the cue sheet, the rain, the first Monday's chat after 15 s (25.4, 31.6 and 39.0 s), the login
    nights' clock (from T 27; the fast part from 32.4) and Let's go at 42 s.
  - Re-baked: the theme (its deep part runs on under the longer logo, everything after 4 s later) and the tracker
    jingle (two more bars: a climbing lead first, then the tune, ending on its chord by 19 s).
  - The scroller's wave now stays nearly still on the screen and the text runs through it. Every pixel column rides
    the wave, so the letters bend and bob one after another like a snake. Before, the wave moved with the text and the
    line looked like one still curve.
  - The scroller starts sooner (0.8 s) at 100 px/s, and the message is cut to fit: "YO! THIS INTRO WAS DUE IN MARCH.
    GREETZ TO DUTCH, HIXX, HUDZOR AND ARKBISHOP." All of it is read before the title comes in.
  - The review audio (`design/v2/audio/`) is re-mixed to 44 s.
- **First boot: the phone sits over her panel** (#152): on the first Monday's launch the phone in your hand is centred
  on the left panel, covering you on the webcam, so the whole launch shows on the monitor. There is no phone on the
  desk meanwhile. After Let's go it goes away. Every later time, including the later nights' logins, it comes up in its
  usual spot.
- Seeded sims (good and idle) identical: no balance change.
- Tests: `test/launch.ts`, `test/launch.py`, `test/week.py`, `test/fastboot.py` and `test/v2_stills.py` follow the
  new times.

## 0.104.0 (2026-11-28)

Paweł's notes: a way to throw items away, and a faster boot after the first night (#148, #149).

- **A trash can in the bag** (#148):
  - It stands at the bag's lower right, in the footer under the grid, on the Inventory tab and on the party panel in
    the dungeon. A tan tin with a crimson lid, so it reads as "throw away".
  - Drag any item onto it and it is gone, with no question asked and nothing back. This works for bag items, worn gear
    dragged off a slot, maps and feathers, in town and in the dungeon.
  - While an item is in your hand the lid lifts. Over the bin the item shrinks, a crimson glow shows round it and the
    lid jumps. Let go: the lid claps shut, a new `trash` sound plays (a tin clank and a crunch) and the feed says
    "Destroyed <name>."
  - A locked item is refused (my call): the lid stays down, the item shakes and flies back.
  - Its tooltip: "Trash. Drag an item here to destroy it. No way back."
  - The bag panels' footer is 2 px taller for it. The Town tab's portal button and bag moved up, so the Treasury row
    is no longer cut by the footer.
- **Every night after the first boots fast** (#149):
  - The login, the typing and the Log in press play as before. From the press on, the clock runs 4.8 times as fast:
    connecting, verified, the loading bar and the fade take 2 s instead of 10.
  - The town is in 7.4 s after the chat comes up. It was 15 s. The first Monday's full boot is unchanged.
  - The theme and the rain fade out over the fast part.
  - The night's chat lands earlier, from 24.6 to 27.4 s, so all of it is in before Log in is pressed and 3 s before
    the town.
- Seeded sims (good and idle) identical: no balance change.
- Tests: `test/trash.py` (new), `test/fastboot.py` (new), `test/loot.ts` (the trash rules), `test/launch.ts` (the
  login's pacing and the fast part).

## 0.103.0 (2026-11-28)

Paweł's notes on the launch chat, her bubble, the loot, the GAME lines and the floor map (#142 to #147).

- **Let's go is back; no loading pill** (#142):
  - The phone no longer goes down by itself after the launch: the night waits for the player's click on the gold
    Let's go. It appears only at 38 s, as the town comes in. Enter, Esc and the home bar work then too.
  - Before 38 s there is no button at all: the "Age of Judgment is loading" pill and its percentage are gone.
  - The bubbles still end at 35.0 s.
- **Her bubble has a normal short tail** (#143): a comic's short wedge, only the direction. It points toward the
  door's latch side when the door is shut, and down toward her in the open doorway. It no longer runs into the door's
  seam to be cut there.
- **Loot lies on the party's walk line** (#144): `FLOOR_Y` = `PARTY_Y` (196, was 201). The front hero's feet reach
  each drop as he picks it up.
- **GAME lines know only the realm** (#145):
  - The welcome is now "Welcome to Age of Judgment. The sky has judged. Ravenhold endures." It was "Have fun, don't
    get caught.", which read as the game knowing about her.
  - Every GAME line was checked. The night's name, the bedtime and the dawn warnings are now NIGHT. The plug warning is
    HER. The desk slam, the Sleep button's refusals and your "LET'S GOOOO!" are YOU.
  - GAME lines lost "(15 min)", "Noise +N", "(loud)" and "Flow builds faster". A blessing's line no longer carries its
    cost: some costs are the room's (Noise, Flow), and the well's tooltip still shows them.
  - The enemies' first-meet lines say what an enemy is and does, never what to do about it ("Frost goes for him
    first", "Bash, Ward or Taunt" gone).
- **The floor map** (#146, #147):
  - A card shows only what its floor has: a feature, a condition, both, or neither. No more "no feature" or "no
    condition" rows; a single row sits in the middle of the card.
  - The hovered card's text on the parchment is in the darkest ink: umber's darkest, the old map's brown, not black.
  - The text's foot explains the card's corner icons: the skulls with "Danger: N of 3." and the hourglass with "The
    safest way down."
  - **Floors are named from the lore and from what is on them** (`src/data/floorNames.ts`). A condition gives the
    first word, a feature the place: "Cursed Altar", "Drowned Chapel". A feature alone has its own name ("Pilgrim's
    Way", "Goblin Warren"). A plain floor is named for its depth ("Weeping Crypt", "Judged Cairn"). A boss floor is its
    keeper's hall ("Bell Tower"), and a map's floor has its own name ("Sealed Vault").
  - Names are fixed and at most 15 letters. A card falls back to the place alone when its icons leave less room. The
    margin shows the name with "Floor N" under it.
- **Tests:** `test/say.ts` checks every GAME line and first-meet line against the room's words, the welcome, and the
  floor names (fixed, distinct, 15 letters at most). `test/launch.ts`, `test/launch.py`, `test/week.py`,
  `test/small.py` and `test/chats.py` click Let's go again. Seeded sims are identical: no balance change.

## 0.102.0 (2026-11-27)

Paweł's notes on the game chat, her lines and the boys (#138 to #141).

- **The game chat is bigger, readable, and a chat** (#138):
  - It is a column from x 338 of the right screen to its edge. The YOU card is at its top, widened to the column, its
    Drink button at the right. The chat is under it: 151 × 61 px from Tuesday. On Monday, with no YOU card, it takes
    the whole column from under the monitor to the bottom (151 × 90; it was 133 × 61).
  - It is its own layer (`#feedArea`, `PK.feed`) at 30 fps. It sits above the desk and the dog's overlay, under the
    full-screen windows.
  - Every line is at full brightness (the older lines' fade read as a gradient over its bottom). Every message wraps
    in full, no more "...".
  - It reads like a chat: the newest line is at the bottom, and it keeps the night's last 60 lines.
- **It scrolls back, and so do the phone's chats** (#140):
  - Grab and drag, like a smartphone: the lines follow the pointer. When you let go, it settles on a line's edge, so
    nothing is cut at rest (#45). The wheel moves a line at a time.
  - A new line while you read back keeps your place. A chip at the bottom right goes back to the newest.
  - On the phone this works in her chat, The Boys' chat, her text and the 20:00 chat. A tap on a photo still opens it.
  - It uses one scroller (`ui/scroller.ts`).
- **What she says comes from behind the door** (#139):
  - Her words leave the game chat. They become a speech bubble on her panel, the way manga draw it.
  - With the door shut, the bubble's tail runs into the door's latch-side seam and is cut there. The outline is wavy
    for her ordinary lines (muffled) and spiky when she shouts.
  - With the door open, the bubble sits above her head, with her face clear.
  - What happened around her words stays in the feed ("CAUGHT!", "Mood +5.").
  - One bubble at a time, each 2.6 to 6 s depending on its length.
  - Her texts stay texts; "Not tonight." is now a text, like her yes. On your lap, her words stay by her head.
- **No tutorial in the chats** (#141):
  - The first-time tips pinned in the feed are gone. Only her own opening line is left, said through the door.
  - Feed lines lost their instructions: Pet him!, Click it!, Take the plate!, Bash, Ward or Taunt!, Take the portal,
    Keep the Noise down, Get loud, and the rest. Replies to your own click that say why nothing happened stay.
  - The boys' 20:00 chats from Tuesday and the replay's are rewritten as banter about her and the raid, never how to
    play. The How-to cards teach tonight's new things.
  - Lance's "nine stars. strong password" is now "in. arkbishop ready to be ignored again" (he can't see your screen).
- Tests:
  - New: `test/say.ts` (her words, the queue, the feed's order, no tips, the boys don't teach) and `test/chats.py`
    (the column on Monday and Tuesday, the layer, full brightness, wheel, drag, the chip, keeping your place, the
    door bubble, the phone).
  - Updated: `test/tips.ts`, `test/onboarding.py`, `test/home.ts`, `test/lapsit.ts`, `test/lean.ts`, `test/lean.py`.
  - Seeded sims (good, idle) are identical: no balance change.

## 0.101.2 (2026-11-27)

- **Wider chat bubbles on the phone** (#137, Paweł: they read cramped): every chat bubble can be up to 92 px wide
  (`BUB_W` in `render/page/phone.js`, 82% of the screen's 112; was 74, 66%), theirs still on the left and yours on
  the right, so a message wraps to fewer lines (Billy's "11 sharp" is four lines, was five). Her chat, The Boys' chat
  and the minigames' threads; the call screens keep their own widths. Scrolled back in her chat, the thread now stops
  above the way-down chip (a wide bubble ran under it).
- Tests: `test/phone.py`, `test/selfies.py`, `test/week.py` pass; no rules touched.

## 0.101.1 (2026-11-27)

- **The boot chat ends 3 s before the town, and the phone goes down by itself** (#135, Paweł).
  - Mike's "steps in the hall = tab to excel" is gone from the first Monday's chat: the How-to cards teach it. Eight
    bubbles now, at 2.6, 5.0, 8.4, 10.2, 12.8, 21.4, 27.6 and 35.0 s: Lance's "nine stars. strong password" lands just
    after the password is typed (before Log in), Billy's "11 sharp" is last.
  - Every launch's chat ends at 35.0 s, 3 s before the town comes in (`CHAT_LOGIN_TO` 35.4 to 35.0: the later nights'
    three bubbles at 25.4, 30.2 and 35.0).
  - At 38 s, as Ravenhold comes in, the phone goes down by itself (`chatDown` in `systems/week.ts`, called by the
    launch's clock; skipping with F1 does the same): the chat stays in The Boys', the How-to cards come up on a night
    that has them, else the night starts. Let's go no longer exists in the launch.
- Tests: `test/launch.ts` (the 3 s gap on both launches, no Tab tip, the phone down at 38 s and after a skip),
  `test/launch.py` and `test/week.py` (the phone down by itself instead of Let's go), `test/small.py` starts by
  skipping the launch (it had pressed Let's go mid-launch since 0.95; four later checks still fail, unrelated: #136).
  Seeded sims identical: no balance change.

## 0.101.0 (2026-11-27)

- **Both studio logos are cracktros now** (#133, round two, Paweł; for his review): the feel of the intros the pirate
  scene put before the games on the 16-bit home computers, all original and palette-exact Moonwell 32.
  - **Halsky Labs**, more detail: a slow parallax starfield; HALSKY in banded chrome with a deep violet extrusion that
    pushes out as it locks, twinkling sparkles and a burst on the lock; Paweł's mark gets an extrusion and sparkles on
    its sticker rim; the red rule is three rows (pale, crimson, wine); the LABS badge has screws. **PRESENTS** is
    bigger (doubled, spaced, a chrome gradient), centred under the whole lockup between two rules that open from the
    middle, so it no longer sits in a random place.
  - **Procrastination Studios, changed completely** (the name and "est. eventually" kept): a big spiky chrome
    PROCRASTINATION (New Rocker, stretched tall) in cyan-to-pink bands with an extrusion, sparkles and a rippling
    mirror reflection; it drops in, bounces twice wobbling row by row and lands in a burst of sparkles. STUDIOS signed
    at its corner, the tagline in uncial lettering (Uncial Antiqua) in a dark band, two swinging copper bars and a
    sine scroller ("YO! THIS INTRO WAS DUE IN MARCH. GREETINGS TO DUTCH, HIXX, HUDZOR AND ARKBISHOP. SEE YOU
    EVENTUALLY..."), over a starfield. The ring, hourglass and late letter are gone.
  - **The sound, through an 8-bit sampler chain** (`amiga()` in `tools/sfx/launch.py`: 8-bit, a low rate held without
    interpolation, a low-pass, a small room): Halsky's seven cues re-baked through it, PRESENTS' chime at 8.2 s with
    its new timing. Procrastination's seven cues become two: a falling whistle as the logo drops (`ps_drop`, 10.75 s)
    and **a 4-channel tracker jingle** from the landing (`ps_mod`, 11.15 s): 125 BPM, arpeggio chords (D minor, B flat,
    C, A), a saw bass, the drums, a pulse lead, ending on a D minor chord by 15 s. The cue sheet is now 51 cues.
  - Fonts: Outfit removed; New Rocker and Uncial Antiqua added (SIL OFL 1.1, the licences beside them).
- **The boys chat while it boots** (#133, Paweł): nine bubbles instead of five (`FIRST_CHAT`, `CHAT_LAUNCH_AT` 2.6,
  5.0, 8.4, 10.2, 12.8, 21.4, 26.4, 30.6, 35.4 s): Mike can't skip the intro, Lance "good. it's the best part", Billy
  "this intro looks like an old crack intro lol", Lance's "nine stars. strong password" as the password is typed.
  None from 15 to 21 s (the title's sounds stand alone).
- Tests: `test/launch.ts` checks the nine arrivals (in order, none on the title); `test/launch.py` the new cue;
  `test/week.ts` and `test/week.py` the longer chat. Render time on the logos 10 to 17 ms a frame. Seeded sims (good,
  idle) identical to 0.100.0: no balance change.

## 0.100.0 (2026-11-27)

- **The two studio logos redrawn; they hold, and the next screen fades in over them** (#133, Paweł; for his review).
  - **Halsky Labs**, with an 80s Japanese studio-gear flair (original): Paweł's mark beside HALSKY in Syncopate Bold,
    wide and heavy, in banded chrome (hard steps, no dither), a red rule ending in a crimson LABS badge like a rack
    unit's model badge, "presents". In: a red power-on line; the mark rasters in behind a bright scanline; HALSKY
    flies in on speed lines and locks with a flash, a lens streak and a glint; the badge flickers on like a panel LED.
  - **Procrastination Studios**, professional and sleek, the name and "est. eventually" kept: a thin ring with an
    hourglass (copper sand), PROCRASTINATION in Outfit SemiBold, spaced, a copper rule, STUDIOS. In: the ring draws
    itself, the hourglass appears and runs, the letters rise one after another and the last N arrives a beat late,
    the tagline types itself, the hourglass turns over once.
  - **No animation out:** each holds, and the next screen fades in over it (a dithered crossfade, 0.5 s,
    `LAUNCH_XFADE`). Sora and Fredoka are gone from the build; Syncopate (Apache 2.0) and Outfit (OFL) are in.
  - **Their sound, redone:** Halsky Labs is an 80s sting (a filter sweep for the line, a data chirp for the scan, a
    whoosh into the lock, a sampler orchestra stab with a gated snare and an FM bell chord, LED blips, an FM chime);
    Procrastination Studios stays light (a glassy rise, a glass chime and sand, an airy swell into a plucked chord, a
    pluck for the late N, ticks for the tagline, a soft whoosh and knock for the turn). 56 cues; the beats, the music
    and the chat are where they were. Review: `design/v2/review/logos-133.png`, the launch's audio in
    `design/v2/audio/`.

## 0.99.3 (2026-11-27)

- **The launch's sound, approved as a placeholder, with two fixes** (#127, Paweł): the hard drive's chatter between
  the double-click and the boot is gone (it read as a repeated clacking), and "dutch" and the stars on the login are
  typed on a clacky mechanical keyboard (`kb_clack`, six keys: the keycap's tick on the plate, the hollow clack, the
  thock, the key coming back up), not the desk's soft key cue. The cue sheet has 61 cues.
- **`test/curios.py` and `test/bosses.py` run again** (#134). Both were written before the redesign moved the curio card
  and the floor map into the canvas and crashed on HTML that is gone (the card's close button, the map's buttons):
  the game was fine. `curios.py` now clicks the card's close box in the canvas and checks the curio closes (every
  interrupt is escapable); `bosses.py` stages each boss mid-move and leaves the floor map to `test/dmap.py`.

## 0.99.2 (2026-11-27)

- **The v2 redesign's check and docs** (#132, W6). Stills from the build at every reference beat, side by side with
  `design/v2/stills/` (`python3 test/v2_stills.py`; `design/v2/review/w6-*.png`), the differences and why in
  `design/v2/review/README.md` (the monitor matches beat for beat; the build's own HUD, data and staging account for
  the rest). F1 frame times before W1 and now: the town 6.5 to 6.9 ms, a crypt battle with Cherubs and a Confessor
  21.0 to 21.1, the bosses through their attacks 19 to 21 (up to 1.7 ms more), the launch's title and login 27 to
  32 ms, all inside a 30 fps frame. **No number moved:** seeded bot nights (six good, six idle) and every `test/*.ts`
  give the same output, byte for byte, before W1 and now (`test/seed.mjs` seeds `Math.random`), except the new
  `test/launch.ts` and `test/week.ts`'s week-two line (0.99.1). The design index points to `aoj-world.md`; in the
  ROADMAP the v2 redesign is in Phase 1, done (#127 and #131 wait on Paweł's ear and eye).

## 0.99.1 (2026-11-27)

- **Every night after the first Monday starts from the login** (#127, W1; Paweł, 2026-11-27, added to W1 while it was
  being built; aoj-world §7 and §7b). The whole 38 s launch stays the first Monday's; from Tuesday, and on the replays
  ("Monday, again" too) and in week two, Age of Judgment opens on the login (a 0.6 s dithered fade in from black) and
  plays T 23 to 38: the logo shrinking to the top, "dutch" and the stars, Log in, logging in, the world loading, then
  Ravenhold. Its sound is the cue sheet from 23 (nothing before fires), the theme from its offset there and the rain,
  both faded in over 1.5 s. That night's chat is paced to it: its bubbles spread evenly from 25.4 to 35.4 s (three at
  25.4, 30.4 and 35.4; the replay's four at 25.4, 28.7, 32.1 and 35.4), and the pill reads "Age of Judgment is loading"
  until Let's go at 38. Week two has no chat (nothing new), so its phone shows only the pill and Let's go (my call: the
  night still waits for the login). New tuning: `LAUNCH_LOGIN_AT`, `LAUNCH_LOGIN_FADE_SEC`,
  `LAUNCH_LOGIN_SOUND_FADE_SEC`, `CHAT_LOGIN_FROM`, `CHAT_LOGIN_TO`. `test/launch.ts` and `test/week.py` check it;
  `test/week.ts`'s week-two check follows the rule. Bot sims unchanged (they never run the launch).

## 0.99.0 (2026-11-27)

- **The curios: every one drawn in code** (#131, W5 of the v2 redesign; aoj-world §4b; waiting on Paweł's review of the
  stills). The Locked chest is the Church's tithe chest with the halo padlock, the Sealed coffin a Hollow knight's iron
  coffin with a crimson glow at its seams, the Wayside Shrine a fallen angel's iron feather with a green flame in its
  niche, the Pilgrim an old man with a halo staff and a lantern, the Supply Cart the Church's cart, the Blood Altar a
  slab of an angel's breastplate, the Moonwell a great helm sunk in the floor full of moonlit water, the Ritual Circle
  the serpent cult's ring, the Guild bank vault a round angel-iron door ajar, the Potion cart the approved cart in the
  world; the troll is the Abbot asleep on the tithe (renamed "The Abbot, asleep on the tithe"; Fight him: "he wakes
  with a roar"). Each idles, lights itself (dimming once the party walks on) and shows its state after the choice, the
  choice's moment animated: the lock picked or the chest smashed and gold spilled; the coffin's lid ground aside on
  gold, a relic or crimson smoke; the bell rung; the vow sealed and the pilgrim gone; the rations eaten; the altar fed;
  the well's reflection broken; the circle flared violet; one glow gone from the vault or the door shut; a potion caught
  or broken. The floor map's feature icons follow the new looks; the Elite Pack is a Hollow's helm with two embers.
  Visual only: the outcome is kept on the corridor's curio where the rules already decide it (no new random draw);
  `test/sim.ts good` and the routes, run-end, stars and loot tests give the same results. Stills:
  `python3 test/curio_stills.py` (`design/v2/review/curios-w5-a.png`, `-b.png`).

## 0.98.0 (2026-11-27)

- **The roster: every enemy in the new look** (#130, W4 of the v2 redesign; aoj-world §4, approved 2026-11-27). The
  Skeleton is the Hollow, the Guardian a Hollow with the halo shield (torn open once Bash breaks it), the Orc the
  Revenant, the Ghoul the Penitent, the Shaman the Confessor, the Imps the Cherubs, each bat the Ironwing or the Vigil
  (rolled from its uid when it spawns, kept for its life, a pack can mix them), the Brute the Gravedigger; the bosses
  the Gaoler, the Bellringer and the Inquisitor; the troll's fight the Abbot. The samples page's figures ported as they
  are (`render/page/aoj.js`, `render/page/foes.js`) and drawn from the live battle by `drawFoe`; the view
  (`render/rpgView.ts`) gives each its look and its pose. **The big attacks move like the real thing:** Smash whirls
  the ball while the bar fills, slams it down in the last 0.3 s with a flash and dust, holds, drags it back; Execute
  raises the sword, holds, cuts in 0.15 s as the damage lands, follows through and recovers; the Abbot raises his mace
  1.7 s before each hit and cuts as it lands; the Bellringer tolls through Summon and Empower; the Gravedigger drives
  his spade through the end of Shove's wind-up. Their lights, the outline pass, the hit flash, the back lane's dimming,
  the HP bars (placed clear of each figure), the marks, the casts and the shields all work as before. Names and meet
  lines follow (the ids are unchanged: saves and tests key on them): "New: Confessor...", "New: Cherubs. One cherub per
  hit...", "New: Penitent...", "New: Gravedigger...", "Boss: The Gaoler...", "Boss: The Bellringer...", "Boss: The
  Inquisitor..."; the Abbot wakes with a roar and his tithe is yours. Fit to the build: the bosses stand 6 to 10 px left
  of the boss slot (x 300) so the Gaoler's ball, the Inquisitor's wings and the Abbot's banner stay inside the battle
  area, where the page staged them (x 290 to 294); the flyers fly 72 to 88 px up as on the page; the Abbot's hits are
  timed from the battle's own attack clock (the page staged one swing). Visual and text only: the bats' roll draws no
  random number, so the bot sims are unchanged.

## 0.97.0 (2026-11-27)

- **The Shadow Crypt's tells** (#129, W3 of the v2 redesign; aoj-world §3): three colossal riveted iron ribs rise through
  the far hall behind the arches (a dim crimson eye-light on one); the moonlit saint in the alcove is now the iron angel
  approved on 2026-11-27 (folded riveted wings, the gilt broken halo, one ember eye weeping rust, the sword point down,
  the plinth with its name worn away); the banner carries the broken halo in umber. The samples page's `cryptTells` and
  `ironAngelStatue` ported as they are (`render/page/aoj.js`, the new `render/page/foes.js`), drawn once after the
  crypt's layers are built: the build's `buildDungeon` is the page's, so the alcove (mid x 165) and the banner (mid
  x 385) needed no refit. Matches `design/v2/stills/world-crypt-walk-tells`; the parallax, the lights, the mist and the
  party are as before. Dropped from the page: an unused helper (`spall`, masonry broken off to show iron plating, which
  the page defined but never drew). Visual only.

## 0.96.0 (2026-11-27)

- **Ravenhold in rain** (#128, W2 of the v2 redesign; aoj-world §5): it always rains over the town (about 340 slanted
  streaks, splashes on the ground) but never over its UI; puddles on the streets, the plaza and the court, each lantern
  and fire bowl reflected down the wet stones; two pairs of iron ribs arch in over the Dungeon Portal with a crimson
  heart-light where they meet; the fountain's statue is the broken halo; a colder night (`TOWN_AMB` [0.56, 0.6, 0.84],
  was [0.72, 0.72, 0.9]). The samples page's `ravenholdIron` and `townRain` ported as they are (`render/page/aoj.js`):
  the build's town has the page's map (the portal at x 167, the fire bowls at 121 and 212, the lanterns, the fountain),
  so nothing needed refitting. The ribs and puddles go into the layer once, rebuilt with it when a level changes; the
  rain runs after the town's life and before its UI, so the signs, the hover outline and the cards stay dry, and every
  building reads and clicks as before (`test/town.py`). Matches `design/v2/stills/world-ravenhold-rain`. Visual only.

## 0.95.0 (2026-11-27)

- **The launch on the first Monday** (#127, W1 of the v2 redesign, Age of Judgment; spec `docs/design/aoj-world.md`
  §6 to §7b, package `design/v2/`). Before the first night the PC launches Age of Judgment on the monitor for 38 s while
  the boys' first chat comes in: Windows 98 and the icon double-clicked, the engine's start-up lines, the publisher
  Halsky Labs (its mark Paweł's logo, `HALSKY_MARK`), the developer Procrastination Studios, the title (the fallen
  angel in rain, the halo forged, JUDGMENT struck), the login, logging in and the world loading; then the town fades in
  from black, dithered, and the feed gets its welcome. The chat's five bubbles arrive at 2.6, 10.2, 21.4, 26.4 and
  35.4 s; until 38 s the pill reads "Age of Judgment is loading" and nothing starts the night (Let's go, Esc, Enter, the
  home bar; the close box is hidden). The first Monday only: Monday's replay and the later nights are as before. The
  screens are the samples page's code (`render/page/logos.js`, the launch part of `render/page/aoj.js`), drawn
  palette-exact into the battle area and the side panel from one frame; they match `design/v2/stills/launch-*` beat for
  beat. Fit to the build: the town at 38 s is the live town (the page drew its own); the phone pacing merged into the
  build's 20:00 chat (`intro`); the icon's 18 x 18 drawing is one function the monitor's own desktop also shows.
- **Its sound and music** (aoj-world §7b): the cue sheet in `aoj.js` (62 cues, the rain, the theme from 6.2 s) played on
  the launch's clock by `ui/launchSound.ts` (each cue once as T passes it, never for a jump; the theme re-synced when
  it drifts over 0.1 s; pause holds it all; the skip stops it). The real PC's sounds clean; the game's own and the
  theme baked through a console chain in `tools/sfx/ps1.py` (22,050 Hz, 4-bit ADPCM, the console's hall reverb, 24
  voices at most). 36 new files (`mouse`, `hdd`, `crt`, `cdspin`, `bootline`, `hl_*`, `ps_*`, `thunder_near`,
  `thunder_far`, `rain`, `aoj_*`, `ui_panel`, `ui_login`, `ui_verified`, `aoj_theme` in stereo), about 0.8 MB.
  Waiting for Paweł's ear before W1 closes (`design/v2/audio/`: the whole launch as one file, and the theme alone).
- **The emblem in the UI:** the desktop's Age of Judgment icon is the broken halo (18 x 18), on the launch and on the
  alt-tab desktop; the taskbar's Age of Judgment button has it at 8 x 8.
- **The fonts** for the logos: Cinzel Decorative Black, Cinzel Black, Sora ExtraBold and Fredoka Bold (SIL OFL 1.1,
  `src/assets/fonts/`, the licences beside them), loaded before the first frame.
- **For testing:** F1's "Skip the launch" (to its end, its sound stopped); `test/launch.ts` (when it plays, the clock,
  the chat's pacing, the cue sheet at speed: each cue once, in order, nothing for a jump), `test/launch.py` (in Chrome:
  what it holds back, pause, the cues as they play, the skip, the render time: title 24 ms, login 27 ms, Halsky Labs
  11 ms a frame at 30 fps), `test/sound.py` checks the rain's loop. `tools/halsky_mark.py` remakes the mark from
  Paweł's PNG in one command. Visual, text and sound only: no balance change (the sims don't run it).

## 0.94.2 (2026-11-27)

- **Locked and unusable skills are grayscale** (#126; Paweł: the knight's skills are blue-ish and the locked ones were
  almost the same colour). The not-now state used the stone ramp, which is night blue like the knight's steel; it now
  uses six neutral greys of its own (Moonwell has none), UI-only slots after Flow's, kept out of the dither and used
  only by the skill bar. The cooldown picture under the sweep and the locked ultimate's frame, crest and tab are grey
  too. The lock sits at the same height in every slot (it was 1 px higher on the ultimates) and is light grey. Render
  only: no balance change.

## 0.94.1 (2026-11-27)

- **The curio card's description is easier to read** (#125; Paweł: make it a bit more readable). It was mid-brown
  ink on the grained, burnt parchment, and the grain flickered under the letters; it is now the darkest umber on a
  flat band of the paper's lightest tone. It also shows the whole line: it was cut at 40 characters, so the shrine,
  the chest, the altar, the moonwell, the bank vault and the potion cart lost the end of their line ("A bell
  hangs over it."). A line too long for one row wraps to two and the choices move down with it (none does today, so
  the card's layout is unchanged). The troll's long name drops its letter spacing so it no longer runs under the
  close box. Render only: no balance change.

## 0.94.0 (2026-11-27)

- **The first night is explained one area at a time** (#124; Paweł: the two cards didn't cover the first night, and
  some lines were pieced together from different areas). The first Monday now shows four cards before the night, each
  about one area, with a picture per tile, "1 of 4" in the corner and Next until the last one's Got it:
  1. **Your party**: Runs (the Dungeon Portal, the party fights on its own, the map at each floor's end), Skills (the
     lit keys 1, Z, Q, A; grey means locked or nothing to hit), Loot (drops, the green arrow, right-click, class
     gear), Bank it (the town portal banks the run, a wipe loses it); the foot is the city.
  2. **How to hide**: Listen, Tab to Excel, Peek (holding your door, until lean in takes over on Tuesday), What she
     wants (was Answer her: each visit's hallway cue and what to do; Monday's snack run only checks the desk, so you
     take the plate, it heals the party); the foot is her patience (it wears thin, visits you get through win some
     back, catches cost a lot and weaken the party, out of it she pulls the plug and the night starts over).
  3. **Your job** (new): your cover, what pays (Sum or Space, the Fill corner, Sort, Hustle) and what dollars buy
     (macros, the phone's Shop); the foot is staying busy while she peeks. Excel's pay is taught here now.
  4. **Tonight**: the three stars, as before; the foot now says Monday ends by itself at 01:00 with the run banked.
- Later nights with a new tile show How to hide and Tonight as before; What she wants is also marked new on Tuesday (the
  chat). The pause menu's button is **How to play** and opens all four cards.
- Fixed on the way: the first Monday's snack-run note said "hide the cans!" (no cans until Thursday): it says to take
  the plate. The feed's "Hit the Dungeon Gate" and "Dungeon gate: floor 1" say Dungeon Portal, its name on the map.
  Lance's first-Excel tip is one idea now ("excel pays best right after you tab in. space = autosum"). The results'
  Sweet star said "she ended happy"; it is "not furious" (annoyed counts).
- `test/week.py` pages through the four cards (shots `test/shots/week_1*_monday_*.png`); `test/week.ts` has the Peek
  tile and Tuesday's new What she wants.

## 0.93.1 (2026-11-27)

- **Colour means usable now on the skill bar** (#123; Paweł: in play it was hard to see what can be used, and the
  ultimate stood out at the start when it can't be used at all). A skill not bought yet, or between fights one that
  needs an enemy, shows its picture in the stone ramp (the palette's iron greys) at half value, its key dark, no glow;
  a skill not bought also gets a lock (it was a flat dark square). On cooldown the picture goes grey under the sweep and
  its seconds. The ultimate is gilded with its glow only when ready; charging, its frame, crest and tab are copper and
  the picture grey; locked (or Cataclysm between fights), the whole slot is dim stone with the lock and the count of
  missing nodes. The 0.93.0 veil over enemy-only skills between fights is replaced by the same grey.

## 0.93.0 (2026-11-27)

- **Party skills work between fights** (#122; Paweł: buffs and heals, any skill that helps the party). Arkbishop's
  Mend, Ward and Miracle, Dutch's Last Stand and Hixx's Heist now go off on the walk (the next pack coming up included)
  and at a curio: heal up after a fight, raise the fallen, put Ward or Last Stand up as the pack comes in (their time
  runs in real time, so the last seconds of the approach carry into the fight). The skills that need an enemy (Taunt,
  Bash, Backstab, Smoke Bomb, Fire, Frost, Cataclysm) say "No enemies in reach" as before and dim on the bar between
  fights behind a sparse veil, lighter than a cooldown. Town and the floor map: nothing, as before.
- **Cooldowns run between fights too** (on the walk and at a curio). They only ran in fights, which would have left
  Mend on cooldown at most fight ends. The ultimates still charge only in fights.
- Balance (32 good-bot nights; the good bot now heals between fights: Mend when someone is under 70%, Miracle when
  someone is down): depth 6.0 / 6.0, wipes 0.22 / 0.16, Noise 67 / 74 (more casts). Four nights (8 campaigns): depth
  7.4 / 8.4 / 9.1 / 11.0 (0.91.0: 6.2 / 8.8 / 11.0 / 11.0; 8 runs a night, within their noise).
- New tests: `npx tsx test/between.ts` (every party skill between fights, the rest refused, cooldowns on the walk, a
  Ward carried into the fight, curio, town, map) and `python3 test/between.py` (the dimmed bar on the walk, A heals, Q
  refused; shots `test/shots/between_*.png`).

## 0.92.3 (2026-11-27)

- **Whose it is: the right hero's portrait glows** (#121; Paweł). With a hero selected who can't wear a class item,
  picking it up (held past `PICKUP_HOLD_SEC` or dragged) lights the portrait of the hero who can, for as long as it is
  in hand; a refusal (right-click, or let go on his slot) lights it for `RIGHT_CLASS_GLOW_SEC` (1.2 s). The glow is a
  second ring of his class colour just outside the portrait's own outline and a checkered halo beyond it that breathes
  (Hudzor violet, Hixx copper, Arkbishop gold, Dutch steel), so it doesn't read as the gold selection frame.
  `Night.reject` carries the glow's time. `test/classgear.py` checks the glow on right-click, while held, and none for
  the selected hero's own sword.

## 0.92.2 (2026-11-27)

- **The pack's "!" is red and brief** (#120; Paweł on 0.92.0: less visible, just a pop, half a second). It is crimson
  with a wine shade and the void outline (was gold with a pale edge), hops up 3 px and settles, and is gone after
  `PACK_ALERT_SEC` (0.5 s); it used to stay until the fight started. `PACK_ALERT_POP_SEC` is gone. The chirp stays.
  `test/pack.py` checks it is red and gone half a second later.

## 0.92.1 (2026-11-27)

- **Every contact's name is in their own colour** (#119; Paweł: easier to read chats, above all the group chat). One
  colour per person (`CONTACT_COL` in `render/page/phone.js`): Babe her pink; Billy arcane (Hudzor, the Mage), Mike
  ember (Hixx, the Rogue), Lance gold (Arkbishop, the Priest), each his character's class colour; Mom copper, the
  courier steel, the boss moss. Drawn wherever a name is: a group chat line's "Billy:" (the text stays white), the typing
  dots, chat headers and the member list, Messages' rows and previews, calls, the lock screen's banners. The desk phone
  uses the same colours (the boss's banner was white, now moss). A new contact needs a line in the table; one without
  gets a spare light colour by its name. A group's own name stays white.
- `test/phone.py` checks the colours; `test/week.py` expected six Monday bubbles (five since 0.91.2), fixed.

## 0.92.0 (2026-11-27)

- **The party walks up to the enemies** (#118; Paweł: they should not appear, they wait for you). After a fight the
  walk goes on for `PACK_PLANT_SEC` (1 s), then the next pack stands in the corridor just off the right edge
  (`PACK_ENTER_X`; beyond any loot still lying ahead, so it is all picked up first; after a curio, only once the curio
  will be off the left edge on arrival). It stands still and idles; the corridor brings it in at `PACK_PACE` (about 3 s)
  and the fight starts when it is in position. No HP bars on the way in, and skills say "No enemies in reach".
- **"!" when they see you** (#118): once the pack's front enemy is in view (`PACK_SPOT_X`), a gold "!" with a void
  outline hops up over every head (`PACK_ALERT_POP_SEC`) with a short rising chirp (`sfx.spotted`), until the fight.
- **Newcomers run in from off the right edge**: an enemy stepping into a free position (or the Warlock's summon) used to
  pop in 50 px right of its slot, in plain view; it now comes from beyond the edge in the same `STEP_IN_SEC`.
- Balance, good bot, 32 nights each, before / after: depth 6.0 / 6.0, wipes 0.22 / 0.22, Noise 68 / 67, equips 28.9 /
  30.4, visits 3.9 / 4.2 (noise between runs). A walk with no loot takes 4.1 s (was 4 s). Idle bot: caught.
- New tests: `npx tsx test/pack.ts` (the rules) and `python3 test/pack.py` (the "!" on screen; shots
  `test/shots/pack_*.png`).

## 0.91.4 (2026-11-27)

- **Dead buttons look dead** (#117; Paweł: slightly dim, still UI buttons): Start, the window's minimise, maximise and
  close, Excel's menu bar, toolbar icons, Macros toggle, scroll bar arrows and thumb, sheet tab arrows and the other
  tabs are softer now: no dark outline or inner shadow (`w98Soft`), icons faded toward the face colour (`dimI`, every
  other pixel, palette-exact), labels in u4. The ones that work (Sum, Fill, Sort, Pivot, Buy, OK, the two task buttons,
  Sleep) are untouched, so they stand out more.

## 0.91.3 (2026-11-27)

- **No NEW tag on fresh items** (#116; Paweł: the yellow outline is enough): the bag square keeps its bright outline for
  `BAG_NEW_SEC` and the label bar over the icon is gone, so the icon stays fully visible.

## 0.91.2 (2026-11-27)

- **The first group chat is five bubbles** (#115; Paweł: too vague for a new player, one piece of information too much):
  Lance's "q4 pays real money. shop's on your phone" is gone from `FIRST_CHAT`. Excel's pay gets explained another way
  later. Mike's Tab tip is now the last bubble. Nothing else changed.

## 0.91.1 (2026-11-27)

- **A gentler shake** (#114; Paweł: too much and too long): the wrong-class shake, in its square and in hand, is now
  four 1 px hops over 0.2 s (was six hops of 2 then 1 px over 0.35 s). `WRONG_CLASS_SHAKE_HOPS` is new.
- **Its slot lights when you pick it up** (#114): held on a bag item for `PICKUP_HOLD_SEC` (0.12 s), or dragging it,
  the matching slot in the selected hero's gear gets a thin ring with its corners left out: gold, or crimson when he
  can't wear it. An open item window closes when you pick another item up, so the slots show. A quick click still
  just selects. `test/classgear.py` covers both.

## 0.91.0 (2026-11-27)

- **Class gear** (#113; Paweł: per-class weapons and armour, trinkets shared). Weapons, helms and armor now belong to
  one class and only that hero can wear them; boots, rings and trinkets fit anyone. A weapon, helm or armor drop is
  for a hero in the party, evenly (a legendary or set piece: its own hero). Each class has its own words and its own
  bag icon per slot: the knight's swords, helms and plate (steel); the rogue's daggers, hoods and leathers; the mage's
  staffs, circlets and robes (purple, 3 new icons); the priest's maces, mitres and vestments (gold and cream, 3 new
  icons); the leathers are new too. Cloth and leather never get Iron, Bronze or Steel. An empty weapon, helm or armor
  slot shows the selected hero's own shape.
- **The wrong class, on the item itself**: with a hero selected who can't wear it, the item's square gets a crimson
  ring under the pointer, and the item in your hand wears it once picked up (its square stays empty while it is in
  hand; the ring goes over the card of a hero who can wear it). Right-click: it shakes in its square. Dragged onto his
  slot or card: it shakes in your hand, and let go it flies back to its square and shakes there. The feed says "Mage
  only: Dutch (Knight) can't use it."; the tooltip names the class ("Rare Mage Weapon") and says the same line instead
  of the Power change. Anything let go where it can't go now flies back to its square (it used to vanish). Numbers:
  `WRONG_CLASS_SHAKE_SEC`, `WRONG_CLASS_SHAKE_PX`, `GHOST_RETURN_SEC`.
- The ▲ upgrade arrow, the boys' "upgrade" line, the item window's Equip buttons, the Appraiser's "For ..." line and
  both bots count only heroes who can wear it.
- Old saves: worn gear becomes its wearer's class (renamed when its word isn't his); a legendary or set piece is its
  hero's (worn by someone else, it goes back to the bag); bag items go by their word.
- Balance (good bot): night 1 (32 nights each) equips 32 to 28, slots filled 20.5 to 18.2 of 24, gear's share of
  attack 38% to 33% and of HP 27% to 23%; depth 6.2 to 6.1, wipes 0.16 both. Four nights (8 campaigns): depth 6.1 / 8.8
  / 9.2 / 9.0 before, 6.2 / 8.8 / 11.0 / 11.0 after.
- Reverses the 0.58 decision against class-locked gear (docs/design/loot.md). `test/loot.ts` (the pool, names, the
  equip rule, old saves), `test/classgear.py` (ring, shakes, flight back), `test/ghost.py` updated.

## 0.90.3 (2026-11-27)

- **Caught blips are eyes** (#112; Paweł: not hearts on the GF UI): the three Caught marks on her panel are now a 7 x 5
  eye (white with a crimson iris when spent, a dim plum outline while free). Patience keeps its hearts, and so does her
  name tab on the Caught screen. Same slots, nothing else moved. Rejected: a red heart (still a heart), a skull (too
  harsh for her panel).

## 0.90.2 (2026-11-27)

- **A dragged item looks like itself** (#111; Paweł: it showed the generic slot icon): picked up from the bag or a gear
  slot, the item under the pointer is its own cell, copied from the side panel as drawn (its icon, rarity light, power,
  the upgrade arrow) and shown at the grid's pixel (x2 on the stage). The old DOM icon by slot stays only as a fallback.
  `test/ghost.py`.

## 0.90.1 (2026-11-27)

- **Position, not rank** (#110; Paweł: it is the order in the formation): the hero tooltips ("Position 1", "Home
  positions 2 to 4", "Position 1, out of position"), the hero card over a sprite, the enemy casts ("Hook · position 4",
  "Shove · position 1", "EXECUTE · position 4"), the EXECUTE feed line, the Brute's first-meet line ("back one
  position"), Cleaving Bash's rule ("positions 1 and 2"), and the code: `systems/positions.ts`, the page's
  `positions.js`, `HOME_POSITIONS`, `OUT_OF_POSITION_MULT`, `POS_X`, `positionOf`, `outOfPosition`, `positionMult`;
  `test/positions.ts` and `test/positions.py` (were `ranks`). The Q4 job ladder keeps its saved `rank` (a title). No
  change to play or to saves.

## 0.90.0 (2026-11-27)

- **The boys' voices and lines** (#109; Paweł): Billy loud and panicky (the 20:00 message, the replay, the call),
  Mike the calm organizer (the raid time), Lance dry and deadpan; they call Age of Judgment "aoj". Their lines riff
  on 80s and 90s action films, old MMOs and arena shooters and read as plain gamer talk without them (nothing named,
  quotes of five words at most). Monday's 20:00 chat is Billy's realm-is-up message with Lance's and Mike's tips; the
  replay is Billy's "game over man. GAME OVER." and Lance's tears in rain; Lance's other 20:00 lines are cut down to
  his few words. Still text, not voice notes (#108).
- **The boys' call:** Billy calls with one of four openers, then Mike or Lance. The polite, shouting and rude replies
  stay, with GET TO THE CHOPPER and "I'll be back. Maybe." added; misses and Noise work as before.
- **The boys' chat between the calls** (`data/boys.ts`, `systems/boys.ts`): moments of the night post a line or a short
  exchange in The Boys' chat (a wipe, a boss, a crit kill, Backstab, a combo, drops, the Appraiser, her on her way, a
  clean tab-out, the party low, the sugar crash, your first yawn, Raid night?...); two lines with no moment come now
  and then in the dungeon. Quiet: no banner, no sound, no effect on play. Spaced by `BOYS_GAP_SEC` (40 s) and
  `BOYS_SAME_GAP_SEC` (240 s), some once a night; the thread keeps 30 lines. The full pool and its triggers are in the
  decisions doc.
- `test/boys.ts`: who says what, their style (lowercase, no dashes, no old names), the call's replies, the pacing.

## 0.89.1 (2026-11-27)

- **The boys always text** (#108; Paweł: never voice messages): Tuesday to Sunday's 20:00 message and their reaction
  after the plug ("Tuesday, again") are their chat now, like Monday's: a bubble at a time after the name and the typing
  dots, one from each of Billy, Mike and Lance, same words as before, and Let's go. Billy's voice note (the waveform
  and its transcript) is gone from the game; the chat stays in The Boys' thread as before. Data: `NIGHT_CHAT` and
  `replayChat` in `data/voice.ts`.

## 0.89.0 (2026-11-27)

- **The cast of 2026-11-27** (#107; Paweł: the heroes are the friends' characters now, and Dutch is a nod to his film
  hero): Knightenstein is **Dutch** (the Knight, you), Garrote **Hixx** (the Rogue, Mike's), Magoo **Hudzor** (the Mage,
  Billy's), Healero **Arkbishop** (the Priest, Lance's). Display names only: stats, skills, keys, colours, art and
  balance are unchanged (the good and idle sims run clean).
- **Every place a hero is named shows his class** (Knight, Rogue, Mage, Priest), from one table (`HERO_NAME`,
  `HERO_CLASS` in `heroes.ts`) that the renderer reads too (`PK.heroNames`, so the page's own tables never drift).
  Cards and tooltips: the name, then the class in the class colour (a new `c` line in the RPG's tooltip card; the
  rank moved to the note). In a line of text: "Hudzor (Mage)" (feed lines, the aura and set lines, the skill tree's
  hint, "+4 power for Dutch (Knight)"). Strips: "ARKBISHOP Priest" (the party tab, and now the Skill Tree tab). The
  item window's Equip buttons put the class under the name; the Appraiser's reveal says whose a legendary or set piece
  is on its own row, "For Hixx (Rogue)". The name stands alone where there is no room: the party cards, the feed's
  speaker tags, Heist's and the EXECUTE warning's feed lines.
- **Ids kept** (saves and art key on them): the hero ids `knight`, `rogue`, `mage`, `healer` (`priest` on the page),
  and the still images' file names in `design/redesign/stills/`. An old save loads with the new names
  (`test/cast.py` checks it). The phone's unused `magoo` avatar key is `hudzor` now.
- **The boys' first chat** matches the cast: Mike's line is about Hixx's daggers, Lance's about Arkbishop being ready
  since lunch.
- **Docs:** the design bible, the handoff package (`design/redesign/`, where Danny and Kuba are now Billy and Lance, as
  in the game since 0.88), the UI inventory and the Project docs; the decisions doc has the cast table.
- `test/cast.py`: every screen that names a hero, and an old save.

## 0.88.2 (2026-11-27)

- **Big headings in a font drawn at their size** (#106; Paweł: a bigger heading can afford more pixels): Jersey 10
  (Fontsource, OFL) at its native size, 10 px capitals like the doubled Tiny5 but with 1-pixel detail. Her name
  "Babe", How to hide's and tonight's stars' titles (back to their size and sentence case after 0.88.1's small caps),
  THE PLAN, WE NEED TO TALK., Cuddle break, Morning and its numbers, the phone's caller names, Shop, Home, Messages and
  the Home app's devices, Goblin Fuel, Paused. Kept doubled: the phone's lock clock, battery %, 0%, the boss's sum and
  the microsleep's zzz (the size is the point there). Rejected: Pixelify Sans (off the grid).

## 0.88.1 (2026-11-27)

- **More of the screen at 1x** (the one-resolution rule; Paweł: down to 1x where it stays readable): How to hide's and
  tonight's stars' titles, the phone's app titles (Shop, Home, Messages) and the "?!" in the Answer her picture. Headings
  at 1x are Silkscreen bold (`silkb`, small caps); the "?!" is crimson (pink was too faint at 1x). The rest of the 2x
  headings are listed in #106 for a call one by one.

## 0.88.0 (2026-11-27)

Playtest fixes, round 2 (Paweł).

- **The Tonight note is gone** (#101): at 2x it broke the main visual rule, one resolution (now written down in
  `screen.md`). Tonight's three stars are a card after How to hide, in its look: Floor N, Don't get caught, Keep her
  happy, a picture and one sentence each (what it takes, what it pays), Sleep's time and the plug in the foot. Got it on
  How to hide (or Enter) opens it; Esc skips both. The heart is drawn at 1x, not a blown-up sprite.
- **The boys are Billy, Mike and Lance** (#102; Danny and Kuba before): an Aliens in-joke. Garrote is Lance's.
- **Monday opens with their chat, live** (#102): six bubbles from all three, one at a time after typing dots, about
  6 s in all with a soft tick each, stoked to finally play **Age of Judgment**. "Let's go" works from the start. From
  Tuesday it is still Billy's voice note. The chat stays in The Boys.
- **The RPG is Age of Judgment** in the fiction (#102): the taskbar button (wider, so "Age of Judgment · Tab" fits),
  the desktop icon, the feed's welcome, the tooltip. The title screen keeps the game's title.
- **No headset on Monday** (#103): it stays Tuesday's (decided 2026-11-27), and Monday no longer offers it: no icon by
  his head, no head button, H dark on the desk keyboard.
- **The headset's tooltip is the shared one** (#103): her panel's paper card ("Headset" and what it does), not a CSS
  ring and an Inter label. No element uses a browser `title` tooltip any more.
- **The phone's close box is pixel art** (#104): the grey disc with the red cross, drawn by the renderer at 12 × 12
  grid px. **A click outside the phone closes it**, unless it lands on the RPG or on something with an action.
- **Real money is dollars** (#105): "$50", "+$1.3", "$249"; the same numbers (balance and saves untouched; the save
  field is still `zl`). The Auction House sells for real money.
- No rule changes: sims as 0.87 (good bot Monday 3 stars, idle bot caught). Tests: `week.ts`, `week.py`, `stars.py`,
  `small.py` follow the chat and the second card; `note.py` is gone.

## 0.87.2 (2026-11-26)

- **The playtest build on GitHub Pages** (#100): https://xhalsky.github.io/loot-night/ for close friends. A push to
  the `playtest` branch builds and deploys it (`.github/workflows/pages.yml`: Node 22, `npm ci`, `npx tsc`,
  `npm run build`, deploy `dist/`); main never deploys. To release, fast-forward `playtest` to main.
- Before the repo goes public, its full history (116 commits) was scanned for secrets with gitleaks 8.28 and a grep
  of every diff: nothing (gitleaks' 3 hits are the save key names).
- `docs/playtest.md`: the link and "send the version number from the title screen with every bug report".
  `tech.md` had the save key as v2: it is `lootnight.save.v3` (since 0.80), and it stays that way during the playtest.
- Pages' Source must be GitHub Actions: the first time it was "Deploy from a branch" (main), which published the
  repo's raw root (the dev `index.html`, which does not run). The `github-pages` environment must allow the
  `playtest` branch (GitHub creates it allowing only main).
- No game changes.

## 0.87.1 (2026-11-26)

- **Garrote attacks with both daggers** (#97, Paweł): on Stab and Backstab the near hand cuts up and forward, and a
  beat later the far hand comes over the top from behind his hood and cuts down and forward; the two smears cross in
  an X. Drawing only, no rule changes. `test/swing.py` adds a close-up of him (`test/shots/swing_garrote.png`).

## 0.87.0 (2026-11-26)

First playtest fixes (Paweł, Monday night).

- **The front hero walks over the loot** (#95): nobody runs ahead for it any more. The drops come toward the party
  with the floor and whoever walks in front picks each one up at his feet; after the floor's last fight the party
  still walks forward, out of the floor, over the drops, then the map. The looter's run (`LOOTER_RUN_PX`, 0.62.2) is
  gone; the walk's paces are in tuning (`WALK_PACE`, `WALK_HURRY_PACE`).
- **Garrote from night 1** (#96): the party is Knight, Garrote, Mage, Healer from Monday. A save without him gets him
  at the next night (lowest level, second in line, a feed line). Tuesday's 'rogue' is gone and Danny's Tuesday note
  opens with "no curfew tonight. play till you drop lol". Nobody's role line says "picks up the loot" now.
- **Melee hits swing the weapon** (#97, `SWING_SEC` 0.42 s): the Knight's Slash and Bash take the sword off his
  shoulder, over the top and down at the enemy; Garrote's Stab and Backstab cut up and forward with the dagger. Both
  leave a bright smear. Casts and the ranged heroes keep the lunge.
- **The Tonight note is readable, and a click takes it off** (#98): Tiny5 at 2x on a bigger note (134 × 66 grid px),
  right of the lit skill keys; the ⏻ 23:00+ line went (the Sleep button says it). A click peels it off for good
  (saved), its tooltip goes with it, the feed says the stars still count.
- **Curios stand in the corridor** (#99): one comes into view off the right edge, the party walks up to it and stops,
  and after the choice walks on past it (it goes by behind them, its glow dimmed) before the next fight. About 4 s a
  curio (`CURIO_ENTER_X`, `CURIO_STOP_X`, `CURIO_GONE_X`, `CURIO_PACE`).
- Sims, 12 nights a day, good bot, before → after: Monday depth 5.67 → 6.00, wipes 0.25 → 0, stars 3 → 3; Tuesday
  depth 6.75 → 6.67, wipes 0.33 → 0.08. Idle bot: Monday caught 2.4 a night, Tuesday 4. The week (8 a day, good):
  3 stars and no catches every day, seconds between demands 92, 115, 58, 44, 45, 31, 29. The week in a row
  (`campaign.py 8 7`): stars 3.00, 2.75, 2.75, 3.00, 2.62, 2.62, 2.62, no catches, depth 5.6 to 12.9 (0.86: 3.00,
  2.88, 3.00, 2.88, 2.62, 2.50, 2.62).
- Tests: `test/walk.py` (was `looter.py`: the walk over the loot, the walk out, a curio coming up and going by),
  `test/swing.py`, `test/note.py`; `ranks.ts`, `week.ts`, `week.py`, `loot.ts`, `echoes.ts` updated for four heroes.

## 0.86.0 (2026-11-26)

- **The mornings' Breakfast** (fan-service step 9, #94): with the Sweet star, the morning shows its picture under the
  summary, a photo of her at the stove in your shirt (a code stand-in until Paweł's still). The four mornings' CGs were
  already one per ending.
- **Her in the cuddle break** (fan-service step 11, #87): her face on your shoulder in the window's corner, one
  expression per warmth step: calm, eyes closed, a blush and a smile, asleep (a stand-in).
- **The fan-service pass is built** (#59): steps 1 to 5 and 7 to 13 (step 6, the Gallery, was dropped 2026-11-20).
  `docs/design/eye-candy.md` gets the content survey: every moment, what is shown, the outfit and pose, and the answer it
  implies (General Mature Content, no nudity, no sexual content; the RPG's fantasy violence), and the store-facing notes
  (key art, capsule alternatives, trailer beats, what stays out of store art).
- With this, everything planned before the playtests is in (#59, V12, V13): the backlog before Paweł's tests is empty.
- No rule changes: sims as 0.85. The week in a row (`campaign.py 8 7`): stars 3.00, 2.88, 3.00, 2.88, 2.62, 2.50, 2.62,
  no catches (0.80: 3.00, 2.88, 3.00, 2.75, 2.62, 2.75, 2.62).

## 0.85.0 (2026-11-26)

- **Lean in** (fan-service steps 7 and 12, V12 #77; grid doc 7l). From Tuesday, hold your door past 0.6 s and the
  right screen is his view through the crack (the page's raytraced view): the mouse leans through 1 the kitchen, 2 the
  bathroom, 3 the living room and the hall mirror, the wheel opens the door a notch (two quick notches creak, Noise
  +8), the right button looks closer. Eyes busy the whole time; in the webcam he turns round and leans to the crack.
- **Her timers** drawn in the scene, three stages each: yoga (new, from Tuesday), the couch (her TV), the bath (ajar),
  the kitchen (her tea), the sheet mask (new, Friday on, once before bed).
- **She can see you:** from where she sits she glances at your door every 5 to 12 s, her tell first (let go), then the
  red bar fills while she looks, faster the wider the slit (x1 to x2.5), x1.5 closer, x2 in the mirror. Full: "Enjoying
  the view?", never a catch: Goodwill 40+ she blushes (+10), below she teases (Mood +5).
- **The hall mirror** (199 zł, the Shop's Home tab): round the corner past stop 3; her steam fogs it for 20 s.
- **The plan change:** the bathroom at the hallway's far end (a pocket door), the bedroom off the hallway, the arch into
  the living room, the mirror's wall; the plan, the crack's corner and the Home app follow; who hears you follows the
  rooms (the bathroom x0.5, the bedroom x1).
- **Taught on Tuesday:** Danny's note names it, How to hide's fifth tile, the night opens with her yoga (no visit while
  it lasts), three coach marks (the door, the slit, her first tell, which waits till you let go), the first lean safe
  for 6 s.
- V13 (#78) is complete with this: the voice note, the replay morning, her moment windows, the blocked plates, the eye
  pointer, Hide cans, the away card's reason, the lap sit.
- Sims (16 a night, good bot): seconds between demands Mon 101, Tue 115 (her opening yoga holds her first visit off,
  by design), Wed 50, Thu 40, Fri 37, Sat 32, Sun 33; stars 3, no catches. Idle bot: unplugged every Tuesday and
  Wednesday, 4 and 7 of 8 on the weekend.
- Tests: `npx tsx test/lean.ts`, `python3 test/lean.py` (screens `test/shots/lean_*.png`); week, asks updated.

## 0.84.0 (2026-11-26)

- **What she wears** (fan-service step 3, #90). Her outfit comes from what she was doing: a knit sweater and socks on
  the couch, your hoodie and slippers in the kitchen, the cream tee otherwise, the towel from the water; home from work
  (weekdays before 21:00) her work blouse with the collar undone; on her phone in the bedroom after 23:30 her pajama
  shorts. **Her feet change her footsteps:** slippers louder and heard 2 s earlier, socks quieter and only from the
  hallway; the light gap under the door shows her socks.
- **Gifts for her** (fan-service step 4, #91): the Shop's For her sells the Fluffy socks (79 zł: silent steps), Knee
  socks (99: steps 2 s later), Fury tee (129: a catch costs half the Mood, she peeks more), Pajama set (149: bed 30
  min earlier from Friday, the waking meter 25% faster) and Cat-ear hoodie (199: one more tease a night, any night,
  looking pays x1.5). One per slot (feet, top) a night, the newest the night after you buy it, then at random;
  Goodwill +20 the first time she wears one. Trade-offs as Paweł chose (2026-11-26).
- **Selfies** (fan-service step 5, #92): from Friday one in three of her texts after midnight carries a photo (the
  mirror selfie in your jersey, or in her gift; under the duvet). Tap the crop in her chat and the photo opens beside
  the phone (hands busy; close, Esc or click outside), Goodwill +5 the first time; not opened in 60 s, "Babe unsent a
  photo."
- Her new clothes sit on her panel's PC-98 colours (pastels between two of them read see-through after the dither); the
  bust's sheen only on light cloth.
- F1: Selfie. Sims (16 a night, good bot): seconds between demands Mon 108, Tue 95, Wed 53, Thu 38, Fri 41, Sat 34,
  Sun 34; stars 3, no catches. Idle bot unplugged every Tuesday, Wednesday and Sunday, 3 to 4 of 8 Thursday to Saturday.
- Tests: `npx tsx test/wardrobe.ts`, `npx tsx test/selfies.ts`, `python3 test/wardrobe.py`, `python3 test/selfies.py`.

## 0.83.0 (2026-11-26)

- **On your lap** (fan-service step 10, #86). From Saturday, at Goodwill 70 or more, her chat visit is a lap sit: she
  hums her way over, then sits on your lap facing the monitor to watch you play. No check (KEEP PLAYING). The back of
  her head and her shoulder cover the battle's left third (the renderer's lap layer over the frame) and in the webcam
  she sits on his lap. Three questions about the game ("Which one is you? The one with the shield?"), 10 s each, the
  chat's sweet / meh / rude and its Mood and Goodwill. Ignore one and she takes your mouse: "You stopped talking to
  me. My turn!", SHE HAS THE MOUSE on the skill bar for 3 s or till you answer her. "ooh, shiny" on rare or better
  drops. Up after the three or 20 s.
- F1: Lap sit. The good sim bot answers her sweetly (`laps`, `gwEnd` in its summary). Single-night sims start at
  Goodwill 0, so lap sits are rare there (Sunday 1 in 8 nights started one, at Goodwill 87 to 100); weekend sims
  otherwise as 0.82 (30 and 31 s between demands, stars 3, no catches).
- Tests: `npx tsx test/lapsit.ts`, `python3 test/lapsit.py` (screens `test/shots/lapsit_*.png`).

## 0.82.0 (2026-11-26)

- **Her bath** (fan-service, #88). On Saturday and Sunday her shower is a bath, 120 to 150 s after 21:30 (most nights
  by about 22:00): the tap as she fills it, her music through the door (lo-fi chords, a soft beat, the water moving;
  louder when the door is ajar, half her baths), the drain gurgling as its end. It is not a break: the phone and the
  dog go on (the shower stays the week's safe window); only her visits wait, and the doorbell waits for her to get out.
  Her music covers your Noise x0.35, x0.7 with the door ajar.
- **"Babe, bring my wine?"** (#88): half her baths, 25 to 60 s in. **"Babe, towel!"** (#93): half her showers and
  baths from Saturday, as she gets out. Her window (BABE, WINE? / BABE, TOWEL!, 15 s, one pink answer): bring it, 12
  or 10 s away from the PC (the away card says why: "Bringing her wine"), Goodwill +15 and her thank-you; ignore it
  and she gets it herself, Mood +10, by way of your door in her towel, dripping (a Peek: catch rules apply). Back
  early from the away card counts as ignoring her. One demand at a time: she asks only when nothing else has you.
- **Her voice:** a new sound, `babe` (four lines: the tease's "babe?", "baaabe.", "babe, towel!", "babe, wine?"),
  plus `bath` and `drain`, baked in `tools/sfx/make.py`.
- A pill's tooltip now goes when the pill does (it stayed on her panel under a still pointer).
- F1: Bath, Towel!, Wine? buttons. The good sim bot brings them (`asks`, `baths` in its summary); requests count as
  demands.
- **Sim fix:** `HOME=1` was always on (the shell's own `$HOME`), so from 0.79 Thursday to Sunday ran with every device
  bought. Now only `HOME=1` buys them.
- Sims (16 a night, good bot, without devices): seconds between demands Mon 102, Tue 92, Wed 57, Thu 42, Fri 40,
  Sat 32, Sun 31 (0.81 with devices: 105, 98, 57, 40, 39, 36, 34); stars 3, no catches. A first try with the bath
  as a second shelter (real life waiting as in the shower) took the weekend to 41 and 44 s, easier than Thursday.
  Idle bot: unplugged every Saturday and Sunday.
- Tests: `npx tsx test/asks.ts`, `python3 test/asks.py` (screens `test/shots/asks_*.png`).

## 0.81.0 (2026-11-26)

- **Her tease visit** (fan-service step 1, #85). Weekends: 1 to 2 on Saturday, 2 to 3 on Sunday. No footsteps, just a
  soft "babe?", and she leans in your doorway because she wants you. Her window turns pink (HER, a dotted rose line,
  three hearts). Point at the webcam view (an eye cursor) with the game on screen to look at her: he turns to her,
  the skill bar reads EYES BUSY (no skills, no Flow building) and Goodwill rises (4 a second, a +N tag on its bar);
  3 s of looking and she blows you a kiss. Ignore her and she asks once more ("Baaabe."), then leaves pouting, Mood
  +10. Excel counts as ignoring. Never a catch. She is scheduled (first at 50 to 90 s, then 70 to 110 s apart, when
  real life is free) and comes up to 40 s early for a boss wind-up or a legendary on the floor, the one demand that
  may land on a wind-up.
- **Come to bed** (step 2, #89). From Friday, once a night after 01:10 to 01:45, she gets up half asleep in your
  hoodie: COME TO BED, the seconds in the corner and **Coming, babe** (ends the night like Sleep at that hour, even
  mid-battle, on the green morning; Sweet still goes by her Mood). Looking pays x2, ignoring costs x1.5.
- F1: Tease and Come to bed buttons. The good sim bot looks at her (`teases` in its summary).
- Sims (16 a night, good bot): Saturday 9.4 to 10.6 demands before 01:00, 41 to 36 s apart (the model 27); Sunday
  10.7 to 11.4, 37 to 34 (24); 1.3 and 1.6 looked-at teases a night; stars 3, no catches. Idle bot: 2 to 3 teases,
  each a pout. Weekdays unchanged. Rolled odds (first try) gave 0.25 a Saturday, so the teases went on a schedule.
- Tests: `npx tsx test/tease.ts`, `python3 test/tease.py` (screens `test/shots/tease_*.png`).

## 0.80.0 (2026-11-26)

- **The playtest build** (step 7, #58, the last step of the redesign handoff). The title says PLAYTEST BUILD, the
  version and the night you are on; its pitch says the week ("one night at a time, Monday to Sunday") instead of
  promising Mom, the boss and the dog on the first night.
- **Fresh saves for testers:** the save key goes to `v3` and the old keys are cleared, so everyone starts on Monday,
  also someone who played an earlier build (the `v2` key dated from 0.51, before the week, Q4 and the battery).
- Debug stays off by default, and Real life off stays only in the F1 panel, never saved (both already so).
- `docs/playtest.md` follows the week: Monday and Tuesday (about 20 minutes), what each night holds, the visit tally
  as Peek, Snack run and Chat (cuddles come Thursday), "Start Tuesday night" on the morning.
- `test/week.py` checks the title and that an old save is gone. No change to the game's rules: sims as 0.79.

## 0.79.0 (2026-11-25)

- **The phone battery** (step 6, #57; grid doc 7j), from Thursday: 100% every night; each call or text you answer
  takes 2%, each device its own. The home screen's battery widget has **Charge · 15 s away** (the empty chair, +40%;
  dim at 100%). At 20% and 10% the desk phone wakes crimson; at 0% it's dead: black in your hand with only Charge
  it, nothing reaches it, so Mom calls your girlfriend and the boys ring Discord on the PC. The New phone (2,999 zł)
  now sells: everything drains 40% slower.
- **The Home app:** your flat as room tiles with the devices you installed (never her), a sheet per device with its
  battery before and after: the **Robot vacuum** (20%; in her room or next door she goes to stop it, next visit 45 s
  later; rests 3 min), the **Speakers** in the kitchen and the bath (10%; a timer, next visit 30 s later; the 3rd a
  night annoys her), the **TV cast** (8%; at her show's credits, one more episode; the 3rd time she notices), the
  **Door seal** (4% a toggle; the towel's effect and downside), and **Bubble tea** (25 zł, 6%; the doorbell 2 min
  later, then no visits for 2 min; twice a night). The Shop has a **Home** tab for the devices.
- **Make her tea and the towel are gone:** bubble tea and the door seal replace them, so her panel has no buttons.
- My readings where the spec is silent: the speakers rest 60 s and the TV cast 90 s; asleep or in the shower she
  ignores the devices; a doorbell wakes her a bit if she's asleep; the Home app shows the build's flat until lean in.
- `test/home.ts`, `test/home.py` (next to stills 103, 113 to 120, 133, 134); the sim's `HOME=1` bot installs every
  device: Thursday to Sunday it uses the vacuum 1.1 to 1.4 times, the speakers 2 to 2.5, the TV cast about 2, one bubble
  tea, charges 0.1 to 0.6 times and never dies; 3 stars, caught 0. Without devices the sims are as 0.78 (good: 3
  stars, caught 0 every night).

## 0.78.0 (2026-11-25)

- **Danny's 20:00 voice note** (step 5, #56; V13, #78; grid doc 7m): every night of week one the phone comes into your
  hand at The Boys' chat while the night waits. His voice note plays (the waveform fills gold), the transcript comes in
  line by line, naming tonight's new things in his chat voice; Got it (or Esc, Enter, the home bar) puts the phone
  down, then How to hide on a night with a new tile. After the plug it's the replay's note: "F. she pulled the plug",
  under "Tuesday, again". The note stays in The Boys' chat. Week two has none.
- **Each night's first chance, early and safe:** Tuesday her first visit is a chat (caught on it, she lets it go once:
  "Raid night? Fine. Just this once."), Thursday a snack run (cans in sight, she points at them and takes none).
- The snack run says "Made you a plate. Eat something, babe." (V13).
- Sims (16 seeds a night, demands before 01:00, seconds apart against the model): Monday 3.7, 105 s (97); Tuesday 4.2,
  98 (81); Wednesday 7.0, 57 (48); Thursday 10.8, 40 (34); Friday 9.5, 39 (38); Saturday 9.4, 41 (27); Sunday 10.7,
  37 (24). Good bot 3 stars, caught 0 every night; idle unplugged every Tuesday and Wednesday, as in 0.77.
- `test/week.ts` and `test/week.py` check the notes and the first chances. With 0.77 this completes step 5 (#56).

## 0.77.0 (2026-11-25)

- **The week** (step 5, #56; `NIGHT_SCHEDULE` in tuning, `systems/week.ts`; the week doc approved for now). Nights
  are weekdays, and each brings its things: **Monday** her routine, peeks and snack runs, Q4 and the Shop, and it
  ends at 01:00 as a Sleep (no Tiredness yet); **Tuesday** chat visits, the headset, Garrote, her leaning into your
  face after a pass, Tiredness and the night past 01:00; **Wednesday** the phone rings, Text her and Raid night?;
  **Thursday** the dog, cuddles, the boys' call, the Goblin Fuel, tea and the towel; **Friday** she goes to bed at
  00:00, the Witching Hour; **Saturday and Sunday** she's off (to bed at 01:00) and comes more often (x1.4, x1.6;
  her #59 moments come here). Before its night nothing hints at a thing: no YOU card on Monday, no Drink button
  before Thursday, the Shop lists what is in.
- **Unplugged, you play the same night again** ("Tuesday, again"): the renderer's replay morning says what the plug
  cost. Any other ending moves on. After Sunday the week starts again with everything on (week two is TBD).
- **The night's name everywhere:** the 20:00 line, How to hide, the phone, the results, the morning ("Tue 07:40",
  "Start Tuesday night"), the title ("Continue · Tuesday", now read from the save: it said "night 1" after a reload).
- **How to hide** opens on the first Monday and on a night with a new tile, with tonight's tiles: three on Monday
  (filling the card), the headset new on Tuesday, Answer her new on Thursday (the cans and the cuddle).
- How often she comes scales with the night: her odds, the gaps between visits and her pace.
- F1 has a button per night. `test/week.ts`, `test/week.py`; the tests start on Friday (`window.__lnDay`), where
  everything the build has is on. Sims now play Monday unless `DAY=n`, and report demands and seconds apart.
- Sims (16 seeds a night; demands before 01:00 and seconds apart, the week doc's model in brackets): Monday 3.6, 101 s
  (97); Tuesday 3.9, 91 (81); Wednesday 7.4, 57 (48); Thursday 8.9, 43 (34); Friday 11.7, 33 (38); Saturday 9.5, 42
  (27); Sunday 10.4, 38 (24): the weekend waits for #59's tease visits and bath. Good bot 3 stars and caught 0 every
  night alone; the week in a row 3.00, 2.88, 3.00, 2.75, 2.62, 2.75, 2.62 stars. Before (everything on, every night
  Monday): good 3 stars, caught 0. Idle bot unplugged on every Tuesday and Wednesday, 1 in 8 on Monday (peeks only),
  mostly reaching dawn from Thursday as before.

## 0.76.0 (2026-11-25)

- **The Shop app** (step 4.6, #55; grid doc 7i and 7f): the phone's home screen has the Shop next to Messages. Spend
  the złoty Q4 pays on real-life things, with the phone in your hand (hands busy). **For you:** Goblin Fuel (29 zł,
  four cans for the drawer, up to its 8), Dog chew (29, his next visit 2 min later, once a night), Silent keys (249,
  Q4 makes half the Noise), Mini fridge (599, the energy break starts at a cold can on the desk), Ergo chair (899,
  Tiredness builds 15% slower), New phone (2,999, *soon*: the battery comes with step 6). **For her:** Flowers (49,
  +20 Goodwill at once, once a night); the gifts she wears come with #59. What you keep is saved.
- The Goblin Fuel inspect window says where more cans come from ("More in the Shop: 29 zł for four.", from the
  tuning). The free top-up to 3 cans a night stays until the week (#56).
- `test/shop.py` buys everything with the real mouse next to stills 103, 111 and 112. No change to a night without
  buying: sims as 0.75 (good 3 stars, caught 0, avg Noise 23, Q4 46 zł; idle 3 stars, caught 0, in its usual 0 to 3
  catches spread). Fixes #55.

## 0.75.0 (2026-11-25)

- **Q4: Excel is your job now** (step 4, #55; grid doc 7i). The spreadsheet Tetris is gone; Excel is a maximised
  Windows 98 "Q4_report_FINAL_v3.xls" that pays złoty on every action, with its own sound, a "+N zł" pop and an
  animation: AutoSum (the big Σ or Space; now and then BALANCED, x5), the fill flick (drag the corner down: further
  and faster fill more cells), Sort (everything x2 for 5 s, then a cooldown), the pivot spinner from Analyst (grab it
  and fling it; every turn pays). The Macros pane sells automation that earns all night, in the RPG and the town too:
  Intern, AutoFill, VLOOKUP, Conditional Formatting, Pivot macro, Power Query.
- **Titles come fast** (Intern to Director by lifetime złoty, each x1.25 on Q4), each with Excel's "Congrats on your
  promotion!" dialog and confetti; Q4 is saved across nights and the morning shows what it paid.
- **Hustle:** right after alt-tabbing in, the toys pay up to x3, falling to x1 over 15 s; it recharges in the RPG.
- **Looking busy:** on a Peek, with Excel up, acting in Q4 makes her leave sooner; sit idle 3 s and she waits, her
  note asking "What are you working on?". It never catches you by itself. Every toy action makes a little Noise.
- Healero's first-time tip explains it. Numbers are grid doc 7i's (to be tuned in playtests). Sims (good bot now
  works in Excel during her visits, two AutoSums a second): before, good 3 stars, caught 0, avg Noise 19 to 36;
  after, good 3 stars, caught 0, avg Noise 53 to 77, Q4 13 to 50 zł a night; idle as before (it never opens Excel).
- `test/q4.py` plays every toy, the dialog, a macro and looking busy next to stills 004 and 011 to 014.

## 0.74.0 (2026-11-25)

- **The small pieces, second half** (V11, #76; grid doc 7k):
  - **Coach marks:** one look everywhere, drawn by the renderer: a marching gold ring round the thing (a copper one
    outside it), a glass callout with a gold top, a gold wedge pointing at it, "The game crawls until you do it." and a
    close box. The pointer goes through to the thing; only the callout takes clicks.
  - **Tooltips in the look of where the pointer is:** the desk's glass on the desk (Goblin Fuel's lists what it does,
    the crash and the cans in the drawer), Windows 98's yellow on the taskbar, her paper on her panel and the cuddle
    window, the RPG's leather card on skills, heroes and plain lines in the game screen (drawn by the battle area and
    the panel). Item tooltips keep their DOM card for now (they go with the side panel's item details).
- The loot coach mark says "a green arrow" (Tiny5 has no ▲). The DOM coach mark and its CSS are gone. `test/tips.py`
  hovers each look next to stills 072 to 074; `test/coach.py` closes its mark with the real mouse. UI only: sims as
  before. With this, real life is in the new look (V3 to V11).

## 0.73.0 (2026-11-25)

- **The small pieces, first half** (V11, #76; grid doc 7k), all drawn by the renderer now:
  - **Pause:** the whole frame black under a glass card, Resume (Esc) and How to hide.
  - **How to hide:** the glass card over the dimmed frame, "Monday, 20:00", a picture for each of tonight's four tiles,
    Got it (Esc and Enter too); the pause card opens it again.
  - **The microsleep:** the lids close as an almond from top and bottom, warm where the light comes through, the
    view greying toward them; shut, "zzz..." and "click or press any key".
  - **Away from the PC** (making her tea): the right screen dims, your gaming chair stands empty in front of the desk
    (and in the webcam), a glass card with what you are doing, the seconds left and a moss bar; her "Stay for one
    episode?" is on the card with Stay and Back to the PC; the close box comes back early.
  - **The Goblin Fuel inspect window** (new): once per save, the first time you get tired enough to yawn or reach for
    the drink: the can at full size, what it does (from the tuning), the cans in the drawer, Drink (G) or Later.
- `MONSTER_DRAWER` (8): the drawer's slots in the inspect window. The DOM pause, How-to card, eyelids and away layer
  and their CSS are gone. `test/small.py` plays them all next to stills 062 to 065, 075 and 076. The old scripts'
  `act` helper sends an action when its DOM button is gone; `test/preemptive.py` and `test/calls.py` (broken since V2
  and V8, covered by `her.py`, `small.py` and `phone.py`) are deleted. UI only: sims as before.

## 0.72.0 (2026-11-25)

- **The morning is the redesign's** (V10, #75; grid doc 7h). A PC-98 dating-sim CG of her asleep fills the frame,
  one per way the night ended: green, face down under the thick duvet with her feet out at the foot end; yellow,
  turned away, one foot out, her phone lit on your pillow; red, on the couch wrapped in the duvet with the TV the
  only light; unplugged, the empty bed with her clip on her pillow and the note on yours. The caption sits in a
  night-plum window; the summary in her beige paper window: the auction house, Wallet, Gold, Sleep debt, Best stars,
  LAST NIGHT's stars with what each paid, the sleep-debt line, and her pink button. Enter and Esc start the night too.
  The CGs are placeholders until Paweł's stills.
- **The game's numbers, not the page's sample.** Tiredness from the sleep debt, the rewards and the chest's item are
  the game's; the button says "Start night N" and the clock shows no day until the week (#56) names the nights.
- The results card before the morning is unchanged (the redesign has none). The old morning card, its vector bed art
  (`drawHerBed`) and their CSS are gone. `test/morning.py` ends four nights four ways next to stills 040 to 043.
  UI only: sims as before.

## 0.71.0 (2026-11-25)

- **The cuddle break is the redesign's** (V9, #74; grid doc 7g). Her window, night plum with her name on a pink tab,
  over the dimmed right screen. Her breath is a small heart in a ring that breathes with her, going once round a big
  heart: its line is stitches ahead of her and fills pink behind. On her breath the ring goes solid and hearts float
  up; too fast turns it crimson with "too fast!". Warmth fills the big heart (a cold checker, purple, then pink past
  60%) and the bar, whose 60% mark wears a little heart that lights once you pass it. Your hand is the cursor.
- **Same rules, same numbers.** The rules stay in `systems/cuddle.ts` in the old window's units; the new window draws
  the heart at exactly half size, so the ring (17 px) and "too fast" (450 px/s) are the old 34 and 900.
- **The plan is a pixel blueprint** over her panel, everything behind it dimmed: chalk walls, door swings, pencil
  furniture, the crack's wedge, 1 2 3 in her pink, YOU in gold, masking tape and a curled corner. It shows the game's
  apartment as it is now; the page's new layout (bathroom at the far end) comes with V12 (#77), with the hearing
  and the crack that go with it. The layout is now data in `ui/plan.ts`. ✕, Esc or a click off it close it.
- The DOM cuddle window, the plan's SVG sheet, `#winLayer` and their CSS are gone. `test/herwin.py` plays both with the
  real mouse next to stills 034 to 039; `test/visits.py` (broken since V4, covered by `her.py` and `herwin.py`) is
  deleted; `test/dog.py` no longer depends on which favourite spot the dice pick. UI only: sims as before.

## 0.70.0 (2026-11-25)

- **Caught is the redesign's** (V7, #72; grid doc 7e). The generic pixel face is gone: she stands in your doorway,
  backlit by the hallway, a late PC-98 dating-sim portrait over the whole frame, one face per rung of the night's
  ladder (a stern glare; glasses blank white and her face in shadow; furious, the hallway lit red). The PC-98 text
  window: her name on a pink tab, WE NEED TO TALK., what the catch cost, a blinking ▼. The 0.8 s scare is the page's:
  a white flash, an interlaced punch-in, a shake that settles.
- **The line says what really happened**, from the rules and `tuning.ts`: Guilt is on every rung, so the 1st reads
  "Caught 1 of 3 tonight · Flow reset · Guilt: the party deals 10% less for 30 s", the 4th "Caught 4 · ...". Her
  panel's Caught tooltip no longer says three catches unplug the PC (the 3rd turns the monitor off; the PC goes when
  her Mood fills).
- **It holds so you can read it** (`CAUGHT_HOLD_SEC` 3.2 s after the scare). A click or a key after the scare puts it
  away; clicks and keys while it is up never reach the game (no stray alt-tab). Nothing under it draws while it covers
  the frame, so the scare runs at full frame rate.
- `test/caught.py` gets caught three (and four) times with real peeks, next to stills 031 to 033. UI only: sims as
  before.

## 0.69.0 (2026-11-25)

- **The dog and the cable fix are the redesign's** (V6, #71; grid doc 7d). The renderer's shiba jumps up and rests his
  head and paws on the desk edge in front of the keyboard; his ears rise in front of the taskbar (an overlay over the
  screen's bottom edge). The first time, a card says "stroke his head, gently". Over his head the cursor is the pixel
  hand; stroking gives hearts (on his favourite spot: eyes shut, tongue out), too fast gives "gently!" and ears back.
  Petted happy he licks your hand and lies down; a Good Boy leaves the lucky sock on the desk while its buff lasts;
  ignored he lies down offended ("hmph"); the slam jolts the desk with a BONK.
- **NO SIGNAL and the back of the monitor.** The monitor shows the redesign's NO SIGNAL; after the slam the back of
  the monitor opens in the energy break's window: the cables, the ports, the legend and the Flow countdown. The fast
  fix (`CABLE_FAST_SEC`) now counts from the window showing (`CABLE_SHOW_SEC` 1.3 s after the slam), not from the
  slam. The window's close box hides it; a click on the screen brings it back (the cables stay out until fixed).
- **Petting in grid pixels.** The old desk canvas measured strokes in 2x pixels; the numbers were converted, not
  retuned: `DOG_FAST` 2200 → 1100, `DOG_PET_RATE` 0.0032 → 0.0064 (the bots' strokes too). Sims as before: good
  3 stars, caught 0; idle within its usual spread.
- The old desk canvas (`#deskFx`) and its dog and cable painter in `ui/deskFx.ts` are gone (the file keeps her lap
  scene). `test/dog.py` plays the dog and the cable fix with the real mouse next to stills 082 to 091.

## 0.68.0 (2026-11-25)

- **The energy break is the redesign's** (V5, #70; grid doc 7c). The desk's glass window opens over the right screen,
  which dims behind it: "Energy break", the close box, five step pills, the step's line. Each scene is ray-cast through
  its own camera, as the mockup: the desk and the drawer from above its edge (the mouse, the mug, the receipt, the
  pedestal), the can standing on its spot from the front left, the drink close on him from his left (the monitor with
  the game on its glass, the moonlit blinds), the throw from his chair into a dark corner with the mesh bin and last
  nights' misses lying round it. The can is the pixel sprite at every size.
- **On the game's own physics.** The drink's particles and the throw's rigid cans are unchanged; the renderer draws
  them where the physics has them (the can 1:1 at his lips, its drink one level body that sloshes with the tilt; the
  throw on the bin's plane). Pulling the drawer, dragging the can and lifting the tab follow the hand in the new
  pictures. The cursor is the game's pixel hand (open, grabbing).
- **No stalls.** A scene's static part is up to 0.7 s of ray casting on a slow machine, so the break bakes its scenes
  ahead in the browser's idle time during the night (about a minute on a slow machine, each drawer pull past the
  first only the drawer's part). The break draws at 30 fps and the right screen behind it four times a second.
  Frame times outside the break as 0.67.
- The DOM window and its 34 CSS rules are gone; the old canvas painter in `ui/monsterScene.ts` is replaced by its view
  for the renderer. `test/ebreak.py` plays the five steps with the real mouse and Space next to stills 077 to 081;
  the old browser tests of the break are deleted (`test/pour.ts` and `test/toss.ts` still test the physics). UI only:
  sims as before.

## 0.67.0 (2026-11-25)

- **Her panel is the redesign's** (V4, #69; grid doc 7b). The renderer draws the whole left column as one picture:
  the webcam view on top, her PC-98 UI under it ("Babe" and her mood pill, the last-heard line, her note, the two pink
  buttons, Patience, Caught, Goodwill, Noise). Her windows take the same look: a chat question with your three
  answers, the snack run's plate, the cuddle ask, and ASLEEP with the waking meter.
- **The webcam is the game's own drawing, dithered live.** Every webcam frame comes down 2x in linear light and is
  dithered the way the redesign's stills were baked: his room in the desk's Graphite, her side (the doorway, the
  crack, the light under the door, the daydream) in the PC-98 colours. So every state keeps moving: her walking down
  the hallway, the crack you hold open, her in the doorway. It runs at 15 fps, a webcam's own rate.
- **His gaming chair** (Paweł's reference shape, no logos): one tall back with an arched top, bolsters that wrap his
  shoulders, a seam over the lumbar, black with grey piping. Making her tea, the chair stands empty. Under Excel his
  glasses go grey-green; the headset icon on the wall moved 5 px right for the wider chair.
- "Hold the door to peek" moved from the door into the door's tooltip (unreadable at grid size).
- The DOM panel is gone (`herHeadHtml`, `doorInfoHtml` and their helpers, 103 CSS rules; a selector check over the
  game's screens found none in use). A DOM stand-in over her note anchors the "she is at your door" coach mark.
- `test/her.py`: nine states next to stills 028 to 030, with real clicks on her answers, the plate and Make her tea.
  `test/onboarding.py` reads her note and the feed's pinned tip from the game (they are drawn now); the old DOM panel
  tests are deleted. UI only: sims as before (good: 3 stars, caught 0; idle: 0 to 3 catches, the same spread as 0.66).

## 0.66.0 (2026-11-24)

- **The desk and the monitor are the redesign's** (V3, #68; grid doc §7). The renderer draws the whole right screen
  round the game screen as one picture: the thin bezel with the webcam module, the Win98 taskbar (Start, Loot Night,
  Excel, Sleep, zł, the clock), the keyboard with the skill keys lit in their colours, the phone lying on the desk,
  the Tonight note, the YOU card and the feed card. What the monitor shows lights the desk and the keys: the battle,
  the town, Excel or the monitor off.
- **The phone on the desk** is the same OS as in your hand, seen lying down: a call in the caller's colours with the
  "pick up · 8 s" chip, banners for texts, the back with a cool glow when face down. Tap to pick up, swipe 45 px to
  turn it face down, and its red **Decline** works on the desk.
- **The drink key is G** (decisions 2026-11-19), with its keycap on the Drink button and the G key lit.
- **Fix: Decline in your hand counted as ignoring** since 0.65 (Mom called your girlfriend, Mood +10). It is a
  decline again: Mood +3 and she calls back once.
- The desk's DOM is gone: the bezel, the taskbar, the keyboard and mouse, the 3D phone, the sticky note and both
  cards, `ui/peripherals.ts`, the hold-to-decline (nothing drove it), and 161 CSS rules (a selector check over the
  game's screens found none in use). A DOM stand-in over the phone only anchors the coach mark.
- The desk draws at 15 fps in two halves on the frames the battle area and the panel skip: a whole desk costs about
  7 ms on the CPU, which at 20 fps on any frame dropped a frame in three (frame times now as 0.65).
- `test/desk.py`: the desk in eight states, with real clicks on the taskbar, the phone, Decline and Drink, and a
  contact sheet. `test/coach.py`, `test/goodwill.py`, `test/phone.py` and `test/stars.py` follow the drawn desk; the old
  DOM phone's tests are deleted. UI and one fix only: sims as 0.64 (good: 3 stars, caught 0; idle: caught).

## 0.65.0 (2026-11-24)

- **The phone in your hand is the redesign's phone** (V8, #73; grid doc 7f). The renderer draws it (124 × 252 on the
  grid at 2x) over the heroes' side of the battle area, rising from the bottom, in the game's own night-mode OS: gold
  is what you can tap, moss accept, crimson decline, her pink is her. Every phone moment moved: the incoming call
  (Speaker, slide to answer with the mouse, Decline), the lock screen (Face ID: hold the ring), the boss's sums, her
  text, Mom's beat, the courier and the boys (a wine "She can hear it" strip on speaker).
- **The idle phone opens the home screen,** with Messages (her unread count). **Her chat is kept for good** across the
  nights: her texts, your answers, Text her and her replies, a grey separator per sitting; the wheel scrolls it a
  bubble at a time. **The Boys' chat** keeps the last call's exchange, with Raid night? at the bottom (dim with why
  while it can't).
- The DOM iPhone in your hand is gone (and 115 CSS rules only it used; a selector check over the game's screens
  found none in use). The desk phone stays DOM until the desk's redesign (V3, #68).
- Left for later: the Shop and Home apps and the battery widget (steps 4 and 6), her photos (#59), the call's
  Message button (no rule behind it).
- `test/phone.py` drives every screen with real clicks on the canvas (slide to answer, Face ID, the boss's total,
  the apps) and writes a contact sheet. UI only: sims as 0.64.

## 0.64.0 (2026-11-24)

- **The phone: fewer events, each worth taking** (#54 3.2, the rest of step 3). A night script replaces the random
  timer (every 20 to 35 s): the courier once (20:30 to 21:30), Mom once around 21:00 (one callback if declined), the
  boss's texts once around 22:00, the boys 1 or 2 times on the floor before a boss floor, her texts after midnight.
  Nothing in the first 45 s.
- **Each one pays:** Mom heals the party and gets the fallen up; the boss pays 50 zł overtime (not gold; ignoring him
  now costs nothing); the courier brings a gaming mouse, skill cooldowns -10% until dawn (his loot parcel broke the
  money rule); the boys' raid buff lasts until that boss fight ends. Mom is 2 beats, the boss one row of sums.
- **One demand at a time:** a phone event or the dog waits while anything else asks for you, 15 s after the last,
  and never during her footsteps, her at the door, her shower, a boss wind-up or a calm you earned. It slides
  later, never drops. Her bedtime text only waits for the phone.
- **Only calls buzz;** texts light the lock screen silently and wait 60 s. **Speaker** on every call (desk and hand):
  hands free, keep playing, Noise while it lasts (none with the headset). **Face-down is Do Not Disturb:** silent,
  and what runs out counts as ignored. **Touch only:** the 1 2 3 keys for Mom and the boss are gone.
- `test/phone.ts` (replaces `test/calls.ts`): the script, the spacing, each event, speaker, Do Not Disturb.
  `test/phone.py` shoots the desk call, the hand call, a call on speaker and a silent text.
- Sims: good bot unchanged in outcome (sleeps, 3 stars, caught 0). **Idle bot: now reaches dawn in 4 of 5 seeds
  (Mood 69, 2 stars: Deep and Sweet), was unplugged:** the phone no longer taxes Mood for the boss, the flip or the
  random stream, and catches alone stop short of red. Left for the tuning after the redesign.

## 0.63.0 (2026-11-24)

- **Stars that reward greed** (#54 3.1, redesign step 3 begins). Three goals, a star each, no ladder: **Deep** (any
  run tonight reaches tonight's floor: your record, at least 3), **Unseen** (never caught; a forgiven catch doesn't
  count), **Sweet** (her Mood ends under red). Unplugged gets none. The old ladder (survive, then Mood, then not
  caught) paid nothing for going deep.
- **The Tonight note** is three handwritten lines with a live mark each: "floor N" (! until reached, then ✓ for
  good), "don't get caught", "keep her happy"; "deeper = better loot" is gone.
- **Results** name the three stars, lit or not; the near miss says how many floors short of tonight's target.
- **A reward per star in the morning:** Deep a chest (one item at tonight's deepest floor; a full bag keeps it as
  the next night's first drop), Unseen Trust (Goodwill +20 next night), Sweet Breakfast (sleep debt -1).
- `test/stars.ts` (every goal and reward, the full bag), `test/stars.py` (the note, results, morning).
- Sims: good bot 3 stars (floor 7 against a target of 3), sleeps, caught 0; idle bot unplugged, 0 stars.

## 0.62.3 (2026-11-24)

- **The old RPG drawing is gone** (steps 1 and 2 are closed: #52, #53, #67). The renderer has drawn the dungeon,
  the floor map, the town and the side panel since 0.62, so the old DOM side panel, the town's service and build
  windows, the canvas town (`ui/townMap.ts`), the old sprites and VFX, and 447 CSS rules nothing could produce any
  more are removed (about 1,900 lines). A check walked 60 screens (title, town tabs, dungeon, map, pause, debug,
  every phone, dog and window state) and found no element any removed rule could style.
- The alt-tab switch now freezes and brings back the renderer's picture (the battle area or the town and the
  panel); it showed the dark monitor underneath, or the old town.
- Old one-off screenshot scripts for the removed town windows are gone; `test/layout.py` keeps one town shot.

## 0.62.2 (2026-11-24)

- **The looter runs for the loot** (#52 1.3, the last open piece of step 1). On the walk Garrote (the Knight on night
  1) runs ahead to each drop, grabs it and runs back into his rank; the walk waits for him. Before, the front hero
  just walked over the drops, so nobody looked like the looter.
- **The F1 pacing line has everything 1.1 asked for:** the run's length and its Souls so far, and what each hero's
  next stat node costs, besides encounter and floor time and drops per minute. Q4's income joins it in step 4.
- The 15-minute RPG session (handoff step 1's gate) moves to after the redesign, with the number tuning (Paweł).
- Sims: good bot sleeps, caught 0, runs end on floors 5 and 6, 3 nodes, first legendary at drop 40; idle bot
  unplugged, 2 wipes (as 0.62).

## 0.62.1 (2026-11-24)

- **The Town portal plate makes room for what it banks.** It grows to fit "bank 12 · 1240 g" (it was 54 px and the
  line spilled over its edges), the two lines get more air, and it is drawn in two flat bands so the text never
  sits on a dither. The floor map's plate says what it banks too (it said "15 min" there). The unbanked count stays
  on the plate, not in the corner (Paweł's call). `test/portal.py` shoots the corner empty and full, the floor
  map, and clicks the plate's right end.

## 0.62.0 (2026-11-24)

- **Ravenhold in the redesign's look** (V2 with #53; grid doc §6). The town on the monitor is the redesign's map,
  drawn by the renderer: hover a building for its halo and card (a plot's card: level, next effect, cost), click
  the Dungeon Portal to go down.
- **No windows over the town: services are pages of the Town tab** (Paweł, 2026-11-19). The Salvage Forge, the
  Merchant, the Appraiser and the Auction House open in the side panel next to the bag: each item shows what it
  pays, the ones the service refuses are dimmed, pick several and one button does them all ("Sell 3 · +120 g").
  The Merchant warns when you sell a rare or better; the Appraiser takes one item at a time and plays its reveal
  in the panel. A plot lights its build row. The run end card still shows over the town. zł is drawn with its ł.
- **The map shows what you built.** The redesign drew one state per plot (three built, the Treasury not); now an
  unbuilt Library, Training Grounds or Inn is a building site with its materials and its mark on the notice board,
  and a built Treasury is a squat vault with battlements, barred windows and a gold lock. Lv 2 and 3 art: #81.
- **Reorder the party in town**: drag one party card onto another in the Inventory tab (it had no UI in town
  since 0.56; the cards work in the dungeon too).
- `test/town.py` (it replaced a DOM script that no longer ran) hovers, clicks a plot, salvages, sells and
  identifies through the canvas and checks the gold and Souls. No rule changes: sims as in 0.61 (good: sleep,
  caught 0, runs end floors 5 to 6; idle: unplugged, 2 wipes).

## 0.61.0 (2026-11-24)

- **The side panel in the redesign's look** (V2 with #53; grid doc §5, §6b). The whole panel is drawn by the renderer:
  in the dungeon the four party cards, the hero's gear and stats, the bag with its Treasury row and the footer; in town
  the three tabs (Town: the build list, the floor picker, Enter the dungeon, the bag; Inventory; Skill Tree). Bag
  cells show NEW, the lock, the upgrade ▲, the unbanked dashes and the picked frame. Drag to equip or unequip,
  right-click, hover tooltips and L work as before; item windows and the bag-full popup are still DOM, over the canvas.
  The loot coach mark points at the bag on the canvas.
- `test/panel.py` shoots the tabs, the dungeon panel, a drag onto a gear slot and the item window; `test/tree.py` and
  `test/legend_tip.py` use the canvas. No rule changes.

## 0.60.0 (2026-11-24)

- **Skill trees** (#53; grid doc §6c; `src/data/trees.ts`, `src/systems/tree.ts`). Skills come only from the tree:
  every hero starts with his auto attack and skill 1; skill 2 is an unlock behind two stats; the ultimate needs 6
  nodes and charges only once bought (levels give stats only, `ABILITY_UNLOCK` is gone). Per hero two rule pairs
  (one shuts the other), two autocasts, nine class stats (the last on the way to the ultimate raises his aura).
  Costs stat 20, unlock 40, rule 40, autocast 60, ultimate 120 Souls, +15% per node in that tree; respec free while
  testing; buying in town only.
- **Autocast**: a loop mark on the well, on when bought, right-click the well to switch it. Dumb on purpose (ready, it
  casts on the default target), fires while you're away, never an ultimate.
- **The Skill Tree tab**: the town side panel has three tabs (Town, Inventory, Skill Tree). The tree opens over the
  town as a constellation and the tab shows the node, the Buy and the Respec, both drawn by the renderer. Town and
  Inventory are the DOM panel for now.
- Pacing with skill 2 now bought: pack HP back to x1.25, first legendary within 40 drops (night 1 has 43 to 75).
- The sim's good bot now gears up on the walks and keeps auto-salvage off (with rares every 30 s it was starving its
  own gear), and buys tree nodes in town. Night 1, 4 runs: fights 9 to 13 s, runs end on floors 5 to 7 (mostly banked
  with a full bag), 3.5 to 4.5 min, a rare or better every 16 to 31 s, 3 to 4 nodes a night. Idle: unplugged, 3 wipes.
- New `test/tree.ts` (23 checks), `test/tree.py`. The autopilot test gives its party skill 2 and the ultimates and finds
  its heroes by id (it assumed the old order since 0.56).

## 0.59.0 (2026-11-24)

- **Pacing tuned to the targets** (#52, 1.9). Rarity weights 68/28/3.3/0.55/0.15 (were 60/25/10/4/1) with a slower
  shift per floor; the first legendary comes within 50 drops (was 80), so on night 1. Pack HP x1.25 (was x1.4), pack
  attack x0.7 (was x0.5), enemy attack x1.15 a floor (was x1.12).
- Sims, good bot, night 1 (4 runs each), before → after: fights 10 to 15 s → 9 to 12 s; items every 3.2 to 4 s → 2.7
  to 5 s; a rare or better every 8 to 16 s → 16 to 24 s (about half now from bosses, elites, Cursed paths, curios and
  pity; target 30 s); runs ended on floors 5 to 9 with no wipes → floors 6 to 10, most ending in a wipe (the Ogre on
  floor 5 stops some); first legendary at drop 14 to 81 → by drop 50. Idle: unplugged, caught 1 to 2, 2 to 3 wipes.
  Autopilot test: floor-10 boss careful 6/30 wipes (was 1/30), floor 5 0/30, normal floor 3 lowest HP 89% (was 97%).
- The sim reports each run's end (floor, banked or wiped, seconds), the first legendary's drop, and why each rare came
  (roll, sure, pity, first, cursed).
- Not met: night-1 runs ending on floors 3 to 5 (the bot plays better than a person; waits for the playtest, #80).

## 0.58.0 (2026-11-24)

- **Loot rules** (#52, 1.8). An item is a main stat line plus at most three affix lines (common 0, uncommon 1, rare 2,
  epic 3, legendary 3); the downside (rare up) and a special affix each count as one.
- **Legendaries change a rule.** Every legendary is one of eight named items, each for one hero, dropping only while
  he is in the party: Frostbinder, The Tithe, Last Lantern, Ash Choir, Widow's Kiss, Stormcoil, Gilded Hand, Vigil
  Censer. Stormcoil and Vigil Censer were written for the cut Storm and Revive; they now work on Magoo's Bolt and
  Healero's Miracle.
- **Sets**, one per hero (Ironwake, Embervow, Dawnward, Nightglass): 30% of epics are a piece; two pieces on the set's
  hero give a stat, three a rule. The tooltip shows the rule, whose it is, and how many pieces he wears.
- New `test/loot.ts` (22 checks), `test/legend_tip.py`. Sims (good): depth 8 to 9, encounters 10 to 15 s, 78 to 88
  items a night; no balance change intended (1.9 tunes).

## 0.57.0 (2026-11-24)

- **A night's end and the run** (#52, 1.4; Paweł's call: going further always carries a risk). Sleep banks a run
  still going, as before. Dawn and unplugged now lose it like a wipe (its unbanked items, its gold, what lies on the
  floor; Souls stay); unplugged still costs the cheaper half of what is left in the bag on top. The feed warns once
  15 game minutes before dawn and once when her Mood reaches red, while a run is going. The results say what the
  run banked or lost. Until now every ending banked, so Sleep was a free portal and the night's last run had no risk.
- New `test/runend.ts`. Sims: the good bot sleeps at 01:00 and banks as before (no change); the idle bot is unplugged
  and now loses its run (bag 0 at the end; before, half of a banked bag).

## 0.56.0 (2026-11-24)

- **Marching order** (#52, 1.6; grid doc §5d). The party fights in one line, rank 1 at the front; the skill bar's
  groups follow it, keys stay with the hero. Home ranks (Knight 1-2, Garrote 1-3, Mage 3-4, Healer 2-4): outside them a
  hero deals and heals x0.7 (a crimson "x0.7" tab on his portrait). Auras on the bar's pilasters: the Knight's shield
  wall (the hero behind takes 25% less), Garrote's keen eye (+10 crit to the one in front), Magoo's haste (10% shorter
  cooldowns to the one in front), Healero's blessing (1% HP a second to both neighbours). Night 1 now starts Knight,
  Healer, Mage.
  - Swap: drag a portrait or a hero onto another; both walk past each other for 1 s without acting. Free in town.
  - From floor 6, 35% of encounters bring a Ghoul (Hook · rank 4: the last hero is dragged to the front on a chain)
    or a Brute (Shove · rank 1: the front hero is knocked back). Away, the line stays broken.
  - Enemies pick ranks: melee the front (70%) or the next, the Shaman ranks 3 and 4; Taunt finds the Knight
    wherever he stands. EXECUTE now names a rank ("Execute · rank 4"): swap someone sturdier in.
  - Hover a hero for his card: his rank, what is wrong, what his aura gives and to whom.
- **Garrote** (#52, 1.7) joins on night 2, second in line, at the party's lowest level, with a feed line; he is the
  looter now. Stab (auto), Backstab (Z: 3x, x2 on Staggered), Smoke Bomb (X: enemies miss half their attacks for
  4 s), Heist (C, ultimate: every kill drops an item for 8 s). Z X C glow ember on the desk keyboard.
- F1: Garrote, Hook and Shove buttons. New `test/ranks.ts` (25 checks) and `test/ranks.py` (screenshots).
- Sims (good): night 1 depth 6 to 10, encounters 9 to 11 s, 0 wipes in 3 (0.55: depth 5 to 7); with `NIGHTS=2` the
  second night (four heroes) reaches depth 9 to 11 with about 105 items. The bot puts the line back after a break.
  Idle: depth 2, 2 wipes, caught 1. Autopilot test: floor 10 boss 1/30 wipes careful (0/30 before), away still 30/30;
  normal floor 8 away 0/30 (2/30 before: the healer's blessing and the Knight's wall).

## 0.55.0 (2026-11-24)

- **The route choice** (#52, 1.5; grid doc §5b). When a floor ends, the renderer draws the floor map: the run so far
  (the last four floors, "you are here"), a fork to each candidate room and 2 path cards (3 from floor 6, one before
  a boss). A card is a floor with at most one feature and one condition, the danger in skulls; hover it and its road
  inks itself and the margin gives the full text with + and -. Click to go down.
  - Features: the six blessing curios and the Locked Chest are sure to stand on that floor (in place of a random
    curio); Elite Pack and Goblin Den turn it into that map's floor.
  - Conditions, each with a price and a payoff: Silent Halls (no Noise from crits and skills, drops -20%), Haunted
    (ultimates +50% faster, every kill Noise +1), Flooded (drops +30%, cooldowns +20%), Pitch Dark (gold +50%,
    enemies hit 15% harder), Swarming (Souls +50%, packs 50% bigger), Cursed (the Cursed Floor).
  - Maps from loot are their own card ("uses your map"); at most three cards fit, one generated path always stays.
  - Away 5 s in all (it adds up across glances), the party takes the safest path (no condition first, never a map)
    and says so in the Feed. The hourglass marks it; the footer counts down.
  - Card texts come from tuning.ts (`src/data/routes.ts`); the boss floor's note names the boss.
- The 0.44 parchment map of the whole descent (#48) and its CSS are gone. F1's End floor now ends the floor properly
  (with its route choice). New `test/routes.ts` (every feature and condition, the away rule), `test/dmap.py` reshot.
- Sims (good, 3 nights): depth 5 to 6, 2 to 3 runs, encounters 9 to 13 s, rare+ 17 to 21 a night (unchanged; tuned
  in 1.9). Idle: depth 2 to 3, 2 to 4 wipes, caught 0 to 1 (0 to 2 before, the same spread). Autopilot test
  unchanged: away on the floor 10 boss wipes 30/30.

## 0.54.0 (2026-11-24)

- **Run blessings** (#52, 1.5b). Curios are their only source; a blessing lasts until the run ends, stacks, and
  every one has a cost. Five new curios and two reworked, each with its bargain and "Leave it": the Wayside Shrine
  (+20% damage, the bell: Noise +15), the Pilgrim (cooldowns -15%, no town portal until the next boss is dead), the
  Supply Cart (+25% drops, max HP -10%), the Potion cart (50/50: +30% healing, or broken glass for 10% HP; Noise
  +15), the Blood Altar (+30 crit, heroes bleed 1% HP a second outside fights), the Moonwell (ultimates charge 40%
  faster, Flow drops to x1), the Ritual Circle (Souls +50%, enemies +20% HP). Away, the party may take the bargain
  on its own. Blessings sit right-most in the buffs row (dashed frame, "run" or x2); the run end card lists them.
  The green flame's can offering and the cart's "Pay" are gone; the chest, coffin, bank and troll stay as they were.
- Sims (good, 2 runs): depth 6 to 8, Souls 140 to 198 (the chant), encounters 9 to 13 s. New curios have stand-in
  sprites until Paweł's.

## 0.53.0 (2026-11-24)

The RPG on its own, part 2 (#52, steps 1.3 and 1.4).

- **Packs.** An encounter is a pack of 5 on floor 1, growing by one every two floors (at most 12): six stand on
  screen, fodder in two close lanes and a boss or the Shaman behind them; the rest wait off screen and slide into a
  free rank as the front ones die. Pack members have 1.4x a lone enemy's HP and half its attack. Enemies now pick
  ranks: melee hits the front two (the knight 70%), the Shaman the back, bats anyone; Taunt still takes it all.
- **Drops per kill**, where the enemy fell (35% a kill, a boss 3, an Elite Pack's lieutenant a rare). No more loot
  pause: the walk picks everything up. The first legendary of a save comes within its first 80 drops.
- **Runs.** A run starts at the Dungeon Portal, at floor 1 or a checkpoint you unlocked (◀ floor N ▶ by Enter the
  dungeon); beating the boss of floor 5n unlocks 5n+1 for good. Loot and gold picked up are unbanked (a dashed mark
  in the bag; the town portal plate says "bank 7 · 420 g") until the town portal banks them. A **party wipe** loses
  the run's unbanked items and gold (worn and locked ones too), keeps its Souls, and wakes the party in the city at
  full HP; the corpse run is gone. Logging off banks the run. A run end card shows what was banked or lost.
- **Souls** replace scraps everywhere: +3 + floor for each floor cleared, +20 for a boss, salvage as before.
- The old cave drawing (`ui/dungeon.ts`) is gone; units, numbers and drops are placed on the grid (`core/arena.ts`).
- Sims (good, 3 runs; the bot banks when the party is under 45% HP or the bag is nearly full, and turns
  auto-salvage on), before → after: depth 10 → 6 to 7, 3 runs a night (2 banked), level 7 to 8, Souls 31 → 120 to
  143; pacing: an encounter 6 s → 10 to 11 s, a floor about 40 s, an item every 3.5 s of combat (target 3 to 5),
  a rare or better every 12 s (target 30: tuning in 1.9). Idle: 2 wipes a night, depth 2 to 3.

## 0.52.0 (2026-11-24)

- **The dungeon in the redesign's look** (V2, #67, the battle area). The walk, the fights, the curios and the loot are
  now drawn by the redesign's renderer from the game itself: the Shadow Crypt in Moonwell 32, the party of rigs
  walking in rank, the enemies in the front lane with the boss behind, HP bars, mark tags, a boss's cast as its name
  over a bar, floating numbers, loot in its rarity light with the beam, the corner with Flow in yellow, the town
  portal plate, the buffs, the curio's parchment card, and the skill bar with its two wells and the ultimate's gilded
  well (charge countdown, answer pulse, combo glow). Clicks and hovers go through the renderer's hit regions, so
  skills, the portal, the curio choices, hero portraits and the goblin work as before; tooltips too.
- Enemies without a rig on the page (bats, imps, the bosses), the curios and the goblin are the prototype's pixel
  sprites, lit and dithered like the rest, until Paweł's art. The town and the floor map are still the old drawing.
- The renderer redraws the battle area at 30 fps, about 22 ms a frame in headless Chrome (F1 shows it).
- Coach mark "Big attack incoming" points at the new skill bar. Sims unchanged (drawing only).

## 0.51.0 (2026-11-24)

The RPG on its own, part 1 (#52, steps 1.1 and 1.2).

- **Real-time combat.** Every unit attacks on its own timer: `BASE_ATTACK_SEC` (1.2) × 10 / speed, so speed 10
  attacks every 1.2 s (the old ATB took 3.3 s). Stuns and Fury count seconds (Bash stuns for 1.5 s; Fury starts after
  10 s, +3% a second). At max Flow the party attacks 25% faster (`FLOW_SPEED`).
- **Three slots per hero: two skills and the ultimate** (decisions 2026-11-20). Rally, Storm and Revive are gone. The
  third key (3, E, D) is the ultimate, charged over 20 s of combat (only during fights) and always cast by hand:
  Last Stand (6 s, nobody drops below 1 HP), Cataclysm (8x to every enemy, double on Staggered or Chilled), Miracle
  (revives everyone, full heal). 4, R and F are dark. Until the trees (#53) the ultimates need only their charge.
- **Away means no skills.** The reckless autopilot is gone (no random targets, no late heals, no faster pulls, no
  ambush); away from the game the party fights on with auto attacks only.
- **Big numbers.** Enemy HP x1.15 and attack x1.12 a floor, item attack, HP and armor x1.12 an item level,
  compounding; damage and heals show as 1.2K, 34.5K, 1.2M.
- **Debug (F1): Real life on/off** turns off her, the phone, the dog, Tiredness, Noise, Mood and the night clock, and
  the overlay shows live pacing: encounter and floor time, items and rare+ a minute of combat. `LIFE=off` does the
  same for `test/sim.ts`, which now prints `pace`.
- Saves move to `lootnight.save.v2`: old saves start fresh.
- Sims (3 runs each), before → after: good depth 5, 5, 6 → 10, 10, 10, levels 4 → 7, epics 3 → 4 to 6, 0 or 1 wipe →
  1; idle depth 2 to 3 → 4, catches 0 to 2 → 0 to 2. Pacing (good): an encounter 6 s, a floor 40 s, about 15 items
  a minute of combat. `test/autopilot.ts`, 40 s on Excel: the floor-5 and floor-10 bosses wipe 29/30 and 18/30.
  Tuning to the 1.9 targets comes with the packs (1.3).

## 0.50.0 (2026-11-24)

- **The visual redesign is handed off.** Its package is in the repo at `design/redesign/` (the mockup page's code,
  every baked image, the palettes, 168 stills, a snapshot of the specs). Issues V1 to V13 are filed (#66 to #78),
  with the redesign's notes on #52 to #57.
- **One 640 × 360 grid at whole-number scales** (V1, #66). The game now shows at ×2 (1280 × 720), ×3 (1920 × 1080),
  ×4 or ×6, whichever fits the window, counted in device pixels, and letterboxes the rest. Before, it stretched to
  any size, which smeared the pixel art at most window sizes.
- **The redesign's renderer is in the build** (V1, #66): the mockup page's own drawing code (`src/render/`) with its
  three palettes, Bayer dither, UI materials, actor pass and the four pixel fonts (Tiny5, Silkscreen Bold, Micro 5,
  Jacquarda Bastarda 9; OFL, embedded). Nothing in the game uses it yet: F1, "Redesign frame", draws the mockup's
  frame over the game (Dungeon, Battle, Map, Town, Q4), crisp at ×2 and ×3. Against still `00-default` it differs
  only where the animations stand at another moment. Next: V2 and #52 wire the RPG screens to the game.
- Cost: the build grows from 1.0 MB to 1.6 MB; the renderer draws the full frame in 50 to 70 ms and the RPG screen in
  about 22 ms in headless Chrome (2 cores), so V2 has to cache before it draws every frame.
- Tools: `test/pkcheck/` (the renderer alone against the still; top-level names declared twice),
  `test/her_native.py` and `test/her_redesign.py` (her art at game pixels, from 2026-11-20). Sims unchanged.

## 0.49.8 (2026-11-19)

- `test/her_screens.py`: every place she appears, for redrawing her (her at the door in every outfit, through the
  crack, the shower daydream, leaning in, the mornings, the caught face), plus a model sheet of every outfit and
  face drawn by the game's own code (test hook `window.__lnHer`). No game changes.

## 0.49.7 (2026-11-19)

- **Her questions lean into your face** (#65). She no longer sits on the desk over the battle area. She leans in
  from outside the right edge over the whole screen (webcam, monitor, desk; the rest dims), bent forward with her
  head tilted, her body running off the bottom right. Her line sits by her face, your three answers on the left in
  bigger buttons. Poses by sweet answers: a finger on her lips, twirling her hair, her chin on her fist. Same rules
  and timers (hotkeys still work); the toasts say "She leans in between you and the screen." and "She leaves you
  to it.". Sims unchanged (drawing only).
- **The plan: your desk and your bed swapped** (#65), so the door is right behind you, as the webcam view shows.

## 0.49.6 (2026-11-19)

- **Your room is at the end of the hallway** (#64). The crack looks straight down the hallway, so your door is at
  its end, where 0.49.5's plan had the front door. The plan is redrawn around that: the kitchen beside your room
  (its opening first on the right), the bathroom further down, the living room along the left with its opening at
  the far end next to the bedroom door. Both the kitchen and the living room still share your walls, so who hears
  you is unchanged. No front door on the sheet (nothing uses it, the crack doesn't show one).
- **His eyes match the crack.** A new sound from the bathroom or the bedroom now turns his glasses to the right
  of the webcam picture, the side the crack shows them on (they turned left). The living room stays left, the
  kitchen and the hallway right. Sims unchanged (his eyes are a tell, not a rule).

## 0.49.5 (2026-11-19)

- **The plan matches the apartment again.** The blue sheet on his wall still showed the layout from before the
  door-crack view. It is redrawn from the hallway you see through the crack: your door opens onto the hallway,
  the kitchen's open doorway is right across, the bathroom door further along, the bedroom door and the living
  room's opening at the far end; the living room shares your wall; the front door is at the near end. Numbers 1
  to 3 mark what the crack shows first, then next, then only when wide, and the text under it says who hears you
  best. The corner of the sheet in the webcam view uses the same layout (`src/ui/plan.ts`).
- `test/redesign_chunks.py`: the redesign's windows grouped by purpose (her, hints, RPG windows, night overlays,
  end of the night), with a board per group.

## 0.49.4 (2026-11-19)

Everything on the phone happens inside the phone (#63).

- Tapping the idle phone used to open a Messages card floating next to it on the desk, and texting her or asking
  the boys to raid showed a "Typing..." card on the desk (the raid's even said "Making her tea..."). Now the tap
  brings the phone into your hand at Messages, with two chats, Babe (Text her) and The Boys (3) (Raid night?).
  Tap one and the message types itself into that chat, shows Delivered, and the phone goes down.
- No call or text arrives while the phone is in your hand (it used to vanish from the desk with nothing to show a
  call).
- A button's tooltip goes away when you use it.
- `test/phonemenu.py` now checks it: Messages in the phone, typing in the chat, nothing outside the phone, nothing
  rings meanwhile. `test/rl_screens.py` captures Messages and the typing chat in the phone.

## 0.49.3 (2026-11-19)

- The phone's Messages menu (tap the idle phone: Text her, Raid night?) opened over the monitor's taskbar, and the
  taskbar hid its header and "Text her". It now sits on the desk beside the phone, below the taskbar (#63).
  New check `test/phonemenu.py`: the menu is below the taskbar and nothing covers it.
- `test/rl_screens.py`: every real-life screen (phone, dog, every pop-up) at 2x with contact sheets, for the
  redesign.

## 0.49.2 (2026-11-19)

Space didn't tilt the Goblin Fuel can (#62).

- Tilting needed the mouse button held down on the can at the same time; one click without holding left the can
  floating and Space did nothing. Now one click (anywhere in the shot) picks the can up and it follows the mouse
  from then on, and **Space tilts it wherever it is**, even before you pick it up. The Space hint shows whenever
  the can is upright, not only at his mouth.
- A focused button can no longer swallow Space (focus is cleared when the break opens).
- New check `test/goblin_space.py`: real clicks, Space away from his mouth, the can must tilt and ease back.
- Pour tuning unchanged (`test/pour.ts`: holding Space about 50%, a slow tilt about 90%).

## 0.49.1 (2026-11-19)

The Goblin Fuel break after Paweł's review (#62).

- **Drawer** shot is closer: the mouse pad sits right next to the keyboard, and the can's spot (the old green rings)
  is right of the pad. Under the desk: a power strip and cables instead of him.
- **Open** shows the whole can standing on the desk, smaller, with its branding in view; the tab is pulled on its lid.
- **Drink** is close on him, with no desk in the shot. He tips his head back, which turns his mouth up toward the can,
  and the can floats (no hand). Pour check (`test/pour.ts`): holding Space 48-50% (was 56-57%), easing off as his
  cheeks fill 80-93% (was 79-88%), a slow tilt 88-91%: a little easier, holding Space still fails.
- **Toss** has no character: the floating can, the bin and the room.
- No hands anywhere: the cursor moves the drawer, the can and the tab.
- **The can is B "Chest Burst"** (the design chat's pick): plum neck band "100% GREED", acid green, a gold burst, the
  crowned goblin bursting out of a loot chest, "Goblin FUEL" on a plum band. Drawn in vector from one painter as a
  stand-in until the pixel sprites are committed.
- Bots unchanged (the drink's look and feel only).

## 0.49.0 (2026-11-19)

The Goblin Fuel break is remade as five hands-on steps in a dark room (#61). He is the left panel's character in every
shot: dark silhouette, white glasses, drawn the same pixel way.

- **Drawer** (new, replaces the fridge, which he never had): a top-down shot of the desk's corner. Grab the handle
  and pull; it sticks, slides and thunks open. **Grab**: drag a can from the drawer onto the desk.
- **Open**: a close-up of the lid. Pull the ring up until the seal pops: PSSHHT, spray, a shake, a new pop sound.
- **Drink** is now a physics puzzle in side view: 80 drops of liquid in a see-through can. Hold the can with the
  mouse, bring it to his lips, hold Space to tilt and let go to ease back. He swallows at a steady rate; pour
  too fast and it runs down his chin or he coughs (Noise). 85% down is the full boost, 60% half of it
  (half the time, half the Tiredness drop), less is nothing. Cheeks puff as his mouth fills.
  Headless check (`test/pour.ts`): holding Space 56-57%, reacting to his cheeks 79-88%, a slow tilt 86-91%.
- **Toss** remade: rigid can physics with friction (the old one was wonky), one throw. A miss stays on the floor
  for good: it is saved, later throws land among the old cans and move them. `test/toss.ts`: 6 of 28 blind
  pulls go in; misses settle, none sink.
- New sounds: drawer slide and thunk, tab creak, pop, splash, can on desk.
- Tuning: `MONSTER_DRINK_FULL/HALF`, `MONSTER_HALF_MULT`, `MONSTER_FLUID_N`, `MONSTER_TILT_*`, `MONSTER_LIPS`,
  `MONSTER_SWALLOW`, `MONSTER_MOUTH_CAP`, `MONSTER_FLOOR_CANS_MAX`, `MONSTER_COUGH_NOISE` (the `MONSTER_GULP_*`
  values are gone).
- Bots: the sim drinks at 90% (full boost, as before), so balance is unchanged. Good bot 3 stars in 5 of 5 runs
  (one drank a can); idle bot unplugged.
- Plan: the Mini fridge upgrade in the handoff now skips the drawer step.

## 0.48.2 (2026-11-19)

The energy drink is now **Goblin Fuel** (#60: no real brands on Steam).

- Every line that said Monster says Goblin Fuel: the coach tip, the buff ("Goblin Fuel: party acts 30% faster"),
  the "of Frenzy" affix, the shrine curio's cost, the drink toast, the tiredness row, the button's label for
  screen readers. The key stays M ("Drink · M").
- The can is redrawn: acid green with a grinning goblin and "GOBLIN FUEL", in the energy-break scene and on the
  YOU card's button. The old black can with green claw marks copied a real brand's look.
- Code names (`monster.ts`, `MONSTER_*`, the save field) stay as they are, so saves and tests are untouched.
- No gameplay change.

## 0.48.1 (2026-11-19)

No more real people in the game, now that it is heading for Steam.

- The friends on the phone are Danny and Mike (were the real friends' names). Their characters keep their names
  (Magoo, Healero).
- Design bible: the personal pillar now asks for relatable jokes about a gamer's night, not jokes about one
  real friend; the eye-candy tone notes drop the one friend's personal taste (the generic look stays); the
  birthday ending is gone from the campaign plan.
- No gameplay change: bots unchanged.

## 0.48.0 (2026-11-18)

The town, second pass (#51), after Paweł's look at 0.47.

- **Square streets.** The winding streets read as messy; Ravenhold is now a grid like a SNES town: three streets
  east to west, two north to south, an avenue south from a square plaza. The portal court sits between the plaza and
  the portal.
- **Every building shows its trade**, and hangs a shop sign with its mark. The Appraiser's tower has a glowing
  crystal with circling runes, a telescope and star banners, and the appraiser works in a rune circle on the street.
  The Auction House is a columned guildhall with lots glowing on pedestals, an auctioneer and bidders with paddles.
  The Merchant has an awning, a window of bottles, a counter of goods and two stalls on the plaza. The Salvage Forge
  has its hearth open to the street, a lean-to with a scrap heap, an anvil and a smith hammering sparks. The
  Treasury is a squat vault with battlements, barred windows and guards. The Inn is half-timbered with bottle-glass
  windows and drinkers on a bench. The Library has stained glass, a clock tower and an observatory dome.
- **Plots look unbuilt.** No more scaffolding: cleared ground with stakes and string, a notice board with the
  building's mark, and its own materials as the clue (crates of books, strongboxes and a vault door, practice
  swords and a target, kegs and the tankard sign). The build window says "Empty plot, materials ready."
- **A town that's alive.** 75 to 90 people (more as the plots get built). Adventurers crowd the portal court and some walk into the vortex (a
  violet flash); townsfolk fill the plaza (a bard, kids round the fountain, people on its rim, stall customers);
  walkers on every street. The plaza and the court get the most light: fire bowls, strings of lights, torches, a
  rune ring, the fountain lit from inside.
- Lights that don't flicker are baked once per set of building levels, so the extra windows cost nothing per frame.
- UI only: bots unchanged (good: 3 stars, floor 5, never caught; idle: caught).
- Tests: `test/towninput.py` also checks the Appraiser and the Salvage Forge.

## 0.47.0 (2026-11-18)

The town remade (#50). The old city was two rows of buildings facing each other across a plaza, with the services
as buttons in the side panel: it read as a menu with pictures. Now Ravenhold is a place.

- **A jRPG town at night, seen from above.** It fills the whole battle area: stone houses under slate roofs,
  cobbled streets winding between them, a fountain on the round plaza, graves and dead trees under the ridge. Dungeon
  Portal at the top centre: a pointed arch with skulls and chains, a violet vortex turning inside, violet braziers.
  Candlelit windows, lantern posts, the forge's furnace, smoke and sparks, hooded walkers with lanterns.
- **Unbuilt buildings are construction sites** (foundation, half wall, scaffolding, a crane, stone blocks). Each
  level changes the art: the Training Grounds get barracks and a watchtower, the Inn a stable wing and a balcony, the
  Library a tower and a glowing dome, the Treasury gold trim and a gold dome.
- **The buildings are the buttons.** Names are painted on wooden signs in the scene. Hover: a soft gold halo, a hand
  cursor, the tooltip, a brighter sign. Click a service for its window, a plot for its new build window (effect now
  and next, Build / Upgrade with the cost), the portal to go down.
- **Side panel:** the SERVICES buttons are gone (each was a building on the map; the panel overflowed with them). The
  BUILD list stays, and an "Enter the dungeon · floor N" button.
- The MMO crowd with guild tags and chat bubbles is gone (the guild chat lives in the feed).
- UI only: bots unchanged (good: 3 stars, floor 5, never caught; idle: caught).
- Tests: `test/towninput.py` checks hover and click on the map (Merchant, Inn, Library, portal);
  `test/layout.py` shoots the town, hover, build window and two sets of built levels. Old screenshot scripts
  pointed at a stale repo path (fixed).

## 0.46.0 (2026-11-18)

Loot drives progress (#49, round 3). Before, a party that never equipped anything got almost as deep as one that
geared up, so loot was decoration. Now enemies outgrow a party that does not gear up, and the bag tells you what
to equip.

- **Difficulty and loot curves.** Enemies grow +60% HP / +45% attack per floor (were +25% / +24%). Items' main stats
  grow faster with item level (attack +2, HP +9, armor +1.2 per level; were +1.2, +5, +0.8). Levels give +4% HP and
  attack (were +10%); they still unlock the skills. Every normal battle drops an item (was 60%).
- **Upgrades at a glance.** A green ▲ on a bag item that would raise some hero's Power.
- **Item windows slow nothing.** The item details and the bag-full popup open over the side panel's party block (the
  bag stays clickable, the battle stays in view), with one Equip button per hero and its power change. The fight no
  longer slows to 30% and the clock no longer slows while one is open (only the floor map slows the clock now).
- Bots, before / after (24 nights each, night 1):

  | | Never equips at night | Equips upgrades as they drop |
  |---|---|---|
  | Before | floor 9.8, wipes only at boss 10 | floor 11.6, no wipes, gear = 55% of attack |
  | After | floor 5.4, wipes at boss 5 in 16 of 24 nights | floor 9.3, 4 wipes in 24 nights, gear = 62% of attack, about 30 equips |

  Four nights in a row: equipping as you go goes 9.8 → 12.1 → 13.8 → 14.2; gearing only in the city between nights
  stalls at about 10 with 0.7 wipes a night. Nobody was caught in any run; stars unchanged (3.0). The city fills
  faster with the extra drops (2+ buildings before each later night).
- Tests: the gear bot swaps junk for better drops when the bag is full; `test/balance.py` reports equips, gear share
  and wipes by floor; `test/campaign.py` takes `1500 gear`; `test/sim.ts` takes `TUNE` / `TUNE_STAT` for experiments.
  `test/autopilot.ts` gears up on the way (away at a boss still wipes 14 to 20 of 20; present survives 18 to 19 of 20).

## 0.45.0 (2026-11-18)

Monitor first (#49, round 2): the right RPG panel is gone and the whole RPG lives on a bigger monitor, with a side
panel inside the game screen. The layout is the "A1 final" board from round 1. Rules and numbers are unchanged.

- **Layout.** The webcam view and her panel are 296 px wide (was 280). The game screen is 948 x 464 (was 616 x 352):
  a 668 px battle area and a 280 px side panel. The desk is 192 px tall. All sizes are even, so a 640 x 360
  pixel-art version can scale by 2 (`src/ui/layout.ts`).
- **The battle area.** The dungeon and the city are drawn 1:1 at its bottom; a dark band above holds the dungeon's
  ceiling and the curio windows. No top bar: where you are and Flow are a quiet overlay in the top-left corner,
  and Flow glows for a second each time it passes a step of 0.5. The town portal sits under it. Buffs drop Flow,
  Zone and Tired (shown elsewhere). The skill-bar portraits lose their names; hotkeys are 10 px.
- **The side panel.** Party cards (level, power, XP line, "!" when behind; no HP), the selected hero's 3 x 2 gear
  grid and stats, the bag with the auto-salvage toggle in its header, the Treasury row (locks until built), gold,
  scraps and record. In the city: the build menu and the services (moved off the plaza), and the bag. Item details
  and the bag-full popup open next to the bag.
- **Loot pickup.** The item's name flies up from where it lay in its rarity colour (staggered when several), and its
  bag slot shines with NEW.
- **Real life.** A YOU card (Tired, Zone) with the Monster button (M): it glows only when you are tired, and turns
  into "Hide the cans" during a visit's footsteps. The feed is a card under it: newest on top, a tag per line (YOU,
  LOOT, HER, PHONE, GAME...), no tabs. Noise moved to her panel, under Goodwill. No cans, fridge or headset on the
  desk; the phone and keyboard are bigger and run off the bottom edge; the Tonight note is stuck on the monitor's
  bottom edge. The taskbar drops "bed 01:00" (the witching hour still shows).
- **Headset.** Click his head (H still works). A small headset icon beside his head, grey or cyan; hover shows a ring
  and a tip. A coach mark teaches it after the first passed visit, unless you found it first. His cups are cyan.
- **Her panel** fits four stat rows plus Noise after midnight (tighter slots). Her desk visit covers the battle
  area only; the side panel stays usable.
- Tests: new `test/layout.py` (every moment on one sheet); clips in the old screenshot scripts moved.
  `NOISE_HURRY` (70) moved into `tuning.ts`.
- Sims unchanged (UI only): good bot floor 9, 0 catches, 3 stars; idle bot caught and unplugged.

## 0.44.0 (2026-11-18)

Playtest polish: phone screens, the her panel, a quiet face-down phone and a real dungeon map.

- **Phone minigames, clean pass (#45).** Mom's replies are one per row. The lock screen shows the two newest
  banners plus "+N more", so the Face ID ring stays a full circle and "Put down" stays on screen. "Slide to
  answer" no longer hides under the knob (in your hand and on the desk). Courier and the boys: replies grow
  with their text instead of spilling out. Chats fade older messages at the top. The idle phone menu no
  longer slides under the Tonight note. New `test/phone.py` shoots every stage of every phone game.
- **Her panel keeps its layout (#46).** The last-heard line, her note, the "before" row and the stats have
  fixed slots; Patience and Goodwill no longer jump up when a row hides (a catch, a visit). A chat question
  and its three replies fit the note slot. New `test/herpanel.py` checks ten states.
- **Face-down phone is silent (#47).** No buzz, no shake, no countdown ring: an incoming call or message only
  makes a soft glow on the desk around the phone (it flares on each message, pulses during a call).
- **The dungeon map (#48).** Your whole descent on old parchment in faded ink, top to bottom: a row per level
  (five floors, the boss room at the end), rooms joined by stairs, each room showing what that floor was.
  "You are here", the checkpoint flag and your corpse are marked. The next floor is a pencil sketch; the
  choices are path cards under the map (hover one to see it on the map). Floor types are saved
  (`mapPath`), so the map keeps every night's descent. New `test/dmap.py`.
- Sims unchanged (UI only): good bot floor 10, 0 catches, 3 stars.

## 0.43.0 (2026-11-18)

The RPG plays it straight (#44): plain fantasy names and no real-life jokes in the game world, so the real-life
half carries the comedy. Names are short so they read at a glance. Mechanics and numbers are unchanged.

- **Party:** Knightenstein (knight, you), Magoo (mage) and Healero (healer). Party and guild chat use these
  names; the friends' phone calls still use Rafał and Jacek. Old saves are renamed on load.
- **Enemies:** Skeleton, Bat, Orc, Shaman (heals), Guardian (shield), Imps (swarm). New sprites.
- **Bosses:** the Ogre (SMASH), the Warlock (SUMMON / EMPOWER) and the Black Knight (EXECUTE). New sprites,
  a bit brighter so they read on the dark boss floor. The EXECUTE target moved to the hint line under the cast
  bar so the bar title fits.
- **Items:** two words, a rarity adjective and a slot noun (Iron Helm, Runed Band, Dragon Sword). An "of ..."
  suffix now appears only on special affixes, one word each (of Stealth, of Charm, of Focus, of the Wolf, of
  Midnight...). Items in old saves get new names on load.
- **Curios:** Locked chest, Sealed coffin (curse instead of a late fee), Shrine of the green flame (the offering
  still costs a real can), Potion cart. The guild bank stays.
- **World:** the town is Ravenhold, Monday's dungeon the Shadow Crypt; "Interest" is now Fury; Receipt Scraps
  are scraps; trade chat is MMO chatter.
- Later nights in the campaign plan renamed to match (Drowned Marsh ... the Lich Lord).
- Design pillar 6 and CLAUDE.md now say it: jokes in real life, the RPG straight.

## 0.42.0 (2026-11-18)

Tooltip pass (#43): every tooltip carries only what you need to decide, 2 to 6 lines instead of up to 12.

- **Hero:** name, class and the class description. Gone: the power formula, auto attack, stat line, click hint.
- **Pre-emptive actions** (towel, tea, text, raid): name, cost and one sentence on what it does.
  - "Works when / Otherwise" and the repeat rule are gone. That also fixes the towel's "Works when always".
  - A downside or condition stays when it would blindside you: the towel takes the light under the door; tea
    only works while she is in the living room or bedroom.
- **Skills:** name, hotkey and one line (a new `tip` per ability: numbers plus the one combo that matters), and
  the unlock level while locked. Gone: cooldown and Noise line, "use it when". The cooldown shows on the button.
- **Items:** name, rarity, slot and power, stats, special affix, and one line "▲ +4 power for Paweł". Gone: item
  level, sell price, the full stat comparison (still in the click panel), control hints.
- **Equipped gear, maps, the phoenix feather:** the same minus hints and prices.
- **Native hover titles** (Goodwill, the Witching Hour, the sticky note, skill buttons): one short line each.
- New `test/tooltips.py` hovers each kind and makes a sheet (`test/tips_sheet.png`). UI only, no rule changes.

## 0.41.0 (2026-11-18)

Onboarding, part 2 (#42): a player now knows what a good night is, and the core loop is coached where it
happens.

- **Tonight sticky note:**
  - A yellow Post-it on the desk, left of the monitor stand, always visible in the game and in Excel.
  - The three stars, live: "★ plug stays in", "★★ she's happy", "★★★ not caught". Each is marked ✓, ! (her
    Mood is red) or ✗ (lost for tonight).
  - Also on it: when Sleep opens (23:00+) and "deeper = better loot". Hovering it explains the stars.
  - Until now the stars only appeared on the results screen.
  - A right-panel section was tried first: there was no room, it squeezed the feed to two lines and cut off the
    party's stats.
- **Coach marks for the core loop, once per save:**
  - The first footsteps ("Press Tab now"), her first time in the doorway ("answer her in her note"), the first
    phone, the first loot ("right-click to equip") and the first boss wind-up ("hit a skill now").
  - Each one is a callout next to the thing with a ring around it. The game crawls at a quarter speed
    (`COACH_SLOW`) until you do it, the moment passes, 14 real seconds run out (`COACH_MAX_SEC`), or you close
    it with ✕.
  - A more important mark bumps a less important one (footsteps over the doorway, over the phone, over the
    wind-up, over loot), and the bumped one comes back next time.
  - Never shown over the jumpscare. Those moments' feed tips are gone; the other first-time tips stay.
- **Tests and sims:**
  - New `test/coach.py`: each mark through the game, the crawl (0.25x), clearing by doing the thing, ✕, the
    bump, and screenshots. `test/tips.ts`, `test/onboarding.py`, `test/webcam.py` and `test/sound.py` pass.
  - Sims (8 good, 6 idle): good depth 10.0, visits 5.6, 0 catches; idle caught 0.83. No rule changes.

## 0.40.0 (2026-11-17)

Balance pass, round 1 (#2). Numbers from new tools; outside playtests are next (docs/playtest.md).

- **Measured first:**
  - `test/balance.py` runs many bot nights and reports visits, how many visit types two nights show, catches,
    Noise and income against the cheapest building.
  - `test/campaign.py` runs `NIGHTS=n` campaigns in `test/sim.ts`: the save carries over, and at 20:00 the bot
    equips, salvages, sells and builds like a player.
- **What the numbers say:**
  - Visits are fine: 5.1 to 5.6 a night, and 82 to 86% of two-night pairs show 3+ types that need different
    answers. The issue's old "only 2 to 4 visits" is out of date.
  - The skill pace is fine: floor 9 to 10 by 01:00, 1.4 to 1.6 wakes a night. Decision: instant skills stay
    (dungeon.md).
  - The city was not: gold came only from selling drops, so a third of campaigns could not afford a single
    building before night 2.
- **Floor bounty:** clearing a floor pays 5 + 3 × floor gold (`FLOOR_GOLD_BASE`, `FLOOR_GOLD_PER`; about 180 a
  normal night), with a feed line.
  - Campaigns (12 × 3 nights), before → after: a building before night 2 in 8/12 → 12/12 runs; builds before
    night 2 0.8 → 1.6, before night 3 1.7 → 1.7.
  - The city grows one or two buildings a night, and a 7-night campaign does not finish it.
- **The results screen counts your bag:** "Sell and salvage your bag in the city: it pays for the Inn." It used
  to say "6 scraps short" while the bag held 50 scraps' worth.
- **F1 line:** income tonight, what the bag sells and salvages for, and the next build ("now", "with the bag",
  "short").
- **Sims:**
  - 16 good nights, before → after: depth 9.6 → 9.9, visits 5.6 → 5.1, caught 0 → 0, wipes 0.25 → 0.12,
    wakes 1.6 → 1.4, Noise 30 → 28, gold in hand at the end 162 → 364.
  - 8 idle nights: caught 0.88 → 0.62, unplugged before midnight either way.
- New `docs/playtest.md`: a one-page protocol for outside playtests against the five slice criteria.

## 0.39.0 (2026-11-17)

First-night onboarding (#28): the first night teaches by happening, no walls of text.

- **Title screen:** the eight-bullet wall is gone. Two lines of pitch (raid night, she thinks you are doing
  spreadsheets; the RPG plays itself, you listen, hide and keep everyone happy) and "turn the sound on".
- **How-to-hide card:**
  - Opens when the first night starts; the night waits until "Got it" (or Esc / Enter).
  - Four tiles: Listen, Tab to Excel, Answer her, Headset.
  - The pause menu has a "How to hide" button to reopen it.
- **First-time tips:**
  - The first time each thing happens, one line from her or the guild chat (Rafał and Jacek, your party) in
    the feed, pinned at the top for 9 s so combat lines cannot bury it.
  - Her opening line ("I'm watching my show, babe"); the plan on the wall after 40 s.
  - On events: footsteps, a pass, a catch, an end cue, a call, a message, the dog, a yawn, the headset, her
    bedtime, a peek, the first loot, the first floor choice, the shower.
  - Once per save; a new game starts them over.
- **Labelled cues on night 1:** besides the hallway cue of each visit, her note now names the cue that ends each
  activity ("The kettle clicked off. Tea, then maybe a snack run."). The kettle's end cue is heard as
  "KETTLE CLICK", so the last-heard line tells it apart from the boiling.
- **Tests and sims:**
  - New `test/tips.ts`: the card holds the night, tips once and pinned, kept in the save, reset by a new game.
    Passes.
  - New `test/onboarding.py`: the title, the card, the pause button, Esc, the pinned tip, the end-cue label.
    Passes.
  - The headless tests that run the game loop now close the card like a player would. While fixing that, a
    broken insert had disabled the autopilot's and alt-tab's dungeon start for a moment; it was caught and
    both run as before.
  - Sims (4 good, 4 idle): good depth 9.8, visits 6.0, 0 catches; idle caught 1.0. No rule changes.

## 0.38.0 (2026-11-17)

The webcam view's frame (#41).

- The door is centred in the frame again, lined up with him below it (it had moved right in 0.35 to make room
  for the plan).
- The plan on the wall shows only partly: the corner of the blue sheet comes in from the left edge, with tape on
  its corners and a small "plan" label. That corner is the click area; clicking it still opens the full plan.
- The shower daydream bubble follows the door to the middle.
- `test/webcam.py` (the plan opens and every way to close it works) and `test/peek.py` pass. UI only.

## 0.37.0 (2026-11-17)

Him, redesigned (#40): a centred silhouette with screen-lit glasses, in a dark room.

- **Centred:** at the bottom of the webcam view, as a bust; his hair stays just below the light gap, so he
  still never covers the doorway, the crack, the gap or her toes.
- **A silhouette:**
  - Near black with a grey rim and a soft backlight. His glasses catch the screen and shine white, with a
    bloom in the screen's colour (cool for the game, green-white for Excel).
  - No eyes, no mouth by default: mysterious and stoic.
- **The comedy is in the emotes**, which only come when something embarrassing happens:
  - She walks in: a wobbly mouth and a sweat drop.
  - Caught: popping eyes, mouth wide open, sweat everywhere.
  - Cuddle ask: fogged pink glasses, blush lines, steam.
  - A big drop: a wide, slightly evil grin with a glint.
  - The yawn.
  - Nodding off: the glasses slide down his nose.
- **Stoic states:**
  - Full Zone: hands steepled in front of his face, a glint.
  - A pass: a small exhale.
  - A sound: his head and glasses turn toward it.
  - Tired: the glasses dim.
- **The room:**
  - Black and grey walls, floor and door (no brown); a steel handle.
  - The left panel's background is dark grey too.
  - Her world (the light under the door, the hallway in the crack, her) is the only warm colour.
- Small fixes:
  - The peek hint sits on the door now, not on him, and hides during his shower daydream.
  - The daydream bubble rises from his new head position.
- `test/him.py` re-cropped; `test/webcam.py` passes. UI only, no rule changes.

## 0.36.0 (2026-11-17)

Left panel rework, part 3: his face reacts and shows his state (#37, #38). The rework is done; the poker face
(#39) stays an idea for the arc.

- **Reactions (#37), automatic:**
  - She comes in: he freezes, guilty smile and a drop of sweat, eyes on her.
  - Pass: relief, which lingers for 2 s after she leaves.
  - Caught: panic, before the jumpscare.
  - Cuddle ask, her lean visit, good night: a blush.
  - Chat answers on his face: good is a grin, meh is flat, rude is a frown.
  - An epic or better drop: he grins for 2.5 s (`HIS_GRIN_RARITY`, `HIS_GRIN_SEC`; kept in `n.grin` for the
    poker face, #39).
  - A new sound of her: his eyes flick to its side (`ROOM_LOOK` in `src/data/apartment.ts`). With the headset
    on he does not react.
- **Status (#38):**
  - Tired: heavy eyelids, and he yawns with the yawn.
  - Microsleep: he nods off (eyes shut, head drops, "z").
  - Full Zone: a focused look and a purple glow.
  - Monster: jittery.
  - The headset is on his head while worn.
- Rules in the new `src/systems/him.ts` (`updateHim` in the loop, `hisLook`); art layers in `src/ui/him.ts`.
- **Tests and sims:**
  - New `test/him.py`: every expression, the eye flicks, the headset (`test/him_sheet.png`).
  - `test/webcam.py`, `test/peek.py`, `test/sound.py` pass.
  - Sims (3 good, 3 idle): good depth 9.7, 0 catches; idle caught 0.7. No rule changes (the grin has no
    effect yet).

## 0.35.0 (2026-11-17)

Left panel rework, part 2: the blueprint panel is gone; the left panel is the webcam view of him (#36) with the
plan taped on the wall (#35).

- **The webcam view (#36):** the left panel is what the webcam on top of his monitor sees: him low on the left
  in a gaming chair, facing the camera, your door behind him at its old size, the floor running toward the
  camera. A small webcam sits on the monitor bezel. He overlaps only the door frame, never the doorway, the
  crack, the light gap or her toes. While peeking he turns around (the back of his head). The headset shows on
  his head while worn. New art: `src/ui/him.ts` (one head pose, expression and gear layers ready for #37,
  #38).
- **The plan on the wall (#35):** the blueprint is a taped sheet left of the door. Click it to open it large
  over the panel (the plan, the line of sight, a line on which rooms are next to yours), with the game still
  running; close with ✕, Esc or a click outside.
- **The shower panel became his daydream:** it used to sit over the map; now a thought bubble rises from his
  head with the frosted cabin (same rules: headset off, no visit, not peeking).
- **The space under the view:**
  - The last-heard line hides while she stands in the doorway.
  - The "before" row hides during a visit; every action said "too late" then.
  - So the tallest note (a chat question with three answers) fits without pushing the stats off.
  - The headset line is shorter, and her note under the headset reads "In the zone. She could be anywhere."
- **Tests and sims:**
  - New `test/webcam.py`: screenshots of idle, peeking, her in the doorway, a pass, the headset, the shower
    daydream, her toes and a chat; checks that the plan opens and that ✕, Esc (without pausing) and a click
    outside each close it.
  - `test/peek.py` and `test/sound.py` pass.
  - Sims (3 good, 3 idle): good depth 8.3, 0 catches; idle caught 0.7. Rules unchanged, UI only.

## 0.34.0 (2026-11-17)

Left panel rework, part 1: two of the blueprint's jobs move out (#33, #34). The rework replaces the blueprint
panel with a webcam view of him (#35 to #38, next); it comes before onboarding (#28).

- **Last heard (#33):** one line between the map and the her-note: "♫ KETTLE · kitchen · 12 s ago",
  "♫ STEPS · hallway · now", "♫ ZZZ · bedroom". After `APT_STALE_SEC` it dims behind a "?" (her phone is
  silent). Headset on: "Headset on. You hear nothing. (H)". The data was tracked all along but nothing drew it;
  her.md claimed the blueprint did. It replaces the map's footer line.
- **Peek through the crack (#34), replaces the pink cloud:**
  - Behind your door is now one fixed picture of the hallway, laid out like the blueprint. The crack opens from
    the door's right edge: the kitchen right across shows first, then the bathroom door, then the far end
    (bedroom door, living-room opening).
  - Hold the door: a narrow crack in 0.5 s, then it creeps wider over 7 s (`PEEK_CRACK_MIN` 0.15,
    `PEEK_CRACK_MAX` 0.66 of the door, `PEEK_CREEP_SEC`). The old fixed 0.34 is gone from door.ts.
  - Her tells: her at the kitchen counter from behind with kettle steam; the bathroom light strip; steam and a
    frosted shape in the bathroom door's glass; blue phone glow on the far ceiling; the far door ajar and dark
    when she sleeps; TV flicker and her bare feet on the sofa armrest; her head to toe in the hallway.
  - Detection is the same rule (`PEEK_SEEN` times how open the door is), so a narrow crack is safer now:
    noticed from the hallway in about 2.5 s; the living room comes into view at 6.4 s and she notices at 8.7 s.
  - Removed: the cloud, `peekReveal`, `peekOff`, `PEEK_REVEAL_SEC`, `PEEK_FORGET_SEC`.
  - New art: her from behind (`drawHerBack`).
- The blueprint shrinks to 168 px so the panel still fits; it moves onto the wall with the webcam view (#35).
- **Tests:**
  - `test/peek.py` is rewritten: it screenshots every row of the table at its crack width, plus each wide open
    (`test/peek_sheet.png`).
  - New `test/peekcrack.ts`: the crack timing and who can see you. Passes.
  - Sims (4 good, 4 idle): good depth 9.8, visits 6.0, 0 catches; idle caught 0.5. Unchanged, since the bots
    never peek.

## 0.33.0 (2026-11-17)

Real audio for her cues and audio-first loot (#13). Music moved to #32.

- **Her sounds are recordings and models now, not beeps:**
  - Wooden-floor steps (soft ones when she moves between rooms), the door latch, the door opening and closing
    behind her when she leaves.
  - **Continuous loops while she is at it:** a TV show with two people talking and a laugh track now and then,
    a kettle that gets louder towards the boil, the shower. Each loop stops when its end cue takes over.
  - **End cues:**
    - TV: credits music.
    - Tea: the boil peaks and the switch clicks off.
    - Toilet: the flush, then the tap and a squeak.
    - Shower: the hair dryer.
    - Phone: a muffled "ok, bye, love you".
  - **Visit cues:** plates clink on a snack run; she hums on her way to a chat.
  - **Distance:** her sounds now get quieter and more muffled the further away she is (`APT_ROOM_GAIN`,
    `APT_ROOM_LOWPASS`). The bedroom is faint, the living room is right through the wall. Before this, every
    room sounded the same. The headset still muffles all of it (`HEADSET_APT_LOWPASS`).
- **Audio-first loot (synergy.md):** each of these has its own sound and a Feed line, so you know what happened
  while Excel covers the screen:
  - **Legendary:** a fanfare with drums. The other rarities are a ladder of bell pings.
  - **Full bag:** a thump and "nuh-uh", plus a new Feed line.
  - **Goblin:** it giggles over jingling coins; caught, it squeals; escaped, it taunts and its coins fade away.
  - **Downed hero:** a body thud and three sad notes.
  - **Boss enrage:** a roar. It used to share the sting with getting caught; the sting is hers alone now.
  - **Party wipe:** wah wah wah waaah, then he slams the desk.
- **The desk:**
  - A phone that rattles on wood, the Monster can's crack and fizz, gulps, a fridge (it used to be the room
    door), cans clanking in the bin, keyboard clicks and a real-sounding dog.
- **How the sounds are made (`tools/sfx/`):**
  - Kenney CC0 recordings (steps, doors, latch, creaks, plates, tins, coins, impacts; thanks, kenney.nl) plus seeded Python synthesis
    for everything with no free recording (TV voices, laugh track, credits, kettle, shower, dryer, flush, tap,
    her voice, phone, can, dog, the RPG cues).
  - 72 MP3 files, inlined into the single-file build: 361 KB → 928 KB (482 KB gzipped).
  - Your own recordings go in `src/assets/sfx/own/` and replace a cue by name. The F1 debug panel has a sound
    board to audition every cue.
- **Fix:** a mouse-up on the title screen threw two errors (no night yet).
- **Tests:**
  - New `test/sound.py`: in Chrome, all 72 files decode; the loop points are exact; the TV, kettle and shower
    follow her activity and stop at the end cue and on a visit; the headset muffles them without stopping them.
  - Sims unchanged (12 good runs each, v0.32.0 → v0.33.0): depth 9.4 → 9.6, visits 5.4 → 5.3, 0 catches,
    wakes 1.7 → 1.9, all within noise.
  - Idle (6 runs): caught 0.8 → 0.5, visits 2.7 → 3.2.
  - All headless tests pass.

## 0.32.0 (2026-11-17)

Eye-candy (#22), the three small moments.

- **Shower panel:** while she showers (and you can hear it), the apartment map becomes a frosted glass cabin with
  her blurred silhouette, water, steam and drips. The fog thickens; at the hair dryer the water stops and the
  glass clears bottom-up for a few seconds, then it is the map again.
- **Hoodie walk-by:** green Mood at bedtime, she stops at your door in your dark gaming hoodie, sleeves over her
  hands: "Night, babe." Mood −5, no check, once a night. New outfit: the big gaming hoodie.
- **Morning vignette by how the night ended:** green, hugging your pillow; yellow, back turned with her phone
  still lit; red, asleep on the couch in the TV light; unplugged, an empty bed and a note.
- `test/walkby.ts`: 5 checks pass. Sims (8 good runs): depth 9.4, visits 5.4 (the good-night visit counts),
  0 catches.
- Still planned in #22 for later nights: "How do I look?" (#12) and "Wanna join?" (night 5, #3).

## 0.31.0 (2026-11-17)

Synergy, part 3 of 3 (#29, done): the Witching Hour.

- From 01:00: the clock turns purple, the dungeon fog violet. Every drop has a 35% chance to shift up one
  rarity (the drop line says so). Insomniac affixes roll only then: of the Night Shift (attack after 01:00),
  of Red Eyes (crit at Tired 70+), of the Second Wind (max HP after 01:00), of the Dawn Chaser (luck after
  03:00).
- Staying up is a greed choice now (6 good-bot nights each): bed at 01:00, 4.8 epic+ drops, 1.5 wakes, sleep
  debt 1.3; bed at 02:00, 6.7 epic+, 5.5 wakes, sleep debt 7.0.
- `test/witching.ts`: 5 checks pass. The synergy audit has no dead ends left among the slice systems.
- Not built from #29's list, on purpose: Alibi stacks (cut with Looks busy in 0.20); Fed (needs the dinner
  shout, #23); Hug and Help me Goodwill (#12).

## 0.30.0 (2026-11-17)

Synergy, part 2 of 3 (#29): Goodwill.

- **Goodwill**, a 0-100 bank of good moments with her, on the door panel (Patience and Caught now share one
  line above it). Earned: a good cuddle +20, sweet answers on the desk +20, a good chat +8, her bedtime text
  answered +5, a lean visit +3. Every catch costs 15. Half carries over to the next night.
- **Forgiveness** (automatic at 60, once a night, spends 60): a catch does not count and she lets it go.
- **Raid night?** on the phone (40 Goodwill): no visits for 150 s, and Noise does not end this calm: she knows.
  No diminishing returns, no suspicion. Not after midnight.
- `test/goodwill.ts`: 9 checks pass. Sims (8 good runs): depth 9.8, visits 5.0, wakes 2.1, 0 catches.

## 0.29.0 (2026-11-17)

Synergy, part 1 of 3 (#29): cross-layer echoes and payouts.

- **RPG → life:** a legendary makes him yell "LET'S GOOOO" (Noise +15, +5 into the headset mic; she asks "what
  was that??" if she can hear). A boss below 25% HP is ENRAGED: Flow builds x1.5 for the fight, and alt-tabbing
  out of it resets Flow. A wipe makes him slam the desk (Noise +10) and the dog comes over.
- **Life → RPG:** a good cuddle gives **Loved** (+15% damage, +10% crit for the next fight). Tired 70+ makes
  the party **Drowsy**: 10% of hero hits miss ("zzz"). Every catch now brings Guilt, not only the second.
- **The dog pays:** petting him mostly on his favourite spot gives **Good Boy** (loot goblins x2 for 60 s).
  Cables back in within 6 s restore your Flow.
- Party buffs can last "the next fight" (Loved) and add crit. New buff icons: Loved, Good Boy.
- `test/echoes.ts`: 14 checks pass. Sims (10 good runs): depth 9.9, visits 4.7, wakes 2.1, 0 catches,
  average Noise 34 (28 in 0.28: the yells and desk slams). Not tuned yet; the balance pass (#2) owns it.

## 0.28.0 (2026-11-17)

- **Two new calls** (#23), both short dialogues on the phone:
  - **Courier** (until 22:00, at most 2 a night): talk him into leaving the parcel with a neighbour (two
    steps, three replies each, one wrong word and he leaves). The parcel is a rare-or-better item in your
    bag. Ignored or declined: the parcel is lost, nothing else.
  - **The Boys** (group call, at most 3 a night): they are on speaker, Noise every second the call is open.
    Decline them politely twice for a **Raid buff** (party +20% damage, +10% speed, 30 s); a rude reply makes
    them louder, two and they hang up. Ignored: Discord rings on the PC at full volume (Noise +30). Declined:
    group chat spam (Noise +15). With the headset on it all goes into your ears: no Noise.
- Interrupts are now weighted (Mom 3, boss 3, courier 2, the boys 2) with per-night caps. Calls share the
  ringing, decline and face-down rules Mom had. F1: Courier and Boys buttons.
- Party buffs are one list now (curio buffs, the raid buff), each with its own icon and duration, and they
  count down in town too.
- `test/calls.ts`: 14 checks pass. Sims (10 good runs): depth 9.5, visits 5.0, wakes 1.7, 0 catches; the bot
  answers both calls (2 couriers and 3 group calls a night). Idle still unplugged and caught.

## 0.27.0 (2026-11-17)

- **Pre-emptive actions** (#19): verbs used before she comes, to shape her next visit. The framework: hands
  busy or away from the desk (empty chair, reckless autopilot, a visit then sees whatever is on screen), a
  hidden condition on where she is (wrong = backfire), half effect the 2nd time a night, suspicion on the 3rd
  (her next visit is a check). A calm (no visits) ends if you get loud. Debug: F1 → Calm +30s.
  - **Text her** (tap the idle phone, 3 s): her next visit waits 40 s, Mood -5, and her reply tells you what
    she is doing. On her way somewhere: she comes to chat. Shower: chat after.
  - **Make her tea** (door panel, 15 s away): Mood -15, 60 s calm; watching TV she asks you to stay for one
    episode (60 s more away, 120 s calm). Kitchen: a long hug. Hallway: she glances at your screen.
  - **Towel under the door** (door panel, toggle): your Noise reaches her 40% quieter, she gets up 30% less
    often; you lose the light under the door and her steps are half as loud, and she asks about it every visit.
- Tea calm cut from the plan's 2 min to 60 s and the episode's 4 min to 120 s: at the planned numbers a bot
  using tea and the episode twice a night got 0 to 1 visits.
- Sims, 10 good runs each: no actions depth 9.7, visits 5.1, wakes 2.1 (batch-to-batch range 3.6 to 5.1);
  tea and episode twice a night, 1.0 visits, depth 5.4, 0.7 wipes; tea but declining the episode, 3.3 visits,
  depth 8.8. `test/preemptive.ts`: 21 checks pass. Idle still unplugged.

## 0.26.0 (2026-11-17)

- **Curios in the corridor** (#30), the RPG's third verb. On battle floors, 1 or 2 walks stop at a curio with
  two choices, each costing something from real life: locked strongbox (pick 8 s quiet / smash, Noise +25),
  overdue mailbox (gold, a rare or a late fee), energy-drink shrine (offer a real can from the desk for a big
  buff / pray, coin flip), snoring troll (sneak 6 s on the RPG screen, alt-tab wakes him / fight a mini-boss),
  guild bank vault (a free rare; Rafał reads the log later and sulks), vending machine (pay gold / kick it).
  The party waits 7 s, then walks past; ✕ leaves. Away, the party does the loud thing half the time.
- New buffs on the monitor: Monster blessing, Small blessing, Late fee, Rafał sulks.
- Sims, 10 good runs (quiet choices): depth 9.6, 0 catches, visits 4.6, wakes 1.1, Noise 27 (0.25: 5.0, 2.2,
  29). Always the loud choice: visits 5.8, wakes 3.1, Noise 44. Idle still unplugged and caught.

## 0.25.0 (2026-11-17)

RPG depth, part 3 of 3 (#27, done).

- **Special affixes**, at most one per item, named by its suffix:
  - Real-life (epic, legendary): of Peace (hear her steps through the headset), of Quick Fingers (alt-tab 30%
    faster), of Five More Minutes (Tiredness 20% slower), of Infinite Excuses (once a night a catch becomes a
    pass), of the Night Owl (Noise wakes her 30% slower), of Many Cans (cans hide themselves on a Snack run).
  - Cross-system (rare and up), a stat while something in real life is true: Headset Hero (crit, headset on),
    Caffeine (speed, Monster), Library Voice (attack, Noise under 30), Sweet Talker (attack, Mood green),
    Good Boy (luck for 60 s after petting the dog), Spreadsheet Warrior (3 gold per kill on Excel).
  - Roll rates: rares 30% cross; epics 35% real-life, 45% cross; every legendary has one. Hidden until
    identified. Pink and teal tooltip lines; cross-system lines say Active or Inactive.
- Random name suffixes that now are real affixes (Five More Minutes, Night Owl, Infinite Excuses) left the
  random pool, so a name never promises an effect it does not have.
- `test/affixes.ts`: roll rates and that the effects switch on. Sims unchanged (the bot does not equip):
  8 good runs depth 9.6, 0 catches, visits 5.0, wakes 2.2. Alt-tab test 200/200 both ways.

## 0.24.0 (2026-11-17)

RPG depth, part 2 of 3 (#27).

- **Three enemies that each ask for a different answer**: The Auditor (floor 2+) heals his friends; Frost now
  goes for a healer first. Tax Shelter (3+) takes 25% damage until a Bash breaks its shield; Bash now goes for
  a shield before the front enemy. Junk Mail (4+) is a swarm of 5 envelopes: one per single hit, all of them
  per Fire. The first meeting with each shows a line on what it wants.
- **A boss per checkpoint floor**: 5 the Bailiff (FINAL NOTICE, as before), 10 the Loan Shark (a loan every 3rd
  action brings a friend; a friend still standing is refinanced: full HP, harder hits), 15 the Landlord (a
  deposit shield Bash breaks; EVICTION on the most hurt hero, 90% of their HP; Taunt or Ward). Then around
  again. Cast bar text and red answer pulses per boss; the node map names the boss.
- When a boss dies, the enemies still standing run.
- **Two maps**: Cursed Floor (heals do half, every drop one rarity better, violet fog) and Goblin Den (a goblin
  after every battle, catching one is loud).
- Node map: names under the nodes, descriptions on hover, so six paths fit. Fixed: the Treasure Vault said 6
  items, it drops 5.
- Autopilot test (lowest party HP, careful / spam, 10 to 12 trials): floor-5 Bailiff 69% / 67%; floor-10 Loan
  Shark 52% / 62%, 1 to 3 wipes in 12 (was the Bailiff: 62% / 56%, 0 wipes); floor-15 Landlord 60% / 55%;
  40 s away wipes on all three. Normal floor 8, 40 s away: 4/12 wipes, 22% HP (was 2/15).
- Sims, 20 good runs averaged: depth 9.5-9.7, 0 catches, visits 5.2 (0.23: 3.9-4.7), wakes 2.5-2.9 (1.7-1.9),
  average Noise 32 (28). Battle Noise is unchanged; the bot reaches the floor-10 boss at bedtime and its longer
  fight runs into the sleep phase (night ends about 01:35, was 01:07). Left for the balance pass (#2).

## 0.23.0 (2026-11-17)

RPG depth, part 1 of 3 (#27).

- **Third skill per hero**: Rally (knight, key 3: every hero acts now, +25% damage for 6 s), Storm (mage, E:
  6 bolts at random enemies), Revive (healer, D: a downed hero back at 50%, otherwise a 50% heal on the most
  hurt). Unlocks moved to levels 1 / 3 / 5, so one night reaches the whole kit (level 3 before the first boss).
  Ultimates stay locked as "later nights".
- **Ability marks**: Bash Staggers (Fire x2), Frost Chills (Bash shatters x2.5), the healer's Smite Judges
  (skill hits on it heal), Taunt marks enemies Taunted (with Ward up, half their hits bounce back). Tags above
  the enemies' HP bars; a skill that would cash in a mark glows gold on the bar with a badge (x2, x2.5, ↩).
  Tooltips colour the mark words.
- Judged pays off only on skill hits. Healing off auto attacks made 40 s on Excel safe (floor 8: 0 wipes and
  44% HP), which undid the reckless autopilot.
- Noise per cast 4 → 3.5; Storm and Rally count as one noisy moment. The Bailiff 1100 → 1700 HP.
- Sims, 10 good runs averaged (before → after): depth 9.6 → 9.6, visits 4.5 → 3.8, wakes 2.0 → 1.3, average
  Noise 26 → 26, 0 catches. Idle still unplugged and caught.
- Autopilot test, lowest party HP (before → after): floor-5 boss smart 67% → 69%, spam 72% → 66%, fight
  33-37 s → 44-56 s; floor-10 boss smart 5/15 wipes, 22% → 0 wipes, 62%; spam 3/15, 43% → 0, 56%;
  40 s away still wipes on every boss; normal floor 8 away 2/15 wipes, 18% → 2/15, 22%.

## 0.22.0 (2026-11-17)

- **Her activity predicts the next visit type** (#18). The type now depends on what she was doing: TV → Chat
  or Cuddle, tea → Snack run, bathroom or phone → Peek, shower → Cuddle or Peek. 25% of the time it ignores
  that (`VISIT_RANDOM`), and Cuddle is still only drawn while she is green. Replaces the shuffled deck
  (`VISIT_DECK` is gone). `test/predict.ts` prints the odds.
- **Activity end cues**: 3.5 s before she moves, each activity gets its own sound: TV credits, kettle whistle
  and click, running tap, hair dryer, the phone goodbye jingle. The phone used to be silent, so it was the one
  activity you could not follow. Cues come from her room, so distance and the headset mute them.
- Sims (2 good, 1 idle): good bot 3 stars, floor 9-10, 0 catches, 0 wipes; idle still caught and unplugged.
  Alt-tab test 200/200 both ways; noise test passes. No balance numbers moved.

## 0.21.0 (2026-11-16)

- **Power level** (#31). Every item has a power (item level × rarity, the scale that sets its stats); a hero's
  Power (◆) is the average of their 6 slots, empty = 0. Shown on the portraits next to the level, in the equip
  window, on every slot and bag item, and in tooltips as the change for the selected hero ("◆ Power 3 → 33").
  A hero under 85% of the party's best gets a pulsing red "!" on the portrait.
- **Rebuilt equip window**: Power in the title, power per slot, and a stat block (HP, ATK, ARM, SPD, CRIT,
  LUCK) with the gear share in green. Bag slots show item power instead of sell value (value is in the tooltip).
- Feed and doll slightly shorter to fit. No balance change.

## 0.20.0 (2026-11-16)

- **Looks busy is gone.** Excel on screen when she looks is a pass. The meter made players fill a bar they
  did not watch, and it caught players who switched in time (the alt-tab lag ate the time Excel needed to fill
  it). The reckless autopilot now carries the cost of hiding. The Excel Tetris stays, optional, for overtime gold.
- The boss's message no longer pays Looks busy: answering it pays a 40 gold overtime bonus and keeps him quiet
  for 150 s; flipping the phone on him makes him ping again in 20-30 s.
- Removed: the Looks busy rows (YOU box, her stats), Busy in Excel's status bar (now the night's overtime pay),
  the Busy 100 debug button, the Alibi stacks plan.
- Sims (4 good, 2 idle): good bot 3 stars, floor 5-10, 0-1 wipes, **0 catches** (was caught in about 1 night in 3);
  idle still caught and unplugged. Alt-tab test unchanged (200/200 both ways).
- Designed: curios in the corridor as the RPG's third verb (#30, `dungeon.md`), slotted after RPG depth.

## 0.19.0 (2026-11-16)

- **Skill tooltips.** Hover a skill: what it does with this hero's real numbers, cooldown, Noise, and when to use
  it; locked skills show their unlock level. Hover a portrait: the hero's role and auto attack. Replaces the
  browser's slow native title, which often did not show at all because the bar redraws every frame.
- During a boss wind-up, the answering skills (Taunt, Ward, Bash unless braced) pulse red.
- Skill numbers moved from the battle code into `src/data/heroes.ts` (one source for effect and tooltip).
  No balance change.

## 0.18.0 (2026-11-16)

- **Bosses make you sweat** (#2). The Bailiff now winds up FINAL NOTICE every 2nd action: a boss cast bar at
  the top of the screen and a rising rumble you can hear from Excel, then 60% max HP to every hero. Answers:
  Bash interrupts (after which he is braced and the next one cannot be interrupted), Ward halves it, Taunt pulls
  it onto the knight. Bailiff 850/24 → 1100/28.
- `test/autopilot.ts` now runs three players per fight and reports the lowest party HP during it (the old
  end-of-fight HP hid the danger: a boss kill levels the party up and heals it). Floor-10 boss, skills on
  cooldown: lowest HP 58% → 49%, close calls appear, no wipes. Floor-5 boss: 76-84% → 66-70%. Away: always wipes.
- Sims (4 good, 2 idle): good bot 3 stars, floor 5-12, 0-1 wipes; idle unchanged. Alt-tab test unchanged.
- Slice criterion changed: 3 visit types over two nights, not one; few visits per night is intended.

## 0.17.0 (2026-11-16)

- **Three new visit types** (#12, Monday set). Each wants a different answer:
  - **Snack run** (plates clinking): she never looks at the screen; she checks the desk for Monster cans.
    Click the cans during the footsteps to hide them, then take the plate (party +20% HP). Cans in sight: one
    is confiscated.
  - **Chat** (humming): Excel up and headset off, then 3 quick questions while you stay on Excel (and the
    reckless autopilot runs).
  - **Cuddle** (slow slippers, only when she is happy): "Come here" starts a cuddle minigame (follow her breathing
    around a heart, slowly); "One sec, babe" costs Mood. The party keeps the safe autopilot while you cuddle.
- Visit types come from a shuffled deck (Peek x2, Snack, Chat, Cuddle), so a short night still shows variety.
- First night: the her-note names each hallway cue. Plate prop and new faces at the door. New sounds: plates,
  humming, slower slipper steps.
- Debug panel: spawn a Snack, Chat or Cuddle visit. New `test/visits.py` screenshots. `test/alttab.ts` now forces Peeks.
- Sims (4 good, 2 idle): good bot 2-3 stars, floor 5-10, 0-1 wipes, 0-2 catches, 1-5 visits covering all types;
  idle still unplugged. Finding for #2: a Peek can catch a player who switched on the earliest cue if Looks
  busy started low (the lag eats the Excel time); and nights only get 2 to 4 visits before bed.

## 0.16.0 (2026-11-16)

- **Noise by distance and masking** (#17). Your Noise reaches her x2 from the living room, kitchen and hallway,
  x1 from the bathroom, x0.5 from the bedroom; the TV masks a further half and the shower masks it all.
  Heard Noise drives her chance to come to your door and makes her finish activities early. Never shown.
  Not applied while she sleeps (the bed phase keeps its own tuning).
- New `test/noise.ts`: boss kill during her shower 35% → 35% door chance; while she makes tea next door 35% → 85%.
- Sims (4 good, 2 idle): good bot 3 stars, floor 10, 0-1 wipes, 1-8 visits (high variance; the bot does not use
  her location yet). Idle unchanged. Alt-tab test unchanged.
- Removed the unused `VISIT_NOISE_SPEEDUP` constant.

## 0.15.0 (2026-11-16)

- **Reckless autopilot** (#15). Leaving the game is now dangerous: while you are on Excel, mid-switch, in a
  minigame or have the cables out, nobody holds aggro, the healer waits until 35%, the party pulls without
  resting and careless pulls give the enemies the first hit. Party chat complains in the Feed, and the
  Loot Night taskbar button flashes orange when the party is in trouble. Forced situations (her on your desk,
  the monitor she turned off) keep the old safe autopilot.
- The Bailiff is stronger (700 HP / 16 atk → 850 / 24): a floor-5 boss never threatened an absent player.
- New `test/autopilot.ts`. 40 s away, 20 trials each: boss floor 5 wipes 0 → 16, boss floor 10 3 → 20,
  normal floor 3 stays 0 (party HP 75% → 65%), normal floor 8 1 → 2 (53% → 32%).
- Sims (3 good, 2 idle runs): good bot before: 2-3 stars, floor 10, 0 wipes. After: 3 stars, floor 9-10,
  0-1 wipes per night (it hides on Excel mid-fight and now pays for it). Idle unchanged (unplugged, floor 3).
  Alt-tab test unchanged (200/200 both ways).
- Option A for the Raid pass written into `preemptive.md` (Goodwill only pays for the Raid pass; 2.5 real min).
- Test hook `window.__lootnight` for Playwright scripts.

## 0.14.1 (2026-11-16)

- **Design bible moved into the repo** as `docs/design/`, one file per system, rewritten to describe the
  current build (Now / Decisions / Planned). The old claude.ai doc had 13 appended playtest rounds on top of
  outdated sections. Unbuilt designs (campaign, synergy pass) are kept as clearly marked plans. Fixes #1.
- New backlog issues for designed-but-unbuilt parts: more visits and interrupts (#12), real audio (#13),
  synergy pass (#14).
- Code comments point to the new bible files. No gameplay change.
- Recovered the unbuilt prompts from the "Apartment map and switch costs" chat into the bible and backlog:
  reckless autopilot (#15), alt-tab crash (#16), Noise by distance (#17), activity predicts visit type (#18),
  pre-emptive actions (#19, #20, `preemptive.md`), wandering merchant (#21), eye-candy moments (#22,
  `eye-candy.md`), plus idea issues #23 to #25. #12 is now visit types only.
- Decisions: no wandering merchant (#21 closed), Doorframe visit cut, alt-tab crash parked as an idea (#16):
  lag plus reckless autopilot should be enough.
- Synergy pass split: slice set (#29, plus marks/affixes in #27, audio cues in #13, upgrade-per-night in #2)
  and arc set (#14). Audit table of what feeds what added to `synergy.md`. Raid pass becomes a pre-emptive action.
- `ROADMAP.md`: Monday slice first (with done criteria), then a longer arc with an ending and endless free play,
  final sprites after the slice. New issues: art style sheet (#26), RPG depth (#27), onboarding (#28).

## 0.14.0 (2026-11-16)

- **Alt-tab lag.** Every switch between the game and Excel takes a random 1.0–2.5 s (`ALT_TAB_LAG_SEC`) and plays an
  old-Windows fullscreen mode switch: frozen tearing frame, teal desktop with the window shrinking and smearing,
  black mode change with a monitor OSD, blocky arrival. No input during it; she sees the screen you switched *from*.
  Door-handle stage shortened to 0.9 s so a handle-cue switch always fails and a hallway-cue switch always passes
  (`test/alttab.ts`: 200/200 each).
- Phone leaves the desk while it is in your hand.
- Version number on the title screen; title help text updated for alt-tab and the Monster break.
- Repository created; mockups moved to `design/mockups/`.

## 0.13 (2026-11-15) — round 13

- Skills cast instantly on click/key, no global cooldown. Auto attack has no button; keys start at 1 / Q / A.
- Grey circle with red X on every minigame window.
- Desk phone shows the full iOS incoming-call screen; tap red declines at once, tap elsewhere picks up.
- Loot drops where each enemy died, bounces, shines more; party walks faster while loot is on the floor.
- Monster-scene guy redrawn (fringe, back spikes, headset round the neck).
- Balance: bot depth by bedtime rose from 5–7 to ~10 floors with instant skills.

## 0.12 — round 12

- Phone is iOS throughout (in hand: iPhone proportions; lock screen, Face ID, incoming call, in-call, iMessage threads).
- Messages arrive in bursts of 1–3, one short buzz + one lock-screen banner each; calls keep the long buzz.
- Every phone screen can be left (Put down, Decline, end call, back chevron, home bar).
- WoW-style buff/debuff squares top-right of the game screen with timers.
- Right panel order: You, Feed, run progress, Party, Bag.

## 0.11 — round 11

- Dungeon as a dark 2.5D cave diorama: torch light travels with the party, fog at the far end, foreground parallax.
- Camera acts: dolly on walk, push-in on fights, pull-back on heavy hits, shake on crits, slow zoom on legendaries.
- Loot on the floor with rarity beams; the front hero collects it, bag slot flashes.
- Item lock (L), auto-salvage below blue, bag grows to 18 slots.
- Her: higher fidelity, grounded at the door, situational expressions + reaction bubble; desk pose redrawn.
- Peek cloud shrinks onto her over ~7 s; dog visible chest-up from the floor; headset Zone aura; morning screen fits.

## 0.10 — round 10

- Pixel-anime pipeline for characters; her redrawn with outfits by activity, barefoot moments (lean visit, toes
  under the door, morning bed), frosted shower silhouette.
- First-person "she sits on your desk" scene; Infinity Engine skill bar on the dungeon screen; feed moved right.
- Shiba with a body; 9-type randomized cable minigame; 2026 phone proportions; vibration instead of ringtones.

## 0.9 — round 9

- Desk layout pass, headset/Monster art, bin in the back; slingshot toss (later replaced by a free fling).
- Taller door, square blueprint, your stats moved to the right panel.
- New: the dog (pet him or he knocks the cables out), the cable fix, she sits on your desk (sweet-talk her off).

## 0.8 — round 8

- MMO chat feed; phone declines (flip face-down, decline calls); roaming town NPCs with chat bubbles.
- Keyboard/mouse art; Monster rebuilt (free grab, one-click open, drink close-up, physics toss into a bin).
- Blueprint floor plan with no exact position; hold-to-peek door with detection risk.

## 0.7 — round 7

- MMO city hub on the monitor with clickable services and buildable plots; Slay the Spire-style floor map.
- Monster close-ups and a can pile; team renamed Paweł, Rafał, Jacek.

## 0.1–0.6 — prototype and early rounds

- Night 1 prototype: RPG idler, girlfriend visits (FNAF-style telegraph), Excel cover, phone interrupts,
  Monster, tiredness, sleep debt, stars. Early rounds slowed pacing, replaced "hold Space to listen" with the
  headset/Zone trade-off, added the Mom reading phase, rarity colours, tooltips, paper doll, three UI flavours.
