// The bag's class dim (#435): with a hero selected, a bag cell is dimmed exactly when the red outline would show on it under the
// pointer, from one shared test (`misfit`, through `classLooks`). For every hero selected (a downed one too) and every item kind
// (each class slot of each class, the shared slots, each unidentified):
//   dim = the red ring when hovered = the rule written out again (class gear of another class), never with no hero selected;
// off where the panel shows no hero (the Town tab, the service pages, the item window: ring false). The bag cell's view reaches it
// only through `classLooks` (checked in the source; test/classdim.py checks the drawn pixels in Chrome).
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
import { readFileSync } from 'node:fs';
import { S, initialState, type Item } from '../src/core/state';
import { ensureParty } from '../src/systems/positions';
import { misfit, canWear } from '../src/systems/gear';
import { classLooks } from '../src/render/classDim';
import { T } from '../src/config/tuning';

let fail = 0, checks = 0, dimmed = 0, clear = 0;
const ok = (c: boolean, what: string) => { checks++; if (!c) { fail++; if (fail < 15) console.log('FAIL ' + what); } };
S.g = initialState(); ensureParty();
const heroes = S.g.heroes;
ok(heroes.length === 4, `four heroes (${heroes.map(h => h.id).join(', ')})`);
const mk = (slot: Item['slot'], cls?: string, identified = true): Item => ({ id: 'x', name: 'X', slot, rarity: 'epic', ilvl: 4, affixes: [], value: 10, identified, ...(cls ? { cls } : {}) } as Item);
const kinds: Item[] = [];
for (const slot of ['weapon', 'helm', 'armor'] as const) for (const h of heroes) for (const id of [true, false]) kinds.push(mk(slot, h.id, id));
for (const slot of ['boots', 'ring', 'trinket'] as const) for (const id of [true, false]) kinds.push(mk(slot, undefined, id));
const rule = (hid: string, it: Item) => !!it.cls && it.cls !== hid;   // written out again

for (const h of heroes) for (const down of [false, true]) {
  h.downed = down;
  for (const it of kinds) {
    const tag = `${h.id}${down ? ' (down)' : ''} selected, ${it.cls ?? 'any'} ${it.slot}${it.identified ? '' : ' (?)'}`;
    const want = rule(h.id, it), still = classLooks(true, h, it, false), hov = classLooks(true, h, it, true);
    ok(!!still.dim === want, `${tag}: dimmed ${!!still.dim}, want ${want}`);
    ok(hov.bad === !!still.dim && !!hov.dim === !!still.dim && !still.bad, `${tag}: the red ring on hover (${hov.bad}) = the dim (${!!still.dim}), no ring without the pointer`);
    ok(misfit(h, it) === want && misfit(h, it) === !canWear(h, it), `${tag}: misfit() is the red outline's test`);
    for (const hv of [false, true]) { const off = classLooks(false, h, it, hv); ok(!off.dim && !off.bad, `${tag}: no hero on show (Town tab, services, item window): nothing`); }
    if (still.dim) { ok(JSON.stringify(still.dim) === JSON.stringify(T.CLASS_DIM_PATTERN), `${tag}: the one pattern`); dimmed++; } else clear++;
  }
  h.downed = false;
}
for (const it of kinds) { const n = classLooks(true, undefined, it, true); ok(!n.dim && !n.bad, 'no hero selected: never a misfit'); }
// the pattern: rows of '#' (void) and '.', all the same width, some of each
const P = T.CLASS_DIM_PATTERN;
ok(P.length > 0 && P.every(r => r.length === P[0].length && /^[#.]+$/.test(r)) && P.join('').includes('#') && P.join('').includes('.'), `CLASS_DIM_PATTERN is a tile of '#' and '.' (${JSON.stringify(P)})`);
// the view: the bag cell's ring and dim come only from classLooks (the old inline test is gone), and service and window cells pass no ring
const src = readFileSync('src/render/rpgView.ts', 'utf8'), cell = src.slice(src.indexOf('function cellOf('), src.indexOf('function gearCell('));
ok(/classLooks\(ring, S\.g\.heroes\[n\.heroTab\], it, panelPtr\.hover === e\.id\)/.test(cell), 'cellOf takes both looks from classLooks');
ok(!/canWear|misfit/.test(cell), 'cellOf has no class test of its own');
ok(/bagView\(true\)/.test(src.slice(src.indexOf('function partyPanelView('))) && /\.\.\.bagView\(\)/.test(src.slice(src.indexOf('function townPanelView('))), 'the party panel shows the hero (ring on), the Town tab does not');
ok(/const e = g\.bag\[k\], c = cellOf\(e\);/.test(src) && /cellOf\(p\.cell\)/.test(src), 'the service pages and the item window call cellOf without the ring');
console.log(`${checks} checks; ${dimmed} dimmed, ${clear} clear, over ${heroes.length} heroes (up and down) and ${kinds.length} kinds`);
console.log(fail ? `${fail} FAILED` : 'classdim.ts: all ok');
process.exit(fail ? 1 : 0);
