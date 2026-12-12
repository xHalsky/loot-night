# Run picks (RP1 to RP4) in Chrome: a Tuesday night in the dungeon, the run bar filling, PICK, PICK x3, the cards open (R pressed for
# real), a loud card, a relic choice; each at x2 and x3 (test/shots/rp/). Also checks R: it opens the cards and does nothing else (the
# battle's state, the party, the bag and the skills untouched). No pass/fail beyond R's check. After `npm run build`.
#   python3 test/scripts/rp_stills.py [2 3]
import asyncio, os, sys
from playwright.async_api import async_playwright
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
URL = 'file://' + os.path.abspath('dist/index.html'); OUT = 'test/shots/rp'
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def shot(pg, k, name):
    os.makedirs(OUT, exist_ok=True)
    await pg.wait_for_timeout(250)
    await pg.locator('#rpgArea').screenshot(path=f'{OUT}/{name}_x{k}.png')

async def run(b, k):
    pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    ev = lambda js: pg.evaluate(EV, js); go = lambda a, arg=None: pg.evaluate(GO, [a, arg])
    await pg.add_init_script('window.__lnDay = 1; window.__lnTutorials = false'); await pg.goto(URL); await pg.wait_for_timeout(500)
    await pg.mouse.click(5, 5)
    await go('newGame'); await pg.wait_for_timeout(300); await ev("L.launch.skip(); 0"); await go('voiceOk'); await go('howtoClose')
    await ev("g.realLifeOff = true; if (n.note) n.note.state = 'gone'; n.phoneScript=[]; n.friendsLeft=0; n.dog.nextAt=1e9; n.visit.nextAt=1e9; 0")
    await pg.wait_for_timeout(500)
    await go('portal'); await pg.wait_for_timeout(4000)
    for _ in range(80):
        if await ev("n.location === 'dungeon' && n.phase === 'battle'"): break
        await pg.wait_for_timeout(250)
    await ev("for (const h of g.heroes) { h.hp = 1e6; } 0")   # keep them standing while we look
    r = "n.run.rp"
    await ev(f"{r}.fill = 9; 0"); await shot(pg, k, 'bar_filling')
    await ev(f"{r}.fill = 0; {r}.earned = 1; {r}.waiting = 1; 0"); await pg.wait_for_timeout(400); await shot(pg, k, 'pick')
    await ev(f"{r}.earned = 3; {r}.waiting = 3; {r}.taken = ['shieldThrow', 'overflow']; {r}.earned = 5; 0"); await pg.wait_for_timeout(400); await shot(pg, k, 'pick_x3')
    # R, for real: it opens the cards and does nothing else
    before = await ev("JSON.stringify({ bag: g.bag.length, cd: g.heroes.map(h => h.cd), order: g.heroes.map(h => h.id), sel: n.selected, mon: n.monitor })")
    await pg.keyboard.press('r'); await pg.wait_for_timeout(300)
    after = await ev("JSON.stringify({ bag: g.bag.length, cd: g.heroes.map(h => h.cd), order: g.heroes.map(h => h.id), sel: n.selected, mon: n.monitor })")
    check(await ev(f"{r}.open") and before == after, f'x{k} R opens the cards and touches nothing else')
    await shot(pg, k, 'cards_open')
    if await ev("!!n.run.rp.offer"):
        await ev("n.run.rp.offer = ['shieldThrow' === n.run.rp.taken[0] ? 'chainFire' : 'shieldThrow', 'tally', 'reliquary']; 0"); await shot(pg, k, 'cards_loud')
        await ev("n.run.rp.offer = ['turnkeysChain', 'cellKey', 'gaolBell']; 0")
    await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
    check(not await ev(f"{r}.open") and await ev(f"{r}.waiting") == 3, f'x{k} Esc closes, the picks still wait')
    await go('dbgGaoler')   # the dev panel's forced kill: his still, then the floor map with his relic choice
    for _ in range(120):
        if await ev("!!n.relicUp"): break
        await pg.keyboard.press('Enter'); await pg.wait_for_timeout(250)
    check(await ev("n.relicUp === 'bailiff'"), f'x{k} after his still, the Gaoler\'s relic choice on the floor map')
    await pg.wait_for_timeout(300); await shot(pg, k, 'relic')
    check(not errs, f'x{k} no page errors {errs[:2]}')
    await pg.close()

async def main():
    ks = [int(a) for a in sys.argv[1:]] or [2, 3]
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in ks: await run(b, k)
        await b.close()
    print('\n' + ('ALL OK' if not fails else f'{len(fails)} FAILED'))
asyncio.run(main())
