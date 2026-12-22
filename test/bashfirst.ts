// Bash first (B1, #492; spec claude/loot-night-bash-first.md): Bash is Dutch's skill 1 from Monday, Taunt the tree's unlock (s2,
// same place, same cost); Bash's rules need nothing, Taunt's need the unlock; the autocasts follow their skill; Taunt never on Monday;
// a save from 0.350.0 (test/fixtures/save-0.350.0.json, made by that version's code) loads with nothing moved but what s2 gives;
// Rally Cry only once Taunt is bought; the Gaoler's meet line and the wind-up's answer name only what the player owns.
// npx tsx test/bashfirst.ts
import { readFileSync } from 'node:fs';
const store: Record<string, string> = {};
(globalThis as any).localStorage = { getItem: (k: string) => store[k] ?? null, setItem: (k: string, v: string) => { store[k] = v; }, removeItem: (k: string) => { delete store[k]; } };
(globalThis as any).performance ??= { now: () => Date.now() };
import { S, N, initialState } from '../src/core/state';
import { startNight } from '../src/systems/night';
import { ensureParty, heroById } from '../src/systems/positions';
import { abilityUnlocked, smashAnswer, meetLine, spawnBattle, bashTarget, frostTarget } from '../src/systems/battle';
import { buyNode, nodeState, nodeCost, owns, autocastBought, autocastOn } from '../src/systems/tree';
import { load, save } from '../src/systems/save';
import { ABILITIES, HOTKEYS } from '../src/data/heroes';
import { TREES } from '../src/data/trees';
import { ENEMY_BY_ID } from '../src/data/enemies';
import { CARD_BY_ID } from '../src/data/cards';
import { cardPool } from '../src/systems/picks';
import { queueAbility } from '../src/systems/battle';
import { floatText } from '../src/core/fx';
import { ENEMY_SLOTS } from '../src/core/arena';
import { layFallen } from '../src/systems/corpses';
import { registerHooks } from 'node:module';

let fail = 0;
const ok = (c: boolean, what: string) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fail++; };
const K = () => heroById('knight')!;
const fresh = (day: number) => { S.g = initialState(); S.g.day = day; S.g.realLifeOff = true; startNight(); S.g.howto = false; ensureParty(); };

