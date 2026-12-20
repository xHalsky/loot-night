// The title's buttons as rules (#426, docs/design/title-buttons.md): which plates show in each state and where, their look, the
// caption, the focus (where it starts, held at the ends), what each plate does with and without a save, the keys, and the box's
// hit area. The browser half (pixels, sound, the save's bytes, x2 and x3) is test/titlebuttons.py.
// Run: npx tsx test/titlemenu.ts
import { titlePlates, titleCaption, defaultFocus, moveFocus, plateAt, inBox, plateAction, menuKey, PLATE_W, PLATE_H, MENU_WIN, menuWinH, TITLE_BOX } from '../src/systems/titleMenu';

let fail = 0, checks = 0;
const ok = (c: boolean, what: string) => { checks++; if (!c) { fail++; console.log('FAIL ' + what); } };
const sig = (p: ReturnType<typeof titlePlates>) => p.map(q => `${q.id}@${q.x},${q.y}:${q.kind}`).join(' ');

// PC-98 style (0.366.0, claude/loot-night-title-pc98-menu.md section 1): a row's bar is its plate
ok(sig(titlePlates(false, false, false)) === 'newGame@246,272:gold', 'no save: New game alone, its bar at (246, 272)');
ok(sig(titlePlates(true, false, false)) === 'continue@246,272:gold newGame@246,292:gold', 'a save: Continue (272), New game (292), 20 px apart');
ok(sig(titlePlates(true, true, false)) === 'newGame@246,272:gold', 'week two: New game alone');
ok(sig(titlePlates(true, false, true)) === 'yes@204,195:crimson no@292,195:gold', 'the box: YES (a crimson bar when focused) at (204, 195), NO (gold) at (292, 195)');
ok(titlePlates(true, false, false).every(p => p.w === 148 && p.h === 17) && PLATE_W === 148 && PLATE_H === 17, 'the menu\'s bars are 148 x 17');
ok(titlePlates(true, false, true).every(p => p.w === 72 && p.h === 17), 'the box\'s bars are 72 x 17');
ok(MENU_WIN.x === 240 && MENU_WIN.y === 262 && MENU_WIN.w === 160 && menuWinH(2) === 57 && menuWinH(1) === 37, 'the window: 160 wide at (240, 262), 57 tall with two rows, 37 with one');
ok(TITLE_BOX.x === 180 && TITLE_BOX.y === 135 && TITLE_BOX.w === 280 && TITLE_BOX.h === 90, 'the confirm box: 280 x 90 at (180, 135)');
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
ok(plateAt(pl, 246, 272) === 0 && plateAt(pl, 393, 288) === 0 && plateAt(pl, 320, 289) === -1 && plateAt(pl, 320, 292) === 1 && plateAt(pl, 245, 280) === -1, 'hits: each bar its own 148 x 17, the 3 px gap between them none');
ok(inBox(180, 135) && inBox(459, 224) && !inBox(179, 150) && !inBox(320, 225), 'the box: 280 x 90 at (180, 135)');

ok(menuKey('ArrowUp', 'ArrowUp', false) === 'up' && menuKey('w', 'KeyW', false) === 'up' && menuKey('ArrowDown', 'ArrowDown', false) === 'down' && menuKey('s', 'KeyS', false) === 'down', 'Up, W, Down, S');
ok(menuKey('ArrowLeft', 'ArrowLeft', false) === null && menuKey('ArrowLeft', 'ArrowLeft', true) === 'up' && menuKey('ArrowRight', 'ArrowRight', true) === 'down', 'Left and Right only in the box (its plates side by side)');
ok(menuKey('Enter', 'Enter', false) === 'press' && menuKey(' ', 'Space', false) === 'press' && menuKey('Escape', 'Escape', true) === 'back' && menuKey('x', 'KeyX', false) === null, 'Enter and Space press, Esc is back, other keys nothing');

console.log(fail ? `${fail} of ${checks} FAILED` : `all ${checks} ok`);
if (fail) process.exit(1);
