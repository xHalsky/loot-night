// Her panel's view (V4, #69; grid doc 7b): what the renderer's her.js drawHerLive needs, read from the game. No rules
// here, only reading; the texts are the ones her DOM panel had (docs/design/her.md, screen.md).
import { herLeavingDoor } from '../ui/door';
import { turnHolds, turnReply, turnReplyDone } from '../systems/turn';
import { eyesBusy } from '../systems/eyes';
import { askAwaySec } from '../systems/asks';
import { lapSitQ } from '../systems/lapsit';
import { S, N } from '../core/state';
import { on } from '../systems/week';
import { T } from '../config/tuning';
import { tip } from '../ui/tipText';
import { moodZone, moodShown } from '../systems/meters';
import { hasLife } from '../systems/affixes';
import { END_HINT } from '../data/tips';
import { tutFlagged } from '../systems/tutorial';
import { CHAT_QS, VISIT_CUE, HER_ASKS } from '../data/content';
import { answerSub } from '../systems/answers';
import { waitCue } from './waitCue';
import { ROOM_NAME } from '../data/apartment';
import { webcamSide, doorSpriteNow, daydreamNow } from '../ui/door';
import { herTyped, CUDDLE_LINE, TURN_LINE, askLine } from '../systems/herType';
import { noiseSoon, noiseFull, earLevel } from '../systems/noise';
import { toast, herWords } from '../core/fx';

type Col = 'rose' | 'lilac' | 'cyan' | 'purple' | 'pink' | 'brown' | 'crimson' | 'moss' | 'gold';
interface Pill { name: string; cost?: string; act: string; arg: string; tip?: string }
/** Her answers' window (0.228.0; her-asides §3): her line, her bar, three pills stacked full width, each with what the answer
 *  costs you under it (never a Mood number); growing up from above her stats. After an answer: her reaction, no pills. With the
 *  headset on she is muffled: "...?", no pills, "Headset on. (H)". */
function answersWin(o: { label: string; right?: string; q: string; t?: number; max?: number; a: [string, string, string]; order: number[]; act: string; promise?: boolean; react?: string | null; muffled?: boolean }) {
  const base = { label: o.label, right: o.right, bottom: answersBottom() };
  if (o.react) return { win: { ...base, line: o.react } };
  const bar = o.t != null && o.max ? Math.max(0, Math.min(1, o.t / o.max)) : undefined;
  if (o.muffled) return { win: { ...base, line: '"...?"', bar, hint: 'Headset on. (H)', ask: true } };
  const typed = herTyped(o.q);
  if (typed < o.q.length) return { win: { ...base, line: o.q.slice(0, typed), bar, ask: true } };   // she is still typing it (0.264.0): no pills until the last letter, her bar full
  return { win: { ...base, line: o.q, bar, stack: true, ask: true, pills: o.order.map(k => ({ name: o.a[k], cost: answerSub(k as 0 | 1 | 2, k === 0 && !!o.promise), act: o.act, arg: String(k), tip: '' })) as Pill[] } };
}
/** A question of hers as far as it is typed (0.264.0). */
const typedOr = (line: string) => line.slice(0, herTyped(line));
/** Her stats card's rows tonight (stage layouts §3): one per meter that is on, in this order. Asleep, the Noise row is her Waking bar
 *  in the same place (Noise and waking both come on Tuesday; she sleeps from Friday, and on Monday nothing can wake her: no row). */
export function herStatRows(): ('mood' | 'caught' | 'goodwill' | 'noise' | 'wake')[] {
  const rows: ('mood' | 'caught' | 'goodwill' | 'noise' | 'wake')[] = ['mood', 'caught'];
  if (on('goodwill')) rows.push('goodwill');
  if (on('noise')) rows.push(N().apt.asleep ? 'wake' : 'noise');
  return rows;
}
/** The card's top: anchored 3 px above the panel's bottom (360), 10 px a row plus its 4 px of frame. */
export const herCardTop = (rows = herStatRows().length) => 353 - 10 * rows;
/** Her answers' window grows up from 2 px above the card. */
const answersBottom = () => herCardTop() - 2;

const up = (s: string) => s.toUpperCase();
/** The first Monday's labelled cues in her note (END_HINT, VISIT_CUE): the first night ever played, not every Monday (#195:
 *  a new game from Monday doesn't repeat them; the bank keeps 'night1'). */
