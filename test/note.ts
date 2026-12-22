// Her sticky note (J4, 0.234.0; docs/design/evenings.md §3, the lines doc §6): one a night, Tuesday to Sunday, the right one
// (first match wins, else the day's); read once, then gone for the night; nothing else in the night moves. Run: npx tsx test/note.ts
import './lib/headless';
import { S, N, initialState } from '../src/core/state';
import { startNight, endNight } from '../src/systems/night';
import { pickNote, noteRead, noteClose, noteUp, noteOpen } from '../src/systems/note';
import { EVE_NOTES } from '../src/data/jessie';
import { layout } from '../src/text/atlas';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const night = (day: number) => { S.g.day = day; startNight(); S.g.howto = false; return N(); };
const fresh = () => { S.g = initialState(); };

fresh(); ok(night(0).note === null, 'Monday: no note');
const want = ['', EVE_NOTES.day[1], EVE_NOTES.day[2], EVE_NOTES.thursday, EVE_NOTES.day[4], EVE_NOTES.eclipseEve, EVE_NOTES.day[6]];
for (let d = 1; d <= 6; d++) { fresh(); ok(night(d).note?.text === want[d] && N().note?.state === 'stuck', `day ${d}: "${want[d]}" on the bezel`); }
fresh(); S.g.evening = { used: [], arc: { thu: 'warm' }, seed: 1, n: 0 }; ok(night(5).note?.text === EVE_NOTES.eclipseEve && night(12).note?.text === EVE_NOTES.saturdayFirst, "week one's Saturday: Tomorrow is ours, whatever Thursday was (E6); week two's, after a warm Thursday: WE GOT IT");
const after = (o: { catches?: number; broken?: boolean }) => { fresh(); const n = night(1); n.catches = o.catches ?? 0; n.clock = 23 * 60 + 30; n.location = 'town'; if (o.broken) n.bedPromise = { at: 0, done: true, kept: false }; endNight('sleep'); return night(2).note?.text; };
ok(after({ catches: 1 }) === EVE_NOTES.caughtLast, 'caught last night: the dragons note');
ok(after({ broken: true }) === EVE_NOTES.brokePromise, 'broke the ten minutes last night');
ok(after({ catches: 2, broken: true }) === EVE_NOTES.caughtLast, 'both: caught comes first');

// read, then gone; the night runs on, nothing else changes
fresh(); const n = night(2), before = JSON.stringify({ mood: n.mood, gw: S.g.goodwill, noise: n.noise, clock: n.clock, paused: S.g.paused });
ok(noteUp() && !noteOpen(), 'stuck: up, not open');
ok(noteRead() && noteOpen() && n.note!.readAt === n.clock, 'a click: open as a card, read at this minute (logged)');
ok(!noteRead(), 'a second open does nothing');
noteClose(); ok(!noteUp() && n.note!.state === 'gone', 'another click (or Esc): gone for the night');
ok(JSON.stringify({ mood: n.mood, gw: S.g.goodwill, noise: n.noise, clock: n.clock, paused: S.g.paused }) === before, 'reading it changes nothing else (no pause, no Mood, no Goodwill, no Noise)');
fresh(); night(2); noteClose(); ok(noteUp(), 'Esc on a note that is not open does nothing');

// the words fit the card (160 x 120, 128 px of text, 4 lines)
const all = [EVE_NOTES.caughtLast, EVE_NOTES.brokePromise, EVE_NOTES.thursday, EVE_NOTES.eclipseEve, EVE_NOTES.saturdayFirst, EVE_NOTES.saturdayMia, ...EVE_NOTES.day.filter(Boolean)];
const lines = (s: string) => { const w = s.replace(/\s+J$/, '').split(' '), out: string[] = []; let cur = ''; for (const x of w) { const t = cur ? cur + ' ' + x : x; if (layout('head', t).w > 128 && cur) { out.push(cur); cur = x; } else cur = t; } if (cur) out.push(cur); return out; };
ok(all.every(s => s.endsWith(' J')), 'every note is signed J (the card draws it in its corner)');
ok(all.every(s => lines(s).length <= 4 && lines(s).every(l => layout('head', l).w <= 128)), `every note fits the card in 4 lines or fewer (the longest: ${Math.max(...all.map(s => lines(s).length))} lines)`);
ok(!all.some(s => /—|–/.test(s)), 'no em dashes');

console.log(fails ? `\n${fails} FAILED` : '\nall note checks passed');
process.exit(fails ? 1 : 0);
