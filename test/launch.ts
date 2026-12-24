// The launch (#127, the v2 redesign): the whole of it on the first Monday, from the login every night after; when it plays, its clock, the chat paced to it, what it holds
// back, and its cue sheet played at speed (each cue once, in order; nothing for a jump past it). The sound itself and
// the skip in the browser: test/launch.py.
// Run: npx tsx test/launch.ts
const store: Record<string, string> = {};
(globalThis as any).localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; }, removeItem: (k: string) => { delete store[k]; } };
(globalThis as any).performance ??= { now: () => Date.now() };
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight, endNight } from '../src/systems/night';
import { FIRST_CHAT } from '../src/data/voice';
import { chatDown } from '../src/systems/week';
import { launchAdvance, updateLaunch, launchT, launchHolds, launchChatAt, firstChatAt, loginChatAt, skipLaunch, launchSkipped, launchRate, launchPress, launchStage, launchJumps, launchSteps, launchDesk, launchStarting, deskClick } from '../src/systems/launch';
import { launchSeenPref, setLaunchSeen } from '../src/ui/prefs';
import { stepLaunchSheet, LAUNCH_JUMP_SEC } from '../src/systems/launchSheet';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };

// --- the cue sheet, from the page's aoj.js (the one source) ---
const src = readFileSync(new URL('../src/render/page/aoj.js', import.meta.url), 'utf8');
const a = src.indexOf('const LAUNCH_SOUND = ['), b = src.indexOf('\n', src.indexOf('const LAUNCH_MUSIC', a));
const sheet = runInNewContext(src.slice(a, b) + '\n({ sound: LAUNCH_SOUND, loops: LAUNCH_LOOPS, music: LAUNCH_MUSIC })') as { sound: [number, string, string][]; loops: [string, number, number, number, number][]; music: { cue: string; at: number; end: number } };
ok(sheet.sound.length >= 30 && sheet.sound.length <= 45, `the cue sheet: ${sheet.sound.length} cues (about 36 since the DOS lines and Halsky Labs are out, #618)`);
ok(!sheet.sound.some(([at]) => at > 3.2 && at < 10.6), 'no cue between the desktop and Procrastination Studios');
const strike = sheet.sound.find(c => c[1] === 'aoj_strike');
ok(!!strike && Math.abs(strike[0] - 21.15) < 1e-9, 'the strike at 21.15 s (the second bolt, the theme\'s downbeat; 19.15 before the developer\'s logo held longer, #151, #153)');
ok(sheet.music.cue === 'aoj_theme' && sheet.music.at === 6.2 && sheet.music.end > 41, 'the theme from 6.2 s to after the town is in');
ok(sheet.loops.some(([c, from, to]) => c === 'rain' && from === 17 && to < T.LAUNCH_SEC), 'the rain under the title, the login and the loading');
ok(sheet.sound.every(([at]) => at > 0 && at < T.LAUNCH_SEC), 'every cue inside the launch');
const sorted = [...sheet.sound].sort((x, y) => x[0] - y[0]);

// played at speed: 60 fps with now and then a hitch up to the loop's clamp (0.25 s): each cue once, in time order
let fired: [number, string][] = [], t = 0;
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
while (t < 42) { const dt = rnd() < 0.03 ? 0.25 : 1 / 60; stepLaunchSheet(sorted, t, t + dt, (at, cue) => fired.push([at, cue])); t += dt; }
ok(fired.length === sheet.sound.length, `at speed: ${fired.length} of ${sheet.sound.length} fired`);
ok(fired.every((f, k) => k === 0 || f[0] >= fired[k - 1][0]), 'in order');
ok(new Set(fired.map(f => f.join())).size === fired.length || fired.length === sheet.sound.length, 'each once');
// a jump (the skip) fires nothing it passes
fired = [];
for (t = 0; t < 10; t += 1 / 60) stepLaunchSheet(sorted, t, t + 1 / 60, (at, cue) => fired.push([at, cue]));
const before = fired.length;
stepLaunchSheet(sorted, 10, 40, (at, cue) => fired.push([at, cue]));
ok(fired.length === before && 40 - 10 > LAUNCH_JUMP_SEC, 'a jump from 10 s to 40 s fires nothing it jumps over');