// the slots
ok(ABILITIES.knight[1].name === 'Bash' && ABILITIES.knight[2].name === 'Taunt' && HOTKEYS.knight[1] === '1' && HOTKEYS.knight[2] === '2', 'Bash is skill 1 (key 1), Taunt skill 2 (key 2)');
ok(ABILITIES.knight[1].cd === 8 && ABILITIES.knight[2].cd === 10 && ABILITIES.knight[2].dur === 5, 'their own numbers are unchanged (Bash cd 8, Taunt cd 10 for 5 s)');
// Monday: Dutch has Bash and never Taunt
for (const day of [0, 1]) {
  fresh(day); S.g.mats = 0;
  ok(abilityUnlocked(K(), 1) && !abilityUnlocked(K(), 2), `day ${day}: Dutch starts with Bash, Taunt not his`);
}
// the tree: s2 is Taunt's unlock, in the same place at the same cost; the rules follow their skill
fresh(2); S.g.mats = 5000;
const cS2 = (() => { buyNode('knight', 'g1'); buyNode('knight', 'g2'); return nodeCost('knight', 's2'); })();
ok(nodeState('knight', 'r2a') === 'locked' && nodeState('knight', 'r2b') === 'locked', 'Hold the Line and Thorns wait for Taunt');
ok(TREES.knight.rules.r2a.name === 'Hold the Line' && TREES.knight.rules.r2b.name === 'Thorns' && TREES.knight.rules.r1a.name === 'Cleaving Bash' && TREES.knight.rules.r1b.name === 'Concussion', 'the rule pairs: Bash\'s on the skill-1 branch, Taunt\'s on the unlock\'s');
buyNode('knight', 's2'); ok(abilityUnlocked(K(), 2), `the unlock (s2, ${cS2} Souls) gives Taunt`);
fresh(2); S.g.mats = 5000;
ok(buyNode('knight', 'p1') && buyNode('knight', 'r1a') && !owns('knight', 's2'), 'Cleaving Bash needs nothing but its stat (no unlock)');
ok(!autocastBought('knight', 1) && !autocastOn('knight', 1), 'no Autocast Bash before its node');
ok(buyNode('knight', 'q1') && buyNode('knight', 'a1') && autocastOn('knight', 1) && !autocastBought('knight', 2), 'a1 is Autocast Bash');
// run picks: Rally Cry (a Taunt card) only once Taunt is bought
fresh(3); S.g.relics = [];
const rp = { taken: [] as string[] } as any;
ok(CARD_BY_ID.rallyCry.slot === 2 && !cardPool(rp).some(c => c.id === 'rallyCry'), 'Rally Cry is Taunt\'s: not offered without it');
S.g.trees = { ...S.g.trees, knight: ['g1', 'g2', 's2'] };
ok(cardPool(rp).some(c => c.id === 'rallyCry'), 'Rally Cry offered once Taunt is bought');
// the Gaoler's meet line and the wind-up's answer: only what the player owns
fresh(1);
const gaoler = ENEMY_BY_ID.bailiff;
ok(meetLine(gaoler) === 'Boss: The Gaoler. SMASH hits everyone. Bash breaks it.', `Monday's meet line: "${meetLine(gaoler)}"`);
ok(String(smashAnswer({ braced: false } as any)) === `${S.g.heroes.indexOf(K())},1`, 'a wind-up on Monday: Bash on key 1');
ok(smashAnswer({ braced: true } as any) === null || smashAnswer({ braced: true } as any)![0] !== S.g.heroes.indexOf(K()) || smashAnswer({ braced: true } as any)![1] !== 1, 'a braced boss: never Bash');
fresh(2); S.g.trees = { ...S.g.trees, knight: ['g1', 'g2', 's2'], healer: ['g1', 'g2', 's2'] };
console.log('     with Ward and Taunt: ' + meetLine(gaoler));
ok(meetLine(gaoler).includes('Bash breaks it') && meetLine(gaoler).includes('Ward') && meetLine(gaoler).includes('Taunt'), 'Ward and Taunt are added once owned');
ok(String(smashAnswer({ braced: true } as any)) === `${S.g.heroes.indexOf(K())},2`, 'a braced boss with Taunt bought: Taunt on key 2');
// a save from 0.350.0: the Bash unlock (s2) is now the Taunt unlock; nothing else in the save moves
const raw = readFileSync(new URL('./fixtures/save-0.350.0.json', import.meta.url), 'utf8'), old = JSON.parse(raw);
store['lootnight.save.v3'] = JSON.stringify(old);
ok(load(), 'the 0.350.0 save loads');
ok(JSON.stringify(S.g.trees) === JSON.stringify(old.trees) && JSON.stringify(S.g.autocast) === JSON.stringify(old.autocast), `its trees and autocast switches are byte for byte the same (${old.trees.knight.join(' ')})`);
ok(abilityUnlocked(K(), 1) && abilityUnlocked(K(), 2) && ABILITIES.knight[2].name === 'Taunt', 'its bought unlock now gives Taunt; Bash is skill 1');
ok(autocastOn('knight', 2) && !autocastBought('knight', 1), 'its Autocast node a2 (bought for Bash) now autocasts Taunt, its switch kept');
console.log(`     what its bought rules read now: ${['r1a', 'r1b', 'r2a', 'r2b'].filter(id => old.trees.knight.includes(id)).map(id => `${id} ${(TREES.knight.rules as any)[id].name}`).join(', ')}`);
save(); const again = JSON.parse(store['lootnight.save.v3']);
const keep = Object.keys(old).filter(k => k !== 'heroes');
ok(keep.every(k => JSON.stringify(again[k]) === JSON.stringify(old[k])), `every other field saves back the same (${keep.length} fields)`);
ok(again.heroes.length === old.heroes.length && again.heroes.every((h: any, i: number) => JSON.stringify(h.gear) === JSON.stringify(old.heroes[i].gear) && h.level === old.heroes[i].level && h.xp === old.heroes[i].xp), 'the heroes\' gear, levels and XP the same');

// #545: the front enemy is the one standing nearest, whatever the order the pack was rolled in (an Auditor rolled first leads the list from the back)
{ S.g = initialState(); S.g.day = 6; startNight(); ensureParty(); let led = 0, wrong = 0, frost = 0;
  for (let i = 0; i < 3000; i++) { const fl = 2 + i % 7; N().floor = fl; spawnBattle(fl, false, false); const n = N(), shield = n.enemies.some(e => e.shield); if (n.enemies[0].slot !== 5) continue; led++;
    if (!shield && bashTarget()!.slot !== 0) wrong++; if (ENEMY_BY_ID[frostTarget()!.defId].role === 'healer') frost++;
    const front = n.enemies.find(e => e.slot === 0)!; front.hp = 0; if (!shield && bashTarget()!.slot !== 1) wrong++; }
  ok(led > 100 && wrong === 0, `Bash hits the front enemy, then the next in the front row (${led} packs led by an Auditor, ${wrong} wrong)`);
  ok(frost === led, 'Frost still goes for the healer first'); }

