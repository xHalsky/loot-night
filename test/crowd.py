# Ravenhold's crowd (#231): nobody on a roof, a wall or a lot; one chat bubble at a time; never the same player twice
# in a row; no line again until the list is used up; bubble times in range. Prints the crowd's numbers.
#   npm run build && python3 test/crowd.py
import asyncio, os, sys
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
GATE = {'Vex', 'Bubbles', 'Grimm', 'Lootalot'}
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
        runs = await pg.evaluate("()=>window.__lnCrowdRun(231, 240, 0.1)")
        for smp in runs:
            for a in smp['acts']: acts[a] += 1
            for q in smp['people']:
                seen += 1
                d = q['i'] + q['j']
                if q['door']:   # going in or coming out of a door: within a step of its door spot
                    doors.add((round(q['i']), round(q['j'])))
                    continue
                if not (q['walk'] or q['steps'] and (q['onSteps'] or d >= 71.5)): bad.append(('not walkable', smp['t'], q)); continue
                on_building = q['bt'] > 0 and q['bt2'] > 0 and q['dep'] <= d + 2   # the feet (and 2 px under them) on a building's pixels
                if on_building and not (q['steps'] and q['bt'] == 9): bad.append(('on a building', smp['t'], q))
                if q['n'] == 'folk' and smp['t'] >= 30: quad[(q['i'] >= 60.5, q['j'] >= 60.5)] += 1
        T = sum(acts.values()); share = {k: round(v / T, 2) for k, v in acts.items()}
        Q = sum(quad.values()); qs = {k: round(v / Q, 2) for k, v in quad.items()}
        print(f"positions checked {seen}; standing {share.get('stand', 0)}, walking {share.get('walk', 0)}, running {share.get('run', 0)}, inside {share.get('in', 0)}; quarters of the ground {sorted(qs.values())}")
        print(f"off the walkable ground or on a building {len(bad)}")
        for x in bad[:8]: print('   ', x)
        if bad: fails.append('someone stands where nobody can')
        if share.get('stand', 0) < 0.4 or share.get('walk', 0) > 0.45: fails.append(f'too busy: {share}')
        if not share.get('in'): fails.append('nobody goes into a building')
        if min(qs.values()) < 0.12: fails.append(f'bunched up: {qs}')
        # the chat on real time
        await pg.wait_for_timeout(int(SECS * 1000))
        info = await pg.evaluate("()=>window.__lnCrowd()")
        log, n = info['log'], info['lines']
        print(f"chat: {len(log)} lines in {SECS:.0f} s")
        for c in log[:6]: print(f"    {c['s']:7.2f}-{c['e']:7.2f}  {c['p']}: {c['line']}")
        for a, c in zip(log, log[1:]):
            if c['s'] < a['e'] + 1.2 - 1e-6: fails.append(f"two bubbles too close: {a} {c}")
            if c['p'] == a['p']: fails.append(f"same player twice in a row: {a['p']}")
        cut = [c for c in log if c['cut']]
        if cut: print(f"    {len(cut)} cut short (the speaker left the screen)")
        if len(cut) > len(log) // 5: fails.append(f"too many bubbles cut short ({len(cut)})")
        for c in log:
            if c['cut']: continue
            dur = c['e'] - c['s']
            if not (2.6 - 1e-6 <= dur <= 4.4 + 1e-6): fails.append(f"bubble time {dur:.2f}")
        for k in range(0, len(log), n):
            blk = [c['line'] for c in log[k:k + n]]
            if len(set(blk)) != len(blk): fails.append('a line again before the list was used up')
        if len(log) < SECS / 8: fails.append(f"too few lines ({len(log)})")
        if errs: fails.append(f"page errors {errs[:2]}")
        await b.close()
    print('FAIL' if fails else 'OK', *fails[:6], sep='\n  ' if fails else '')
    sys.exit(1 if fails else 0)
asyncio.run(main())
