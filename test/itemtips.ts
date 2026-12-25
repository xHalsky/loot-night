// The item tooltips' words (#599): the old box's and the card's, for every slot, rarity, affix, legendary, set, a locked and an unidentified item, a map, the feather, the shard: every character is in the face that draws it, and the
// power reads "Power N" ("Power ?" unidentified). Run: npx tsx test/itemtips.ts
import './lib/headless';
import { registerHooks } from 'node:module';
// panels.ts reaches the renderer through main's views; nothing of it is drawn here
registerHooks({ resolve: (s, c, next) => (s === 'virtual:pagekit' ? { url: 'data:text/javascript,export const PK=new Proxy({},{get:()=>()=>undefined});export default PK', shortCircuit: true } : next(s, c)),
  load: (u, c, next) => { const r = next(u, c); if (u.includes('/src/') && r.source) { const t = String(r.source); if (t.includes('import.meta.glob')) r.source = t.replace(/import\.meta\.glob/g, '(() => ({}))'); } return r; } });
const { S, N, initialState } = await import('../src/core/state'), { startNight } = await import('../src/systems/night'), { itemPower } = await import('../src/systems/stats');
const { hover, tooltipHtml } = await import('../src/ui/panels'), { itemTipLines } = await import('../src/render/itemCard'), { layout, missing } = await import('../src/text/atlas');
const { SPECIAL_BY_ID } = await import('../src/data/affixes'), { LEGENDS, SETS, SET_SLOTS } = await import('../src/data/legendaries'), { MAP_INFO } = await import('../src/data/items');
import type { Item, BagEntry } from '../src/core/state';
let bad = 0; const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
S.g = initialState(); S.g.day = 5; startNight(); N().heroTab = 0;
const words = (h: string) => h.replace(/<[^>]*>/g, '\n').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
let n = 0, noPower: string[] = []; const see = (key: string, p?: string) => {
  hover.key = key; const box = words(tooltipHtml()), card = (itemTipLines(key) ?? []).map(l => l[1]).join('\n'); if (!box.trim() || !card) noPower.push(`${key}: empty`);
  for (const f of ['tiny', 'silkb']) for (const l of box.split('\n')) layout(f, l.replace(/\s+/g, ' ')); for (const l of card.split('\n')) layout('tiny', l); n++;
  if (p != null && !new RegExp(`\\nPower ${p.replace('?', '\\?')}\\n`).test(box)) noPower.push(`${key}: ${box.replace(/\n+/g, ' | ').slice(0, 90)}`);
};
const item = (o: Partial<Item>): Item => ({ id: 'x' + n, name: "Knight's Test Blade", slot: 'weapon', rarity: 'rare', ilvl: 3, identified: true, affixes: [{ stat: 'atk', amount: 5 }, { stat: 'crit', amount: -2 }], ...o } as Item);
const bag = (e: BagEntry, p?: string) => { S.g.bag = [e]; see(`bag:${e.id}`, p); }, inBag = (it: Item) => bag({ id: 'e' + n, kind: 'item', item: it } as BagEntry, it.identified ? String(itemPower(it)) : '?');
const all: Item[] = [];
for (const rarity of ['common', 'uncommon', 'rare', 'epic', 'legendary'] as const) for (const slot of ['weapon', 'helm', 'armor', 'boots', 'ring', 'trinket'] as const) for (const cls of slot === 'weapon' || slot === 'helm' || slot === 'armor' ? ['knight', 'rogue', 'mage', 'healer'] : [undefined]) all.push(item({ rarity, slot, cls } as Partial<Item>));
for (const special of Object.keys(SPECIAL_BY_ID)) all.push(item({ slot: 'ring', special } as Partial<Item>));
for (const L of LEGENDS) all.push(item({ rarity: 'legendary', slot: L.slot, legend: L.id, name: L.name } as Partial<Item>)); for (const t of SETS) for (const slot of SET_SLOTS) all.push(item({ rarity: 'epic', slot, set: t.id, name: `${t.name} ${t.nouns[slot]}` } as Partial<Item>));
all.push(item({ locked: true } as Partial<Item>), item({ identified: false }), item({ identified: false, cls: 'mage' } as Partial<Item>));
for (const it of all) { inBag(it); S.g.heroes[0].gear[it.slot] = it; see(`gear:0:${it.slot}`, String(itemPower(it))); }
for (const map of Object.keys(MAP_INFO)) bag({ id: 'm' + n, kind: 'map', map } as unknown as BagEntry); bag({ id: 'f', kind: 'feather' } as BagEntry); bag({ id: 's', kind: 'shard' } as BagEntry);
ok(!noPower.length, `${n} tooltips: each shows, and an item's says "Power N"${noPower.length ? ': ' + noPower.slice(0, 4).join('; ') : ''}`);
ok(!missing.size, `every character is in its face${missing.size ? ': ' + [...missing].map(q => q.join(' x')).join(', ') : ''}`);
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
