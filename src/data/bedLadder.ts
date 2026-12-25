// The bed ladder (claude/loot-night-bed-ladder.md, #625): what she says as he comes to bed, and the morning after. The rules are systems/bedLadder.ts, the drawing render/page/bed.js.
/** 1: with her, by her bedtime; 2: late; 3: very late. */
export type BedRung = 1 | 2 | 3;
export type BedScene = BedRung | 'morning';
/** One of these a night, never the same two nights running (as long as there is another). */
export const BED_LINES = {
  early: ["You're early.", 'Hey. You came.', 'Look who it is.'],   // the first only before her bedtime
  hi: ['Hi.'], cold: ['Your hands are freezing.'], lamp: ['Lamp.'],
  late: ['Took you long enough.', 'Did the report win?', 'Is it even still today?'],   // the last only after midnight
  mine: ['Mine!'], weak: ['Ha. Weak.', 'Nope.', 'My duvet.'], ours: ['...fine. Ours.'],
  very: ['...did it drop?', '...five more minutes.', '...is it dead yet?'],
} as const;
export type BedLine = keyof typeof BED_LINES;
/** The morning after 1 and 2: two lines. The first pair is always the first one; the fifth only after the duvet; each once before any comes again. */
export const BED_TALK: readonly (readonly [string, string])[] = [
  ['You talk in your sleep.', "Who's Arkbishop?"],
  ['You hugged me and said "mine".', 'Was that me or a sword?'],
  ['I can hear your heart.', "It's louder than your PC."],
  ['You did it again.', 'You whispered "loot".'],
  ['You got the duvet back.', 'I let you.'],
  ["Don't move.", 'Five more minutes.'],
];
export const BED_TALK_DUVET = 4;
export const BED_GOLD = { hair: 'Hold and brush her hair away', duvet: 'Hold the duvet and pull', mine: 'Hold and keep pulling' } as const;
/** Places in the picture (606 x 330): the lamp and the ring that blinks on it, where her hair is, the corner he grabs and what of the cloth counts as it, her words' box in each picture (its middle, its top). */
export const BED_AT = {
  lamp: { x: 259, y: 18, r: 48, ring: 40 }, hair: [100, 65, 310, 220], corner: { x: 270, y: 280 }, grab: [240, 235, 400, 320],
  say: { pillow: [440, 75], duvet: [350, 30], mine: [380, 30], morning: [150, 30] },
} as const;
/** Every picture of it (src/assets/scenes/placeholder/night_*.png, tools/art/bed_ladder_pass.py). */
export const BED_PICS = ['hair', 'awake', 'lift', 'dark', 'asleep', 'duvet', 'mine', 'dark_2x', 'chest'].map(k => `night_${k}`);
/** The next evening, once he came to bed in time: her text at 20:00, and the status row's words. */
export const BED_TEXT = "Slept so well. You won't hear from me till nine.";
export const BED_QUIET_TIP = ['Quiet evening', "You came to bed on time. She won't come to your door.", 'Until 21:00.'] as const;
