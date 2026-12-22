import { T } from '../config/tuning';
import { on, bedAt } from './week';
import { addGoodwill } from './goodwill';
import { N } from '../core/state';
import { chance } from '../core/rng';
import { moodZone } from './meters';
import { applyAnswer, answerHold, spendRudeDelay, SWEET, RUDE, SILENT, type AnswerKind } from './answers';
import { toastAs } from '../core/fx';
const toast = toastAs('HER');   // feed tag (#49)
import { sfx } from '../ui/audio';

// She leans into your face (docs/design/her.md, #65). Not a punishment: it happens when a visit goes well and she
// is in a good mood. She leans in from the right over the whole screen (hotkeys still work). No other interrupts
// meanwhile.
// She asks three things; each answer is the answer table's (systems/answers.ts, 0.226.0): sweet, she stays a bit;
// rude, she gets up. Two sweet: Goodwill, and she leaves you alone a while (LAP_CALM_SEC).

// Two questions before a line goes in (#551): (1) can this speaker know it? (2) is it true every time its trigger can fire?
// What she knows (Paweł, 2026-12-22, #552): he loves the game, and tonight he told her he is working. She suspects and teases, never says she knows; neither
// talks as if tonight is a raid until she sees the game (a catch, the tease, the lap sit) or he tells her. General talk about his game is fine.
export interface LapQ { q: string; a: [string, string, string] }   // [sweet, meh, rude]
export const LAP_QS: LapQ[] = [
  { q: 'Do you love me more than that report?', a: ['More than every column.', 'Depends on the numbers.', 'Shh, deadline.'] },
  { q: "Who's winning, you or the report?", a: ['You, since you came in.', 'The report.', 'Can you move? I cannot see.'] },
  { q: 'Do I look cute in this?', a: ['You look amazing.', 'Sure.', 'Later. I am mid-formula.'] },
  { q: 'Did you miss me?', a: ['Every second.', 'Sure, a bit.', 'I was busy.'] },
  { q: 'Guess what I am thinking.', a: ['That I am the luckiest guy alive.', 'Food?', 'That I should log off? No.'] },
  { q: 'Are you coming to bed soon?', a: ['Soon. Keep it warm for me.', 'Maybe.', 'After this page. And the next.'] },
  { q: 'Can I stay here a bit?', a: ['Always. Best view in the house.', 'I guess.', 'You are blocking the chart.'] },
];
let lastLap = -999;
/** Strangers in the guild once had lines here; they can't see her (cut, #551). Their old draw stays: the seeded nights. */
const guildDraw = () => { Math.random(); };

/** Called when a visit passes. Returns true if she decides to lean in instead of leaving. */
export function maybeLap(): boolean {
  const n = N();
  if (!on('onDesk') || n.lap || n.clock >= bedAt() || moodZone(n.mood) !== 'green') return false;   // from Tuesday (#56)
  if (n.threat - lastLap < T.LAP_MIN_GAP_SEC || !chance(T.LAP_CHANCE)) return false;
  startLap();
  return true;
}

export function startLap() {
  const n = N();
  lastLap = n.threat;
  const qs = LAP_QS.map((_, i) => i).sort(() => Math.random() - 0.5);
  n.lap = { stage: 'arrive', t: 1.2, q: qs[0], asked: 0, order: [0, 1, 2].sort(() => Math.random() - 0.5), sweet: 0, rude: 0, face: 'smile', line: '"Aww, you work so hard..."', outfit: n.visit.from ?? 'tv' };
  (n.lap as unknown as { qs: number[] }).qs = qs;
  n.visit.stage = 'idle';
  sfx.kiss();
  toast('She leans in between you and the screen.', '#ff9ab8');
  guildDraw();
}

export function updateLap(dt: number) {
  const n = N();
  const l = n.lap;
  if (!l) return;
  l.t -= dt;
  if (l.t > 0) return;
  if (l.stage === 'arrive' || l.stage === 'react') {
    if (l.asked >= T.LAP_QUESTIONS) { leave(); return; }
    const qs = (l as unknown as { qs: number[] }).qs;
    l.q = qs[l.asked]; l.order = [0, 1, 2].sort(() => Math.random() - 0.5);
    if (Math.random() < 0.6) guildDraw();
    l.stage = 'ask'; l.t = T.LAP_ASK_SEC; l.face = l.sweet >= 2 ? 'wink' : 'smile'; l.line = `"${LAP_QS[l.q].q}"`;
  } else if (l.stage === 'ask') answer(SILENT, true);     // her bar ran out: silence (0.226.0; was meh)
  else if (l.stage === 'leave') { n.lap = null; n.apt.lastVisitEnd = spendRudeDelay(n.threat + T.LAP_CALM_SEC); }
}

/** kind: 0 sweet, 1 meh, 2 rude, 3 silence. Each answer is the table's (systems/answers.ts, 0.226.0), applied now: sweet,
 *  she stays leaning a bit; a rude answer ends it (she gets up, and leaves you alone longer). */
export function answer(kind: number, timeout = false) {
  const n = N();
  const l = n.lap;
  if (!l || l.stage !== 'ask') return;
  const k = (timeout ? SILENT : kind) as AnswerKind;
  l.line = `"${applyAnswer(k, 'lean', l.asked)}"`;
  l.asked++;
  l.stage = 'react'; l.t = answerHold(k);
  if (k === SWEET) { l.sweet++; l.face = l.sweet >= 2 ? 'wink' : 'blush'; }
  else { l.face = 'pout'; if (k === RUDE) { l.rude++; l.asked = T.LAP_QUESTIONS; } }
}

function leave() {
  const n = N();
  const l = n.lap!;
  l.stage = 'leave'; l.t = 1.4;
  if (l.sweet >= 2) {   // the Mood was paid per answer (0.226.0); a good talk still pays Goodwill and buys the calm after
    l.face = 'blush'; l.line = '"Okay, back to work. Love you!" *kiss*';
    toast('She kisses your cheek and leaves happy. She will leave you alone for a while.', '#ff9ab8'); sfx.kiss();
    addGoodwill(T.GOODWILL_LAP, 'sweet answers');
  } else if (l.rude) {
    l.face = 'pout'; l.line = '"Fine. Enjoy your report."';
    toast('She gets up and leaves you to it.', '#ff8a80');
  } else { l.face = 'neutral'; l.line = '"Okay, nerd. Have fun."'; toast('She leaves you to it.', '#ffb3c7'); }
}
