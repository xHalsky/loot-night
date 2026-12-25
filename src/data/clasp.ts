// The clasp (claude/loot-night-clasp.md, #631), Friday's desk tease: what she says, where things are, which pictures. Places are in the frame's own pixels (606 x 330), read off the approved page and halved. The rules are
// systems/clasp.ts, the drawing render/page/clasp.js. Baked by tools/art/clasp_pass.py.
export const CLASP_LINES = {
  ask: ['I was trying things on. Now I\'m stuck.', "Unhook me? It's caught."], snap: ["Ow. It's a hook, not a boss.", 'Push. Then lift.', 'Two hooks, babe. Two.', 'Did you fall asleep back there?'], closed: ['Babe. You just closed it.'], one: ['Ooh. One.'],
  idle: ['Need a tutorial?'], self: ['Watch and learn.'], open: ['Only took you a year.'], slow: ['Too slow.'], back: ['Can I have that back?'],
} as const;
export type ClaspLine = keyof typeof CLASP_LINES;
export const CLASP_GOLD = { play: 'Hold the clasp. Push it in, then lift', lace: 'Hold it and pull it off your face' } as const;
/** The band's two ends: where each end's picture lies (at twice the grid), where it is fixed to her, its free end, the clasp's middle. */
export const CLASP_BAND = { l: { at: [421, 254], fixed: 220.75, free: 288.55 }, r: { at: [606, 219], fixed: 368.65, free: 313.1 }, y: 166.65 } as const;
/** Where the ends rest: how far each has slid, how far each leans. Both hooks in; one. */
export const CLASP_POSE = { closed: [12, -11, 0, 0], half: [8.5, -7.5, -25, 25], open: [-37, 17, 14, -8] } as const;
/** Where he can take hold of it; her words' box over the close picture and over the whole one; the gold label. The close view's corner and width in the whole picture (1212 x 682). */
export const CLASP_AT = { grab: [235, 107, 365, 230], say: [490, 258], sayWide: [508, 36], gold: [165, 295], goldLace: [303, 295], close: { x: 471.6, y: 404.1, w: 378.75 }, face: { x: 394, y: 12 } } as const;
/** Every picture of it (src/assets/scenes/placeholder/clasp_*.png). */
export const CLASP_PICS = ['close', 'l', 'r', 'smile', 'ow', 'laugh', 'wide', 'open', 'slow', 'wide_2x', 'open_2x', 'blur', 'lace'].map(k => `clasp_${k}`);
