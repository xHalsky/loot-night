// The Eclipse's dressing (E5, #538) and its teasers through week one (E6, #547) as rules: the login's plate grows from Tuesday to Saturday
// and is week one's alone; the town's moon is eaten a little more each night; the boys' exchange a night, lowercase, never a mechanic, never
// her, with its screenshot, which stays in their chat; the strangers' lines on their nights only, from the chat's own dice.
import { S, N, initialState } from '../src/core/state';
import { T } from '../src/config/tuning';
import { startNight } from '../src/systems/night';
import { chatDown } from '../src/systems/week';
import { boysLog, boysPush, boysRead, boysUnread } from '../src/systems/messages';
import { openShot, closePhoto, isShot } from '../src/systems/selfies';
import { launchEvent, townMoon, shotData } from '../src/render/eclipseView';
import { FIRST_CHAT, NIGHT_CHAT, TEASE, SHOTS, replayChat } from '../src/data/voice';
import { ECLIPSE_LINES, ECLIPSE_FIRST, ECLIPSE_LATE, TOTALITY_LINE, TEASE_EARLY, TEASE_FIVE, TEASE_MID, TEASE_THU, TEASE_FRI, TEASE_SAT, TEASE_CLOCK, TEASE_SUNDAY, SINGLES } from '../src/data/townchat';
import { eventLines } from '../src/systems/townchat';
import { walk } from './scripts/townwalk';
import { lineFails } from '../tools/townchat-check/check';
let bad = 0; const ok = (c: boolean, w: string) => { console.log((c ? 'ok   ' : 'FAIL ') + w); if (!c) bad++; };
const on = (day: number, keep = false) => { if (!keep) S.g = initialState(); S.g.day = day; startNight(); if (!keep) { S.g.voice = null; S.g.howto = false; } S.g.screen = 'night'; };
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

// the login's plate and the moon
const ev = [0, 1, 2, 3, 4, 5, 6, 7, 13].map(d => { on(d); return launchEvent(); });
ok(ev.slice(0, 7).map(e => e!.stage).join() === 'none,count,name,name,full,full,none', 'the plate: none on Monday, a moon and a number, the name, then all of it; Sunday the sky itself');
ok(ev.slice(1, 6).map(e => e!.left).join() === '5,4,3,2,1' && ev[4]!.lines[1] === '2 nights' && ev[5]!.lines[1] === '1 night', 'it counts down: 5, 4, 3, "2 nights", "1 night"');
ok(ev[4]!.when === 'Sunday, 21:30 to 01:00' && ev[6]!.left === 0 && ev[6]!.tonight === 'TONIGHT 21:30 TO 01:00', `its hours are the event's (${ev[4]!.when}); Sunday: ${ev[6]!.tonight}`);
ok(ev[7] === null && ev[8] === null, 'week two: none');
const moons = [0, 1, 2, 3, 4, 5, 6, 7, 12].map(d => { on(d); return townMoon(); });
ok(moons.slice(0, 6).every((m, i) => m! > (i ? moons[i - 1]! : 0.05) && m! < 1) && moons[6] === null && moons[7] === null && moons[8] === null, `the town's moon: ${moons.slice(0, 6).join(', ')} eaten; Sunday the eclipse's own, week two whole`);
ok(ev.slice(1, 6).every((e, i) => e!.moon === moons[i + 1]), "the plate's moon is the town's");

// the boys
const all = Object.values(TEASE).flat(), said = all.map(l => l[1]);
ok(DAYS.every(d => TEASE[d]?.length >= 1 && TEASE[d].length <= 2) && said.every(l => l.replace(/\b[A-Z]{2,}\b/g, '') === l.replace(/\b[A-Z]{2,}\b/g, '').toLowerCase() && !/[\u2013\u2014]/.test(l)), 'an exchange a night, one or two lines, lowercase');
ok(said.every(l => !/jessie|she |her\b|girl|your thing|you know what sunday/i.test(l) && !/space|bank|wipe|\bhold |drop|click|press/i.test(l)), 'never about her, never how to play');
ok(DAYS.slice(1).every(d => TEASE[d].every((l, i) => NIGHT_CHAT[d][i] === l) && NIGHT_CHAT[d].length - TEASE[d].length === 2), "it opens each night's chat, in the place of one usual bubble");
ok(FIRST_CHAT.length === 7 && TEASE.Monday.every(l => FIRST_CHAT.includes(l)) && ![...FIRST_CHAT, ...Object.values(NIGHT_CHAT).flat()].some(l => /isnt sunday your thing|you know what sunday is|clearing my whole sunday|not that im counting|eclipse is sunday/.test(l[1])), "Monday's hint in a chat as long as before; E5's lines gone");
ok(DAYS.map(d => TEASE[d].filter(l => l[2]).length).join() === '0,1,1,1,1,1,0' && all.every(l => !l[2] || isShot(l[2])) && new Set(all.map(l => l[2]).filter(Boolean)).size === Object.keys(SHOTS).length, 'a screenshot Tuesday to Saturday, all five');
ok(DAYS.every(d => replayChat(d).length === 4 && TEASE[d].every(l => replayChat(d).includes(l))), "a replayed night says its night's lines again");
const sh = shotData();
ok(sh.sword.some(l => /best legendary/.test(l[1])) && sh.sword[0][1] === 'Halo-Breaker' && sh.four.cols.length === 4 && sh.four.cols.every(c => !c.hot) && !sh.four.close, 'the screenshots take their words from the tier itself');
const uid0 = (on(3), S.g.uid); shotData(); ok(S.g.uid === uid0, '...and make no item');

