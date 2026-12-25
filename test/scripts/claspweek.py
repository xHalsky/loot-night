# Friday's clasp (#631): whole seeded weeks with and without it (NOCLASP=1), good and idle: Friday side by side with the rest of the week; Monday to Thursday must be the very same nights. The idle bot is unplugged every Monday and never gets to Friday, so it starts on one.
# python3 test/scripts/claspweek.py [seeds, 12] [bots: good,idle]
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
N = int(sys.argv[1]) if len(sys.argv) > 1 else 12; BOTS = (sys.argv[2] if len(sys.argv) > 2 else 'good,idle').split(',')
def week(a):
    b, s, off = a; e = {**os.environ, 'SEED': str(s), 'NIGHTS': '1' if b == 'idle' else '7', **({'DAY': '4'} if b == 'idle' else {}), **({'NOCLASP': '1'} if off else {})}
    return a, [l for l in subprocess.run(['npx', 'tsx', '--import', './test/seed.mjs', 'test/sim.ts', b], capture_output=True, text=True, env=e).stdout.split('\n') if l.startswith('{')]
with ThreadPoolExecutor(2) as x: R = dict(x.map(week, [(b, s, o) for b in BOTS for s in range(1, N + 1) for o in (True, False)]))
m = lambda v: sum(v) / max(1, len(v))
for b in BOTS:
    if b == 'idle': print(f'\nidle: {N} seeded Fridays')
    same = sum(R[b, s, True][:4] == R[b, s, False][:4] for s in range(1, N + 1)); b == 'idle' or print(f'\n{b}: {N} seeded weeks; Monday to Thursday byte for byte the same in {same}')
    for day in ('Friday',) if b == 'idle' else ('Friday', 'Saturday', 'week'):
        p, q = [[n for s in range(1, N + 1) for n in map(json.loads, R[b, s, o]) if day in (n['day'], 'week')] for o in (True, False)]; print(f'{day}: {len(p)} nights'); print('  ' + '  '.join(f"{k} {m([n[k] or 0 for n in p]):.2f}>{m([n[k] or 0 for n in q]):.2f}" for k in ('visits', 'caught', 'depth', 'wipes', 'mood', 'stars', 'teases', 'realSec')))
