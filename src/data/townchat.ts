// Ravenhold's chat (#252; docs/design/town-chat.md): what the players in town say, who they are, and the pool they come
// from. Data only; the engine is systems/townchat.ts. The voice is the test (design doc section 1): every line is a
// sincere request or opinion from someone who means every word. No memes, no wink, nothing about her, the room or the
// night, nothing that teaches a mechanic, no em dash, 26 characters at most once every slot is filled.

export type Cat = 'party' | 'trade' | 'chore' | 'prep' | 'newbie' | 'opinion' | 'flex' | 'guild' | 'greet';
export type Persona = 'recruiter' | 'waiter' | 'prepper' | 'knowitall' | 'trader' | 'newbie' | 'flexer' | 'guilder' | 'excuser' | 'social';
export type Door = 'appraiser' | 'auction' | 'merchant' | 'forge' | 'library' | 'treasury' | 'training' | 'inn';
/** Where a line may be said: a place the speaker stands (gate, square, street, a building's door, `door` for any of
 *  them) or `any`. The renderer names the place from the speaker's feet (isoframe.js crowdPlace). */
export type Where = 'any' | 'gate' | 'square' | 'street' | 'door' | Door;
/** `{floor}` 1 to 5 (weighted to 1 to 3), `{role}`, `{building}` (the speaker's own door, else any open one), `{n}`,
 *  `{price}`, `{rarity}`, `{name}` (another player in sight). */
export interface Line { cat: Cat; where: Where[]; persona?: Persona; text: string }
/** One turn of a thread: who may say it (none: anyone whose persona weights its category), and its category when it
 *  is not the thread's. Line 0 opens; the nearest other player in sight who may say the next one answers. */
export interface ThreadLine { text: string; p?: Persona[]; c?: Cat }
export interface Thread { cat: Cat; where: Where[]; lines: ThreadLine[] }

export const CATS: Cat[] = ['party', 'trade', 'chore', 'prep', 'newbie', 'opinion', 'flex', 'guild', 'greet'];
export const PERSONAS: Persona[] = ['recruiter', 'waiter', 'prepper', 'knowitall', 'trader', 'newbie', 'flexer', 'guilder', 'excuser', 'social'];

/** What each persona talks about: a weight per category (0 or missing: never). */
export const WEIGHTS: Record<Persona, Partial<Record<Cat, number>>> = {
  recruiter: { party: 7, prep: 1, opinion: 1, guild: 1, greet: 1 },
  waiter: { party: 7, prep: 2, opinion: 1, greet: 1 },
  prepper: { prep: 7, party: 1, chore: 2, opinion: 1, greet: 1 },
  knowitall: { opinion: 7, prep: 1, party: 1, flex: 1, greet: 1 },
  trader: { trade: 7, chore: 2, flex: 1, greet: 1 },
  newbie: { newbie: 7, chore: 2, party: 1, greet: 1 },
  flexer: { flex: 7, trade: 1, opinion: 1, greet: 1 },
  guilder: { guild: 7, party: 1, greet: 1 },
  excuser: { guild: 7, prep: 1, chore: 1, greet: 1 },
  social: { greet: 8, prep: 1 },
};

/** What a persona is in the cast: where it stands. The four gate waiters hold the forecourt's spots in this order (the
 *  second and the fourth hop in place); the seven runners roam; the social one dances in the square. */
export const GATE_PERSONAS: Persona[] = ['recruiter', 'waiter', 'knowitall', 'prepper'];
export const GATE_HOP = [0, 1.1, 0, 0.8];
export const RUNNER_PERSONAS: Persona[] = ['newbie', 'trader', 'flexer', 'excuser', 'trader', 'guilder', 'newbie'];
export const DANCER_PERSONA: Persona = 'social';

export const ROLES = ['tank', 'healer', 'dps'];
export const FLOORS = [1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 5];   // 1 to 5, weighted to 1 to 3
export const PRICES = ['5g', '8g', '12g', '20g', '35g', '50g'];
export const RARITIES = ['uncommon', 'rare', 'epic', 'legendary'];
export const NS = [1, 2, 3, 4];

export interface Name { name: string; cls: 'rogue' | 'cleric' | 'warrior' | 'archer' | 'mage' | 'paladin'; rar: 'legendary' | 'epic' | 'rare' | 'uncommon'; persona: Persona; role?: string; portal?: boolean }
/** The pool: every name has its persona for good (3 or more names for each; the cast needs a name for every seat).
 *  `role` is a waiter's one missing role, the same in every line he says. The portal runner is in every cast. */
