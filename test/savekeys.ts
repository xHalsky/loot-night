// Every field of the game's state is saved, or left out on purpose (#628: the boss relics, the desk teases, the fakeouts, her photos and the massages were forgotten by a reload). npx tsx test/savekeys.ts
const store = new Map<string, string>();
(globalThis as unknown as { localStorage: unknown }).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); }, removeItem: (k: string) => { store.delete(k); } };
import { readFileSync } from 'node:fs';
const { S, initialState } = await import('../src/core/state');
const { save, load, PERSIST, NOT_SAVED } = await import('../src/systems/save');
let fails = 0; const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const src = readFileSync('src/core/state.ts', 'utf8'), from = src.indexOf('export interface GameState {'), body = src.slice(from + 28, src.indexOf('\n}', from)).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, ''), keys: string[] = [];
{ let deep = 0, word = ''; for (const c of body) { if ('{([<'.includes(c)) deep++; else if ('})]>'.includes(c)) deep--; else if (deep) continue; else if (c === ';') word = ''; else if (c === ':' && word) { keys.push(word.trim().replace('?', '')); word = '\0'; } else if (!word.startsWith('\0')) word += c; } }   // the names at the interface's own depth
const known = new Set<string>([...PERSIST, ...NOT_SAVED]), lost = keys.filter(k => !known.has(k));
ok(keys.length > 40 && !lost.length, `all ${keys.length} fields: saved or left out on purpose${lost.length ? ': ' + lost.join(', ') : ''}`); ok(!PERSIST.some(k => NOT_SAVED.includes(k)), 'none in both');
const g = S.g = initialState(), put = { relics: ['cellKey'], relicWait: ['bellringer'], photosSent: ['yoga'], teased: ['mouse'], fakes: ['A'], rubs: { bed: { day: 1, why: 'ignored', n: 1 } }, bedMem: { talk: [0], last: 0, seen: { hair: true } }, bedEvening: true, towelDone: true };
Object.assign(g, put); save(); S.g = initialState(); load(); for (const [k, v] of Object.entries(put)) ok(JSON.stringify((S.g as unknown as Record<string, unknown>)[k]) === JSON.stringify(v), `${k}: there after a reload`);
console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
