// The Gaoler throws you out (#256; claude/loot-night-gaoler-gate.md 6.4, 6.5). Every line is a placeholder for Paweł to
// approve or replace. Bubble 1 is the call, 2 why, 3 the gear. The first scene of a save plays the fixed script (until one is
// watched to its end); later ones draw from the pools, never the same line twice in a row.
export const GAOLER_NAME = 'The Gaoler';

/** The run end card's line in the grace period (F3, #281). TBD: Paweł writes it (2026-12-07); this is the placeholder. */
export const GRACE_LINE = 'Nothing lost until the Gaoler falls.';   // Paweł's line (2026-12-20, #501; was the placeholder "Nothing lost. You're still learning.")

export const THROWN_FIRST: [string, string, string] = [
  'TURNKEYS!',
  'While I hold the keys, nobody rots in my crypt.',
  'Throw them out. Rags and all.',
];
export const THROWN_POOLS: [string[], string[], string[]] = [
  ['Turnkeys. More for the street.', 'Again? TURNKEYS!', 'Clear the floor.'],
  ["I keep prisoners. Not corpses.", "Dead men don't pay the tithe.", 'My cells are for the living.'],
  ["Keep your rags. I don't want them.", 'Out. Take your junk with you.', 'Come back breathing.'],
];

/** His last words, a bubble as he dies the first time (6.5). */
export const GAOLER_LAST_WORDS = 'Who... throws you out... now?';
/** The feed line after his first kill, once per save (6.5). */
export const GAOLER_DEAD_FEED = 'The Gaoler is dead. Nobody throws you out now. A wipe takes the unbanked loot.';
