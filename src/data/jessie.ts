// Jessie's lines (J3 on; docs/design/jessie-lines.md is the source, docs/design/evenings.md the rules). Her voice: dry, warm,
// quick, short sentences, no em dashes. Each line carries her face, one of the 8 expression slots (evenings.md §2, The frame).
// The design chat's first pool, for Paweł's cuts and edits: change the words here and in the doc together.
// Two questions before a line goes in (#551): (1) can this speaker know it? (2) is it true every time its trigger can fire?
// What she knows (Paweł, 2026-12-22, #552): he loves the game, and tonight he told her he is working. She suspects and teases, never says she knows; neither
// talks as if tonight is a raid until she sees the game (a catch, the tease, the lap sit) or he tells her. General talk about his game is fine.

export type Face = 'neutral' | 'smile' | 'smirk' | 'tired' | 'upset' | 'laughing' | 'teasing' | 'sleepy';
export const FACES: Face[] = ['neutral', 'smile', 'smirk', 'tired', 'upset', 'laughing', 'teasing', 'sleepy'];
export interface JLine { face: Face; line: string }
/** The three answers, in the menu's order. */
export type Ans = 'warm' | 'quick' | 'rude';
export const ANS: Ans[] = ['warm', 'quick', 'rude'];
/** An evening's scene: her two or three lines, then his three answers, each with her reaction. */
export interface EveScene { id: string; lines: JLine[]; answers: Record<Ans, { say: string; react: JLine }> }

const L = (face: Face, line: string): JLine => ({ face, line });
const A = (say: string, face: Face, line: string) => ({ say, react: L(face, line) });

/** The evening's clock on the when card (the night starts at 20:00, or later after a warm answer). */
export const EVE_TIME = '19:55';

/** Her callback, the evening's first line (lines doc §2; first match wins). {n} a true count, {day} today's name. */
export const EVE_CALLBACK = {
  replay: L('smirk', "Didn't we do {day} already? Weird. Anyway."),
  brokePromise: L('teasing', 'Ten minutes, you said. I timed it. It was not ten minutes.'),
  keptPromise: L('smile', "You kept your ten minutes. I'm framing it."),
  unplugged: L('neutral', "I'd unplug it again. Just so you know. Hi."),
  rude: L('smirk', "{n} rude answers this week. I'm counting those too."),
  caughtWeek: L('smirk', "{n} catches this week. I'm keeping score too."),
  caughtLast: L('smirk', 'So. Spreadsheets have angels now?'),
  dawnTwice: L('teasing', "Two sunrises in a row. You're turning into a vampire."),
  work: L('teasing', 'Night {n} of spreadsheets. Your boss must love you.'),
  otherwise: [L('smile', 'Hey, you.'), L('smile', 'There you are.'), L('tired', 'Hi. Long day?')],
};
/** The thresholds of the callbacks above (lines doc §2). */
export const EVE_CALLBACK_MIN = { rude: 3, caughtWeek: 3, dawnRun: 2, work: 3 };

/** Her week's arc, the presentation (lines doc §3). The result is hers either way; his answers decide whether she tells him
 *  first on Saturday. */
export const EVE_ARC: Record<'tue' | 'thu' | 'satFirst' | 'satMia', EveScene> = {
  tue: {
    id: 'arc_tue',
    lines: [L('smile', "Guess who's pitching to the biggest client we've ever had."), L('teasing', 'Friday. Me. In a blazer.'), L('tired', "I'm excited. And a little bit dying.")],
    answers: {
      warm: A("You'll crush it. Tell me.", 'laughing', 'Okay. Short version. Then go.'),
      quick: A('Blazer Jessie. Love it.', 'smile', "Blazer Jessie. I'm stealing that."),
      rude: A('Cool. Big report tonight.', 'upset', 'Right. The report. Of course.'),
    },
  },
  thu: {
    id: 'arc_thu',
    lines: [L('tired', "Don't laugh. I practised my slides on the dog."), L('laughing', 'He fell asleep on slide three.')],
    answers: {
      warm: A("Show me. I'm the audience.", 'laughing', "You're a terrible audience. Thank you."),
      quick: A('The dog has no taste.', 'smile', "He really doesn't."),
      rude: A("It's fine. I've got work.", 'upset', "Sure. It's fine."),
    },
  },
  satFirst: {
    id: 'arc_sat',
    lines: [L('laughing', 'We got it. The whole account.'), L('smile', "I wanted to tell you first. So. You're first.")],
    answers: {
      warm: A("I'm so proud of you.", 'smile', 'Say it again. Slower.'),
      quick: A('Told you. Blazer power.', 'laughing', 'Blazer power.'),
      rude: A('Nice. Can I go?', 'upset', 'Wow. Okay. Go.'),
    },
  },
  satMia: {
    id: 'arc_sat',
    lines: [L('neutral', 'We got it, by the way. The client.'), L('tired', 'I told Mia first. You were busy.')],
    answers: {
      warm: A("I'm sorry. Tell me now.", 'smile', 'Okay. From the blazer.'),
      quick: A("That's amazing. Really.", 'neutral', 'Thanks. It is.'),
      rude: A("Cool. Work's waiting.", 'upset', 'Yeah. I know.'),
    },
  },
};

