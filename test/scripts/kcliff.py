# The Knight's cliff tables (#377, K1 to K3; claude/loot-night-knight-cliff.md §5): the first #377 pass's bot sets (good seeds 1 to 12,
# greedy 1 to 6, no-skill 1 to 8; three nights from Monday; the Knight tracker, KTRACK=1), normal encounters on floors 1 to 10.
#   K1: of the encounters where a hero fell, how often the party still cleared it; per bot, and per hero who fell first.
#   K2: of the encounters without Taunt where a hero fell, how often Dutch fell first.
#   Hanging on (K2's piece): entries, seconds from entering it to being downed or healed out, how it ended.
#   The lift (K3's piece): lifts, the party cleared after one, the helper's lost seconds.
# Usage: python3 test/scripts/kcliff.py [label] ['<TUNE json>'] [--sets good,greedy,noskill] [--tree <repo dir>]
# Prints one table; --json writes the raw numbers. Runs two sims at a time.
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
args = sys.argv[1:]
label = args[0] if args and not args[0].startswith('--') else 'run'
tune = args[1] if len(args) > 1 and not args[1].startswith('--') else ''
def opt(k, d):
    return args[args.index(k) + 1] if k in args else d
tree = opt('--tree', '.')
sets = opt('--sets', 'good,greedy,noskill').split(',')
SEEDS = {'good': range(1, 13), 'greedy': range(1, 7), 'noskill': range(1, 9)}
ENV = {'good': {}, 'greedy': {'GREEDY': '1'}, 'noskill': {'NOSKILL': '1'}}

def run(bot, seed):
    env = {**os.environ, 'SEED': str(seed), 'NIGHTS': '3', 'KTRACK': '1', **ENV[bot]}
    if tune: env['TUNE'] = tune
    r = subprocess.run(['npx', 'tsx', '--import', './test/seed.mjs', 'test/sim.ts', 'good'], cwd=tree, env=env, capture_output=True, text=True)
    out = []
    for line in r.stdout.splitlines():
        if line.startswith('{'):
            try: out += json.loads(line).get('kenc', [])
            except Exception: pass
    return bot, out

jobs = [(b, s) for b in sets for s in SEEDS[b]]
with ThreadPoolExecutor(2) as ex: res = list(ex.map(lambda j: run(*j), jobs))
by = {b: [] for b in sets}
for b, encs in res: by[b] += [e for e in encs if not e['boss'] and e['floor'] <= 10]

def pct(a, b): return f'{100 * a / b:.0f}%' if b else '-'
HEROES = ['knight', 'rogue', 'mage', 'healer']
print(f'## {label}' + (f'  TUNE {tune}' if tune else ''))
print('| bot | encounters | a hero fell | K1 cleared after | Dutch first | Hixx first | Hudzor first | Arkbishop first | K2 Dutch first (no Taunt) |')
print('|---|---|---|---|---|---|---|---|---|')
raw = {}
for b in sets:
    E = by[b]; fell = [e for e in E if e['first']]
    cl = sum(e['cleared'] for e in fell)
    rows = []
    for h in HEROES:
        f = [e for e in fell if e['first'] == h]; rows.append(f"{pct(sum(e['cleared'] for e in f), len(f))} of {len(f)}")
    nt = [e for e in fell if not e['taunt']]
    k2 = pct(sum(e['first'] == 'knight' for e in nt), len(nt))
    print(f'| {b} | {len(E)} | {len(fell)} | **{pct(cl, len(fell))}** | ' + ' | '.join(rows) + f' | {k2} of {len(nt)} |')
    raw[b] = {'enc': len(E), 'fell': len(fell), 'cleared': cl, 'k2n': len(nt), 'k2': sum(e['first'] == 'knight' for e in nt)}
    hang = [x for e in E for x in e.get('hang', [])]
    if hang:
        secs = sorted(x['sec'] for x in hang)
        ends = {k: sum(x['end'] == k for x in hang) for k in ('down', 'healed', 'won', 'wipe')}
        raw[b]['hang'] = {'n': len(hang), 'median': secs[len(secs) // 2], 'mean': sum(secs) / len(secs), **ends}
    lifts = [x for e in E for x in e.get('lift', [])]
    if lifts:
        done = [x for x in lifts if x['done']]
        raw[b]['lift'] = {'n': len(lifts), 'done': len(done), 'cleared': sum(x['cleared'] for x in done), 'lostSec': sum(x['held'] for x in lifts)}
for b in sets:
    if 'hang' in raw[b]:
        h = raw[b]['hang']; print(f"- {b}: Hanging on {h['n']} times, {h['mean']:.1f} s on average (median {h['median']:.1f} s); ended: downed {h['down']}, healed out {h['healed']}, fight won {h['won']}, wipe {h['wipe']}")
    if 'lift' in raw[b]:
        l = raw[b]['lift']; print(f"- {b}: lifts {l['n']} started, {l['done']} finished; the party cleared after {l['cleared']} of {l['done']}; helper held {l['lostSec']:.0f} s in all")
if '--json' in args: json.dump(raw, open(f'/tmp/kcliff_{label}.json', 'w'))
