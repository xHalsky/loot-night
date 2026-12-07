// Every node (per hero), Shop item and legendary the game has, for test/scripts/usage.py (#278): prints one JSON line.
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { BUYABLE, inTree, LIGHT_FINGERS } from '../../src/data/trees';
import { LEGENDS } from '../../src/data/legendaries';
import { T } from '../../src/config/tuning';
const heroes = ['knight', 'rogue', 'mage', 'healer'];
const nodes: string[] = [];
for (const h of heroes) for (const id of BUYABLE) if (inTree(h as any, id)) nodes.push(`node:${h}:${id}`);
for (const id of Object.keys(LIGHT_FINGERS)) if (!nodes.includes(`node:rogue:${id}`)) nodes.push(`node:rogue:${id}`);
console.log(JSON.stringify({ nodes, shop: Object.keys(T.SHOP_PRICE), legends: LEGENDS.map(l => l.id) }));
