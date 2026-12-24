// The week (#56): the schedule's rules night by night, what is off before its night, Monday's 01:00 end, the replay
// after the plug, How to hide's tiles, the Shop by night, week two, and a save from before the week.
// Run: npx tsx test/week.ts
const store: Record<string, string> = {};
(globalThis as any).localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; }, removeItem: (k: string) => { delete store[k]; } };
(globalThis as any).performance ??= { now: () => Date.now() };
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight, checkNightEnd, endNight } from '../src/systems/night';
import { rulesFor, rules, on, dayName, bedAt, chatDown } from '../src/systems/week';
import { pickKind, startVisit, updateVisits } from '../src/systems/visits';
import { NIGHT_CHAT, FIRST_CHAT } from '../src/data/voice';
import { chatAt } from '../src/render/phoneView';
import { updateTired } from '../src/systems/tired';
import { openMonster } from '../src/systems/monster';
import { shopState } from '../src/systems/shop';
import { updateApartment } from '../src/systems/apartment';
import { noiseAdd, noiseEvents } from '../src/systems/noise';
import { load } from '../src/systems/save';
import { step } from '../src/core/loop';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const night = (day: number) => { S.g = initialState(); S.g.day = day; startNight(); S.g.howto = false; const n = N(); return n; };

// --- the schedule ---
const names = [0, 1, 2, 3, 4, 5, 6].map(d => rulesFor(d).name).join(' ');
ok(names === 'Monday Tuesday Wednesday Thursday Friday Saturday Sunday', `the nights: ${names}`);
const has = (d: number, f: string) => rulesFor(d).on.includes(f);
// O4 (#460): the route's week (onboarding spec §5, §10)
ok(['her', 'peek', 'lean', 'goodnight', 'q4'].every(f => has(0, f)) && !['noise', 'tired', 'chat', 'snack', 'shop', 'messages', 'headset', 'picks', 'phone', 'friends', 'home', 'mirror', 'wine', 'dog', 'cuddle', 'fuel', 'bed', 'witching'].some(f => has(0, f)),
  'Monday: her, her peeks, the lean (the door is the lean), her goodnight, Q4; nothing else');
ok(['noise', 'tired'].every(f => has(1, f) && !has(0, f)) && !['chat', 'headset', 'snack'].some(f => has(1, f)), 'Tuesday: Noise and Tiredness; no chat visits, no headset yet');
ok(['chat', 'quip', 'onDesk', 'snack', 'shop', 'messages'].every(f => has(2, f) && !has(1, f)) && !has(2, 'phone'), 'Wednesday: chat visits, snack runs, the Shop and Messages; the phone does not ring yet');
ok(['headset', 'picks', 'dog'].every(f => has(3, f) && !has(2, f)) && !['cuddle', 'friends', 'home'].some(f => has(3, f)), 'Thursday: the headset, run picks, the dog');
ok(['bed', 'witching'].every(f => has(4, f) && !has(3, f)) && has(1, 'fuel') && !has(0, 'fuel'), 'Friday: she goes to bed, the Witching Hour (Goblin Fuel is Tuesday\'s since F5)');
ok(has(5, 'cuddle') && !has(4, 'cuddle'), 'Saturday: cuddle visits');
ok(['phone', 'friends', 'home', 'wine'].every(f => !has(6, f) && has(7, f) && has(13, f)) && !has(7, 'mirror'), 'the phone ringing, the boys\' call, the Home app and the wine are week two\'s; the hall mirror is parked (the flat lean)');
ok([1, 2, 3, 4, 5, 6].every(d => rulesFor(d - 1).on.every(f => has(d, f))), 'what came in stays on');
const vis = [0, 1, 2, 3, 4, 5, 6].map(d => rulesFor(d).visits).join(' ');
ok(vis === '1.25 1.1 1.2 1 1 2 3.6', `visits by night: ${vis}`);   // O7 (#463): measured on the demand ramp (E1); was 1 1.65 1.2 1.3 0.85 1.9 2.3
const beds = [0, 1, 2, 3, 4, 5, 6].map(d => rulesFor(d).bed).join(' ');
ok(beds === `${24 * 60} 0 0 0 ${24 * 60} ${25 * 60} ${25 * 60}`, 'she goes to bed: Monday and Friday at 00:00, the weekend at 01:00');
ok(rulesFor(0).end === 25 * 60 && [1, 2, 3, 4, 5, 6].every(d => !rulesFor(d).end), 'only Monday ends at 01:00');
ok(rulesFor(3).dog?.[0] === 90 && !rulesFor(2).dog, 'the dog from Thursday, first at 90 s');
ok([0, 1, 2, 3, 4, 5, 6].every(d => rulesFor(d).friends === 0) && rulesFor(10).friends === 1 && rulesFor(7).friends === 0, 'the boys\' call: none in week one; week two from Thursday, once a night');
// week two: everything on, nothing new, she goes to bed every night
const w2 = rulesFor(7), w2s = rulesFor(12);
ok(w2.name === 'Monday' && w2.week === 2 && rulesFor(6).on.every(f => w2.on.includes(f)) && !w2.isNew.length && w2.bed === T.WEEK_TWO_BED && !w2.end && w2.visits === T.NIGHT_SCHEDULE[0].visits,
  'week two, Monday: everything on, nothing new, bed at 00:00, no 01:00 end, its own visits');
