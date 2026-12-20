# test/scripts/bellbythu.py <repo> (#490, #508 follow-up) <tune-json> <label> [seeds]: seeded good bots, Monday to Thursday (NIGHTS=4); per seed the night of the
# Bellringer's (floor 10) first win, the Gaoler's, and the Bellringer fights (wins / tries)
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
repo, tune, label = sys.argv[1], sys.argv[2], sys.argv[3]
seeds = [int(x) for x in (sys.argv[4] if len(sys.argv) > 4 else '1,2,3,4,5,6,7,8,9').split(',')]
def run(s):
    log = f'/tmp/bell_{label}_{s}.jsonl'
    e = dict(os.environ, SEED=str(s), NIGHTS='4', PLOG_OUT=log, **({'TUNE': tune} if tune != '-' else {}))
    out = subprocess.run(['npx', 'tsx', '--import', './test/seed.mjs', 'test/sim.ts', 'good'], cwd=repo, env=e, capture_output=True, text=True).stdout
    ev = [json.loads(l) for l in open(log)] if os.path.exists(log) else []
    first = lambda fl: next((x['n'] for x in ev if x.get('e') == 'boss_end' and x.get('floor') == fl and x.get('res') == 'win'), None)
    bell = [x for x in ev if x.get('e') == 'boss_end' and x.get('floor') == 10]
    return s, first(5), first(10), sum(1 for x in bell if x['res'] == 'win'), len(bell), [x.get('sec') for x in bell]
with ThreadPoolExecutor(2) as ex: res = list(ex.map(run, seeds))
by = sum(1 for r in res if r[2] is not None and r[2] <= 3)
print(label, tune, f'Bellringer by Thursday: {by} of {len(res)}')
for r in res: print('  seed', r[0], 'Gaoler night', r[1], 'Bellringer night', r[2], 'Bell wins/fights', f'{r[3]}/{r[4]}', 'secs', r[5])
