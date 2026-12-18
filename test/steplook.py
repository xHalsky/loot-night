# The step's look in Chrome (#473): the step drawn over live frames by the game (the stills' hook), at x1 (the grid itself).
# Checks, per scene: the target is found; no fallback (a bottom-centre box is listed, not hidden); the box is inside the frame,
# clear of her panel, the target's outline and its own arrow; every opaque pixel the step draws is in its layer's palette
# (the shade map's slots and shades, the box's Moonwell colours); a rectangle target's outline is one gold pixel, PAD+1 off
# the shape, with the game's own pixels (no dim) inside it; the step's cost (a redraw) stays small.
# Run after `npm run build`: python3 test/steplook.py
import asyncio, os, json
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
PIX = "()=>{const c=document.getElementById('coachArea'); return Array.from(c.getContext('2d').getImageData(0,0,640,360).data)}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def over(a, b): return a[0] < b[0] + b[2] and b[0] < a[0] + a[2] and a[1] < b[1] + b[3] and b[1] < a[1] + a[3]
HER = [0, 0, 148, 360]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 640, 'height': 360}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script("window.__lnDay = 0; localStorage.setItem('lootnight.prefs', JSON.stringify({music:false}))")
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
        await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose'); await go('dbgSkipLaunch'); await pg.wait_for_timeout(1200); await ev('L.launch.skip()')
        await ev("n.turn=null; g.timeScale=1; 0"); await pg.wait_for_timeout(300)
        # palettes: each region's slots and shades
        sets = {}
        for name in ('her', 'moon', 'desk'):
            m = await pg.evaluate("n=>window.__lnStep.shadeMap(n)", name)
            sets[name] = {tuple(c) for pair in m for c in pair}
        check(all(len(v) > 10 for v in sets.values()), f'the three shade maps are built ({ {k: len(v) for k, v in sets.items()} })')
        def region(x, y):
            if x < 148: return 'her'
            if 157 <= x < 631 and 8 <= y < 240: return 'moon'   # the monitor's picture: the battle area and the party panel
            return 'desk'
        cost = []
        async def scene(name, step, region_pal=None):
            await pg.evaluate("o=>window.__lnStep.show(o)", step)   # the first draw builds the look and the palette caches
            await pg.wait_for_timeout(120)
            r = await pg.evaluate("o=>{const t=performance.now(); const r=window.__lnStep.show(o); r.ms=performance.now()-t; return r}", step)   # the second: warm, the frame settled
            cost.append(r['ms'])
            box, arrow = r['rect'], r['arrow']
            check(all(q is not None for q in r['rects']) or not step.get('targets'), f'{name}: every target found')
            check(not r['fallback'], f'{name}: no bottom-centre fallback (side {arrow and arrow["side"]})')
            check(box[0] >= 4 and box[1] >= 4 and box[0] + box[2] <= 636 and box[1] + box[3] <= 356, f'{name}: the box is inside the frame ({box})')
            check(box[0] >= HER[2], f'{name}: the box is clear of her panel')
            for sb in r['shapeBounds']:
                if sb: check(not over(box, [sb[0] - 3, sb[1] - 3, sb[2] + 6, sb[3] + 6]), f'{name}: the box covers no part of its target or outline ({sb})')
            if arrow: check(not over(box, [arrow['x'] - 1, arrow['y'] - 1, 12, 12]), f'{name}: the box does not cover its arrow')
            d = await pg.evaluate(PIX)
            bad = {}; ok = 0
            for i in range(0, len(d), 4):
                if d[i + 3] == 0: continue
                x, y = (i // 4) % 640, (i // 4) // 640
                if d[i + 3] != 255: bad[('alpha', d[i + 3])] = bad.get(('alpha', d[i + 3]), 0) + 1; continue
                c = (d[i], d[i + 1], d[i + 2]); inbox = box[0] <= x < box[0] + box[2] and box[1] <= y < box[1] + box[3] or (arrow and arrow['x'] - 3 <= x < arrow['x'] + 14 and arrow['y'] - 3 <= y < arrow['y'] + 14)
                allowed = sets[region(x, y)] | (sets['moon'] | sets['desk'] if inbox else set())
                if c in allowed: ok += 1
                else: bad[c] = bad.get(c, 0) + 1
            check(not bad, f'{name}: every opaque pixel is in its layer\'s palette ({ok} px, off: {sorted(bad.items(), key=lambda kv: -kv[1])[:3]})')
            return r, d
        # ---- the dungeon: a fight, a gear item in the bag
        await go('portal')
        for _ in range(150):
            if await ev("n.location==='dungeon' && n.phase==='battle'"): break
            await pg.wait_for_timeout(100)
        await ev("n.enemies.forEach(e=>{e.hp=e.maxHp=99999;e.atk=0}); g.timeScale=0; const it=L.genItem(2); it.identified=true; g.bag.push({kind:'item', id:'stillgear', item:it}); 0"); await pg.wait_for_timeout(400)
        r, d = await scene('skills (a rectangle in the fight)', {'kind': 'do', 'gold': 'Press [1] to use Dutch\'s skill.', 'page': "(The party fights on its own. The big moves are up to me.)", 'keyed': True, 'targets': [['skill1', '']], 'side': 'above', 't': 0, 'bt': 0})
        sb = r['shapeBounds'][0]
        if sb:
            x0, y0, w0, h0 = sb; my = y0 + h0 // 2; mx = x0 + w0 // 2
            def px(x, y): i = (y * 640 + x) * 4; return tuple(d[i:i + 4])
            gold = lambda q: q[3] == 255 and q[:3] == (241, 169, 52)
            row = [px(x, my) for x in range(x0 - 8, x0 + 1)]
            check(gold(px(x0 - 3, my)) and px(x0 - 2, my)[3] == 0 and px(x0 - 1, my)[3] == 0 and not gold(px(x0 - 4, my)), 'skills: left of the target: the cut-out to 2 px, ONE gold pixel at 3, none at 4')
            col = [px(mx, y) for y in range(y0 - 8, y0 + 1)]
            check(gold(px(mx, y0 - 3)) and px(mx, y0 - 2)[3] == 0 and not gold(px(mx, y0 - 4)), 'skills: above the target: the same')
            check(gold(px(x0 + w0 + 2, my)) and px(x0 + w0 + 1, my)[3] == 0 and not gold(px(x0 + w0 + 3, my)), 'skills: right of the target: the same')
            # (below: the target's foot is at the battle area's own edge, y 240: the outline is clipped to its layer there, by the spec)
        await scene('gear (a bag cell, the box to its left)', {'kind': 'do', 'gold': 'Dutch can wear this. Right-click it to put it on.', 'targets': [['bagItem', 'stillgear']], 'side': 'left', 't': 0, 'bt': 0})
        await ev("n.apt.heard='living'; n.apt.heardWhat='TV'; n.apt.heardAt=n.threat; 0"); await pg.wait_for_timeout(300)
        await scene('listen (her panel)', {'kind': 'see', 'page': "(That's Jessie in the living room. I can tell where she is by the sounds.)", 'done': True, 'targets': [['heard', '']], 'side': 'right', 't': 0, 'bt': 0})
        await scene('steps (the taskbar button)', {'kind': 'do', 'page': "(She's coming!)", 'gold': 'Press [Tab]. Excel hides the game.', 'keyed': True, 'targets': [['taskExcel', '']], 'side': 'above', 't': 0, 'bt': 0})
        await scene('lie p1 (a story, no target)', {'kind': 'story', 'page': "(Great. I just told Jessie I'm working. Not my proudest moment.)", 'done': True, 'targets': [], 't': 0, 'bt': 0})
        # ---- Excel: the report
        await pg.evaluate("()=>window.__lnStep.hide()"); await pg.keyboard.press('Tab'); await pg.wait_for_timeout(500)
        await scene('cover (the report, the box clear of her panel)', {'kind': 'do', 'gold': 'Type anything. Every cell pays real money.', 'targets': [['report', '']], 'side': 'right', 't': 0, 'bt': 0})
        await scene('back (the raid button)', {'kind': 'do', 'gold': 'Press [Tab] to go back to the raid. Excel is your cover.', 'keyed': True, 'targets': [['taskRpg', '']], 'side': 'above', 't': 0, 'bt': 0})
        # ---- the phone on the desk: its own shape
        await scene('phone (the lying phone, its own shape)', {'kind': 'do', 'gold': 'Your phone buzzed. Click it to pick it up.', 'targets': [['phoneDesk', '']], 'side': 'right', 't': 0, 'bt': 0})
        # ---- the cost of a step's redraw (build included in the first)
        warm = sorted(cost)
        check(warm[len(warm) // 2] < 25, f'a warm redraw of the step is cheap here ({[round(c) for c in cost]} ms at x1, median {round(warm[len(warm) // 2])})')
        check(not errs, f'no page errors {errs[:2]}')
        await b.close()
    print(f'{len(fails)} FAILED' if fails else 'PASS')
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
