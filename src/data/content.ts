// Furniture, dialogue and other small content tables.


// Mom's lines. The ending tells the reply: '?' -> really?!, '...' -> mhm, '!' -> wow.
export const MOM_LINES: { text: string; need: 0 | 1 | 2 }[] = [
  { text: 'So Basia said the pierogi were too salty...', need: 0 },
  { text: 'Can you imagine?', need: 1 },
  { text: 'Your cousin got a promotion!', need: 2 },
  { text: 'And the neighbour parks on the lawn again...', need: 0 },
  { text: 'Are you eating properly?', need: 1 },
  { text: 'I bought a new air fryer!', need: 2 },
  { text: 'Your father fixed the gutter, finally...', need: 0 },
  { text: 'Did you see my message on Facebook?', need: 1 },
];
// Two questions before a line goes in (#551): (1) can this speaker know it? (2) is it true every time its trigger can fire?
// Chat visit: she asks while you keep Excel up. [good, meh, bad] answers, shuffled on screen.
export const CHAT_QS: { q: string; a: [string, string, string] }[] = [
  { q: 'Do you think I should cut my hair short?', a: ['You would look great either way', 'Hm, maybe?', 'Whatever is cheaper'] },
  { q: 'My sister wants us over next week. Okay?', a: ['Sure, I will bring wine', 'If we must', 'Raids all week, sorry'] },
  { q: 'What should we eat tomorrow?', a: ['Your pick, I will cook', 'Pizza, I guess', "I don't care"] },
  { q: 'Did you hear what Kasia did at work?', a: ['No, tell me everything', 'Mhm', 'Who is Kasia?'] },
  { q: 'Do you still love me when I snore?', a: ['Especially then', 'Define snore', 'Why do you think I stay up?'] },
  { q: 'Should we get a plant for the balcony?', a: ['Two plants. Let us go wild', 'Sure', 'Plants need work'] },
];
// Her asides (claude/loot-night-her-asides.md §5, docs/design/her-asides.md; 0.227.0): a question she asks during a visit, and
// three answers [sweet, meh, rude], each the answer table's (systems/answers.ts). ctx: when she asks it (peek: after she believed
// the screen; idle: you sat idle in Excel; seal: the sealed door; walkby: her good night). promise: the sweet answer is a debt
// she comes back to collect (§4). Every answer 26 characters or fewer. Built exactly as the design chat wrote it (2026-12-09).
export type AskCtx = 'peek' | 'idle' | 'seal' | 'walkby';
export type AskPromise = 'bed' | 'later' | 'tea';
export interface HerAsk { ctx: AskCtx; q: string; a: [string, string, string]; promise?: AskPromise }
export const HER_ASKS: HerAsk[] = [
  { ctx: 'peek', q: 'Want tea?', a: ['Yes please, love', "I'm good, thanks", 'Do I look thirsty?'], promise: 'tea' },
  { ctx: 'peek', q: 'Did you eat today?', a: ['Not yet. Join me later?', 'Yeah, something', 'Not now. I\'m busy.'], promise: 'later' },
  { ctx: 'peek', q: 'Is it cold in here, or is it me?', a: ["Come here, I'll warm you", 'Bit cold, yeah', "It's probably you"] },
  { ctx: 'peek', q: 'Can I steal your hoodie?', a: ["It's yours now", 'Sure', 'Get your own'] },
  { ctx: 'peek', q: 'Does this top look okay?', a: ['You look amazing in it', 'Yeah, fine', "It's a top, I dunno"] },
  { ctx: 'peek', q: 'Want to hear about my day?', a: ['I always want to hear it. Just give me a minute.', 'Sure, in a bit', 'Is it short?'], promise: 'later' },
  { ctx: 'peek', q: 'Can we watch something tomorrow?', a: ["Your pick, I'm in", 'Maybe', "If there's no raid"] },
  { ctx: 'peek', q: 'Did you lock the front door?', a: ['Checked it for you', 'Think so', 'Probably not'] },
  { ctx: 'peek', q: 'Guess who texted me?', a: ['Tell me everything', 'Who?', "Don't care"] },
  { ctx: 'peek', q: 'I beat my 5k time today!', a: ['Look at you. Proud', 'Nice, nice', 'Cool. Can I work?'] },
  { ctx: 'peek', q: 'Want anything from the kitchen?', a: ['Just you. And tea?', 'No, thanks', 'Just quiet, please'], promise: 'tea' },
  { ctx: 'peek', q: "Bet I'd beat you at your game.", a: ['Probably. Tomorrow?', 'Sure you would', "You'd rage-quit"], promise: 'later' },
  { ctx: 'idle', q: 'What are you working on?', a: ['Boring stuff. Missing you', 'Sales numbers', 'Work. Obviously'] },
  { ctx: 'idle', q: 'Why is the cursor just sitting there?', a: ['I was thinking of you', 'Loading, I think', "It's thinking. Like me"] },
  { ctx: 'idle', q: 'Is your boss keeping you late?', a: ['Almost done. Then you', 'Yeah, report stuff', 'Someone pays the rent'] },
  { ctx: 'seal', q: 'Why is your door sealed?', a: ['Keeping it cozy for you', "Drafts. It's cold", 'Privacy. Look it up'] },
  { ctx: 'seal', q: 'What are you doing in there?', a: ['Planning a surprise', 'Work, babe', 'Nothing. Go'] },
  { ctx: 'walkby', q: 'Coming to bed soon?', a: ['Ten minutes, promise', 'Soon-ish', "Don't wait up"], promise: 'bed' },
  { ctx: 'walkby', q: 'Will you be long?', a: ['Ten minutes, I swear', 'Not too long', 'As long as it takes'], promise: 'bed' },
  { ctx: 'walkby', q: 'Kiss me goodnight?', a: ['Come here, Jessie', 'Night, babe', 'Busy, sorry'] },
];
// The hallway cue for each visit type (shown as a label on the first night; later nights rely on sound).
export const VISIT_CUE: Record<string, string> = {
  peek: 'Footsteps! She\'s coming to check on you. Quick, switch to Excel!',
  snack: 'Plates clinking. A snack for you: take the plate.',   // only the first Monday shows these (no cans yet, #124)
  chat: 'She is humming. She wants to talk: Excel, headset off.',
  cuddle: 'Slow slipper steps. She wants a cuddle.',
  night: 'Soft, sleepy steps. She is going to bed.',
};
export const MOM_REPLIES = ['mhm', 'really?!', 'wow'];

