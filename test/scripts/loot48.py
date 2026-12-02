# Loot by hand (#189): 48 seeded bot nights (SEED=1..48, good), the numbers the pickup changes: depth, gold, rare+ per
# minute of combat (dropped, and taken into the bag), drops lost (commons and uncommons, rare and up), holds, seconds
# held, legendaries lost, drops skipped at a full bag. Run: python3 test/scripts/loot48.py [nights=48] [day=0]
# (DAY=n plays that night of the week; SIMDIR=/path runs another tree's sim, e.g. a worktree of the build before;
# extra env passes through)
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
N = int(sys.argv[1]) if len(sys.argv) > 1 else 48
DAY = sys.argv[2] if len(sys.argv) > 2 else '0'
DIR = os.environ.get('SIMDIR', '/home/claude/loot-night')
def run(seed):
    env = dict(os.environ, SEED=str(seed), DAY=DAY)
    out = subprocess.run(['npx', 'tsx', '--import', './test/seed.mjs', 'test/sim.ts', 'good'], capture_output=True, text=True, env=env, cwd=DIR).stdout
    return next((json.loads(l) for l in out.splitlines() if l.startswith('{')), None)
with ThreadPoolExecutor(8) as ex:
    rs = [r for r in ex.map(run, range(1, N + 1)) if r]
avg = lambda f: sum(f(r) for r in rs) / len(rs)
mins = lambda r: max(1e-9, r['pace']['combat'] / 60)
g = lambda r, k, d=0: (r.get('loot') or {}).get(k, d)
print(f'{len(rs)} seeded good nights (day {DAY}){" in " + DIR if DIR != "/home/claude/loot-night" else ""}')
print(f"depth {avg(lambda r: r['depth']):.2f} | gold {avg(lambda r: r['gold']):.0f} | rare+ dropped/min {avg(lambda r: r['pace']['rarePlus'] / mins(r)):.2f} | items dropped/min {avg(lambda r: r['pace']['items'] / mins(r)):.2f} | bag at the end {avg(lambda r: r['bag']):.1f} | stars {avg(lambda r: r['stars']):.2f} | wipes {avg(lambda r: r['wipes']):.2f} | runs {avg(lambda r: r['runs']):.1f} | a floor {avg(lambda r: r['pace']['floor']):.1f} s | skipped at a full bag {avg(lambda r: r['skipped']):.1f}/night")
if 'loot' in rs[0]:
    tot = lambda k: sum(g(r, k) for r in rs)
    rp = (tot('pickedHigh') + tot('lostHigh')) or 1   # every rare+ drop (maps and feathers hold like a rare): taken or lost
    print(f"rare+ items taken/min {avg(lambda r: g(r, 'pickedRare') / mins(r)):.2f} | lost commons+uncommons {avg(lambda r: g(r, 'lostLow')):.2f}/night | lost rare+ {avg(lambda r: g(r, 'lostHigh')):.2f}/night ({100 * tot('lostHigh') / rp:.1f}% of the rare+ drops, maps and feathers in) | holds {avg(lambda r: g(r, 'holds')):.2f}/night, {avg(lambda r: g(r, 'heldSec')):.1f} s held | legendaries lost {tot('lostLeg')} of {tot('legs')} | taken {avg(lambda r: g(r, 'picked')):.1f}/night | binned for a rare+ {avg(lambda r: g(r, 'trashedFor')):.1f}/night")
    per = lambda k: avg(lambda r: g(r, k) / max(1, g(r, 'runs')))
    print(f"per run (the overlay): lost {per('lostLow'):.2f} c/u, {per('lostHigh'):.2f} rare+ · holds {per('holds'):.2f}, {per('heldSec'):.1f} s held · legendaries lost {tot('lostLeg')}")
