// Stills (#256; claude/loot-night-gaoler-gate.md 6.6). A still is for a promise the game made, a point of no return or a
// reveal, never for routine events (an ordinary wipe, a boss intro, loot, a curio). About six in the whole game, each drawn by
// Paweł. One component plays them all (systems/stills.ts, render/page/stills.js): adding one is an entry here and its picture,
// no code. The picture: src/assets/scenes/own/<id>.png (Paweł's, wins) or placeholder/<id>.png (the fake pass's, never ships:
// config/placeholders.ts), at the battle area's native size, in the palette, its bottom 16% (the card's band) kept empty.
export interface StillDef {
  id: string;
  card: [string, string, string];   // the title, a line, a line in crimson (the card has room for three lines and no more)
  sound: 'rain' | 'none';           // under it
  plays: 'once' | 'untilGaolerKill';
}
export const STILLS: Record<string, StillDef> = {
  // the Gaoler's thrown-out scene (6.2): played inside that scene, on its own clock, at every wipe until his first kill
  gaoler_thrown_out: { id: 'gaoler_thrown_out', card: ['THROWN OUT', "You keep what you wear. The run's loot stayed below.", 'The Gaoler throws out the fallen. Until he falls.'], sound: 'rain', plays: 'untilGaolerKill' },
  // his first kill (6.5): after his loot is picked up, before the floor map opens
  gaoler_dead: { id: 'gaoler_dead', card: ['THE GAOLER FALLS', 'Nobody throws you out now.', 'A wipe takes what you wear.'], sound: 'none', plays: 'once' },
};
