// The money's save field (#238): it was `zl` until 0.161 and is `cash` now. A save from before loads its wallet and its
// listings waiting to pay as cash; a current save comes back the same. Run: npx tsx test/savecash.ts
const store = new Map<string, string>();
(globalThis as unknown as { localStorage: unknown }).localStorage = {
  getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); }, removeItem: (k: string) => { store.delete(k); },
};
const { S, initialState } = await import('../src/core/state');
const { save, load } = await import('../src/systems/save');

let fails = 0;
const ok = (c: boolean, m: string) => { if (!c) { fails++; console.log('FAIL', m); } else console.log('ok  ', m); };
const KEY = 'lootnight.save.v3';

// a current save, round trip
S.g = initialState(); S.g.cash = 87.5; S.g.pendingListings = [{ name: 'Grave Ring', cash: 45 }];
save();
ok(JSON.parse(store.get(KEY)!).cash === 87.5 && !('zl' in JSON.parse(store.get(KEY)!)), 'a save writes the wallet as cash');
S.g = initialState();
ok(load() && S.g.cash === 87.5 && S.g.pendingListings[0].cash === 45, 'and loads it back');

// a save from before 0.161: the wallet and the listings say zl
const old = JSON.parse(store.get(KEY)!);
old.zl = 123; delete old.cash; old.pendingListings = [{ name: 'Bone Charm', zl: 20 }, { name: 'Grave Ring', zl: 45 }];
store.set(KEY, JSON.stringify(old));
S.g = initialState();
ok(load(), 'an old save loads');
ok(S.g.cash === 123, `its wallet as cash (${S.g.cash})`);
ok(S.g.pendingListings.map(l => l.cash).join() === '20,45' && S.g.pendingListings.every(l => !('zl' in l)), 'its listings waiting to pay as cash');
ok(!('zl' in (S.g as unknown as Record<string, unknown>)), 'no zl left on the state');
save();
ok(JSON.parse(store.get(KEY)!).cash === 123 && !('zl' in JSON.parse(store.get(KEY)!)), 'saved again: cash only');

console.log(fails ? `${fails} FAILED` : 'all passed');
process.exit(fails ? 1 : 0);