const firstNight = () => S.g.day === 0 && !tutFlagged('night1');

/** P4 (#283): the first Monday's allowance and turn: her TV in the living room, as fresh as it ever is (the readouts show from the boot). */
const TV_HEARD = { glyph: 'note' as const, parts: [['TV', 'rose'], [' · living room · now', 'lilac']] as [string, Col][] };
function heard(): { glyph: 'note' | '?' | 'hs'; glyphCol?: Col; parts: [string, Col][] } | null {
  const n = N(), a = n.apt;
  if (n.visit.stage === 'in') return null;   // she is in the doorway: you see her, the last sound does not matter
  if (turnHolds() && !n.headset) return TV_HEARD;
  const ago = n.threat - a.heardAt;
  const earplugs = n.headset && a.heardWhat === 'STEPS' && ago < 3 && hasLife('earplugs');
  if (n.headset && !earplugs) return { glyph: 'hs', glyphCol: 'cyan', parts: [['Headset on. You hear nothing.', 'cyan']] };
  if (!a.heard) return { glyph: '?', parts: [['Nothing yet. Listen.', 'lilac']] };
  const when = a.heardWhat === 'ZZZ' ? '' : ` · ${ago < 1.5 ? 'now' : `${Math.floor(ago)} s ago`}`;
  const rest = ` · ${ROOM_NAME[a.heard].toLowerCase()}${when}`;
  return ago > T.APT_STALE_SEC && a.heardWhat !== 'ZZZ'
    ? { glyph: '?', parts: [[a.heardWhat, 'lilac'], [rest, 'purple']] }
    : { glyph: 'note', parts: [[a.heardWhat, 'rose'], [rest, 'lilac']] };
}

