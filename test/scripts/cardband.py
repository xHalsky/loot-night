#!/usr/bin/env python3
"""RP8, the cards' balance band (docs/design/run-picks.md §5b): each card forced alone (test/sim.ts FORCE_CARD) against the same runs
with no card (FORCE_CARD=none). The good bot, seeds 1 to 6, Monday to Thursday; the measures are Tuesday to Thursday (the bar's nights).

    python3 test/scripts/cardband.py                  # every card (about 40 minutes on two cores)
    python3 test/scripts/cardband.py sunder,deepCut   # some cards (the baseline is reused if it is there)
    python3 test/scripts/cardband.py --reuse          # the table again from the last runs' files
    SEEDS=1-12 python3 test/scripts/cardband.py ...   # more seeds

Each card is read on its own measure: clear (seconds a fight, down), taken (damage the party took a fight, down), healed (HP back a
fight, up), items, rare (rare or better), sets (set pieces) or gold (gold dropped), per run (up). A normal card must move it 8 to 20%,
a loud card 15 to 40%. Every measure is printed for every card; the band is checked on its own."""
import json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = '/tmp/lootnight-cardband'
A = [a for a in sys.argv[1:] if not a.startswith('--')]
REUSE = '--reuse' in sys.argv
s0, s1 = (os.environ.get('SEEDS', '1-6').split('-') + ['6'])[:2]
SEEDS = list(range(int(s0), int(s1) + 1))
EXTRA = os.environ.get('BAND_ENV', '')   # e.g. BAND_ENV="TREE_PLUS=mage:r1b" for a partner run
TAG = os.environ.get('BAND_TAG', '')

MEASURE = {
    'shieldThrow': 'clear', 'ironVow': 'taken', 'toTheLast': 'healed', 'markedForDeath': 'clear', 'blindPanic': 'taken', 'longCon': 'items',
    'chainFire': 'clear', 'hardFreeze': 'taken', 'afterglow': 'clear', 'overflow': 'taken', 'judgment': 'healed', 'dawnbreak': 'taken',
    'eliteBlood': 'items', 'tally': 'items', 'goblinsScent': 'items', 'setHunter': 'sets',
    'reliquary': 'items', 'raidCall': 'clear', 'bloodFrenzy': 'clear', 'jackpot': 'items',
    'turnkeysChain': 'clear', 'cellKey': 'items', 'gaolBell': 'items', 'toll': 'taken', 'hollowBones': 'clear', 'greatBell': 'items',
    'brand': 'healed', 'confession': 'clear', 'pyre': 'clear',
    'measuredBlows': 'clear', 'rallyCry': 'healed', 'sunder': 'clear', 'deepCut': 'clear', 'coldBolt': 'clear', 'kindling': 'clear',
    'twoHands': 'healed', 'quickening': 'clear', 'deepPockets': 'items', 'gildedFloors': 'gold',
}
LOUD = {'reliquary', 'raidCall', 'bloodFrenzy', 'jackpot', 'gaolBell', 'greatBell', 'pyre'}
CARDS = A[0].split(',') if A else list(MEASURE)

def run(card, seed):
    f = f'{OUT}/{TAG}{card}_{seed}.jsonl'
    if REUSE or (card == 'none' and os.path.exists(f) and not os.environ.get('FRESH')):
        return f
    env = dict(os.environ, FORCE_CARD=card, NIGHTS='4', SEED=str(seed))
    for kv in EXTRA.split():
        k, v = kv.split('=', 1); env[k] = v
    out = subprocess.run(['npx', 'tsx', '--import', './test/seed.mjs', 'test/sim.ts', 'good'], cwd=ROOT, env=env, capture_output=True, text=True)
    with open(f, 'w') as w:
        w.write('\n'.join(l for l in out.stdout.splitlines() if l.startswith('{')))
    return f

def read(card):
    t = dict(fights=0, sec=0.0, taken=0.0, healed=0.0, items=0, rare=0, sets=0, gold=0, runs=0, floors=0, depth=0)
    for s in SEEDS:
        for l in open(f'{OUT}/{TAG}{card}_{s}.jsonl'):
            d = json.loads(l)
            if d['night'] < 2: continue
            p, b = d['pace'], d.get('band', {})
            t['fights'] += p['encounters']; t['sec'] += p['encounterSum']; t['items'] += p['items']; t['rare'] += p['rarePlus']
            t['runs'] += p['runs']; t['floors'] += p['floors']; t['depth'] += d['depth']
            t['taken'] += b.get('taken', 0); t['healed'] += b.get('healed', 0); t['sets'] += b.get('sets', 0); t['gold'] += b.get('gold', 0)
    f, r = max(1, t['fights']), max(1, t['runs'])
    return {'clear': t['sec'] / f, 'taken': t['taken'] / f, 'healed': t['healed'] / f, 'items': t['items'] / r, 'rare': t['rare'] / r,
            'sets': t['sets'] / r, 'gold': t['gold'] / r, 'runs': t['runs'], 'fights': t['fights'], 'depth': t['depth'] / len(SEEDS)}

def gain(m, base, card):   # the share the card moved its measure, the better way positive
    b, c = base[m], card[m]
    if not b: return 0.0
    return (b - c) / b if m in ('clear', 'taken') else (c - b) / b

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    todo = [('none', s) for s in SEEDS] + [(c, s) for c in CARDS for s in SEEDS]
    with ThreadPoolExecutor(2) as ex:
        list(ex.map(lambda cs: run(*cs), todo))
    base = read('none')
    rows = []
    print(f"seeds {SEEDS[0]}-{SEEDS[-1]}, Tuesday to Thursday. none: {base['fights']} fights, {base['runs']} runs, clear {base['clear']:.2f} s, taken {base['taken']:.1f}, healed {base['healed']:.1f}, items {base['items']:.2f}, rare {base['rare']:.2f}, sets {base['sets']:.3f}, gold {base['gold']:.0f} a run, depth {base['depth']:.1f}")
    print(f"{'card':16} {'measure':7} {'gain':>7}  band     clear  taken healed  items   rare   gold  depth")
    for c in CARDS:
        d = read(c); m = MEASURE[c]; g = gain(m, base, d); lo, hi = (0.15, 0.40) if c in LOUD else (0.08, 0.20)
        ok = 'IN' if lo <= g <= hi else ('LOW' if g < lo else 'HIGH')
        row = {'card': c, 'measure': m, 'gain': g, 'band': ok, 'loud': c in LOUD, **{k: gain(k, base, d) for k in ('clear', 'taken', 'healed', 'items', 'rare', 'gold')}, 'depth': d['depth'] - base['depth']}
        rows.append(row)
        print(f"{c:16} {m:7} {g*100:+6.1f}%  {ok:5} " + ' '.join(f"{row[k]*100:+6.1f}" for k in ('clear', 'taken', 'healed', 'items', 'rare', 'gold')) + f" {row['depth']:+5.1f}")
    json.dump({'base': base, 'rows': rows, 'seeds': SEEDS}, open(f'{OUT}/{TAG}table.json', 'w'), indent=1)