export const PEEK_PASS = ['"Okay. Don\'t stay up too late."', '"Mhm. Spreadsheets. Sure."', '"Wow, so productive."'];   // "Want tea? No? Okay." is her aside now (HER_ASKS, 0.228.0)
export const PEEK_CAUGHT = ['"Is that... an angel?"', '"Work, huh?"', '"Seriously? Again?"'];
/** A fake-out (Paweł, 2026-12-20): once she is there (systems/apartment.ts). It never names the room (Paweł, 2026-12-23, #584): finding her is the lean's. */
export const FAKEOUT_LINE = "She walked right past.";


// Calls with a short dialogue (#23): each step shows the caller's line and three replies; one is right.
export interface TalkStep { line: string; right: string; wrong: [string, string] }
// The courier wants to hand the parcel over; you want it left with a neighbour (you can't leave the desk).
export const COURIER_TALKS: TalkStep[][] = [
  [{ line: '"Parcel for you, I\'m downstairs. You coming down?"', right: 'Can you leave it with a neighbour?', wrong: ['Coming down now!', 'Throw it up to the window?'] },
   { line: '"Which neighbour?"', right: 'Mrs. Krysia, flat 12. She is always home.', wrong: ['Whoever opens', 'The guy with the drill'] }],
  [{ line: '"Hi, courier. Intercom is broken. Can you come out?"', right: 'Can a neighbour take it?', wrong: ['Leave it on the street', 'One sec, boss fight'] },
   { line: '"Okay, who?"', right: 'Flat 12, the lady with the cat.', wrong: ['Anyone, really', 'Me, but downstairs'] }],
];
// The boys call on speaker, loud. Decline politely; rude replies make them louder.
// The boys' group call (#109): Billy calls (loud, panicky; one of four openers at random), then Mike or Lance. Each line
// has your polite reply (right), then the shouting one and the rude one (wrong: they get louder; on speaker she hears).
const FRIENDS_OPEN: TalkStep[] = [
  { line: 'Billy: "get your ass to the raid"', right: 'Can\'t talk, she\'s home. Text me?', wrong: ['GET TO THE CHOPPER', 'I\'ll be back. Maybe.'] },
  { line: 'Billy: "we need a fourth for the boss. come on, do you wanna loot forever?"', right: 'I\'m already in your party. Check. Muting!', wrong: ['YES LET\'S GOOO', 'Who is this?'] },
  { line: 'Billy: "i need a healer. now. where are you"', right: 'Shh, she\'s next door. Text only, love you guys.', wrong: ['WHAT? I CAN\'T HEAR YOU', 'Nah'] },
  { line: 'Billy: "if it bleeds we can kill it. it bleeds. come on"', right: 'Text me, she\'s in the next room.', wrong: ['Shut up, she\'ll hear you!', 'Ask my mom'] },
];
const FRIENDS_FOLLOW: TalkStep[] = [
  { line: 'Mike: "is she listening? hi babe"', right: 'Bye lads, see you in guild chat.', wrong: ['Say hi louder', '*hang up*'] },
  { line: 'Lance: "your mic is on. we hear her tv."', right: 'Muting. Guild chat in five.', wrong: ['WHAT TV?', '*hang up*'] },
];
export const FRIENDS_TALKS: TalkStep[][] = FRIENDS_OPEN.flatMap(o => FRIENDS_FOLLOW.map(f => [o, f]));