/** Her note, or a window of hers with answers, or her question with your three answers. */
function middle(hover: string) {
  const n = N(), v = n.visit;
  let label = 'her', body = n.headset ? 'In the zone. She could be anywhere.' : turnHolds() ? 'On the couch with her show.' : 'She is busy with her own thing.', tone: 'calm' | 'warn' | 'alarm' = 'calm';
  if (v.stage === 'idle' && n.apt.asleep) {   // asleep (stage layouts §3): her note says so; her Waking bar is the stats card's Noise row
    if (!on('noise')) return { note: { label: 'ASLEEP', body: 'She is asleep. A quiet hour.', tone: 'calm' as const } };   // Monday: nothing can wake her
    return n.apt.wake >= T.WAKE_TEXT ? { note: { label: 'ASLEEP', body: 'She is stirring. Keep it down.', tone: 'warn' as const } }
      : { note: { label: 'ASLEEP', body: 'She is asleep. Loud things can wake her.', tone: 'calm' as const } };
  }
  if (v.stage === 'idle' && firstNight() && n.apt.cued && !n.headset && END_HINT[n.apt.activity]) { label = 'listen'; body = END_HINT[n.apt.activity]; tone = 'warn'; }   // first night: name the tell
  if (n.leanSpotted && v.stage === 'idle') return { win: { label: 'HER', pink: true, line: '"Enjoying the view?"' } };   // she saw you leaning in (#77)
  if (v.kind === 'tease') return teaseWin();   // she wants you (#85, #89)
  if (n.turn?.stage === 'ask' || n.turn?.stage === 'reply') return turnWin();   // the first Monday's turn (#272): "You said one hour.", then her reply in the same window (P4)
  if (v.stage === 'idle' && n.herAsk) return askWin();       // "Babe, towel!", "Babe, bring my wine?" (#93, #88)
  if (v.stage === 'idle' && n.herThanks && !n.pre) return thanksWin();
  if (v.stage === 'idle' && !n.headset && noiseSoon()) {   // the Noise rework (N2, #446, spec §3): what she heard, in words
    if (n.apt.calm > 0) { label = 'she heard you'; body = "She heard you. She's busy for now."; tone = 'warn'; }
    else { label = 'she heard you'; body = "She'll come to check when she's done."; tone = 'warn'; }
  }
  if (v.stage === 'far' && !n.headset) { label = 'footsteps'; body = 'Footsteps... is she coming?'; tone = 'warn'; }
  if (v.stage === 'far' && v.cause === 'full') { label = 'she heard that'; body = 'She dropped everything. She is coming.'; tone = 'alarm'; }   // the headset doesn't hide it: the bar says so
  if (v.stage === 'hall') { label = 'at the door'; body = firstNight() ? VISIT_CUE[v.kind] : 'Her shadow is at the door.'; tone = 'alarm'; }
  if (v.stage === 'handle') { label = 'door'; body = 'The handle is turning!'; tone = 'alarm'; }
  if (v.stage === 'passing') { label = 'footsteps'; body = 'She walked past. Phew.'; tone = 'warn'; }
  if (v.stage === 'in') {
    label = 'she is in'; body = v.result === 'caught' ? 'Caught.' : v.result === 'look' ? '"Nothing. Just looking at you."' : v.checked ? 'She bought it.' : '"Still working, babe?"'; tone = v.result === 'caught' ? 'alarm' : 'warn';
    if (v.result === 'pass' && n.q4.asked) body = '"What are you working on?"';   // looking busy (#55): you sat idle in Excel
    if (v.ask && v.result !== 'caught') body = v.ask === 'towel' ? 'In a towel, dripping: "Found one myself."' : 'In a towel, dripping: "Got my wine myself."';   // ignored her request (#93, #88)
    const secs = `${Math.max(0, Math.ceil(v.t))} s`;
    if (v.result === 'offer' && v.tea) return { win: { label: 'TEA', right: secs, line: '"Your tea."', warm: true, pills: [{ name: 'Take the tea', cost: `Tiredness -${T.TEA_TIRED}`, act: 'takePlate', arg: '0', tip: 'plate' }] as Pill[] } };   // the promised tea (0.229.0)
    if (v.result === 'offer') return { win: { label: 'SNACK RUN', right: secs, line: '"Made you a plate. Hang on, Mom\'s texting."', warm: true, pills: [{ name: 'Take the plate', cost: `party +${Math.round(T.SNACK_HEAL * 100)}% HP`, act: 'takePlate', arg: '0', tip: 'plate' }] as Pill[] } };
    if (v.result === 'ask') return { win: { label: 'CUDDLE', right: secs, line: typedOr(CUDDLE_LINE), ask: true, pills: herTyped(CUDDLE_LINE) < CUDDLE_LINE.length ? undefined : [{ name: 'Come here', cost: `${T.CUDDLE_SEC} s with her`, act: 'cuddle', arg: '1', tip: 'cuddleYes' }, { name: 'One sec, babe', cost: 'she sighs', act: 'cuddle', arg: '0', tip: 'cuddleNo' }] as Pill[] } };
    if (v.result === 'lap' && v.chat) {   // on your lap (#86): the chat's window, KEEP PLAYING; her answers with their second lines (0.228.0)
      const q = lapSitQ()!, c = v.chat;
      const order = [0, 1, 2].sort((a, b) => ((c.order[0] * 7 + a * 5 + c.asked) % 3) - ((c.order[0] * 7 + b * 5 + c.asked) % 3));
      return answersWin({ label: 'ON YOUR LAP', right: 'KEEP PLAYING', q: c.line, t: c.t, max: c.mouse ? T.LAP_MOUSE_SEC : T.LAP_SIT_ASK_SEC, a: q.a, order, act: 'lapSitAnswer', react: c.react?.line });
    }
    if (v.result === 'lapGood') { label = 'on your lap'; body = 'She kisses your cheek and hops off. "Go get them, knight."'; tone = 'calm'; }
    if (v.result === 'lapMeh') { label = 'on your lap'; body = '"Okay, nerd. I\'ll let you play."'; tone = 'warn'; }
    if (v.result === 'lapBad') { label = 'on your lap'; body = '"Fine. Enjoy your elf."'; tone = 'alarm'; }
    if (v.result === 'chat' && v.chat) {   // the chat (0.226.0 the table; 0.228.0 her answers' window, the second lines, the headset's "...?")
      const c = v.chat, q = CHAT_QS[c.order[Math.min(c.asked, c.order.length - 1)]];
      const order = [0, 1, 2].sort((a, b) => ((c.order[0] * 7 + a * 5 + c.asked) % 3) - ((c.order[0] * 7 + b * 5 + c.asked) % 3));
      return answersWin({ label: 'CHAT', right: 'KEEP EXCEL UP', q: c.line, t: c.t, max: T.CHAT_ASK_SEC, a: q.a, order, act: 'chatAnswer', react: c.react?.line, muffled: n.headset });
    }
    if (v.result === 'quip' && v.quip) {   // her aside (0.228.0): she asks, you answer by the table
      const q = v.quip, ask = HER_ASKS[q.ask];
      return answersWin({ label: 'SHE ASKS', right: `${Math.max(0, Math.ceil(q.t))} s`, q: `"${ask.q}"`, t: q.t, max: T.QUIP_SEC, a: ask.a, order: q.order, act: 'quipAnswer', promise: !!ask.promise, react: q.react?.line, muffled: n.headset });
    }
    if (v.result === 'snackFail') { label = 'snack'; body = '"Another one?!" She takes a can.'; tone = 'alarm'; }
    if (v.result === 'snackOk') { label = 'snack'; body = 'Sandwich. She ruffles your hair.'; tone = 'calm'; }
    if (v.result === 'chatGood') { label = 'chat'; body = '"Okay, back to your spreadsheets, cutie."'; tone = 'calm'; }
    if (v.result === 'chatBad') { label = 'chat'; body = '"Wow. Okay."'; tone = 'alarm'; }
    if (v.result === 'chatMeh') { label = 'chat'; body = '"Mhm. Talk later."'; tone = 'warn'; }
    if (v.result === 'cuddling') { label = 'cuddle'; body = 'Warm. The party fights on without you.'; tone = 'calm'; }
    if (v.result === 'cuddleGood') { label = 'cuddle'; body = '"Okay, go play. Love you."'; tone = 'calm'; }
    if (v.result === 'cuddleMeh') { label = 'cuddle'; body = '"You are so restless."'; tone = 'warn'; }
    if (v.result === 'refused') { label = 'cuddle'; body = 'She sighs and leaves.'; tone = 'alarm'; }
    if (v.result === 'quipDone') { label = 'she is in'; body = 'She goes back to her evening.'; tone = 'calm'; }
    if (v.result === 'night') { label = 'good night'; body = '"Night, babe."'; tone = 'calm'; }
    if (v.result === 'forgiven') { label = 'forgiven'; body = '"I know, I know. Raid night." She lets it go.'; tone = 'warn'; }
  }
  return { note: { label: up(label), body, tone } };
}


