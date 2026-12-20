// Stills (#256; claude/loot-night-gaoler-gate.md 6.6). A still is for a promise the game made, a point of no return or a
// reveal, never for routine events (an ordinary wipe, a boss intro, loot, a curio). About six in the whole game, each drawn by
// Paweł. One component plays them all (systems/stills.ts, render/page/stills.js): adding one is an entry here and its picture,
// no code. The picture: src/assets/scenes/own/<id>.png (Paweł's, wins) or placeholder/<id>.png (the fake pass's, never ships:
// config/placeholders.ts), at the battle area's native size, in the palette, its bottom 16% (the card's band) kept empty.
import { GRACE_LINE } from './gaoler';

export interface StillDef {
  id: string;
  card: [string, string, string];   // the title, a line, a line in crimson (the card has room for three lines and no more); an empty title and an empty last line leave the one line, centred
  sound: 'rain' | 'gaoler_keys' | 'thunder_far' | 'none';   // under it, from the moment the picture comes in: the rain (looped), his keys rattling once, far thunder pitched down
  plays: 'once' | 'untilGaolerKill';
  botSkips?: true;   // added after the seeded sims' baseline (#313, #314, #315): a bot never plays it, so the sims stay byte for byte the same
}
export const STILLS: Record<string, StillDef> = {
  // the Gaoler's thrown-out scene (6.2): played inside that scene, on its own clock, at every wipe until his first kill
  gaoler_thrown_out: { id: 'gaoler_thrown_out', card: ['THROWN OUT', GRACE_LINE, 'The Gaoler throws out the fallen. Until he falls.'], sound: 'rain', plays: 'untilGaolerKill' },
  // his first kill (6.5): after his loot is picked up, before the floor map opens; his keys rattle once and stop
  gaoler_dead: { id: 'gaoler_dead', card: ['THE GAOLER FALLS', 'Nobody throws you out now.', 'A wipe takes the unbanked loot.'], sound: 'gaoler_keys', plays: 'once' },
  // W7, the Judgment (claude/loot-night-judgment-still-issue.md; #313): a save's first descent to floor 6, the Ossuary (systems/stills.ts
  // fallAtStair): in the dark beat between the path pick and the new floor fading in; or at the start of a run that begins at floor 6 or
  // deeper. It had been out of the game since 0.195.0 (a lore card on the first cathedral click stalled the start).
  // The week-one cliffhanger (#312; claude/loot-night-biomes.md 1): after the first Sunday is passed, Age of Judgment's own news, the realm's
  // map (Ravenhold in the angel's ribs, the cathedral cleared, three dark sites beyond the walls). One line, no title, no crimson line.
  // It plays on the morning's canvas (systems/cliff.ts), not over the battle area; the picture and the card are this component's.
  week_one_map: { id: 'week_one_map', card: ['', 'Beyond Ravenhold. Next week.', ''], sound: 'none', plays: 'once' },
  the_fall: { id: 'the_fall', card: ['THE JUDGMENT', 'Iron angels fell burning and died where they landed.', 'Ravenhold was built on one of them.'], sound: 'thunder_far', plays: 'once', botSkips: true },
  // The Bellringer's first kill (#313; biomes.md section 2, act 2): a reveal, after his loot, before the floor map, like the Gaoler's. The bell split on
  // the bone floor; under the bones, the angel's riveted hull.
  bellringer_dead: { id: 'bellringer_dead', card: ['THE BELL FALLS SILENT', 'Under the bones, iron.', 'Something inside it is awake.'], sound: 'none', plays: 'once', botSkips: true },
  // The Inquisitor's first kill (#314; act 3): a reveal, and the bridge to the week's map. He kneels on his broken shield; the great eye goes dark;
  // through the tear in the hull, other ribs on the horizon.
  inquisitor_dead: { id: 'inquisitor_dead', card: ['JUDGMENT PASSED', 'He kept the way down.', 'Other angels fell. Not all are dead.'], sound: 'none', plays: 'once', botSkips: true },
};
