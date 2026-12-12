// The title's buttons (#426, 0.305.0; docs/design/title-buttons.md): Continue and New game replace PRESS ANY BUTTON. Rules only:
// which plates show, where, their look, the focus and the confirm box. No DOM, no sound (main.ts presses them, page/title.js
// draws them). Grid px on the 640 x 360 frame.
export type PlateId = 'continue' | 'newGame' | 'yes' | 'no';
export type PlateKind = 'gold' | 'bronze' | 'crimson';
export interface Plate { id: PlateId; x: number; y: number; w: number; h: number; label: string; kind: PlateKind }

export const PLATE_W = 200, PLATE_H = 22;
/** The confirm box (outer, centred on the screen). */
export const TITLE_BOX = { x: 90, y: 92, w: 460, h: 160 };
const plate = (id: PlateId, x: number, y: number, label: string, kind: PlateKind): Plate => ({ id, x, y, w: PLATE_W, h: PLATE_H, label, kind });

/** The plates on screen. save: a save exists; weekTwo: the playtest build's stop after week one (it has a save); box: the
 *  confirm box is open (only its two plates take input). */
export function titlePlates(save: boolean, weekTwo: boolean, box: boolean): Plate[] {
  if (box) return [plate('yes', 110, 196, 'YES', 'crimson'), plate('no', 330, 196, 'NO', 'bronze')];
  if (!save || weekTwo) return [plate('newGame', 220, 306, 'NEW GAME', 'gold')];   // alone: the one gold plate, no Continue (not greyed)
  return [plate('continue', 220, 276, 'CONTINUE', 'gold'), plate('newGame', 220, 306, 'NEW GAME', 'bronze')];
}

/** The line above the stack: the next night (save), "Week two is coming." (the stop), or nothing. */
export function titleCaption(save: boolean, weekTwo: boolean, dayName: string, night: number): string {
  if (weekTwo) return 'Week two is coming.';
  return save ? `${dayName.toUpperCase()}, NIGHT ${night}` : '';   // a comma, not a middle dot (spec section 2)
}

/** Where focus starts: the first plate on the title; NO in the box. */
export const defaultFocus = (plates: Plate[]) => Math.max(0, plates.findIndex(p => p.id === 'no'));

/** One step of focus (dir -1 or 1), held at the ends (no wrap). */
export const moveFocus = (focus: number, n: number, dir: number) => Math.max(0, Math.min(n - 1, focus + dir));

/** The plate under a grid point, or -1. */
export function plateAt(plates: Plate[], x: number, y: number): number {
  return plates.findIndex(p => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h);
}

/** Inside the confirm box (a click outside it closes it, as NO). */
export const inBox = (x: number, y: number) => x >= TITLE_BOX.x && x < TITLE_BOX.x + TITLE_BOX.w && y >= TITLE_BOX.y && y < TITLE_BOX.y + TITLE_BOX.h;

/** What a pressed plate does: 'continue' and 'newGame' enter the game, 'box' opens the confirm box, 'close' shuts it. */
export function plateAction(id: PlateId, save: boolean): 'continue' | 'newGame' | 'box' | 'close' {
  if (id === 'continue') return 'continue';
  if (id === 'newGame') return save ? 'box' : 'newGame';
  if (id === 'yes') return 'newGame';
  return 'close';
}

/** The keys the menu answers to (anything else only skips the intro or brings the sound in). */
export function menuKey(key: string, code: string, box: boolean): 'up' | 'down' | 'press' | 'back' | null {
  if (key === 'ArrowUp' || code === 'KeyW' || (box && (key === 'ArrowLeft' || code === 'KeyA'))) return 'up';
  if (key === 'ArrowDown' || code === 'KeyS' || (box && (key === 'ArrowRight' || code === 'KeyD'))) return 'down';
  if (key === 'Enter' || key === ' ' || code === 'Space') return 'press';
  if (key === 'Escape') return 'back';
  return null;
}
