// Stills (#256; claude/loot-night-gaoler-gate.md 6.6). A still is for a promise the game made, a point of no return or a
// reveal, never for routine events (an ordinary wipe, a boss intro, loot, a curio). About six in the whole game, each drawn by
// Paweł. One component plays them all (systems/stills.ts, render/page/stills.js): adding one is an entry here and its picture,
// no code. The picture: src/assets/scenes/own/<id>.png (Paweł's, wins) or placeholder/<id>.png (the fake pass's, never ships:
// config/placeholders.ts), at the battle area's native size, in the palette, its bottom 16% (the card's band) kept empty.
import { GRACE_LINE } from './gaoler';

export interface StillDef {
  id: string;
  card: [string, string, string];   // the title, a line, a line in crimson (the card has room for three lines and no more)
  sound: 'rain' | 'gaoler_keys' | 'thunder_far' | 'none';   // under it, from the moment the picture comes in: the rain (looped), his keys rattling once, far thunder pitched down
  plays: 'once' | 'untilGaolerKill';
}
export const STILLS: Record<string, StillDef> = {
  // the Gaoler's thrown-out scene (6.2): played inside that scene, on its own clock, at every wipe until his first kill
  gaoler_thrown_out: { id: 'gaoler_thrown_out', card: ['THROWN OUT', GRACE_LINE, 'The Gaoler throws out the fallen. Until he falls.'], sound: 'rain', plays: 'untilGaolerKill' },
  // his first kill (6.5): after his loot is picked up, before the floor map opens; his keys rattle once and stop
  gaoler_dead: { id: 'gaoler_dead', card: ['THE GAOLER FALLS', 'Nobody throws you out now.', 'A wipe takes what you wear.'], sound: 'gaoler_keys', plays: 'once' },
  // DISABLED (Paweł, 2026-12-07): nothing plays the_fall now. A lore card on the first cathedral click, after the opener, the
  // launch, the boys' chat and the 21:00 turn, stalled the game at the moment it should start. Parked as W7
  // (claude/loot-night-judgment-still-issue.md): it comes back at the first descent to floor 6 (past the Gaoler), built with the
  // Ossuary. Un-parking it is one trigger (queueStill('the_fall') there) plus `parked` off in config/placeholders.ts. The data,
  // the stand-in, its source in tools/art/src/ and the fake pass parameters stay; a save that has it seen keeps the flag.
  the_fall: { id: 'the_fall', card: ['THE JUDGMENT', 'Iron angels fell burning and died where they landed.', 'Ravenhold was built on one of them.'], sound: 'thunder_far', plays: 'once' },
};
