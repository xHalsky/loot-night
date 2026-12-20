#!/usr/bin/env python3
"""The balance scoreboard (#276): every measurable target of docs/design/balance-targets.md section 2, run by the headless bots,
with its value, the target and PASS / FAIL. The numbers serve the targets: tune, run this, read what moved.

    python3 test/targets.py                    # the full board (about 8 to 12 min on two cores)
    python3 test/targets.py --quick            # 2 bots of each kind, 4 nights: a few minutes, rough
    python3 test/targets.py --reuse            # read the last run's files again (no sims): after a script change
    python3 test/targets.py --save test/baselines/targets-0.187.0.json     # keep the result
    python3 test/targets.py --vs test/baselines/targets-0.187.0.json       # print "was" next to each row
    python3 test/targets.py --only B,C         # only the sections / ids named (still runs every bot)
    python3 test/targets.py --kinds good,dawn --only A   # run only those bots (a quick look at one section)

The bots (test/sim.ts): `good` is the careful expert, `distracted` the same player tabbed out to Excel about 30% of the time
(DISTRACT=0.4 asks for a third of the time, bouts of 8 to 20 s), `greedy` never banks by choice, `idle` never hides, `dawn` stays to 06:00 on Tuesday, and
the `q4bot` (about 80 s of Excel a night in 6 s visits, a click a second: the Q4 handoff's model, for B8 to B10), and the `probe` nights (alone: no hands, k floors below the record; dmg: manual / nothing / autocast only) are C9 and C10.
Each bot also writes the playtest log (PLOG_OUT), so the events are the same names as the playtest's (section 3).
A target marked n/a is measured by the playtest log or a person, not by a bot (the reason is printed).
"Pass" for "about X" is X within 15% (10% where noted); a range is the range."""
import json, os, subprocess, sys, statistics as st, time
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = '/tmp/lootnight-targets'
A = sys.argv[1:]
def opt(name, default=None):
    return A[A.index(name) + 1] if name in A else default
QUICK = '--quick' in A
N_GOOD, N_DIS, N_IDLE, N_GREEDY, N_DAWN, N_PROBE, N_Q4 = (2, 2, 2, 2, 1, 2, 1) if QUICK else (6, 6, 3, 4, 3, 4, 3)
N_GOOD = int(os.environ.get('N_GOOD', N_GOOD))   # N_GOOD=16: a steadier read of C1, C8, D1, D2 (six bots swing 20% between runs)
N_Q4 = int(os.environ.get('N_Q4', N_Q4))   # N_Q4=8: more q4bots when tuning B8 to B10 (one lucky golden cell moves a night's pay)
NIGHTS = 4 if QUICK else 7
N_NOCARDS = int(os.environ.get('N_NOCARDS', 2 if QUICK else 4))
PROBE_LIST = 'alone:0,alone:3,alone:5,alone:boss,dmg:M,dmg:N,dmg:A,dmg:A,dmg:N,dmg:M'

# ---------------------------------------------------------------- the runs
def jobs():
    js = []
    for i in range(N_GOOD): js.append(('good', i, {'NIGHTS': NIGHTS}, ['good']))
    for i in range(N_DIS): js.append(('distracted', i, {'NIGHTS': NIGHTS, 'DISTRACT': '0.4'}, ['good']))
    for i in range(N_GREEDY): js.append(('greedy', i, {'NIGHTS': NIGHTS, 'GREEDY': '1'}, ['good']))
    for i in range(N_Q4): js.append(('q4bot', i, {'NIGHTS': NIGHTS, 'DISTRACT': '0.27', 'DISTRACT_BOUT': '6'}, ['good']))
    for i in range(N_IDLE): js.append(('idle', i, {'NIGHTS': 4}, ['idle']))
    for i in range(N_NOCARDS): js.append(('nocards', i, {'NIGHTS': NIGHTS, 'NOCARDS': '1'}, ['good']))   # run picks' R3: the good bot without the cards
    for i in range(N_DAWN): js.append(('dawn', i, {'NIGHTS': 1, 'DAY': '1'}, ['good', '1800']))
    for i in range(N_PROBE): js.append(('probe', i, {'PROBES': PROBE_LIST, 'PROBE_FROM': '4'}, ['good']))
    return js

def run_job(j):
    kind, i, env, args = j
    base = f'{OUT}/{kind}_{i}'
    if '--reuse' in A and os.path.exists(base + '.out'): return j
    e = dict(os.environ, SEED=str(i + 1), PLOG_OUT=base + '.jsonl', BANKLOG='1', **{k: str(v) for k, v in env.items()})   # BANKLOG: the sim's BANKS lines, for the stall check (#471)
    r = subprocess.run(['npx', 'tsx', 'test/sim.ts', *args], capture_output=True, text=True, env=e, cwd=ROOT)
    open(base + '.out', 'w').write(r.stdout)
    if r.returncode: open(base + '.err', 'w').write(r.stderr[-2000:])
    return j

t0 = time.time()
os.makedirs(OUT, exist_ok=True)
J = jobs()
if opt('--kinds'): J = [j for j in J if j[0] in opt('--kinds').split(',')]   # run only these bots (rows that need the others read n/a or FAIL: use with --only)
if '--reuse' not in A:
    for f in os.listdir(OUT): os.remove(f'{OUT}/{f}')
print(f'running {len(J)} bots ({N_GOOD} good, {N_DIS} distracted, {N_GREEDY} greedy, {N_IDLE} idle, {N_DAWN} dawn, {N_PROBE} probe, {N_Q4} q4bot) on {os.cpu_count()} cores...', file=sys.stderr)
with ThreadPoolExecutor(max(1, os.cpu_count() or 2)) as ex: list(ex.map(run_job, J))

