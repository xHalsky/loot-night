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
import { ABILITIES, HOTKEYS, HERO_COLORS, heroRole, HOME_POSITIONS, AURAS, HERO_NAME, HERO_CLASS, heroLabel } from '../data/heroes';
import { autocastBought, autocastOn } from '../systems/tree';
import { positionOf, outOfPosition, aurasOn } from '../systems/positions';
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
import { TEXT_BACKEND } from '../text/atlas';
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
      const r = heroRole(h.id, S.g.heroes.some(x => x.id === 'rogue')), [a0, b0] = HOME_POSITIONS[h.id], out = outOfPosition(h);
      const gives = aurasOn(h).map(g => `Next to ${heroLabel(g)}, he ${AURAS[g].gives} (${AURAS[g].name}).`).join(' ');
      // name on line 1, the class on line 2 in the class colour (cast of 2026-11-27); the position moved to the note
      body = `<div class="tt-name" style="color:${HERO_COLORS[h.id]}">${h.name}</div><div class="tt-class" style="color:${clsHex(h.id)}">${HERO_CLASS[h.id]}</div><div>${r.role}</div>
        <div class="tt-sub" ${out ? 'style="color:#ff8a80"' : ''}>${out ? `Spot ${positionOf(h)} in the marching order: the wrong place for him, so he ${h.id === 'healer' ? 'heals' : 'hits'} at ${Math.round(T.OUT_OF_POSITION_MULT * 100)}%. ` : `Spot ${positionOf(h)} in the marching order. `}He works best in spots ${a0} to ${b0} (1 is the front). Drag a hero onto another to swap them.</div>${gives ? `<div class="tt-sub" style="color:#9fe08a">${gives}</div>` : ''}`;
    } else if (h.downed) {   // a dead hero's skill (#235): what it is, not what it would do
      body = `<div class="tt-name" style="color:${HERO_COLORS[h.id]}">${HERO_NAME[h.id]} · down</div><div>Skills return on revive.</div>`;
    } else {
      const si = Number(parts[2]); const a = ABILITIES[h.id][si];
      const unlocked = abilityUnlocked(h, si);
      const desc = markText((a.tip ?? a.desc).replace('{dmg}', `<b>${Math.round(st.atk * (a.power ?? 1))}</b> damage`).replace('{heal}', `<b>${Math.round(st.atk * (a.power ?? 0) + (a.flat ?? 0))}</b> HP`)
        .replace(/\{pct\}/g, String(Math.round((a.power ?? 0) * 100))).replace('{dur}', String(a.dur ?? 0)).replace('{hits}', String(a.hits ?? 1))
        .replace('{stagger}', String(T.MARK_STAGGER_FIRE)).replace('{backstab}', String(T.MARK_STAGGER_BACKSTAB)).replace('{exec}', String(Math.round(T.BS_EXEC * 100))).replace('{shatter}', String(T.MARK_CHILL_BASH)).replace('{reflect}', String(Math.round(T.MARK_TAUNT_REFLECT * 100))));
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
  return d > 0 ? `<span style="color:#6fcf7f">\u25b2 +${d} power for ${heroLabel(h.id)}</span>` : d < 0 ? `<span style="color:#ff8a80">\u25bc ${d} power for ${heroLabel(h.id)}</span>` : `<span class="dim">Same power for ${heroLabel(h.id)}</span>`;
}


// The item window and Bag full (#49) are the renderer's since #206 (render/itemCard.ts, live.js livePop).

// The full-screen screens (the title #198, the night's results #205, the morning) are the renderer's.

/** #229: the scale the frame is shown at, for a playtester's report: x k, the device pixel ratio, the frame in device
 *  pixels as the browser reports it (it must be 640k x 360k) and its letterbox. */
/** T5 (#270): which words a callout used: its variant (v0, v1...; none: the plain line) and the slots' values. */
function tutWhich(v: number | undefined, slots: Record<string, string> | undefined): string {
  if (v == null || v < 0) return '';
  const sl = Object.entries(slots ?? {}).map(([k, x]) => `${k}=${x}`).join(',');
  return ` v${v}${sl ? `[${sl}]` : ''}`;
}
function scaleLine(): string {
  const p = presentScale(), want = `${640 * p.k}x${360 * p.k}`, got = p.dev ? `${p.dev[0]}x${p.dev[1]}` : '?';
  return `scale x${p.k} · dpr ${+p.dpr.toFixed(3)} · frame ${got} device px${p.dev && got !== want ? ` (should be ${want}!)` : ''} at ${p.ox},${p.oy} · present ${presentMs().toFixed(2)} ms`;
}
/** F1's panel in four parts (the fix for F1's flicker): the live lines (top, bottom) change every frame, the buttons and the
 *  sound board almost never. Each part is its own box, so a changed number rebuilds only its line's few word canvases,
 *  and main.ts refreshes the live lines DEBUG_LIVE_SEC apart, not every frame. */