export const NAMES: Name[] = [
  // the gate: recruiters, waiters, knowers-all, preppers
  { name: 'Vex', cls: 'mage', rar: 'epic', persona: 'recruiter' }, { name: 'Caelan', cls: 'paladin', rar: 'rare', persona: 'recruiter' }, { name: 'Dorin', cls: 'warrior', rar: 'uncommon', persona: 'recruiter' },
  { name: 'Bubbles', cls: 'cleric', rar: 'legendary', persona: 'waiter', role: 'tank' }, { name: 'Wendell', cls: 'archer', rar: 'rare', persona: 'waiter', role: 'healer' }, { name: 'Brandt', cls: 'rogue', rar: 'epic', persona: 'waiter', role: 'dps' },
  { name: 'Grimm', cls: 'warrior', rar: 'rare', persona: 'knowitall' }, { name: 'Archmage', cls: 'mage', rar: 'legendary', persona: 'knowitall' }, { name: 'Kessler', cls: 'cleric', rar: 'uncommon', persona: 'knowitall' },
  { name: 'Lootalot', cls: 'paladin', rar: 'epic', persona: 'prepper' }, { name: 'Sh4de', cls: 'rogue', rar: 'rare', persona: 'prepper' }, { name: 'Th0rn', cls: 'archer', rar: 'epic', persona: 'prepper' },
  // the runners: traders, newbies, flexers, guild spammers, excuse-makers
  { name: 'Healzilla', cls: 'cleric', rar: 'rare', persona: 'trader' }, { name: 'Pyromancer', cls: 'mage', rar: 'legendary', persona: 'trader' }, { name: 'Mercer', cls: 'rogue', rar: 'uncommon', persona: 'trader' }, { name: 'Vendor4U', cls: 'warrior', rar: 'epic', persona: 'trader' },
  { name: 'Stabby', cls: 'rogue', rar: 'epic', persona: 'newbie' }, { name: 'Arrowz', cls: 'archer', rar: 'uncommon', persona: 'newbie' }, { name: 'Paladin01', cls: 'paladin', rar: 'uncommon', persona: 'newbie' }, { name: 'Ollin', cls: 'mage', rar: 'rare', persona: 'newbie' },
  { name: 'Tankenstein', cls: 'warrior', rar: 'legendary', persona: 'flexer' }, { name: 'Lord Aldric', cls: 'paladin', rar: 'legendary', persona: 'flexer' }, { name: 'Baron Voss', cls: 'warrior', rar: 'epic', persona: 'flexer' }, { name: 'Sir Pwnsalot', cls: 'warrior', rar: 'legendary', persona: 'flexer', portal: true },
  { name: 'xXReaperXx', cls: 'warrior', rar: 'epic', persona: 'guilder' }, { name: 'GuildMaster', cls: 'paladin', rar: 'rare', persona: 'guilder' }, { name: 'Slayer2000', cls: 'rogue', rar: 'uncommon', persona: 'guilder' },
  { name: 'Smite', cls: 'paladin', rar: 'rare', persona: 'excuser' }, { name: 'Darkblade77', cls: 'rogue', rar: 'rare', persona: 'excuser' }, { name: 'Mage4Life', cls: 'mage', rar: 'uncommon', persona: 'excuser' },
  // the square's dancer
  { name: 'Lulu', cls: 'rogue', rar: 'rare', persona: 'social' }, { name: 'Lilybell', cls: 'cleric', rar: 'uncommon', persona: 'social' }, { name: 'Poppy', cls: 'archer', rar: 'epic', persona: 'social' },
];

const S = (cat: Cat, where: Where[], persona: Persona | undefined, ...texts: string[]): Line[] => texts.map(text => ({ cat, where, persona, text }));
const G: Where[] = ['gate'], GS: Where[] = ['gate', 'square'], ANY: Where[] = ['any'], MKT: Where[] = ['street', 'square', 'merchant', 'auction'], DOOR: Where[] = ['door'];

/** Sunday's own, once the Eclipse has begun (E5, #538): anyone may say them. */
export const ECLIPSE_LINES = ['anyone got an ascendant yet??', 'LFG eclipse', 'the moon looks wrong tonight', 'dont wipe. DONT WIPE', 'first time seeing the town like this'];
/** ...until totality only (#549). */
export const ECLIPSE_FIRST = [
  'it started. go go go', 'wiped. going back down', 'look at the moon', 'no ascendant yet. back in', 'LF1M, eclipse floor run', 'brb, snacks before 00:00',
  'what happens at midnight'];   // 21:30 to 00:00
