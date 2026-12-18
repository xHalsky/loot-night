# Goblin Fuel's rush (the fuel rush F2, #484) in Chrome, review only: a GIF at x2 of the same fight without a rush, in a rush at x1.5
# and at x2 (the heroes' swings: their length is fixed, SWING_SEC 0.42 s, so a fast enough attack cuts the last one short), and stills of
# the status row's rush and crash entries with their tooltips under the real mouse, at x2 and x3 (test/shots/fuelrush/). After `npm run build`.
import asyncio, os, io, base64
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT = 'test/shots/fuelrush'
FUEL = "n.fuel = {rush: %d, crash: %d, cans: %d, billTired: %d, billCrash: %d}; 0"
async def shot(pg):
    u = await pg.evaluate("()=>document.getElementById('rpgArea').toDataURL()")
    return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
async def setup(b, k):
    pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
    await pg.add_init_script("window.__lnDay = 4; localStorage.setItem('lootnight.prefs', JSON.stringify({music:false}))")
    await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
    await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose')
    await ev("n.note = null; g.realLifeOff = true; g.heroes.forEach(h => h.level = 8); g.monsters = 3; n.turn = null; 0")
    await go('portal')
    for _ in range(150):
        if await ev("n.location==='dungeon' && n.phase==='battle'"): break
        await pg.wait_for_timeout(100)
    return pg, ev, errs
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        # the GIF: the same fight three ways, 5 s each (frames every 50 ms of real time)
        pg, ev, errs = await setup(b, 2)
        await ev("n.enemies.forEach(e=>{e.hp=e.maxHp=99999; e.atk=0}); 0")
        frames = []
        for label, mult, rush in (('no rush', 2, 0), ('rush x1.5', 1.5, 99), ('rush x2', 2, 99)):
            await ev(FUEL % (rush, 0, 1, 25, 2))
            await pg.evaluate(f"()=>window.__lootnight.fuelMult && window.__lootnight.fuelMult({mult})")
            for _ in range(100):
                im = await shot(pg); frames.append((label, im)); await pg.wait_for_timeout(50)
        gif = [im.resize((im.width * 2, im.height * 2), Image.NEAREST) for _, im in frames]
        gif[0].save(f'{OUT}/rush_fight_x2.gif', save_all=True, append_images=gif[1:], duration=50, loop=0)
        print('gif frames', len(gif), 'errors', errs)
        await pg.close()
        # the status row's entries and their tooltips (the real mouse), x2 and x3
        for k in (2, 3):
            pg, ev, errs = await setup(b, k)
            await ev("n.enemies.forEach(e=>{e.hp=e.maxHp=99999; e.atk=0}); g.timeScale=0; 0")
            r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width/334]}")
            for name, js in (('rush', FUEL % (4, 0, 1, 25, 2)), ('crash', FUEL % (0, 2, 1, 0, 0))):
                await ev(js); await pg.wait_for_timeout(300)
                hit = await ev("(L.tut.hits().live || []).find(h => (h.tip || '').includes(" + ("'Goblin Fuel'" if name == 'rush' else "'Sugar crash'") + "))")
                if hit:
                    await pg.mouse.move(r[0] + (hit['x'] + hit['w'] / 2) * r[2], r[1] + (hit['y'] + hit['h'] / 2) * r[2]); await pg.wait_for_timeout(500)
                await pg.screenshot(path=f'{OUT}/row_{name}_x{k}.png')
                print(k, name, 'hit', bool(hit))
                await pg.mouse.move(2, 2)
            print(k, 'errors', errs)
            await pg.close()
        await b.close()
asyncio.run(main())
