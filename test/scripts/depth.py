# Week one's depth (#310): how deep each bot gets night by night, and the night and attempt each boss (floors 5, 10, 15) is first
# met and first killed. A report, no pass/fail; no gameplay or tuning change (the sim prints its extra DEPTH lines only with DEPTH=1).
# Run: python3 test/scripts/depth.py [nights=7] [seeds=1,2,3] [--out file.md]
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
args = [a for a in sys.argv[1:] if not a.startswith('--')]
NIGHTS = int(args[0]) if args else 7
SEEDS = [int(x) for x in (args[1] if len(args) > 1 else '1,2,3').split(',')]
OUT = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else None
BOTS = [('good', {}), ('distracted', {'DISTRACT': '0.4'})]   # the distracted bot is the scoreboard's (test/targets.py): a third of the night in Excel
BOSSES = ['5', '10', '15']
def run(job):
    name, env, seed = job
    e = dict(os.environ, NIGHTS=str(NIGHTS), DEPTH='1', SEED=str(seed), **env)
    out = subprocess.run(['npx', 'tsx', '--import', './test/seed.mjs', 'test/sim.ts', 'good'], capture_output=True, text=True, env=e, cwd=os.path.dirname(os.path.abspath(__file__)) + '/../..').stdout
    return job, [json.loads(l[6:]) for l in out.splitlines() if l.startswith('DEPTH ')]
jobs = [(n, env, s) for n, env in BOTS for s in SEEDS]
with ThreadPoolExecutor(6) as ex: res = list(ex.map(run, jobs))
L = []
def p(s=''): L.append(s); print(s)
p(f'## Week one depth: {NIGHTS} nights, bots good and distracted, seeds {SEEDS}\n')
p('Deepest floor reached that night / best checkpoint at its end (the floor a run can start at).\n')
p('| bot | seed | ' + ' | '.join(f'N{k}' for k in range(1, NIGHTS + 1)) + ' |'); p('|---|---|' + '---|' * NIGHTS)
for (name, env, seed), nights in res:
    p(f'| {name} | {seed} | ' + ' | '.join(f"{n['depth']} / {n['ckpt']}" for n in nights) + ' |')
p('\nAverage over seeds (deepest floor that night / checkpoint):\n')
p('| bot | ' + ' | '.join(f'N{k}' for k in range(1, NIGHTS + 1)) + ' |'); p('|---|' + '---|' * NIGHTS)
for name, _ in BOTS:
    rs = [nights for (n, e, s), nights in res if n == name]
    cells = []
    for k in range(NIGHTS):
        ns = [r[k] for r in rs if len(r) > k]
        cells.append(f"{sum(x['depth'] for x in ns) / len(ns):.1f} / {sum(x['ckpt'] for x in ns) / len(ns):.1f}" if ns else '-')
    p(f'| {name} | ' + ' | '.join(cells) + ' |')
p('\nBosses: first met and first killed, as night.attempt (attempts count the boss fights on that floor; "-" = not by the end of the week).\n')
p('| bot | seed | ' + ' | '.join(f'floor {b} met | floor {b} killed' for b in BOSSES) + ' |'); p('|---|---|' + '---|---|' * len(BOSSES))
for (name, env, seed), nights in res:
    last = nights[-1]['bosses'] if nights else {}
    cells = []
    for b in BOSSES:
        x = last.get(b, {})
        cells += [('%d.%d' % tuple(x['met'])) if x.get('met') else '-', ('%d.%d' % tuple(x['killed'])) if x.get('killed') else '-']
    p(f'| {name} | {seed} | ' + ' | '.join(cells) + ' |')
p('\nEnd of week: bosses killed by bot (of the seeds run):\n')
for name, _ in BOTS:
    rs = [nights[-1]['bosses'] for (n, e, s), nights in res if n == name and nights]
    p(f'- {name}: ' + ', '.join(f"floor {b}: {sum(1 for x in rs if x.get(b, {}).get('killed'))}/{len(rs)}" for b in BOSSES))
if OUT: open(OUT, 'w').write('\n'.join(L) + '\n')
