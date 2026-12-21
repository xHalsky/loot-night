// The Eclipse's dressing (E5, #538) as rules: the login's plate counts down and is week one's alone; one line of the boys a night to Saturday,
// lowercase, never a mechanic; the town's five lines on Sunday only, from the chat's own dice.
import { S, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { launchEvent } from '../src/render/eclipseView';
import { FIRST_CHAT, NIGHT_CHAT } from '../src/data/voice';
import { ECLIPSE_LINES, NAMES } from '../src/data/townchat';
import { state, tick, townChatReset, type Head } from '../src/systems/townchat';
let bad = 0; const ok = (c: boolean, w: string) => { console.log((c ? 'ok   ' : 'FAIL ') + w); if (!c) bad++; };
const on = (day: number) => { S.g = initialState(); S.g.day = day; startNight(); S.g.voice = null; S.g.howto = false; S.g.screen = 'night'; };
const ev = [0, 1, 2, 3, 4, 5, 6, 7, 13].map(d => { on(d); return launchEvent(); });
ok(ev.slice(0, 6).map(e => e!.lines[1]).join() === '6 nights to go,5 nights to go,4 nights to go,3 nights to go,2 nights to go,1 night to go', 'the plate counts down, Monday to Saturday');
ok(ev[0]!.when === 'Sunday, 21:30 to 01:00' && ev[6]!.left === 0 && ev[6]!.tonight === 'TONIGHT 21:30 TO 01:00', `its hours are the event's (${ev[0]!.when}); Sunday: ${ev[6]!.tonight}`);
ok(ev[7] === null && ev[8] === null, 'week two: none');
const hype = [FIRST_CHAT, ...['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map(d => NIGHT_CHAT[d])].map(c => c.filter(l => /sunday|night(s)?\. not that/.test(l[1]) && !/last night of the week/.test(l[1])));
ok(hype.every(h => h.length === 1) && hype.flat().every(([, l]) => l === l.toLowerCase() && !/[\u2013\u2014]/.test(l) && !/space|bank|wipe|hold|drop/.test(l)), 'one line of the boys a night to Saturday: ' + hype.map(h => `${h[0][0]}: ${h[0][1]}`).join(' | '));
const heads = (): Head[] => NAMES.filter(x => !x.portal).slice(0, 12).map((m, k) => ({ p: m as never, x: 20 + k * 25, y: 100, vis: true, steps: false, until: 99, place: k < 4 ? 'gate' : 'square' }));
const said = (day: number) => { on(day); townChatReset(); const hs = heads(); const r = Math.random; let calls = 0; Math.random = () => { calls++; return r(); }; for (let t = 0; t < 600; t += 0.1) tick(t, hs, () => true, false, { names: {} }); Math.random = r; return { lines: state.log.map(c => c.line), calls }; };
const sat = said(5), sun = said(6), wk2 = said(13), n = sun.lines.filter(l => ECLIPSE_LINES.includes(l)).length;
ok(!sat.lines.some(l => ECLIPSE_LINES.includes(l)) && !wk2.lines.some(l => ECLIPSE_LINES.includes(l)) && sat.lines.length > 60, 'Saturday and week two: none of them');
ok(ECLIPSE_LINES.every(l => sun.lines.includes(l)) && n > 8 && n < sun.lines.length * 0.5, `Sunday: all five, ${n} of ${sun.lines.length} turns in 10 minutes`);
ok(sun.calls === 0, 'the game\'s own dice never touched');
console.log(bad ? 'FAILED' : 'PASS'); process.exit(bad ? 1 : 0);
