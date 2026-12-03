# Ravenhold's crowd (#231): nobody on a roof, a wall or a lot; one chat bubble at a time; never the same player twice
# in a row; no line again within the run (the pool is persisted, #252); no category twice in a row; every speaker is in the
# night's cast and speaks from his persona; bubble times in range. Prints the crowd's numbers.
#   npm run build && python3 test/crowd.py
import asyncio, os, sys
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
SECS = float(os.environ.get('SECS', '40'))

async def main():
    fails = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.add_init_script('window.__lnDay = 4'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, ['newGame', None]); await pg.wait_for_timeout(500); await pg.evaluate(EV, "L.launch.skip(); 0"); await pg.wait_for_timeout(300)
        await pg.evaluate(GO, ['voiceOk', None]); await pg.evaluate(GO, ['howtoClose', None]); await pg.wait_for_timeout(1500)
        await pg.evaluate(EV, "n.phoneScript=[]; n.friendsLeft=0; n.visit.nextAt=1e9; 0")
        info = await pg.evaluate("()=>window.__lnCrowd()")
        print(f"walkable ground {info['area']} px, {info['people']} people ({info['players']} players)")
        # four minutes of a fresh crowd (seeded), every 0.1 s: where everyone is and what they're doing (#233)
        import collections
        bad, seen, acts, quad, doors = [], 0, collections.Counter(), collections.Counter(), set()
        posts, street, front, behind, folk = collections.defaultdict(set), 0, 0, 0, 0
        runs = await pg.evaluate("()=>window.__lnCrowdRun(231, 240, 0.1)")
        for smp in runs:
            for a in smp['acts']: acts[a] += 1
            for q in smp['people']:
                seen += 1
                d = q['i'] + q['j']
                if q['post']:   # the traders and guards (#236): always on their own spot, standing
                    posts[(q['post'], round(q['i'], 1), round(q['j'], 1))].add(q['act'])
                    continue
                if q['n'] == 'folk' and not q['door']:
                    folk += 1
                    if min(q['i'], q['j']) < 40 and max(q['i'], q['j']) > 45: street += 1   # on the streets along the rows (#236)
                    if max(q['i'], q['j']) >= 88: front += 1; behind += q['dep'] > d + 2   # the square's front: behind the front rim's homes
                if q['door']:   # going in or coming out of a door: within a step of its door spot
                    doors.add((round(q['i']), round(q['j'])))
                    continue
                if not (q['walk'] or q['steps'] and (q['onSteps'] or d >= 71.5)): bad.append(('not walkable', smp['t'], q)); continue
                on_building = q['bt'] > 0 and q['bt2'] > 0 and q['dep'] <= d + 2   # the feet (and 2 px under them) on a building's pixels
                if on_building and not (q['steps'] and q['bt'] == 9): bad.append(('on a building', smp['t'], q))
                if q['n'] == 'folk' and smp['t'] >= 30: quad[(q['i'] >= 66, q['j'] >= 66)] += 1
        T = sum(acts.values()); share = {k: round(v / T, 2) for k, v in acts.items()}
        print(f"posts: {len(posts)} ({sum(1 for k in posts if k[0] == 'trader')} traders, {sum(1 for k in posts if k[0] == 'guard')} guards), what they did {sorted(set().union(*posts.values()))}")
        print(f"townsfolk on the streets {street / folk:.0%}, at the square's front {front / folk:.0%} ({behind / max(1, front):.0%} of those with their feet behind a front home)")
        if len(posts) != 10 or set().union(*posts.values()) != {'stand'}: fails.append(f'the posts moved: {sorted(posts)[:4]}')
        if street / folk < 0.08: fails.append(f'nobody on the streets ({street / folk:.0%})')
        if front / folk < 0.05 or behind == 0: fails.append(f'nobody at the square\'s front, behind the homes ({front / folk:.0%}, {behind})')
        Q = sum(quad.values()); qs = {k: round(v / Q, 2) for k, v in quad.items()}
        print(f"positions checked {seen}; standing {share.get('stand', 0)}, walking {share.get('walk', 0)}, running {share.get('run', 0)}, inside {share.get('in', 0)}; quarters of the ground {sorted(qs.values())}")
        print(f"off the walkable ground or on a building {len(bad)}")
        for x in bad[:8]: print('   ', x)
        if bad: fails.append('someone stands where nobody can')
        if share.get('stand', 0) < 0.4 or share.get('walk', 0) > 0.45: fails.append(f'too busy: {share}')
        if not share.get('in'): fails.append('nobody goes into a building')
        # spread: each quarter of the ground holds at least half its share of the walkable ground (#236: the ground is
        # no longer square; the front quarter is part plinth, and its far edge passes behind the front rim's homes)
        area = await pg.evaluate("()=>window.__lnCrowdQuarters(66)")
        dens = {k: round(v / area[(1 if k[0] else 0) + (2 if k[1] else 0)], 2) for k, v in qs.items()}
        print(f"quarters (back, right, left, front): people {[qs.get(k, 0) for k in ((False, False), (True, False), (False, True), (True, True))]}, ground {[round(a, 2) for a in area]}, density {[dens.get(k, 0) for k in ((False, False), (True, False), (False, True), (True, True))]}")
        if min(dens.values()) < 0.5: fails.append(f'bunched up: {dens}')
        # the chat on real time
        await pg.wait_for_timeout(int(SECS * 1000))
        info = await pg.evaluate("()=>window.__lnCrowd()")
        log, n = info['log'], info['lines']
        print(f"chat: {len(log)} lines in {SECS:.0f} s")
        for c in log[:8]: print(f"    {c['s']:7.2f}-{c['e']:7.2f}  {c['p']} ({c['persona']}): {c['line']}")
        for a, c in zip(log, log[1:]):
            if c['s'] < a['e'] + (0.5 if c['turn'] == a['turn'] else 1.2) - 1e-6: fails.append(f"two bubbles too close: {a} {c}")
            if c['p'] == a['p']: fails.append(f"same player twice in a row: {a['p']}")
        cut = [c for c in log if c['cut']]
        if cut: print(f"    {len(cut)} cut short (the speaker left the screen)")
        if len(cut) > len(log) // 5: fails.append(f"too many bubbles cut short ({len(cut)})")
        for c in log:
            if c['cut']: continue
            dur = c['e'] - c['s']
            if not (2.6 - 1e-6 <= dur <= 4.4 + 1e-6): fails.append(f"bubble time {dur:.2f}")
        cast = {c['name']: c for c in info['cast']}
        print(f"cast: {len(info['cast'])} ({sum(1 for c in cast.values() if c['gate'] is not None)} at the gate, {sum(1 for c in cast.values() if c['dance'])} dancing): " + ', '.join(f"{n} ({c['persona']})" for n, c in cast.items()))
        if len(cast) != 13 or info['players'] != 13: fails.append(f"the cast is {len(cast)} names, {info['players']} players on the ground (13)")
        if sum(1 for c in cast.values() if c['gate'] is not None) != 4 or sum(1 for c in cast.values() if c['dance']) != 1: fails.append('the role mix of the cast')
        for c in log:
            if c['p'] not in cast: fails.append(f"a speaker outside the cast: {c['p']}")
            elif c['persona'] != cast[c['p']]['persona']: fails.append(f"a speaker's persona changed: {c['p']}")
        tpls = [c['tpl'] for c in log if c['idx'] in (None, 0)]
        if len(set(tpls)) != len(tpls): fails.append('a line again within the run')
        for a, c in zip(log, log[1:]):
            if c['turn'] != a['turn'] and c['cat'] == a['cat']: fails.append(f"the same category twice in a row: {a['cat']}")
        ths = [c for c in log if c['th'] is not None]
        if ths: print(f"    {len(ths)} lines of threads, e.g. " + ' / '.join(f"{c['p']}: {c['line']}" for c in ths[:3]))
        if len(log) < SECS / 8: fails.append(f"too few lines ({len(log)})")
        if errs: fails.append(f"page errors {errs[:2]}")
        await b.close()
    print('FAIL' if fails else 'OK', *fails[:6], sep='\n  ' if fails else '')
    sys.exit(1 if fails else 0)
asyncio.run(main())
