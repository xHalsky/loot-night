# test/scripts/lfprice.py <repo> (#508) <lf2 cost> [lf1 cost] [plan first|one|''] [seeds]: seeded good bots, Monday to Saturday (NIGHTS=6), LF plan; night each LF node is bought (Mon 1)
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
repo, y = sys.argv[1], int(sys.argv[2]); x = int(sys.argv[3]) if len(sys.argv) > 3 else 45
plan = sys.argv[4] if len(sys.argv) > 4 else 'first'; seeds = [int(s) for s in (sys.argv[5] if len(sys.argv) > 5 else '1,2,3,4,5,6,7,8').split(',')]
def run(s):
    e = dict(os.environ, SEED=str(s), NIGHTS='6', DAY='0', LF=plan, TUNE=json.dumps({'TREE_COST_NODE': {'lf1': x, 'lf2': y}}))
    out = subprocess.run(['npx', 'tsx', '--import', './test/seed.mjs', 'test/sim.ts', 'good'], cwd=repo, env=e, capture_output=True, text=True).stdout
    nights = [json.loads(l) for l in out.splitlines() if l.startswith('{')]
    return nights[-1].get('lfAt', {}) if nights else {}
with ThreadPoolExecutor(2) as ex: res = list(ex.map(run, seeds))
DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
for node in ('lf1', 'lf2'):
    got = [r.get(node) for r in res]; ns = [int(g.split('@')[0]) for g in got if g]
    print(f'lf1={x} lf2={y} plan={plan or "usual"} {node}: {len(ns)} of {len(res)}', sorted(DAYS[k - 1] for k in ns))
