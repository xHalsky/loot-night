// Placeholder art never ships publicly (#256, 6.3c): the release build is refused while a listed placeholder has no own/ file
// and passes once it has one; a playtest build always builds and says "placeholder art" on the title's version line.
// The builds are real (vite, to a temp folder); LN_ART_ROOT points the own/ check at a temp tree, so nothing in the repo moves.
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, copyFileSync, rmSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PLACEHOLDER_ART, missingOwnArt, versionLine } from '../src/config/placeholders';

let fails = 0;
const ok = (c: boolean, m: string) => { console.log(`${c ? 'ok  ' : 'FAIL'} ${m}`); if (!c) fails++; };

ok(PLACEHOLDER_ART.length > 0, `${PLACEHOLDER_ART.length} placeholder asset(s) listed`);
const LIVE = PLACEHOLDER_ART.filter(a => !a.parked);   // a parked one (the_fall, W7) is not asked for: nothing plays it
ok(PLACEHOLDER_ART.some(a => a.parked) && LIVE.length < PLACEHOLDER_ART.length, 'the_fall is parked (W7): listed, its stand-in kept, not asked for')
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
  ok(LIVE.every(a => out1.includes(a.id) && out1.includes(a.own)) && PLACEHOLDER_ART.filter(a => a.parked).every(a => !out1.includes(a.own)), 'and names each missing asset and the file it needs (not a parked one)');
  for (const a of LIVE) { const f = join(root, a.own); mkdirSync(join(f, '..'), { recursive: true }); copyFileSync(a.placeholder, f); }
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
} finally { rmSync(tmp, { recursive: true, force: true }); }
if (fails) { console.log(`FAIL ${fails} check(s)`); process.exit(1); }
