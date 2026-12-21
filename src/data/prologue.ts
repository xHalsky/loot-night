// The opener's words (#271; claude/loot-night-prologue.md section 1). Copy marked *start* in the spec is placeholder until
// the playtests tune it. Her lines are plain and short; no em dashes.
/** The two pictures (0.200.0): the default for every line, the liar (the smirk) for line 4b only. */
export type ProPic = 'default' | 'liar';
/** pic: the opener's ProPic, or an evening's face (data/jessie.ts Face; the view maps it to a picture, J3). */
export interface ProLine { who: string; line: string; pic?: string }
/** The opener's clock on the when card (the night itself starts at 20:00). */
export const PRO_TIME = '19:58';
/** Under her question while the menu is up. */
export const PRO_ASK = 'What do you say?';
/** The script in order: her lines, then the choice (after line 2), then her answer to it, then the rest. */
export const PRO_HEY: ProLine = { who: 'Jessie', line: 'Hey, you. Long day?' };
export const PRO_GUESS: ProLine = { who: 'Jessie', line: 'Let me guess. The boys are online.' };
/** The choice: the two answers (index = pick). Nothing is kept from it (my call; it only changes line 4). */
export const PRO_CHOICES = ['Yeah. Raid night. A big one.', "Nope. Tonight's all yours."];
export const PRO_ANSWER: ProLine[] = [
  { who: 'Jessie', line: 'Of course it is.' },
  { who: 'Jessie', line: "Liar. Billy's been texting you all evening.", pic: 'liar' },
];
export const PRO_AFTER: ProLine[] = [
  { who: 'Jessie', line: 'Alright, but promise me you won\'t stay up long.' },
  { who: 'Jessie', line: "I'll be right here with my show." },
];
