// O8 (#464; onboarding route §11): the placed loot highlights (Thursday the goblin room, Friday the first set piece, Saturday a
// legendary) and the Shop's placeholder stock (Wednesday to Saturday, the Extras tab) with its gold dot.
// Run: npx tsx test/o8.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { dropFromKill } from '../src/systems/loot';
import { planCurios } from '../src/systems/curios';
import { shopState, shopBuy, shopNewStock, owns } from '../src/systems/shop';
import { SHOP_ITEMS } from '../src/data/shop';
import { rulesFor, on } from '../src/systems/week';
import { updateMeters } from '../src/systems/meters';

let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const night = (day: number) => { S.g = initialState(); S.g.day = day; startNight(); const n = N(); n.location = 'dungeon'; return n; };
const fell = (elite: boolean, boss = false) => { const n = N(); n.floorLoot = []; dropFromKill({ elite, boss, slot: 0 } as any); return n.floorLoot.map(l => l.entry).filter(e => e.kind === 'item').map(e => (e as any).item); };

// --- Friday: the first set piece; Saturday: a legendary; once a night, from the first elite or boss
for (const [day, kind] of [[4, 'set'], [5, 'legend']] as const) {
  let first = 0, again = 0, right = 0;
  for (let i = 0; i < 60; i++) {
    const n = night(day); n.floor = 6;
    const a = fell(true);
    const hit = kind === 'set' ? a.find(it => it.set) : a.find(it => it.legend);
    if (hit) right++;
    if (n.hi) first++;
    const b = fell(true); if (b.some(it => (kind === 'set' ? it.set : it.legend) && it.id !== hit?.id)) again++;   // a second elite's own drops may be one by chance (an elite always drops a rare)
  }
  ok(first === 60 && right >= 58, `${rulesFor(day).name}: the first elite to fall drops ${kind === 'set' ? 'a set piece' : 'a legendary'} (${right} of 60), flagged`);
  ok(again < 30, `${rulesFor(day).name}: a second elite is only its own drops (${again} of 60 happened to hold one)`);
}
// a normal pack, a night without a highlight, week two
for (const day of [0, 1, 2, 3, 6, 7 + 4, 7 + 5]) { const n = night(day); n.floor = 6; fell(true); ok(!n.hi, `${rulesFor(day).name}${day >= 7 ? ' (week two)' : ''}: no placed set piece or legendary (the flag stays down)`); }
{ const n = night(4); n.floor = 6; fell(false); ok(!n.hi, 'Friday: an ordinary pack does not spend it'); }

// --- Thursday: the goblin room on the first floor that can hold it
{
  const n = night(3); n.floor = 2; S.g.curiosSeen = ['shrine']; n.feature = null; n.floorMap = 'plain'; planCurios();
  ok(n.rooms!.some(r => r.t === 'goblin') && n.hi === true, 'Thursday: the first planned floor holds a goblin room');
  // the next floors plan as before: at most one, at the room's own chance, measured over 600 floors (#507; the first floor may hold a second by that same chance)
  let most = 0, held = 0; for (let k = 0; k < 600; k++) { n.floor = 3; n.feature = null; n.floorMap = 'plain'; planCurios(); const c = n.rooms!.filter(r => r.t === 'goblin').length; most = Math.max(most, c); held += c ? 1 : 0; }
  ok(most <= 1 && held > 600 * T.ROOM_GOBLIN_CHANCE * 0.4 && held < 600 * T.ROOM_GOBLIN_CHANCE * 1.8, `Thursday: the next floor plans as before (at most its own chance: ${held} of 600)`);
  const n2 = night(3); n2.floor = 5; S.g.curiosSeen = ['shrine']; n2.feature = null; n2.floorMap = 'plain'; planCurios();
  ok(!n2.rooms!.some(r => r.t === 'goblin'), 'Thursday: a boss floor takes none');
  ok(!n2.hi, 'Thursday: a boss floor leaves the highlight for the next floor');
  for (const day of [0, 1, 2, 4, 5, 6, 10]) { let seen = 0; for (let i = 0; i < 300; i++) { const m = night(day); m.floor = 2; S.g.curiosSeen = ['shrine']; m.feature = null; m.floorMap = 'plain'; planCurios(); if (m.hi) seen++; } ok(seen === 0, `${rulesFor(day).name}${day >= 7 ? ' (week two)' : ''}: no placed goblin room`); }
}

