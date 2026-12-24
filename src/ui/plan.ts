// The apartment plan (docs/design/her.md, "The plan"): the blue sheet taped to his wall. One layout for the big sheet and the lean's minimap
// (drawn by the renderer, render/page/blueprint.js) and the corner in the webcam view (door.ts). It follows the lean's flat (data/leanFlat.ts):
// out of your door, left to right, the living room, the kitchen, a wall between two doorways, the bedroom, the bathroom. Who hears what
// (ROOM_DISTANCE): the kitchen, the living room and the hallway are next to you, the bedroom is a room further (middle), the bathroom is at the
// hallway's far end (far). Your desk faces the far wall, so the door is right behind you. The plan never marks her.

/** Walls as segments on a 200 x 200 sheet (openings are gaps). The same as blueprint.js PLAN_WALLS9 (test/plan.ts holds them together). */
export const PLAN_WALLS: [number, number, number, number][] = [
  [2, 2, 154, 2], [2, 2, 2, 198], [2, 198, 128, 198],                                             // outer: north, west, south
  [154, 2, 154, 80], [154, 46, 198, 46], [198, 46, 198, 114], [154, 110, 154, 114],                // the bedroom's east wall, down to the bathroom's doorway 80..110; the bathroom
  [60, 2, 60, 74], [60, 114, 60, 198],                                                            // the living room's east wall; open to the hallway 74..114
  [60, 72, 84, 72], [102, 72, 108, 72], [126, 72, 154, 72],                                       // the hallway's north wall: the kitchen's opening 84..102, the bedroom's door 108..126
  [105, 2, 105, 72],                                                                              // kitchen | bedroom
  [60, 114, 90, 114], [106, 114, 198, 114],                                                       // the hallway's south wall: your door 90..106 (no front door on it: #64)
  [128, 114, 128, 198],                                                                           // your room's east wall
];
/** Your room's centre (the gold YOU). */
export const PLAN_YOU: [number, number] = [94, 158];

/** The plan for the renderer's blueprint (page: true; its furniture, door swings, labels and note are the page's). The hall mirror has no place in the
 *  lean's flat (parked 2026-12-23), so PLAN_MIRROR is the same sheet. */
export const PLAN = { page: true, mirror: false, walls: PLAN_WALLS };
export const PLAN_MIRROR = { page: true, mirror: true, walls: PLAN_WALLS };
