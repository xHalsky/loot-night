// npm test: runs every test/*.ts (the rule tests, no browser), a few at a time, and fails if any test exits nonzero
// or prints a FAIL line. `npm test -- loot tree` runs only the tests whose names contain one of the words.
// The Python scripts (Playwright stills, balance reports) are not part of it: they need a build and Chrome.
import { readdirSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { availableParallelism } from 'node:os';

const only = process.argv.slice(2);
const files = readdirSync('test').filter((f) => f.endsWith('.ts') && (!only.length || only.some((w) => f.includes(w)))).sort();
const tsx = process.platform === 'win32' ? 'node_modules\\.bin\\tsx.cmd' : 'node_modules/.bin/tsx';
const width = Math.max(2, Math.min(8, availableParallelism()));
const results = [];

function run(f) {
  return new Promise((done) => {
    const t0 = Date.now(), p = spawn(tsx, ['test/' + f], { stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, LN_TEST: '1' } });
    let out = '';
    p.stdout.on('data', (d) => (out += d)); p.stderr.on('data', (d) => (out += d));
    p.on('close', (code) => {
      const fails = out.split('\n').filter((l) => /\bFAIL/.test(l));
      const ok = code === 0 && !fails.length;
      results.push({ f, ok, code, fails, out, sec: (Date.now() - t0) / 1000 });
      console.log(`${ok ? 'ok  ' : 'FAIL'} ${f.padEnd(16)} ${((Date.now() - t0) / 1000).toFixed(1).padStart(5)} s${ok ? '' : `  (exit ${code}, ${fails.length} FAIL line${fails.length === 1 ? '' : 's'})`}`);
      done();
    });
  });
}

const queue = [...files];
await Promise.all(Array.from({ length: width }, async () => { while (queue.length) await run(queue.shift()); }));
const bad = results.filter((r) => !r.ok);
for (const r of bad) console.log(`\n---- ${r.f} ----\n${r.out.trim().split('\n').slice(-40).join('\n')}`);
console.log(`\n${results.length - bad.length} of ${results.length} tests passed${bad.length ? `; failed: ${bad.map((r) => r.f).join(', ')}` : ''}`);
process.exit(bad.length ? 1 : 0);
