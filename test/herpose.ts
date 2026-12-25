// Her doorway sprites' pose table (0.238.0, #338; docs/design/her-sprites.md §3): which pose a visit shows. View only: no rule reads it.
import { lapFace, LAP_FACES, lapSpriteId, LAP_BACK, leaninFace, LEANIN_FACES, leaninSpriteId, doorPose, DOOR_POSES, HER_SPRITE_PAL, LEAN_SETS, LEAN_FRAMES, LEAN_FILES, bedRoutine, LEAN_ANCHOR, leanSpriteId, inTank, LEAVE_WEAR } from '../src/data/herSprites';
import { caughtCase } from '../src/systems/caughtShot';
import { PLACEHOLDER_ART, AI_PLACEHOLDERS, HER_SPRITE_IDS } from '../src/config/placeholders';
import { existsSync, readFileSync } from 'node:fs';
let fails = 0;
const ok = (c: boolean, m: string) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${m}`); if (!c) fails++; };
const V = (o: Record<string, unknown>) => ({ kind: 'peek', result: 'pass', ...o }) as Parameters<typeof doorPose>[0];
const q = (ctx: string, k: number | null = null) => ({ result: 'quip', quip: { ctx, react: k === null ? null : { k } } });
const CASES: [string, Record<string, unknown>, number, string][] = [
  ['a peek while she checks', {}, 0.5, 'peek_around'], ['a peek, believed', {}, 1.5, 'stand_neutral'],
  ['an aside', q('peek'), 0, 'ask'], ['idle in Excel', q('idle'), 0, 'suspicious'], ['the seal', q('seal'), 0, 'suspicious'],
  ['sweet', q('peek', 0), 0, 'stand_smile'], ['meh', q('peek', 1), 0, 'stand_neutral'], ['rude', q('peek', 2), 0, 'hurt'], ['silence', q('peek', 3), 0, 'stand_pout'],
  ['a chat question', { kind: 'chat', result: 'chat', chat: { last: -1, react: null } }, 0, 'ask'], ['a chat answered rude', { kind: 'chat', result: 'chat', chat: { last: 2, react: {} } }, 0, 'hurt'],
  ['the chat ends sweet', { kind: 'chat', result: 'chatGood' }, 0, 'stand_smile'], ['the chat ends rude', { kind: 'chat', result: 'chatBad' }, 0, 'hurt'],
  ['a snack run', { kind: 'snack', result: 'offer' }, 0, 'plate'], ['its Thursday glance', { kind: 'snack', result: '' }, 0, 'plate'], ['the tea run', { kind: 'snack', tea: true, result: 'offer' }, 0, 'tea'],
  ['the tease', { kind: 'tease', result: '' }, 0, 'tease_lean'], ['its escalation', { kind: 'tease', result: '', esc: true }, 0, 'tease_stretch'],
  ['happy', { kind: 'tease', result: 'kissed' }, 0, 'blown_kiss'], ['ignored', { kind: 'tease', result: 'pout' }, 0, 'stand_pout'],
  ['come to bed', { kind: 'tease', bed: true, result: '' }, 0, 'come_to_bed'], ['the walk-by in his hoodie', { kind: 'night', result: 'night' }, 0, 'come_to_bed'],
  ['a peek from the kitchen', { outfit: 'bighoodie' }, 1.5, 'stand_neutral'], ['a snack run from the kitchen', { kind: 'snack', result: 'offer', outfit: 'bighoodie' }, 0, 'plate'],
  ['a tea run from the kitchen', { kind: 'snack', tea: true, result: 'offer', outfit: 'bighoodie' }, 0, 'tea'], ['out of the bath', { outfit: 'towel' }, 0, 'towel_happy'],
  ['out of the bath, a cuddle ask', { kind: 'cuddle', result: 'ask', outfit: 'towel' }, 0, 'towel_happy'], ['refused', { kind: 'cuddle', result: 'refused', outfit: 'towel' }, 0, 'towel'],
  ['back from that cuddle', { kind: 'cuddle', result: 'cuddleGood', outfit: 'towel' }, 0, 'stand_smile'], ['out of the bath, caught', { result: 'caught', outfit: 'towel' }, 0, 'towel'],
  ['the couch fakeout\'s night, she checks', { result: 'pass', pink: true }, 0, 'pink_door'], ['caught that night', { result: 'caught', pink: true }, 0, 'pink_door'], ['a chat that night', { kind: 'chat', result: 'chat', pink: true }, 0, 'pink_door'],
  ['a snack that night', { kind: 'snack', result: 'offer', pink: true }, 0, 'plate'], ['a cuddle ask that night', { kind: 'cuddle', result: 'ask', pink: true }, 0, 'ask'],
  ['after yoga, she checks', { result: '', tank: true }, 0.5, 'tank_door'], ['after yoga, caught', { result: 'caught', tank: true }, 0, 'tank_door'], ['after the mask, a chat', { kind: 'chat', result: 'chat', tank: true }, 0, 'tank_door'], ['after yoga, a sweet answer', { ...q('peek', 0), tank: true }, 0, 'tank_door'],
  ['after yoga, a snack', { kind: 'snack', result: 'offer', tank: true }, 0, 'plate'], ['after yoga, a cuddle ask', { kind: 'cuddle', result: 'ask', tank: true }, 0, 'ask'], ['after yoga, the tease', { kind: 'tease', result: '', tank: true }, 0, 'tease_lean'], ['woken, come to bed', { kind: 'tease', bed: true, result: '', tank: true }, 0, 'come_to_bed'],
  ['a snack after the shower', { kind: 'snack', result: 'offer', outfit: 'towel' }, 0, 'plate'],
  ['towel ignored', { ask: 'towel' }, 0, 'towel'], ['wine ignored', { ask: 'wine' }, 0, 'towel'],
  ['anything not listed (a cuddle ask)', { kind: 'cuddle', result: 'ask' }, 0, 'ask'], ['anything not listed', { kind: 'peek', result: 'none' }, 2, 'stand_neutral'],
];
for (const [what, o, t, want] of CASES) { const got = doorPose(V(o), t, 1); ok(got === want, `${what}: ${want} (${got})`); }
ok(DOOR_POSES.length === 17 && !DOOR_POSES.includes('leaving' as never) && !DOOR_POSES.includes('leaving_2' as never), '17 poses in the table; batch 1\'s leaving and leaving_2 (failed, front views) are not; batch 3\'s leaving is drawn apart (0.255.0)');
ok((['yoga', 'mask', 'sleep'] as const).every(from => inTank({ from })) && inTank({ from: 'tv', woke: true }) && !['tv', 'tea', 'phone', 'toilet', 'shower', 'bath', 'night'].some(from => inTank({ from })) && LEAVE_WEAR.tank_door === 'her_leaving_tank', 'the tank top: from yoga, the mask, out of bed or woken, nothing else; she leaves in it');
for (const from of ['yoga', 'mask', 'sleep', 'tv', 'tea', 'phone', 'shower', 'bath']) for (const rung of [1, 2, 3]) { const v = { kind: 'peek', result: 'caught', from }, d = doorPose({ ...v, outfit: from === 'shower' || from === 'bath' ? 'towel' : 'lounge', tank: inTank(v) } as never, 9, 1), c = caughtCase(v, 'missed', rung).pic; if ((d === 'tank_door') !== (c === 'caught_tank') || (d === 'towel') !== (c === 'caught_towel')) ok(false, `${from}, catch ${rung}: ${d} at the door, ${c} full screen`); }
ok(AI_PLACEHOLDERS.includes('her_leaving'), 'leaving (batch 3): an AI placeholder');
ok(HER_SPRITE_PAL.length === 24 && JSON.stringify(HER_SPRITE_PAL) === JSON.stringify(JSON.parse(readFileSync('docs/design/her-sprites-palette.json', 'utf8'))), 'her 24 colours: the same set as the pass wrote');
ok(DOOR_POSES.every(p => HER_SPRITE_IDS.includes(`her_${p}`) && AI_PLACEHOLDERS.includes(`her_${p}`)), 'every doorway sprite is an AI placeholder');
ok(LEAN_SETS.every(a => LEAN_FRAMES.every(f => AI_PLACEHOLDERS.includes(leanSpriteId(a, f)) && LEAN_ANCHOR[leanSpriteId(a, f)])), 'the lean view: yoga, couch, kitchen, sheet mask, the routine and the bath, 5 frames each, AI placeholders with their anchors (0.240.0, 0.259.0)');
// batch 4 (0.259.0, #366): the frames that share a file; tonight's bedtime pick
ok(leanSpriteId('mirror', '1') === 'her_lean_mirror_brush' && leanSpriteId('mirror', '2') === 'her_lean_mirror_creme' && leanSpriteId('mirror', '3') === 'her_lean_mirror_bun'
  && leanSpriteId('bath', '2') === 'her_lean_bath_1' && leanSpriteId('bath', '3') === 'her_lean_bath_1' && leanSpriteId('bath', 'spotted') === 'her_lean_bath_spotted'
  && leanSpriteId('mask', '2') === 'her_lean_mask_2', 'the routine\'s stages in order (brushing, cream, the bun); the bath: bath_1 for every stage, its own tell and spotted');
ok(LEAN_FILES.every(id => existsSync(`src/assets/her/placeholder/${id}.png`)), 'every lean file and the reflection exist and are AI placeholders');
{ const picks = Array.from({ length: 200 }, (_, d) => bedRoutine(d)), m = picks.filter(p => p === 'mirror').length;
  ok(m > 70 && m < 130, `tonight's bedtime pick over 200 nights: both come up (the routine ${m}, the sheet mask ${200 - m})`);
  ok(picks.every((p, d) => bedRoutine(d) === p) && Array.from({ length: 50 }, (_, d) => bedRoutine(d, 12345)).some((p, d) => p !== picks[d]), 'the pick is the same on a reload (a function of the night) and differs between saves (their evening dice)'); }
