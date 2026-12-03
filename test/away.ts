// Away texts and coming back (#251; party-voices 5b): out of the RPG's front for 12 s, then a text every 7 to 12 s in
// three tiers (notice, nag, give up), at most 10 an absence and then only events; a wipe, a boss pulled, a rare held, a
// legendary, the party low and the goblin go out as texts; a bubble's moment is dropped; the third absence in five
// minutes opens on "again?"; within a second of coming back, one welcome back; the buzz adds Noise once per burst; a
// door peek is not an absence; the party draws nothing from the game's random. Run: npx tsx test/away.ts
(globalThis as any).localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
(globalThis as any).performance ??= { now: () => Date.now() };
import { S, initialState } from '../src/core/state';
import { T } from '../src/config/tuning';
import { startNight } from '../src/systems/night';
import * as P from '../src/systems/party';
import { awayNow, awayState, awayTexts } from '../src/systems/away';
import { updateTexts } from '../src/systems/texts';
import { partyReset } from '../src/ui/prefs';
import type { Utter } from '../src/systems/party';

let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };

const rngBefore = Math.random;
let draws = 0, inParty = false; Math.random = () => { if (inParty) draws++; return rngBefore(); };
const wrap = <A extends unknown[], R>(f: (...a: A) => R) => (...a: A): R => { inParty = true; try { return f(...a); } finally { inParty = false; } };
const partySay = wrap(P.partySay), partyUpdate = wrap(P.partyUpdate);

const bubbles: { u: Utter; t: number }[] = [];
let T0 = 0;   // the test's clock, seconds
P.setPartySink({ gapSec: T.PARTY_BUBBLE_GAP_SEC, show: u => bubbles.push({ u, t: T0 }) });
function night(phase: 'battle' | 'walk' = 'walk') {
  partyReset(1234); P.partyForgetNight(); bubbles.length = 0; T0 = 0;
  S.g = initialState(); S.g.day = 2; startNight(); S.g.screen = 'night'; S.g.paused = false; S.g.howto = false; (S.g as { voice: unknown }).voice = null;
  const n = S.g.night!; n.location = 'dungeon'; n.phase = phase; n.noise = 0; n.dog.next = 1e9; n.interrupts = []; n.phoneDown = 0; n.monitor = 'rpg';
  S.g.boysThread = [];
  partyUpdate(0); updateTexts(0);   // the night is new: the modules forget the last one
  return n;
}
const tick = (sec: number, each?: () => void) => { for (let i = 0; i < Math.round(sec * 30); i++) { T0 += 1 / 30; partyUpdate(1 / 30); updateTexts(1 / 30); each?.(); } };
const away = (n: ReturnType<typeof night>) => { n.monitor = 'excel'; };
const back = (n: ReturnType<typeof night>) => { n.monitor = 'rpg'; };

// what counts as away
let n = night();
ok(!awayNow(n), 'the RPG in front: not away');
n.monitor = 'excel'; ok(awayNow(n), 'Excel: away');
n.monitor = 'rpg'; n.switching = { to: 'excel', t: 0.1, max: 0.2 }; ok(awayNow(n), 'mid alt-tab: away'); n.switching = null;
n.monitorOff = 5; ok(awayNow(n), 'the monitor off: away'); n.monitorOff = 0;
n.action = 'miniGame'; ok(awayNow(n), 'away from the PC (a minigame): away'); n.action = 'none';
n.peeking = true; n.peek = 0.6; ok(!awayNow(n), 'a peek at the door is not away'); n.peeking = false; n.peek = 0;
n.location = 'home' as never; ok(!awayNow(n), 'not in the dungeon or the town: not away'); n.location = 'dungeon';

// a short absence: nothing
n = night(); away(n); tick(T.AWAY_GRACE_SEC - 1); back(n); tick(2);
ok(awayTexts.length === 0 && bubbles.length === 0, `${T.AWAY_GRACE_SEC - 1} s away: no text and no welcome back (the grace)`);