// --- when it plays: the first Monday only ---
S.g = initialState(); S.g.day = 0; startNight();
ok(!!S.g.voice?.launch && S.g.voice.chat === FIRST_CHAT && S.g.howto, 'the first Monday: the boys\' first chat with the launch');
const run = (sec: number, dt = 1 / 60) => { for (let k = 0; k < Math.round(sec / dt); k++) updateLaunch(dt); };
run(0.5);
ok(Math.abs(launchT() - 0.5 * 0.6) < 0.03 && launchHolds(), 'its clock runs from when the chat comes up (the desktop at 0.6); it holds the night');
const n = N(), clock0 = n.clock;
S.g.paused = true; run(3); S.g.paused = false;
ok(Math.abs(launchT() - 0.5 * 0.6) < 0.03, 'pause stops it');
// 0.220.0 (claude/loot-night-launch-skip.md): a rate per stage; the stages' real lengths and the whole first boot
const realIn = (k: string) => { const [, a2, b2] = T.LAUNCH_STAGES.find(x => x[0] === k)!; return (b2 - a2) / launchRate((a2 + b2) / 2); };
const want0: Record<string, number> = { desktop: 2.0, start: 1.25, developer: 6.4, title: 8.0, login: 3.6, load: 2.0 };
ok(Object.entries(want0).every(([k, r]) => Math.abs(realIn(k) - r) < 1e-9), 'the stages in real s: ' + Object.keys(want0).map(k => `${k} ${realIn(k).toFixed(1)}`).join(', '));
ok(Math.abs(Object.values(want0).reduce((x, y) => x + y) - 23.25) < 1e-9, 'the first boot: 2 s of desktop, then about 21 s from the click to the town');
ok(Math.abs(launchAdvance(1.2, 1.25 + 0.5) - 11.1) < 1e-9 && launchAdvance(1.2, 1.24) < 3.2 && Math.abs(launchAdvance(1.2, 21.25) - 40) < 1e-9, 'the clock steps from the desktop to Procrastination Studios (3.2 to 10.6)');
ok(launchRate(41) === 1 && launchRate(-1) === 1, '1 before and after');
const PAGE = runInNewContext(src.slice(src.indexOf('const LAUNCH = ['), src.indexOf('\n', src.indexOf('const LAUNCH = ['))) + '\nLAUNCH') as [string, number, number][];
ok(T.LAUNCH_STAGES.slice(0, 3).every(([k, a2, b2], i) => PAGE[i][0] === k && PAGE[i][1] === a2 && PAGE[i][2] === b2) && PAGE.find(x => x[0] === 'login')![1] === 25, 'the stages match the page\'s LAUNCH (its login split at the Log in press)');
// the chat by stage: six bubbles (three cut), Mike's line new; none lands within 1.6 s of another; the last with the town
ok(FIRST_CHAT.length === 7 && FIRST_CHAT[1][1] === 'launching. never skipping this intro' && T.CHAT_LAUNCH_STAGE.length === 7, 'seven bubbles (E5 #538: the Eclipse\'s), Mike\'s new line');
ok(!FIRST_CHAT.some(c => /patch notes|nerfed|night spawns|tab to excel/i.test(c[1])) && FIRST_CHAT[6][1].startsWith("we're at the cathedral"), 'the cut lines gone; Mike\'s "we\'re at the cathedral" the last (#272)');
const real0 = (t2: number) => { let r = 0; for (const [, a2, b2] of T.LAUNCH_STAGES) { if (t2 <= a2) break; r += (Math.min(t2, b2) - a2) / launchRate((a2 + b2) / 2); } return r; };
const lands = FIRST_CHAT.map((_, k) => real0(firstChatAt(k)[1]));
ok(lands.every((l, k) => k === 0 || l - lands[k - 1] >= 1.6 - 1e-9), 'no two land within 1.6 real s: ' + lands.map(l => l.toFixed(1)).join(', '));
ok(firstChatAt(6)[1] === T.LAUNCH_SEC && [1, 2, 3].every(k => T.LAUNCH_STAGES[launchStage(firstChatAt(k)[1])][0] === 'developer'), 'Mike, Lance and Billy land in Procrastination Studios; the last with the town');
const shownAt = (s2: number) => launchChatAt(FIRST_CHAT, s2);
ok(shownAt(0.2 * 0.6 - 0.01).typing === null && shownAt(0.2 * 0.6 + 0.01).typing === 'Billy' && shownAt(1.8 * 0.6 + 0.01).lines.length === 1, 'Billy types 0.2 s into the desktop, lands at 1.8 s');
ok(shownAt(22).lines.length === 4 && shownAt(25.01).typing === 'Mike' && shownAt(28).typing === 'Billy' && shownAt(30.39).lines.length === 6 && shownAt(39.99).typing === 'Mike' && shownAt(40).lines.length === 7, 'the login: Mike\'s moon, Billy\'s bug (E6), then Mike types through the load and lands with the town');
run(60); ok(!!launchDesk() && launchT() < 1.2 && launchHolds() && launchChatAt(FIRST_CHAT, launchT()).lines.length === 1 && launchChatAt(FIRST_CHAT, launchT()).typing === null, 'a minute with nobody there: the desktop still waits, Billy\'s bubble in, nobody typing (#619)');
deskClick('aoj'); run(1 / 60); ok(!launchDesk() && launchStarting() && launchChatAt(FIRST_CHAT, launchT()).typing === 'Mike', 'the click: it is starting, Mike types');
{ let k2 = 0; while (launchAdvance(launchT(), 1 / 60) < 40 && k2++ < 5000) updateLaunch(1 / 60); }
ok(launchT() > 39.5 && launchT() < 40 && launchHolds() && !!S.g.voice, 'just before 40 s: still loading, the chat still up');
ok(n.clock === clock0, 'the night\'s clock waits all through it');
ok(!n.log.some(l => l.text.startsWith('Welcome to Age of Judgment')), 'no welcome line before the town is in');
run(0.2);
ok(!launchHolds() && n.log.some(l => l.text.startsWith('Welcome to Age of Judgment') && l.tag === 'GAME'), 'at 40 s: the welcome in the feed');
ok(!!S.g.voice && !launchHolds(), 'and the phone stays up: Let\'s go is there now, the player clicks it (#142)');
run(3); ok(!!S.g.voice, 'it waits for the player');
chatDown();
ok(!S.g.voice && S.g.howto === false && S.g.boysThread?.length === FIRST_CHAT.length + 1 && S.g.boysThread[1].text === "Billy: yo. realm's up", "Let's go: the chat in The Boys', the night runs (no How-to cards since 0.129)");
// the skip (dev panel)
S.g = initialState(); S.g.day = 0; startNight(); run(5);
skipLaunch();
run(1 / 60);
ok(launchT() >= T.LAUNCH_SEC && !launchHolds() && launchSkipped() && !!S.g.voice, 'Skip the launch: straight to its end, Let\'s go up');