def load(kind, i):
    base = f'{OUT}/{kind}_{i}'
    if not os.path.exists(base + '.out'): return None
    sums = [json.loads(l) for l in open(base + '.out') if l.startswith('{')]
    ev = [json.loads(l) for l in open(base + '.jsonl') if l.strip()] if os.path.exists(base + '.jsonl') else []
    nights, cur = [], None
    for l in ev:   # the log is one stream; each night starts at its 'night' line
        if l['e'] == 'night': cur = {'d': l['n'], 'ev': []}; nights.append(cur)
        if cur is not None: cur['ev'].append(l)
    out = []
    for k, s in enumerate(sums):
        n = nights[k] if k < len(nights) else {'d': k, 'ev': []}
        out.append({'s': s, 'ev': n['ev'], 'd': n['d'], 'k': k})
    return out
RUNS = {kind: [r for r in (load(kind, i) for i in range(n)) if r] for kind, n in
        [('good', N_GOOD), ('distracted', N_DIS), ('greedy', N_GREEDY), ('idle', N_IDLE), ('dawn', N_DAWN), ('probe', N_PROBE), ('q4bot', N_Q4), ('nocards', N_NOCARDS)]}
for kind, rs in RUNS.items():
    if not rs: print(f'WARNING: no output from the {kind} bots (see {OUT}/*.err)', file=sys.stderr)
CONST = json.loads(subprocess.run(['npx', 'tsx', 'test/scripts/targets_consts.ts'], capture_output=True, text=True, cwd=ROOT).stdout.strip().splitlines()[-1])

# ---------------------------------------------------------------- helpers
DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
def flat(kind): return [n for r in RUNS[kind] for n in r]
def ev(n, e, **kw): return [l for l in n['ev'] if l['e'] == e and all(l.get(k) == v for k, v in kw.items())]
def med(xs): xs = [x for x in xs if x is not None]; return st.median(xs) if xs else None
def mean(xs): xs = [x for x in xs if x is not None]; return sum(xs) / len(xs) if xs else None
def by_day(kind, f):
    d = {}
    for n in flat(kind):
        v = f(n)
        if v is not None: d.setdefault(n['d'], []).append(v)
    return d
def per_day(kind, f, agg=med): return {k: agg(v) for k, v in sorted(by_day(kind, f).items())}
def fmt(x, nd=1):
    if x is None: return '-'
    return f'{x:.{nd}f}'.rstrip('0').rstrip('.') if nd else str(round(x))
def daytab(d, nd=0): return ' '.join(f'{DAYS[k]} {fmt(v, nd)}' for k, v in d.items() if k < 7)
def within(x, lo, hi): return x is not None and lo <= x <= hi
def about(x, target, tol=0.15): return within(x, target * (1 - tol), target * (1 + tol))
ROWS = []
def row(id, name, target, value, ok, detail=None):
    ROWS.append({'id': id, 'name': name, 'target': target, 'value': value, 'status': 'n/a' if ok is None else 'info' if ok == 'info' else 'PASS' if ok else 'FAIL', 'detail': detail or []})
def na(id, name, target, why): row(id, name, target, why, None)

# ---------------------------------------------------------------- A. the night and the week
sec = [n['s']['realSec'] for n in flat('good') if n['s']['ending'] == 'sleep' and n['s']['endClock'] >= 1500]
row('A1', 'A night to 01:00 (real time)', 'about 8 min (408 to 552 s)', f'median {fmt(med(sec), 0)} s ({fmt((med(sec) or 0) / 60)} min)', about(med(sec), 480),
    ['by night: ' + daytab(per_day('good', lambda n: n['s']['realSec'] if n['s']['ending'] == 'sleep' else None))])
dawn = [n['s']['realSec'] for n in flat('dawn')]
row('A2', 'Stay to dawn, from Tuesday', 'about 18 min (16.2 to 19.8)', f'median {fmt((med(dawn) or 0) / 60)} min (ends: {", ".join(n["s"]["ending"] for n in flat("dawn"))})', about(med(dawn), 1080, 0.10))
na('A3', 'Week one for a new player', '60 to 90 min', 'playtest log (night_end seconds summed per player)')
fk = [n['s'].get('firstKill') for n in flat('good') if n['s'].get('firstKill')]
row('A4', 'First kill after Let\'s go', '10 s or less', f'median {fmt(med(fk))} s, worst {fmt(max(fk) if fk else None)} s', med(fk) is not None and med(fk) <= 10)

def max_gap(n):
    # the longest stretch inside a run with no reward (drop, gold, Souls, goodwill) and no demand (a visit, a boss, a catch, a wipe)
    pts, worst, inrun, last = ('drop', 'earn', 'legend', 'visit', 'catch', 'boss', 'boss_end', 'down', 'wipe'), 0, False, 0
    for l in n['ev']:
        if l['e'] == 'run': inrun, last = True, l['s']
        elif l['e'] == 'run_end':
            if inrun: worst = max(worst, l['s'] - last)
            inrun = False
        elif inrun and l['e'] in pts: worst = max(worst, l['s'] - last); last = l['s']
    return worst
gaps = [max_gap(n) for n in flat('good') if n['ev']]
row('A5', 'Longest stretch with no reward and no demand', '45 s or less', f'median {fmt(med(gaps))} s, worst {fmt(max(gaps) if gaps else None)} s (in a run; the phone and the dog are not in the log)',
    bool(gaps) and max(gaps) <= 45, [f'nights over 45 s: {sum(g > 45 for g in gaps)} of {len(gaps)} (a stall of 200 s or more is a bot stuck on a visit, see the report)'])

