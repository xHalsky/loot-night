// The right screen around the monitor (V3, #68; grid doc §7) as a view model for the renderer's live desk
import { excelLocked } from '../systems/turn';
import { textsUp, textsView, textsWake } from '../systems/texts';
import { tutHint } from '../systems/tutorial';
import { on } from '../systems/week';
import { launchHolds, WELCOME } from '../systems/launch';
import { battOn, battery } from '../systems/home';
import { isWitching } from '../systems/affixes';
// (desk.js drawDeskLive): the taskbar, the Tonight note, the keyboard's lights, the phone lying on the desk, the YOU
// card and the feed. Rules stay in systems/; this only reads them.
import { T } from '../config/tuning';
import { tip } from '../ui/tipText';
import { S, N } from '../core/state';
import { fmtClock } from '../core/fx';
import { maxHp } from '../systems/stats';
import { isAway } from '../systems/autopilot';
import { blinkLit } from '../ui/attention';
import { q4SheetFull } from '../systems/q4';
import { musicOn } from '../ui/prefs';
import { dogDesk } from './dogView';
import { RARITY_COLOR } from '../data/items';

// the feed's colours: the game logs hex, the desk speaks palette slots (grid doc §7: LOOT is its rarity)
const RARITY_SLOT: Record<string, string> = { [RARITY_COLOR.common]: 'u6', [RARITY_COLOR.uncommon]: 'g6', [RARITY_COLOR.rare]: 's6', [RARITY_COLOR.epic]: 'arcane', [RARITY_COLOR.legendary]: 'copper' };
const CALLER: Record<string, string> = { mom: 'mom', courier: 'courier', friends: 'boys' };
const CALLS = new Set(['mom', 'courier', 'friends']);

/** The game chat (the feed, #138): the night's log, oldest first (it is a chat: the newest at the bottom), every line
 *  in full; no tips pinned on it any more (#141). Empty while Age of Judgment launches (#127), until the town's welcome. */
/** A rare+ drop holding the walk (#189): the taskbar's Age of Judgment button lights in its rarity colour with a bar
 *  draining along its bottom, and flashes in the last seconds. The one with the least time left. */
function lootHoldView() {
  const n = N();
  if (n.location !== 'dungeon') return null;
  const l = n.floorLoot.filter(x => x.hold).sort((a, b) => a.hold!.left - b.hold!.left)[0];
  if (!l || !l.hold) return null;
  const r = l.entry.kind === 'item' ? l.entry.item.rarity : l.entry.kind === 'feather' ? 'epic' : 'rare';
  return { r, k: l.hold.left / l.hold.max, late: l.hold.left < T.LOOT_HOLD_BREAK_SEC };
}
/** The first Monday's whole launch (#273): the game chat isn't on the desk until Ravenhold comes in with its welcome line. */
export const feedHidden = () => S.g.voice?.launch === 'full' && launchHolds();
export function feedView(): { rows: [string, string, string, string?][]; you: boolean } {
  const n = N(), you = on('tired') || on('headset') || on('fuel');   // the YOU card above it from Tuesday (#56)
  if (launchHolds()) return { rows: [], you };
  const rows = n.log.map(l => { const tag = (l.tag ?? '').toUpperCase(); return [l.time, tag, l.text, tag === 'LOOT' ? RARITY_SLOT[l.color] ?? 'u6' : undefined] as [string, string, string, string?]; });
  return { rows: rows.length ? rows : [[fmtClock(n.clock), 'GAME', WELCOME]], you };
}

