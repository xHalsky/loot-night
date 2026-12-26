// The foot massage (claude/loot-night-massage.md, #621): where the sore spots can be, what she says, which pictures. Places are in the close picture's own pixels (668 x 330: the frame's 606 plus the
// room to pan), read off the approved prototype and halved. The rules are systems/massage.ts, the drawing render/page/massage.js. Baked by tools/art/massage_pass.py.
export type RubScene = 'bed' | 'bath';
export type RubFace = 'watch' | 'closed' | 'melt' | 'ouch' | 'tickle' | 'drowsy' | 'asleep';
export type RubFeet = 'base' | 'splay' | 'half' | 'full' | 'curlu' | 'curll' | 'curlb' | 'curl' | 'ow1' | 'ow2';
/** f: the first foot (the bedroom's upper one) or the second; toe: on a toe; cx, cy: where that toe is when they curl. */
export interface RubSpot { x: number; y: number; f: 0 | 1; toe?: boolean; cx?: number; cy?: number }
export interface RubDef {
  first: 'wine' | 'ask'; two: boolean; gap: number; spots: RubSpot[]; toes: RubSpot[];
  /** Is this on the second foot; on the toes; what of her leg is it. */
  low: (x: number, y: number) => boolean; toesAt: (x: number, y: number) => boolean; leg: (x: number, y: number) => 'calf' | 'knee' | 'bed';
  hint: string; ask: string; calf: string[]; knee: string; last: string;
  curl: (q: RubSpot, wave: number) => RubFeet; curlAll: RubFeet;
  feet: RubFeet[]; faces: RubFace[]; gives: RubFeet[]; toed: RubFeet[];   // gives: the poses whose soles give, toed: those he can rub a toe in, both in their mask's order
  /** The way in: where the close picture lies in the big one (its full-size file's pixels: x, y, width), the row the big one starts on; how far the picture pans for the stretch; her words' box. */
  end: { x: number; y: number; w: number }; y0: number; pan: number; askAt: [number, number];
}
const bedLow = (x: number, y: number) => x > 302.5 - (y - 100) * 0.62;   // the line between her two feet
export const RUB: Partial<Record<RubScene, RubDef>> = {
  bed: {
    first: 'ask', two: true, gap: 52.5,
    spots: [{ x: 226, y: 106, f: 0 }, { x: 266, y: 125, f: 0 }, { x: 224, y: 156, f: 0 }, { x: 200, y: 204, f: 0 }, { x: 320, y: 176, f: 1 }, { x: 289, y: 226, f: 1 }, { x: 276, y: 280, f: 1 }],
    toes: [{ x: 236, y: 41, f: 0, toe: true }, { x: 276.5, y: 56.5, f: 0, toe: true }, { x: 343.5, y: 119, f: 1, toe: true }, { x: 313, y: 136, f: 1, toe: true }],
    low: bedLow, toesAt: (x, y) => (bedLow(x, y) ? y < 152.5 + (357.5 - x) * 0.3 : x > 214 && y < 72.5 + (x - 217.5) * 0.45),
    leg: (x, y) => (x < 170 && y < 165 && y > x * 0.9 - 95 && y < x * 1.25 + 100 ? (x < 85 && y < 95 ? 'knee' : 'calf') : 'bed'),
    hint: 'Hold and rub her feet in small circles', ask: 'Babe? My feet are dying. Those heels.', calf: ['Nice. But my feet.', 'Lower, babe.'], knee: 'Easy. Feet.', last: 'Mm. Five more minutes...',
    curl: q => ((q.f === 1) !== !!q.toe ? 'curll' : 'curlu'), curlAll: 'curlb',   // toes he holds can't curl, so her other foot does
    feet: ['base', 'splay', 'half', 'full', 'curlu', 'curll', 'curlb', 'ow1', 'ow2'], faces: ['watch', 'closed', 'melt', 'ouch', 'tickle', 'drowsy', 'asleep'], gives: ['base', 'curlu', 'curll', 'curlb'], toed: ['base', 'curlu', 'curll'],
    end: { x: 1364.07, y: 867.12, w: 1010.93 }, y0: 6, pan: 62, askAt: [430, 75],
  },
  bath: {
    first: 'wine', two: false, gap: 44,
    spots: [{ x: 277.5, y: 135, f: 0 }, { x: 329.5, y: 142, f: 0 }, { x: 280, y: 179, f: 0 }, { x: 252.5, y: 220, f: 0 }, { x: 249, y: 266, f: 0 }],
    toes: [{ x: 344.5, y: 69, f: 0, toe: true, cx: 353, cy: 93 }, { x: 303.5, y: 68.5, f: 0, toe: true, cx: 315, cy: 86 }, { x: 273, y: 100, f: 0, toe: true, cx: 274.5, cy: 109.5 }],
    low: () => false, toesAt: (x, y) => y < 119 - (x - 266) * 0.12,
    leg: (x, y) => (x < 115 && y > 286 ? 'knee' : x < 210 && y > 187.5 && y < 300 ? 'calf' : 'bed'),
    hint: 'Hold and rub her foot in small circles', ask: "This one. It's killing me.", calf: ['Nice. But my foot.', 'Other end, babe.'], knee: "Easy. That's a knee.", last: 'Mm. My hero.',
    curl: (q, wave) => (q.toe && wave % 1.25 > 0.6 ? 'base' : 'curl'), curlAll: 'curl',   // on a sore toe they curl in waves, and the spot goes with the toe
    feet: ['base', 'splay', 'half', 'full', 'curl', 'ow1', 'ow2'], faces: ['watch', 'closed', 'melt', 'ouch', 'tickle'], gives: ['base', 'curl'], toed: ['base', 'curl'],
    end: { x: 1331, y: 352, w: 1450 }, y0: 0, pan: 32, askAt: [415, 30],
  },
};
/** Why he owes her one: he let her ask in vain, he left before the end, his party fell, or her moment never came. */
export type RubWhy = 'ignored' | 'left' | 'fell' | 'missed';
/** The next time she asks (#624): what she calls to the desk, and what she says once he is there. */
export const RUB_AGAIN: Record<RubScene, Record<RubWhy, { ask: string; there: string }>> = {
  bed: {
    ignored: { ask: 'Oh, come on. Today they really need your touch.', there: "See? That wasn't so hard." },
    left: { ask: 'You stopped halfway last time. My feet noticed.', there: 'Now finish what you started.' },
    fell: { ask: 'Last time they needed you. Tonight my feet do.', there: "They can wait. I can't." },
    missed: { ask: 'You looked so busy. Any hands free for my feet?', there: "Finally. Come here." },
  },
  bath: {
    ignored: { ask: "My wine? And don't you dare ignore me again.", there: 'Oh, so you can hear me.' },
    left: { ask: 'My wine? And this time you stay.', there: 'You still owe me a foot.' },
    fell: { ask: 'My wine? Before they need you again.', there: "There's my hero. Wine, please." },
    missed: { ask: 'I had to get my own wine last time. Babe?', there: "Look who's not busy tonight." },
  },
};
/** What she says while he rubs; each beat picks one. */
export const RUB_LINES = {
  up: ['Higher.', 'Up a bit.'], down: ['Lower.', 'Down a bit.'], other: ['Other foot.', 'Now the other one.'], left: ['Left a bit.'], right: ['Right a bit.'],
  near: ['Close...', 'Mm. Around there.', 'Warmer.'], hot: ['There. Right there.', "Don't stop.", 'Oh. Yes. That one.'], done: ["Oh... that's it.", 'How did you find that?'],
  tickle: ['Ha! Stop it!', 'That tickles!', 'No no no!'], ow: ['Ow! Gently.', 'Ow! Not so hard.'], enough: 'Careful, mister.', peak: 'Ohhh...', asleep: '...zzz',
  fell: 'Go. They need you.', bored: 'Fine. Go play.',
} as const;
/** The wine (#622), before the bath's: she asks, one answer, she has the glass. */
export const RUB_WINE = { ask: 'Babe, bring my wine?', answer: 'Here you go.', thanks: 'Mm. Thank you.', since: "Since you're here...", got: "You've got something on your face.", at: [415, 30] as [number, number], opt: { x: 395, y: 280, w: 190, h: 29 } } as const;
export const RUB_GOLD = 'Click to help her';
/** The boys, once she is asleep. */
export const RUB_BOYS = ['The Boys', 'dutch??'] as const;
/** Every picture a scene needs. */
export const rubPics = (s: RubScene): string[] => { const d = RUB[s]; return d ? [...d.feet, ...d.faces.map(f => `f_${f}`), ...['closed', 'melt'].flatMap(f => [1, 2, 3].map(i => `f_${f}_${i}`)), 'wide', 'open', 'give', 'toes', ...(d.first === 'wine' ? ['wine', 'hold'] : [])].map(k => `rub_${s}_${k}`) : []; };
