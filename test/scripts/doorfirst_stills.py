# Her first line at your door by why she came (N4, #448): a peek past the mark, at full and her own, as she arrives; stills x2 and
# x3 (test/shots/noise/door_*). No pass/fail beyond page errors and the bubble's text.
import asyncio, os
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
URL = 'file://' + os.path.abspath('dist/index.html')
async def main():
    os.makedirs('test/shots/noise', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script('window.__lnDay = 1'); await pg.goto(URL); await pg.wait_for_timeout(500)
            await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose'); await go('dbgSkipLaunch'); await pg.wait_for_timeout(1200); await ev('L.launch.skip()')
            await ev("n.turn=null; n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.note=null; Object.assign(n.apt,{activity:'tv',room:'living',moving:0,t:500,calm:999,calmHard:true}); 0")
            for cause in ('soon', 'full', 'own'):
                await ev(f"n.monitor='excel'; n.switching=null; n.say=[]; Object.assign(n.visit,{{stage:'handle',t:0,kind:'peek',cause:'{cause}',fake:false,lean:false,woke:false,ask:undefined,result:''}}); 0")
                await pg.wait_for_timeout(1500)
                print(k, cause, await ev("L.herView().say"))
                await pg.screenshot(path=f'test/shots/noise/door_{cause}_x{k}.png')
                await ev("n.visit.stage='idle'; n.visit.t=0; n.say=[]; 0"); await pg.wait_for_timeout(300)
            print('errors', errs)
            await pg.close()
        await b.close()
asyncio.run(main())
