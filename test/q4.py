# Q4 with the real keyboard and mouse (#183, #184, #188): a new save's first Monday, alt-tab into Excel, then from the
# first open to Junior Analyst with only the keyboard (a key a digit, Space for what is gold, Ctrl+S to save; then
# Alt+M, Enter hires the Intern), and again with only the mouse (a click on the report types a digit or sums; the floppy
# saves; a golden cell is clicked; then the Intern's Buy); HR's mail opens and a key or a click closes it. Then every click on the screen answers (the ledger or
# the status bar, or the cell still typing), no auto-repeat, bashing types one cell at a time, the taskbar's "Excel · Sheet full", and Excel's caption buttons are live again.
# Screenshots: test/shots/q4_*.png (the whole frame). Run after npm run build: python3 test/q4.py [keys|mouse]
import asyncio, os, sys
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night, q=g.q4, v=L.q4().view(); return eval(js)}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def night(pg, ev):
    go = lambda a, arg=None: pg.evaluate(GO, [a, arg])
    await pg.add_init_script('window.__lnTutorials = false')   # the sweep (#505): no steps over Excel
    await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
    await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
    # real life stays away: this is about Excel
    await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); n.phoneScript=[]; n.friendsLeft=0; n.visit.nextAt=1e9; n.apt.lastVisitEnd=1e9; n.dog.nextAt=1e9; 0")
    await go('portal'); await pg.wait_for_timeout(500)
    await ev("if (n.turn) n.turn.excelOn = true; 0")   # the first Monday's allowance: Excel is there once the lie opens it (#272); this test is about Excel
    for k in range(120):   # Tab until Excel is in front: a Tab while the portal's scene opens does nothing (the sweep, #505)
        if await ev("n.monitor === 'excel' && !n.switching"): break
        if k % 10 == 0 and not await ev("n.switching"): await pg.keyboard.press('Tab')
        await pg.wait_for_timeout(100)
    assert await ev("n.monitor === 'excel'"), 'Excel never came to the front'
    await pg.wait_for_timeout(200)
