# Gold sinks in the town panel (#221): the Merchant's Gamble page (whose class gear, six slots with the price, a
# gamble's reveal) and the Forge's Reroll page (an item's lines with the price, then the old line and two new ones).
# Writes test/shots/sink_*.png.
import asyncio, os
from playwright.async_api import async_playwright
GO = "([a,g])=>{const e=document.createElement('button'); e.dataset.act=a; if(g!=null) e.dataset.arg=g; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, msg): print(('ok   ' if ok else 'FAIL ') + msg); (None if ok else fails.append(msg))
SP = (668, 12, 1278, 478)
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        ev = lambda js: pg.evaluate(EV, js)
        go = lambda a, g=None: pg.evaluate(GO, [a, g])
        await pg.add_init_script('window.__lnDay = 5'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await go('newGame'); await pg.wait_for_timeout(1500)
        await pg.click('#skipIntro'); await pg.wait_for_timeout(2500)
        await ev("(g.realLifeOff = true, g.tutOff = true, g.gold = 3000, g.record = 9, 0)")
        box = await pg.evaluate("()=>{const r=document.getElementById('spArea').getBoundingClientRect(); return {x:r.left,y:r.top,w:r.width,h:r.height}}")
        async def shot(name, keep=False):
            if not keep: await pg.mouse.move(5, 5); await pg.wait_for_timeout(150)
            await pg.screenshot(path=f'test/shots/sink_{name}.png', clip={'x': box['x'] - 4, 'y': box['y'], 'width': box['w'] + 8, 'height': box['h']})
        async def hover_hit(pred):
            pos = await pg.evaluate("([pred,b])=>{const h=[...window.__lnTips.hits().panel].reverse().find(eval(pred)); return h && {x:b.x+(h.x+h.w/2)/140*b.w, y:b.y+(h.y+h.h/2)/232*b.h}}", [pred, box])
            if pos: await pg.mouse.move(pos['x'], pos['y']); await pg.wait_for_timeout(350)
            return pos
        await go('townSpot', 'merchant'); await pg.wait_for_timeout(300)
        check(await ev("n.svcMode") == 'sell', 'the Merchant opens on Sell')
        await go('svcMode', 'gamble'); await pg.wait_for_timeout(400)
        await shot('gamble')
        await hover_hit("h=>h.act==='gamble'"); await shot('gamble_tip', True)
        t = await pg.evaluate("()=>window.__lnTips.now().key"); print('  ', t.replace('\n', ' / ')); check('Pay ' in t and '%' in t, 'a slot says the price and the odds')
        await go('gambleFor', 'healer'); await pg.wait_for_timeout(200)
        g0 = await ev("g.gold")
        await go('gamble', 'armor'); await pg.wait_for_timeout(2300)
        it = await ev("(()=>{const it=g.bag[g.bag.length-1].item; return {slot:it.slot, cls:it.cls, r:it.rarity, name:it.name}})()")
        check(it['slot'] == 'armor' and it['cls'] == 'healer' and await ev("g.gold") < g0, f'gambled the priest an armor: {it}')
        await shot('gamble_reveal')
        await go('svcClose'); await go('townSpot', 'forge'); await pg.wait_for_timeout(200)
        await go('svcMode', 'reroll'); await pg.wait_for_timeout(200)
        await ev("(()=>{const x=g.bag.find(e=>e.kind==='item' && e.item.identified && e.item.affixes.length>1); return x && (n.svcPick=[x.id])})()")
        if not await ev("n.svcPick && n.svcPick.length"):
            await go('svcMode', 'salvage'); await go('svcClose'); await go('townSpot', 'merchant'); await go('svcMode', 'gamble')
            for _ in range(12):
                await go('gamble', 'ring'); await pg.wait_for_timeout(50)
                if await ev("g.bag.some(e=>e.kind==='item' && e.item.identified && e.item.affixes.length>1)"): break
            await go('svcClose'); await go('townSpot', 'forge'); await go('svcMode', 'reroll')
            await ev("(()=>{const x=g.bag.find(e=>e.kind==='item' && e.item.identified && e.item.affixes.length>1); return x && (n.svcPick=[x.id])})()")
        await pg.wait_for_timeout(400); await shot('reroll')
        await hover_hit("h=>h.act==='rerollLine'"); await shot('reroll_tip', True)
        await go('rerollLine', '1'); await pg.wait_for_timeout(300)
        check(await ev("!!n.reroll && n.reroll.options.length===3"), 'a paid reroll offers three lines')
        await shot('reroll_pick')
        await go('rerollKeep', '1'); await pg.wait_for_timeout(200)
        check(await ev("!n.reroll"), 'a line taken')
        check(not errs, f'no page errors {errs[:1]}')
        await b.close()
    print('FAILS: ' + str(fails) if fails else 'all ok')
asyncio.run(main())
