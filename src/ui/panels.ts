import { SHOTS } from '../data/voice';
import { handsUi } from '../hands/ui';
import { devHer, DEV_VISITS, DEV_ACTS, DEV_PHOTOS, DEV_TEXTS, DEV_NOTES, DEV_MORNINGS } from '../systems/devher';
import { EVE_ALL } from '../data/jessie';
import { TRASH_TIP } from '../data/items';
import { tipParts } from './tipText';
import { moodTxt } from '../systems/meters';
import { autoSalvageTip } from '../render/tips';
import { launchT } from '../systems/launch';
// HTML renderers for the DOM parts of the screen. Every clickable element carries
// data-act (+ data-arg); main.ts dispatches them on pointerdown.
import { T } from '../config/tuning';
import { soundCues, soundStatus } from './audio';
import {  S, type BagEntry, type Item, type Hero, type HeroId } from '../core/state';
import { PK } from 'virtual:pagekit';
import { ABILITIES, HOTKEYS, HERO_COLORS, heroRole, HERO_NAME, HERO_CLASS, heroLabel } from '../data/heroes';
import { autocastBought, autocastOn } from '../systems/tree';
import { positionOf } from '../systems/positions';
import { LEGEND_BY_ID, SET_BY_ID } from '../data/legendaries';
import { legendOn, setPieces, canWear } from '../systems/gear';
import { pacingLine } from '../systems/pacing';
import { liveMs } from '../render/liveRpg';
import { markText, marksIn, MARKS } from '../data/marks';
import { specialText } from '../systems/affixes';
import { tutLog, tutCur, tutArrow, tutDeadLog } from '../systems/tutorial';
import { escLog } from './layers';
import { turnLog } from '../systems/turn';
import { cityOutlook } from '../systems/town';
import {  PRE_BY_ID, type PreId } from '../data/preemptive';
import { RARITY_COLOR, STAT_LABEL, MAP_INFO, FEATHER } from '../data/items';
import { heroStats, itemPower, heroPower } from '../systems/stats';
import {  abilityUnlocked, cooldownOf } from '../systems/battle';
import { entryName, cap } from '../systems/loot';
import { icon } from './icons';
import { fmtClock } from '../core/fx';
import { presentScale, presentMs, showGrid } from './present';
import { ptrInfo } from './pointer';
import { VERSION } from '../config/version';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const btn = (act: string, label: string, arg = '', cls = '') => `<button class="btn ${cls}" data-act="${act}" data-arg="${esc(arg)}">${label}</button>`;




export function preText(s: string): string {
  return s.replace(/\{text\}/g, String(T.PRE_TEXT_SEC)).replace(/\{textCalm\}/g, String(T.PRE_TEXT_CALM)).replace('{textMood}', moodTxt(T.PRE_TEXT_MOOD))
    .replace(/\{raidCost\}/g, String(T.GOODWILL_RAID)).replace(/\{raidSec\}/g, String(T.RAID_CALM_SEC))
    .replace(/\{charge\}/g, String(T.CHARGE_SEC)).replace(/\{chargeAdd\}/g, String(T.CHARGE_ADD));
}
function preTip(id: PreId): string {
  const d = PRE_BY_ID[id];
  return `<div class="tt-name" style="color:#ff9ab8">${d.name}</div><div class="tt-sub">Costs ${preText(d.cost)}</div><div>${preText(d.tip)}</div>`;
}

/** A class's colour on the RPG's palette (knight steel, rogue ember, mage violet, priest gold) for the class lines. */
const clsHex = (id: HeroId) => PK.ready() ? PK.classHex(id === 'healer' ? 'priest' : id) : HERO_COLORS[id];


// ---------------- UI panel ----------------
export function entryIcon(e: BagEntry, size: number): string {
  if (e.kind === 'item') return icon(e.item.slot, '#f2e9d8', size, !e.item.identified);
  if (e.kind === 'map') return icon('map', MAP_INFO[e.map].color, size);
  if (e.kind === 'shard') return icon('feather', '#f1a934', size);   // the Halo Shard (#455): the DOM fallback's icon
  return icon('feather', FEATHER.color, size);
}