/** The pool (lines doc §4): Wednesday, Friday, replays, and an arc or Sunday slot whose scene was already shown. Each plays
 *  once in a save, in an order dealt from the save's own dice. */
export const EVE_POOL: EveScene[] = [
  { id: 'p1_sword', lines: [L('laughing', "Mia's dating a guy who owns a sword. A real one."), L('teasing', "Don't get ideas.")],
    answers: { warm: A('Tell me about sword guy.', 'laughing', 'Okay, so. He named it.'), quick: A('Respect to sword guy.', 'smirk', "Of course you'd say that."), rude: A('Is this gonna take long?', 'upset', 'Not anymore.') } },
  { id: 'p2_badday', lines: [L('tired', 'My manager took credit for my slide. In front of everyone.'), L('upset', "I smiled. I'm still smiling. Look.")],
    answers: { warm: A('Come here. Tell me all of it.', 'smile', 'Hug first. Then rant.'), quick: A("He's a clown. You're not.", 'smile', 'I know. Still.'), rude: A("Happens. Report's due.", 'upset', 'Right. Happens.') } },
  { id: 'p3_show', lines: [L('laughing', 'My show just killed off the only smart character.'), L('teasing', "Now it's all pretty idiots. Like your elves.")],
    answers: { warm: A('Recap it. Every bit.', 'laughing', "You'll regret this. Okay."), quick: A('Justice for the smart one.', 'smile', 'Thank you.'), rude: A('Elves are cooler.', 'smirk', "Elves can't read.") } },
  { id: 'p4_headstand', lines: [L('smile', 'I held a headstand for a whole minute today.'), L('teasing', "You couldn't. I checked.")],
    answers: { warm: A('Teach me. Seriously.', 'laughing', 'Your neck says no. Tomorrow.'), quick: A('Show-off. Respect.', 'smirk', 'Both true.'), rude: A('Cool. Anyway.', 'neutral', 'Anyway.') } },
  { id: 'p5_yourgame', lines: [L('teasing', 'I tried your game while you were out.'), L('smirk', "I'm level six. The priest likes me.")],
    answers: { warm: A('Wait. Show me your build.', 'laughing', "It's all healing. Obviously."), quick: A('Everyone likes the priest.', 'smile', "He's polite. Unlike some."), rude: A("Don't touch my save.", 'smirk', 'Relax. I made my own.') } },
  { id: 'p6_soup', lines: [L('neutral', "I made soup. It's either great or a crime."), L('smile', "You're tasting it. That's love.")],
    answers: { warm: A('Spoon. Brave mode.', 'laughing', 'Well? Honest. Okay, lie.'), quick: A('It smells great.', 'smile', "It does, doesn't it."), rude: A('I already ate.', 'upset', 'Fine. More for me.') } },
  { id: 'p7_wedding', lines: [L('smile', "Ola's getting married. We're invited."), L('teasing', "You'd have to wear real shoes.")],
    answers: { warm: A("I'm in. Real shoes too.", 'laughing', "I'll believe it when I see it."), quick: A("I'll dance badly. Count me in.", 'smile', 'Counting.'), rude: A('Is there wifi?', 'smirk', "There's a dress code.") } },
  { id: 'p8_rain', lines: [L('sleepy', "It's raining. Perfect blanket weather."), L('smile', 'Five minutes on the couch. Then you can go.')],
    answers: { warm: A('Make it ten.', 'sleepy', 'Mm. Ten.'), quick: A("Five. I'm timing you.", 'smile', 'Deal.'), rude: A("Can't. There's a deadline.", 'upset', 'Of course there is.') } },
];

/** Sunday (lines doc §5), fixed. */
export const EVE_SUNDAY: EveScene = {
  id: 'sunday',
  lines: [L('sleepy', 'Sundays should be illegal to end.'), L('smile', 'This week was a lot. You did okay. Mostly.')],
  answers: { warm: A('Couch with you first.', 'smile', 'Good answer.'), quick: A("Best week. Report's due.", 'smirk', 'Mostly best.'), rude: A('Can we skip the speech?', 'upset', 'Speech skipped.') },
};

/** Her send-off after every reaction, dealt from a deck (lines doc §5); Tuesday's is always EVE_SENDOFF_TUE. */
export const EVE_SENDOFFS: JLine[] = [
  L('smile', 'Go. Work hard. Or whatever it is you do.'),
  L('teasing', "Go on. Don't stay up too late."),
  L('smile', "Go work. I'll be here."),
  L('smirk', 'Go. Save the spreadsheets.'),
  L('sleepy', 'Go. Come to bed at some point.'),
];
/** The first evening says what he told her (#552): on Tuesday this card is the one played, its place in the deal kept for the others. */
export const EVE_SENDOFF_TUE = EVE_SENDOFFS[3];

/** Her sticky notes (lines doc §6; one a night, Tuesday to Sunday; first match wins, else the day's). She signs with " J"
 *  (the card draws it in its corner). day: by day of the week, 1 Tuesday to 6 Sunday (Thursday and Saturday have their own). */
