// The title's buttons as rules (#426, docs/design/title-buttons.md): which plates show in each state and where, their look, the
// caption, the focus (where it starts, held at the ends), what each plate does with and without a save, the keys, and the box's
// hit area. The browser half (pixels, sound, the save's bytes, x2 and x3) is test/titlebuttons.py.
// Run: npx tsx test/titlemenu.ts
import { titlePlates, titleCaption, defaultFocus, moveFocus, plateAt, inBox, plateAction, menuKey, PLATE_W, PLATE_H } from '../src/systems/titleMenu';

let fail = 0, checks = 0;
const ok = (c: boolean, what: string) => { checks++; if (!c) { fail++; console.log('FAIL ' + what); } };
const sig = (p: ReturnType<typeof titlePlates>) => p.map(q => `${q.id}@${q.x},${q.y}:${q.kind}`).join(' ');

ok(sig(titlePlates(false, false, false)) === 'newGame@220,306:gold', 'no save: one gold New game at (220, 306)');
ok(sig(titlePlates(true, false, false)) === 'continue@220,276:gold newGame@220,306:bronze', 'a save: Continue (gold, 276), New game (bronze, 306)');
ok(sig(titlePlates(true, true, false)) === 'newGame@220,306:gold', 'week two: New game alone, gold');
ok(sig(titlePlates(true, false, true)) === 'yes@110,196:crimson no@330,196:bronze', 'the box: YES (crimson) at (110, 196), NO (bronze) at (330, 196)');
ok(titlePlates(true, false, false).every(p => p.w === 200 && p.h === 22) && PLATE_W === 200 && PLATE_H === 22, 'plates are 200 x 22');
ok(titlePlates(true, false, false).map(p => p.label).join() === 'CONTINUE,NEW GAME' && titlePlates(true, false, true).map(p => p.label).join() === 'YES,NO', 'the labels');

ok(titleCaption(true, false, 'Tuesday', 2) === 'TUESDAY, NIGHT 2', 'the caption: the next night, a comma');
ok(titleCaption(false, false, 'Monday', 1) === '', 'no save: no caption');
ok(titleCaption(true, true, 'Monday', 8) === 'Week two is coming.', 'week two: its line');

ok(defaultFocus(titlePlates(true, false, false)) === 0 && defaultFocus(titlePlates(false, false, false)) === 0, 'focus starts on the first plate');
ok(defaultFocus(titlePlates(true, false, true)) === 1, 'the box opens on NO');
ok(moveFocus(0, 2, -1) === 0 && moveFocus(0, 2, 1) === 1 && moveFocus(1, 2, 1) === 1 && moveFocus(0, 1, 1) === 0, 'focus moves one step and holds at the ends');

ok(plateAction('continue', true) === 'continue', 'Continue continues');
ok(plateAction('newGame', false) === 'newGame', 'New game with no save starts at once');
ok(plateAction('newGame', true) === 'box', 'New game with a save asks first');
ok(plateAction('yes', true) === 'newGame' && plateAction('no', true) === 'close', 'YES starts afresh, NO closes the box');

const pl = titlePlates(true, false, false);
ok(plateAt(pl, 220, 276) === 0 && plateAt(pl, 419, 297) === 0 && plateAt(pl, 320, 298) === -1 && plateAt(pl, 320, 306) === 1 && plateAt(pl, 219, 280) === -1, 'hits: each plate its own 200 x 22, the gap between them none');
ok(inBox(90, 92) && inBox(549, 251) && !inBox(89, 150) && !inBox(320, 252), 'the box: 460 x 160 at (90, 92)');

ok(menuKey('ArrowUp', 'ArrowUp', false) === 'up' && menuKey('w', 'KeyW', false) === 'up' && menuKey('ArrowDown', 'ArrowDown', false) === 'down' && menuKey('s', 'KeyS', false) === 'down', 'Up, W, Down, S');
ok(menuKey('ArrowLeft', 'ArrowLeft', false) === null && menuKey('ArrowLeft', 'ArrowLeft', true) === 'up' && menuKey('ArrowRight', 'ArrowRight', true) === 'down', 'Left and Right only in the box (its plates side by side)');
ok(menuKey('Enter', 'Enter', false) === 'press' && menuKey(' ', 'Space', false) === 'press' && menuKey('Escape', 'Escape', true) === 'back' && menuKey('x', 'KeyX', false) === null, 'Enter and Space press, Esc is back, other keys nothing');

console.log(fail ? `${fail} of ${checks} FAILED` : `all ${checks} ok`);
if (fail) process.exit(1);