// ---------------- Tooltip (hover, like an MMO) ----------------
/** What the pointer is over: its tooltip key, where (stage px), and since V11 whose look the tooltip takes (src: desk, her,
 *  eb (a window over the right screen), cud (her cuddle window), rpg (the game screen; ax, ay in its area, area ba or sp)). */
export const hover = { key: '', x: 0, y: 0, src: '', ax: 0, ay: 0, area: '' };

function statLines(it: Item): string {
  return it.affixes.map(a => `<div style="color:${a.amount >= 0 ? '#6fcf7f' : '#ff8a80'}">${a.amount >= 0 ? '+' : ''}${a.amount} ${STAT_LABEL[a.stat]}</div>`).join('') + specialLine(it) + ruleLines(it);
}
/** A legendary's rule and a set's bonuses (#52, 1.8): they work only on their own hero; a set counts his pieces. */
function ruleLines(it: Item): string {
  if (!it.identified) return '';
  if (it.legend) {
    const L = LEGEND_BY_ID[it.legend], on = legendOn(it.legend);
    return `<div class="tt-special" style="color:${RARITY_COLOR.legendary};${on ? '' : 'opacity:.75'}"><b>${heroLabel(L.hero)}:</b> ${L.rule}${on ? '' : ` <span class="dim">Only on ${HERO_NAME[L.hero]}.</span>`}</div>`;
  }
  if (it.set) {
    const St = SET_BY_ID[it.set], h = S.g.heroes.find(x => x.id === St.hero), k = h ? setPieces(h, it.set) : 0;
    const row = (need: number, txt: string) => `<div style="color:${k >= need ? '#6fcf7f' : '#8e8a99'}">${need} pieces: ${txt}.</div>`;
    return `<div class="tt-special" style="color:${RARITY_COLOR.epic}"><b>${St.name} set</b> · ${heroLabel(St.hero)} wears ${k}/3</div>${row(2, St.two)}${row(3, St.three)}`;
  }
  return '';
}
/** A special affix: real life in pink (changes a rule), cross-system in teal (a stat while something is true). */
function specialLine(it: Item): string {
  const sp = specialText(it);
  if (!sp) return '';
  const col = sp.life ? '#ff7ab8' : '#6fe0d0';
  return `<div class="tt-special" style="color:${col};${sp.active ? '' : 'opacity:.6'}"><b>${sp.life ? 'Real life' : sp.active ? 'Active' : 'Inactive'}:</b> ${sp.text}</div>`;
}

