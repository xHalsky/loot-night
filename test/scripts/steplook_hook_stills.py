# #473: the step's look at x2 and x3 from the game's stills hook (no bot): the steps whose state can be set up directly.
# python3 test/scripts/steplook_hook_stills.py  ->  docs/review/step-look/hook_{name}_x{k}.png and hook_steps.json (box, arrow, fallback)
import asyncio, os, json
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT = 'docs/review/step-look'
async def main():
    os.makedirs(OUT, exist_ok=True); recs = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script("window.__lnDay = 0; localStorage.setItem('lootnight.prefs', JSON.stringify({music:false}))")
            await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
            await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose'); await go('dbgSkipLaunch'); await pg.wait_for_timeout(1200); await ev('L.launch.skip()')
            await ev("n.turn=null; g.timeScale=1; 0"); await pg.wait_for_timeout(300)
            async def shot(name, step):
                await pg.evaluate("o=>window.__lnStep.show(o)", step); await pg.wait_for_timeout(200)
                r = await pg.evaluate("o=>window.__lnStep.show(o)", step); await pg.wait_for_timeout(150)
                await pg.screenshot(path=f'{OUT}/hook_{name}_x{k}.png'); recs.append({'name': name, 'k': k, 'rect': r['rect'], 'arrow': r['arrow'], 'fallback': r['fallback'], 'overflow': r['overflow'], 'shape': r['shapeBounds']})
            # town, before the dungeon
            await shot('portal', {'kind': 'do', 'gold': 'Click the cathedral to start the raid.', 'targets': [['portal', '']], 'side': 'below', 't': 0, 'bt': 0})
            await shot('merchant', {'kind': 'do', 'gold': 'Sell what nobody wears. Click the Merchant.', 'targets': [['merchant', '']], 'side': 'below', 't': 0, 'bt': 0})
            await pg.evaluate("()=>window.__lnStep.hide()")
            # her door, the lean's first step (her panel's own rectangle)
            await shot('lean1', {'kind': 'do', 'page': "(She's on the couch. I could take a look.)", 'gold': 'Hold your door open to lean in.', 'targets': [['door', '']], 'side': 'right', 't': 0, 'bt': 0})
            await pg.evaluate("()=>window.__lnStep.hide()")
            # the dungeon
            await go('portal')
            for _ in range(150):
                if await ev("n.location==='dungeon' && n.phase==='battle'"): break
                await pg.wait_for_timeout(100)
            await ev("n.enemies.forEach(e=>{e.hp=e.maxHp=99999;e.atk=0}); g.timeScale=0; const it=L.genItem(2); it.identified=true; g.bag.push({kind:'item', id:'stillgear', item:it}); 0"); await pg.wait_for_timeout(400)
            await shot('skills', {'kind': 'do', 'page': "(The party fights on its own. The big moves are up to me.)", 'gold': "Press [1] to use Dutch's skill.", 'keyed': True, 'targets': [['skill1', '']], 'side': 'above', 't': 0, 'bt': 0})
            await shot('gear', {'kind': 'do', 'gold': 'Dutch can wear this. Right-click it to put it on.', 'targets': [['bagItem', 'stillgear']], 'side': 'left', 't': 0, 'bt': 0})
            await shot('steps', {'kind': 'do', 'page': "(She's coming!)", 'gold': 'Press [Tab]. Excel hides the game.', 'keyed': True, 'targets': [['taskExcel', '']], 'side': 'above', 't': 0, 'bt': 0})
            await shot('lie_p3', {'kind': 'story', 'page': "(One hour, I said. The raid's on that button. One click and I'm back.)", 'done': True, 'targets': [['taskRpg', '']], 'side': 'above', 't': 0, 'bt': 0})
            await shot('bed', {'kind': 'story', 'page': "(She went to bed alone. I said one hour.)", 'done': True, 'targets': [], 't': 0, 'bt': 0})
            await pg.evaluate("()=>window.__lnStep.hide()"); await pg.keyboard.press('Tab'); await pg.wait_for_timeout(500)
            await shot('cover', {'kind': 'do', 'gold': 'Type anything. Every cell pays real money.', 'targets': [['report', '']], 'side': 'right', 't': 0, 'bt': 0})
            await shot('phone', {'kind': 'do', 'gold': 'Your phone buzzed. Click it to pick it up.', 'targets': [['phoneDesk', '']], 'side': 'right', 't': 0, 'bt': 0})
            print(k, 'errors', errs[:2]); await pg.close()
        await b.close()
    json.dump(recs, open(f'{OUT}/hook_steps.json', 'w'), indent=1)
    for r in recs: print(r['name'], r['k'], r['rect'], (r['arrow'] or {}).get('side'), 'FALLBACK' if r['fallback'] else '')
asyncio.run(main())
