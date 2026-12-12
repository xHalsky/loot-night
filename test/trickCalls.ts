// The Trick pour's callouts as particles (#410, 0.291.0): a burst comes out spaced (at most one every TRICK_CALL_NEXT_SEC), all of
// them, in order; never more than TRICK_CALL_MAX hang; the hanging ones never overlap (a newer one is always lower, by at least the
// gap once the push has eased) and move by no more than a few px a frame (no jumps); the oldest falls first when a 4th comes; each
// falls within TRICK_CALL_FALL_SEC and is gone; the pop's first frame is pale; a choke is crimson, then wine.
// Run: npx tsx test/trickCalls.ts
import { T } from '../src/config/tuning';
import { newCallStream, callPush, callTick, callView, callHanging } from '../src/render/trickCalls';
let fails = 0;
const ok = (c: boolean, m: string) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const DT = 1 / 60;

// a burst of 7 at once (faster than the spacing), then two more 0.1 s apart, then quiet
const s = newCallStream(), names = ['GG!', 'EZ!', 'NOT BAD, NOOB!', 'QQ BITCHES!', 'SHEESH!', '360 NO SCOPE SIP!', 'HEADSHOT!', 'ABSOLUTE UNIT!', 'SHAKA BROOO!'];
for (const n of names.slice(0, 7)) callPush(s, n);
const out: [string, number][] = []; let maxHang = 0, overlap = 0, jump = 0, fallOrder = true, firstPale = 0, firstFrames = 0;
const prev = new Map<string, [number, number]>(), fellAt = new Map<string, number>(), bornAt = new Map<string, number>();
for (let i = 0; i < Math.round(8 / DT); i++) {
  const t = i * DT;
  if (Math.abs(t - 0.5) < DT / 2) callPush(s, names[7]);
  if (Math.abs(t - 0.6) < DT / 2) callPush(s, names[8]);
  const got = callTick(s, DT); if (got) { out.push([got, s.t]); bornAt.set(got, s.t); }
  const v = callView(s); maxHang = Math.max(maxHang, callHanging(s));
  const hang = v.filter(c => !c[4]);
  if (got) { firstFrames++; const me = hang.find(c => c[0] === got); if (me && me[3] === 'a6') firstPale++; }
  for (let k = 1; k < hang.length; k++) if (hang[k][2] <= hang[k - 1][2]) overlap++;   // newer is always lower (bigger y)
  for (const c of v) {
    const p = prev.get(c[0]); if (p && (Math.abs(c[1] - p[0]) > 3 || Math.abs(c[2] - p[1]) > 4)) jump++;
    prev.set(c[0], [c[1], c[2]]);
    if (c[4] && !fellAt.has(c[0])) fellAt.set(c[0], s.t);
  }
}
const gaps = out.slice(1).map((o, i) => o[1] - out[i][1]);
ok(out.length === 9, `all 9 came out (${out.length})`);
ok(out.every((o, i) => o[0] === names[i]), 'in order');
ok(gaps.every(g => g >= T.TRICK_CALL_NEXT_SEC - 1e-6), `spaced at least ${T.TRICK_CALL_NEXT_SEC} s (min ${Math.min(...gaps).toFixed(3)} s)`);
ok(maxHang <= T.TRICK_CALL_MAX, `never more than ${T.TRICK_CALL_MAX} hanging (max ${maxHang})`);
ok(overlap === 0, `a newer hanging one is always below the older (${overlap} frames not)`);
ok(jump === 0, `no jumps: at most 3 px across and 4 px down a frame (${jump} frames more)`);
const order = names.map(n => fellAt.get(n) ?? 1e9);
for (let k = 1; k < order.length; k++) if (order[k] < order[k - 1]) fallOrder = false;
ok(fallOrder, 'they fall oldest first');
ok(names.every(n => (fellAt.get(n)! - bornAt.get(n)!) <= T.TRICK_CALL_HANG_SEC + DT * 1.5), `each falls within ${T.TRICK_CALL_HANG_SEC} s of its pop`);
// the 4th pushes the 1st off: at the 4th's pop the 1st is falling
const t4 = bornAt.get(names[3])!, f1 = fellAt.get(names[0])!;
ok(Math.abs(f1 - t4) < DT * 1.5, `the 1st falls as the 4th comes (${f1.toFixed(3)} s, ${t4.toFixed(3)} s)`);
ok(firstPale === firstFrames, `the pop's first frame is pale a6 (${firstPale} of ${firstFrames})`);
ok(s.live.length === 0, 'after the quiet, all gone');

// the settled gap: two hanging after their rise, the push eased
const g = newCallStream(); callPush(g, 'A'); callPush(g, 'B');
for (let i = 0; i < Math.round(1.25 / DT); i++) callTick(g, DT);
const gv = callView(g).filter(c => !c[4]);
ok(gv.length === 2 && gv[1][2] - gv[0][2] >= T.TRICK_CALL_GAP_PX - 1, `two hanging settle at least ${T.TRICK_CALL_GAP_PX} px apart (${gv.length === 2 ? gv[1][2] - gv[0][2] : '-'})`);
ok(gv.every(c => c[1] >= T.TRICK_CALL_BASE[0] - T.TRICK_CALL_DRIFT_PX && c[1] <= T.TRICK_CALL_BASE[0] + T.TRICK_CALL_DRIFT_PX) && gv[0][1] !== gv[1][1], 'the drift: a few px, alternating sides');

// a choke: crimson while it hangs, wine as it falls
const c = newCallStream(); callPush(c, 'CHOKED! COMBO LOST', 'choke');
const cols = new Set<string>(); for (let i = 0; i < Math.round(2.5 / DT); i++) { callTick(c, DT); for (const v of callView(c)) cols.add(v[3] + (v[4] ? ' falling' : '')); }
ok(cols.has('crimson') && cols.has('wine falling') && cols.size === 2, `a choke: crimson, then wine as it falls (${[...cols].join(', ')})`);

if (fails) { console.log(`${fails} FAILED`); process.exit(1); }
console.log('trickCalls: all ok');