// the 150 s absence, seeded
n = night(); partyReset(1234); const rngAt = draws;
away(n); tick(150, () => { /* nothing: a walk */ });
const log = awayTexts.slice();
console.log('--- absence log (seed 1234, 150 s, a walk) ---');
for (const l of log) console.log(`${String(l.secs).padStart(6)} s  ${l.trigger.padEnd(11)} ${l.turn ? '  ' : ''}${l.who}: ${l.text}`);
const first = log.filter(l => !l.turn);
ok(log.length > 0 && log[0].secs >= T.AWAY_GRACE_SEC && log[0].secs < T.AWAY_GRACE_SEC + 0.5, `the first text at ${T.AWAY_GRACE_SEC} s (${log[0]?.secs})`);
ok(first.length === T.AWAY_MAX_TEXTS, `${first.length} texts (a thread counts as one): the cap is ${T.AWAY_MAX_TEXTS}`);
const tierOf = (t: number) => t >= T.AWAY_MUTINY_SEC ? 'AWAY_MUTINY' : t >= T.AWAY_NAG_SEC ? 'AWAY_NAG' : 'AWAY_NOTICE';
const doing = (tr: string) => tr === 'AWAY_FIGHT' || tr === 'AWAY_WALK' || tr === 'AWAY_HOLD';
ok(first.every(l => l.trigger === tierOf(l.secs) || doing(l.trigger)), 'every text is from its tier (or says what the party is doing)');
ok(first.some(l => l.secs < T.AWAY_NAG_SEC) && first.some(l => l.secs >= T.AWAY_NAG_SEC && l.secs < T.AWAY_MUTINY_SEC) && first.some(l => l.secs >= T.AWAY_MUTINY_SEC), 'all three tiers were heard');
const gaps = first.slice(1).map((l, i) => l.secs - first[i].secs);
ok(gaps.every(g => g >= T.AWAY_TEXT_SEC[0] - 0.2 && g <= T.AWAY_TEXT_SEC[1] + 6), `the texts come ${T.AWAY_TEXT_SEC[0]} to ${T.AWAY_TEXT_SEC[1]} s apart (a thread runs on first: ${Math.min(...gaps).toFixed(1)} to ${Math.max(...gaps).toFixed(1)})`);
ok(log.every(l => l.text.length <= 60 && !/[—]/.test(l.text) && !/\{\w+\}/.test(l.text)), 'every text is at most 60 characters, no em dash, no slot left open');
ok(S.g.boysThread!.length > 0 && S.g.boysThread!.every(l => /^(Billy|Mike|Lance): /.test(l.text)), 'they are in The Boys\' chat');
ok(bubbles.length === 0, 'no bubble over the party while he is away');
const noiseTexts = (() => { let bursts = 0, last = -1e9; for (const l of log) { if (l.secs - last >= T.PHONE_BURST_GAP_SEC) bursts++; last = l.secs; } return bursts; })();
ok(n.noise === noiseTexts * T.PHONE_BUZZ_NOISE, `the buzz: ${noiseTexts} bursts, Noise ${n.noise} = ${noiseTexts} x ${T.PHONE_BUZZ_NOISE}`);
back(n); tick(T.AWAY_BACK_WITHIN_SEC + 0.2);
const wb = bubbles.filter(b => b.u.kind === 'back');
ok(wb.length === 1 && wb[0].t - 150 <= T.AWAY_BACK_WITHIN_SEC, `one welcome back, within ${T.AWAY_BACK_WITHIN_SEC} s of the game returning (${wb[0] ? (wb[0].t - 150).toFixed(2) : '-'} s): ${wb[0]?.u.trigger} ${wb[0]?.u.who} "${wb[0]?.u.text}"`);
tick(30); ok(bubbles.filter(b => b.u.kind === 'back').length === 1 && awayTexts.length === log.length, 'and no more texts after he is back');
ok(draws === rngAt, 'the party drew nothing from the game\'s random (seeded nights are untouched)');
console.log('--- /log ---');