export const EVE_NOTES = {
  caughtLast: 'Your report has wings. Interesting. J',
  brokePromise: 'Ten minutes is ten minutes. J',
  eclipseEve: 'Tomorrow is ours. ♥ J',   // week one's Saturday (E6, #547): it takes that night's note, whatever else would come
  thursday: 'Friday. Blazer. Pray for me. J',
  saturdayFirst: 'WE GOT IT. Tell you tonight. J',
  saturdayMia: 'We got it. J',
  day: ['', 'Fed the dog. Feed yourself. J', 'Water. Not just energy drinks. J', '', "Don't forget: you're cute. Annoying, but cute. J", '', 'Last night of the week. Bed by one? J'],
};

/** Her life texts (lines doc §7): about her own evening, no answer needed. act: what she must be doing (`bed`: on her phone in
 *  the bedroom after BED_CLOTHES_FROM, or her sheet mask; `any`: anything but the shower); dog: only once the dog lives here. */
export interface LifeText { act: 'tv' | 'yoga' | 'tea' | 'bath' | 'bed' | 'any'; line: string; dog?: boolean }
export const LIFE_TEXTS: LifeText[] = [
  { act: 'tv', line: 'This show is unhinged.' },
  { act: 'tv', line: 'Who writes this.' },
  { act: 'tv', line: "The smart one is dead. I'm in mourning." },
  { act: 'yoga', line: 'Headstand. 40 seconds. Tell no one.' },
  { act: 'tea', line: "Made too much pasta. It's yours now." },
  { act: 'bath', line: "The bath bomb was a mistake. I'm purple." },
  { act: 'bed', line: "Bed's cold. Just saying." },
  { act: 'any', line: 'Mia says hi. Mia says a lot, actually.' },
  { act: 'any', line: 'The dog snores like a grown man.', dog: true },
  { act: 'any', line: "Rate my day: 6 out of 10. You're the plus one." },
  { act: 'any', line: "Found your hoodie. It's mine now." },
];

/** Her weekday selfies (0.368.0; claude/loot-night-weekday-selfies.md §1, §5): a photo rides the night's first life text that lands at
 *  a calm moment, Tuesday on, one a night, each once a save, only while she is doing what it shows. act: her activity (`phone`: her
 *  phone time in the bedroom); tv: the TV's stage it shows (0 intro, 1 episode, 2 climax, 3 credits). line: her text with it. pic:
 *  its picture is in (playtest placeholders; a release shows the code-drawn selfie). Without a picture a photo is never sent. */
export interface WeekdayPhoto { key: string; act: 'tv' | 'yoga' | 'tea' | 'phone'; tv?: number; line: string; pic: boolean; fake?: 'B' }
export const WEEKDAY_PHOTOS: WeekdayPhoto[] = [
  { key: 'couch_intro', act: 'tv', tv: 0, line: "My show's on. Bye forever.", pic: true },
  { key: 'couch_episode', act: 'tv', tv: 1, line: 'This show is unhinged.', pic: true },
  { key: 'couch_climax', act: 'tv', tv: 2, line: "The smart one is dead. I'm in mourning.", pic: true },
  { key: 'couch_credits', act: 'tv', tv: 3, line: "It's over. I need the next one.", pic: true },   // in since 0.370.0: Paweł, its credits as they are
  { key: 'headstand', act: 'yoga', line: 'Headstand. 40 seconds. Tell no one.', pic: true },
  { key: 'pasta_closeup', act: 'tea', line: 'Bring a fork.', pic: true },
  { key: 'bed_reading', act: 'phone', line: "Bed's cold. Just saying.", pic: true },
  { key: 'mirror_selfie', act: 'phone', line: 'Cosy level: maximum.', pic: true },
  { key: 'fake_couch', act: 'tv', line: 'Saved you a spot.', pic: true, fake: 'B' },   // the fakeout B (#527): its bubble is its own picture, any TV stage
];

/** Her morning line (lines doc §8): how the night ended, first match wins. */
export const MORNING_LINES = {
  unplugged: L('neutral', "Coffee's on. We're both sorry. Mostly the plug."),
  caught3: L('neutral', 'Coffee first. Then tell me about this "report."'),
  red: L('upset', 'Pass the milk. Thank you. Still annoyed.'),
  dawnCan: L('tired', 'You smell like energy drink. Romantic.'),   // up to dawn, and he drank a can tonight (#551)
  dawn: L('tired', "Did you sleep? Don't answer that."),
  bed: L('smile', 'You came to bed. Who are you?'),
  caught: L('smirk', 'Morning, Mr. Spreadsheet. Find anything legendary?'),
  sweet: L('smile', "Last night was lovely. Let's do more of that."),
  otherwise: L('sleepy', 'Morning. Coffee first. Words later.'),
};
export type MorningCase = keyof typeof MORNING_LINES;

/** Every scene, for the dev panel's picker and the tests. */
export const EVE_ALL: EveScene[] = [EVE_ARC.tue, EVE_ARC.thu, EVE_ARC.satFirst, EVE_ARC.satMia, ...EVE_POOL, EVE_SUNDAY];