# ---------------------------------------------------------------- B. the economy
def souls(n): return sum(l['amt'] for l in ev(n, 'earn', cur='souls'))
sd = per_day('good', souls)
week = [sum(souls(n) for n in r) for r in RUNS['good'] if len(r) >= 7]
row('B1', 'Souls a night', '200 to 350 a night; about 2,050 by Sunday', f'median per night {fmt(med(list(sd.values())), 0)}; by Sunday {fmt(med(week), 0) if week else "(needs 7 nights)"}',
    bool(sd) and all(within(v, 200, 350) for v in sd.values()) and (not week or about(med(week), 2050)), ['by night: ' + daytab(sd)])
def nodes_per_run(n):
    if n['k'] != 1: return None   # #490 (Paweł, 2026-12-20): the tree is off on Monday, so B2 reads Tuesday, the tree's first night
    runs = len(ev(n, 'run')); b = len([l for l in ev(n, 'spend', cur='souls') if str(l['what']).startswith('node:')])
    return b / runs if runs else None
npr = [nodes_per_run(n) for n in flat('good')]
row('B2', 'Tree nodes on Tuesday (the tree\'s first night)', '1 to 2 per run', f'median {fmt(med(npr), 2)} per run', within(med(npr), 1, 2))
def ult_nights(r):
    out = []
    for n in r:
        for l in ev(n, 'spend', cur='souls'):
            if str(l['what']).endswith(':ult'): out.append(n['d'] + 1)
    return out
firsts = [min(u) for u in (ult_nights(r) for r in RUNS['good']) if u]
alls = [len(ult_nights(r)) for r in RUNS['good'] if len(r) >= 7]
row('B3', 'Ultimates', 'the first on night 3 or 4; all four by Sunday', f'first on night {fmt(med(firsts))} (median of {len(firsts)} bots that bought one); four by Sunday: {sum(a >= 4 for a in alls)} of {len(alls)} bots',
    within(med(firsts), 3, 4) and bool(alls) and all(a >= 4 for a in alls))
nights_to_buy = CONST['treeTotal'] / max(1, med(list(sd.values())) or 1)
row('B4', 'All four trees bought out', 'about two weeks (10.5 to 17.5 nights)', f'{CONST["treeTotal"]} Souls in {CONST["treeNodes"]} nodes = {fmt(nights_to_buy)} nights at the measured Souls a night', within(nights_to_buy, 10.5, 17.5))

def gold_nights(r): return [n['s'] for n in r if n['k'] >= 1]
streaks = []
for r in RUNS['good']:
    cur = mx = 0
    for n in r[1:]:
        cur = cur + 1 if not n['s']['built'] else 0; mx = max(mx, cur)
    streaks.append(mx)
row('B5', 'Gold: the next useful buy', 'within one night; never more than 1.5 nights of saving', f'longest run of nights with no build: {max(streaks) if streaks else "-"} (per bot: {streaks})', bool(streaks) and max(streaks) <= 1)
hoard = []
for n in flat('good'):
    s = n['s']
    if len(s.get('next2', [])) >= 1: hoard.append(s['gold'] < sum(s['next2']))
row('B6', 'Gold left unspent at a night\'s end', 'less than the next two buys', f'under the next two buys on {sum(hoard)} of {len(hoard)} nights', bool(hoard) and sum(hoard) / len(hoard) >= 0.8)
bn = {d: mean(v) for d, v in by_day('good', lambda n: len(n['s']['built']) if n['k'] >= 1 else None).items()}
share = [len(n['s']['built']) >= 1 for n in flat('good') if 1 <= n['k'] <= 4]
row('B7', 'Buildings', 'one build or upgrade a night through Thursday', f'builds a night, nights 2 to 5: {daytab({k: v for k, v in bn.items() if k <= 4}, 1)}; at least one on {sum(share)} of {len(share)} nights',
    bool(share) and sum(share) / len(share) >= 0.8 and all(within(v, 0.8, 1.5) for k, v in bn.items() if k <= 4))
acts = [int(p.split(':')[1]) for n in flat('q4bot') if n['k'] == 0 for p in n['s'].get('promoAt', [])[:1]]
row('B8', 'Q4: the first promotion', 'after about 30 s of clicking (24 to 36)', f'median {fmt(med(acts), 0)} actions (a second each) in the q4bot\'s Monday ({len(acts)} of {len(RUNS["q4bot"])} bots got one)', within(med(acts), 24, 36))
promos = [len(n['s'].get('promoAt', [])) for n in flat('q4bot')]
row('B9', 'Q4: promotions', 'about one a night (0.7 to 1.3)', f'{fmt(mean(promos), 2)} a night', within(mean(promos), 0.7, 1.3), ['by night: ' + daytab(per_day('q4bot', lambda n: len(n['s'].get('promoAt', [])), mean), 1), 'the careful bot hides in Excel only during visits: ' + fmt(mean([len(n['s'].get('promoAt', [])) for n in flat('good')]), 2) + ' promotions a night'])

def cash(n): return sum(l['amt'] for l in ev(n, 'earn', cur='cash'))
cum = {}
for r in RUNS['q4bot']:
    tot = 0
    for n in r:
        tot += cash(n); cum.setdefault(n['k'], []).append(tot)
cm = {k: med(v) for k, v in cum.items()}
def night_reaching(price): return next((k + 1 for k in sorted(cm) if cm[k] >= price), None)
shop = CONST['shop']; durable = ['flowers', 'fluffy', 'knee', 'fury', 'pjset', 'cathoodie', 'mirror', 'keys', 'fridge', 'chair']
wallet, got, per_night_buys = 0, set(), []
for k in sorted(cm):
    wallet = cm[k] - sum(shop[i] for i in got)
    b = 0
    for i in sorted((i for i in durable if i not in got), key=lambda i: shop[i]):
        if shop[i] <= wallet: wallet -= shop[i]; got.add(i); b += 1
    per_night_buys.append(b)
