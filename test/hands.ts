// The scenes that wait for a night (claude/loot-night-lotion-photos-tights.md, #634 to #636) as rules, through the game's own steps: each starts, ends by itself with nobody at the mouse, and ends at Esc; nothing of the night or the save moves.
// The photos: what she says to what is really in the frame, the poses, four bad ones, the polaroids. npx tsx test/hands.ts
const store = new Map<string, string>();
(globalThis as unknown as { localStorage: unknown }).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v); }, removeItem: (k: string) => { store.delete(k); } };
await import('./lib/headless');
import { readFileSync } from 'node:fs';
const { HANDS: H } = await import('../src/config/tuning'), { S, N, initialState } = await import('../src/core/state'), { step } = await import('../src/core/loop'), { startNight } = await import('../src/systems/night'), { HAND_IDS } = await import('../src/config/handArt');
const { handStart, handNow, handEsc, handMove, handDown, handUp, handDid } = await import('../src/hands/shell'), P = await import('../src/hands/photo'), G = await import('../src/hands/tights');
type Kind = Parameters<typeof handStart>[0];
let bad = 0; const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const DT = 1 / 60; let heard: string[] = [], lines: string[] = [], lk = 0;
const tick = () => { step(DT); const h = handNow(); if (h && h.lk !== lk) { lk = h.lk; if (h.line) lines.push(h.line); } heard.push(...handDid()); };
const till = (f: () => boolean, s: number) => { for (let t = 0; t < s && !f(); t += DT) tick(); return f(); };
const begin = (k: Kind) => { heard = []; lines = []; lk = 0; handStart(k); return handNow()!; };
S.g = initialState(); S.g.day = 2; startNight(); S.g.howto = false; S.g.voice = null; for (let i = 0; i < 60; i++) step(DT);
/** Everything her side of the night and the save hold, that a scene must leave alone. */
const mine = () => { const n = N(); return JSON.stringify([S.g.goodwill, S.g.cash, S.g.teased, S.g.rubs, n.visit.stage, n.noise, Math.round(n.apt.t), n.apt.activity, S.g.night!.herAsk]); };
const KINDS: Kind[] = ['photo', 'tights'], LONG: Record<Kind, number> = { photo: 80, tights: 40, lotion: 85 };
for (const k of KINDS) {
  const was = mine(), saved = store.get('lootnight.save.v3'); begin(k); const a = N().threat; let t = 0; while (handNow() && t < 200) { tick(); t += DT; } ok(!handNow() && t < LONG[k], `${k}: left alone it ends by itself after ${t.toFixed(0)} s`);
  ok(mine() === was && store.get('lootnight.save.v3') === saved, `${k}: the Goodwill, the money, the flat and the save are as they were`); ok(N().threat > a, `${k}: the night ran on`);
  const h = begin(k); till(() => h.t > 0.4, 2); handEsc(); ok(till(() => !handNow(), 1), `${k}: Esc ends it`);
}
// the photos: what is really in the frame
const box = (x: number, y: number) => [x, y, P.PHOTO_SCREEN.w, P.PHOTO_SCREEN.h] as const, says = (pose: number, x: number, y: number) => { const j = P.photoJudge(pose, box(x, y)); return [j.ok, j.line[0], j.cap].join('|'); };
ok(says(1, 245, 8) === 'true|Delete that one.|delete??' && says(2, 245, 8) === 'true|Oh. That one is cute.|cute' && says(3, 245, 8) === 'true|...Keep that one.|keep.', 'a good photo of each pose has its own answer');
ok(says(1, 245, 11 + H.PHOTO_HAIR_PX) === 'true|Delete that one.|delete??' && says(1, 245, 11 + H.PHOTO_HAIR_PX + 1).startsWith('false|You cut off the top of my head.'), 'her hair: cut off a little is fine, one pixel more is not');
ok(says(1, 245, 80).startsWith('false|You cut my head off.') && says(1, 250, 109).startsWith('false|My eyes are up here.') && says(1, 200, 147).startsWith('false|Those are my knees.'), 'half a face, her chest, her knees');
for (const [x, y, s] of [[0, 30, "That's the lamp."], [440, 7, "That's the window, babe."], [0, 147, "That's the duvet."], [480, 147, "That's a blanket."]] as const) ok(says(1, x, y).startsWith('false|' + s), s);
// played: a lamp, then three good ones
const click = (x: number, y: number) => { handMove(x, y); for (let i = 0; i < 60; i++) tick(); handDown(); handUp(); till(() => { const d = P.photoHand()?.d; return !d || !d.next && d.busy <= 0 && !d.after; }, 6); };
let h = begin('photo'); till(() => h.mode === 'shoot' && h.t > 0.5, 3); const d = P.photoHand()!.d; click(60, 100); ok(lines.at(-1) === "That's the lamp." && d.pose === 1, 'the lamp: her answer, the same pose'); click(303, 100); ok(d.pose === 2, 'a good one: the next pose'); click(303, 100); click(303, 100);
ok(till(() => h.mode === 'grab', 4) && lines.at(-1) === 'My turn!' || lines.includes('My turn!') || till(() => lines.includes('My turn!'), 2), '"My turn!"'); ok(till(() => h.mode === 'end', 8) && h.line === 'Yours is my favourite.', 'the polaroids, and "Yours is my favourite."');
const A = P.photoAlbum(d); ok(A.length === 5 && A[4] === null && A.slice(0, 4).every((s, i) => s === d.shots[i]) && d.shots[0].cap === 'art' && d.shots[3].cap === 'keep.', 'the polaroids are the shots he took, then the one of him'); ok(d.shots.every(s => s.x === Math.round(s.x)) && Math.abs(d.shots[0].x - 1) <= 1, 'each from where he aimed'); ok(heard.filter(s => s === 'shutter').length === 5, 'five shutters'); till(() => !handNow(), 9);
h = begin('photo'); till(() => h.mode === 'shoot' && h.t > 0.5, 3); for (let i = 0; i < 4; i++) click(60, 100); ok(P.photoHand()!.d.pose === 2, 'four bad ones move on too'); handEsc(); till(() => !handNow(), 1);
// the tights: any way he pulls, two places they stick, the snap, his free hand
const T = () => G.tightsHand()!.d, hold = (x: number, y: number, s: number) => { handMove(107, 107); handDown(); handMove(x, y); for (let t = 0; t < s; t += DT) tick(); };
for (const [n, x, y] of [['up', 107, 4], ['down', 107, 320], ['right', 330, 107], ['across her legs', 300, 260]] as const) { h = begin('tights'); till(() => h.mode === 'pull', 3); hold(x, y, 1); ok(T().grab && T().p > 0.03, `pulled ${n}: they come off`); handEsc(); till(() => !handNow(), 1); }
h = begin('tights'); till(() => h.mode === 'pull', 3); handMove(300, 200); handDown(); handMove(400, 250); tick(); ok(!T().grab, 'only her toes can be held'); handUp();
hold(230, 107, 8); ok(Math.abs(T().p - H.TIGHTS_STICK[0]) < 1e-6 && lines.includes('Those are my knees. Harder.'), 'a soft pull sticks at her knees, and she says so'); handUp(); ok(T().hit > 0.9 && T().snaps === 1 && G.TIGHTS_LINES.snap.some(l => l === h.line) && h.face === 'laugh', 'let go: in his face, and she laughs'); till(() => heard.includes('laugh'), 1);
hold(400, 250, 1.6); ok(T().stuck === 1 && T().p > H.TIGHTS_STICK[0], 'a hard one gets past them'); handUp(); for (let i = 0; i < 90; i++) tick(); ok(T().p >= H.TIGHTS_STICK[0], '...and they never go back over her knees'); hold(400, 250, 0.1); ok(till(() => h.mode === 'fly', 20), 'the last pull: they fly off, him with them');
ok(till(() => h.line === 'Freedom.', 8) && T().toes === 3 && h.mode === 'floor', '"Freedom.", all her toes spread'); const seen = new Set<number>(); ok(till(() => { seen.add(T().toes); return h.line === 'You can keep those.'; }, 6) && [0, 1, 2, 3].every(k => seen.has(k)), 'then the wiggle, foot by foot'); handUp(); till(() => h.mode === 'end' && h.t > 1, 4); handDown(); handUp(); ok(till(() => !handNow(), 1), 'a click after her last word: the raid');
for (const f of ['shell', ...KINDS]) ok([...readFileSync(`src/hands/${f}.ts`, 'utf8').matchAll(/from '([^']+)'/g)].every(m => ['../config/tuning', '../core/state', '../systems/plog', './shell'].includes(m[1])), `${f}.ts reaches no rule of the night: no Mood, no pay`);
// the pictures, and nothing else of the game knows
const view = readFileSync('src/hands/view.ts', 'utf8'), ids = [...view.slice(view.indexOf('HAND_PICS'), view.indexOf('};', view.indexOf('HAND_PICS'))).matchAll(/'([a-z]+_[a-z0-9_]+)'/g)].map(m => m[1]); ok(ids.sort().join() === HAND_IDS.map(x => x[0]).sort().join(), `every picture is a listed placeholder (${ids.length})`);
for (const [k, all] of [['photo', P.PHOTO_LINES], ['tights', G.TIGHTS_LINES]] as const) ok(!JSON.stringify(all).includes('—') && !JSON.stringify(all).includes('–'), `${k}: no dashes in her lines`);
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
