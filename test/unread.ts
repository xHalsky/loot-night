// The phone's unread state (#388, 0.273.0): her texts and the boys' texts each count unread until their chat is opened; the dot's colour
// is her pink if any unread is hers, else gold. The boys' state (boysSeen) is new: a text from them lands unread (boysPush), a played
// exchange is read (boysLog), opening their chat reads it (boysRead), the thread's trim keeps it true, and a save from before it
// (no boysSeen) treats what it holds as read. Run: npx tsx test/unread.ts
import { S, initialState } from '../src/core/state';
import { herSay, herUnread, herRead, boysPush, boysLog, boysUnread, boysRead } from '../src/systems/messages';

let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };

S.g = initialState();
ok(boysUnread() === 0 && herUnread() === 0, 'a new game: nothing unread');
boysPush('Billy: ready?', 40);
ok(boysUnread() === 1 && herUnread() === 0, 'a text from the boys lands unread; hers is untouched');
boysPush('Mike: yo', 40);
ok(boysUnread() === 2, 'a second: two unread');
boysRead();
ok(boysUnread() === 0, 'opening their chat reads them');
boysPush('Lance: 11 works', 40);
ok(boysUnread() === 1, 'a new one after reading: one unread');
boysLog([['r', 'raid night? need a carry'], ['l', 'Billy: SAY LESS']]);
ok(boysUnread() === 0, 'an exchange played through (a call, the 20:00 chat) is read');
// the trim: the seen mark moves with the thread
S.g = initialState();
for (let i = 0; i < 5; i++) boysPush(`Billy: ${i}`, 3);
ok((S.g.boysThread ?? []).length === 3 && boysUnread() === 3, 'trimmed to its max: the three it keeps are unread');
boysRead(); boysPush('Billy: new', 3);
ok(boysUnread() === 1 && (S.g.boysSeen ?? -1) === 2, `read, then one more with the trim: one unread (seen ${S.g.boysSeen})`);
// a save from before the dot: what is there was read; the first new text is unread
S.g = initialState(); S.g.boysThread = [{ s: 'l', text: 'Billy: old', night: 0, day: 0, clock: 1200 }, { s: 'r', text: 'ok', night: 0, day: 0, clock: 1201 }]; S.g.boysSeen = undefined;
ok(boysUnread() === 0, 'an old save: its thread is read');
boysPush('Mike: now', 40);
ok(boysUnread() === 1, 'an old save: the first new text is unread');
// hers and theirs are independent
S.g = initialState(); herSay('l', 'hey'); boysPush('Billy: hi', 40);
ok(herUnread() === 1 && boysUnread() === 1, 'hers and theirs count apart');
herRead();
ok(herUnread() === 0 && boysUnread() === 1, "reading hers leaves the boys' unread");
boysRead();
ok(herUnread() === 0 && boysUnread() === 0, 'both read');
// system lines (the day's grey separator) are not texts
S.g = initialState(); boysLog([['sys', 'Monday, 20:00'], ['l', 'Billy: x']]); boysPush('Mike: y', 40);
ok(boysUnread() === 1, 'only their own lines count');
console.log(fails ? `${fails} FAILED` : 'PASS'); process.exit(fails ? 1 : 0);