export function tooltipHtml(): string {
  const n = S.g.night;
  if (!n || !hover.key) return '';
  const parts = hover.key.split(':');
  let body = '';
  if (parts[0] === 'text' || parts[0] === 'autosalvage' || parts[0] === 'trash') {   // a tooltip string (ui/tipText.ts, #222): the title, then its lines
    const p = tipParts(parts[0] === 'text' ? hover.key.slice(5) : parts[0] === 'trash' ? TRASH_TIP : autoSalvageTip());
    const left = Math.min(hover.x + 16, 1280 - 270), top = Math.max(8, Math.min(hover.y - 40, 720 - 60));
    return `<div class="tooltip" style="left:${left}px;top:${top}px">${p.title ? `<div class="tt-name">${esc(p.title)}</div>` : ''}${p.lines.map(l => `<div>${esc(l)}</div>`).join('')}</div>`;
  }
  if (parts[0] === 'pre') return `<div class="tooltip" style="left:${Math.min(hover.x + 16, 1280 - 270)}px;bottom:${Math.max(8, 720 - hover.y + 14)}px">${preTip(parts[1] as PreId)}</div>`;   // low on screen: open upwards
  else if (parts[0] === 'skill' || parts[0] === 'hero') {
    const h = S.g.heroes[Number(parts[1])];
    if (!h) return '';
    const st = heroStats(h);
    if (parts[0] === 'hero') {
      const r = heroRole(h.id, S.g.heroes.some(x => x.id === 'rogue'));
      // name on line 1, the class on line 2 in the class colour (cast of 2026-11-27). The game draws this card from rpgView's zoneLines
      // (main.ts rpgTipNow, #318); this DOM box is only the fallback before the renderer is up.
      body = `<div class="tt-name" style="color:${HERO_COLORS[h.id]}">${h.name}</div><div class="tt-class" style="color:${clsHex(h.id)}">${HERO_CLASS[h.id]}</div><div>${r.role}</div>
        <div class="tt-sub">Spot ${positionOf(h)} of ${S.g.heroes.length}. Drag him onto another hero to swap them.</div>`;
    } else if (h.downed) {   // a dead hero's skill (#235): what it is, not what it would do
      body = `<div class="tt-name" style="color:${HERO_COLORS[h.id]}">${HERO_NAME[h.id]} · down</div><div>Skills return on revive.</div>`;
    } else {
      const si = Number(parts[2]); const a = ABILITIES[h.id][si];
      const unlocked = abilityUnlocked(h, si);
      const desc = markText((a.tip ?? a.desc).replace('{dmg}', `<b>${Math.round(st.atk * (a.power ?? 1))}</b> damage`).replace('{heal}', `<b>${Math.round(st.atk * (a.power ?? 0) + (a.flat ?? 0))}</b> HP`)
        .replace(/\{pct\}/g, String(Math.round((a.power ?? 0) * 100))).replace('{dur}', String(a.dur ?? 0)).replace('{hits}', String(a.hits ?? 1))
        .replace('{stagger}', String(T.MARK_STAGGER_FIRE)).replace('{backstab}', String(T.MARK_STAGGER_BACKSTAB)).replace('{exec}', String(Math.round(T.BS_EXEC * 100))).replace('{shatter}', String(T.MARK_CHILL_BASH)).replace('{reflect}', String(Math.round(T.MARK_TAUNT_REFLECT * 100))).replace('{taunt}', String(Math.round(T.TAUNT_DR * 100))));
      // #263 (Paweł): the head says name, key and cooldown (an ultimate: its charge); one short line for a mark it leaves (a skill that cashes a mark in says so itself); no cooldown
      // explainer, no "Locked: buy it in town" (the tutorial teaches the tree; the slot shows its lock)
      const meta = a.ult ? `${Math.floor(h.ult * 100)}% charged` : a.cd ? `${+cooldownOf(h, si).toFixed(1)} s cooldown` : '';   // what it really is now (the Library, the tree, auras, the floor)
      body = `<div class="tt-name" style="color:${HERO_COLORS[h.id]}">${a.name} <span class="dim">· ${HOTKEYS[h.id][si].toUpperCase()}${meta ? ` · ${meta}` : ''}</span></div>
        <div>${desc}</div>
        ${marksIn(a.tip ?? a.desc).filter(m => MARKS[m].by.startsWith(a.name)).map(m => `<div class="tt-sub">${MARKS[m].says}</div>`).join('')}
        ${unlocked && autocastBought(h.id, si) ? `<div class="tt-hint" style="color:#9fe08a">Autocast ${autocastOn(h.id, si) ? 'on' : 'off'}. Right-click to switch.</div>` : ''}`;
    }
    const left = Math.min(hover.x + 16, 1280 - 270), top = Math.max(8, Math.min(hover.y - 150, 720 - 200));
    return `<div class="tooltip" style="left:${left}px;top:${top}px">${body}</div>`;
  }
  if (parts[0] === 'pre') { /* body set above */ }
  else if (parts[0] === 'bag') {
    const e = S.g.bag.find(x => x.id === parts[1]);
    if (!e) return '';
    if (e.kind === 'item') {
      const it = e.item;
      const h = S.g.heroes[n.heroTab];
      body = `<div class="tt-name" style="color:${RARITY_COLOR[it.rarity]}">${esc(entryName(e))}</div>
        <div class="tt-sub">${kindOf(it)} · <b style="color:#ffd27a">\u25c6 ${it.identified ? itemPower(it) : '?'}</b>${it.locked ? ' · <b style="color:#f2c46b">locked</b>' : ''}</div>
        ${it.identified ? statLines(it) + `<div class="tt-cmp">${powerCompare(h, it)}</div>` : `<div class="dim">Unidentified: identify it at the Appraiser.</div>${canWear(h, it) ? '' : `<div class="tt-cmp">${wrongClass(h, it)}</div>`}`}`;
    } else if (e.kind === 'map') {
      body = `<div class="tt-name" style="color:${MAP_INFO[e.map].color}">${entryName(e)}</div><div>${MAP_INFO[e.map].desc}</div>`;
    } else {
      body = `<div class="tt-name" style="color:${FEATHER.color}">${FEATHER.name}</div><div>${FEATHER.desc}</div>`;
    }
  } else if (parts[0] === 'gear') {
    const h = S.g.heroes[Number(parts[1])];
    const it = h?.gear[parts[2] as Item['slot']];
    if (!it) return '';
    body = `<div class="tt-name" style="color:${RARITY_COLOR[it.rarity]}">${esc(it.name)}</div>
      <div class="tt-sub">${kindOf(it)} · <b style="color:#ffd27a">\u25c6 ${itemPower(it)}</b></div>${statLines(it)}`;
  } else return '';
  const left = Math.min(hover.x + 16, 1280 - 250), top = Math.min(hover.y + 12, 720 - 200);
  return `<div class="tooltip" style="left:${left}px;top:${top}px">${body}</div>`;
}

