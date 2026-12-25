// Placeholder art never ships publicly (#256, 6.3c): the release build is refused while a listed placeholder has no own/ file
// and passes once it has one; a playtest build always builds and says "placeholder art" on the title's version line.
// The builds are real (vite, to a temp folder); LN_ART_ROOT points the own/ check at a temp tree, so nothing in the repo moves.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, copyFileSync, writeFileSync, rmSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PLACEHOLDER_ART, AI_PLACEHOLDERS, UNCONFIRMED_SOUNDS, HER_SPRITE_IDS, carriesBytes, missingOwnArt, versionLine, RUB_IDS, BED_IDS, TOWEL_IDS, CLASP_IDS } from '../src/config/placeholders';
import { HAND_IDS } from '../src/config/handArt';

let fails = 0;
const ok = (c: boolean, m: string) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${m}`); if (!c) fails++; };

ok(PLACEHOLDER_ART.length > 0, `${PLACEHOLDER_ART.length} placeholder asset(s) listed`);
const LIVE = PLACEHOLDER_ART.filter(a => !a.parked && !a.fallback);   // a parked one (none now: W7 un-parked the_fall) is not asked for; a fallback one (the mornings, caught) has code-drawn art
const FALL = PLACEHOLDER_ART.filter(a => a.fallback);
const RUBS = Object.values(RUB_IDS).flat().length + BED_IDS.length + TOWEL_IDS.length + CLASP_IDS.length + HAND_IDS.length;   // the massage's and the bed ladder's (#625)
ok(FALL.length === 69 + RUBS + HER_SPRITE_IDS.length && FALL.every(a => AI_PLACEHOLDERS.includes(a.id) || a.id === 'lean_room_shut'), 'the four mornings, her eight caught pictures (the caught visits), the intro\'s hallway (#615), the den and its mask (#617), the foot massage (#621), the zip of Monday, its pull, its teeth and the tee (#600), the desk teases\' seven and come to bed\'s (#602, #603), her goodnight photos (#601, #609), her two selfies, the towel, the wine, the three star polaroids and the four cuddle faces, the corridor, the lean\'s four rooms (and its shut door, drawn by code), his hand (#382), her seven weekday selfies, the fakeout B photo and bubble picture (#527), the Eclipse\'s event picture (#537): AI placeholders with a fallback (0.207.0, 0.221.0, 0.224.0, 0.225.0, 0.259.0, 0.262.0, 0.263.0, 0.368.0)');
ok(['selfie_hoodie', 'selfie_bed', 'towel', 'wine', 'star_breakfast', 'star_trust', 'star_chest', 'cuddle_smile', 'cuddle_eyes_closed', 'cuddle_annoyed', 'cuddle_sleepy'].every(id => FALL.some(a => a.id === id)), 'the two selfies, the towel, the three star polaroids and the four cuddle faces are listed with a fallback: the release does not wait for their own/ files (0.221.0, 0.224.0, 0.225.0)');
ok(['the_fall', 'bellringer_dead', 'inquisitor_dead'].every(id => PLACEHOLDER_ART.some(a => a.id === id && !a.parked && !a.fallback)), 'W7, D and E: the_fall, bellringer_dead and inquisitor_dead are listed and asked for (the release waits for their own/ pictures); nothing is parked')
for (const a of PLACEHOLDER_ART) ok(existsSync(a.placeholder), `${a.id}: the stand-in exists (${a.placeholder})`);
ok(missingOwnArt(() => false).length === LIVE.length, 'with no own/ files every listed asset is missing');
ok(missingOwnArt(() => true).length === 0, 'with every own/ file present none is missing');
ok(versionLine('1.0.0', ['x']) === '1.0.0 · placeholder art' && versionLine('1.0.0', []) === '1.0.0', "the version line adds 'placeholder art' only while a placeholder is in the build");

const tmp = mkdtempSync(join(tmpdir(), 'ln-art-'));
const root = join(tmp, 'root'), vite = process.platform === 'win32' ? 'node_modules\\.bin\\vite.cmd' : 'node_modules/.bin/vite';
const build = (mode: string | null, artRoot: string) => spawnSync(vite, ['build', ...(mode ? ['--mode', mode] : []), '--outDir', join(tmp, 'out-' + (mode ?? 'play') + '-' + artRoot.length), '--emptyOutDir'],
  { encoding: 'utf8', env: { ...process.env, LN_ART_ROOT: artRoot, VITE_CONFIG_NATIVE_IGNORE_WARNING: 'true' } });
try {
  const bare = join(tmp, 'bare'); mkdirSync(bare);
  const r1 = build('release', bare), out1 = r1.stdout + r1.stderr;
  ok(r1.status !== 0, 'the release build is refused while a placeholder has no own/ file');
  ok(FALL.every(a => !out1.includes(a.own)) && LIVE.every(a => out1.includes(a.id) && out1.includes(a.own)) && PLACEHOLDER_ART.filter(a => a.parked).every(a => !out1.includes(a.own)), 'and names each missing asset and the file it needs (not a parked one)');
  // a stand-in own/ file for each; an AI placeholder's own file is NOT a copy of it (that would be the AI art shipping): a 1 x 1 PNG
  const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==', 'base64');
  const own = (a: { id: string; own: string; placeholder: string }, ai: boolean) => { const f = join(root, a.own); mkdirSync(join(f, '..'), { recursive: true }); if (ai) writeFileSync(f, PIXEL); else copyFileSync(a.placeholder, f); };
  for (const a of LIVE) own(a, AI_PLACEHOLDERS.includes(a.id));
  for (const a of UNCONFIRMED_SOUNDS) own({ id: a.cue, own: a.own, placeholder: a.baked }, true);   // and one for each sound with no confirmed licence (#617)
  const r2 = build('release', root);
  ok(r2.status === 0, 'the release build goes through once every own/ file it asks for exists (a parked one needs none)' + (r2.status === 0 ? '' : '\n' + (r2.stdout + r2.stderr).split('\n').slice(-8).join('\n')));
  const r3 = build(null, bare);
  ok(r3.status === 0, 'a playtest build still builds with the placeholders in');
  // what the builds carry: a run of each placeholder's own bytes (base64, as the single-file build inlines it)
  const html = (dir: string) => { const d = join(tmp, dir); return readdirSync(d).filter(f => f.endsWith('.html')).map(f => readFileSync(join(d, f), 'utf8')).join(''); };
  const mark = (a: { placeholder: string }) => readFileSync(a.placeholder).toString('base64').slice(400, 480);
  const rel = html('out-release-' + root.length), play = html('out-play-' + bare.length);
  ok(PLACEHOLDER_ART.every(a => !rel.includes(mark(a))), 'the release build carries none of the placeholders\' bytes (a parked one too)');
  ok(PLACEHOLDER_ART.every(a => play.includes(mark(a))), 'the playtest build carries them');
  // AI art never ships (0.200.0): the two opener pictures are AI placeholders. With everything else in order a release is built
  // and carries neither; and when one DOES get in (the blanking turned off, as if that guard were gone),
  // the release is refused and names it.
  ok(AI_PLACEHOLDERS.length === 73 + RUBS + HER_SPRITE_IDS.length && HER_SPRITE_IDS.length === 108 && AI_PLACEHOLDERS.every(id => PLACEHOLDER_ART.some(a => a.id === id && !a.parked)), 'the opener\'s two pictures, the four mornings, her eight caught pictures (the caught visits), the intro\'s hallway (#615), the den and its mask (#617), the foot massage (#621), the zip of Monday, its pull, its teeth and the tee (#600), the desk teases\' seven and come to bed\'s (#602, #603), her goodnight photos (#601, #609), the two selfies, the towel, the week-one map, the Bellringer\'s and the Inquisitor\'s stills, the three star polaroids, the wine, the four cuddle faces, her six evening faces (0.254.0), his hand in the lean (#382), her seven weekday selfies (0.368.0) and her 108 sprites (the tank top at the door #594, the fakeout\'s tell #589, the bedroom\'s seven #581, the kitchen\'s two #576, the bath\'s spotted #574, her outfits at the door and leaving #569, the drop beat\'s three #537, the fakeouts A and D #527, the lean-in 0.252.0, the lap sit 0.253.0, leaving 0.255.0, the lap light levels 0.256.0, batch 4 0.259.0, yoga batch 5 0.342.0) are listed as AI placeholders, not parked');
  ok(AI_PLACEHOLDERS.every(id => !carriesBytes(rel, readFileSync(PLACEHOLDER_ART.find(a => a.id === id)!.placeholder).toString('base64'))), 'clean case: the release carries no AI placeholder (the mornings and caught fall back to the code-drawn art)');
  const leakRoot = join(tmp, 'leak');
  for (const a of LIVE) { const f = join(leakRoot, a.own); mkdirSync(join(f, '..'), { recursive: true }); copyFileSync(a.placeholder, f); }   // every own/ file exists, so the missing-own check passes
  for (const a of UNCONFIRMED_SOUNDS) { const f = join(leakRoot, a.own); mkdirSync(join(f, '..'), { recursive: true }); copyFileSync(a.baked, f); }
  const r4 = spawnSync(vite, ['build', '--mode', 'release', '--outDir', join(tmp, 'out-leak'), '--emptyOutDir'], { encoding: 'utf8', env: { ...process.env, LN_ART_ROOT: leakRoot, LN_ART_NOBLANK: '1', VITE_CONFIG_NATIVE_IGNORE_WARNING: 'true' } });   // NOBLANK: the placeholders' bytes are let into the bundle, as if the guard that blanks them were gone
  const out4 = r4.stdout + r4.stderr;
  ok(r4.status !== 0 && /AI placeholder art is in the bundle/.test(out4) && AI_PLACEHOLDERS.every(id => out4.includes(id) || HAND_IDS.some(h => h[0] === id)), 'leak case: the release is refused when an AI placeholder is in the bundle, and names both' + (r4.status === 0 ? ' (it built!)' : ''));
} finally { rmSync(tmp, { recursive: true, force: true }); }
if (fails) { console.log(`FAIL ${fails} check(s)`); process.exit(1); }
