// The star reward polaroids' captions (0.224.0): each earned star shows a polaroid whose caption states the effect.
// npx tsx test/starpola.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { S, initialState } from '../src/core/state';
import { T } from '../src/config/tuning';
import { startNight, endNight, toMorning } from '../src/systems/night';
import { morningView } from '../src/render/morningView';
import { layout, hasGlyph } from '../src/text/atlas';

let fails = 0;
const ok = (c: boolean, m: string) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
function morning(debt: number, set: (n: NonNullable<typeof S.g.night>) => void) {
  S.g = initialState(); S.g.realLifeOff = true; S.g.record = 1;
  startNight(); const n = S.g.night!; n.clock = T.EARLIEST_SLEEP + 10; n.location = 'town'; set(n);
  S.g.sleepDebt = 0; endNight('sleep');
  S.g.results!.debtAfter = debt; S.g.sleepDebt = debt;   // the debt the night left, before the Breakfast
  toMorning();
  return morningView().polas as { star: string; l: string; r: string }[];
}
const all = (n: NonNullable<typeof S.g.night>) => { n.deepest = 3; n.mood = 20; };
let p = morning(2, all);
ok(p.length === 3 && p.map(x => x.star).join() === 'sweet,unseen,deep', 'three stars: three polaroids, Sweet, Unseen, Deep');
ok(p[0].l === 'Breakfast' && p[0].r === `Sleep debt -${T.STAR_SWEET_DEBT}`, 'Breakfast: "Breakfast" and "Sleep debt -1"');
ok(p[1].l === 'Trust' && p[1].r === `Goodwill +${T.STAR_UNSEEN_GOODWILL}`, 'Trust: "Trust" and "Goodwill +20"');
{ const c = S.g.morning!.chest!; const cap = (o: object, waits = false) => { S.g.morning = { ...S.g.morning!, chest: { ...c, ...o }, chestWaits: waits }; return (morningView().polas as { r: string }[])[2].r; };   // #643: the item's name if the strip has room
  ok(p[2].l === 'Chest' && cap({ name: 'Plain Mace', identified: true }) === 'Plain Mace', 'Chest: "Chest" and the item\'s name');
  ok(cap({ name: 'Grandmaster\'s Halberd of the Leech', identified: true }) === '1 item', '...too long for the strip: "1 item"'); ok(cap({ identified: false }) === '1 item', '...unknown: "1 item"'); ok(cap({}, true) === 'comes tonight', 'a full bag: "comes tonight"'); }
p = morning(0, all);
ok(p[0].r === 'Sleep debt 0', 'Breakfast with no debt to take: "Sleep debt 0", the polaroid still shows');
p = morning(1, all);
ok(p[0].r === 'Sleep debt -1', 'one debt to take: "Sleep debt -1"');
p = morning(2, n => { n.deepest = 2; n.mood = 20; });   // under the floor target: no Deep
ok(p.map(x => x.star).join() === 'sweet,unseen', 'a polaroid only for a star that was earned (no Deep)');
p = morning(2, n => { n.deepest = 2; n.mood = T.MOOD_RED + 3; n.everCaught = true; n.catches = 1; });
ok(p.length === 0, 'no stars: no polaroids');
// every caption fits the strip at 1x: the picture is 100 wide, the two texts need a gap between them
const caps = [['Breakfast', 'Sleep debt -1'], ['Breakfast', 'Sleep debt 0'], ['Trust', `Goodwill +${T.STAR_UNSEEN_GOODWILL}`], ['Chest', '1 item'], ['Chest', 'comes tonight']];
for (const [l, r] of caps) { const w = layout('tiny', l).w + layout('tiny', r).w; ok(w + 6 <= 100, `"${l}" + "${r}" fit the 100 px strip (${w} px, 6 px gap)`); }
ok(hasGlyph('tiny', '+') && hasGlyph('tiny', '-'), 'the baked atlas has "+" and "-"');
console.log(fails ? `${fails} FAILED` : 'all ok'); process.exit(fails ? 1 : 0);
