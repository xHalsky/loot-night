// The scene frame's week strip (#539): each cell shows the stars that night got, this week: written when a night passes, never by an unplugged one, by its passed replay; saved; an old save starts empty; week two starts empty.
// Run: npx tsx test/weekstars.ts
const store = new Map<string, string>();
(globalThis as unknown as { localStorage: unknown }).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); }, removeItem: (k: string) => { store.delete(k); } };
await import('./lib/headless');
const { T } = await import('../src/config/tuning'), { S, N, initialState } = await import('../src/core/state'), { startNight, endNight } = await import('../src/systems/night'), { save, load } = await import('../src/systems/save'), { whenCard } = await import('../src/render/sceneFrameView');
let bad = 0; const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const strip = () => whenCard({ time: '19:55' }), cells = () => strip().stars.join('');
/** A night ends: with this many stars (Deep, then Sweet, then Unseen), or unplugged. */
const play = (stars: number | 'plug') => {
  startNight(); S.g.howto = false; S.g.voice = null; const n = N(); n.clock = 23.5 * 60; n.location = 'town'; n.phase = 'walk';
  if (stars === 'plug') { n.mood = T.MOOD_MAX; endNight('unplugged'); return; }
  n.deepest = stars >= 1 ? n.deepTarget : 0; n.mood = stars >= 2 ? 0 : T.MOOD_RED + 1; n.everCaught = stars < 3; endNight('sleep'); if (S.g.results!.stars !== stars) ok(false, `the night got ${S.g.results!.stars} stars, not ${stars}`);
};
S.g = initialState(); ok(cells() === '0000000' && strip().today === 0, 'a new game: empty');
play(2); ok(cells() === '2000000' && strip().today === 1, `Monday passed with 2: Tuesday's scene shows 2 under M (${cells()})`);
save(); S.g = initialState(); load(); ok(cells() === '2000000', 'a reload: still there');
play('plug'); ok(cells() === '2000000' && strip().today === 1, 'Tuesday unplugged: nothing written'); play(3); ok(cells() === '2300000', `...its passed replay: 3 (${cells()})`);
for (const s of [1, 0, 3, 2, 1]) play(s); ok(S.g.day === 7 && cells() === '0000000' && strip().week === 'WEEK 2', 'week two: empty');
ok(S.g.weekStars!.stars.join('') === '2310321', `the week that was: ${S.g.weekStars!.stars.join('')}, each night's own`); play(1); ok(cells() === '1000000', 'its Monday writes its own, last week is gone');
const old = JSON.parse(store.get('lootnight.save.v3')!); delete old.weekStars; old.day = 3; old.bestStars = 3; store.set('lootnight.save.v3', JSON.stringify(old)); S.g = initialState(); load(); ok(cells() === '0000000' && S.g.bestStars === 3, 'an old save: empty, not its best grade');
play(2); ok(cells() === '0002000', '...and fills from the night it is on');
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
