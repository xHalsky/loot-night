// The boys' chat between the calls (#109): Billy (loud, panicky), Mike (the calm organizer) and Lance (dry, a few words)
// post in The Boys' chat as the night goes. Grey, quiet (no banner, no sound), kept until the next call or the next
// 20:00 chat replaces the thread. Lowercase, short, one idea a line, the speaker first. An entry is one message or an
// exchange (several in a row). systems/boys.ts posts them; tuning BOYS_* paces them.
// Two questions before a line goes in (#551): (1) can this speaker know it? (2) is it true every time its trigger can fire?
// They may mention her, never know or say what she is doing (Paweł, 2026-12-22; test/lines.ts).
export type BoysTrigger =
  | 'invite' | 'wipe' | 'wipeTrash' | 'oneShot' | 'mageBoss' | 'late' | 'badDrop' | 'bossStart' | 'tired' | 'build'
  | 'cheap' | 'bossKill' | 'cleanTab' | 'raidLate' | 'upgrade' | 'legendary' | 'raidUnlock' | 'herVisit' | 'partyLow'
  | 'cleanRun' | 'combo' | 'dmgBuff' | 'slow' | 'backstab' | 'trashStart' | 'random' | 'nudge';
type Say = [string, string];

/** What stays in The Boys' chat on the phone: real-life talk (the raid invite, you missing their call, Raid night?,
 *  her on her way, a clean tab-out). The in-dungeon lines moved to the party's voices (#248, data/party.ts, and from
 *  #249 bubbles over the party): section G of docs/design/party-lines.md. */
export const BOYS_LINES: Partial<Record<BoysTrigger, Say[][]>> = {
  // the night's first trip down: they are there already, waiting for him
  invite: [
    [['Billy', 'come with me if you want to loot'], ['Mike', 'stay frosty'], ['Lance', 'i prefer the term "support main"']],
    [['Mike', 'everyone in. good.'], ['Billy', 'i was here first'], ['Lance', 'you were not.']],
    [['Billy', 'one more upgrade.'], ['Mike', 'no.'], ['Billy', 'one more.']],
  ],
  late: [[['Billy', "dead or alive you're coming to the raid"]]],   // you didn't come when they called
  cleanTab: [[['Lance', 'dutch stopped moving. good thing i kept everyone alive']]],   // she came in and saw Excel, with the party in the dungeon
  raidLate: [[['Lance', "i'm too old for this"]]],   // Raid night? from 23:00
  raidUnlock: [[['Mike', "siege on saturday. bring pots. don't be late"]]],   // Raid night? is open (Goodwill); not on Saturday or Sunday
  herVisit: [[['Billy', "dutch went dark. i'm pulling the next pack anyway"]]],   // while she is on her way or in: once Dutch really leaves the game with the party in the dungeon, never at her first step
  nudge: [[['Mike', 'hello?? cathedral.']]],   // the first Monday (#272): the party is still in town, 15 s after it came in
};
/** The in-dungeon moments now said by the party's voices: the old trigger and the doc's. */
export const BOYS_MOVED: Partial<Record<BoysTrigger, string>> = {
  wipe: 'WIPE', wipeTrash: 'WIPE', oneShot: 'CRIT', combo: 'CRIT', mageBoss: 'MAGE_KILLS_BOSS', bossStart: 'BOSS_START',
  bossKill: 'BOSS_DOWN', partyLow: 'LOW', backstab: 'BACKSTAB', legendary: 'LEGEND', upgrade: 'UPGRADE',
  dmgBuff: 'BUFF',   // 'random' (the odd line) is the party's own ambient timer now
};
/** Cut in section G (film quotes that fit no lens): the moment still happens, nobody says anything. */
export const BOYS_CUT: BoysTrigger[] = ['badDrop', 'tired', 'build', 'cheap', 'slow', 'trashStart'];
/** Once a night at most (the rest have their own spacing, BOYS_SAME_GAP_SEC). */
export const BOYS_ONCE: BoysTrigger[] = ['invite', 'tired', 'raidUnlock', 'raidLate', 'nudge'];