// --- the Shop's stock
const extras = SHOP_ITEMS.filter(i => i.tab === 'extra');
const byNight = (d: number) => { night(d); return extras.filter(i => on(i.needs!)).map(i => i.id); };
ok(extras.length === 8 && extras.every(i => i.kind !== 'soon' && T.SHOP_PRICE[i.id] > 0), 'eight placeholder items, each with a price');
ok(byNight(0).length === 0 && byNight(1).length === 0, 'Monday and Tuesday: no Extras (the Shop is not on)');
ok(byNight(2).join() === 'rug,brew' && byNight(3).join() === 'rug,brew,candle,lav' && byNight(4).length === 6 && byNight(5).length === 8, 'Wednesday 2, Thursday 4, Friday 6, Saturday 8 in the tab (two new a night)');
const tight = [2, 3, 4, 5].map(d => { night(d); return extras.filter(i => rulesFor(d).isNew.includes(i.needs!)).length; });
ok(tight.every(c => c === 2 || c === 3), `two or three new a night: ${tight}`);
// priced against the night's pay (about 300, 670, 420, 620): the cheapest of the night under a tenth, the dearest under 60%
const pay: Record<number, number> = { 2: 300, 3: 670, 4: 420, 5: 620 };
ok([2, 3, 4, 5].every(d => { night(d); const p = extras.filter(i => rulesFor(d).isNew.includes(i.needs!)).map(i => T.SHOP_PRICE[i.id]); return Math.min(...p) <= pay[d] * 0.1 && Math.max(...p) <= pay[d] * 0.6; }), 'priced against that night\'s pay: a cheap one and a dear one every night');
// the gold dot
for (const [d, want] of [[0, false], [1, false], [2, true], [3, true], [4, true], [5, true], [6, false], [9, false]] as const) { const n = night(d); ok(shopNewStock() === want, `${rulesFor(d).name}${d >= 7 ? ' (week two)' : ''}: the gold dot ${want ? 'shows' : 'is off'}`); n.shopSeen = true; if (want) ok(!shopNewStock(), '...and goes when the Shop is opened'); }
// the effects
{
  const n = night(2); S.g.cash = 5000;
  n.tired = 50; ok(shopBuy('brew') && n.tired === 50 - T.SHOP_BREW_TIRED && !shopBuy('brew'), 'Cold brew: Tiredness down, once a night');
  S.g.cash = 5000; const noise = (own: boolean) => { const m = night(2); if (own) S.g.owned.push('rug'); m.noise = 40; updateMeters(1); return 40 - m.noise; };
  ok(Math.abs(noise(true) / noise(false) - T.SHOP_RUG_DRAIN) < 0.05, `Desk rug: the Noise bar drains ${T.SHOP_RUG_DRAIN} times faster`);
  const m = night(3); S.g.cash = 5000; m.mood = 40; ok(shopBuy('candle') && m.mood === 40 - T.SHOP_CANDLE_MOOD, 'Candle: her Mood eases (the number goes down)');
  const f = night(4); S.g.cash = 5000; f.mood = 30; f.tired = 40; shopBuy('cocoa'); ok(f.mood === 30 - T.SHOP_COCOA_MOOD && f.tired === 40 - T.SHOP_COCOA_TIRED, 'Hot cocoa: Mood and Tiredness');
  const s = night(5); S.g.cash = 5000; const g0 = S.g.goodwill; shopBuy('bomb'); ok(S.g.goodwill > g0, `Bath bomb: Goodwill (${g0} to ${S.g.goodwill})`);
  S.g.cash = 5000; for (const id of ['lav', 'curtain', 'blanket', 'rug'] as const) shopBuy(id); ok(['lav', 'curtain', 'blanket', 'rug'].every(owns) && shopState('lav') === 'owned', 'the lasting ones stay owned');
  night(2); S.g.cash = 5; ok(shopState('rug') === 'dear' && shopState('candle') === 'soon', 'too dear shows dear; not on yet shows soon');
}
console.log(fails ? `\n${fails} FAILED` : '\nPASS');
process.exit(fails ? 1 : 0);