fl, fr, ch = night_reaching(shop['flowers']), night_reaching(shop['fridge']), night_reaching(shop['chair'])
row('B10', 'The Shop (the q4bot\'s income; it buys nothing in the Shop)', 'Flowers night 1; fridge and chair 2 to 3 nights; something to buy every night to Thursday',
    f'Flowers by night {fl}, fridge ${shop["fridge"]} by night {fr}, chair ${shop["chair"]} by night {ch}; cheapest-first buys a night: {per_night_buys[:5]}',
    fl == 1 and fr is not None and 2 <= fr <= 3 and ch is not None and 2 <= ch <= 3 and all(b >= 1 for b in per_night_buys[:4]) and len(per_night_buys) >= 4,
    ['the q4bot\'s cumulative gross Q4 and auction income: ' + daytab(cm, 0)])
tot_shop = sum(shop[i] for i in durable)
row('B11', 'Dollars from Friday on', 'a known gap, left as it is and logged (decided)', f'gross income by the last night ${fmt(cm[max(cm)] if cm else None, 0)} against ${tot_shop} of durable Shop items', 'info')
def gw_peak(n):
    run = next((l['gw'] for l in n['ev'] if l['e'] == 'night'), 0); pk = run
    for l in n['ev']:
        if l['e'] in ('earn', 'spend') and l.get('cur') == 'goodwill': run = min(100, max(0, run + (l['amt'] if l['e'] == 'earn' else -l['amt']))); pk = max(pk, run)
    return pk
gwd = per_day('good', gw_peak)
row('B12', 'Goodwill', 'one forgiveness (60) by Wednesday; a Raid night (40) by Thursday', f'the night\'s peak: Wed {fmt(gwd.get(2), 0)}, Thu {fmt(gwd.get(3), 0)}',
    gwd.get(2) is not None and gwd.get(2) >= CONST['gwForgive'] and gwd.get(3) is not None and gwd.get(3) >= CONST['gwRaid'], ['peak by night: ' + daytab(gwd)])
row('B13', 'Cost growth', 'tree +15% a buy; Q4 macros x1.2 per one owned (decided)', f'tree +{CONST["treeStep"] * 100:.0f}% a buy; macros x{CONST["macroGrowth"]}', abs(CONST['treeStep'] - 0.15) < 1e-9 and abs(CONST['macroGrowth'] - 1.2) < 1e-9)

# ---------------------------------------------------------------- C. the fights
enc = [n['s']['pace']['encounter'] for n in flat('good') if n['s']['pace']['encounters']]
row('C1', 'An encounter', '8 to 12 s', f'mean {fmt(mean(enc))} s', within(mean(enc), 8, 12), ['by night: ' + daytab(per_day('good', lambda n: n['s']['pace']['encounter'], mean), 1)])
fs = [x for n in flat('good') for v in n['s']['floorSecs'].values() for x in v]
row('C2', 'A floor with its walks', 'about 40 s (34 to 46)', f'mean {fmt(mean(fs))} s over {len(fs)} floors', about(mean(fs), 40))
def floors_visited(n): return sum(l['end'] - l['start'] + 1 for l in ev(n, 'run_end'))
fv = per_day('good', floors_visited)
ck = per_day('good', lambda n: n['s'].get('ckpt'))
ckd = [b - a for a, b in zip(list(ck.values()), list(ck.values())[1:])]
row('C3', 'Floors a night', '10 to 12; the best checkpoint up about 3 a night', f'floors visited median {fmt(med(list(fv.values())), 1)}; best checkpoint up {fmt(mean(ckd), 1)} a night',
    all(within(v, 10, 12) for v in fv.values()) and within(mean(ckd), 2, 4), ['floors visited by night: ' + daytab(fv), 'best checkpoint: ' + daytab(ck)])
ends1 = [l['end'] for n in flat('good') if n['k'] == 0 for l in ev(n, 'run_end')]
row('C4', 'Night 1 runs end', 'around floors 3 to 5', f'mean floor {fmt(mean(ends1))} (runs: {sorted(ends1)})', within(mean(ends1), 3, 5))
BOSS_IDS = {'bailiff', 'shark', 'landlord'}   # a wipe in a boss fight is C7's (the first kill takes 2 or 3 attempts); C5's careful player has none outside them (#279)
wp_good = mean([len([l for l in ev(n, 'wipe') if not l.get('boss')]) for n in flat('good')]); wp_greedy = mean([len(ev(n, 'wipe')) for n in flat('greedy')])   # O7: boss wipes by the log's own `boss` flag (BOSS_IDS' old names matched no boss since the Gaoler)
row('C5', 'Wipes, a good player', 'careful: none; greedy at the frontier: about one a night (0.5 to 1.5)', f'careful {fmt(wp_good, 2)} a night (boss wipes not counted: C7); greedy {fmt(wp_greedy, 2)} a night',
    wp_good is not None and wp_good <= 0.1 and within(wp_greedy, 0.5, 1.5))
wipes = [l for k in ('good', 'distracted', 'greedy') for n in flat(k) for l in ev(n, 'wipe')]
nocause = [l for l in wipes if not l.get('cause')]
row('C6', 'Every wipe has one cause he can name', 'a boss move, being away, a missed heal; never "I don\'t know"', f'{len(wipes) - len(nocause)} of {len(wipes)} wipes name a cause (the log\'s cause, move, away, heroes down)', len(wipes) > 0 and not nocause,
    ['the player-facing wording is checked in the playtest interviews'])
def boss_tries(r):
    out = {}
    for n in r:
        for l in n['ev']:
            if l['e'] == 'boss_end' and l['res'] == 'win' and l['floor'] not in out: out[l['floor']] = l['try']
    return out
