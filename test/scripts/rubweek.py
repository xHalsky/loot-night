# The massage and the wine in the week (#623): whole seeded weeks with and without them (NORUB=1), Tuesday and Saturday side by side: visits, catches, wipes, depth, Mood, how often each came.
# python3 test/scripts/rubweek.py [seeds, 24] [bot: good or distracted] [RUB_SEEK, 10: how long the bot looks for a sore spot]
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
N = int(sys.argv[1]) if len(sys.argv) > 1 else 24; BOT = sys.argv[2] if len(sys.argv) > 2 else 'good'; SEEK = sys.argv[3] if len(sys.argv) > 3 else '10'
def week(a):
    seed, off = a; e = {**os.environ, 'SEED': str(seed), 'NIGHTS': '7', 'RUB_SEEK': SEEK, **({'NORUB': '1'} if off else {}), **({'DISTRACT': '0.4'} if BOT == 'distracted' else {})}
    return seed, off, [json.loads(l) for l in subprocess.run(['npx', 'tsx', '--import', './test/seed.mjs', 'test/sim.ts', 'good'], capture_output=True, text=True, env=e).stdout.split('\n') if l.startswith('{')]
with ThreadPoolExecutor(2) as x: R = list(x.map(week, [(s, o) for s in range(1, N + 1) for o in (True, False)]))
m = lambda v: sum(v) / max(1, len(v))
print(f'{N} seeded weeks, the {BOT} bot, {SEEK} s to find a sore spot')
for day, ask in (('Tuesday', 'feet'), ('Saturday', 'wineRub'), ('week', None)):
    T = {o: [n for _, off, W in R if off == o for n in W if day in (n['day'], 'week')] for o in (True, False)}; b, a = T[True], T[False]
    came = f", she asked on {sum(1 for n in a if n['asks'].get(ask))} of {len(a)} (baths {sum(n['baths'] for n in a)})" if ask else ''; print(f'{day}: {len(b)} nights before, {len(a)} after{came}')
    for k in ('visits', 'caught', 'wipes', 'depth', 'mood', 'realSec', 'demands', 'q4', 'gold'): p, q = m([n[k] or 0 for n in b]), m([n[k] or 0 for n in a]); print(f'  {k:8} {p:8.2f} -> {q:8.2f}   {(q / p - 1) * 100 if p else 0:+.0f}%')
