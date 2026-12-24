// The boys at 20:00 (the week, #56; grid doc 7m): Billy, Mike and Lance (#102; their characters are Hudzor, Hixx and Arkbishop),
// in their chat voice (lowercase, short, one idea a line). Always text, never voice messages (#108): their chat on the
// phone, a bubble at a time, each after its name and the typing dots. Billy is loud and panicky (he calls), Mike the
// calm organizer (he posts the raid time), Lance dry and deadpan, a few words a line (#109; data/boys.ts has the rest of
// their lines). Monday the realm of Age of Judgment ("aoj") is up (FIRST_CHAT); from Tuesday their banter about the
// night (NIGHT_CHAT), the Eclipse's teasers in it (TEASE); after the plug, the replay's (replayChat). They talk about her and the raid, never teach the
// player how to play (#141, Paweł): the How-to cards and the coach marks do. Week one has one a night.
// Two questions before a line goes in (#551): (1) can this speaker know it? (2) is it true every time its trigger can fire?
// They may mention her, never know or say what she is doing (Paweł, 2026-12-22; test/lines.ts): all they have is the chat, the call and Dutch
// standing still.
/** A bubble of the boys: who, what, and the screenshot he sends right after it (a key of SHOTS). */
export type BoysLine = [who: string, text: string, shot?: string];
/** The Eclipse's teasers (E6, #547; docs/design/eclipse.md): each night's exchange about Sunday and its screenshot, first in the night's chat.
 *  Never about her, never how to play. The screenshots are the game's own (render/page/shots.js). A replayed night says its night's again. */
export const TEASE: Record<string, BoysLine[]> = {
  Monday: [['Mike', "anyone else's moon look weird in town"], ['Billy', 'probably a bug']],
  Tuesday: [['Billy', 'leaked from the test server', 'shot_leak']],
  Wednesday: [['Mike', 'its official'], ['Billy', 'sunday sunday SUNDAY', 'shot_teaser']],
  Thursday: [['Billy', 'dutch look at this sword', 'shot_sword'], ['Mike', 'a tier ABOVE legendary??']],
  Friday: [['Mike', 'theyre decorating ravenhold already', 'shot_town']],
  Saturday: [['Lance', 'one each. i call the mace', 'shot_four'], ['Mike', 'whos not sleeping sunday']],
  Sunday: [['Mike', '21:30. be there.']],
};
/** The screenshots: where the bubble's crop (74 x 54, at the picture's own pixels) starts in the picture (312 x 186). */
export const SHOTS: Record<string, { name: string; crop: [number, number] }> = {
  shot_leak: { name: 'The leak', crop: [119, 74] }, shot_teaser: { name: 'The teaser', crop: [119, 37] }, shot_sword: { name: 'The sword', crop: [132, 40] },
  shot_town: { name: 'The town', crop: [119, 70] }, shot_four: { name: 'The four', crop: [231, 59] },
};
export const FIRST_CHAT: BoysLine[] = [   // by stage (CHAT_LAUNCH_STAGE, 0.220.0; claude/loot-night-launch-skip.md 3): a skipped stage's never come.
  ['Billy', "yo. realm's up"],                       // the desktop
  ['Mike', 'launching. never skipping this intro'],   // the DOS boot (lands early in Halsky Labs); was "still can't skip the intro", untrue since 0.220.0
  ['Lance', "good. it's the best part"],             // Halsky Labs
  ['Billy', 'this intro looks like an old crack intro lol'],   // Procrastination: his own intro, not your screen
  ...TEASE.Monday,   // the login: they are in the town already, you are not (E6, #547)
  ['Mike', "we're at the cathedral. get in"],   // at the Log in press, lands with the town: the boys point the way (#272)
];
/** Their chat at 20:00, week one from Tuesday, a bubble at a time: Sunday's Eclipse first (TEASE), then their banter about her and the raid,
 *  never how to play (#141, Paweł): the route teaches tonight's new things. */
export const NIGHT_CHAT: Record<string, BoysLine[]> = {
  Tuesday: [...TEASE.Tuesday, ['Mike', 'whatever it is, i saw it first.'], ['Lance', 'a sword. nothing for the healer. noted.']],
  Wednesday: [...TEASE.Wednesday, ['Mike', 'tell her i said hi. she still mad about last week?'], ['Billy', 'my mom called me four times today. FOUR.']],
  Thursday: [...TEASE.Thursday, ['Lance', "my phone's at 4%. if i die, it was the phone"], ['Mike', 'your dog barked at me through the mic last time. i felt judged']],
  Friday: [...TEASE.Friday, ['Lance', 'friday. everyone in my flat is asleep but me'], ['Billy', 'friday. dutch is on thin ice. again']],
  Saturday: [...TEASE.Saturday, ['Lance', "saturday. no work tomorrow. i'll be here, healing, as always"], ['Mike', 'siege night. dutch has no plan. as usual']],
  Sunday: [...TEASE.Sunday, ['Lance', "sunday. last night of the week. i've healed everyone all week and nobody noticed"], ['Billy', 'last night of the week. no regrets']],
};
/** The morning after the first Sunday (#312; claude/loot-night-biomes.md 1): the realm's news is out, and the boys react, three bubbles over the
 *  morning, after the map. They tease him and the week, never advise on her or on any scheme (decided 2026-12-09), never teach. */
export const WEEK_ONE_CHAT: [string, string][] = [
  ['Mike', 'new zones next week'],
  ['Billy', 'im taking friday off'],
  ['Mike', 'dutch probably already thinking of new excuses'],
];
/** After the plug: the night again, and the boys react, then that night's teaser again (E6, #547): four bubbles in all. */
export const replayChat = (day: string): BoysLine[] => {
  const again: BoysLine[] = [['Billy', 'game over man. GAME OVER.'], ['Billy', `${day.toLowerCase()} again then.`], ['Mike', 'dutch disconnected. just like that??'], ['Lance', 'all that loot, gone like tears in rain']];
  const tease = TEASE[day] ?? [];
  return [...again.slice(0, 4 - tease.length), ...tease];
};
