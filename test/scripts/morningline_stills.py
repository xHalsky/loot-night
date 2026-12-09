# Her morning line (J6): the morning screen for each of the eight ways a night ends (lines doc §8), the line typed in, at x2;
# the longest also at x3 and mid-typing. No pass/fail; test/shots/morningline_*.png and the contact sheet morningline_sheet.png.
import asyncio, os
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})); e.remove();}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
CASES = [
  ('unplugged', "Object.assign(g.results, {ending:'unplugged', mood:100, catches:2, caught:true})"),
  ('caught3', "Object.assign(g.results, {ending:'sleep', mood:40, catches:3, caught:true})"),
  ('red', "Object.assign(g.results, {ending:'sleep', mood:90, catches:1, caught:true})"),
  ('dawn', "Object.assign(g.results, {ending:'dawn', mood:40, catches:0, caught:false})"),
  ('bed', "Object.assign(g.results, {ending:'sleep', coming:true, mood:10, catches:0, caught:false})"),
  ('caught', "Object.assign(g.results, {ending:'sleep', coming:false, mood:40, catches:1, caught:true})"),
  ('sweet', "Object.assign(g.results, {ending:'sleep', mood:10, catches:0, caught:false}); g.results.goals.sweet = true"),
  ('otherwise', "Object.assign(g.results, {ending:'sleep', mood:40, catches:0, caught:false}); g.results.goals.sweet = false"),
]
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k}); ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script('window.__lnDay = 3'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
            await pg.evaluate(GO, ['newGame', None]); await pg.wait_for_timeout(300); await pg.evaluate(GO, ['howtoClose', None])
            await ev("n.mood = 100; 0")
            for _ in range(200):
                if await ev("g.screen === 'results'"): break
                await pg.wait_for_timeout(50)
            await pg.evaluate(GO, ['morning', None]); await pg.wait_for_timeout(300)
            for name, js in (CASES if k == 2 else CASES[:1]):
                await ev(js + "; 0"); await pg.wait_for_timeout(60)
                if k == 2 and name == 'unplugged':
                    await pg.wait_for_timeout(450); await pg.screenshot(path='test/shots/morningline_typing.png')
                await pg.wait_for_timeout(1800)
                print(name, await ev("L.endFrames.morningView().her.line"))
                await pg.screenshot(path=f'test/shots/morningline_{name}_x{k}.png')
            await pg.close()
        await b.close()
    ims = [Image.open(f'test/shots/morningline_{c[0]}_x2.png').resize((640, 360)) for c in CASES]
    sheet = Image.new('RGB', (1280, 1440))
    for i, im in enumerate(ims): sheet.paste(im, ((i % 2) * 640, (i // 2) * 360))
    sheet.save('test/shots/morningline_sheet.png')
asyncio.run(main())
