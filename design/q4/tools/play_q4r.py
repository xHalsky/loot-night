import asyncio, base64, sys, os
from playwright.async_api import async_playwright
MODE = sys.argv[1] if len(sys.argv) > 1 else 'keys'
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 1600, 'height': 1000})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'page', 'index.html'))); await pg.wait_for_timeout(2500)
        await pg.click('#v-game'); await pg.click('#q4r-play'); await pg.wait_for_timeout(300)
        n = [0]
        async def shot(tag):
            d = await pg.evaluate('''() => { const c = document.getElementById('game'); const o = document.createElement('canvas'); o.width = c.width * 2; o.height = c.height * 2; const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, o.width, o.height); return o.toDataURL('image/png'); }''')
            open(os.path.join(os.path.dirname(os.path.abspath(__file__)), f'out_p{MODE[0]}_{n[0]}.png'), 'wb').write(base64.b64decode(d.split(',')[1]))
            st = await pg.evaluate('(() => { const S = Q4R.S; return {T: Q4R.now.toFixed(1), wallet: S.shownWallet.toFixed(2), life: S.life.toFixed(2), saves: S.saves, intern: S.ownOf("intern"), vl: S.ownOf("vlookup"), title: S.title, promo: S.promoOn, full: S.full, ready: S.ready, charge: S.sortCharge.toFixed(1), gold: !!S.goldNow, cells: S.cells.filter(Boolean).length, acts: Q4R.ev.map(e => e.a[0]).join("")}; })()')
            print(n[0], tag, st); n[0] += 1
        async def S(): return await pg.evaluate("(() => { const S = Q4R.S; const g = (r) => [r[0] + Math.floor(r[2] / 2), r[1] + Math.floor(r[3] / 2)]; return {full: S.full, ready: S.ready, saveGold: S.saveGold, gold: S.goldNow ? g(q4rCell(S.goldNow.i)) : null, tot: S.full >= 0 ? g(q4rTot(S.full)) : null, save: g(q4rStep(2)), buy: g(q4rBuy(0)), buy1: g(q4rBuy(1)), title: S.tShown, charge: S.sortCharge, fillOk: S.fillOk, wallet: S.wallet, intern: S.ownOf('intern'), vl: S.ownOf('vlookup'), cost: S.costOf(Q4R_MAC[0]), cost1: S.costOf(Q4R_MAC[1]), promo: S.promoOn, sp: (q4rGold(S) || {}).a || null}; })()")
        async def click(x, y):
            r = await pg.evaluate('(() => { const c = document.getElementById("game"), r = c.getBoundingClientRect(); return [r.left, r.top, r.width / c.width]; })()')
            await pg.mouse.click(r[0] + (x + 0.5) * r[2], r[1] + (y + 0.5) * r[2]); await pg.wait_for_timeout(110)
        async def step_keys():
            s = await S()
            if s['promo']: await pg.keyboard.press('Enter'); return
            if s['fillOk'] and s['full'] < 0 and not s['ready']: await pg.keyboard.press('Control+d'); return
            if s['sp']: await pg.keyboard.press('Space'); return
            if s['ready']: await pg.keyboard.press('Control+s'); return
            if s['intern'] and s['wallet'] >= s['cost'] and s['intern'] < 3:
                await pg.keyboard.press('Alt+m'); await pg.wait_for_timeout(120); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(120); await pg.keyboard.press('Escape'); return
            if s['title'] >= 2 and s['vl'] < 1 and s['wallet'] >= s['cost1']:
                await pg.keyboard.press('Alt+m'); await pg.wait_for_timeout(120); await pg.keyboard.press('ArrowDown'); await pg.wait_for_timeout(120); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(120); await pg.keyboard.press('Escape'); return
            await pg.keyboard.press('jkl;asdf'[n[0] % 8])
        async def step_mouse():
            s = await S()
            if s['promo']: await click(237, 120); return
            if s['gold']: await click(*s['gold']); return
            if s['tot']: await click(*s['tot']); return
            if s['saveGold']: await click(*s['save']); return
            if s['title'] >= 1 and s['charge'] >= 1: await click(165, 31); return
            if s['fillOk'] and not s['ready'] and s['full'] < 0: await click(208, 31); return
            if s['wallet'] >= s['cost'] and s['intern'] < 3: await click(*s['buy']); return
            if s['title'] >= 2 and s['vl'] < 1 and s['wallet'] >= s['cost1']: await click(*s['buy1']); return
            if s['title'] >= 2: await click(258, 31); return
            await click(90 + (n[0] % 3) * 7, 100)
        step = step_keys if MODE == 'keys' else step_mouse
        # the first open, the first column, a gold total
        await shot('open')
        k = 0
        for t in range(700):
            await step(); await pg.wait_for_timeout(140); k += 1
            if t in (6, 60, 150, 300, 450, 699): await shot('t' + str(t))
        # every other click answers: busywork and locked
        if MODE != 'keys':
            for (x, y) in [(40, 16), (126, 31), (60, 31), (300, 90), (440, 190), (60, 212), (100, 170), (300, 160)]:
                await click(x, y)
            await shot('busy')
        print('errors', errs)
        await b.close()
asyncio.run(main())
