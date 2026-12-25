// The towel (claude/loot-night-towel.md, #629): what she says, where things are, which pictures. Places are in the frame's own pixels (606 x 330), read off the approved page and halved. The rules are systems/towel.ts, the
// drawing render/page/towel.js. Baked by tools/art/towel_pass.py.
/** One of these a time. The two endings and the way there. */
export const TOWEL_LINES = {
  ask: ['I forgot my towel. Again.', "Towel, please. I'm a raisin.", 'Babe? Little help?'], nag: ["Babe. My arm's getting tired."], rise: ['Seriously?', "Oh, we're doing this?"], caught: ['Got you.'],
  given: ['Eyes up here.'], hero: ['My hero.'], teased: ["That's what I thought."], laugh: ['Nice try.'], both: ['Now we both need a towel.'], fell: ['Go. They need you.'],
} as const;
export type TowelLine = keyof typeof TOWEL_LINES;
export const TOWEL_GOLD = { ask: 'Hold the towel. Give it to her, or pull it away', rise: 'Give it to her, or pull it away again' } as const;
/** The towel's corner where it hangs, her open hand, the corner's place in its picture, its size; how far its corner can go; her words' box (its middle, its top) in the bath and on the rim. */
export const TOWEL_AT = { home: { x: 492.5, y: 26 }, hand: { x: 358, y: 184 }, grip: { x: 107, y: 11 }, size: { w: 141, h: 321 }, box: [300, 595, 5, 130], say: [350, 39], sayRim: [470, 46], gold: [235, 295] } as const;
/** The camera on her legs, then on her face: the frame's corner in the baked picture (which starts at 150, 9 of the whole one). */
export const TOWEL_TILT = { smile: { a: [105, 321], b: [0, 9] }, laugh: { a: [170, 321], b: [46, 0] } } as const;
/** Every picture of it (src/assets/scenes/placeholder/towel_*.png). */
export const TOWEL_PICS = ['ask', 'rise', 'catch', 'prop', 'wave', 'smile', 'laugh'].map(k => `towel_${k}`);
