/** The redesign's one pixel grid (V1, #66; grid doc §1): the whole game is 640 x 360 grid pixels, shown at a whole
 *  number of screen pixels per grid pixel (x2 720p and the Steam Deck, x3 1080p, x4 1440p, x6 4K) and letterboxed
 *  in anything else. */
export const GRID_W = 640, GRID_H = 360;
/** The DOM stage (only where the pointer goes since #229) is laid out in CSS pixels at x2 (1280 x 720). */
export const STAGE_K = 2;
/** The largest whole-number scale that fits, counted in device pixels (#229): w and h are the window's size in device
 *  pixels (CSS px x devicePixelRatio, floored), so it stays crisp at any OS display scaling or browser zoom. */
export function gridScale(devW: number, devH: number): number {
  return Math.max(1, Math.floor(Math.min(devW / GRID_W, devH / GRID_H)));
}