/** "Rare Mage Weapon" for class gear (#113), "Rare Ring" for the rest. */
const kindOf = (it: Item) => `${cap(it.rarity)} ${it.cls ? HERO_CLASS[it.cls] + ' ' : ''}${cap(it.slot)}`;
/** Class gear the hero can't wear (#113): one red line instead of the power change. */
const wrongClass = (h: Hero, it: Item) => `<span style="color:#ff8a80">${HERO_CLASS[it.cls!]} only: ${heroLabel(h.id)} can't use it.</span>`;

function powerCompare(h: Hero, item: Item): string {
  if (!canWear(h, item)) return wrongClass(h, item);
  const d = heroPower(h, { [item.slot]: item }) - heroPower(h);
  return d > 0 ? `<span style="color:#6fcf7f">+ ${d} power for ${heroLabel(h.id)}</span>` : d < 0 ? `<span style="color:#ff8a80">- ${-d} power for ${heroLabel(h.id)}</span>` : `<span class="dim">Same power for ${heroLabel(h.id)}</span>`;
}


// The item window and Bag full (#49) are the renderer's since #206 (render/itemCard.ts, live.js livePop).

// The full-screen screens (the title #198, the night's results #205, the morning) are the renderer's.

/** T5 (#270): which words a callout used: its variant (v0, v1...; none: the plain line) and the slots' values. */
function tutWhich(v: number | undefined, slots: Record<string, string> | undefined): string {
  if (v == null || v < 0) return '';
  const sl = Object.entries(slots ?? {}).map(([k, x]) => `${k}=${x}`).join(',');
  return ` v${v}${sl ? `[${sl}]` : ''}`;
}
/** The dev panel (#dev-tools): plain DOM in the system font, outside the pixel picture (it is a tool, not part of the
 *  game's look, so it is exempt from #247's atlas text). Tabs keep it short; the live lines refresh DEBUG_LIVE_SEC apart
 *  and each part is rebuilt only when its HTML changed (main.ts setHtml), so a click never lands on a replaced button. */
export type DbgTab = 'night' | 'life' | 'loot' | 'sound' | 'info';
const DBG_TABS: [DbgTab, string][] = [['night', 'Night'], ['life', 'Real life'], ['loot', 'Loot'], ['sound', 'Sound'], ['info', 'Info']];
export const dbg = { tab: 'night' as DbgTab, right: false, wipeArmed: 0 };
const sec = (title: string, body: string) => `<section><h4>${title}</h4><div class="row">${body}</div></section>`;
const dl = (k: string, v: string) => `<div class="kv"><span>${k}</span><span>${v}</span></div>`;

