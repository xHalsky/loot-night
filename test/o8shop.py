# O8 (#464): the Shop's Extras, its two pages, and the gold dot, on Saturday with the real mouse. (Adapted from test/shop.py.)
# The Shop app (step 4.6, #55; grid doc 7i, 7f), with the real mouse: pick the idle phone up (the home screen has
# Messages and Shop), open the Shop, buy Flowers for her (Goodwill, then "tonight"), switch to For you, buy the
# lasting things (owned), Goblin Fuel up to the drawer's 8 (then "full"), the dog chew (his next visit later), the new
# phone listed as "soon"; the mini fridge starts the energy break at the can; Back goes home. Screenshots
# test/shots/shop_*.png and a sheet test/shots/shop_sheet.png next to stills 103, 111 and 112.
# (the redesign's reference stills are archived in the git tag design-archive-0.158: missing here, the sheet shows the build alone)
import asyncio, os
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
shots, fails = [], []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:500]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        async def shot(name, wait=250):
            await pg.wait_for_timeout(wait); path = f'test/shots/o8shop_{name}.png'; await pg.screenshot(path=path); shots.append((name, path))
        async def tap(act, arg=None):   # a phone button by its hit region
            hs = await pg.evaluate("()=>window.__lnPhone()")
            h = next((h for h in hs if h['act'] == act and (arg is None or h['arg'] == arg)), None)
            if not h: return False
            await pg.mouse.click(h['x'], h['y']); await pg.wait_for_timeout(250); return True
        await pg.add_init_script('window.__lnDay = 5'); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(500)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); n.phoneScript=[]; n.friendsLeft=0; g.cash = 2000; 0")
        await go('portal'); await pg.wait_for_timeout(700)
        ph = await pg.evaluate("()=>{const h=(window.__lootnight.deskHits||[]).find(h=>h.act==='phone'); return h ? [296 + (h.x + h.w / 2) * 2, (h.y + h.h / 2) * 2] : null}")
        await pg.mouse.move(*ph); await pg.mouse.down(); await pg.mouse.up(); await pg.wait_for_timeout(500)
        await shot('1_home_dot')
        check(await ev("n.shopSeen") != True, 'the dot is up: the Shop not opened tonight')
        check(await tap('phApp', 'shop'), 'the Shop is on the home screen')
        check(await ev("n.shopSeen") == True, 'opening the Shop clears the dot'); await shot('2_you')
        check(await tap('shopTab', 'extra'), 'the Extras tab is there'); await shot('3_extras_p1')
        check(await tap('shopBuy', 'rug'), 'the desk rug buys'); await shot('3b_bought', 900)
        check(await tap('shopPage', 'next'), 'Next page'); await shot('4_extras_p2')
        check(await tap('shopBuy', 'bomb') and await ev("g.goodwill") >= 15, 'the bath bomb buys (Goodwill)')
        check(await tap('shopPage', 'prev') and await ev("n.shopPage") == 0, 'back to page one')
        check(await tap('phApp', 'home'), 'Back to the home screen'); await shot('5_home_after')
        check(not errs, 'errors: ' + ('none' if not errs else errs[0]))
        await b.close()
    rows = [(n, Image.open(pth).convert('RGB')) for n, pth in shots]
    sheet = Image.new('RGB', (1280, len(rows) * 728), (20, 16, 26))
    for i, (n, im) in enumerate(rows): sheet.paste(im, (0, i * 728))
    sheet.save('test/shots/o8shop_sheet.png'); print('sheet', sheet.size, [n for n, _ in rows])
    print('PASS' if not fails else f'FAILED {len(fails)}')
asyncio.run(main())
