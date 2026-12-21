// The boys at 20:00 (the week, #56; grid doc 7m): Billy, Mike and Lance (#102; their characters are Hudzor, Hixx and Arkbishop),
// in their chat voice (lowercase, short, one idea a line). Always text, never voice messages (#108): their chat on the
// phone, a bubble at a time, each after its name and the typing dots. Billy is loud and panicky (he calls), Mike the
// calm organizer (he posts the raid time), Lance dry and deadpan, a few words a line (#109; data/boys.ts has the rest of
// their lines). Monday the realm of Age of Judgment ("aoj") is up (FIRST_CHAT); from Tuesday their banter about the
// night (NIGHT_CHAT); after the plug, the replay's (replayChat). They talk about her and the raid, never teach the
// player how to play (#141, Paweł): the How-to cards and the coach marks do. Week one has one a night.
export const FIRST_CHAT: [string, string][] = [   // by stage (CHAT_LAUNCH_STAGE, 0.220.0; claude/loot-night-launch-skip.md 3): a skipped stage's never come.
  ['Billy', "yo. i'm here"],                       // the desktop
  ['Mike', 'launching. never skipping this intro'],   // the DOS boot (lands early in Halsky Labs); was "still can't skip the intro", untrue since 0.220.0
  ['Lance', "good. it's the best part"],             // Halsky Labs
  ['Billy', 'this intro looks like an old crack intro lol'],   // Procrastination: his own intro, not your screen
  ['Lance', 'in. arkbishop ready to be ignored again'],   // the login: his own login, not your screen (#141)
  ['Mike', 'eclipse is sunday'],   // the login, while the server event's plate is up (E5, #538)
  ['Mike', "we're at the cathedral. get in"],   // at the Log in press, lands with the town: the boys point the way (#272)
];
/** Their chat at 20:00, week one from Tuesday: one bubble each, the three of them in turn; Monday to Saturday one line about Sunday's Eclipse
 *  first (E5, #538), while the login shows its plate. Banter about her and the
 *  raid, never how to play (#141, Paweł): the How-to cards teach tonight's new things. */
export const NIGHT_CHAT: Record<string, [string, string][]> = {
  Tuesday: [['Billy', 'clearing my whole sunday'], ['Billy', 'no early night tonight. play till you drop lol'], ['Mike', 'is she still doing the yoga thing in the living room?'], ['Lance', "dutch stopped responding. i assume she's doing yoga again"]],
  Wednesday: [['Mike', '4 nights. not that im counting'], ['Billy', 'my mom called me four times today. FOUR.'], ['Lance', "we'll call you mid-raid. as is tradition"], ['Mike', 'tell her i said hi. she still mad about last week?']],
  Thursday: [['Billy', 'isnt sunday your thing with jessie'], ['Mike', 'your dog barked at me through the mic last time. i felt judged'], ['Billy', "goblin fuel restock day. i'm on can three already"], ['Lance', "my phone's at 4%. if i die, it was the phone"]],
  Friday: [['Mike', 'dutch. sunday. you know what sunday is'], ['Lance', 'friday. everyone in my flat is asleep but me'], ['Billy', 'friday. dutch is on thin ice. again'], ['Mike', "witching hour at 1. i've seen drops you wouldn't believe"]],
  Saturday: [['Mike', '1 night. not that im counting'], ['Billy', "weekend. she's off tomorrow and she wants you"], ['Mike', 'siege night. dutch has no plan. as usual'], ['Lance', "saturday. no work tomorrow. i'll be here, healing, as always"]],
  Sunday: [['Lance', "sunday. last night of the week. i've healed everyone all week and nobody noticed"], ['Billy', 'last night of the week. no regrets'], ['Mike', 'monday the patch drops. tonight we farm']],
};
/** The morning after the first Sunday (#312; claude/loot-night-biomes.md 1): the realm's news is out, and the boys react, three bubbles over the
 *  morning, after the map. They tease him and the week, never advise on her or on any scheme (decided 2026-12-09), never teach. */
export const WEEK_ONE_CHAT: [string, string][] = [
  ['Mike', 'new zones next week'],
  ['Billy', 'im taking friday off'],
  ['Mike', 'dutch probably already thinking of new excuses'],
];
/** After the plug: the night again, and the boys react. */
export const replayChat = (day: string): [string, string][] => [['Billy', 'game over man. GAME OVER.'], ['Billy', `${day.toLowerCase()} again then.`], ['Lance', 'all that loot, gone like tears in rain'], ['Mike', 'she pulled the plug? mid-raid??']];
