# Coming to bed in the week (#626): whole seeded weeks with a bot that goes to bed at the same rung every night (BEDBOT), with and without what it pays (NOBED=1). Visits (the first hour apart), catches, depth, stars, sleep debt.
# python3 test/scripts/bedweek.py [seeds, 12] [bots: bar,1,2,3 (bar: 01:00 every night, as always)] [TUNE json]
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
N = int(sys.argv[1]) if len(sys.argv) > 1 else 12; BOTS = (sys.argv[2] if len(sys.argv) > 2 else 'bar,1,2,3').split(','); TUNE = sys.argv[3] if len(sys.argv) > 3 else ''
AFTER = 'AFTER' in os.environ   # only with the pay: its own table
def week(a):
    b, off, s = a; e = {**os.environ, 'SEED': str(s), 'NIGHTS': '7', 'BEDLOG': '1', **({'BEDBOT': b} if b != 'bar' else {}), **({'NOBED': '1'} if off else {}), **({'TUNE': TUNE} if TUNE and not off else {})}
    return a, [json.loads(l) for l in subprocess.run(['npx', 'tsx', '--import', './test/seed.mjs', 'test/sim.ts', 'good'], capture_output=True, text=True, env=e).stdout.split('\n') if l.startswith('{')]
with ThreadPoolExecutor(2) as x: R = dict(x.map(week, [(b, o, s) for b in BOTS for o in ((False,) if AFTER else (True, False)) for s in range(1, N + 1)]))
m = lambda v: sum(v) / max(1, len(v)); K = ('visits', 'hour1', 'caught', 'wipes', 'depth', 'stars', 'debt', 'mood')
for b in BOTS:
    W = {o: [R[b, o, s] for s in range(1, N + 1)] for o in ((False, False) if AFTER else (True, False))}; W.setdefault(True, W[False]); print(f'\n{ {"bar": "01:00 every night", "1": "in time (rung 1)", "2": "02:00 (rung 2)", "3": "04:00 (rung 3)"}[b] }: {N} weeks, a night, before -> after')
    for k in K: p, q = [m([n[k] or 0 for w in W[o] for n in w]) for o in (True, False)]; print(f'  {k:7} {p:6.2f} -> {q:6.2f}  {(q / p - 1) * 100 if p else 0:+4.0f}%   ' + '  '.join(f"{d} {m([w[i][k] or 0 for w in W[True] if len(w) > i]):.1f}>{m([w[i][k] or 0 for w in W[False] if len(w) > i]):.1f}" for i, d in enumerate(('Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'))))
