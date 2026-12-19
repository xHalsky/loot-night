# Goblin Fuel's rush and crash on screen (F5, #487), review only: a GIF at x2 of one fight with the webcam beside it. 3 s before, 4 s of
# the rush (the party's attacks, his wide eyes and his shoulders bobbing with his leg), 4 s of the crash (slumped, the slow blink), with
# the pips. Out: test/shots/fuelrush/rush_crash_x2.gif and stills rush_x2.png, crash_x2.png. After `npm run build`.
import asyncio, os, io
from playwright.async_api import async_playwright
from PIL import Image
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT = 'test/shots/fuelrush'; K = 2
BOX = (0, 0, 980, 490)   # her webcam and the game screen at x2 (kept at x2)
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K})
        await cx.add_init_script("window.__lnDay = 1; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {off: true, seen: {}, shows: {}}}))")
        pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda s: pg.evaluate(EV, s)
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'howtoClose'); await pg.wait_for_timeout(300)
        await ev("g.realLifeOff = true; g.heroes.forEach(h => h.level = 8); n.note = null; 0")
        await pg.evaluate(GO, 'portal')
        for _ in range(200):
            if await ev("n.location === 'dungeon' && n.phase === 'battle'"): break
            await pg.wait_for_timeout(100)
        await ev("n.enemies.forEach(e => { e.hp = e.maxHp = 99999; e.atk = 0 }); 0")
        frames = []
        async def grab(sec, label):
            t0 = asyncio.get_event_loop().time()
            while asyncio.get_event_loop().time() - t0 < sec:
                full = Image.open(io.BytesIO(await pg.screenshot(type='png'))).convert('RGB')
                im = Image.new('RGB', (296 + 664, 300), (12, 10, 16)); im.paste(full.crop((0, 340, 296, 512)), (0, 64)); im.paste(full.crop((316, 10, 980, 310)), (296, 0))   # him in the webcam, the fight with its corner
                frames.append(im); await pg.wait_for_timeout(60)
            return frames[-1]
        await grab(2.5, 'before')
        await ev("n.fuel = { rush: 4, crash: 0, cans: 1, billTired: 25, billCrash: 2 }; n.tired = 0; 0")
        rush = await grab(4, 'rush'); await pg.screenshot(path=f'{OUT}/rush_x2.png')
        await ev("n.fuel = { rush: 0, crash: 2, cans: 1, billTired: 0, billCrash: 0 }; n.tired = 25; 0")
        crash = await grab(4.5, 'crash'); await pg.screenshot(path=f'{OUT}/crash_x2.png')
        pal = [f.quantize(colors=96, method=Image.Quantize.MEDIANCUT) for f in frames]
        pal[0].save(f'{OUT}/rush_crash_x2.gif', save_all=True, append_images=pal[1:], duration=int(11000 / len(pal)), loop=0, optimize=False)
        print('frames', len(frames), 'errors', errs[:1])
        await b.close()
asyncio.run(main())
