# The massages come back (#624): seeded weeks where the bot lets each one's first n asks run out (RUBSKIP), and the night each was finished. The goal: both once by Sunday.
# python3 test/scripts/rubagain.py [seeds, 12] [skips, 0,1,2]
import json, os, subprocess, sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
N = int(sys.argv[1]) if len(sys.argv) > 1 else 12; SK = (sys.argv[2] if len(sys.argv) > 2 else '0,1,2').split(',')
def week(a):
    s, k = a; o = subprocess.run(['npx', 'tsx', '--import', './test/seed.mjs', 'test/sim.ts', 'good'], capture_output=True, text=True, env={**os.environ, 'SEED': str(s), 'NIGHTS': '7', 'RUBSKIP': k, 'RUBLOG': '1'}).stdout
    W = [json.loads(l) for l in o.split('\n') if l.startswith('{')]; return k, W, W[-1].get('rubs') or {}
D = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
with ThreadPoolExecutor(2) as x: R = list(x.map(week, [(s, k) for k in SK for s in range(1, N + 1)]))
for k in SK:
    q = [(W, r) for j, W, r in R if j == k]; print(f'the first {k} asks ignored, {len(q)} weeks: visits {sum(n["visits"] for W, _ in q for n in W) / max(1, len(q)):.1f} a week, catches {sum(n["caught"] for W, _ in q for n in W)}')
    for s in ('bed', 'bath'): c = Counter(D[r[s]['day'] % 7] if r.get(s, {}).get('done') else 'not finished: ' + r.get(s, {}).get('why', 'never asked') for _, r in q); print(f'  {s}: ' + ', '.join(f'{a} {b}' for a, b in c.most_common()))
