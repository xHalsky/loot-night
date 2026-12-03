// Ravenhold's chat (#252): the pool passes its check, the cast keeps its role mix and a third of it changes hands each night, and
// a seeded 20-minute soak of the scheduler: no line twice within 15 minutes, no category twice in a row, no speaker twice in a
// row, one bubble at a time, every name speaks only from its persona's weights, threads never resolve, the bubbles are no busier
// than the old town's, and the chat never draws from the game's random.
// Run: npx tsx test/townchat.ts
import { writeFileSync, mkdirSync } from 'node:fs';
import { T } from '../src/config/tuning';
import { S, initialState } from '../src/core/state';
import { townReset, townBank } from '../src/ui/prefs';
import { SINGLES, THREADS, WEIGHTS, NAMES, PERSONAS, CATS, GATE_PERSONAS, RUNNER_PERSONAS, type Cat, type Persona } from '../src/data/townchat';
import * as C from '../src/systems/townchat';
import { checkTown, townNames, lineFails, expand } from '../tools/townchat-check/check';

let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const g = S as unknown as { g: ReturnType<typeof initialState> };
g.g = initialState();

// 1. the pool and its check
const res = checkTown();
ok(res.fails.length === 0, `the pool passes its check (${res.total} lines: ${res.singles} singles, ${res.threads} threads of ${res.threadLines} turns; ${res.names} names; ${res.fails.length} failures${res.fails[0] ? ': ' + res.fails[0] : ''})`);
const bad = (text: string, where: string[] = ['any']) => lineFails({ text, where, id: 'x' }).length > 0;
ok(bad('x'.repeat(27)) && !bad('x'.repeat(26)), 'a line over 26 characters fails, 26 is fine');
ok(bad('where is {building}, please?', ['any']), 'a slot is counted at its largest (a building name makes it over)');
ok(!bad('where is {building}?', ['any']), '...and a line that fits every building passes');
ok(bad('wait — go') && bad('git gud') && bad('my wife says bed') && bad('lol'), 'an em dash, a meme and her all fail');
ok(Object.values(townNames()).includes('Salvage Forge') && !Object.values(townNames()).includes('Defiled Cathedral'), "the building names come from the town's own data");
ok(expand('{building}', ['forge']).join() === 'Salvage Forge', "a door line's {building} is its own door's");
const share = Math.max(...CATS.map(c => res.byCat[c])) / res.total;
ok(share <= 0.2, `no category over about 20% of the pool (the biggest ${(100 * share).toFixed(1)}%)`);
ok(NAMES.length >= 30 && PERSONAS.every(p => NAMES.filter(n => n.persona === p).length >= 3) && PERSONAS.every(p => SINGLES.filter(l => l.persona === p).length >= 8), 'at least 30 names, 3 for every persona, 8 own lines for every persona');
ok(THREADS.every(t => t.lines.length >= 2 && t.lines.length <= 3) && THREADS.length >= 28, `${THREADS.length} threads, each of 2 to 3 turns`);

