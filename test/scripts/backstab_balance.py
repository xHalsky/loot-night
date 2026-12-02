# Backstab's balance check (#228): seeded bot nights (SEED 1..N), with skills and without (NOSKILL=1); prints Monday
# depth, wipes on the boss floor (5), Hixx's share of the party's damage, Backstab's casts, kills and executes per
# fight, and the biggest single hit by source. Run: python3 test/scripts/backstab_balance.py [N=48] [extra env as K=V ...]
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
N = int(sys.argv[1]) if len(sys.argv) > 1 else 48
EXTRA = dict(a.split('=', 1) for a in sys.argv[2:])
def run(seed, noskill):
    env = {**os.environ, 'SEED': str(seed), 'STATS': '1', **EXTRA}
    if noskill: env['NOSKILL'] = '1'
    out = subprocess.run(['npx', 'tsx', '--import', './test/seed.mjs', 'test/sim.ts', 'good'], capture_output=True, text=True, cwd='/home/claude/loot-night', env=env).stdout
    st = next((json.loads(l[6:]) for l in out.splitlines() if l.startswith('STATS ')), None)
    r = next((json.loads(l) for l in out.splitlines() if l.startswith('{')), None)
    return r, st
MODES = [False, True] if EXTRA.pop('ONLY', '') != 'skills' else [False]
for noskill in MODES:
    with ThreadPoolExecutor(8) as ex:
        res = [x for x in ex.map(lambda s: run(s, noskill), range(1, N + 1)) if x[0] and x[1]]
    rs, sts = [r for r, _ in res], [s for _, s in res]
    depth = sum(r['depth'] for r in rs) / len(rs)
    w5 = sum(r.get('wipeAt', []).count(5) for r in rs); wall = sum(len(r.get('wipeAt', [])) for r in rs)
    dmg = {k: sum(s['dmg'][k] for s in sts) for k in sts[0]['dmg']}; tot = sum(dmg.values())
    fights = sum(s['fights'] for s in sts)
    top = {}
    for s in sts:
        for k, v in s['top'].items(): top[k] = max(top.get(k, 0), v)
    tops = sorted(top.items(), key=lambda kv: -kv[1])[:6]
    avgtop = {}
    for s in sts:
        for k, v in s['top'].items(): avgtop.setdefault(k, []).append(v)
    avgtop = sorted(((k, sum(v) / len(v)) for k, v in avgtop.items()), key=lambda kv: -kv[1])[:6]
    print(f"{'NO SKILLS' if noskill else 'skills'} ({len(rs)} seeded Monday nights): depth {depth:.2f} | wipes on floor 5 {w5} (all {wall}) | fights {fights}")
    print('  damage share: ' + ', '.join(f'{k} {v / tot:.0%}' for k, v in dmg.items()))
    if not noskill:
        print(f"  Backstab per fight: casts {sum(s['bsCasts'] for s in sts) / fights:.2f}, kills {sum(s['bsKills'] for s in sts) / fights:.2f}, executes {sum(s['bsExecs'] for s in sts) / fights:.2f}")
    print("  biggest hit, a night's best, averaged: " + ', '.join(f'{k} {v:.0f}' for k, v in avgtop))