// --- every night after the first Monday: from the login (Paweł, 2026-11-27): the replays and week two too ---
const fromLogin = (setup: () => void) => { setup(); startNight(); run(1 / 60); return S.g.voice; };
let v = fromLogin(() => { S.g = initialState(); S.g.day = 0; startNight(); S.g.howto = false; S.g.voice = null; N().mood = T.MOOD_MAX; endNight('unplugged'); });
ok(!!v && v.launch === 'login' && v.date === 'Monday, again' && launchT() >= T.LAUNCH_LOGIN_AT && launchT() < T.LAUNCH_LOGIN_AT + 0.1, 'Monday\'s replay: the replay\'s chat, the launch from the login (T 25)');
ok([1, 2, 3, 4, 5, 6].every(d => { const w = fromLogin(() => { S.g = initialState(); S.g.day = d; }); return w?.launch === 'login' && [3, 4].includes(w.chat.length) && launchT() >= 25 && launchT() < 25.1; }), 'Tuesday to Sunday: their three or four bubbles (E6) with the launch from the login');
v = fromLogin(() => { S.g = initialState(); S.g.day = 7; });
ok(!!v && v.launch === 'login' && v.chat.length === 0, 'week two: the login plays (no news from the boys, only the loading pill)');
// later nights: the dots start as the login fades in, the three land 1.6, 3.6 and 5.6 real s in (the last with the town); a replay's fourth 2 s after
S.g = initialState(); S.g.day = 1; startNight(); run(1 / 60);
const chat3 = S.g.voice!.chat, at3 = (s2: number) => launchChatAt(chat3, s2, T.LAUNCH_LOGIN_AT);
const lreal = (t2: number) => t2 <= 30.4 ? (t2 - 25) / 1.5 : 3.6 + (Math.min(t2, 40) - 30.4) / launchRate(35) + Math.max(0, t2 - 40);
ok([0, 1, 2].every(k => Math.abs(lreal(loginChatAt(k)[1]) - [1.6, 3.6, 5.6][k]) < 1e-9), 'the three land 1.6, 3.6 and 5.6 real s in');
ok(at3(25.001).typing === chat3[0][0] && at3(loginChatAt(0)[1]).lines.length === 1 && at3(39.99).lines.length === 2 && at3(40).lines.length === 3, 'typing from the fade in; the last lands with the town');
ok(Math.abs(lreal(loginChatAt(3)[1]) - 7.6) < 1e-9, 'a replay\'s fourth lands 2 s after the town (7.6 s in)');
// the load (every night): the Log in press to the town in LAUNCH_FAST_SEC; the login's typing at 1.5
ok(Math.abs(launchRate(27) - 1.5) < 1e-9 && Math.abs(launchRate(32) - (40 - 30.4) / 2) < 1e-9 && launchRate(40) === 1 && launchRate(0.5) === 0.6 && launchRate(2) === 1.6 && launchRate(12) === 1 && launchRate(20) === 1, 'rates: the waiting desktop 0.6, the start 1.6, the logo and the title 1, login 1.5, the load 4.8, 1 after');
const lc0 = N().clock, r0 = launchT(); let real = 0;
while (launchHolds() && real < 20) { updateLaunch(1 / 60); real += 1 / 60; }
ok(Math.abs(real - 5.6) < 0.05, `later nights: the town in ${real.toFixed(2)} real s from the fade in (5.6; was 7.4)`);
ok(N().clock === lc0, 'the night\'s clock waits all through it');
run(0.2);
ok(!launchHolds() && N().log.some(l => l.text.startsWith('Welcome to Age of Judgment')) && !!S.g.voice, 'at 40 s: the welcome, Let\'s go up');
chatDown(); ok(!S.g.voice && S.g.howto === false, 'Let\'s go: the night runs (no How-to cards since 0.129)');
// its sound: nothing before T 25 fires (the stepper starts at the login's T); the fast part's frames are not jumps
fired = []; for (t = 25; t < 41;) { const r = launchRate(t), d = (rnd() < 0.03 ? 0.1 : 1 / 60) * r; stepLaunchSheet(sorted, t, t + d, (at, cue) => fired.push([at, cue]), r); t += d; }
ok(fired.length > 0 && fired.every(([at2]) => at2 > 25) && fired.length === sheet.sound.filter(([at2]) => at2 > 25).length, `from the login: the ${fired.length} cues after 25 s fire at the fast pace, none before`);