/** The sound cues grouped by their prefix (aoj_, hl_, ui_...); a prefix with one cue goes to Other. */
function soundGroups(): string {
  const by = new Map<string, string[]>();
  for (const c of soundCues()) { const k = c.includes('_') ? c.slice(0, c.indexOf('_')) : ''; by.set(k, [...(by.get(k) ?? []), c]); }
  const other: string[] = [], out: string[] = [];
  for (const [k, cs] of [...by].sort((x, y) => x[0].localeCompare(y[0]))) { if (!k || cs.length < 2) other.push(...cs); else out.push(sec(k, cs.map(c => btn('dbgSfx', c.slice(k.length + 1), c, 'sfx')).join(''))); }
  if (other.length) out.push(sec('Other', other.sort().map(c => btn('dbgSfx', c, c, 'sfx')).join('')));
  return out.join('');
}

/** Her evenings: tonight's, or any scene (Night and Real life tabs). */
const eveSec = () => sec('Evening (J3)', `${btn('dbgEvening', 'Evening now', '-1', 'gold')}${EVE_ALL.map((sc, i) => btn('dbgEvening', sc.id === 'arc_sat' ? (i === 2 ? 'sat first' : 'sat Mia') : sc.id.replace(/^arc_/, ''), String(i))).join('')}`);

