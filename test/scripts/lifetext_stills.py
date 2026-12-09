# Her life texts (J5): one of hers over the lying phone, the longest line, at x2 and x3 (no pass/fail; test/shots/lifetext_*.png).
import asyncio, os
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true})); e.remove();}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
            await pg.add_init_script('window.__lnDay = 4'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
            await pg.evaluate(GO, ['newGame', None]); await pg.wait_for_timeout(300); await pg.evaluate(GO, ['howtoClose', None]); await pg.evaluate(GO, ['dbgSkipLaunch', None])
            await pg.wait_for_timeout(800)
            await pg.evaluate(EV, "n.apt.activity = 'tv'; n.visit.stage = 'idle'; n.life = { left: 1, at: 0, sent: ['This show is unhinged.', 'Who writes this.', \"The smart one is dead. I'm in mourning.\", 'Mia says hi. Mia says a lot, actually.', 'The dog snores like a grown man.', \"Found your hoodie. It's mine now.\"] }; n.herTextAt = null; 0")
            for _ in range(40):
                if await pg.evaluate(EV, "n.life.left === 0"): break
                await pg.wait_for_timeout(100)
            await pg.wait_for_timeout(400)
            print(k, await pg.evaluate(EV, "(g.herThread||[]).slice(-1)[0]?.text"))
            await pg.screenshot(path=f'test/shots/lifetext_x{k}.png'); await pg.close()
        await b.close()
asyncio.run(main())