/** Her tease in her window (grid doc 7m): the pink line, HER, three hearts for the looking she wants, her line, her
 *  time; come to bed with Coming, babe. */
function askWin() {
  const k = N().herAsk!, towel = k.kind === 'towel', full = askLine(k.kind);
  return { win: {
    label: towel ? 'TOWEL!' : 'WINE?', pink: true, right: `${Math.max(0, Math.ceil(k.t))} s`, ask: true,
    line: typedOr(full),
    pills: herTyped(full) < full.length ? undefined : [{ name: towel ? 'Bring her a towel' : 'Bring it to her', cost: `${askAwaySec(k.kind)} s away`, act: 'herAsk', arg: '1', tip: 'ask' }] as Pill[],
  } };
}
/** The turn's question (#272), in her window like her other asks: both answers are the lie, neither costs anything. */
function turnWin() {
  const t = N().turn!;
  if (t.stage === 'reply') { const r = turnReply(); return { win: { label: 'BABE?', pink: true, keep: true, line: `"${r}${turnReplyDone() ? '"' : ''}` } }; }   // #378: her reply types into the same window   // pills gone on the click's frame; her reply types in (P4, 1.2)
  return { win: {   // no bar and no seconds: the question can't cost anything (P4, 1.1)
    label: 'BABE?', pink: true, slim: true, ask: true,
    line: typedOr(TURN_LINE),
    pills: herTyped(TURN_LINE) < TURN_LINE.length ? undefined : [{ name: 'We are done already! I have to finish some work stuff now.', act: 'turnAnswer', arg: '0', tip: 'turn' }, { name: 'Need more time... my stupid boss wants the report tomorrow.', act: 'turnAnswer', arg: '1', tip: 'turn' }] as Pill[],
  } };
}
function thanksWin() {
  const k = N().herThanks!;
  return { win: { label: 'HER', pink: true, look: 3, line: k.kind === 'towel' ? 'She opens the door in her towel, steam behind her. "My hero."' : 'Foam to her shoulders, she takes the glass. "Mmm. Thank you."' } };
}

