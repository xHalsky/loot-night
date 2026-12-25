# The towel scene in the weekend (#630): whole seeded weeks with and without it (NOTOWEL=1), Saturday and Sunday side by side: visits, catches, wipes, depth, stars, Mood, the seconds away from the raid, and when it came.
# python3 test/scripts/towelweek.py [seeds, 12] [skips, 0: how many of each massage's asks the bot ignores] [twice or give: how he plays the towel]
import json, os, subprocess, sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
N = int(sys.argv[1]) if len(sys.argv) > 1 else 12; SKIP = sys.argv[2] if len(sys.argv) > 2 else '0'; HOW = sys.argv[3] if len(sys.argv) > 3 else 'twice'
def week(a):
    s, off = a; e = {**os.environ, 'SEED': str(s), 'NIGHTS': '7', 'TOWELLOG': '1', 'TOWELBOT': HOW, **({'NOTOWEL': '1'} if off else {}), **({'RUBSKIP': SKIP} if SKIP != '0' else {})}
    return off, [json.loads(l) for l in subprocess.run(['npx', 'tsx', '--import', './test/seed.mjs', 'test/sim.ts', 'good'], capture_output=True, text=True, env=e).stdout.split('\n') if l.startswith('{')]
with ThreadPoolExecutor(2) as x: R = list(x.map(week, [(s, o) for s in range(1, N + 1) for o in (True, False)]))
m = lambda v: sum(v) / max(1, len(v)); hm = lambda c: f'{int(c) // 60 % 24}:{int(c) % 60:02d}'
print(f'{N} seeded weeks, the good bot, {SKIP} massage asks ignored, the towel: {HOW}')
for day in ('Saturday', 'Sunday', 'week'):
    b, a = [[n for off, W in R if off == o for n in W if day in (n['day'], 'week')] for o in (True, False)]; came = [n['towelAt'] for n in a if n['towels']]; print(f"{day}: {len(b)} nights; the scene on {len(came)}" + (f", between {hm(min(came))} and {hm(max(came))}" if came else '') + f"; the towel as built {sum(n['asks'].get('towel', 0) for n in b)} before, {sum(n['asks'].get('towel', 0) for n in a)} after")
    for k in ('visits', 'caught', 'wipes', 'depth', 'stars', 'mood', 'awaySec', 'realSec', 'gwEnd'): p, q = m([n[k] or 0 for n in b]), m([n[k] or 0 for n in a]); print(f'  {k:8} {p:8.2f} -> {q:8.2f}   {(q / p - 1) * 100 if p else 0:+.0f}%')
W = [w for off, w in R if not off]; print('a week: the scene came', dict(Counter(sum(n['towels'] for n in w) for w in W)), 'times')