// --- the skips (0.220.0): a new player, stage by stage; the guard; a seen launch to the login; the chat's drops ---
const fresh = (seen: boolean) => setLaunchSeen(seen ? 1 : 0);
const go = (t0: number) => { S.g = initialState(); S.g.day = 0; startNight(); run(1 / 60); while (launchT() < t0) { updateLaunch(1 / 60); if (launchDesk() && t0 >= 1.2) deskClick('aoj'); } };
const stageName = () => T.LAUNCH_STAGES[launchStage(launchT())]?.[0];
fresh(false);
{   // new player
  const res: string[] = [];
  for (const [k, a2] of T.LAUNCH_STAGES) {
    go(a2 + 1e-6);
    for (const w of [0.1, 1]) {
      const st0 = stageName(); let r = 0; while (r < w - 1e-9) { updateLaunch(1 / 60); r += 1 / 60; }
      if (stageName() !== st0) { res.push(`${k}@${w}: left by itself`); continue; }
      const did = launchPress(); res.push(`${k}@${w}:${did ? 'skip' : '-'}`);
      if (did) break;
    }
  }
  const want1 = ['desktop@0.1:-', 'desktop@1:-', 'start@0.1:-', 'start@1:-', 'developer@0.1:-', 'developer@1:skip', 'title@0.1:-', 'title@1:skip', 'login@0.1:-', 'login@1:-', 'load@0.1:-', 'load@1:-'];
  ok(JSON.stringify(res) === JSON.stringify(want1), 'a new player: only the logo and the title skip, never in their first 0.35 s: ' + res.join(' '));
  fresh(false); go(10.7); ok(launchSteps() === 1 && launchJumps() === 0, 'the desktop goes to Procrastination by itself: a step, not a skip'); run(0.5); launchPress(); ok(Math.abs(launchT() - 17) < 1e-9, 'Procrastination to the title (T 17)');
  run(0.3); ok(!launchPress() && launchT() < 17.5, 'not again within 0.35 s of the stage starting');
  run(0.1); ok(launchPress() && launchT() === 25 && launchJumps() === 2, 'the title to the login (T 25)');
  ok(launchSeenPref(), 'the login reached: the launch is seen (the settings)');
  fresh(false); go(1.3); while (launchT() < 25) updateLaunch(1 / 60); ok(launchSeenPref(), '...also when the login is reached with no skip');
}
// clicked through: the chat drops what the skips jumped over
fresh(false);
S.g = initialState(); S.g.day = 0; startNight(); run(1 / 60);
let clicks = 0, realT = 0; while (launchHolds() && realT < 60) { updateLaunch(1 / 60); realT += 1 / 60; if (launchDesk()) deskClick('aoj'); if (launchPress()) clicks++; }
const got = launchChatAt(FIRST_CHAT, 40).lines.map(l => l[1]);
ok(clicks === 2 && realT > 6 && realT < 9, `a new player clicking all through: the icon, 2 skips, the town in ${realT.toFixed(1)} s (about 7.5)`);
ok(got.length === 5 && got[3] === 'probably a bug' && got[0] === "yo. realm's up" && got[1].startsWith('launching.') && got[2].startsWith("anyone else's moon") && got[4].startsWith("we're at the cathedral"), 'Billy\'s and Mike\'s come, the two bubbles of Procrastination Studios never (half-typed ones too): ' + got.join(' | '));
// a seen launch: a click in the desktop lands on the login; only the login's bubbles come
fresh(true);
S.g = initialState(); S.g.day = 0; startNight(); run(0.5);
ok(!launchPress() && !!launchDesk(), 'a seen launch: a click beside the icons does nothing'); ok(deskClick('aoj') && launchT() === 25, 'a seen launch: the icon goes to the login (T 25)');
let rt2 = 0; while (launchHolds() && rt2 < 20) { updateLaunch(1 / 60); rt2 += 1 / 60; }
const got2 = launchChatAt(FIRST_CHAT, 40).lines.map(l => l[1]);
ok(got2.length === 3 && got2[1] === 'probably a bug' && got2[0].startsWith("anyone else's moon") && got2[2].startsWith("we're at the cathedral") && Math.abs(rt2 + 0.5 - 6.1) < 0.1, `only the login's bubbles; the town ${(rt2 + 0.5).toFixed(1)} s from the start (about 6)`);
fresh(true); S.g = initialState(); S.g.day = 0; startNight(); run(0.2);
ok(!launchPress() && launchT() < 1, 'not in its first 0.35 s either');
// --- the desktop (#619): it waits; the icon's gold; Space's moment; one joke at a time; a pause ---
fresh(false); S.g = initialState(); S.g.day = 0; startNight(); run(3.9);
ok(!!launchDesk() && !launchDesk()!.ready && !launchDesk()!.gold, '3.9 s with nothing opened: no gold yet');
run(0.15); ok(launchDesk()!.ready && launchDesk()!.gold, '4 s: the icon is gold, Space opens it too');
{ const lit = new Set<boolean>(); for (let k = 0; k < 60; k++) { run(1 / 60); lit.add(launchDesk()!.gold); } ok(lit.size === 2, 'the gold blinks'); }
for (const j of ['bin', 'work', 'txt', 'xls'] as const) { deskClick(j); run(6); ok(launchDesk()!.open === j && !launchDesk()!.gold && !launchDesk()!.ready, `${j}: open, alone, no gold while it is`); }
ok(deskClick('close') && launchDesk()!.open === null && !deskClick('close'), 'closed, once'); run(3.9); ok(!launchDesk()!.ready, 'the 4 s start again after a window closes'); run(0.2); ok(launchDesk()!.ready, '...then the gold');
S.g.paused = true; ok(!deskClick('aoj') && !deskClick('bin'), 'paused: nothing answers'); S.g.paused = false;
deskClick('txt'); ok(deskClick('aoj') && !launchDesk() && launchStarting() && !deskClick('bin') && !deskClick('aoj'), 'Age of Judgment starts with a joke window open, and no icon answers after');
{ fresh(false); S.g = initialState(); S.g.day = 0; startNight(); run(0.3); deskClick('aoj'); let was = 0; const at: number[] = []; for (let r = 0; r < 8; r += 1 / 60) { run(1 / 60); const c = launchChatAt(FIRST_CHAT, launchT()).lines.length; while (was < c) { at.push(r); was++; } }
  ok(at.length === 4 && at.every((x, k) => k === 0 || x - at[k - 1] >= 1.6 - 0.04), 'clicked before Billy\'s bubble is in: it lands at the click, none within 1.6 s of another: ' + at.map(x => x.toFixed(1)).join(', ')); }
// the sound over a skip: the sound driver stops what plays and steps from the new T (lastT = T), so nothing the skip passed fires
fired = []; stepLaunchSheet(sorted, 10.6 - 1e-6, 10.6 + 1 / 60, (at2, cue) => fired.push([at2, cue]));
ok(fired.length === 0 || fired.every(([at2]) => at2 >= 10.6), 'after a skip to 10.6 nothing before 10.6 fires');

console.log(fails ? `${fails} FAILED` : 'all passed');
process.exit(fails ? 1 : 0);
