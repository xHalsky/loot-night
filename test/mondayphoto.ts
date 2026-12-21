// Monday's photo (weekday-selfies §6, #523; Paweł 2026-12-21): on the first Monday, during his promised hour, `couch_intro` comes with
// "My show's on. Bye forever." at the first calm moment after the route's `merchant` moment and before 20:50, her show starting (the TV's
// intro stage). Missed window: none. Once a save (the weekday pool skips it after). The phone step's thought on it; her goodnight selfie
// alone rings the `selfie` thought. The browser's whole Monday is test/tutmonday.py. Run: npx tsx test/mondayphoto.ts
import './lib/headless';
import { T } from '../src/config/tuning';
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { updateLifeTexts, photosNow } from '../src/systems/lifetexts';
import { herStage } from '../src/systems/apartment';
import { tutWords } from '../src/systems/tutorial';
import '../src/systems/tutwatch';

let fails = 0;
const ok = (c: boolean, msg: string) => { console.log((c ? 'ok   ' : 'FAIL ') + msg); if (!c) fails++; };
const KEY = 'couch_intro', LINE = "My show's on. Bye forever.";
function monday(keep = false) {
  const g = keep && S.g ? S.g : initialState();
  S.g = g; g.day = 0; startNight(); g.howto = false;
  const n = N(); n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; n.location = 'dungeon'; n.lastDemand = -1e9; n.clock = 1220;
  return n;
}
const photoLines = () => (S.g.herThread ?? []).filter(l => l.s === 'photo' && l.text === KEY);
const step = (k = 60) => { for (let i = 0; i < k; i++) { N().threat += 1 / 60; updateLifeTexts(); } };

let n = monday();
ok(n.turn?.stage === 'allow', 'the first Monday starts in his promised hour');
step(); ok(!photoLines().length && n.monPhoto == null, 'before the merchant moment: no photo');
n.monMerchant = true; n.visit.stage = 'hall'; step();
ok(!photoLines().length, 'a visit at the door: it waits');
n.visit.stage = 'idle'; n.enemies = [{ wind: 1, hp: 10 } as never]; step();
ok(!photoLines().length, 'a wind-up: it waits');
n.enemies = []; n.lastDemand = n.threat; step(10);
ok(!photoLines().length, 'inside the real-life gap: it waits');
n.lastDemand = -1e9; step();
const th = S.g.herThread ?? [], i = th.findIndex(l => l.s === 'photo' && l.text === KEY);
ok(i > 0 && th[i - 1].s === 'l' && th[i - 1].text === LINE, `the photo comes with "${LINE}"`);
ok(n.monPhoto === true && !!th[i]?.stay && (S.g.photosSent ?? []).includes(KEY), 'sent once, never unsends, spent for the save');
ok(n.apt.activity === 'tv' && herStage() === 0, `her show on, in its intro stage (stage ${herStage()})`);
n.clock = 1240; step(); ok(photoLines().length === 1, 'one photo, not two');

// a slow first hour: 20:50 and the merchant moment not passed: none, for good
n = monday(); n.clock = T.MONDAY_PHOTO_BY; n.monMerchant = true; step();
ok(!photoLines().length && n.monPhoto === false, 'merchant passed only at 20:50: no Monday photo');
n = monday(); n.clock = T.MONDAY_PHOTO_BY - 1; step(); n.clock = T.MONDAY_PHOTO_BY; n.monMerchant = true; step();
ok(!photoLines().length, 'merchant not done by 20:50: no Monday photo');

// once a save: "Monday, again" after it came
n = monday(); n.monMerchant = true; step(); ok(photoLines().length === 1, 'sent on the first Monday');
n = monday(true); n.monMerchant = true; step();
ok(photoLines().length === 1 && n.monPhoto === false, '"Monday, again": not again (once a save)');
S.g.day = 1; startNight(); N().apt.activity = 'tv'; N().apt.dur = N().apt.t = 30;
ok(!photosNow().some(p => p.key === KEY), 'the weekday pool skips it from Tuesday');

// the words
const w = tutWords('phone', 'photo'), w0 = tutWords('phone');
ok(w.thought === "(Jessie's on the couch with her show. She sent me a photo.)" && w.body === w0.body, `the phone step on the photo: his thought over the same gold line ("${w.body}")`);
ok(w0.thought === '' && w0.variant === -1, 'the phone step at bedtime: as built');

if (fails) { console.log(`${fails} FAILED`); process.exit(1); }
console.log("all Monday photo checks passed");