function teaseWin() {
  const v = N().visit, bed = !!v.bed;
  const look = Math.min(3, Math.floor(((v.looked ?? 0) / T.TEASE_LOOK_SEC) * 3 + (v.result === 'kissed' ? 3 : 0)));
  if (v.beat && v.result !== 'pout') return { win: { label: 'HER', pink: true, look: Math.min(3, Math.floor((v.looked ?? 0) / T.BEAT_LOOK_SEC * 3 + 0.01)), line: v.beat === 'warm' ? '"Now go get it."' : v.beat === 'smile' ? '"There you are."' : '"babe? come here a sec..."',
    bar: v.beat === 'warm' ? undefined : Math.max(0, 1 - (N().beat?.t ?? 0) / T.BEAT_STAY_SEC), barCol: 'rose' as Col } };   // the drop beat (E4, #537)
  if (v.stage === 'far') return { win: { label: 'HER', pink: true, line: bed ? '"babe...?"' : '"babe?"' } };
  if (v.result === 'kissed') return { win: { label: 'HER', pink: true, look: 3, line: bed ? 'She smiles, half asleep. "Don\'t be long."' : 'She blows you a kiss. "Ok. Go play."' } };
  if (v.result === 'pout') return { win: { label: 'HER', pink: true, look, line: bed ? '"Fine. Goodnight."' : '"Fine. Enjoy your elves."' } };
  return { win: {
    label: bed ? 'COME TO BED' : 'HER', pink: true, fast: !!v.esc, look,
    line: v.fakeout === 'jump' ? '"Made you look."' : v.esc ? (bed ? '"Babe... come to bed."' : '"Baaabe."') : bed ? '"come to bed... it\'s late"' : '"babe? come here a sec..."',
    bar: bed ? undefined : Math.max(0, v.t / (v.esc ? T.TEASE_ESCALATE_SEC : T.TEASE_SEC)), barCol: 'rose' as Col,
    right: bed ? `${Math.max(0, Math.ceil(v.t))} s` : undefined,   // with the pill, the seconds in the corner (as the cuddle ask)
    pills: bed ? [{ name: 'Coming, babe', cost: 'ends the night', act: 'comingBabe', arg: '0', tip: 'coming' }] as Pill[] : undefined,
  } };
}

/** The bubble showing: how many of its letters are in (its age in seconds x HER_SAY_CPS; the headset or Excel do not change what is drawn). */
let sayShown: string | null = null;   // the bubble's text the last time her panel was drawn (not when her window already shows it)
export const herSayShown = () => sayShown;
export function sayTyped(): number { const s = N().say?.[0]; return s ? Math.max(0, Math.floor((s.max - s.t) * T.HER_SAY_CPS)) : 0; }

/** One dialogue system on the desk (#378, claude/loot-night-dialogue.md; Paweł approved the lists and stills 2026-12-20): if she wants
 *  an answer, it's the dialogue window (herask.js askWin, bottom center); if she's just talking, it's her bubble; the band under his head
 *  keeps only what he can hear of her. A window of hers that waits on you (pills, or her question still typing, or muffled) goes to the
 *  dialogue window; a line of hers with no answer goes to her bubble once (the quote; any narration to the feed, as her toasts split
 *  them), and the band shows what is going on in the third person. */
