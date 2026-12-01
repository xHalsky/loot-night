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
        print(f"walkable ground {info['area']} px, townsfolk {info['walkers']} walking + {info['idle']} standing, players {info['players']}")
        print(f"streets {len(info['routes'])}: walks of {min(info['routes']):.0f} to {max(info['routes']):.0f} px, townsfolk on each {info['used']}")
        if min(info['routes']) < 120: fails.append('a street walk under 120 px')
        if 0 in info['used']: fails.append('a street nobody walks')
        # positions over two minutes of the town's time (every 0.1 s)
        bad, seen, hidden_feet = [], 0, 0
        for k in range(0, 1200):
            ppl = await pg.evaluate("t=>window.__lnCrowd(t).people", k / 10) if k % 1 == 0 else None
            for q in ppl:
                seen += 1
                d = q['i'] + q['j']
                gate = q['n'] in GATE or q['n'] == 'Sir Pwnsalot'   # the gate's players and the runner: the steps are theirs
                if not (q['walk'] or gate and q['onSteps']): bad.append(('not walkable', k / 10, q)); continue
                on_building = q['bt'] > 0 and q['bt2'] > 0 and q['dep'] <= d + 2   # the feet (and 2 px under them) drawn over a building's (or its props') pixels: standing on it
                if on_building and not (gate and q['onSteps'] and q['bt'] == 9):
                    bad.append(('on a building', k / 10, q))
                if q['dep'] > d + 2: hidden_feet += 1
        print(f"positions checked {seen}, feet behind something nearer {hidden_feet}, on roofs/walls/lots {len(bad)}")
        for x in bad[:8]: print('   ', x)
        if bad: fails.append('someone stands where nobody can')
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