/** What the phone lying on the desk shows (phone.js deskScreen): a call, banners, face down, or in your hand. */
function deskPhone() {
  const n = N(), it = n.interrupts[0], h = n.home;
  const batt = battOn() ? { batt: battery() } : {};   // the battery on its lock screen (#57)
  return { ...deskPhone0(n, it, h), ...batt };
}
function deskPhone0(n: ReturnType<typeof N>, it: ReturnType<typeof N>['interrupts'][number] | undefined, h: ReturnType<typeof N>['home']) {
  if (battOn() && h.deadShow > 0 && !(S.g.voice && S.g.howto) && n.game?.kind !== 'phone' && n.preMenu !== 'phone') return { phone: 'dead' };   // it died: the empty battery for a moment
  if (battOn() && h.lowShow > 0 && !it && n.preMenu !== 'phone' && n.game?.kind !== 'phone') return { phone: 'lowbat' };   // 20% and 10%: a crimson block
  if ((S.g.voice && S.g.howto) || n.game?.kind === 'phone' || n.preMenu === 'phone' || (n.pre && (n.pre.id === 'text' || n.pre.id === 'raid'))) return { phone: 'hand' };   // Billy's voice note too (#56)
  if (n.phoneDown > 0) return it ? { phone: 'downGlow', glowKind: CALLS.has(it.kind) ? 'call' : 'msg' } : { phone: 'down' };
  if (it && CALLS.has(it.kind)) return { phone: 'call', caller: CALLER[it.kind], ringLeft: it.t };
  // dim: while a bubble is up the screen is only a hint of the sender's colour (§D, 0.208.0); her waiting text holds it lit
  // after the bubbles go, at full strength (by then the screen is the reminder)
  if (it) return { phone: 'lock', tint: it.kind === 'boss' ? 'work' : 'babe', banners: it.msgs.map(m => ({ app: it.kind === 'boss' ? 'work' : 'msg', who: it.kind === 'boss' ? 'Boss' : 'Jessie', what: m })), dim: textsUp() || undefined };
  const wake = textsWake();   // a text came in with nothing else holding the screen (The Boys' chat, her answers, away texts): the Banners state all the same
  if (wake) return { phone: 'lock', tint: wake.tint, banners: wake.banners, dim: true };   // the bubbles, then their 1.5 s tail: dimmed throughout
  return { phone: 'off' };
}

export function deskView(phoneHover = false) {
  const n = N(), g = S.g;
  // Windows-style attention flash: the game wants you back (the party in trouble while you are away)
  const hp = g.heroes.reduce((a, h) => a + (h.downed ? 0 : h.hp), 0) / g.heroes.reduce((a, h) => a + maxHp(h), 0);
  const flash = n.monitor !== 'rpg' && isAway() && (g.heroes.some(h => h.downed) || hp < T.AUTOPILOT_FLASH_HP);
  // the Drink button: drink, or hide the cans while her footsteps come (#62)
  const coming = n.visit.stage !== 'idle' && n.visit.stage !== 'passing' && n.visit.stage !== 'in';
  const fuel = on('fuel'), hideCans = fuel && coming && g.monsters > 0 && !n.cansHidden;
  const cansHidden = n.cansHidden && n.visit.stage !== 'idle';
  const canDrink = fuel && g.monsters > 0 && !n.game && !n.pre;
  const ph = deskPhone();
  const hn = tutHint();   // skills' hint (#302): the desk keyboard's 1 blinks with skill slot 1
  return { hintKey: hn && hn.id === 'skills' && hn.shown && hn.on ? '1' : null,
    screen: n.monitor === 'excel' ? 'excel' : 'rpg', noExcel: excelLocked(), feedOff: feedHidden() || undefined,   // the first Monday's allowance: Excel's button isn't on the taskbar yet (#272)
    clock: fmtClock(n.clock), cash: Math.floor(g.cash), witching: isWitching(), sleepOk: n.clock >= T.EARLIEST_SLEEP, flash, blink: blinkLit(), music: musicOn(), xlFull: q4SheetFull(), lootHold: lootHoldView(),
    you: { tired: on('tired'), zone: on('headset'), fuel },   // the YOU card shows what is in tonight (#56)
    tired: Math.round(n.tired), yawn: T.TIRED_YAWN, zone: n.headset ? Math.round(n.zone * 30) : 0, headset: n.headset,
    cans: g.monsters, hideCans, cansHidden: cansHidden && !hideCans, drinkAct: hideCans ? 'hideCans' : canDrink && !cansHidden ? 'openMonster' : '',
    dog: dogDesk(),   // V6 (#71): the dog on the desk (render/dogView.ts)
    texts: textsView(),   // the incoming texts over the phone (#250)
    ...ph, hover: phoneHover && ph.phone === 'off' ? true : undefined,
  };
}

