# The early nights (#189 §5): seeded good bot nights.
#   curios   curio choices per run on Monday and Tuesday with a curio on 30%, 50% and 70% of floors
#   skills   Monday's floors 1 to 5 with and without manual skills (NOSKILL=1: the bot never presses one): wipes,
#            depth, seconds per floor
#   lf       the night (and the clock) Light Fingers I and II get bought, in week-long campaigns from Monday
# Run: python3 test/scripts/early.py [curios|skills|lf|all] [seeds=24]
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
WHAT = sys.argv[1] if len(sys.argv) > 1 else 'all'
SEEDS = int(sys.argv[2]) if len(sys.argv) > 2 else 24
def run(seed, env=None, nights=1):
    e = dict(os.environ, SEED=str(seed), NIGHTS=str(nights), **(env or {}))
    out = subprocess.run(['npx', 'tsx', '--import', './test/seed.mjs', 'test/sim.ts', 'good'], capture_output=True, text=True, env=e, cwd='/home/claude/loot-night').stdout
    return [json.loads(l) for l in out.splitlines() if l.startswith('{')]
def many(env=None, nights=1, n=SEEDS):
    with ThreadPoolExecutor(8) as ex: return [r for r in ex.map(lambda s: run(s, env, nights), range(1, n + 1)) if r]
avg = lambda xs: sum(xs) / max(1, len(xs))
if WHAT in ('curios', 'all'):
    print(f'curio choices per run ({SEEDS} seeded nights each)')
    for day, name in ((0, 'Monday'), (1, 'Tuesday')):
        row = []
        for rate in (0.3, 0.5, 0.7):
            rs = [x[-1] for x in many({'DAY': str(day), 'TUNE': json.dumps({'CURIO_FLOOR_CHANCE': rate})})]
            per = avg([sum(r['curioPicks'].values()) / max(1, r['runs']) for r in rs])
            row.append(f"{int(rate * 100)}%: {per:.2f} a run ({avg([sum(r['curioPicks'].values()) for r in rs]):.1f} a night, {avg([r['runs'] for r in rs]):.1f} runs, depth {avg([r['depth'] for r in rs]):.1f})")
        print(f'  {name}: ' + ' | '.join(row))
if WHAT in ('skills', 'all'):
    print(f"Monday's floors 1 to 5 ({SEEDS} seeded nights each)")
    for label, env in (('with skills', {'DAY': '0'}), ('no manual skills', {'DAY': '0', 'NOSKILL': '1'})):
        rs = [x[-1] for x in many(env)]
        secs = {f: avg([s for r in rs for s in r['floorSecs'].get(str(f), [])]) for f in range(1, 6)}
        n_ = {f: sum(len(r['floorSecs'].get(str(f), [])) for r in rs) for f in range(1, 6)}
        wipes = {f: sum(r['wipeAt'].count(f) for r in rs) for f in range(1, 6)}
        print(f"  {label}: wipes {avg([r['wipes'] for r in rs]):.2f}/night, depth {avg([r['depth'] for r in rs]):.2f}, runs {avg([r['runs'] for r in rs]):.1f}")
        print('    ' + ' | '.join(f"floor {f}: {secs[f]:.0f} s ({n_[f]} cleared, {wipes[f]} wipes)" for f in range(1, 6)))
if WHAT in ('lf', 'all'):
    ns = max(8, SEEDS // 2)
    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    for lf, who in (('', 'the usual plan (Souls spread over the four trees, Light Fingers I after skill 2, II after the ultimate)'), ('one', 'a player who saves for Nimble and Light Fingers I first'), ('first', 'a player who saves every Soul for Nimble, Light Fingers I, then II')):
        camps = many({'DAY': '0', 'LF': lf}, nights=7, n=ns)
        print(f'Light Fingers, week-long campaigns from Monday ({len(camps)} seeds), {who}; Souls earned a night: ' + ', '.join(f"{days[k]} {avg([c[k]['soulsIn'] for c in camps if len(c) > k]):.0f}" for k in range(7)))
        for node, label in (('lf1', 'I'), ('lf2', 'II')):
            got = [c[-1]['lfAt'].get(node) for c in camps]; got = [a for a in got if a]
            nights = [int(a.split('@')[0]) for a in got]
            hist = ', '.join(f'{days[d - 1]} {nights.count(d)}' for d in sorted(set(nights)))
            print(f"  Light Fingers {label}: bought in {len(got)} of {len(camps)} weeks" + (f", on average night {avg(nights):.1f} ({hist})" if got else ''))
        print(f"  Sunday: depth {avg([c[-1]['depth'] for c in camps]):.1f}, trees {', '.join(sorted(set(c[-1]['trees'] for c in camps)))[:60]}")