// her questions' pictures (0.252.0, #356): the face by the lean-in's state
const L = (stage: string, sweet: number, face = 'smile', _line = '') => leaninFace({ stage, sweet, face });
for (const [what, got, want] of [
  ['she arrives', L('arrive', 0), 'smile'], ['she asks, no sweet answer yet', L('ask', 0), 'smile'], ['after one sweet', L('react', 1, 'blush'), 'blush'],
  ['asking again after one sweet', L('ask', 1), 'blush'], ['after two sweet', L('react', 2, 'wink'), 'wink'], ['after a meh', L('react', 0, 'pout'), 'pout'],
  ['after a rude one, with a sweet before it', L('react', 1, 'pout'), 'pout'], ['asking again after a meh', L('ask', 0), 'smile'],
  ['leaving: "Fine. Enjoy your report."', L('leave', 0, 'pout', '"Fine. Enjoy your report."'), 'pout'], ['leaving: "Okay, nerd. Have fun."', L('leave', 1, 'neutral', '"Okay, nerd. Have fun."'), 'neutral'],
  ['leaving after two sweet ("Love you!")', L('leave', 2, 'blush', '"Okay, back to work. Love you!" *kiss*'), 'wink'],
] as const) ok(got === want, `lean-in, ${what}: ${want} (${got})`);
ok(LEANIN_FACES.every(f => AI_PLACEHOLDERS.includes(leaninSpriteId(f))), 'the lean-in: 5 faces, AI placeholders (0.252.0)');
for (const [mouse, last, want] of [[true, 0, 'wink'], [true, -1, 'wink'], [false, 0, 'blush'], [false, 2, 'pout'], [false, 1, 'smile'], [false, -1, 'smile'], [false, 3, 'smile']] as const)
  ok(lapFace(mouse, last) === want, `the lap sit, ${mouse ? 'she has the mouse' : 'last answer ' + last}: ${want}`);
ok([...LAP_FACES.map(lapSpriteId), LAP_BACK].every(id => AI_PLACEHOLDERS.includes(id)), 'the lap sit: 4 faces and the back of her head, AI placeholders (0.253.0)');
ok(PLACEHOLDER_ART.filter(a => a.id.startsWith('her_')).every(a => !!a.fallback && existsSync(a.placeholder)), 'every sprite has its stand-in and a fallback (the code-drawn her): the release does not wait for its own/ file');
if (fails) { console.log(`${fails} FAILED`); process.exit(1); }
console.log('all ok');
