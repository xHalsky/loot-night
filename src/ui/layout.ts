// Screen layout (#49, the monitor-first "A1 final" layout; docs/design/screen.md). Sizes in stage px on the
// 1280 x 720 base, all even so they land on a 640 x 360 pixel grid at 2x. Not balance numbers: those live in tuning.ts.

/** The game screen inside the monitor. Everything the RPG shows lives in here. */
export const GAME_W = 948, GAME_H = 464;
/** The battle (or town) area on the left of the game screen; the side panel takes the rest. */
export const BATTLE_W = 668;