bt = [t for r in RUNS['good'] for t in boss_tries(r).values()]
gal = [boss_tries(r).get(5) for r in RUNS['good']]
row('C7', 'A boss, the first kill', 'attempt 2 or 3 for a good player; never more than 4', f'the Gaoler on attempt {fmt(med(gal))} (median); all bosses: {sorted(bt)}', within(med(gal), 2, 3) and bool(bt) and max(bt) <= 4)
bsec = [l['sec'] for n in flat('good') for l in ev(n, 'boss_end')]
row('C8', 'A boss fight', '40 to 70 s', f'median {fmt(med(bsec))} s over {len(bsec)} fights', within(med(bsec), 40, 70))
P = [n['s']['probe'] for r in RUNS['probe'] for n in r if n['s'].get('probe')]
def probes(kind, arg): return [p for p in P if p['kind'] == kind and p['arg'] == arg]
M, Nn, Aa = probes('dmg', 'M'), probes('dmg', 'N'), probes('dmg', 'A')
if M and Aa:
    msh = mean([p['split']['manual'] / max(1, sum(p['split'].values())) for p in M])
    mdps = mean([p['split']['manual'] / max(1, p['combat']) for p in M]); adps = mean([p['split']['autocast'] / max(1, p['combat']) for p in Aa])
    rec = adps / mdps if mdps else None
    row('C9', 'Manual skills\' share of party damage', 'about 40% (34 to 46%) without autocast; autocast gets back about half (0.4 to 0.6)',
        f'manual {msh * 100:.0f}% of party damage (M); autocasts alone deal {fmt(rec, 2)} of the manual damage per combat second', within(msh, 0.34, 0.46) and within(rec, 0.4, 0.6),
        [f'party damage per combat second: manual skills {fmt(mean([p["dps"] for p in M]), 0)}, nothing {fmt(mean([p["dps"] for p in Nn]), 0)}, autocasts only {fmt(mean([p["dps"] for p in Aa]), 0)} ({len(M)} probes each, drift between probe nights)'])
else: na('C9', 'Manual skills\' share of party damage', 'about 40%', 'the probe bots produced no output')
al = {a: probes('alone', a) for a in ('0', '3', '5', 'boss')}
def secs(a): return med([p['secs'] for p in al[a]])
def wiped(a): return f'{sum(p["wiped"] for p in al[a])} of {len(al[a])} wiped'
if al['0']:
    row('C10', 'How long a party survives alone', 'about 60 s (45 to 75) on floors 3 or more below the record; 15 to 20 s (12 to 24) at the frontier; a boss wind-up while away can wipe',
        f'frontier {fmt(secs("0"))} s ({wiped("0")}); 3 below {fmt(secs("3"))} s ({wiped("3")}); 5 below {fmt(secs("5"))} s ({wiped("5")}); at a boss floor {fmt(secs("boss"))} s ({wiped("boss")}) (180 = survived the cap)',
        within(secs('0'), 12, 24) and within(secs('3'), 45, 75) and within(secs('5'), 45, 75) and any(p['wiped'] for p in al['boss']),
        [f'probe starts: record {al["0"][0]["record"]}, frontier floor {al["0"][0]["floor"]}, 3 below floor {al["3"][0]["floor"]}, boss floor {al["boss"][0]["floor"]} (the party\'s state of night 4; no skills, no loot, no hiding, life off)'])
else: na('C10', 'How long a party survives alone', '60 s / 15 to 20 s', 'the probe bots produced no output')
hp = [x for n in flat('good') for x in n['s'].get('hpAt', [])]
row('C11', 'Party HP after a floor', '50 to 80%', f'median {fmt((med(hp) or 0) * 100, 0)}% (mean {fmt((mean(hp) or 0) * 100, 0)}%) over {len(hp)} floors', within(med(hp), 0.5, 0.8))

# ---------------------------------------------------------------- D. the loot
def per_item(n): return n['s']['pace']['combat'] / n['s']['pace']['items'] if n['s']['pace']['items'] else None
def per_rare(n): return n['s']['pace']['combat'] / n['s']['pace']['rarePlus'] if n['s']['pace']['rarePlus'] else None
d1, d2 = mean([per_item(n) for n in flat('good')]), mean([per_rare(n) for n in flat('good')])
row('D1', 'An item on the ground', 'every 3 to 5 s of combat', f'every {fmt(d1)} s', within(d1, 3, 5))
row('D2', 'A rare or better', 'about every 30 s (24 to 36)', f'every {fmt(d2)} s', about(d2, 30, 0.20))
first_leg = []
for r in RUNS['good']:
    ln = [n['d'] + 1 for n in r for l in ev(n, 'legend')]
    first_leg.append(min(ln) if ln else None)
row('D3', 'The first legendary', 'on night 2, never night 1', f'first on night {sorted(x for x in first_leg if x)} ({sum(x == 2 for x in first_leg)} of {len(first_leg)} bots on night 2)', bool(first_leg) and all(x == 2 for x in first_leg))
ups = {n['d']: len([l for l in ev(n, 'drop') if l.get('up')]) for n in []}
up_per = [len([l for l in ev(n, 'drop') if l.get('up')]) for n in flat('good')]
row('D4', 'An upgrade (up arrow) for one of the heroes', '2 to 3 a night; at least 1 every night through Sunday', f'median {fmt(med(up_per), 1)} a night, mean {fmt(mean(up_per), 1)}; nights with none: {sum(x == 0 for x in up_per)} of {len(up_per)}',
    within(mean(up_per), 2, 3.5) and all(x >= 1 for x in up_per), ['by night: ' + daytab(per_day('good', lambda n: len([l for l in ev(n, 'drop') if l.get('up')]), mean), 1)])