// 2. the cast
townReset(1234); C.townChatReset();
const casts = [0, 1, 2, 3, 4].map(n => C.townCast(n));
ok(casts.every(c => c.members.length === 13 && c.members.filter(m => m.gate != null).length === 4 && c.members.filter(m => m.dance).length === 1 && c.members.filter(m => m.gate == null && !m.dance).length === 8), 'every cast: 4 gate waiters, 7 runners, 1 dancer, and the portal runner');
ok(casts.every(c => new Set(c.members.map(m => m.name)).size === 13 && c.members[12].name === 'Sir Pwnsalot'), 'no name twice; the portal runner is in every cast');
ok(casts.every(c => c.members.slice(0, 4).every((m, i) => m.persona === GATE_PERSONAS[i] && m.gate === i) && c.members.slice(4, 11).every((m, i) => m.persona === RUNNER_PERSONAS[i]) && c.members[11].persona === 'social'), 'every seat has its persona');
ok(casts.every(c => c.members.every(m => NAMES.find(n => n.name === m.name)!.persona === m.persona)), 'a name is its persona for good');
ok(casts.every(c => c.members[1].hop === 1.1 && c.members[3].hop === 0.8 && !c.members[0].hop && !c.members[2].hop), 'the second and the fourth at the gate hop, as before');
const changed = casts.slice(1).map((c, i) => c.members.slice(0, 12).filter((m, k) => m.name !== casts[i].members[k].name).length);
ok(changed.every(n => n === T.TOWNCHAT_ROTATE), `a third of the seats changes hands each night (${changed.join(', ')} of 12)`);
ok(C.townCast(4) === casts[4] && C.townCast(4).id === casts[4].id, 'a second visit in the same night finds the same cast');
C.townChatReset();
ok(C.townCast(4).id === casts[4].id && townBank().cast?.night === 4, 'a reload of the page finds the same cast (it is in the prefs bank)');
const seen = new Set(casts.flatMap(c => c.members.map(m => m.name)));
ok(seen.size > 16 && seen.size <= 33, `over five nights ${seen.size} different names were in town`);
const back = casts.slice(2).some((c, i) => c.members.some(m => m.name !== 'Sir Pwnsalot' && !casts[i + 1].members.some(x => x.name === m.name) && casts[i].members.some(x => x.name === m.name)));
ok(back, 'a regular who left comes back after a night away');
ok(casts.every(c => c.members.filter(m => m.persona === 'waiter').every(m => !!m.role)), 'a waiter has his one missing role');