// their chat keeps the screenshots
S.g = initialState(); on(1, true); chatDown();
let th = S.g.boysThread!; ok(th.filter(l => l.s === 'photo').length === 1 && boysUnread() > 0, 'Tuesday: in their chat, unread until it is seen');
boysRead(); ok(boysUnread() === 0, 'their chat opened: read');
on(2, true); const gw = S.g.goodwill; openShot('shot_teaser'); ok(N().photo?.key === 'shot_teaser' && S.g.goodwill === gw, 'opened while the chat is up: no Goodwill'); closePhoto(); chatDown();
th = S.g.boysThread!; ok(th.filter(l => l.s === 'photo').map(l => l.text).join() === 'shot_leak,shot_teaser' && boysUnread() === 0, 'Wednesday: both there, seen at 20:00 is read');
boysLog([['l', 'Billy: raid?'], ['r', 'one more floor']]); th = S.g.boysThread!;
ok(th.map(l => l.s).join() === 'l,photo,l,photo,l,r' && th[0].text === 'Billy: leaked from the test server', "a call's exchange keeps them, each under its line");
for (let i = 0; i < 40; i++) boysPush(`Mike: ${i}`, T.BOYS_THREAD_MAX); th = S.g.boysThread!;
ok(th.length === T.BOYS_THREAD_MAX && th.filter(l => l.s === 'photo').length === 2 && th[th.length - 1].text === 'Mike: 39', 'forty texts later too');
on(2, true); chatDown(); th = S.g.boysThread!; ok(th.filter(l => l.text === 'shot_teaser').length === 1 && th.filter(l => /its official/.test(l.text)).length === 1 && boysUnread() === 0, 'a replayed night sends it again: one of each, still read');