leg_n = [sum(len(ev(n, 'legend')) for n in r) for r in RUNS['good'] if len(r) >= 7]
row('D5', 'Legendaries found by Sunday', '1 or 2 of the 8; no pity after the first', f'per bot: {leg_n}', bool(leg_n) and sum(1 <= x <= 2 for x in leg_n) / len(leg_n) >= 0.8)
setn = []
for r in RUNS['good']:
    sd2 = [n['d'] for n in r for l in ev(n, 'set') if l.get('pieces', 0) >= 2]
    setn.append(min(sd2) if sd2 else None)
row('D6', 'The first set bonus (2 pieces)', 'Thursday or Friday', f'first on {[DAYS[x] if x is not None and x < 7 else "none" for x in setn]}', within(med(setn), 3, 4))
na('D7', 'The Deep star\'s chest', 'one item from tonight\'s deepest floor', 'a rule, not a number (checked by test/stars.ts)')

# ---------------------------------------------------------------- E. real life
E1_ROW = [150, 112, 84, 63, 47, 35, 26]   # O7 (spec 12): a smooth ramp from Monday's to Sunday's (geometric, 150 to 26): Monday has only her peeks, the last hour is calm
sa = per_day('good', lambda n: n['s'].get('secApart'))
row('E1', 'Time between demands', 'a smooth ramp, Monday 150 s to Sunday 26 s (150, 112, 84, 63, 47, 35, 26) within 20%', 'seconds between demands: ' + daytab(sa), bool(sa) and all(k < 7 and about(v, E1_ROW[k], 0.2) for k, v in sa.items()),
    ['demands a night: ' + daytab(per_day('good', lambda n: n['s']['demands'], mean), 1)])
E2_ROW = [3, 3, 3, 2.5, 2.5, 2, 2]
sr = per_day('good', lambda n: n['s']['stars'], mean)
row('E2', 'Good bot\'s stars, Mon to Sun', '3, 3, 3, 2.5, 2.5, 2, 2 (within 0.5)', daytab(sr, 1), bool(sr) and all(k < 7 and abs(v - E2_ROW[k]) <= 0.5 for k, v in sr.items()))
idle_over = [max([n['d'] for n in r] or [0]) for r in RUNS['idle']]
idle_end = [[n['s']['ending'][:3] for n in r] for r in RUNS['idle']]
row('E3', 'Idle bot', 'unplugged by Tuesday (never plays Wednesday)', f'furthest night reached per bot: {[DAYS[x] for x in idle_over]}; endings {idle_end}', bool(idle_over) and all(x <= 1 for x in idle_over))
dm = flat('distracted')
mon = [n['s']['caught'] for n in dm if n['d'] == 0]
row('E4', 'A new player on Monday', 'caught once, and he calls it his own fault', f'distracted bot caught on Monday {fmt(mean(mon), 2)} times (info only; the rest is the playtest)', 'info')
unp = [sum(len(ev(n, 'unplug')) for n in r) for r in RUNS['distracted']]
row('E5', 'Unplugged, an average player (the distracted bot)', 'once at most in week one', f'unplugs per bot: {unp}', bool(unp) and mean(unp) <= 1 and sum(x <= 1 for x in unp) / len(unp) >= 0.8)
catches = [l for k in ('good', 'distracted', 'idle', 'greedy') for n in flat(k) for l in ev(n, 'catch')]
blind = [l for l in catches if l.get('warn', -1) < 0]
row('E6', 'Caught with no warning', 'never: each catch follows a tell', f'{len(catches) - len(blind)} of {len(catches)} catches followed a cue (the footstep, the hall)', (not blind) if catches else 'info',
    [] if catches else ['no catch happened in these runs, so nothing was tested'])
dis = mean([n['s'].get('distractSec', 0) / n['s']['realSec'] for n in dm if n['s']['realSec']])
row('--', 'The distracted bot\'s share of time in Excel (a check of the bot)', 'about 30%', f'{fmt((dis or 0) * 100, 0)}% of the night', 'info')

# ---------------------------------------------------------------- F, G
na('F1', 'The worst a failure costs', 'a wipe: one run\'s unbanked loot and gold; unplugged: the night replayed; never the build', 'a rule (test/runend.ts, test/thrown.ts)')
eases = [(n['k'], l) for n in flat('idle') for l in ev(n, 'ease')]
unp = [l for n in flat('idle') for l in ev(n, 'unplug')]
row('F2', 'A night failed twice in a row', 'the replays ease it quietly: from the third attempt, steps 1 and 2 only, logged `ease`',
    f'{len(eases)} ease events over {len(unp)} unplugs of the idle bots; steps seen: {sorted(set(l["step"] for _, l in eases))}',
    bool(eases) and all(l['step'] in (1, 2) for _, l in eases))
gr = [l for n in flat('good') for l in ev(n, 'run_end') if l.get('res') == 'wiped' and l.get('kept')]
nongr = [l for n in flat('good') for l in ev(n, 'run_end') if l.get('res') == 'wiped' and not l.get('kept')]
row('F3', 'Items on a wipe', 'nothing lost in the grace period (until the Gaoler\'s first kill), everything unbanked lost after',
    f'{len(gr)} grace wipes (items lost: {sum(l["items"] for l in gr)}, card line logged: {sum(1 for l in gr if l.get("grace"))}); {len(nongr)} later wipes lost {sum(l["items"] for l in nongr)} items',
    all(l['items'] == 0 and l.get('grace') for l in gr))
na('G1', '"How hard was that?"', 'median 2 to 3 Monday to Wednesday, 3 to 4 on the weekend', 'playtest: the results\' tap, logged as `tap hard`')
na('G2', '"Play the next night?"', 'yes 80% or more', 'playtest: logged as `tap next`')
na('G3', 'Quit points', 'no single spot where more than 20% stop', 'playtest log (the last `screen` before a session ends)')