// #558: the picture lands at the contact (0.12 s after the press): the number, STAGGERED, the HP bar and a killed enemy's fall wait for it
registerHooks({   // the view without a browser: no page kit, no pictures
  resolve: (id, c, next) => id === 'virtual:pagekit' ? { url: 'data:text/javascript,export const PK = new Proxy({}, { get: () => () => 0 })', shortCircuit: true } : /\.(png|jpg|mp3|wav|webp|css)(\?|$)/.test(id) ? { url: 'data:text/javascript,export default ""', shortCircuit: true } : next(id, c),
  load: (url, c, next) => { const r = next(url, c); if (/\/src\/.*\.ts/.test(url) && r.source) r.source = String(typeof r.source === 'string' ? r.source : new TextDecoder().decode(r.source as Uint8Array)).replaceAll('import.meta.glob(', '(() => ({}))('); return r; } });
const { buildBattleView } = await import('../src/render/rpgView');
{ const press = (hp: number, slot = 0, bossId = '') => {
    S.g = initialState(); S.g.day = 1; startNight(); ensureParty(); spawnBattle(1, false, false); const n = N(); n.location = 'dungeon'; n.phase = 'battle'; n.still = null; n.fx = []; n.juice = []; n.corpses = []; n.reserve = [];
    const e = n.enemies[0]; n.enemies = [e]; Object.assign(e, { slot, hp, maxHp: 900, atb: -1e9, enter: 0, stunned: 0, shield: false }); if (bossId) { e.defId = bossId; e.boss = true; }
    const k = K(); k.cd = [0, 0, 0, 0]; k.atb = -1e9; clock += 60000; buildBattleView(clock); queueAbility(S.g.heroes.indexOf(k), 1); return e; };
  let clock = 1000; const see = (sec: number): any => buildBattleView(clock + sec * 1000);
  const step = (sec: number) => { for (const f of [...N().fx]) { f.t -= sec * 1.2; f.y -= sec * 30; } for (const j of N().juice) j.t += sec; for (const c of N().corpses ?? []) c.t += sec; };
  for (const [name, slot, boss] of [['front', 0, ''], ['back', 4, ''], ['boss', 5, 'bailiff']] as const) {
    const e = press(900, slot, boss), said = (v: any) => v.floaters.map((f: any) => f.text).filter((t: string) => /^-\d|STAGGERED/.test(t));
    const v0 = see(0), hp0 = v0.enemies[0].hp; step(0.1); const v1 = see(0.1); step(0.03); const v2 = see(0.13);
    ok(e.hp < 900 && N().fx.some(f => /^-\d/.test(f.text)), `${name}: the rules hit at the press`);
    ok(!said(v0).length && !said(v1).length && hp0 === 1 && v1.enemies[0].hp === 1 && !v1.enemies[0].tags.length, `${name}: no number, STAGGERED or lost HP drawn before the contact`);
    ok(said(v2).length === 1 && v2.floaters.some((f: any) => /^-\d/.test(f.text) && f.big) && v2.enemies[0].hp < 1, `${name}: at the contact the number (big) and the HP, no floating STAGGERED beside its tag (#559: ${said(v2).join(', ')})`);
    const d = v2.party.find((m: any) => m.id === 'knight'), gap = v2.enemies[0].x - (d.x + d.lunge); ok(gap < (boss ? 56 : 48), `${name}: his shield reaches the target (${gap} px between their feet)`);
  }
  // #559: over a struck enemy the tags hang and what flies up stays clear of them, all the way up, for every figure
  { const LOOKS: [string, number][] = [['skeleton', 0], ['shelter', 4], ['collector', 1], ['auditor', 3], ['ghoul', 2], ['brute', 0], ['junk', 0], ['bat', 1], ['bailiff', 5], ['shark', 5], ['landlord', 5], ['troll', 5]]; const bad: string[] = [];
    for (const [id, slot] of LOOKS) for (const shield of [false, true]) {
      const e = press(900, slot, ['bailiff', 'shark', 'landlord'].includes(id) ? id : ''); e.defId = id; e.hp = 900; N().fx = []; N().juice.length = 0; e.shield = shield; e.marks = {}; K().cd = [0, 0, 0, 0]; clock += 60000; buildBattleView(clock); queueAbility(S.g.heroes.indexOf(K()), 1); see(0);
      let words = 0; for (let t = 0.05; t < 0.8; t += 0.05) { step(0.05); const v = see(t), q = v.enemies[0]; if (!q.tags.length) continue;
        const top = q.barY - 10 * q.tags.length, ys = v.floaters.map((f: any) => f.y); words = Math.max(words, ys.length);
        for (const y of ys) if (y + 7 > top && y < q.barY + 5 || y < 30) bad.push(`${id} slot ${slot} at ${t.toFixed(2)}: y ${Math.round(y)}, tags ${top} to ${q.barY}`);
        if (v.floaters.some((f: any) => f.text === 'STAGGERED') === q.tags.some((l: any) => l[0] === 'STAGGERED')) bad.push(`${id}: STAGGERED twice or not at all`); }
      if (words !== (shield ? 2 : 1)) bad.push(`${id}: ${words} floaters`); }
    ok(!bad.length, `the number flies clear of the tags and the bar on every figure, STAGGERED once${bad.length ? ': ' + bad.slice(0, 8).join('; ') : ''}`); }
  // #564: every mark's word is said once, by its tag; a mark spent while the word would still fly never brings it back; two other tags in the way: the word flies
  { const bad: string[] = []; for (const [id, tag] of [['stagger', 'STAGGERED'], ['chill', 'CHILLED'], ['judged', 'JUDGED'], ['taunted', 'TAUNTED']]) for (const kept of [false, true]) {
      const e = press(900); N().juice.length = 0; N().fx = []; e.stunned = 0; e.marks = { [id]: 5 } as any; e.shield = e.enraged = kept; clock += 60000; floatText(ENEMY_SLOTS[e.slot].x, ENEMY_SLOTS[e.slot].bar - 18, tag, '#fff');
      const word = (t: number) => see(t).floaters.some((f: any) => f.text === tag), a = word(0), tagged = see(0).enemies[0].tags.some((l: any) => l[0] === tag); step(0.2); e.marks = {}; const b = word(0.2);
      if (a === tagged || a !== kept || b !== kept) bad.push(`${tag}${kept ? ' behind two tags' : ''}: word ${a}, tag ${tagged}, after it is spent ${b}`); }
    ok(!bad.length, `STAGGERED, CHILLED, JUDGED and TAUNTED are said once${bad.length ? ': ' + bad.join('; ') : ''}`); }
  { const e = press(900); e.defId = 'bat'; N().juice.length = 0; K().cd = [0, 0, 0, 0]; clock += 60000; buildBattleView(clock); queueAbility(S.g.heroes.indexOf(K()), 1); see(0); step(0.13);
    const v = see(0.13), d = v.party.find((m: any) => m.id === 'knight'); ok(d.dy < -30 && Math.abs((196 + d.dy - 31) - (202 - v.enemies[0].fly)) < 2, `a flyer: he leaps, the shield at its height (${-d.dy} px up)`);
    step(0.6); ok(!see(0.73).party.find((m: any) => m.id === 'knight').dy, 'and he is down again'); }
  { press(900); const n = N(), two = { ...n.enemies[0], uid: 990, slot: 1, hp: 900 }; n.enemies.push(two as any); S.g.trees.knight = ['p1', 'r1a']; n.juice.length = 0; n.fx = []; K().cd = [0, 0, 0, 0]; clock += 60000; buildBattleView(clock); queueAbility(S.g.heroes.indexOf(K()), 1);
    const a = see(0); step(0.13); const b = see(0.13), nums = (v: any) => v.floaters.filter((f: any) => /^-\d/.test(f.text)).length;
    ok(two.hp < 900 && nums(a) === 0 && a.enemies[1].hp === 1 && !(a.enemies[1].flash > 0) && nums(b) === 2 && b.enemies[1].hp < 1 && b.enemies[1].flash > 0, 'Cleaving Bash: the second one\'s number, HP and flash wait for the contact too'); }
  const e = press(1); layFallen(e); N().enemies = []; const c0 = see(0).corpses[0]; step(0.2); const c1 = see(0.2).corpses[0]; step(0.1); const c2 = see(0.3).corpses[0];
  ok(c0.k === 0 && c1.k === 0 && c2.k > 0, `a killing blow: the body stands to the end of the freeze, then falls (k ${c0.k}, ${c1.k}, ${c2.k.toFixed(2)})`);
  N().corpses = []; layFallen({ ...e, uid: 77 }); clock += 9000; N().corpses![0].t = 0.2; ok(see(0).corpses[0].k > 0.2, 'any other death falls at once'); }

console.log(fail ? `${fail} failed` : 'PASS');
process.exit(fail ? 1 : 0);