// the strangers
const HOURS = TEASE_CLOCK.map(c => c[2]), POOL = [...ECLIPSE_LINES, ...ECLIPSE_FIRST, ...ECLIPSE_LATE, TOTALITY_LINE, ...TEASE_EARLY, ...TEASE_FIVE, ...TEASE_MID, ...TEASE_THU, ...TEASE_FRI, ...TEASE_SAT, ...HOURS, ...TEASE_SUNDAY], EV = new Set(POOL);
const talk = (day: number, clock: number, secs = 600) => {   // a walking crowd (test/scripts/townwalk.ts): one that stands still falls silent after 8 minutes
  on(day); N().clock = clock; const r = Math.random; let calls = 0; Math.random = () => { calls++; return r(); };
  const lines = walk(77 + day, secs).map(x => x.line); Math.random = r;
  return { lines, ev: lines.filter(l => EV.has(l)), calls };
};
const H20 = 20 * 60, W = [0, 1, 2, 3, 4, 5].map(d => talk(d, H20 + 30));
const share = (w: { ev: string[]; lines: string[] }) => w.ev.length / w.lines.length;
ok(W[0].ev.every(l => TEASE_EARLY.includes(l)) && W[1].ev.every(l => TEASE_EARLY.includes(l) || TEASE_FIVE.includes(l)), "Monday and Tuesday: only the hints, the login's 5 on Tuesday alone");
ok(TEASE_EARLY.length === 20 && TEASE_FIVE.length === 6 && [...TEASE_EARLY, ...TEASE_FIVE].every(l => l.length <= 26), '20 lines on Monday, 26 on Tuesday, 26 characters at most (#548)');
const long = [0, 1].map(d => talk(d, H20 + 30, 900));   // fifteen minutes in town without a break: they don't run out
ok(long.every(w => share(w) > 0.06 && share(w) < 0.2 && new Set(w.ev).size === w.ev.length), `their share holds for 15 minutes, none twice (${long.map(w => `${w.ev.length} of ${w.lines.length}`).join(', ')})`);
const pools = [2, 3, 4, 5].map(d => { on(d); return eventLines()!.lines; });
ok(pools.map(p => p.length).join() === '21,23,27,31' && !pools[0].some(l => TEASE_THU.includes(l)) && !pools[1].some(l => TEASE_FRI.includes(l)) && !pools[2].some(l => TEASE_SAT.includes(l)), 'Wednesday to Saturday: 21, 23, 27 and 31 lines, each from its night (#549)');
ok(W.slice(2).every((w, i) => w.ev.length >= 5 && w.ev.every(l => pools[i].includes(l))), `Wednesday to Saturday: only their night's (${W.slice(2).map(w => w.ev.length).join(', ')} in 10 minutes)`);
const long4 = [2, 3, 4, 5].map(d => talk(d, H20 + 30, 900)); ok(long4.every(w => new Set(w.ev).size === w.ev.length && share(w) > 0.1), `...and none twice in 15 minutes (${long4.map(w => `${w.ev.length} of ${w.lines.length}`).join(', ')})`);
ok(W.every(w => new Set(w.ev).size === w.ev.length), 'none twice in those 10 minutes');
const s0 = talk(6, H20 + 5), s1 = talk(6, H20 + 50), s2 = talk(6, T.ECL_FROM + 5), s3 = talk(6, T.ECL_TOTAL + 5, 1200), wk2 = talk(13, H20);
const at = (c: number) => { on(6); N().clock = c; return eventLines()!.lines.filter(l => HOURS.includes(l)).join(); };
ok(s0.ev.length > 0 && [...s0.ev, ...s1.ev].every(l => HOURS.includes(l) || TEASE_SUNDAY.includes(l)) && [1200, 1229, 1230, 1259, 1260, 1289, 1290].map(at).join('|') === '2 hours|2 hours|1 hour|1 hour|30 min. get ready|30 min. get ready|', 'Sunday before it: they count the time, each count in its own half hour');
ok(s2.ev.every(l => ECLIPSE_LINES.includes(l) || ECLIPSE_FIRST.includes(l)) && s2.ev.length < s2.lines.length * 0.5 && !s3.ev.some(l => ECLIPSE_FIRST.includes(l)), `from 21:30: its own twelve, ${s2.ev.length} of ${s2.lines.length} turns; "it started" not after 00:00`);
ok([TOTALITY_LINE, ...ECLIPSE_LATE].every(l => s3.ev.includes(l) && !s2.ev.includes(l)), 'TOTALITY and what comes of it: from totality');
for (const c of [T.ECL_FROM + 5, T.ECL_TOTAL + 5]) { on(6); N().clock = c; const last = new Map<string, number>(); let least = 1e9, n = 0; for (const { t, line } of walk(900 + c, 1200)) if (EV.has(line)) { n++; if (last.has(line)) least = Math.min(least, t - last.get(line)!); last.set(line, t); }
  ok(least >= 180 - 0.1 && least < 400 && n > 30, `during it, from ${c < T.ECL_TOTAL ? '21:30' : '00:00'}: a line waits 3 minutes before it comes again (least ${least.toFixed(0)} s, ${n} in 20 minutes; #550)`); }
on(13); ok(wk2.ev.length === 0 && eventLines() === null, 'week two: none');
ok([0, 1, 2, 3, 4, 5, 6].every(d => { on(7 + d); return [H20, T.ECL_FROM, T.ECL_TOTAL, T.ECL_TO + 60].every(c => { N().clock = c; return eventLines() === null; }); }), 'the day after and on, at any hour: not one Eclipse line (Paweł, 2026-12-22, #555)');
ok([...W, s0, s1, s2, s3].every(w => w.calls === 0), "the game's own dice never touched");
ok([...EV].every(l => !/jessie|girlfriend|gf\b|wife|space|click|press|\bhold /i.test(l) && !/[\u2013\u2014]/.test(l)), 'never about her, never how to play');
// the pool's own checks on the event's lines (#549): 26 characters, no banned term, no dash, no doubles. The known ones, as written by Paweł's specs and reported, not rewritten:
const KNOWN = ['anyone got an ascendant yet??', 'the moon looks wrong tonight', 'first time seeing the town like this', 'gz to whoever got the staff', "who's here for the eclipse o/",   // over 26 (E5, E6)
  'my screen is so white rn', 'login screen changed', 'one more night', "tonight's the night", 'LFG eclipse, tonight'];   // screen, night, tonight: words the everyday pool keeps out
const fails = POOL.filter(l => lineFails({ text: l, where: ['any'], id: l } as never).length);
if (process.argv[2] === 'lint') for (const l of fails) console.log('     ', lineFails({ text: l, where: ['any'], id: l } as never).join('; '), `(${l.length})`);
ok(fails.length === KNOWN.length && fails.every(l => KNOWN.includes(l)), `every event line passes the pool's length and word checks but the ${KNOWN.length} known: ${fails.filter(l => !KNOWN.includes(l)).join(' | ')}`);
ok(new Set(POOL.map(l => l.toLowerCase())).size === POOL.length && !SINGLES.some(l => EV.has(l.text)), 'no event line twice, none in the everyday pool');
console.log(bad ? 'FAILED' : 'PASS'); process.exit(bad ? 1 : 0);
