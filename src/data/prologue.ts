// The opener's words (#271; claude/loot-night-prologue.md section 1). Copy marked *start* in the spec is placeholder until
// the playtests tune it. Her lines are plain and short; no em dashes.
export interface ProLine { who: string; line: string; pic?: 'smile' | 'brow' }
export const PRO_CAPTION = 'Monday, 19:58';
/** The script in order: her lines, then the choice (after line 2), then her answer to it, then the rest. */
export const PRO_HEY: ProLine = { who: 'Babe', line: 'Hey, you. Long day?' };
export const PRO_GUESS: ProLine = { who: 'Babe', line: 'Let me guess. The boys are online.' };
/** The choice: the two answers (index = pick). Nothing is kept from it (my call; it only changes line 4). */
export const PRO_CHOICES = ['Raid night. A big one.', "Nope. Tonight's all yours."];
export const PRO_ANSWER: ProLine[] = [
  { who: 'Babe', line: 'Of course it is.' },
  { who: 'Babe', line: "Liar. Billy's been texting you all evening.", pic: 'brow' },
];
export const PRO_AFTER: ProLine[] = [
  { who: 'Babe', line: "Fine. One hour. Then you're mine." },
  { who: 'Babe', line: "I'll be right here with my show." },
];