/** ...and from totality: `TOTALITY` only while it lasts. */
export const TOTALITY_LINE = 'TOTALITY';
export const ECLIPSE_LATE = ['gz to whoever got the staff', 'my screen is so white rn', "it's here. it's HERE", 'gz all. that light', 'got it. GOT IT', 'still no reliquary'];   // four more in #549
/** Week one before it (E6, #547), by night: never about her, never how to play. Outside the pool's own lint (the event is tonight's); one a turn, never in a thread. */
export const TEASE_EARLY = [
  "moon's bugged again", 'did the moon shrink?', 'patch notes when', 'devs are teasing something', 'is the moon broken for you', 'look up. is that normal?',
  'who fixes the sky here', 'relogged. still looks off', "new drivers. moon's worse", 'reported the moon. twice.', 'ticket 3 about the moon',
  'GM said no comment on moon', 'LFM to look at the moon', 'not going under that moon', "forum says it's on purpose", 'my guild has a moon theory',
  'WTS moon screenshot, 5g', 'no patch notes. why', 'is this the new patch?', 'moon was round last week'];   // Monday, Tuesday (E6; 16 more in #548, at most 26 characters)
export const TEASE_FIVE = [
  "what's the 5 on login", '5 what. 5 days?', 'login screen changed', "moon's worse than monday", 'not a bug. I was wrong', "they won't say what 5 is"];   // Tuesday only: the login's plate shows a 5
export const TEASE_MID = [
  "eclipse sunday who's in", 'LFG eclipse sunday', 'WTS all. need gold sunday', 'is ascendant real or fake', 'screenshot looks fake tbh', 'tier above legendary. ok',
  'taking sunday off work', 'guild camps square sunday', 'calling the sword. MINE', 'LFG sunday, no newbies', 'LF healer for sunday. pls', 'is sunday server time',
  'sunday group, 1 of 10', 'so it was never a bug', 'I reported that moon', 'repairing now for sunday', 'is the eclipse free', 'what do I wear to eclipse',
  'sunday roster is full', 'skipping a wedding sunday', 'which floor is eclipse on'];   // Wednesday to Saturday (12 more in #549)
export const TEASE_THU = ['is the sword two handed', 'WTB ascendant, 500g'];   // from Thursday: the boys have shown the sword
export const TEASE_FRI = ['lanterns going up already', "what's under the cloth", 'who pays for the lanterns', 'got my spot by the altar'];   // from Friday: the square is half dressed
export const TEASE_SAT = ['one more night', 'sleeping early for this', 'last repairs before sunday', "it's tomorrow. TOMORROW"];   // Saturday only
export const TEASE_CLOCK: [from: number, to: number, line: string][] = [[0, 1230, '2 hours'], [1230, 1260, '1 hour'], [1260, 1290, '30 min. get ready']];   // Sunday, by the clock: to 20:30, to 21:00, to 21:30
export const TEASE_SUNDAY = [
  'eclipse soon. hydrate', "who's here for the eclipse o/", "tonight's the night", 'LFG eclipse, tonight', 'LF1M eclipse, need tank', 'logged in early for this',
  "everyone's in the square", 'server better hold', 'eclipse group full, sorry', 'first eclipse. nervous', 'repaired, potted, ready', "moon's almost gone",
  "who's staying till 1?", 'WTB potions. NOW.', 'do we wait in town?', 'cancelled plans for this'];   // Sunday before it starts (14 more in #549)
