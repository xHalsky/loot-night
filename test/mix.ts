// The sound mix (#595): every level in src/data/sounds.ts is read. One that slipped behind a // plays at the default 0.5 and nobody notices.
// npx tsx test/mix.ts
import { readFileSync } from 'fs';
import { MIX } from '../src/data/sounds';
let bad = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) bad++; };
const src = readFileSync(new URL('../src/data/sounds.ts', import.meta.url), 'utf8'), from = src.indexOf('export const MIX'), body = src.slice(from, src.indexOf('\n};', from));
const lost = body.split('\n').flatMap(l => [...(l.split('//')[1] ?? '').matchAll(/(\w+): [\d.]+,/g)].map(m => m[1]));
ok(!lost.length, `no level sits in a comment${lost.length ? ': ' + lost.join(', ') : ''}`);
ok(['kettle', 'kettleoff', 'shower', 'dryer', 'rpg_souls', 'rpg_list', 'rpg_build', 'rpg_tree', 'rpg_respec'].every(c => MIX[c] > 0), 'the nine that did are read');
ok(MIX.kettle_boil1 < MIX.kettle_boil2 && MIX.kettle_boil2 < MIX.kettle, 'the kettle gets louder with every boil');
process.exit(bad ? 1 : 0);