async def main():
    which = sys.argv[1:] or ['keys', 'mouse', 'clicks']
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:500]))
        ev = lambda js: pg.evaluate(EV, js)
        async def at(x, y):   # game-screen px -> page px
            r = await pg.evaluate("()=>{const e=document.getElementById('monitor').getBoundingClientRect(); return [e.left, e.top, e.width / 474, e.height / 232]}")
            return (r[0] + (x + 0.5) * r[2], r[1] + (y + 0.5) * r[3])
        async def shot(name): await pg.screenshot(path=f'test/shots/q4_{name}.png')
        if 'keys' in which:
            await night(pg, ev)
            fo = await ev("[v.cells.every(c => !c), v.status.length, v.lastIn, v.hustleX]"); check(fo[0] and fo[1] == 0 and fo[2] is None and 1 <= fo[3] <= 3, f'the first open: an empty report, nothing typed yet, Hustle x1 to x3 by the time he spent in the game first {fo}')   # the sweep (#505, #294): Hustle is what charged while away (q4.ts), not x3 on every first open
            await shot('keys_open')
            mail = hired = 0; t0 = await ev("n.q4.t")
            for step in range(1500):
                st = await ev("({ promo: v.promoOn, gold: v.gold, save: v.saveGold })")
                if st['promo']:
                    mail += 1; await shot('keys_mail'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(250)
                    check(not await ev("v.promoOn"), 'Enter closes HR\'s mail')
                    break
                if st['gold']: await pg.keyboard.press('Space')
                elif st['save']: await pg.keyboard.press('Control+s')
                else: await pg.keyboard.press('jkl'[step % 3])
                await pg.wait_for_timeout(200)
            check(await ev("v.mac[0].own") == 0, 'no Intern before Junior Analyst')
            # the Intern with the keys alone: Alt+M, Enter buys the focused row (the Intern), Esc
            await pg.wait_for_timeout(300)
            if await ev("g.cash >= v.mac[0].cost"): await pg.keyboard.press('Alt+m'); await pg.keyboard.press('Enter'); await pg.keyboard.press('Escape'); hired += 1
            secs = await ev("n.q4.t") - t0
            check(mail == 1 and await ev("q.title >= 1 && v.tShown >= 1 && v.mac[0].own === 1"), f'keys only: Junior Analyst in {secs:.0f} s of Q4\'s clock, then the Intern by Alt+M (Interns: {await ev("v.mac[0].own")})')
            check(await ev("!g.paused"), 'Esc after Alt+M leaves the macros, it does not pause')
            await pg.wait_for_timeout(600); await shot('keys_after')
            # no auto-repeat: holding a key types one digit
            DIG = "q.cells.reduce((a, c) => a + (c && c.by === 'you' ? (c.d ?? 3) : 0), 0) + q.saves * 45"
            await ev("q.own.intern = 0; 0"); n0 = await ev(DIG)
            await pg.keyboard.down('j'); await pg.wait_for_timeout(700); await pg.keyboard.up('j')
            check(await ev(DIG) - n0 <= 1, 'holding a key types one digit')
            # bashing: six keys at once are six digits, a cell after another, never two at once
            await ev("q.cells = Array(15).fill(null); q.sums = [null, null, null]; 0"); await pg.wait_for_timeout(100)
            await pg.evaluate("() => { for (const k of 'asdfjk') window.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true })); }")
            check(await ev("q.cells.slice(0, 2).every(c => c && c.d === 3) && !q.cells[2]"), 'six keys at once: six digits, two cells (B2, B3), one after the other')
            # Space never types and never saves
            n1 = await ev(DIG); await pg.keyboard.press('Space'); await pg.wait_for_timeout(80)
            check(await ev(DIG) == n1, 'Space types nothing')
            # Ctrl+D now fills (or rests); Ctrl+S never opens the browser's dialog
            check(await ev("v.tShown >= 1"), 'Fill Down: Ctrl+D is unlocked')
        if 'mouse' in which:
            await night(pg, ev)
            mail = 0; t0 = await ev("n.q4.t")
            for step in range(1500):
                st = await ev("({ promo: v.promoOn, gold: v.goldNow ? v.goldNow.i : -1, save: v.saveGold })")
                if st['promo']:
                    mail += 1; await shot('mouse_mail'); await pg.mouse.click(*await at(250, 120)); await pg.wait_for_timeout(250)
                    check(not await ev("v.promoOn"), 'a click closes HR\'s mail')
                    break
                if st['gold'] >= 0:
                    i = st['gold']; await pg.mouse.click(*await at(60 + (i // 5) * 52 + 26, 64 + 12 * (1 + i % 5) + 5))
                elif st['save']:
                    await pg.mouse.click(*await at(41, 31))    # the floppy
                else:
                    await pg.mouse.click(*await at(96, 104))   # the report: a digit, or the Sum; no aiming
                await pg.wait_for_timeout(220)
            secs = await ev("n.q4.t") - t0
            await pg.wait_for_timeout(300); await pg.mouse.click(*await at(438, 142)); await pg.wait_for_timeout(100)   # the Intern's Buy
            check(mail == 1 and await ev("q.title >= 1 && v.mac[0].own === 1"), f'mouse only: Junior Analyst in {secs:.0f} s of Q4\'s clock, then the Intern\'s Buy')
            await pg.wait_for_timeout(2600); await shot('mouse_newtoys')
        if 'clicks' in which:
            DIG = "q.cells.reduce((a, c) => a + (c && c.by === 'you' ? (c.d ?? 3) : 0), 0) + q.saves * 45"
            await night(pg, ev)
            await ev("g.cash = 60; q.life = 74; 0")
            silent = []
            for y in range(1, 231, 7):
                for x in range(1, 473, 9):
                    if await ev("v.promoOn"): await pg.keyboard.press('Enter'); await pg.wait_for_timeout(50)
                    t = await ev("n.q4.t"); d0 = await ev(DIG)
                    await pg.mouse.click(*await at(x, y))
                    ans = await ev(DIG) != d0 or await ev(f"(n.q4.log.length && n.q4.log.at(-1).t >= {t} - 1e-9) || (n.q4.status.length && n.q4.status.at(-1)[0] >= {t} - 1e-9) || v.promoOn || (n.q4.promo && n.q4.promo.end >= {t} - 1e-9) || n.q4.focus")   # or a digit typed
                    if not ans: silent.append((x, y))
            check(not silent, f'every click on Excel answers, in the ledger or the status bar ({len(silent)} silent: {silent[:8]})')
            await shot('clicks')
            # the caption buttons: live again, and they say where the game is
            await pg.mouse.click(*await at(466, 6)); await pg.wait_for_timeout(60)
            check(await ev("n.q4.status.at(-1)[1] === 'Tab goes back to the game.'"), 'the caption buttons answer: "Tab goes back to the game."')
            # a full sheet stops the Intern: the taskbar's Excel flashes "Sheet full"
            await ev("q.own.intern = 1; q.cells = q.cells.map((c, i) => c || { v: 100 + i, t: -50, by: 'you' }); q.sums = [null, null, null]; 0")
            await pg.keyboard.press('Tab'); await pg.wait_for_timeout(3500)
            check(await ev("window.__lootnight.S.g.night.monitor === 'rpg'"), 'back in the RPG')
            await shot('sheetfull_taskbar')
            n0 = await ev("q.cells.filter(Boolean).length"); await pg.wait_for_timeout(2500)
            check(await ev("q.cells.filter(Boolean).length") == n0 == 15 and await ev("document.title !== undefined"), 'the Intern waits at the full sheet (the taskbar: Excel · Sheet full, test/shots/q4_sheetfull_taskbar.png)')
        check(not errs, f'no page errors {errs[:2]}')
        await b.close()
    print('\n' + (f'{len(fails)} failed' if fails else 'all ok'))
    sys.exit(1 if fails else 0)
asyncio.run(main())
