// When she asks for the towel scene, and what it pays (claude/loot-night-towel.md §3, #630), through the game's own steps: the massage on Saturday done, ignored, left early, the party down, or missed: the towel once, in the right bath, and the
// massage's second ask still works; before the Eclipse, never in it; ignored it costs what it did and comes again; once a save, a reload keeps that; the later ones as built; a build without its pictures. npx tsx test/towelweek.ts
const store = new Map<string, string>();
(globalThis as unknown as { localStorage: unknown }).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); }, removeItem: (k: string) => { store.delete(k); } };
await import('./lib/headless');
const { T } = await import('../src/config/tuning'), { S, N, initialState } = await import('../src/core/state'), { step } = await import('../src/core/loop'), { startNight, endNight } = await import('../src/systems/night'), { enterDungeon } = await import('../src/systems/dungeon');
const { rubNow, rubKey, rubLeave, setRubFoot } = await import('../src/systems/massage'), { setRubReady, rubTonight } = await import('../src/systems/massageweek'), { setTeaseReady } = await import('../src/systems/desktease'), { takeAsk } = await import('../src/systems/asks');
const { towelNow, towelEsc, towelMove, towelDown, towelUp } = await import('../src/systems/towel'), { setTowelReady, towelOwed } = await import('../src/systems/towelweek'), { herStageSet } = await import('../src/systems/apartment'), { maxHp } = await import('../src/systems/stats'), { floorFights } = await import('../src/systems/curios'), { save, load } = await import('../src/systems/save'), { eclipseNow } = await import('../src/systems/eclipse');
let bad = 0; const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const DT = 1 / 60, freeze = () => { for (const h of S.g.heroes) { h.downed = false; h.hp = maxHp(h); } for (const e of N().enemies) { e.maxHp = 1e7; e.hp = 0.7e7; } };
/** What she asked for and what he did about it, in order. */
let log: string[] = [], visits = 0, was = '', seenAsk: object | null = null, answer: (kind: string) => string = () => 'go';
function tick() {
  if (!N().herAsk && N().mood > 50) N().mood = 30;   // nobody hides in this test: without this, enough catches pull the plug before the hour it waits for (#637)
  freeze(); step(DT); if (!S.g.night) return; const n = N(), k = n.herAsk, name = k ? (k.kind === 'feet' ? 'feet' : k.rub ? 'wine' : k.scene ? 'towel' : k.kind + ' as built') : '';
  if (n.visit.stage !== was) { if (was === 'idle' || was === '') visits += n.visit.stage !== 'idle' ? 1 : 0; was = n.visit.stage; }
  if (k && k !== seenAsk) { seenAsk = k; log.push(`${name} ${Math.floor(n.clock / 60) % 24}:${String(Math.floor(n.clock % 60)).padStart(2, '0')}`); if (eclipseNow() && !name.endsWith('as built')) ok(false, `${name} asked in the Eclipse`); }
  if (k && answer(name) !== 'ignore' && k.t < T.ASK_SEC - 1) { takeAsk(); if (k.scene) ok(!!towelNow() && !n.pre, 'his answer starts the scene at once, no away card'); }
  const r = rubNow(); if (r) { const a = answer('wine'); if (a === 'leave' && r.t > 1 && r.mode !== 'wine' && r.mode !== 'given') rubLeave(); else if (a === 'fell' && r.mode === 'ask' && !n.fallen) n.fallen = { kind: 'thrown', t: 0, floor: 1, items: 0, gold: 0, souls: 0, first: false, skip: null, town: false, fired: [], bag: [], gear: [{}, {}, {}, {}] } as any; else if (['wine', 'ask', 'end'].includes(r.mode) && r.t > 1) rubKey(); else if (r.mode === 'play' && r.n < 3) { r.spots.forEach(q => { q.p = 1; q.done = true; }); r.n = 3; r.react = 'release'; r.rt = 1.4; } }
  if (!r && n.fallen && !towelNow()) n.fallen = null;
}
const till = (f: () => boolean, s: number) => { for (let t = 0; t < s && S.g.night && !f(); t += DT) tick(); return f(); };
/** A weekend night in the middle of a fight that never ends. */
function night(day: number, clock?: number) {
  S.g.day = day; startNight(); S.g.howto = false; S.g.voice = null; log = []; visits = 0; was = ''; const n = N(); enterDungeon(1); for (let t = 0; t < 40 && !(n.phase === 'battle' && n.enemies.some(e => e.hp > 0)); t += DT) { freeze(); step(DT); }
  n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.tease.left = 0; n.mood = 0; if (clock) n.clock = clock; return n;
}
const over = () => { const n = N(); n.clock = Math.max(n.clock, 23.5 * 60); n.location = 'town'; n.phase = 'walk'; endNight('sleep'); };
const fresh = (o: object = {}) => { S.g = initialState(); Object.assign(S.g, { teased: ['mouse', 'kiss', 'legs'], rubs: { bed: { done: true, day: 1 } } }, o); };
/** The towel's answer: how he plays it. */
const play = (twice = false) => { let wait = 0; till(() => { const w = towelNow(); if (!w) return ++wait > 5; if (w.mode === 'ask' || w.mode === 'rise') { if (w.t > 1) { if (!w.grab) { towelMove(w.gx, w.gy + 60); towelDown(); } else towelMove(w.x + (twice ? 3 : -3), w.y); } } else towelUp(); return false; }, 60); };
setRubFoot(() => true); setTeaseReady(() => false);
const line = () => log.join(', ');
// Saturday's massage, each way
for (const [what, a, sat, sun] of [['done', 'go', 'wine', 'towel'], ['ignored', 'ignore', 'wine,towel', 'wine'], ['left early', 'leave', 'wine,towel', 'wine'], ['the party fell', 'fell', 'wine,towel', 'wine']] as const) {
  fresh(); let n = night(5, 21.5 * 60); answer = k => (k === 'wine' ? a : 'go'); const names = () => log.map(l => l.split(' ')[0]).join(); till(() => names().includes('towel') && !!towelNow() || n.clock > 25 * 60, 700);
  if (towelNow()) { const gw = S.g.goodwill = 20, clock = n.clock; play(what === 'ignored'); ok(S.g.goodwill === gw + T.ASK_GOODWILL && !!S.g.towelDone, `Saturday, the massage ${what}: the towel pays its Goodwill`); ok(n.clock > clock, 'the night ran on'); }
  till(() => N().clock > 25 * 60 - 5, 400); ok(names() === sat, `Saturday, the massage ${what}: ${line()}`); over();
  answer = () => 'go'; n = night(6); till(() => !!towelNow() || N().clock > 21 * 60 + 20, 300); if (towelNow()) { play(true); ok(!!S.g.towelDone && (n.wetTo ?? 0) > n.threat, 'pulled in: he drips in the webcam'); } till(() => N().clock > 21 * 60 + 25, 300); ok(names() === sun, `...Sunday: ${line() || 'nothing'}`);
  const last = log.at(-1)!.split(' ')[1].split(':'); ok(Number(last[0]) * 60 + Number(last[1]) <= T.RUB_ECL_TO + T.RUB_ECL_HOLD_MIN, 'before the Eclipse'); till(() => N().clock > 24.9 * 60, 500); ok(names() === sun, 'and nothing of it in the Eclipse');
}
// missed: no bath on Saturday at all
fresh(); let n = night(5, 21.5 * 60); over(); ok(S.g.rubs?.bath?.why === 'missed', 'Saturday ends early: the massage missed'); answer = k => (k === 'wine' ? 'leave' : 'go'); n = night(6); till(() => !!towelNow() || N().clock > 21 * 60 + 25, 300); ok(!!towelNow() && log.map(l => l.split(' ')[0]).join() === 'wine,towel', `Sunday, the second ask left early: ${line()}`); play();
fresh({ rubs: { bed: { done: true, day: 1 }, bath: { day: 5, why: 'missed', n: 1 } } }); answer = () => 'go'; n = night(6); till(() => N().clock > 21 * 60 + 25, 300); ok(log.map(l => l.split(' ')[0]).join() === 'wine' && towelOwed(), `Sunday, the second ask done: ${line()}; the towel waits for the next bath`);
// the bedroom massage still owed on Sunday: the towel first, then the bedroom
fresh({ rubs: { bed: { day: 3, why: 'left', n: 2 }, bath: { done: true, day: 5 } } }); n = night(6); till(() => !!towelNow(), 200); play(); till(() => N().clock > 21 * 60 + 25, 300); ok(log.map(l => l.split(' ')[0]).join() === 'towel,feet', `Sunday, both owed: ${line()}`);
// ignored
fresh({ rubs: { bed: { done: true, day: 1 }, bath: { done: true, day: 5 } } }); answer = () => 'ignore'; n = night(6); till(() => log.length > 0, 200); const mood = n.mood; till(() => !n.herAsk, 30); ok(n.mood >= mood + T.ASK_IGNORE_MOOD - 1 && n.visit.ask === 'towel' && !S.g.towelDone, `ignored: Mood +${T.ASK_IGNORE_MOOD}, she comes by the door in her towel, and she still wants that towel`);
answer = () => 'go'; n = night(12, 23 * 60 + 1); till(() => !!towelNow() || N().clock > 25 * 60, 400); ok(!!towelNow(), `...the next Saturday: ${line()}`); play();
// the party down before she has it
fresh({ rubs: { bed: { done: true, day: 1 }, bath: { done: true, day: 5 } } }); n = night(12, 23 * 60 + 1); till(() => !!towelNow(), 300); n.fallen = { kind: 'thrown', t: 0, floor: 1, items: 0, gold: 0, souls: 0, first: false, skip: null, town: false, fired: [], bag: [], gear: [{}, {}, {}, {}] } as any; const g0 = S.g.goodwill; till(() => !towelNow(), 8); ok(!S.g.towelDone && S.g.goodwill <= g0, 'the party fell: nothing paid, she asks again another bath');
// it doesn't fit: she stays in the water
fresh({ rubs: { bed: { done: true, day: 1 }, bath: { done: true, day: 5 } } }); n = night(12, 22 * 60); Object.assign(n.apt, { activity: 'bath', room: 'bathroom', moving: 0, t: 8, dur: 8, cued: false, towelAsk: true, towelScene: true, showerUsed: true, wineAt: -1, rubWine: false }); n.floor = T.CHECKPOINT_EVERY; n.battleIdx = floorFights() - 1; till(() => false, 30); ok(!n.herAsk && n.apt.activity === 'bath' && n.apt.t >= T.END_CUE_SEC - 0.1, 'a boss: she waits in the water'); n.floor = 1; n.battleIdx = 0; till(() => !!n.herAsk, 2); ok(!!n.herAsk?.scene, '...and asks when he is free');
// once a save, a reload, later ones
till(() => !!towelNow(), 8); save(); const saved = JSON.parse(store.get('lootnight.save.v3')!); ok(!saved.towelDone, 'not yet in the save'); towelEsc(); till(() => !towelNow(), 20); ok(JSON.parse(store.get('lootnight.save.v3')!).towelDone === true, 'done: in the save at once, mid-night'); S.g = initialState(); load(); ok(!!S.g.towelDone && !towelOwed(), 'a reload: it never comes back');
let built = 0; for (let i = 0; i < 60; i++) { S.g.day = 12; startNight(); const a = N().apt; Object.assign(a, { t: 0, moving: 0, cued: true, calm: 9e9, lastVisitEnd: 1e9 }); N().monitor = 'excel'; N().clock = 23 * 60; S.g.howto = false; S.g.voice = null; for (let t = 0; t < 3 && a.activity !== 'bath'; t += DT) { a.t = Math.min(a.t, 0.01); step(DT); } if (a.activity === 'bath') { if (a.towelScene) built = -999; if (a.towelAsk) built++; } } ok(built > 5, `later baths: the request as built, by chance (${built} of 60 nights)`);
// without its pictures
setTowelReady(() => false); fresh({ rubs: { bed: { done: true, day: 1 }, bath: { done: true, day: 5 } } }); n = night(5, 21.5 * 60); Object.assign(n.apt, { activity: 'bath', room: 'bathroom', moving: 0, t: 5, dur: 5, cued: false, towelAsk: true, wineAt: -1, showerUsed: true }); till(() => !!n.herAsk, 5); ok(n.herAsk?.kind === 'towel' && !n.herAsk.scene, 'a release: the towel as built'); till(() => !!n.pre, 8); ok(n.pre?.id === 'towel' && n.pre.max === T.TOWEL_AWAY_SEC, '...with its 10 s away'); setTowelReady(() => true);
// the Eclipse's Sunday (#633): after that short bath she gets ready at the mirror, as long as a bath used to take; no other night
setTowelReady(() => true); fresh({ rubs: { bed: { done: true, day: 1 }, bath: { done: true, day: 5 } } }); answer = () => 'go'; n = night(6); till(() => !!towelNow(), 300); play(); let at = 0, secs = 0, early = false, looks = new Set<string>();
till(() => { const a = N().apt; if (a.activity === 'mask' && a.dressing) { if (!eclipseNow()) early = true; if (!at) at = N().clock; if (a.moving <= 0 && a.room === 'bathroom' && N().visit.stage === 'idle') secs += DT; looks.add(herStageSet()); N().noise = 0; } return at > 0 && a.activity !== 'mask' && N().visit.stage === 'idle'; }, 900);
ok(at >= T.ECL_FROM && !early, `Sunday: she gets ready from ${Math.floor(at / 60)}:${String(Math.floor(at % 60)).padStart(2, '0')}, in the Eclipse`); ok(secs >= 119 && secs <= 151, `...for ${secs.toFixed(0)} s, as long as a bath`); ok([...looks].join() === 'mirror', 'at the mirror, never the sheet mask');
let twice = false; till(() => { if (N().apt.dressing && N().apt.activity === 'mask') twice = true; return N().clock > T.ECL_TO - 5; }, 900); ok(!twice, 'once that night');
fresh({ towelDone: true, rubs: { bed: { done: true, day: 1 }, bath: { done: true, day: 5 } } }); n = night(6); let any = false; till(() => { if (N().apt.dressing) any = true; return N().clock > 24.5 * 60; }, 900); ok(!any, 'a Sunday without that bath: as built');
void setRubReady; void rubTonight; void visits;
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