type Win = { label: string; line?: string; pills?: Pill[]; blink?: boolean; ask?: boolean; keep?: boolean; right?: string; look?: number; bar?: number; hint?: string; pink?: boolean };
let dialog: (Win & { hover?: string }) | null = null, bubbled = '';
/** The dialogue window's content this frame (read by main.ts's ask layer), or null. */
export const herDialog = () => dialog;
function route(mid: { win?: Win; note?: unknown }, hover: string): { win?: Win; note?: unknown } {
  const w = mid.win; dialog = null;
  if (!w) {   // a note of hers with her own words in it: the words to her bubble, the band keeps what happened (LISTEN keeps its overheard line)
    const nt = mid.note as { label: string; body: string; tone: 'calm' | 'warn' | 'alarm' } | undefined;
    if (!nt || nt.label === 'LISTEN' || !herWords(nt.body).said) { bubbled = ''; return mid; }
    const words = herWords(nt.body);
    if (bubbled !== nt.body) { bubbled = nt.body; if (!N().say?.length) toast(`[Her] ${nt.body}`); }   // a bubble of hers is already up (a toast's quote): only it stays (#378's list)
    return { note: { ...nt, body: words.rest || 'She is talking to you.' } };
  }
  if (w.pills?.length || w.ask || w.keep) { dialog = { ...w, hover }; return {}; }   // she waits on you: the window; the band is quiet under it
  const line = w.line ?? '', words = herWords(line);
  if (words.said && bubbled !== line) {   // she is just talking: the bubble (once per line)
    bubbled = line;
    if (!N().say?.length) toast(`[Her] ${line}`);   // a bubble of hers is already up: only it stays (#378's list)
  }
  const inRoom = N().visit.stage === 'in';
  return { note: { label: up(inRoom ? 'she is in' : 'her'), body: words.rest || (inRoom ? 'She is talking to you.' : 'She is talking to you from out there.'), tone: 'calm' as const } };
}

export function herView(hover = '') {
  const n = N(), zone = moodZone(n.mood), v = n.visit, tease = v.kind === 'tease' && v.stage === 'in';
  const mid = route(middle(hover) as { win?: Win }, hover), said = n.say?.[0]?.text, shown = dialog?.line ?? '';   // #378: only the dialogue window can already show her words
  sayShown = !dialog && said && !shown.includes(said.slice(0, 14)) ? said : null;   // #378: one of her windows at a time: under the dialogue window her bubble is neither drawn nor voiced
  const w = dialog;
  if (w?.pills?.length) w.blink = waitCue(`her:${w.label}|${w.line ?? ''}`, 'her', undefined, !!(w as { ask?: boolean }).ask);   // her questions blink without the dlg_blip: the murmur was their sound (0.264.0)   // A2 (0.248.0): her window waits on you: its frame blinks gold twice, her blip
  return {
    say: !dialog && said && !shown.includes(said.slice(0, 14)) ? { text: said, open: v.stage === 'in' || herLeavingDoor(), typed: sayTyped() } : undefined,   // what she says (#139): from behind the door, or above her in the open doorway; not when her window already shows it
    gwTag: tease && (v.gw ?? 0) >= 1 ? `+${Math.floor(v.gw ?? 0)}${v.bed && eyesBusy() ? ' x2' : ''}` : undefined,   // looking at her: Goodwill rises on its bar
    mood: turnHolds() ? 'happy' : n.leanSpotted?.good || (tease && v.result === 'kissed') ? 'flustered' : tease && v.bed ? 'sleepy' : n.apt.asleep ? 'asleep' : zone === 'green' ? 'happy' : zone === 'yellow' ? 'annoyed' : 'furious',
    heard: heard(),
    ...mid,
    hover,
    stats: {
      rows: herStatRows(), cardTop: herCardTop(),
      patience: Math.ceil((100 - n.mood) / 20), caught: n.catches, goodwill: Math.floor(S.g.goodwill), noise: Math.round(n.noise), wake: Math.round(n.apt.wake),
      gwMarks: [T.GOODWILL_RAID / 100, T.GOODWILL_FORGIVE / 100], noiseMarks: [T.NOISE_SOON / 100], wakeMarks: [T.WAKE_TEXT / 100], ear: earLevel(), earCol: (globalThis as { __lnEarColor?: string }).__lnEarColor ?? T.EAR_COLOR,   // the ear (#452): 0 to 3 waves, -1 blank; the mark (#445): past it she comes when she's done
      noiseCol: noiseFull() ? (Math.floor(n.threat * 4) % 2 ? 'gold' : 'crimson') : noiseSoon() ? 'crimson' : 'gold',   // N2 (#446): gold under the mark, crimson past it, full blinks crimson and gold (twice a second, game time)
    },
    side: webcamSide(),
    sprite: doorSpriteNow(),   // her sprite, drawn raw (0.238.0)
    daydream: daydreamNow(),   // the shower daydream's picture, drawn raw with its fog (0.243.0)
  };
}