# ---------------------------------------------------------------- R: run picks (docs/design/run-picks.md §9; RP5)
def rp_runs(n):
    """Each run of a night with its run picks: (run_end, rp_end, the first rp_ready's floor)."""
    out, first = [], None
    for k, l in enumerate(n['ev']):
        if l['e'] == 'run': first = None
        if l['e'] == 'rp_ready' and first is None: first = l.get('floor')
        if l['e'] == 'rp_end':
            re_ = next((m for m in reversed(n['ev'][:k]) if m['e'] == 'run_end'), None)
            out.append((re_, l, first)); first = None
    return out
tue = [n for r in RUNS['good'] for n in r if n['d'] >= 1]
runs_rp = [x for n in tue for x in rp_runs(n)]
f1 = [f for re_, rp, f in runs_rp if re_ and re_['start'] == 1 and f is not None]
row('R1', 'The first pick', 'before floor 1 ends', f'the first pick on floor {fmt(med(f1), 0)} (median of {len(f1)} runs from floor 1); on floor 1 in {sum(1 for f in f1 if f == 1)} of {len(f1)}', bool(f1) and med(f1) == 1)
act1 = [rp['earned'] for re_, rp, f in runs_rp if re_ and re_['start'] == 1 and re_['end'] >= 5 and 'earned' in rp]
deep = [rp['earned'] for re_, rp, f in runs_rp if re_ and re_['end'] - re_['start'] + 1 >= 10 and 'earned' in rp]
row('R2', 'Picks in a run', '4 to 6 in a run from floor 1 through floor 5; 8 to 10 in a run of 10 floors or more (the spec\'s pace: about one a floor through floor 5, one every 1.5 after)',
    f'floors 1 to 5: median {fmt(med(act1), 1)} ({len(act1)} runs); 10 floors or more: median {fmt(med(deep), 1)} ({len(deep)} runs)',
    (within(med(act1), 4, 6) and (not deep or within(med(deep), 8, 10))) if act1 else None)
chk = [len(ev(n, 'rp_check')) for n in tue]
nc_tue = [n for r in RUNS['nocards'] for n in r if n['d'] >= 1]
cg, cb = mean([n['s']['caught'] for n in tue]), mean([n['s']['caught'] for n in nc_tue])
row('R3', 'Loud cards: her checks', "at most 3 checks a good bot's night; its catches a night up 0.5 at most (against the same bot without cards)",
    f'{fmt(mean(chk), 1)} checks a night (max {max(chk) if chk else "-"}); catches {fmt(cg, 2)} a night, {fmt(cb, 2)} without cards',
    (mean(chk) <= 3 and (cg - cb) <= 0.5) if chk and cg is not None and cb is not None else None)
pl = opt('--plog')
if pl and os.path.exists(pl):
    offered, taken = {}, {}
    for line in open(pl):
        try: l = json.loads(line)
        except Exception: continue
        if l.get('e') == 'rp_offer': [offered.__setitem__(c, offered.get(c, 0) + 1) for c in l['cards'].split(',') if c]
        if l.get('e') == 'rp_pick': taken[l['card']] = taken.get(l['card'], 0) + 1
    rate = {c: taken.get(c, 0) / offered[c] for c in offered}
    lo, hi = [c for c, v in rate.items() if v < 0.05], [c for c, v in rate.items() if v > 0.6]
    row('R4', 'Every card is a real choice', 'each card taken 5% to 60% of the times it is offered (the playtest log)', f'{len(rate)} cards offered; under 5%: {", ".join(lo) or "none"}; over 60%: {", ".join(hi) or "none"}', not lo and not hi)
else: na('R4', 'Every card is a real choice', 'each card taken 5% to 60% of the times it is offered', 'playtest log: `rp_offer` and `rp_pick` (python3 test/targets.py --plog log.jsonl); the bot picks by a fixed priority')


# ---------------------------------------------------------------- O. the route's balance (onboarding spec section 12, O7 #463)
def night_k(r): return {n['k']: n for n in r}
def first_win(r, floor):
    for n in r:
        for l in n['ev']:
            if l['e'] == 'boss_end' and l['res'] == 'win' and l['floor'] == floor: return n['k']
    return None
full = [r for r in RUNS['good'] if len(r) >= 7]
bb = [first_win(r, 10) for r in full]; inq = [first_win(r, 15) for r in full]; gl = [first_win(r, 5) for r in full]
by_thu = sum(1 for k in bb if k is not None and k <= 3)
row('O1', 'The Bellringer by Thursday', 'the good bot kills him by Thursday on 4 of 9 seeds or more (the spec says "most" and "4 of 9"; the floors-of-rooms line was 4 of 9)',
    f'by Thursday on {by_thu} of {len(full)} seeds; first kill night per seed (Mon 0): {bb}; the Gaoler: {gl}', bool(full) and by_thu / len(full) >= 4 / 9)
inq_n = sum(1 for k in inq if k is not None)
row('O2', 'The Inquisitor in the week', 'killed in the week on some seeds (at least 1 in 9)', f'killed on {inq_n} of {len(full)} seeds; night per seed: {inq}', bool(full) and inq_n / len(full) >= 1 / 9)
sw = [sum(souls(n) for n in r) for r in full]
row('O3', 'Souls a week', 'about 1,700, 0.324.0\'s (1,445 to 1,955)', f'median {fmt(med(sw), 0)} (per seed {[round(x) for x in sw]})', within(med(sw), 1445, 1955))
mon = [n for n in flat('good') if n['k'] == 0]
mc = mean([n['s']['pace']['encounter'] for n in mon]); mf = mean([floors_visited(n) for n in mon]); ms = mean([n['s']['stars'] for n in mon]); mso = mean([souls(n) for n in mon])
row('O4', 'Monday with Dutch\'s skills only', "the good bot's Monday matches 0.328.0's (encounter 13.4 s, 10 floors, 3 stars, 196 Souls): encounter 10 to 17 s, 8 to 13 floors, 2.7 stars or more, 150 to 250 Souls",
    f'encounter {fmt(mc)} s, {fmt(mf, 1)} floors, {fmt(ms, 1)} stars, {fmt(mso, 0)} Souls ({len(mon)} bots)',
    bool(mon) and within(mc, 10, 17) and within(mf, 8, 13) and ms >= 2.7 and within(mso, 150, 250))