export function debugParts(): { tabs: string; live: string; body: string } {
  const g = S.g, n = g.night, t = dbg.tab;
  const tabs = `<div class="dbgHead"><b>Dev tools</b><span class="dim">v${VERSION} · &#96; to close</span>${btn('dbgSide', dbg.right ? '⇤' : '⇥', '', 'icon')}</div>
    <nav>${DBG_TABS.map(([id, label]) => btn('dbgTab', label, id, t === id ? 'on' : '')).join('')}</nav>`;
  let live = '', body = '';
  if (t === 'night') {
    live = n ? `${dl('Clock', `${fmtClock(n.clock)} · phase ${n.phase} · threat ${n.threat.toFixed(0)} s`)}${dl('Pacing', pacingLine())}
      ${(() => { const c = cityOutlook(); return dl('Income', `${g.gold - n.goldStart >= 0 ? '+' : ''}${g.gold - n.goldStart} g tonight · bag ${c.bagGold} g / ${c.bagScraps} scraps · next build ${c.next ? `${c.next.name} ${c.next.gold} g + ${c.next.mats}` : 'none'} ${c.now ? '(now)' : c.withBag ? '(with the bag)' : '(short)'}`); })()}` : '<div class="dim">No night running.</div>';
    body = (n ? sec('Speed', [1, 2, 4, 10].map(s => btn('dbgSpeed', `x${s}`, String(s), g.timeScale === s ? 'on' : '')).join(''))
      + sec('Play night (from 20:00)', ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => btn('dbgDay', d, String(i), (g.day ?? 0) % 7 === i ? 'on' : '')).join(''))
      + sec('Time and meters', `${btn('dbgClock', 'Clock +1 h')}${btn('dbgDebt', 'Tired +20')}${btn('dbgMood', 'Her mood +20')}${btn('dbgFloor', 'End floor')}${launchT() >= 0 && launchT() < T.LAUNCH_SEC ? btn('dbgSkipLaunch', 'Skip the launch', '', 'gold') : ''}`)
      + eveSec()
      + sec('Stills', `${btn('dbgGaoler', 'Gaoler dies')}${btn('dbgBellringer', 'Bellringer dies')}${btn('dbgInquisitor', 'Inquisitor dies')}${btn('dbgFall', 'The Fall')}${btn('dbgCliff', 'Week-one map')}`) : '')
      + sec('Save', `${g.weekOne === 'ended' ? btn('dbgCarryOn', 'Carry on past the week-one stop') : ''}${btn('dbgWipe', dbg.wipeArmed > performance.now() ? 'Sure? Click again to wipe' : 'New player (wipe save)', '', 'danger')}`)
      + '<p class="dim">Wipes the progress save and the tutorial / chat banks, then reloads to the title, as a first-time player sees it. The playtest log is kept.</p>';
  } else if (t === 'life') {
    live = n ? `${dl('Real life', g.realLifeOff ? 'OFF (nobody home)' : 'on')}${dl('Her', `visit ${n.visit.stage} ${n.visit.t.toFixed(1)} s · next gap ${Math.max(0, T.REAL_LIFE_GAP_SEC - (n.threat - n.lastDemand)).toFixed(0)} s`)}
      ${dl('Phone', n.phoneScript.filter(x => !x.done).map(x => x.kind + ' ' + fmtClock(x.at)).join(', ') || 'done')}${n.friendsLeft ? dl('Boys left', String(n.friendsLeft)) : ''}` : '<div class="dim">No night running.</div>';
    body = n ? sec('Switch', btn('dbgLife', g.realLifeOff ? 'Real life: OFF' : 'Real life: on', '', g.realLifeOff ? 'gold' : '')
        + btn('dbgHerSkip', devHer.skip ? 'Her walk: skipped' : 'Her walk: as played', '', devHer.skip ? 'gold' : ''))
      + '<p class="dim">Every button plays the real moment now, any night, and takes over whatever of hers is on. Nothing is used up for the save. Mood, Goodwill and catches count as usual.</p>'
      + sec('New game: she comes home (three black beats)', btn('dbgOpener', 'A: one take, key and lock', '0', T.INTRO_HOME === 0 ? 'gold' : '') + btn('dbgOpener', 'B: keys, lock, hinge, door', '1', T.INTRO_HOME === 1 ? 'gold' : '') + btn('dbgOpener', 'C: she walks in, in heels', '2', T.INTRO_HOME === 2 ? 'gold' : ''))
      + '<p class="dim">Gold: the one a new game plays now (INTRO_HOME). Close your eyes. The night starts fresh after it.</p>'
      + sec('Between the couch and the desk', btn('dbgDen', 'The den', '', 'gold'))
      + sec('The big teases', btn('dbgOpener', 'Monday: the zip', '', 'gold') + btn('dbgTease', 'Tuesday: the mouse', 'mouse', 'gold') + btn('dbgTease', 'Wednesday: the kiss', 'kiss', 'gold') + btn('dbgTease', 'Thursday: her legs', 'legs', 'gold') + btn('dbgTease', 'Friday: the clasp', 'clasp', 'gold') + btn('dbgBedPic', 'Friday: come to bed', '', 'gold'))
      + sec('The foot massage', btn('dbgRub', 'Tuesday: her feet, the bedroom', 'bed', 'gold') + btn('dbgRub', 'Saturday: the wine and the bath', 'bath', 'gold'))
      + sec('The towel', btn('dbgTowel', 'From the start', '', 'gold') + btn('dbgTowel', 'She gets it', 'give', 'gold') + btn('dbgTowel', 'She pulls you in', 'caught', 'gold'))
      + (handsUi?.panel(sec, btn) ?? '')
      + sec('Going to bed', btn('dbgBed', 'With her', '1', 'gold') + btn('dbgBed', 'Late: the duvet', '2', 'gold') + btn('dbgBed', 'Very late', '3', 'gold') + btn('dbgBed', 'The morning after', 'morning', 'gold'))
      + '<p class="dim">The zip plays the opener from its start; a fresh night starts after it. The others come now, over whatever is on; nothing is spent.</p>'
      + DEV_VISITS.map(([title, list]) => sec(title, list.map(([id, label]) => btn('dbgHerVisit', label, id)).join(''))).join('')
      + sec('Watch her (hold your door)', btn('dbgHerArm', 'Next lean: she almost looks', 'tell', devHer.arm === 'tell' ? 'gold' : '') + btn('dbgHerArm', 'Next lean: she sees you', 'spot', devHer.arm === 'spot' ? 'gold' : '')
        + (devHer.held ? btn('dbgHerFree', 'Let her go', '', 'gold') : '')
        + DEV_ACTS.map(x => `<div class="acts"><span>${x.label}</span>${x.stages.map((st, i) => btn('dbgHerAct', st, `${x.id}:${i}`, devHer.held?.id === x.id && devHer.held.stage === i ? 'on' : '')).join('')}</div>`).join(''))
      + '<p class="dim">She stays at that stage until Let her go or a visit.</p>'
      + sec('Her photos', DEV_PHOTOS.map(([id, label]) => btn('dbgHerPhoto', label, id)).join('') + btn('dbgHerPhoto', 'All of them', 'all', 'gold'))
      + '<p class="dim">Opens her chat on the phone: click the photo there.</p>'
      + sec("The boys' screenshots", Object.entries(SHOTS).map(([id, s]) => btn('dbgShot', s.name, id)).join(''))
      + sec('Her texts', DEV_TEXTS.map(([id, label]) => btn('dbgHerText', label, id)).join(''))
      + sec('Her note on the monitor', DEV_NOTES.map((x, i) => btn('dbgHerNote', esc(x.replace(/ J$/, '')), String(i), 'sfx')).join(''))
      + eveSec() + sec('End the night on her morning', DEV_MORNINGS.map(([id, label]) => btn('dbgHerMorning', label, id)).join(''))
      + sec('Her Mood and Goodwill', [['Mood: happy', 0], ['grumpy', 55], ['upset', 80]].map(([l, v]) => btn('dbgHerMood', String(l), String(v))).join('') + [0, 50, 100].map(v => btn('dbgHerGw', `Goodwill ${v}`, String(v))).join(''))
      + sec('Asks from the bathroom', `${btn('dbgAsk', 'Towel', 'towel')}${btn('dbgAsk', 'Wine', 'wine')}`)
      + sec('Phone and dog', `${btn('dbgMom', 'Mom')}${btn('dbgBoss', 'Boss')}${btn('dbgCall', 'Courier', 'courier')}${btn('dbgCall', 'Boys', 'friends')}${btn('dbgDog', 'Dog')}`)
      + sec('Tuning', btn('dbgNear', T.NEAR_SKIPS_FAR ? 'Near skips far: on' : 'Near skips far: OFF', '', T.NEAR_SKIPS_FAR ? '' : 'gold'))
      + '<p class="dim">Near skips far (H2): from the living room, the kitchen or the hallway her walk to your door has no far stage. OFF: every walk as from far (until a reload).</p>'
      + sec('Her reading time (V1)', [['HerReadBase', 'Base', 0, 4, 0.1], ['HerReadChar', 'Per character', 0, 0.15, 0.005], ['VisitStayMax', 'Stay at most', 2.5, 10, 0.25]].map(([id, nm, lo, hi, st]) => `<div>${nm} <input id="dbg${id}" type="range" min="${lo}" max="${hi}" step="${st}"> <span id="dbg${id}V"></span></div>`).join('') + '<p class="dim">A line of hers is on screen at least its typing + Base + Per character x its length; a pass or caught visit stays that long for her lines, at least VISIT_IN_SEC, at most Stay at most. tuning.ts HER_READ_BASE_SEC, HER_READ_PER_CHAR_SEC, VISIT_STAY_MAX_SEC; until a reload.</p>')
      + sec('Goblin Fuel rush (F2)', '<input id="dbgRushMult" type="range" min="1.25" max="2" step="0.05"> <span id="dbgRushMultV"></span><p class="dim">The party\'s attack speed in the rush. tuning.ts RUSH_ATTACK_MULT; until a reload.</p><label><input id="dbgRushBoss" type="checkbox"> The rush works in boss fights</label><p class="dim">Off: a boss fight pauses the rush and the crash. tuning.ts RUSH_ON_BOSSES; until a reload.</p>')
      + (import.meta.env.DEV ? sec('Lean-in scroll speed (dev only)', '<input id="dbgLeanGain" type="range" step="10"> <span id="dbgLeanGainV"></span><p class="dim">Grid px a second at a full push. The whole flat is 3679. The number goes into tuning.ts (LEAN_GAIN_PX).</p>') : '')
      + (import.meta.env.DEV ? sec('Trick pour tiers (#399, dev only)', [0, 1, 2, 3].map(k => `<div>${['SIP', 'GULP', 'CHUG', 'GOBLIN'][k]} <input id="dbgTrick${k}" type="range" min="100" max="60000" step="100"> <span id="dbgTrick${k}V"></span></div>`).join('') + '<p class="dim">Points for each tier, live. The numbers go into tuning.ts (TRICK_TIERS).</p>') : '') : '';
  } else if (t === 'loot') {
    live = n ? dl('Wallet', `${g.gold} g · ${g.mats} mats · floor ${n.floor}`) : '<div class="dim">No night running.</div>';
    body = n ? sec('Drops', `${btn('dbgEpic', 'Epic item')}${btn('dbgLeg', 'Legendary')}${btn('dbgAsc', 'Ascendant')}${btn('dbgMap', 'Vault map')}${btn('dbgGoblin', 'Loot goblin')}`)
      + sec('Money', btn('dbgGold', '+1000 g, +30 mats')) : '';
  } else if (t === 'sound') {
    const st = soundStatus();
    live = dl('Files', `${st.loaded}/${st.files} loaded${st.failed ? `, <b class="bad">${st.failed} failed</b>` : ''} · ${st.cues} cues · loops toggle`);
    body = `<input id="dbgSfxFilter" type="search" placeholder="Filter cues..." autocomplete="off">${soundGroups()}`;
  } else {
    const p = presentScale();
    live = `${dl('Frame', `x${p.k} · dpr ${+p.dpr.toFixed(3)} · ${p.dev ? `${p.dev[0]} x ${p.dev[1]}` : '?'} device px${p.dev && `${p.dev[0]}x${p.dev[1]}` !== `${640 * p.k}x${360 * p.k}` ? ` (should be ${640 * p.k} x ${360 * p.k}!)` : ''} at ${p.ox}, ${p.oy}`)}
      ${(() => { const q = ptrInfo(); return dl('Pointer', q.mode === 'system' ? 'system (the browser\'s)' : `game · ${q.world === 'native' ? 'Windows 98 / eye (CSS)' : q.world === 'hide' ? 'hidden' : q.world === 'aoj' ? 'sword' : 'arrow'} · ${q.state}${q.offPalette.length ? ` · <b class="bad">off palette: ${q.offPalette.join(' ')}</b>` : ''}`); })()}
      ${dl('Timing', `present ${presentMs().toFixed(2)} ms${liveMs() ? ` · render ${liveMs().toFixed(1)} ms` : ''}`)}
      ${n ? dl('Tutorial', tutCur() ? `up: ${tutCur()!.id}${tutWhich(tutCur()!.variant, tutCur()!.slots)} (${tutCur()!.def.form}) ${tutCur()!.t.toFixed(1)} s · arrow ${tutArrow() || 'none'}` : 'nothing up') : ''}
      ${n ? `<div class="log">${tutLog.slice(-6).map(l => `<div>${l.clock} ${l.id}${tutWhich(l.variant, l.slots)} ${l.form[0]} ${l.secs}s ${l.how}${l.from != null ? ` (from ${l.from}s, opened ${l.at}s${l.wait ? `, waited for ${l.wait}` : ''})` : ''}${l.arrow ? ` (arrow ${l.arrow})` : ''}${l.dead?.length ? ` [dead: ${l.dead.join(', ')}]` : ''}</div>`).join('') || '<div class="dim">no callouts yet</div>'}</div>` : ''}
      ${n && (tutDeadLog().length || escLog.length) ? `${tutDeadLog().length ? dl('Dead inputs', tutDeadLog().join(', ')) : ''}${escLog.length ? dl('Esc', escLog.slice(-6).map(e => `${e.id} ${e.did}${e.did === 'end' || e.did === 'guard' ? ` @${e.age}s` : ''}`).join(' · ')) : ''}` : ''}
      ${n?.turn && turnLog.length ? `${dl('Turn', '')}<div class="log">${turnLog.slice(-8).map(l => `<div>${l.clock} ${l.step}</div>`).join('')}</div>` : ''}`;
    body = sec('Display', btn('dbgGrid', showGrid() ? 'Hide grid' : 'Show grid') + btn('ptrToggle', `Pointer: ${ptrInfo().mode}`));
  }
  return { tabs, live, body };
}

/** Tonight (#42): a sticky note on his desk with the three stars, live. What a good night looks like, while you

/** Tonight (#42): a sticky note on his desk with the three stars, live. What a good night looks like, while you
 *  play it (the results screen used to be the first place that said so). Always on screen, in both RPG and Excel. */