/** The single lines (about 150): by category, the persona's own beside the ones anyone may say. */
export const SINGLES: Line[] = [
  // ---- party forming, ready checks (the gate)
  ...S('party', G, undefined, 'LFG floor {floor}', 'LFG, any floor', 'LFG crypt, need heals', 'LF1M tank then go', 'need {n} more for Judgment', 'anyone for floor {floor}?',
    'party of 3, need a {role}', 'can I join your party?', 'inv pls', 'ready check', 'is everyone ready?', 'who is not ready?'),
  ...S('party', G, 'recruiter', 'LFM floor {floor}, need {role}', 'LF {role}, floor {floor} only', 'need {n} more, floor {floor}', 'recruiting for floor {floor}',
    'last spot, {role} only', 'any {role}? floor {floor}', 'forming a party, floor {floor}', 'free spot for a {role}', 'invite sent, please accept'),
  ...S('party', G, 'waiter', 'still waiting on a {role}', 'just need a {role} now', '3 of 4, need a {role}', 'no {role} yet, waiting', 'any {role} at all?',
    "can't go without a {role}", 'still no {role}', 'waiting for a {role}', 'one {role} and we are set'),
  // ---- trading, price checks (streets, the Merchant's and the Auction House's doors)
  ...S('trade', MKT, undefined, 'how much for this?', 'what is it worth?', 'selling cheap, PM me', 'whisper me', 'PM me for a price', 'anyone buying?', 'who sells {rarity} gear?', 'no trades, sorry'),
  ...S('trade', MKT, 'trader', 'WTS +{n} sword, PM me', 'WTB mana potions', 'WTB +{n} helm, {price} max', 'WTS {rarity} helm, {price}', 'anyone selling Souls?', 'price check: rare helm?',
    '{rarity} helm, how much?', '{price} firm, no haggling', 'WTS potions, {price} each', 'buying all {rarity} boots', 'will pay {price} for a ring', 'trade?'),
  // ---- town chores (the service doors)
  ...S('chore', ['appraiser'], undefined, 'need this identified', 'how much to identify?', 'identify costs too much'),
  ...S('chore', ['forge'], undefined, 'salvaging all my junk', 'need Souls, salvaging', 'how many Souls for this?'),
  ...S('chore', ['forge', 'merchant'], undefined, 'salvage or sell this?'),
  ...S('chore', ['merchant', 'auction'], undefined, 'selling junk again'),
  ...S('chore', ['merchant'], undefined, '{building} pays too low'),
  ...S('chore', ['appraiser', 'merchant', 'auction', 'forge'], undefined, 'is {building} open yet?'),
  ...S('chore', ['treasury', 'door'], undefined, 'need more bag space'),
  ...S('chore', DOOR, undefined, 'bag is full again', 'queue is long here', 'one at a time please'),
  // ---- prep and stalling (the gate, the square)
  ...S('prep', GS, undefined, 'wait for me', 'almost ready', 'one more min', 'not yet', 'give me a sec', 'gearing up first', 'five more minutes', 'wait, almost there', 'one sec, repacking'),
  ...S('prep', GS, 'prepper', 'give me a minute, buffs', 'restocking, {n} min', 'did I bring potions?', 'bag check, one sec', 'everyone buffed?', 'need to restock first',
    'I always buff twice', 'wait, forgot my potions', 'checking my bag again'),
  // ---- newbie questions (anywhere)
  ...S('newbie', ANY, undefined, 'where is the merchant?', 'is the server lagging?', 'server restart when?', 'how many floors are there?', 'is this the right way?', 'where is the square?', 'is it always raining?'),
  ...S('newbie', ANY, 'newbie', 'where is the dungeon?', 'how do I open my bag?', 'where is {building}?', 'is floor {floor} safe?', 'I am new, where do I go?', 'what is {building}?',
    'can I go in alone?', 'which floor is easiest?', 'how do I leave town?', 'what are Souls?'),
  ...S('newbie', G, 'newbie', 'is this the dungeon?'),
  ...S('newbie', ['square'], 'newbie', 'who is that angel?'),
  // ---- confident floor opinions (the gate, the square): opinions and superstitions, never a mechanic
  ...S('opinion', GS, undefined, 'floor {floor} is easy for me', 'I prefer floor {floor}', 'floor {floor} again, I guess', 'the Gaoler scares me', 'floor 4 is overrated', 'floor 1 is underrated', 'nothing beats floor {floor}'),
  ...S('opinion', GS, 'knowitall', 'floor {floor} is the best floor', 'I never enter floor 4', 'floor {floor} is overrated', 'the Gaoler is overrated', 'I met the Gaoler once',
    'floor 2 is where it starts', 'everyone loves floor {floor}', 'floor 5 is just a floor', 'floor {floor} smells bad'),
  // ---- earnest gear flexing (anywhere)
  ...S('flex', ANY, undefined, 'check my gear', 'nobody has my helm', 'rare drop, finally', 'what a drop', 'my gear is the best here'),
  ...S('flex', ANY, 'flexer', 'my helm is {rarity}', 'just got a {rarity} ring', 'full {rarity} set on me', 'look at my {rarity} gear', 'my sword is {rarity}',
    'my {rarity} ring, floor {floor}', 'only {rarity} gear for me', 'that is my {rarity} helm', '+{n} on every piece'),
  // ---- guild recruiting, real-life excuses (anywhere)
  ...S('guild', ANY, 'guilder', 'guild recruiting, lvl 20+', 'guild has {n} open spots', 'guild is recruiting, PM me', 'new guild, all welcome', 'guild invites, whisper me',
    'our guild needs {n} more', 'Ironwatch is recruiting', 'no guild? join ours', 'we have a guild hall'),
  ...S('guild', ANY, 'excuser', 'afk 5 min', 'brb', 'back in {n} min', 'dinner is ready, brb', 'someone is at my door', 'my food is here, brb', 'phone call, 2 min',
    'ride is here, afk', 'wait, I have a call', 'back, what did I miss?'),
  // ---- greetings, emotes (anywhere, low weight)
  ...S('greet', ANY, undefined, 'hi there', 'hello again', 'hey, you', 'good day'),
  ...S('greet', ANY, 'social', 'hello everyone', 'o/', '\\o/', 'hello {name}', 'good to see {name}', 'welcome to Ravenhold', 'nice to meet you', 'see you around', 'greetings, friends'),
];