ok(w2s.name === 'Saturday' && w2s.bed === 25 * 60 && w2s.visits === T.NIGHT_SCHEDULE[5].visits, 'week two, Saturday: the weekend\'s bed and visits');

// --- Monday: what is off is off ---
let n = night(0);
ok(on('q4') && !on('tired') && n.tired === 0, 'Monday: no Tiredness');
ok(!on('noise'), 'Monday: no Noise'); { const a0 = n.noise; noiseAdd(40, 'yell'); ok(n.noise === a0 && noiseEvents.length === 0, 'Monday: a sound adds nothing, no chip'); }
n.clock = 23 * 60; updateTired(1, 30); ok(n.tired === 0, 'Monday: it stays 0 past 22:00');
ok(n.phoneScript.length === 0 && n.friendsLeft === 0, 'Monday: the phone never rings');
ok(n.dog.next === Infinity, 'Monday: no dog');
ok(S.g.monsters === 0, 'Monday: no cans (the top-up waits for Friday)');
openMonster(); ok(!n.game, 'Monday: G does nothing');
ok(['tv', 'tea', 'toilet', 'phone', 'shower'].every(a => [0, 0.5, 0.9].every(r => pickKind(a, false, true, r) === 'peek')), 'Monday: only peeks (her checking on you)');
ok(bedAt() === 24 * 60, 'Monday: she goes to bed at 00:00');
ok(!on('shop') && !on('messages'), 'Monday: the phone holds her chat only (no Shop, no boys\' chat)');
// Monday ends at 01:00 as a Sleep, mid-run: the run is banked
n = night(0); n.location = 'dungeon'; n.phase = 'battle'; n.clock = 25 * 60;
checkNightEnd();
ok(S.g.screen === 'results' && S.g.results?.ending === 'sleep' && !!S.g.results?.bedtime, 'Monday: 01:00 ends the night as a Sleep (even mid-battle)');
ok(S.g.day === 1 && dayName() === 'Tuesday', 'the next night is Tuesday');
n = night(0); n.clock = 25 * 60 - T.BEDTIME_WARN_MIN; checkNightEnd(); ok(n.log.some(l => l.text.includes('Bedtime at 01:00')) || n.toasts.some(t => t.text.includes('Bedtime at 01:00')), 'a warning 15 minutes before');
// Tuesday runs on past 01:00
n = night(1); n.clock = 25 * 60 + 5; checkNightEnd(); ok(S.g.screen === 'night', 'Tuesday: the night goes on past 01:00');
ok(S.g.heroes.some(h => h.id === 'rogue'), 'Tuesday: Hixx is in the party (from night 1, #96)');
n.clock = 23 * 60; updateTired(1, 30); ok(n.tired > 0, 'Tuesday: Tiredness');

// --- the replay ---
n = night(1); n.mood = T.MOOD_MAX; checkNightEnd();
ok(S.g.results?.ending === 'unplugged' && S.g.day === 1 && dayName() === 'Tuesday', 'unplugged on Tuesday: Tuesday, again');
ok(S.g.nightsPlayed === 1, '...the nights still count');
n = night(1); endNight('dawn'); ok(S.g.day === 2, 'dawn moves on to Wednesday');

