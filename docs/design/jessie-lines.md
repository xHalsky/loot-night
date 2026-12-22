# Jessie's lines (evenings, notes, texts, mornings)

Copied from the project doc `claude/loot-night-jessie-lines.md` in 0.231.0; the data source for J3 to J6 (`src/data/jessie.ts`).
Status: first pool, the design chat's writing, for Paweł's cuts and edits (2026-12-09). Systems: `evenings.md`. Guardrails:
`jessie.md` §3. Her voice: dry, warm, quick, sentence case, short sentences, no emoji (the atlas), no em dashes. She calls him
"babe" sometimes. His answers: his voice, 26 characters or fewer per pill if the menu needs it.

**What she knows (Paweł, 2026-12-22, #552):** he loves the game, and tonight he told her he is working (`jessie.md` §1).

**Two questions before a line goes in (#551):** (1) can this speaker know it? (2) is it true every time its trigger can fire?

Expression tags in brackets: [neutral] [smile] [smirk] [tired] [upset] [laughing] [teasing] [sleepy].
Slots: `{n}` a true count, `{day}` today's name. Her sister is Mia.

## 1. Her people (fixed names)

- **Mia:** her sister. Chaotic, dates odd men.
- **Ola:** her friend from work, getting married.

## 2. Evening callbacks (her memory; first match wins)

| Condition | Line |
|---|---|
| A replayed night | [smirk] Didn't we do {day} already? Weird. Anyway. |
| Broke a promise last night | [teasing] Ten minutes, you said. I timed it. It was not ten minutes. |
| Kept a promise last night | [smile] You kept your ten minutes. I'm framing it. |
| Unplugged last night | [neutral] I'd unplug it again. Just so you know. Hi. |
| 3 or more rude answers this week | [smirk] {n} rude answers this week. I'm counting those too. |
| Caught 3 or more times this week | [smirk] {n} catches this week. I'm keeping score too. |
| Caught last night | [smirk] So. Spreadsheets have angels now? |
| To dawn two nights running | [teasing] Two sunrises in a row. You're turning into a vampire. |
| 3 or more nights of "work" | [teasing] Night {n} of spreadsheets. Your boss must love you. |
| Otherwise | [smile] Hey, you. / [smile] There you are. / [tired] Hi. Long day? |

(The rude-answers row is the design chat's call, 2026-12-09, for Paweł's review.)

## 3. Her week's arc: the presentation

The result is hers either way: she is good at her job and wins the client. What his answers change is whether she
shares it with him first. (Guardrail: her success never depends on him.)

**Tuesday, "the news"**
- [smile] Guess who's pitching to the biggest client we've ever had.
- [teasing] Friday. Me. In a blazer.
- [tired] I'm excited. And a little bit dying.
- Warm: **You'll crush it. Tell me.** → [laughing] Okay. Short version. Then go.
- Quick: **Blazer Jessie. Love it.** → [smile] Blazer Jessie. I'm stealing that.
- Rude: **Cool. Big report tonight.** → [upset] Right. The report. Of course.

**Thursday, "the nerves"**
- [tired] Don't laugh. I practised my slides on the dog.
- [laughing] He fell asleep on slide three.
- Warm: **Show me. I'm the audience.** → [laughing] You're a terrible audience. Thank you.
- Quick: **The dog has no taste.** → [smile] He really doesn't.
- Rude: **It's fine. I've got work.** → [upset] Sure. It's fine.

**Saturday, "the result"** (told first if he answered warm on Tuesday or Thursday; otherwise she told Mia first)
- Told first:
  - [laughing] We got it. The whole account.
  - [smile] I wanted to tell you first. So. You're first.
  - Warm: **I'm so proud of you.** → [smile] Say it again. Slower.
  - Quick: **Told you. Blazer power.** → [laughing] Blazer power.
  - Rude: **Nice. Can I go?** → [upset] Wow. Okay. Go.
- Told Mia first:
  - [neutral] We got it, by the way. The client.
  - [tired] I told Mia first. You were busy.
  - Warm: **I'm sorry. Tell me now.** → [smile] Okay. From the blazer.
  - Quick: **That's amazing. Really.** → [neutral] Thanks. It is.
  - Rude: **Cool. Work's waiting.** → [upset] Yeah. I know.

## 4. The pool (Wednesday, Friday, replays)

**P1, Mia's new man**
- [laughing] Mia's dating a guy who owns a sword. A real one.
- [teasing] Don't get ideas.
- Warm: **Tell me about sword guy.** → [laughing] Okay, so. He named it.
- Quick: **Respect to sword guy.** → [smirk] Of course you'd say that.
- Rude: **Is this gonna take long?** → [upset] Not anymore.

**P2, a bad day**
- [tired] My manager took credit for my slide. In front of everyone.
- [upset] I smiled. I'm still smiling. Look.
- Warm: **Come here. Tell me all of it.** → [smile] Hug first. Then rant.
- Quick: **He's a clown. You're not.** → [smile] I know. Still.
- Rude: **Happens. Report's due.** → [upset] Right. Happens.

**P3, her show**
- [laughing] My show just killed off the only smart character.
- [teasing] Now it's all pretty idiots. Like your elves.
- Warm: **Recap it. Every bit.** → [laughing] You'll regret this. Okay.
- Quick: **Justice for the smart one.** → [smile] Thank you.
- Rude: **Elves are cooler.** → [smirk] Elves can't read.

**P4, the headstand**
- [smile] I held a headstand for a whole minute today.
- [teasing] You couldn't. I checked.
- Warm: **Teach me. Seriously.** → [laughing] Your neck says no. Tomorrow.
- Quick: **Show-off. Respect.** → [smirk] Both true.
- Rude: **Cool. Anyway.** → [neutral] Anyway.

**P5, she tried your game**
- [teasing] I tried your game while you were out.
- [smirk] I'm level six. The priest likes me.
- Warm: **Wait. Show me your build.** → [laughing] It's all healing. Obviously.
- Quick: **Everyone likes the priest.** → [smile] He's polite. Unlike some.
- Rude: **Don't touch my save.** → [smirk] Relax. I made my own.

**P6, the soup**
- [neutral] I made soup. It's either great or a crime.
- [smile] You're tasting it. That's love.
- Warm: **Spoon. Brave mode.** → [laughing] Well? Honest. Okay, lie.
- Quick: **It smells great.** → [smile] It does, doesn't it.
- Rude: **I already ate.** → [upset] Fine. More for me.

**P7, Ola's wedding**
- [smile] Ola's getting married. We're invited.
- [teasing] You'd have to wear real shoes.
- Warm: **I'm in. Real shoes too.** → [laughing] I'll believe it when I see it.
- Quick: **I'll dance badly. Count me in.** → [smile] Counting.
- Rude: **Is there wifi?** → [smirk] There's a dress code.

**P8, rain**
- [sleepy] It's raining. Perfect blanket weather.
- [smile] Five minutes on the couch. Then you can go.
- Warm: **Make it ten.** → [sleepy] Mm. Ten.
- Quick: **Five. I'm timing you.** → [smile] Deal.
- Rude: **Can't. There's a deadline.** → [upset] Of course there is.

## 5. Sunday (fixed)

- [sleepy] Sundays should be illegal to end.
- [smile] This week was a lot. You did okay. Mostly.
- Warm: **Couch with you first.** → [smile] Good answer.
- Quick: **Best week. Report's due.** → [smirk] Mostly best.
- Rude: **Can we skip the speech?** → [upset] Speech skipped.

**Send-offs** (after every reaction, from a deck; Tuesday's is always "Go. Save the spreadsheets.", so the first evening says what he
told her): [smile] Go. Work hard. Or whatever it is you do. / [teasing] Go on.
Don't stay up too late. / [smile] Go work. I'll be here. / [smirk] Go. Save the spreadsheets. / [sleepy] Go. Come to
bed at some point.

## 6. Sticky notes (one a night, Tuesday to Sunday; first match wins, else the day's)

| Condition | Note |
|---|---|
| Caught last night | Your report has wings. Interesting. J |
| Broke a promise last night | Ten minutes is ten minutes. J |
| Thursday | Friday. Blazer. Pray for me. J |
| Saturday, told first | WE GOT IT. Tell you tonight. J |
| Saturday, told Mia first | We got it. J |
| Tuesday | Fed the dog. Feed yourself. J |
| Wednesday | Water. Not just energy drinks. J |
| Friday | Don't forget: you're cute. Annoying, but cute. J |
| Sunday | Last night of the week. Bed by one? J |

## 7. Her life texts (by her activity; no answer needed)

- **Couch, her show:** This show is unhinged. / Who writes this. / The smart one is dead. I'm in mourning.
- **Yoga:** Headstand. 40 seconds. Tell no one.
- **Kitchen:** Made too much pasta. It's yours now.
- **Bath:** The bath bomb was a mistake. I'm purple.
- **Getting ready for bed:** Bed's cold. Just saying.
- **Any:** Mia says hi. Mia says a lot, actually. / The dog snores like a grown man. / Rate my day: 6 out of 10. You're
  the plus one. / Found your hoodie. It's mine now.

## 8. Her morning line (how the night ended; first match wins)

| Night ended | Line |
|---|---|
| Unplugged | [neutral] Coffee's on. We're both sorry. Mostly the plug. |
| Caught 3 or more times | [neutral] Coffee first. Then tell me about this "report." |
| Her Mood red | [upset] Pass the milk. Thank you. Still annoyed. |
| Up to dawn, after a can that night | [tired] You smell like energy drink. Romantic. |
| Up to dawn, no can | [tired] Did you sleep? Don't answer that. |
| Came to bed | [smile] You came to bed. Who are you? |
| Caught once or twice | [smirk] Morning, Mr. Spreadsheet. Find anything legendary? |
| She was happy (Sweet) | [smile] Last night was lovely. Let's do more of that. |
| Otherwise | [sleepy] Morning. Coffee first. Words later. |

## 9. "Q4" in what the player reads (known strings; the full list is in the CHANGELOG, J2)

| Then | Now |
|---|---|
| The `cover` Lesson: "The Q4 sales report. Type anything: it pays real money." | "Your sales report. Type anything: it pays real money." |
| The turn's pill: "Can't. The Q4 report's due." | "Need more time... my stupid boss wants the report tomorrow." |
| Excel's window title and taskbar button | Sales Report.xls |
| Any HR mail, Pointer, tooltip, How to play record, boys' line or caption with "Q4" | "the report" or "spreadsheets", whichever reads naturally |
