// The lean's flat apartment (claude/loot-night-lean-rooms.md): four rooms side by side, each seen straight from the front, 480 px tall and all
// at one fixed close zoom (she is 379 px standing, a little more than the 360 px he sees). Not the real view from his door. x runs over the
// whole flat in grid px, y down each room's 480. The pictures: lean_room_<id> (tools/art/lean_rooms_pass.py).
export type LeanRoom = 'living' | 'kitchen' | 'bedroom' | 'bathroom';
/** Left to right; dark wall ends hide the joins. He starts on the wall in the middle, so yoga, the couch and the bathroom are a real search. */
export const LEAN_ROOMS: { id: LeanRoom; x: number; w: number }[] = [{ id: 'living', x: 0, w: 1120 }, { id: 'kitchen', x: 1120, w: 853 }, { id: 'bedroom', x: 1973, w: 853 }, { id: 'bathroom', x: 2826, w: 853 }];
export const LEAN_FLAT = { w: 3679, h: 480, view: 360, start: 1973, edge: 32 };   // edge: how near the flat's ends he can look
/** Where she is per activity: her anchor's point in her room, and the row the view's top sits on for each picture (yoga: its six poses). */
export const LEAN_SPOT: Record<string, { room: LeanRoom; x: number; y: number; top: number[] }> = {
  yoga: { room: 'living', x: 850, y: 446, top: [0, 100, 120, 120, 120, 120] },
  couch: { room: 'living', x: 300, y: 276, top: [60] },
  kitchen: { room: 'kitchen', x: 500, y: 440, top: [20, 0, 20] },
  mask: { room: 'bathroom', x: 165, y: 418, top: [75] },   // on the cabinet's top, her feet off the floor (Paweł, 2026-12-23, 16:04)
  mirror: { room: 'bathroom', x: 650, y: 440, top: [30] },
  call: { room: 'bedroom', x: 427, y: 441, top: [100] },
  read: { room: 'bedroom', x: 400, y: 325, top: [70] },
  asleep: { room: 'bedroom', x: 352, y: 335, top: [90] },
  bath: { room: 'bathroom', x: 392, y: 304, top: [90] },   // her face in the slit's middle, the rim's row
};
export const LEAN_YOGA_UP_TOP = 40;   // spotted at yoga she stands up: the view's top then
/** The view's top in each room when she isn't near. */
export const LEAN_TOP: Record<LeanRoom, number> = { living: 60, kitchen: 20, bedroom: 60, bathroom: 45 };
export const leanX = (u: number) => LEAN_FLAT.edge + u * (LEAN_FLAT.w - 2 * LEAN_FLAT.edge);
export const leanU = (x: number) => (x - LEAN_FLAT.edge) / (LEAN_FLAT.w - 2 * LEAN_FLAT.edge);
export const leanRoomAt = (x: number) => LEAN_ROOMS.find(r => x < r.x + r.w) ?? LEAN_ROOMS[3];
/** The bedroom (#581): her box when she sleeps ([x0, y0, x1, y1] in lean_room_asleep, a whole picture: what of it is in the slit counts as seeing her), and
 *  where her shadow on the duvet goes when she reads (lean_bed_shadow's top left). */
export const LEAN_BED = { asleep: [300, 238, 480, 335], shadow: [336, 164] } as const;
/** The snack bowl on the couch's back (#589, lean_couch_bowl): its top left in the living room, where Paweł put it. */
export const COUCH_BOWL = { x: 359, y: 247 } as const;
/** The bath's wine glass and candles (#578, lean_bath_props): their cells [column, width], where each stands on the tub's rim (its left edge in the
 *  bathroom), a row of cells a stage, and each candle's first wax row (over it is the flame, which flickers). */
export const BATH_PROPS = { cellH: 48, y: 306, glass: { cx: 0, w: 22, x: 542 }, candles: [{ cx: 22, w: 18, x: 295, wax: [14, 23, 34] }, { cx: 40, w: 18, x: 312, wax: [14, 25, 36] }] };