// --- Thursday, Friday ---
n = night(3);
ok(S.g.monsters === T.MONSTER_PER_NIGHT && n.dog.next === 90 && n.friendsLeft === 0 && n.phoneScript.length === 0, 'Thursday: the dog at 90 s; the drawer\'s cans (Tuesday on since F5), no boys\' call, no phone calls (week two)');
n = night(4); ok(S.g.monsters === T.MONSTER_PER_NIGHT, 'Friday: 3 cans');
n = night(10); ok(n.friendsLeft === 1 && n.phoneScript.length === 3, 'week two, Thursday: the boys once, the three calls');
n = night(3);
n.clock = 24 * 60 + 1; n.apt.t = 0; n.apt.lastVisitEnd = n.threat; updateApartment(1 / 60); ok(!n.apt.asleep, 'Thursday: she stays up past midnight');
n = night(4); n.clock = 24 * 60 + 1; n.apt.t = 0; n.apt.lastVisitEnd = n.threat; n.mood = 60; updateApartment(1 / 60); ok(n.apt.asleep, 'Friday: she goes to bed at 00:00');
n = night(5); n.clock = 24 * 60 + 1; n.apt.t = 0; n.apt.lastVisitEnd = n.threat; n.mood = 60; updateApartment(1 / 60); ok(!n.apt.asleep, 'Saturday: not at 00:00...');
n.clock = 25 * 60 + 1; n.apt.t = 0; n.apt.moving = 0; n.apt.towelAsk = false; n.apt.wineAt = -1; n.apt.lastVisitEnd = n.threat; updateApartment(1 / 60); ok(n.apt.asleep, '...at 01:00');

// --- her pace: the gaps shrink with the night's visits ---
// her odds never come up (random 0.99): she comes when the longest gap runs out, DOOR_MAX_GAP_SEC / the night's visits (Sunday's x3.6 pushes her odds past 0.99, so there she comes at the shortest gap: O7, #463)
const gapAt = (day: number) => { n = night(day); n.mood = 60; n.noise = 0; n.apt.lastVisitEnd = n.threat; const r = Math.random; Math.random = () => 0.99; let t = 0;
  for (; t < 300; t += 1 / 30) { n.threat += 1 / 30; n.apt.t = 0; n.apt.moving = 0; if (updateApartment(1 / 30) === 'door') break; } Math.random = r; return t; };
const g0 = gapAt(0), g6 = gapAt(6);
ok(Math.abs(g0 - T.DOOR_MAX_GAP_SEC / T.NIGHT_SCHEDULE[0].visits) < 0.5 && g6 >= T.DOOR_MIN_GAP_SEC / T.NIGHT_SCHEDULE[6].visits - 0.5 && g6 <= T.DOOR_MAX_GAP_SEC / T.NIGHT_SCHEDULE[6].visits + 0.5, `the longest gap: ${g0.toFixed(1)} s Monday, ${g6.toFixed(1)} s Sunday`);

// --- How to hide: no cards before the night any more (#195); the boys' chat alone holds it ---
ok([0, 1, 2, 3, 7].every(d => { S.g = initialState(); S.g.day = d; startNight(); const held = S.g.howto && !!S.g.voice; chatDown(); return held && !S.g.howto; }), 'every night: the chat holds it, Let\'s go starts it (no How-to card after it)');

// --- the boys at 20:00: always their chat, never a voice note (#102, #108) ---
n = night(0); ok(S.g.voice?.chat?.length === FIRST_CHAT.length && new Set(S.g.voice.chat.map(c => c[0])).size === 3 && S.g.voice?.date === 'Today 20:00', 'Monday: the boys\' chat, all three of them');
ok(S.g.voice!.chat[0][0] === 'Billy' && S.g.voice!.chat[0][1] === "yo. realm's up" && !S.g.voice!.chat.some(c => c[1].startsWith('night spawns')) && S.g.voice!.chat[S.g.voice!.chat.length - 1][1].startsWith("we're at the cathedral"), "Billy opens it: the realm's up; Mike ends it at the cathedral, no 11 sharp, night spawns cut in 0.220.0 (#109, #272)");
{ const end = chatAt(FIRST_CHAT, 99), mid = chatAt(FIRST_CHAT, 1.0); let t = 0; while (chatAt(FIRST_CHAT, t).shown < FIRST_CHAT.length) t += 0.05;
  ok(end.shown === FIRST_CHAT.length && !end.typing && mid.shown < FIRST_CHAT.length && t <= 1.4 * FIRST_CHAT.length, `the bubbles come one at a time with typing dots, all in by ${t.toFixed(1)} s`); }