/** Tooltips for the panel's hit regions (her PC-98 tooltip look comes with the small pieces, V11). */
export function herTip(key: string): string {
  const n = N(), pc = (v: number) => `${Math.round(v * 100)}%`;
  switch (key) {
    case 'mood': return tip(`Her mood: ${moodShown(n.mood)} of ${T.MOOD_MAX}`, 'The hearts at the bottom. It drops when she catches you gaming or you ignore her, and comes back when you are sweet to her.',
      'At 0 she pulls the plug: the night ends, an unbanked run is lost, and so is half your bag.');
    case 'heard': return tip('Last heard', 'The last thing you heard her do, and where. Her sounds tell you where she is.');
    case 'patience': return tip(`Her mood: ${moodShown(n.mood)} of ${T.MOOD_MAX}`, `A heart is ${T.MOOD_MAX / 5}. Every heart she loses brings her to your door sooner; being sweet wins them back.`, 'When the last heart goes, she pulls the plug.');
    case 'caught': return tip(`Caught ${n.catches} tonight`, `Every catch sours her mood, and guilt makes the party deal ${pc(T.GUILT_DMG)} less damage for ${T.GUILT_SEC} s.`,
      'The 1st catch also resets Flow. The 3rd turns your monitor off.');
    case 'goodwill': return tip(`Goodwill: ${Math.round(S.g.goodwill)}`, 'Earned by being good to her: answering her, cuddles, chats.',
      `At ${T.GOODWILL_RAID} you can text her for a Raid night (no visits for a while). At ${T.GOODWILL_FORGIVE} she lets one catch go, once a night.`);
    case 'noise': return n.apt.asleep ? tip('Noise she heard', "She's asleep. What she hears fills her waking bar.")
      : tip('Noise she heard', "What she has heard from your room. It drains slowly. Past the line she comes when she's done. Full, she comes right away.",
        'Where she is changes how much she hears. Any visit empties it.');   // the Noise rework (#445, spec §3)
    case 'ear': { const L = earLevel(); return L < 0 ? '' : tip('How well she hears you', ['She can\'t hear a thing.', 'She\'s far away. Only loud moments reach her.', 'She hears you. Keep the loud stuff short.', 'She\'s right next door. She hears everything.'][L], 'Loud things are cheaper when this is low.'); }   // #452 (spec §3b)
    case 'wake': return tip(`Waking up: ${Math.round(n.apt.wake)}`, `She is stirring. At ${T.WAKE_TEXT} she texts you; when it's full, she gets up.`);
    case 'plate': return tip('The plate', 'Take it and say thanks: the party heals.');
    case 'turn': return tip('She asks about work', "You said one hour. Either answer buys you the night: she believes you're working.");
    case 'ask': return tip('She needs something', "Go and bring it. You're away from the PC for a few seconds; the party fights on without you.", 'Ignore her and she gets it herself, by way of your door, and her mood sours.');
    case 'coming': return tip('Come to bed', 'Go to bed with her. The night ends here like Sleep (the run is banked), and the morning is the best one.', 'No Witching Hour tonight.');
    case 'cuddleYes': return tip('Go to her', 'A cuddle. Done well, her mood gets better, you earn Goodwill, and the party hits harder in the next fight.', 'The party fights on without you meanwhile.');
    case 'cuddleNo': return tip('Stay', 'Keep playing. She will not be happy.');
    case 'door': return on('lean')
      ? tip('Your door', 'Hold it to lean in and watch the hallway. While leaning, the mouse wheel opens it wider, and the right button looks closer.')
      : tip('Your door', 'Hold it to peek out: the crack shows what she is doing.');   // lean in's controls (#196: the record and this tooltip)
    case 'headset': return n.headset
      ? tip('Headset: on', 'Click your head or press H to take it off and hear her again.')
      : tip('Headset', `Click your head or press H to put it on. After ${T.ZONE_FILL_SEC} s you are in the Zone (better Flow and drops), but you can barely hear her.`);   // the shared tooltip (#103)
    case 'plan': return tip('The plan', 'A map of the flat: who hears you from where, and what the door crack shows. Click to open it.');
    default: return '';
  }
}
