// The first legendary (D3, #279, balance-targets): odds 0 on night 1 from every source; night 2 guarantees one at a random drop
// between LEGEND_FIRST_DROPS[0] and [1]; spent by an earlier legendary; kept through a replay and later nights until it pays; no
// pity after it. npx tsx test/legend.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { T } from '../src/config/tuning';
import { S, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { genItem } from '../src/systems/loot';
import { ensureParty } from '../src/systems/positions';

let fail = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };
const night = (day: number, fresh = true) => { if (fresh) { S.g = initialState(); S.g.realLifeOff = true; } S.g.day = day; startNight(); S.g.howto = false; ensureParty(); };
// the plain odds off, so only the guarantee can make one
const W = [...T.RARITY_WEIGHTS], SH = [...T.RARITY_SHIFT_PER_FLOOR];
const off = () => { T.RARITY_WEIGHTS[4] = 0; T.RARITY_SHIFT_PER_FLOOR[4] = 0; };
const on = () => { T.RARITY_WEIGHTS[4] = W[4]; T.RARITY_SHIFT_PER_FLOOR[4] = SH[4]; };
const dropsToLegend = (cap = 200) => { for (let i = 1; i <= cap; i++) if (genItem(10).rarity === 'legendary') return i; return 0; };

// night 1: nothing makes one, whatever asks: plain drops at the plain odds (plain odds ON), boss drops, a shifted rarity, a gamble
night(0); on();
let n1 = 0;
for (let i = 0; i < 20000; i++) { if (genItem(12, i % 2 ? 2 : 0, i % 3 === 0 ? 1 : 0).rarity === 'legendary') n1++; }
for (let i = 0; i < 300; i++) if (genItem(12, 0, 0, { rarity: 'legendary', slot: 'weapon', cls: 'knight' }).rarity === 'legendary') n1++;
for (let i = 0; i < 300; i++) if (genItem(12, 0, 0, { noLegend: true }).rarity === 'legendary') n1++;
ok(n1 === 0 && !S.g.legendaryFound, `night 1: 20,600 items (plain, boss-style, shifted up, gambled for a legendary): ${n1} legendaries`);

// night 2: one at a random drop between LEGEND_FIRST_DROPS[0] and [1]
off();
const at: number[] = [];
for (let k = 0; k < 150; k++) { night(1); at.push(dropsToLegend()); }
ok(at.every(a => a >= T.LEGEND_FIRST_DROPS[0] && a <= T.LEGEND_FIRST_DROPS[1]), `night 2: the first legendary at drop ${Math.min(...at)} to ${Math.max(...at)} of ${T.LEGEND_FIRST_DROPS[0]} to ${T.LEGEND_FIRST_DROPS[1]} (150 nights)`);
ok(new Set(at).size >= 5, `...and it is random: ${new Set(at).size} different drops in 150 nights`);
night(1); dropsToLegend();
ok(S.g.legendaryFound && dropsToLegend(400) === 0, 'after it, none (no pity, no second guarantee in 400 more drops)');

// spent: a legendary from a gamble earlier in the night
night(1);
const gl = genItem(10, 0, 0, { rarity: 'legendary' });
ok(gl.rarity === 'legendary' && S.g.legendaryFound && dropsToLegend(200) === 0, 'a legendary that drops earlier (a gamble) spends it: none of the next 200 drops');

// a replayed night 2 (unplugged: the same day again) keeps it, with a new draw; so do later nights
night(1);
for (let i = 0; i < T.LEGEND_FIRST_DROPS[0] - 1; i++) genItem(10);   // fewer drops than the first possible one, the night ends
ok(!S.g.legendaryFound, 'night 2 ended before the first possible drop: still pending');
night(1, false);
const again = dropsToLegend();
ok(again >= T.LEGEND_FIRST_DROPS[0] && again <= T.LEGEND_FIRST_DROPS[1], `the replayed night 2 pays it: drop ${again}`);
night(1); night(3, false);
const later = dropsToLegend(300);
ok(later >= T.LEGEND_FIRST_DROPS[0] && later <= T.LEGEND_FIRST_DROPS[1], `skipped on night 2, it pays on night 4: drop ${later}`);
on();
console.log(fail ? `${fail} failed` : 'all ok');
if (fail) process.exit(1);
