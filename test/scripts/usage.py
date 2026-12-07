#!/usr/bin/env python3
"""Buy and equip rates (#278, balance-targets 'rule 3': every skill, legendary and Shop item should be a choice someone makes).

For each skill-tree node, Shop item and legendary: how often it was bought or equipped, in how many of the runs, flagging
the ones never used and the ones always used. Works on the sims' logs and on the testers' exported logs alike.

    python3 test/scripts/usage.py                          # the scoreboard's last good bots: /tmp/lootnight-targets/good_*.jsonl
    python3 test/scripts/usage.py a.jsonl b.jsonl          # any logs (one file = one run of a week)
    python3 test/scripts/usage.py --out docs/usage.md      # also write the table as markdown

A node is 'always' when every run bought it, 'never' when none did. The sim's bot has a fixed plan (test/sim.ts TREE_PLAN),
so for the bot 'never' means 'a choice the bot does not make' (the b side of every pair, the autocasts' second step...):
a finding about the bot AND about whether the choice is real. A tester's log is the real answer.
"""
import glob, json, subprocess, sys, os, collections
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
out = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else None
files = [a for a in args if a != out] or sorted(glob.glob('/tmp/lootnight-targets/good_*.jsonl'))
ids = json.loads(subprocess.run(['npx', 'tsx', 'test/scripts/usage_ids.ts'], capture_output=True, text=True, cwd=ROOT).stdout.strip().splitlines()[-1])
bought = collections.defaultdict(set); first = collections.defaultdict(list); equipped = collections.defaultdict(set); drops = collections.Counter(); dropNight = collections.Counter()
for i, f in enumerate(files):
    for l in open(f):
        if not l.strip(): continue
        e = json.loads(l)
        if e['e'] == 'spend' and e.get('cur') in ('souls', 'cash'):
            w = str(e['what']); bought[w].add(i)
            if w.startswith(('node:', 'shop:')): first[w].append(e['n'] + 1)
        elif e['e'] == 'equip_legend': equipped[e['legend']].add(i)
        elif e['e'] == 'legend': drops[i] += 1; dropNight[e['n'] + 1] += 1
N = len(files)
def table(title, keys, prefix):
    rows = []
    for k in keys:
        w = prefix + k if not k.startswith(prefix) else k
        n = len(bought.get(w, ())); fn = sorted(first.get(w, []))
        flag = 'ALWAYS' if n == N else 'never' if n == 0 else ''
        rows.append((k, n, fn[len(fn) // 2] if fn else None, flag))
    return rows
lines = [f'# Buy and equip rates ({N} runs of a week: {", ".join(os.path.basename(f) for f in files[:3])}{"..." if N > 3 else ""})', '']
for title, keys, pre in (('Skill-tree nodes (Souls)', ids['nodes'], ''), ('Shop items (dollars)', ['shop:' + s for s in ids['shop']], '')):
    rows = table(title, keys, pre)
    lines += [f'## {title}', '', '| item | bought in runs | median first night | flag |', '|---|---|---|---|']
    lines += [f'| {k} | {n} of {N} | {fn if fn else "-"} | {flag} |' for k, n, fn, flag in rows]
    lines += ['', f'never: {sum(1 for r in rows if r[3] == "never")}, always: {sum(1 for r in rows if r[3] == "ALWAYS")}, of {len(rows)}', '']
lines += ['## Legendaries', '', '| legendary | equipped in runs | flag |', '|---|---|---|']
for lg in ids['legends']:
    n = len(equipped.get(lg, ())); lines.append(f'| {lg} | {n} of {N} | {"never" if n == 0 else "ALWAYS" if n == N else ""} |')
lines += ['', f'legendary drops a run: {sum(drops.values()) / N:.1f}; by night: ' + ', '.join(f'{k}: {v / N:.2f}' for k, v in sorted(dropNight.items())), '']
print('\n'.join(lines))
if out: open(os.path.join(ROOT, out), 'w').write('\n'.join(lines) + '\n')