// 3. the soak: seeded, 20 minutes (two halves, a reload between them), then four more nights of five minutes
function mulberry(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const PLACES = ['street', 'street', 'street', 'street', 'square', 'gate', 'door:merchant', 'door:auction', 'door:appraiser', 'door:forge', 'door:treasury', 'door:inn'];
const CTX = { names: { appraiser: 'Appraiser', auction: 'Auction House', merchant: 'Merchant', forge: 'Salvage Forge', inn: 'Inn', treasury: 'Treasury' } };
type Rec = C.Cur & { place: string; whereOk: boolean };
function soak(seed: number, nights: number[], secs: number, label: string) {
  C.townChatReset();   // a page: the chat starts from nothing (the bank stays)
  const R = mulberry(seed), log: Rec[] = [], draws = { n: 0 }, rb = Math.random; Math.random = () => { draws.n++; return rb(); };
  let t0 = townBank().clock, stalls = 0, t = 0, worstIdle = 0, idleSince = 0;
  for (const night of nights) {
    g.g.nightsPlayed = night;
    const cast = C.townCast(night);
    const st = cast.members.map(m => ({ m, place: m.gate != null ? 'gate' : m.dance ? 'square' : PLACES[Math.floor(R() * PLACES.length)], x: 150 + R() * 340, y: 90 + R() * 190, until: 40, moveAt: R() * 20 }));
    st.forEach(s => { if (s.m.gate != null) { s.x = 300 + s.m.gate * 12; s.y = 140; } if (s.m.dance) { s.x = 330; s.y = 210; } });
    const end = t + secs;
    for (; t < end; t += 0.05) {
      for (const s of st) if (t >= s.moveAt && s.m.gate == null && !s.m.dance) { s.place = PLACES[Math.floor(R() * PLACES.length)]; s.x = 120 + R() * 400; s.y = 90 + R() * 200; s.moveAt = t + 8 + R() * 25; s.until = R() < 0.15 ? 3 : 30; }
      const heads: C.Head[] = st.map(s => ({ p: s.m, x: s.x, y: s.y, vis: R() > 0.02, steps: false, until: s.until, place: s.place }));
      const before = C.state.cur;
      if (before && !heads.some(h => h.p === before.p)) { before.e = Math.min(before.e, t); before.cut = true; }   // his speaker left town: the renderer cuts the bubble
      C.tick(t, heads, () => R() > 0.06, false, CTX);
      const cur = C.state.cur;
      if (cur && cur !== before) {
        const h = heads.find(x => x.p === cur.p)!;
        const ent = cur.th != null ? THREADS[cur.th] : SINGLES.find(l => l.text === cur.tpl)!;
        const w = ent.where, p = h.place;
        log.push(Object.assign(cur, { place: p, whereOk: !!cur.idx || w.includes('any') || w.includes(p as never) || (p.startsWith('door:') && (w.includes('door') || w.includes(p.slice(5) as never))) }));
      }
      if (cur) idleSince = t; else worstIdle = Math.max(worstIdle, t - idleSince);
    }
  }
  Math.random = rb;
  if (C.state.cur) { C.state.cur.e = Math.min(C.state.cur.e, t); C.state.cur.cut = true; }   // the page is closed on a bubble
  return { log, draws: draws.n, secs: t, worstIdle, label, clock0: t0 };
}
const keyOf = (r: C.Cur) => r.th != null ? 't|' + THREADS[r.th].lines[0].text : 's|' + r.tpl;
function audit(name: string, r: ReturnType<typeof soak>) {
  const L = r.log;
  ok(L.length > r.secs / 12, `${name}: ${L.length} bubbles in ${(r.secs / 60).toFixed(0)} min (${(L.length / (r.secs / 60)).toFixed(1)} a minute)`);
  ok(L.every((x, i) => i === 0 || x.s >= L[i - 1].e - 1e-9), `${name}: one bubble at a time (no two overlap)`);
  ok(L.every((x, i) => i === 0 || x.p.name !== L[i - 1].p.name), `${name}: never the same speaker twice in a row`);
  ok(L.every((x, i) => i === 0 || x.turn === L[i - 1].turn || x.cat !== L[i - 1].cat), `${name}: no category twice in a row (a thread's own turns aside)`);
  const last = new Map<string, number>(); let rep = 0, worst = 1e9;
  for (const x of L) { if (x.idx) continue; const k = keyOf(x), p = last.get(k); if (p != null) { worst = Math.min(worst, x.s - p); if (x.s - p < T.TOWNCHAT_REPEAT_SEC) rep++; } last.set(k, x.s); }
  ok(rep === 0, `${name}: no line again within 15 min (closest repeat ${worst > 1e8 ? 'none' : (worst / 60).toFixed(1) + ' min'})`);
  ok(L.every(x => (x.p.persona ? (WEIGHTS[x.p.persona][x.cat] ?? 0) > 0 : false)), `${name}: every name speaks only from its persona's weights`);
  ok(L.every(x => { if (x.th != null || x.idx != null) return true; const l = SINGLES.find(s => s.text === x.tpl)!; return !l.persona || l.persona === x.p.persona; }), `${name}: a persona's own lines are only ever said by that persona`);
  ok(L.every(x => x.whereOk), `${name}: every line is said at a place it may be said`);
  ok(L.every(x => x.line.length <= 26 && !/\{/.test(x.line)), `${name}: every line said is 26 characters or fewer, every slot filled`);
  const turns = new Set(L.map(x => x.turn)).size, threads = new Set(L.filter(x => x.th != null).map(x => x.turn)).size;
  ok(threads / turns > 0.12 && threads / turns < 0.32, `${name}: about 1 turn in 4 is a thread (${threads} of ${turns}, ${(100 * threads / turns).toFixed(0)}%)`);
  const reps = L.filter((x, i) => x.idx && i > 0 && L[i - 1].turn === x.turn);
  ok(reps.length > 0 && reps.every(x => { const prev = L.find(y => y.turn === x.turn && y.idx === x.idx! - 1)!; const d = x.s - prev.e; return d >= T.TOWNCHAT_REPLY_SEC[0] - 1e-9 && d <= T.TOWNCHAT_REPLY_SEC[1] + T.TOWNCHAT_THREAD_WAIT_SEC + 0.1; }), `${name}: an answer comes 0.5 to 1.0 s after the bubble before it (${reps.length} answers)`);
  ok(L.filter(x => x.idx === 0).every(x => { const th = THREADS[x.th!]; return L.filter(y => y.turn === x.turn).length <= th.lines.length; }), `${name}: a thread never goes on past its own turns (they never resolve)`);
  const gaps = L.filter((x, i) => i && x.turn !== L[i - 1].turn).map((x, i) => x.s - L.filter(y => y.turn === x.turn - 1).slice(-1)[0]?.e).filter(v => Number.isFinite(v));
  ok(gaps.every(v => v >= T.TOWNCHAT_GAP_SEC[0] - 1e-9), `${name}: at least ${T.TOWNCHAT_GAP_SEC[0]} s between two turns (the shortest ${Math.min(...gaps).toFixed(2)} s)`);
  ok(r.worstIdle < 14, `${name}: never silent for long (the longest quiet ${r.worstIdle.toFixed(1)} s)`);
  ok(PERSONAS.every(p => L.some(x => x.p.persona === p)), `${name}: every persona spoke`);
  ok(r.draws === 0, `${name}: the chat never draws from the game's random (${r.draws})`);
}

townReset(777);
const a = soak(1, [10], 600, '20 min soak, first 10 min');
// the page is reloaded: the chat starts from nothing, the decks are kept
const b = soak(2, [10], 600, 'second 10 min');
// (the second half starts its own clock at 0: shift it to follow the first)
const cont = { log: [...a.log, ...b.log.map(x => ({ ...x, s: x.s + 600, e: x.e + 600 }))], draws: a.draws + b.draws, secs: 1200, worstIdle: Math.max(a.worstIdle, b.worstIdle), label: '', clock0: 0 };
audit('20 min soak (seeded, a reload at 10 min)', cont);
// the old town's pace: 50 lines, 2.2 s + 0.08 s a character (2.6 to 4.4), then 1.2 to 3.4 s: about 5.6 s a bubble
const oldRate = 60 / (3.34 + 2.3), newRate = cont.log.length / 20;
ok(newRate <= oldRate * 1.05, `the bubbles are no busier than the old town's (${newRate.toFixed(1)} a minute against ${oldRate.toFixed(1)})`);
mkdirSync('test/shots', { recursive: true });
const fmt = (r: Rec | C.Cur, at = 0) => `${(r.s + at).toFixed(1).padStart(7)} s  t${String(r.turn).padStart(3)}${r.th != null ? '.' + (r.idx! + 1) : '  '} ${r.cat.padEnd(7)} ${r.p.name.padEnd(12)} (${r.p.persona})`.padEnd(54) + ' ' + r.line;
writeFileSync('test/shots/townchat-soak.log', [...a.log.map(x => fmt(x)), '--- the town is left and entered again (the decks are kept) ---', ...b.log.map(x => fmt(x, 600))].join('\n') + '\n');

// five nights, five minutes each, a new cast every night: the same rules hold across them
townReset(31337);
const five = soak(3, [0, 1, 2, 3, 4], 300, '5 nights');
audit('5 nights of 5 min (a new cast each night)', five);
const castNames = new Set(five.log.map(x => x.p.name));
ok(castNames.size >= 20, `the five nights' bubbles came from ${castNames.size} different names`);

// 4. the same seed gives the same chat; the decks are in the prefs, not the save
const hashOf = (r: ReturnType<typeof soak>) => r.log.map(x => x.line).join('|');
townReset(99); const h1 = hashOf(soak(5, [3], 120, 'x'));
townReset(99); const h2 = hashOf(soak(5, [3], 120, 'x'));
ok(h1 === h2 && h1.length > 100, 'the same seed, the same chat');
ok(Object.keys(townBank().decks).length > 0 && !('town' in (S.g as object)) && JSON.parse(JSON.stringify(townBank())).decks, 'the decks are in the prefs bank, not the save');
ok(THREADS.every(t => t.lines.length <= 3) && SINGLES.every(l => l.text.length <= 26 + 24), 'sane pool');

console.log(fails ? `${fails} FAILED` : 'all passed');
if (fails) process.exit(1);