export function debugParts(): { top: string; btns: string; bot: string; board: string } {
  const g = S.g, n = g.night;
  const top = `<div><b>DEBUG</b> · speed x${g.timeScale} · ${btn('dbgLife', g.realLifeOff ? 'Real life: OFF' : 'Real life: on', '', 'sm')}</div>
    ${n ? `<div class="dim">${pacingLine()}${liveMs() ? ` · render ${liveMs().toFixed(1)} ms` : ''}</div>` : ''}
    ${n ? (() => { const c = cityOutlook(); return `<div class="dim">income tonight ${S.g.gold - n.goldStart >= 0 ? '+' : ''}${S.g.gold - n.goldStart} g · bag ${c.bagGold} g / ${c.bagScraps} scraps · next ${c.next ? `${c.next.name} ${c.next.gold} g + ${c.next.mats}` : 'none'} ${c.now ? '(now)' : c.withBag ? '(with the bag)' : '(short)'}</div>`; })() : ''}
    ${n ? `<div class="dim">threat ${n.threat.toFixed(1)}s · visit ${n.visit.stage} ${n.visit.t.toFixed(1)} · phone ${n.phoneScript.filter(x => !x.done).map(x => x.kind + ' ' + fmtClock(x.at)).join(', ') || 'done'}${n.friendsLeft ? ` · boys ${n.friendsLeft}` : ''} · gap ${Math.max(0, T.REAL_LIFE_GAP_SEC - (n.threat - n.lastDemand)).toFixed(0)}s · phase ${n.phase}</div>` : ''}`;
  const btns = `<div class="row">${[1, 4, 10].map(s => btn('dbgSpeed', `x${s}`, String(s), 'sm')).join('')} · night: ${['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].map((d, i) => btn('dbgDay', d, String(i), (g.day ?? 0) % 7 === i ? 'sm gold' : 'sm')).join('')}</div>
    <div class="row">${btn('dbgVisit', 'Visit', '', 'sm')}${btn('dbgVisit', 'Snack', 'snack', 'sm')}${btn('dbgVisit', 'Chat', 'chat', 'sm')}${btn('dbgVisit', 'Cuddle', 'cuddle', 'sm')}${btn('dbgVisit', 'Tease', 'tease', 'sm')}${btn('dbgBedTease', 'Come to bed', '', 'sm')}${btn('dbgLapSit', 'Lap sit', '', 'sm')}${btn('dbgSelfie', 'Selfie', '', 'sm')}${btn('dbgBath', 'Bath', '', 'sm')}${btn('dbgAsk', 'Towel!', 'towel', 'sm')}${btn('dbgAsk', 'Wine?', 'wine', 'sm')}${btn('dbgMom', 'Mom', '', 'sm')}${btn('dbgBoss', 'Boss', '', 'sm')}${btn('dbgCall', 'Courier', 'courier', 'sm')}${btn('dbgCall', 'Boys', 'friends', 'sm')}${btn('dbgGoblin', 'Goblin', '', 'sm')}${btn('dbgCalm', 'Calm +30s', '', 'sm')}</div>
    <div class="row">${btn('dbgEpic', 'Epic', '', 'sm')}${btn('dbgLeg', 'Legend', '', 'sm')}${btn('dbgMap', 'Map', '', 'sm')}${btn('dbgGold', '+1k g', '', 'sm')}</div>
    <div class="row">${btn('dbgMood', 'Mood-20', '', 'sm')}${btn('dbgClock', '+1h', '', 'sm')}${btn('dbgDebt', 'Tired+20', '', 'sm')}${btn('dbgFloor', 'End floor', '', 'sm')}</div><div class="row">${btn('dbgRogue', HERO_NAME.rogue, '', 'sm')}${btn('dbgHook', 'Hook', '', 'sm')}${btn('dbgShove', 'Shove', '', 'sm')}</div><div class="row">${btn('dbgDog', 'Dog', '', 'sm')}${btn('dbgUnplug', 'Unplug', '', 'sm')}${btn('dbgLap', 'Lap', '', 'sm')}</div><div class="row">${btn('dbgGaoler', 'Gaoler dies', '', 'sm')}${btn('dbgFall', 'The Fall', '', 'sm')}${launchT() >= 0 && launchT() < T.LAUNCH_SEC ? btn('dbgSkipLaunch', 'Skip the launch', '', 'sm gold') : ''}</div>`;
  const bot = `${n ? `<div class="dim">tutorial${tutCur() ? ` · up: ${tutCur()!.id}${tutWhich(tutCur()!.variant, tutCur()!.slots)} (${tutCur()!.def.form}) ${tutCur()!.t.toFixed(1)} s · arrow ${tutArrow() || "none"}` : ''} · ${tutLog.slice(-6).map(l => `${l.clock} ${l.id}${tutWhich(l.variant, l.slots)} ${l.form[0]} ${l.secs}s ${l.how}${l.arrow ? ` (arrow ${l.arrow})` : ''}${l.dead?.length ? ` [dead: ${l.dead.join(', ')}]` : ''}`).join(' · ') || 'none yet'}</div>` : ''}
    ${n && (tutDeadLog().length || escLog.length) ? `<div class="dim">${tutDeadLog().length ? `dead inputs now: ${tutDeadLog().join(', ')}` : ''}${tutDeadLog().length && escLog.length ? ' · ' : ''}${escLog.length ? `Esc: ${escLog.slice(-6).map(e => `${e.id} ${e.did}${e.did === 'end' || e.did === 'guard' ? ` @${e.age}s` : ''}`).join(' · ')}` : ''}</div>` : ''}
    ${n?.turn && turnLog.length ? `<div class="dim">turn · ${turnLog.slice(-8).map(l => `${l.clock} ${l.step}`).join(' · ')}</div>` : ''}
    <div class="dim">${scaleLine()} ${btn('dbgGrid', showGrid() ? 'Hide grid' : 'Show grid', '', 'sm')}</div>
    <div class="dim">Sounds (${soundStatus().loaded}/${soundStatus().files} loaded${soundStatus().failed ? `, ${soundStatus().failed} failed` : ''}; loops toggle)</div>`;
  const board = `<div class="row sfx-board">${soundCues().map(c => btn('dbgSfx', c, c, 'sm')).join('')}</div>
    <div class="dim">text: ${TEXT_BACKEND} · v${VERSION}</div>`;
  return { top, btns, bot, board };
}

/** Tonight (#42): a sticky note on his desk with the three stars, live. What a good night looks like, while you
 *  play it (the results screen used to be the first place that said so). Always on screen, in both RPG and Excel. */