/** Hover text for what the desk shows (main.ts sets it as the tooltip's key, 'text:...'). */
export function deskTip(key: string): string {
  const n = N(), pc = (v: number) => `${Math.round(Math.abs(v) * 100)}%`, bed = fmtClock(T.BEDTIME);
  switch (key) {
    case 'tired': return tip(`Tiredness ${Math.round(n.tired)}`, 'It rises as the night goes on.',
      `From ${T.TIRED_MICROSLEEP} your eyes start to close: click or press any key to snap awake. From ${T.TIRED_SLUGGISH} the party misses more and you react slower.`,
      `Goblin Fuel brings it down. Sleep before ${bed} and you start tomorrow fresher.`);
    case 'zone': return n.headset
      ? tip('Zone', `Fills while you wear the headset. When it's full, Flow builds ${pc(T.ZONE_FLOW_MULT - 1)} faster and your drops get better.`, 'The catch: with the headset on, you can barely hear her coming.')
      : tip('Zone', `Put the headset on (H) and it fills in ${T.ZONE_FILL_SEC} s: Flow builds faster and your drops get better.`, 'With the headset on you can barely hear her. Taking it off empties the Zone.');
    case 'drink': return S.g.monsters ? tip('Goblin Fuel', 'Drink one (G).') : tip('Goblin Fuel', 'No cans left. Buy more in the Shop app on your phone.');
    case 'decline': return tip('Decline the call', 'Mom calls back once. Everyone else gives up.');
    case 'phone': return tip('Your phone', 'Click to pick it up: messages, the Shop and more.', 'Grab it and swipe left or right to flip it face down: Do Not Disturb, calls stop getting through.',
      battOn() && `Battery ${battery()}%: calls and apps drain it. Charge it from its home screen.`);   // the battery's tooltip (#196)
    case 'tab:rpg': return tip('Age of Judgment', 'The game. Tab switches between it and Excel.');
    case 'tab:excel': return tip('Excel', 'Looks like work. Switch here (Tab) before anyone sees the game.', 'Your party keeps fighting without you, but Flow drains while you look away.');
    case 'sleep': {
      if (n.clock < T.EARLIEST_SLEEP) return tip('Sleep', `Opens at ${fmtClock(T.EARLIEST_SLEEP)}. Until then, the night is yours.`);
      const run = n.location === 'dungeon' && n.run;
      return tip('Sleep', 'Ends tonight and goes to the morning, with its rewards.',
        run && 'Banks this run, like the town portal: what you picked up is yours for good.',
        run && n.phase === 'battle' && 'Not during a fight: win it first.',
        n.clock < T.BEDTIME ? `Before ${bed}: you start tomorrow less tired.` : `After ${bed}: you start tomorrow more tired. The later, the worse.`);
    }
    case 'witching': return tip('Witching Hour', `From ${fmtClock(T.WITCHING_FROM)} until dawn, ${pc(T.WITCHING_UPGRADE)} of drops come one rarity better.`, 'The price: you are up late, so you start tomorrow more tired.');
    case 'clock': return tip(`The night's clock: ${fmtClock(n.clock)}`, 'It only runs while your party is in the dungeon. Town errands cost a few minutes each.',
      `At ${fmtClock(T.DAWN)} it's dawn and the night ends: an unbanked run is lost.`,
      on('witching') && `From ${fmtClock(T.WITCHING_FROM)}, the Witching Hour: better drops, but a worse morning.`);   // the word before its Pointer (#196: the boys say it at 20:00)
    case 'wallet': return tip(`Your money: $${Math.floor(S.g.cash)}`, 'Real-life money, earned in Excel and at the Auction House.', 'Spend it in the Shop app on your phone.');
    case 'music': return musicOn() ? tip('Music: on', 'Click to turn the music off. Sound effects stay on.') : tip('Music: off', 'Click to turn the music back on.');
    default: return '';
  }
}
