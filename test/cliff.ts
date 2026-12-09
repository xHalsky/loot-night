// The week-one cliffhanger's rules (#312; claude/loot-night-biomes.md 1; systems/cliff.ts): when it comes due, its chat's timing,
// its end, the playtest build's stop. The browser flow is test/cliff.py. npx tsx test/cliff.ts
(globalThis as any).localStorage = { _d: {} as Record<string, string>, getItem(k: string) { return this._d[k] ?? null; }, setItem(k: string, v: string) { this._d[k] = v; }, removeItem(k: string) { delete this._d[k]; } };
import { T } from '../src/config/tuning';
import { S, initialState } from '../src/core/state';
import { startNight, endNight } from '../src/systems/night';
import { cliffDue, cliffStart, cliffChatAt, cliffPress, cliffEnd, updateCliff, weekOneStop } from '../src/systems/cliff';
import { WEEK_ONE_CHAT } from '../src/data/voice';
import { LOG } from '../src/systems/plog';

let fail = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };
const night = (day: number) => { S.g.day = day; S.g.realLifeOff = true; startNight(); S.g.howto = false; S.g.night!.clock = 23 * 60 + 30; };   // late enough to Sleep

S.g = initialState(); night(5); endNight('sleep');
ok(!S.g.weekOne, 'Saturday passed: nothing due');
night(6); endNight('sleep', false);
ok(S.g.weekOne === 'due' && S.g.day === 7 && cliffDue(), 'Sunday passed: due, the week turns');
S.g = initialState(); night(6); endNight('unplugged');
ok(!S.g.weekOne && S.g.day === 6, 'an unplugged Sunday: not due, Sunday again');
night(6); endNight('sleep');
ok(S.g.weekOne === 'due', "its passed replay: due");
S.g = initialState(); night(6); S.g.night!.mood = 0; endNight('dawn');
ok(S.g.weekOne === 'due', 'a Sunday ended by dawn counts as passed, whatever the stars or the floor (0 stars)');
S.g.weekOne = 'ended'; night(13); endNight('sleep');
ok(S.g.weekOne === 'ended', 'a second passed Sunday (the repeat week): never again');

// the chat: three bubbles, each after its typing dots, then a hold
const C = T.CLIFF;
ok(WEEK_ONE_CHAT.length === 3 && WEEK_ONE_CHAT[0][0] === 'Mike' && WEEK_ONE_CHAT[1][0] === 'Billy' && WEEK_ONE_CHAT[2][0] === 'Mike', 'three bubbles: Mike, Billy, Mike');
ok(WEEK_ONE_CHAT.every(([, s]) => s === s.toLowerCase() && !/[—–]/.test(s)), 'lowercase, no dashes');
ok(WEEK_ONE_CHAT.every(([, s]) => !/(tell her|work trip|lie|say you|just say|she.ll never)/i.test(s)), 'no advice on a girlfriend, no ideas (decided 2026-12-09)');
let k = cliffChatAt(0);
ok(k.shown === 0 && k.typing === null && !k.done, 'at the start: nothing, nobody typing');
for (let i = 0; i < 3; i++) {
  const lands = C.chatFirst + i * C.chatGap;
  const before = cliffChatAt(lands - C.chatTyping + 0.01), after = cliffChatAt(lands + 0.01);
  ok(before.shown === i && before.typing === WEEK_ONE_CHAT[i][0] && after.shown === i + 1, `bubble ${i + 1}: ${WEEK_ONE_CHAT[i][0]}'s dots, then it lands`);
}
const lastAt = C.chatFirst + 2 * C.chatGap;
ok(!cliffChatAt(lastAt + C.chatHold - 0.1).done && cliffChatAt(lastAt + C.chatHold + 0.1).done, 'the end card follows the hold after the last bubble');

// the sequence: map, chat, end card, the title; a bot reads the map at the old timer's end
S.g = initialState(); night(6); endNight('sleep');
LOG.length = 0; cliffStart();
ok(S.g.screen === 'cliff' && S.g.cliff?.stage === 'map' && LOG.some(l => l.e === 'cliff' && l.step === 'shown' && l.n === 6), 'it starts on the map and logs it shown (night 6)');
ok(!cliffPress(), 'a press before the card does nothing');
let guard = 0; while (S.g.cliff?.stage === 'map' && guard++ < 5000) updateCliff(1 / 60);
ok(S.g.cliff?.stage === 'chat', `a bot reads the map where the still's timer ends: then the chat (${guard} steps)`);
ok(!cliffPress(), 'a press during the chat does nothing until all three are in');
guard = 0; while (S.g.cliff?.stage === 'chat' && guard++ < 5000) updateCliff(1 / 60);
ok(S.g.cliff?.stage === 'end', 'then the end card');
ok(S.g.weekOne === 'due', 'the save is marked only by Continue');
ok(!cliffPress(), 'the end card ignores a press in its first moment');
updateCliff(T.CLIFF.endIn + 0.1);
ok(cliffPress() && S.g.screen === 'title' && S.g.weekOne === 'ended' && !S.g.cliff, 'Continue: the title, the save marked');
ok(LOG.filter(l => l.e === 'cliff').map(l => l.step).join() === 'shown,end', 'the log: shown, end');
ok(!cliffEnd(), 'nothing to end twice');

// the playtest build's stop
ok(weekOneStop(false) && !weekOneStop(true), "a playtest build stops at the title; the dev server's Continue carries on");
S.g = initialState();
ok(weekOneStop(false), 'the title reads the saved flag without loading the save');
console.log(fail ? `${fail} failed` : 'all passed');
process.exit(fail ? 1 : 0);
