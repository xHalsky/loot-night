# The Knight's cliff tables (#377: K1, K2, K4; claude/loot-night-knight-cliff.md §R5): bot sets (by default the first #377 pass's: good
# seeds 1 to 12, greedy 1 to 6, no-skill 1 to 8; three nights from Monday; the Knight tracker, KTRACK=1), normal encounters on floors 1 to 10.
#   Cleared after the first fall: of the encounters where a hero fell, how often the party still cleared it (a flee is not a clear).
#   Wipes a night (the sim's own count). K2: of the encounters without Taunt where a hero fell, how often Dutch fell first.
#   Reading time (R5): seconds from the turn (the first Hanging on or fall) to the second hero down; the turns with no second fall.
#   Hanging on: entries, seconds from entering it to being downed or healed out, how it ended.
#   K4: the good bot's flees at the turn, the items and gold left behind, the Deep star a night.
# Usage: python3 test/scripts/kcliff.py [label] ['<TUNE json>'] [--sets good,greedy,noskill] [--seeds noskill=1-24,good=1-12]
#        [--env NOTURNFLEE=1] [--tree <repo dir>] [--json]
# Prints one table; --json writes the raw numbers to /tmp/kcliff_<label>.json. Runs two sims at a time.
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
for part in filter(None, opt('--seeds', '').split(',')):
    b, r = part.split('='); lo, hi = r.split('-'); SEEDS[b] = range(int(lo), int(hi) + 1)
ENV = {'good': {}, 'greedy': {'GREEDY': '1'}, 'noskill': {'NOSKILL': '1'}}
EXTRA = dict(kv.split('=', 1) for kv in filter(None, opt('--env', '').split(',')))

def run(bot, seed):
    env = {**os.environ, 'SEED': str(seed), 'NIGHTS': '3', 'KTRACK': '1', **ENV[bot], **EXTRA}
    if tune: env['TUNE'] = tune
    r = subprocess.run(['npx', 'tsx', '--import', './test/seed.mjs', 'test/sim.ts', 'good'], cwd=tree, env=env, capture_output=True, text=True)
    encs, nights = [], []
    for line in r.stdout.splitlines():
        if line.startswith('{'):
            try: o = json.loads(line)
            except Exception: continue
            encs += o.get('kenc', []); nights.append({'wipes': o.get('wipes', 0), 'turn': o.get('kturn', {}), 'deep': o.get('kdeep', False)})
    return bot, encs, nights

jobs = [(b, s) for b in sets for s in SEEDS[b]]
with ThreadPoolExecutor(2) as ex: res = list(ex.map(lambda j: run(*j), jobs))
by = {b: [] for b in sets}; nights = {b: [] for b in sets}
for b, encs, ns in res: by[b] += [e for e in encs if not e['boss'] and e['floor'] <= 10]; nights[b] += ns

def pct(a, b): return f'{100 * a / b:.0f}%' if b else '-'
def med(xs): xs = sorted(xs); return xs[len(xs) // 2] if xs else None
print(f'## {label}' + (f'  TUNE {tune}' if tune else '') + (f'  env {EXTRA}' if EXTRA else ''))
print('| bot | seeds | nights | encounters | a hero fell | cleared after | wipes a night | K2 Dutch first (no Taunt) | turns | reading time (median) | no 2nd fall | fled |')
print('|---|---|---|---|---|---|---|---|---|---|---|---|')
raw = {}
for b in sets:
    E = by[b]; N = nights[b]; fell = [e for e in E if e['first']]
    cl = sum(e['cleared'] for e in fell)
    nt = [e for e in fell if not e['taunt']]
    turns = [e for e in E if e.get('turn')]; reads = [e['read'] for e in turns if 'read' in e]
    wipes = sum(x['wipes'] for x in N)
    fled = sum(1 for e in E if e.get('fled'))
    md = med(reads)
    print(f"| {b} | {len(SEEDS[b])} | {len(N)} | {len(E)} | {len(fell)} | **{pct(cl, len(fell))}** | {wipes / max(1, len(N)):.2f} | {pct(sum(e['first'] == 'knight' for e in nt), len(nt))} of {len(nt)} | {len(turns)} | {'-' if md is None else f'{md:.1f} s'} | {len(turns) - len(reads)} | {fled} |")
    raw[b] = {'seeds': len(SEEDS[b]), 'nights': len(N), 'enc': len(E), 'fell': len(fell), 'cleared': cl, 'wipes': wipes, 'k2n': len(nt), 'k2': sum(e['first'] == 'knight' for e in nt),
              'turns': len(turns), 'reads': reads, 'fled': fled,
              'turnFlees': sum(x['turn'].get('flees', 0) for x in N), 'leftItems': sum(x['turn'].get('items', 0) for x in N), 'leftGold': sum(x['turn'].get('gold', 0) for x in N),
              'deep': sum(1 for x in N if x['deep'])}
    hang = [x for e in E for x in e.get('hang', [])]
    if hang:
        secs = sorted(x['sec'] for x in hang)
        ends = {k: sum(x['end'] == k for x in hang) for k in ('down', 'healed', 'won', 'wipe')}
        raw[b]['hang'] = {'n': len(hang), 'median': secs[len(secs) // 2], 'mean': sum(secs) / len(secs), **ends}
for b in sets:
    r = raw[b]
    if 'hang' in r:
        h = r['hang']; print(f"- {b}: Hanging on {h['n']} times, {h['mean']:.1f} s on average (median {h['median']:.1f} s); ended: downed {h['down']}, healed out {h['healed']}, fight won {h['won']}, wipe {h['wipe']}")
    if r['turnFlees'] or b == 'good':
        print(f"- {b}: flees at the turn {r['turnFlees']} ({r['turnFlees'] / max(1, r['nights']):.2f} a night), left behind {r['leftItems']} items and {r['leftGold']} gold; Deep star {r['deep']} of {r['nights']} nights")
if '--json' in args: json.dump(raw, open(f'/tmp/kcliff_{label}.json', 'w'))