const T = (cat: Cat, where: Where[], ...lines: ThreadLine[]): Thread => ({ cat, where, lines });
const L = (text: string, p?: Persona[], c?: Cat): ThreadLine => ({ text, p, c });

/** The two-line threads (about 30; a few have a third line). They never resolve: no deal, no party formed, no departure. */
export const THREADS: Thread[] = [
  // party: a recruit nobody fits, two recruiters for one group, a ready check with one not ready
  T('party', G, L('need a {role}, floor {floor}', ['recruiter']), L('I can come? I am lvl 4', ['newbie'], 'newbie'), L('need a {role}, sorry', ['recruiter'])),
  T('party', G, L('LF {role} for floor {floor}', ['recruiter']), L('same, I am LF {role} too', ['recruiter', 'waiter'])),
  T('party', G, L('ready check, floor {floor}', ['recruiter', 'waiter']), L('ready', ['recruiter', 'waiter', 'guilder', 'newbie']), L('not ready, one more min', ['prepper'], 'prep')),
  T('party', G, L('still need a {role}', ['waiter']), L('my {role} left. sorry', ['recruiter'])),
  T('newbie', G, L('is there room for me?', ['newbie']), L('only for a {role}', ['waiter'], 'party')),
  // trade: a haggle that does not close
  T('trade', MKT, L('WTS {rarity} ring, {price}', ['trader']), L('too much. half that?', ['trader']), L('no. {price} firm', ['trader'])),
  T('trade', MKT, L('WTB +{n} boots, {price} max', ['trader']), L('mine is double that', ['trader'])),
  T('newbie', MKT, L('{rarity} ring, how much?', ['newbie']), L('about {price}', ['trader'], 'trade'), L('that is too much', ['newbie'])),
  T('trade', MKT, L('buying potions, {price} each', ['trader']), L('I sell them for double', ['trader'])),
  // town chores
  T('chore', DOOR, L('who identifies for free?', ['newbie']), L('nobody. I asked', ['prepper', 'trader'])),
  T('chore', ['appraiser', 'merchant', 'auction', 'forge'], L('is {building} closed?', ['trader', 'newbie']), L('no. I have been waiting', ['newbie', 'prepper', 'trader'])),
  // prep and stalling
  T('prep', GS, L('buffing, one more minute', ['prepper']), L('you said that before', ['waiter', 'recruiter'], 'party'), L('this time I mean it', ['prepper'])),
  T('prep', GS, L('did you buy potions?', ['prepper']), L('which potions?', ['newbie'], 'newbie'), L('all of them', ['prepper'])),
  T('party', G, L('are we going or not?', ['waiter']), L('not yet. restocking', ['prepper'], 'prep')),
  // newbie questions and the know-it-all who answers
  T('newbie', ANY, L('how deep is the dungeon?', ['newbie']), L('deeper than you think', ['knowitall'], 'opinion')),
  T('newbie', ANY, L('is floor {floor} hard?', ['newbie']), L('easy. I did it twice', ['knowitall'], 'opinion'), L('okay. thank you', ['newbie'])),
  T('newbie', ['appraiser', 'merchant', 'auction', 'forge'], L('what is {building} for?', ['newbie']), L('you will find out', ['knowitall'], 'opinion')),
  T('newbie', G, L('how do I find a party?', ['newbie']), L('what class are you?', ['recruiter'], 'party'), L('rogue. I think', ['newbie'])),
  T('newbie', ANY, L('can someone help me?', ['newbie']), L('only if you are a {role}', ['waiter'], 'party')),
  // confident opinions
  T('opinion', GS, L('floor {floor} is underrated', ['knowitall']), L('floor {floor} is mediocre', ['knowitall', 'flexer'])),
  T('opinion', GS, L('floor 4 feels cursed', ['knowitall']), L('I needed floor 4', ['flexer'], 'flex')),
  T('opinion', GS, L('Gaoler? nothing special', ['knowitall']), L('who is the Gaoler?', ['newbie'], 'newbie')),
  // gear flexing
  T('flex', ANY, L('look at my {rarity} helm', ['flexer']), L('mine is {rarity} too', ['flexer'])),
  T('flex', ANY, L('just got {rarity} boots', ['flexer']), L('what floor was that?', ['newbie'], 'newbie')),
  // guild recruiting, excuses
  T('guild', ANY, L('guild has room, lvl 20+', ['guilder']), L('I am lvl 4. is that ok?', ['newbie'], 'newbie'), L('lvl 20+ only, sorry', ['guilder'])),
  T('guild', ANY, L('join us, {name}', ['guilder']), L('busy. ask me later', ['excuser'])),
  T('guild', ANY, L('join our new guild', ['guilder']), L('ours is bigger. join us', ['guilder'])),
  T('guild', ANY, L('one sec, back soon', ['excuser']), L('we are waiting', ['waiter', 'recruiter'], 'party')),
  // greetings
  T('greet', ANY, L('greetings, everyone', ['social']), L('busy right now', ['prepper', 'waiter', 'recruiter', 'trader', 'newbie', 'flexer', 'guilder', 'excuser', 'knowitall'])),
  T('greet', ANY, L('good day, {name}', ['social']), L('hello', ['recruiter', 'waiter', 'prepper', 'knowitall', 'trader', 'newbie', 'flexer', 'guilder', 'excuser'])),
  // more of them: a thread cannot come again within 15 min, so the more there are the nearer the chat gets to one turn in four
  T('party', G, L('party needs a {role}', ['recruiter']), L('we need a {role} too', ['waiter'])),
  T('party', G, L('any {role} yet?', ['waiter']), L('not yet. sorry', ['recruiter'])),
  T('trade', MKT, L('WTS {rarity} boots, {price}', ['trader']), L('I will pay half', ['trader'])),
  T('newbie', MKT, L('is {price} a good price?', ['newbie']), L('for what?', ['trader'], 'trade')),
  T('chore', DOOR, L('selling first, then buffs', ['prepper']), L('I never sell my potions', ['trader', 'prepper'])),
  T('party', GS, L('we have waited an hour', ['waiter']), L('it was ten minutes', ['prepper'], 'prep')),
  T('newbie', ANY, L('is anyone here a healer?', ['newbie']), L('no. I am looking for one', ['waiter'], 'party')),
  T('newbie', ['square'], L('why is the angel broken?', ['newbie']), L('it fell. long ago', ['knowitall'], 'opinion')),
  T('opinion', GS, L('floor 2 smells of iron', ['knowitall']), L('it does? I smell rain', ['newbie'], 'newbie')),
  T('flex', ANY, L('look, {rarity} boots', ['flexer']), L('WTB them, {price}', ['trader'], 'trade')),
  T('guild', ANY, L('our guild hall is open', ['guilder']), L('is it free to join?', ['newbie'], 'newbie')),
  T('greet', ANY, L('how is everyone?', ['social']), L('busy', ['prepper', 'waiter', 'recruiter', 'trader', 'newbie', 'flexer', 'guilder', 'excuser', 'knowitall'])),
];

/** Terms no line may hold (a test checks): a real game or film, a meme, the player's own life, the room, the night. */
export const BANNED = ['—', 'wow', 'diablo', 'warcraft', 'zelda', 'skyrim', 'minecraft', 'leeroy', 'jenkins', 'lol', 'lmao', 'rofl', 'omg', 'pog', 'yeet', 'bruh', 'cringe', 'based', 'noob', 'git gud',
  'skill issue', 'wife', 'gf', 'girlfriend', 'babe', 'mom', 'mum', 'mother', 'dad', 'boss', 'dog', 'excel', 'night', 'tonight', 'today', 'bed', 'sleep', 'tired', 'morning', 'desk', 'monitor', 'screen', 'player'];
