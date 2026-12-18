# Week one's depth (#310): how deep each bot gets night by night, and the night and attempt each boss (floors 5, 10, 15) is first
# met and first killed. A report, no pass/fail; no gameplay or tuning change (the sim prints its extra DEPTH lines only with DEPTH=1).
# #471: also prints what the bot's town routine sold per night (by rarity, upgrades, what stayed in the bag) and the stall check: a night where
# STALL_RUNS (3) banks in a row are at floor 1 or 2 with the bag at bagSize - 2 or more prints STALL (bot, seed, night) and the script exits 1.
# SELLBAG=0 in the environment runs the old bot (a bank sells nothing), for a before/after.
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
    e = dict(os.environ, NIGHTS=str(NIGHTS), DEPTH='1', BANKLOG='1', SEED=str(seed), **env)
    out = subprocess.run(['npx', 'tsx', '--import', './test/seed.mjs', 'test/sim.ts', 'good'], capture_output=True, text=True, env=e, cwd=os.path.dirname(os.path.abspath(__file__)) + '/../..').stdout
    return job, [json.loads(l[6:]) for l in out.splitlines() if l.startswith('DEPTH ')], [json.loads(l[6:]) for l in out.splitlines() if l.startswith('BANKS ')]
jobs = [(n, env, s) for n, env in BOTS for s in SEEDS]
with ThreadPoolExecutor(6) as ex: out = list(ex.map(run, jobs))
res = [(j, d) for j, d, b in out]; bank = {(j[0], j[2]): b for j, d, b in out}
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
# ---- #471: what the town routine sold, and the stall check
RAR = ['common', 'uncommon', 'rare', 'epic', 'legendary']
STALL_RUNS = 3
def stalls(nb):
    # a night's banks in a row at floor 1 or 2 with the bag at bagSize - 2 or more
    run, worst = 0, 0
    for b in nb['banks']:
        run = run + 1 if b['f'] <= 2 and b['bag'] >= nb['bagSize'] - 2 else 0
        worst = max(worst, run)
    return worst
p('\n### What the bot sold and salvaged (items a night, mean over seeds)\n')
p('`bank` = the town routine on a mid-night bank, `city` = between nights. Shards, maps and feathers are never sold or salvaged by the routine (it touches items only): the last columns are what the bag still holds at the night\'s end.\n')
p('| bot | night | banks | sold at banks (c/u/r/e/l) | salvaged | sold between nights (c/u/r/e/l) | upgrades sold | gold from banks | bag left: items / shards / maps / feathers |'); p('|---|---|---|---|---|---|---|---|---|')
for name, _ in BOTS:
    for k in range(NIGHTS):
        bs = [b[k] for (n, e, s_), b in ((j, bank[(j[0], j[2])]) for j, d in res) if n == name and len(b) > k]
        if not bs: continue
        m = lambda f: sum(f(x) for x in bs) / len(bs)
        cell = lambda key, who: '/'.join(f"{m(lambda x: x[who][key].get(r, 0)):.1f}" for r in RAR)
        p(f"| {name} | N{k+1} | {m(lambda x: len(x['banks'])):.1f} | {cell('sell', 'soldBank')} | {cell('salvage', 'soldBank')} | {cell('sell', 'soldCity')} (+ salvaged {cell('salvage', 'soldCity')}) | {m(lambda x: x['soldBank']['upgrades'] + x['soldCity']['upgrades']):.1f} | {m(lambda x: x['soldBank']['gold']):.0f} | {m(lambda x: x['bagEnd']['items']):.1f} / {m(lambda x: x['bagEnd']['shards']):.1f} / {m(lambda x: x['bagEnd']['maps']):.1f} / {m(lambda x: x['bagEnd']['feathers']):.1f} |")
bad = []
for (name, env, seed), nights in res:
    for nb in bank[(name, seed)]:
        w = stalls(nb)
        if w >= STALL_RUNS: bad.append(f"STALL bot {name} seed {seed} night {nb['night']}: {w} banks in a row at floor 1 or 2 with the bag at {nb['bagSize'] - 2} or more of {nb['bagSize']}")
p('')
for b in bad: p(b)
p(f'stall check (>= {STALL_RUNS} banks in a row at floor 1 or 2 with the bag at bagSize - 2 or more): ' + (f'{len(bad)} STALL' if bad else 'none, 0 STALL'))
if OUT: open(OUT, 'w').write('\n'.join(L) + '\n')
sys.exit(1 if bad else 0)
