// The plan (ui/plan.ts, render/page/blueprint.js) follows the lean's flat (data/leanFlat.ts): the webcam's corner and the sheet have the same walls; the lean's
// order runs left to right out of his door; from his door each room's things can really be seen where the lean shows them; his eyes flick to the side
// the lean has each room on. Run: npx tsx test/plan.ts
import { readFileSync } from 'node:fs';
import { PLAN_WALLS } from '../src/ui/plan';
import { LEAN_ROOMS, LEAN_SPOT, LEAN_FLAT } from '../src/data/leanFlat';
import { ROOM_LOOK } from '../src/data/apartment';
let bad = 0; const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) bad++; };
const src = readFileSync('src/render/page/blueprint.js', 'utf8');
type V = [number, number]; type Rooms = typeof LEAN_ROOMS;
// the page's modules share one scope: this one's data and pure functions, with stubs for the rest
const page = new Function('PC98', 'EB_RGB', 'PC98_RGB', 'C9', src + '; return { walls: PLAN_WALLS9, look: planLook, ray: planRay, latch: PLAN_PAGE.latch, floor: MINI_FLOOR };')(Array(16).fill('#000000'), [], [], {}) as { walls: number[][]; look: (x: number, r: Rooms) => number; ray: (o: V, a: number, w: number[][]) => V; latch: V; floor: Record<string, number[][]> };
ok(JSON.stringify(page.walls) === JSON.stringify(PLAN_WALLS), 'the sheet and the webcam corner have the same walls');
let last = -Infinity, back = 0; for (let x = 0; x < LEAN_FLAT.w; x += 4) { const a = page.look(x, LEAN_ROOMS); if (a < last - 1e-9) back++; last = a; }
ok(!back, 'scrolling right always turns the cone right');
for (const [act, s] of Object.entries(LEAN_SPOT)) {
  const r = LEAN_ROOMS.find(q => q.id === s.room)!, [ex, ey] = page.ray(page.latch, page.look(r.x + s.x, LEAN_ROOMS), page.walls), [x0, y0, x1, y1] = page.floor[s.room][0];
  ok(ex >= x0 - 1 && ex <= x1 + 1 && ey >= y0 - 1 && ey <= y1 + 1, `${act}: from his door the cone reaches the ${s.room} (${ex.toFixed(0)}, ${ey.toFixed(0)})`);
}
{ const [, y] = page.ray(page.latch, page.look(LEAN_FLAT.start, LEAN_ROOMS), page.walls); ok(Math.abs(y - 72) < 0.5, 'where he starts, the cone stops at the wall between the kitchen and the bedroom'); }
for (const r of LEAN_ROOMS) ok(ROOM_LOOK[r.id] === (r.x < LEAN_FLAT.start ? -1 : 1), `his eyes flick to the ${r.id}'s side`);
if (bad) { console.log(`${bad} FAILED`); process.exit(1); } console.log('all plan checks passed');