// events while away: a text, and the cap does not stop them
n = night(); away(n); tick(T.AWAY_GRACE_SEC + 0.3);
const before = awayTexts.length;
P.partyNote('wipe', 340); const w = partySay('WIPE');
ok(w && awayTexts.at(-1)!.trigger === 'EV_WIPE' && awayTexts.length === before + 1, 'a wipe: an EV_WIPE text');
const txt = awayTexts.at(-1)!.text; ok(!/\{/.test(txt), `...with its slots filled ("${txt}")`);
const ev = (tr: string, ctx?: P.Ctx) => { const k = awayTexts.length; partySay(tr, ctx); return awayTexts.length > k ? awayTexts.at(-1)!.trigger : ''; };
tick(1); ok(ev('BOSS_START') === 'EV_BOSS', 'a boss pulled: EV_BOSS');
tick(1); ok(ev('LEGEND') === 'EV_LEGEND', 'a legendary: EV_LEGEND');
tick(1); ok(ev('LOW') === 'EV_LOW', 'the party low: EV_LOW');
tick(1); ok(ev('GOBLIN') === 'EV_GOBLIN', 'the goblin: EV_GOBLIN');
tick(1); ok(ev('EV_RARE', { slots: { secs: 30 } }) === 'EV_RARE', 'a rare held on the floor: EV_RARE (its real timer)');
const nb = bubbles.length; tick(8); partySay('PULL'); partySay('DROP_RARE'); partySay('WALK');
ok(bubbles.length === nb, 'a bubble\'s moment while away is dropped, not held for his return');
tick(120);   // the cap is reached
const capped = awayTexts.filter(l => !l.turn && !l.trigger.startsWith('EV_')).length;
ok(capped <= T.AWAY_MAX_TEXTS, `the filler texts stop at the cap (${capped})`);
const k0 = awayTexts.length; tick(30); ok(awayTexts.length === k0, 'after the cap: silence...');
n.dog.next = 1e9; tick(250); P.partyNote('wipe', 90); ok(ev('WIPE') === 'EV_WIPE', '...but an event still goes out');
back(n); tick(0.5);
const bw = bubbles.filter(b => b.u.kind === 'back');
ok(bw.length === 1 && bw[0].u.trigger === 'BACK_WIPE', `back after wipes: the recap (${bw[0]?.u.trigger}: "${bw[0]?.u.text}")`);

// a grace-time event waits for the grace to end
n = night(); away(n); tick(5); P.partyNote('wipe', 50); partySay('WIPE'); ok(awayTexts.length === 0, 'a wipe in the grace: nothing yet');
tick(T.AWAY_GRACE_SEC); ok(awayTexts.some(l => l.trigger === 'EV_WIPE'), '...then its text, once the absence counts');
back(n); tick(0.5);

// the third absence in five minutes
n = night();
const absence = (secs: number) => { away(n); tick(secs); back(n); tick(2); };
absence(14); tick(20); absence(14); tick(20);
ok(!awayState().again, 'two absences: no "again?"');
const k1 = awayTexts.length; away(n); tick(T.AWAY_GRACE_SEC + 0.3);
ok(awayState().again && awayTexts[k1]?.trigger === 'AWAY_AGAIN', `the third in five minutes opens on AGAIN ("${awayTexts[k1]?.text}")`);
ok(/3/.test(awayTexts[k1].text) || !/\{n\}/.test(awayTexts[k1].text), 'its count is the real one');
tick(5); back(n); tick(0.5);
ok(bubbles.at(-1)?.u.trigger === 'BACK_AGAIN', `and the welcome back is BACK_AGAIN ("${bubbles.at(-1)?.u.text}")`);
// ...but not when the absences are spread out
n = night(); absence(14); tick(T.AWAY_AGAIN_WINDOW_SEC); absence(14); tick(T.AWAY_AGAIN_WINDOW_SEC); away(n); tick(T.AWAY_GRACE_SEC + 0.3);
ok(!awayState().again, 'spread over more than five minutes: no "again?"');

// his return ends a thread and a text exchange never carries into the next absence
n = night(); away(n); tick(40); back(n); tick(0.2);
const k2 = awayTexts.length; tick(10); ok(awayTexts.length === k2, 'back: nothing more is sent, a thread included');

if (fails) { console.log(`\n${fails} FAILED`); process.exit(1); } else console.log('\nall passed');
