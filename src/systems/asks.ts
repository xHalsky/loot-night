// Her requests from the bathroom (fan-service steps 8 and 13, #93, #88): "Babe, towel!" as she gets out of her shower
// or bath, "Babe, bring my wine?" partway into her bath. Worth taking either way: bring it (away from the PC, the
// empty chair) for Goodwill, or ignore it and she gets it herself, in a towel, dripping, by way of your door (a normal
// visit: she checks the screen) with Mood +10. One demand at a time: she asks only when nothing else is on.
import { T } from '../config/tuning';
import { S, N } from '../core/state';
import { toastAs } from '../core/fx';
const toast = toastAs('HER');
import { sfx } from '../ui/audio';
import { addMood, moodTxt } from './meters';
import { addGoodwill } from './goodwill';
import { startVisit } from './visits';
import { demandActive } from './reallife';
import { towelGo } from './towelweek';
import { rubGo, rubFailed } from './massageweek';
import { herAskBegin, herTyping, askLine } from './herType';

export type AskKind = 'towel' | 'wine' | 'feet';   // feet: Tuesday's foot massage (#623)
const AWAY: Record<AskKind, number> = { towel: T.TOWEL_AWAY_SEC, wine: T.WINE_AWAY_SEC, feet: 0 };
export const askAwaySec = (k: AskKind) => AWAY[k];

/** Nothing else asks for you right now (her at the door, the phone, the dog's minigame, your hands). */
export function askFree(): boolean {
  const n = N();
  return !demandActive() && !n.lap && !n.unplugged && !S.g.realLifeOff;
}

/** `rub`: Saturday's wine, with his hands after it (#623). `scene`: the towel she comes up out of the foam for (#630). */
export function startAsk(kind: AskKind, rub = false, line?: string, scene = false) {
  const n = N();
  n.herAsk = { kind, t: T.ASK_SEC, max: T.ASK_SEC, ...(rub ? { rub } : {}), ...(line ? { line } : {}), ...(scene ? { scene } : {}) };
  herAskBegin(line ?? askLine(kind));   // it types into her window, she murmurs (0.264.0); the seconds start at the last letter
  const room = kind === 'feet' ? 'bedroom' : 'bathroom'; sfx.babe(kind === 'feet' ? 0 : kind === 'towel' ? 2 : 3, room);
  n.apt.heard = room; n.apt.heardWhat = kind === 'feet' ? 'BABE?' : kind === 'towel' ? 'TOWEL!' : 'WINE?'; n.apt.heardAt = n.threat;
}

/** Her ask's button works now: his hands and the screen are free. */
export const askTakes = () => { const n = N(); return !!n.herAsk && !n.pre && !n.game && !n.switching; };
/** Bring it to her: you leave the desk for a few seconds (the away card says why). */
export function takeAsk() {
  const n = N(), k = n.herAsk;
  if (!k || !askTakes()) return;
  n.herAsk = null;
  if (k.kind === 'feet' || k.rub) { sfx.click(); rubGo(k.kind === 'feet' ? 'bed' : 'bath'); return; }   // to her, now (#623)
  if (k.scene) { sfx.click(); towelGo(); return; }   // #630
  const sec = AWAY[k.kind];
  n.pre = { id: k.kind, stage: 'doing', t: sec, max: sec, away: true, withHer: true, mult: 1, outcome: 'ok' };
  n.action = 'pre';
  sfx.click();
  toast(k.kind === 'towel' ? 'You grab a towel from the hallway. The party is on its own.' : 'You fetch her glass from the kitchen. The party is on its own.', '#ff9ab8');
}

/** You're back from the bathroom door. */
export function askLanded(kind: 'towel' | 'wine') {
  const n = N();
  n.pre = null; if (n.action === 'pre') n.action = 'none';
  addGoodwill(T.ASK_GOODWILL, kind === 'towel' ? 'her towel' : 'her wine');
  n.herThanks = { kind, t: T.ASK_THANKS_SEC };
  sfx.kiss();
}

/** Ignored (or you came back without it): she gets it herself, by way of your door. */
export function askIgnored(kind: AskKind) {
  const n = N(), a = n.apt; if (kind === 'feet' || n.herAsk?.rub) rubFailed(kind === 'feet' ? 'bed' : 'bath', 'ignored');   // she asks again another night (#624)
  n.herAsk = null;
  if (kind === 'feet') { toast('"Never mind."', '#ffb07a'); return; }   // it costs nothing (#623)
  addMood(T.ASK_IGNORE_MOOD, 'ignored');
  toast(`"Fine. I'll get it myself." ${moodTxt(T.ASK_IGNORE_MOOD)}.`, '#ffb07a');
  a.t = 0; a.cued = true; a.wineAt = -1; if (kind === 'towel' || !a.towelScene) a.towelAsk = false;   // she's out of the water
  startVisit(false, 'peek');
  n.visit.ask = kind as 'towel' | 'wine';
}

/** Every frame: her window's seconds, the thank-you line. */
export function updateAsks(dt: number) {
  const n = N();
  if (n.herThanks && (n.herThanks.t -= dt) <= 0) n.herThanks = null;
  const k = n.herAsk;
  if (!k) return;
  if (n.visit.stage !== 'idle' && n.visit.stage !== 'passing') { n.herAsk = null; return; }   // can't happen (one at a time); never two at once
  if (herTyping()) return;   // her seconds wait while she types
  k.t -= dt;
  if (k.t <= 0) askIgnored(k.kind);
}
