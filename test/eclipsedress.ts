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
import { ECLIPSE_LINES, ECLIPSE_LATE, TOTALITY_LINE, TEASE_EARLY, TEASE_FIVE, TEASE_MID, TEASE_LANTERNS, TEASE_HOURS, TEASE_SUNDAY, NAMES } from '../src/data/townchat';
import { state, tick, townChatReset, eventLines, type Head } from '../src/systems/townchat';
import { townReset } from '../src/ui/prefs';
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
const heads = (): Head[] => NAMES.filter(x => !x.portal).slice(0, 12).map((m, k) => ({ p: m as never, x: 20 + k * 25, y: 100, vis: true, steps: false, until: 99, place: k < 4 ? 'gate' : 'square' }));
const EV = new Set([...ECLIPSE_LINES, ...ECLIPSE_LATE, TOTALITY_LINE, ...TEASE_EARLY, ...TEASE_FIVE, ...TEASE_MID, TEASE_LANTERNS, TEASE_HOURS, ...TEASE_SUNDAY]);
const talk = (day: number, clock: number, secs = 600) => {
  on(day); N().clock = clock; townReset(77 + day); townChatReset(); const hs = heads(), r = Math.random; let calls = 0; Math.random = () => { calls++; return r(); };
  for (let t = 0; t < secs; t += 0.1) tick(t, hs, () => true, false, { names: {} }); Math.random = r;
  const lines = state.log.map(c => c.line); return { lines, ev: lines.filter(l => EV.has(l)), calls };
};
const H20 = 20 * 60, W = [0, 1, 2, 3, 4, 5].map(d => talk(d, H20 + 30));
const share = (w: { ev: string[]; lines: string[] }) => w.ev.length / w.lines.length;
ok(W[0].ev.every(l => TEASE_EARLY.includes(l)) && W[1].ev.every(l => TEASE_EARLY.includes(l) || TEASE_FIVE.includes(l)), "Monday and Tuesday: only the hints, the login's 5 on Tuesday alone");
ok(TEASE_EARLY.length === 20 && TEASE_FIVE.length === 6 && [...TEASE_EARLY, ...TEASE_FIVE].every(l => l.length <= 26), '20 lines on Monday, 26 on Tuesday, 26 characters at most (#548)');
const long = [0, 1].map(d => talk(d, H20 + 30, 900));   // fifteen minutes in town without a break: they don't run out
ok(long.every(w => share(w) > 0.06 && share(w) < 0.2 && new Set(w.ev).size === w.ev.length), `their share holds for 15 minutes, none twice (${long.map(w => `${w.ev.length} of ${w.lines.length}`).join(', ')})`);
ok(W.slice(2).every(w => w.ev.length >= 5 && w.ev.every(l => TEASE_MID.includes(l) || l === TEASE_LANTERNS)) && !W[2].ev.includes(TEASE_LANTERNS) && !W[3].ev.includes(TEASE_LANTERNS), `Wednesday to Saturday: ${W.slice(2).map(w => w.ev.length).join(', ')}; the lanterns from Friday`);
ok(W.every(w => new Set(w.ev).size === w.ev.length), 'none twice in those 10 minutes');
const s0 = talk(6, H20 + 5), s1 = talk(6, H20 + 50), s2 = talk(6, T.ECL_FROM + 5), s3 = talk(6, T.ECL_TOTAL + 5, 1200), wk2 = talk(13, H20);
ok(s0.ev.every(l => l === TEASE_HOURS || TEASE_SUNDAY.includes(l)) && s0.ev.includes(TEASE_HOURS) && !s1.ev.includes(TEASE_HOURS) && s1.ev.length > 0, 'Sunday before it: they count the time; "2 hours" in the first half hour only');
ok(s2.ev.every(l => ECLIPSE_LINES.includes(l)) && ECLIPSE_LINES.every(l => s2.ev.includes(l)) && s2.ev.length < s2.lines.length * 0.5, `from 21:30: all five of its own, ${s2.ev.length} of ${s2.lines.length} turns`);
ok([TOTALITY_LINE, ...ECLIPSE_LATE].every(l => s3.ev.includes(l) && !s2.ev.includes(l)), 'TOTALITY and what comes of it: from totality');
ok(wk2.ev.length === 0 && eventLines() === null, 'week two: none');
ok([...W, s0, s1, s2, s3].every(w => w.calls === 0), "the game's own dice never touched");
ok([...EV].every(l => !/jessie|girlfriend|gf\b|wife|space|click|press|\bhold /i.test(l) && !/[\u2013\u2014]/.test(l)), 'never about her, never how to play');
console.log(bad ? 'FAILED' : 'PASS'); process.exit(bad ? 1 : 0);