S.g = initialState(); S.g.day = 0; startNight(); ok(S.g.howto && !!S.g.voice, 'the night waits for it (howto)');
ok([1, 2, 3, 4, 5, 6].every(d => { S.g = initialState(); S.g.day = d; startNight(); return [3, 4].includes(S.g.voice!.chat.length) && new Set(S.g.voice!.chat.map(c => c[0])).size >= ([2, 5].includes(d) ? 2 : 3); }), 'their chat every night of week one, the three of them (two on Wednesday and Saturday), the Eclipse first (E6)');
ok([...Object.values(NIGHT_CHAT).flat(), ...FIRST_CHAT].map(c => c[1]).every(l => !/[\u2013\u2014]/.test(l) && l.replace(/\b[A-Z]{2,}\b|\(G\)/g, '') === l.replace(/\b[A-Z]{2,}\b|\(G\)/g, '').toLowerCase()), 'their chat voice: lowercase (shouted words aside), no dashes');
S.g = initialState(); S.g.day = 7; startNight(); ok(!!S.g.voice && S.g.voice.chat.length === 0 && S.g.voice.launch === 'login', 'week two: no note (only the login launching, #127)');
n = night(1); n.mood = T.MOOD_MAX; checkNightEnd(); startNight();
ok(S.g.voice?.date === 'Tuesday, again' && S.g.voice.chat[0][1] === 'game over man. GAME OVER.' && S.g.voice.chat[1][1] === 'tuesday again then.' && S.g.voice.chat[2][0] === 'Mike' && S.g.voice.chat[3][1] === 'leaked from the test server', 'after the plug: Billy, then Mike, then the night\'s teaser again (#109, E6)');

// --- the first chance: her first visit is tonight's new type, early and safe ---
n = night(2); ok(n.apt.forceKind === 'chat' && n.firstSafe === 'chat', 'Wednesday: her first visit is a chat');
startVisit(); ok(n.visit.kind === 'chat' && !!n.visit.safe && !n.visit.fake && !n.firstSafe, '...not a fake-out, and safe');
n.visit.stage = 'in'; n.visit.result = 'chat'; n.monitor = 'rpg'; n.monitorOff = 0; const c0 = n.catches, m0 = n.mood; updateVisits(1 / 60);
ok(n.catches === c0 && n.mood === m0 && n.visit.result === 'forgiven', `a catch on it is let go (catches ${n.catches}, Mood ${n.mood})`);
n = night(0); ok(!n.firstSafe && n.apt.forceKind === null, 'Monday: nothing scripted');
ok([1, 3, 4, 5, 6].every(d => { const m = night(d); return !m.firstSafe && m.apt.forceKind === null; }), 'Tuesday, Thursday to Sunday: nothing scripted yet (their firsts come with the route, O6)');
S.g = initialState(); S.g.day = 8; startNight(); ok(!N().firstSafe, 'week two: nothing scripted');

// --- a save from before the week ---
S.g = initialState(); S.g.nightsPlayed = 3; S.g.day = 3; S.g.screen = 'title';
store['lootnight.save.v3'] = JSON.stringify({ v: 1, nightsPlayed: 3, heroes: S.g.heroes, bag: [], gold: 100 });   // the shape before the week
S.g = initialState(); load(); ok(S.g.day === 3, `an old save picks up on night ${S.g.nightsPlayed + 1}: ${dayName()}`);

// --- the night runs: a Monday with the real loop, 30 s ---
n = night(0); for (let i = 0; i < 30 * 30; i++) step(1 / 30); ok(S.g.screen === 'night' && n.tired === 0 && !n.interrupts.length, 'a Monday runs: no Tiredness, no phone');
void rules;
console.log(fails ? `${fails} FAILED` : 'PASS');