day_vis = per_day('good', lambda n: len(ev(n, 'visit')), mean)
N1_REF = [5.3, 8.7, 8.7, 9.0, 7.7, 10.7, 11.7]   # 0.314.0's visits a night (the noise spec's N1); the week has moved since, so a miss here is read, not tuned blindly
row('O5', "N1's Wednesday: her visits a night (re-measured on the new schedule)", "within 20% of 0.314.0's (5.3, 8.7, 8.7, 9.0, 7.7, 10.7, 11.7); Wednesday was +30% before the route",
    daytab(day_vis, 1), bool(day_vis) and day_vis.get(2, 99) <= N1_REF[2] * 1.2)   # the open question was Wednesday running +30% (an overshoot); the other nights are read in the value, and the demand ramp (E1) holds the undershoot
wk_min = [sum(n['s']['realSec'] for n in r) / 60 for r in full]
row('O6', 'Week one for a new player (an estimate from the bot)', '60 to 90 min; a new player is slower than the good bot and reads 20 steps on Monday and about 25 more in the week',
    f'the good bot\'s week {fmt(med(wk_min), 1)} min before the steps and a slower hand (the playtest decides: A3)', 'info')
na('O7', "A new player's Monday", 'the route in about 10 to 12 real minutes, the night in about 15', f'the playtest log decides; the good bot\'s Monday is {fmt((med([n["s"]["realSec"] for n in mon]) or 0) / 60)} min before the 20 steps\' reading (tutmonday.py plays the route)')
na('O8', 'Dollars: something worth buying every night to Saturday', 'with the new stock (spec 11.3)', 'the stock is O8 (#464); B10 reads the current Shop')

# ---------------------------------------------------------------- T. the bot (#471)
# A stalled bot measures nothing: STALL_RUNS banks in a row at floor 1 or 2 with the bag at bagSize - 2 or more (a night where every run ends at the first
# map because the bag never empties, #463). Any STALL fails the board. SELLBAG=0 runs the old bot, which stalls on some seeds.
STALL_RUNS = 3
stall_lines, banking_nights = [], 0
for kind in ('good', 'distracted', 'q4bot', 'nocards', 'dawn'):
    for i in range(10):
        f = f'{OUT}/{kind}_{i}.out'
        if not os.path.exists(f): continue
        for l in open(f):
            if not l.startswith('BANKS '): continue
            nb = json.loads(l[6:]); banking_nights += 1; run = worst = 0
            for b in nb['banks']:
                run = run + 1 if b['f'] <= 2 and b['bag'] >= nb['bagSize'] - 2 else 0; worst = max(worst, run)
            if worst >= STALL_RUNS: stall_lines.append(f"STALL bot {kind} seed {i + 1} night {nb['night']}: {worst} banks in a row at floor 1 or 2 with the bag at {nb['bagSize'] - 2}+ of {nb['bagSize']}")
row('T1', 'The bot never stalls', f'no night where {STALL_RUNS} banks in a row are at floor 1 or 2 with the bag at bagSize - 2 or more',
    f'{len(stall_lines)} STALL in {banking_nights} bot nights' + (' (the old bot, SELLBAG=0)' if os.environ.get('SELLBAG') == '0' else ''), not stall_lines and banking_nights > 0, stall_lines)

# ---------------------------------------------------------------- the board
only = [x.strip() for x in opt('--only', '').split(',') if x.strip()]
before = {r['id']: r for r in json.load(open(opt('--vs')))['rows']} if opt('--vs') and os.path.exists(opt('--vs')) else {}
mark = {'PASS': 'PASS', 'FAIL': 'FAIL', 'info': 'info', 'n/a': 'n/a '}
print(f'\nLoot Night balance scoreboard · build {CONST["version"]} · {time.strftime("%Y-%m-%d %H:%M")} · {sum(len(v) for v in RUNS.values())} bots · {time.time() - t0:.0f} s' + (' · QUICK (rough)' if QUICK else ''))
print('=' * 100)
for r in ROWS:
    if only and not any(r['id'].startswith(o) for o in only): continue
    print(f'{mark[r["status"]]}  {r["id"]:4} {r["name"]}')
    print(f'            target: {r["target"]}')
    print(f'            value:  {r["value"]}')
    for d in r['detail']: print(f'                    {d}')
    b = before.get(r['id'])
    if b: print(f'            was:    {b["value"]}  [{b["status"]}]')
cnt = {k: sum(r['status'] == k for r in ROWS) for k in ('PASS', 'FAIL', 'info', 'n/a')}
print('=' * 100)
print(f'{cnt["PASS"]} pass · {cnt["FAIL"]} fail · {cnt["info"]} info · {cnt["n/a"]} measured by the playtest, not by a bot')
print('failing: ' + ', '.join(r['id'] for r in ROWS if r['status'] == 'FAIL'))
if opt('--save'):
    os.makedirs(os.path.dirname(os.path.abspath(opt('--save'))), exist_ok=True)
    json.dump({'version': CONST['version'], 'date': time.strftime('%Y-%m-%d %H:%M'), 'bots': {k: len(v) for k, v in RUNS.items()}, 'quick': QUICK, 'rows': ROWS}, open(opt('--save'), 'w'), indent=1)
    print('saved', opt('--save'))
if stall_lines: sys.exit(1)   # #471: a stalled bot fails the board run
