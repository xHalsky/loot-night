# O1 (#457): the step's look, rendered by the game over a live frame, x2 and x3 (docs/review/onboarding/step_*):
# a do step (gear: the item and the hero's gear slot cut out), a see step (listen: the last-heard line), a story page (lie p3, the
# arrow on the raid's taskbar button: Paweł 2026-12-14 17:46); and the spotlight across layers (three cut-outs in one frame:
# the monitor's skill bar, her panel, the desk's taskbar). Checks: inside each cut-out the game's own pixels (no checker), outside
# every pixel dimmed (#473: shaded, half of them the void checker); the arrow at the first target.
import asyncio, os, json
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
DIM = "([x,y,w,h])=>{const c=document.getElementById('coachArea'),d=c.getContext('2d').getImageData(x,y,w,h).data;let k=0;for(let i=0;i<d.length;i+=4)if(d[i+3])k++;return k/(d.length/4)}"
OUT = 'docs/review/onboarding'
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
LIE3 = "(One hour, I said. The raid's on that button. One click and I'm back.)"
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script("window.__lnDay = 0; localStorage.setItem('lootnight.prefs', JSON.stringify({music:false}))")
            await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
            await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose'); await go('dbgSkipLaunch'); await pg.wait_for_timeout(1200); await ev('L.launch.skip()')
            await ev("n.turn=null; g.timeScale=1; 0"); await pg.wait_for_timeout(300)
            await go('portal')
            for _ in range(150):
                if await ev("n.location==='dungeon' && n.phase==='battle'"): break
                await pg.wait_for_timeout(100)
            await ev("n.enemies.forEach(e=>{e.hp=e.maxHp=99999;e.atk=0}); g.timeScale=0; const it=L.genItem(2); it.identified=true; g.bag.push({kind:'item', id:'stillgear', item:it}); 0"); await pg.wait_for_timeout(400)
            acts = await ev("JSON.stringify(L.itemUi.hits().filter(h=>h.act==='bagCell'||h.act==='gearCell').map(h=>[h.act,h.arg]).slice(0,30))")
            bi = await ev("String(g.bag.findIndex(e=>e.id==='stillgear'))")
            gear = await ev("(()=>{const it=g.bag.find(e=>e.id==='stillgear').item; return it.slot})()")
            # the do step: gear
            r = await pg.evaluate("o=>window.__lnStep.show(o)", {'kind': 'do', 'gold': 'Dutch can wear this. Right-click it to put it on.', 'targets': [['bagItem', 'stillgear'], ['gearSlot', gear]], 'side': 'left', 't': 1, 'bt': 0})
            await pg.wait_for_timeout(150); await pg.screenshot(path=f'{OUT}/step_do_gear_x{k}.png')
            c = r['rects'][0]
            check(c is not None, f'x{k}: gear: its target found ({acts})')
            if c:
                check(await pg.evaluate(DIM, [c[0], c[1], c[2], c[3]]) == 0, f'x{k}: gear: the item shows through (no checker in the cut-out)')
            check(await pg.evaluate(DIM, [0, 0, 120, 120]) > 0.95, f'x{k}: outside: every pixel dimmed (#473: shaded down, half of them the void checker)')
            check(r['arrow'] is not None, f"x{k}: gear: the arrow at the item ({r['arrow']})")
            # the see step: listen (her panel's last-heard line)
            await ev("n.apt.heard='living'; n.apt.heardWhat='TV'; n.apt.heardAt=n.threat; 0"); await pg.wait_for_timeout(300)
            r = await pg.evaluate("o=>window.__lnStep.show(o)", {'kind': 'see', 'page': "(That's Jessie in the living room. I can tell where she is by the sounds.)", 'done': True, 'targets': [['heard', '']], 'side': 'right', 't': 0, 'bt': 0})
            await pg.wait_for_timeout(150); await pg.screenshot(path=f'{OUT}/step_see_listen_x{k}.png')
            check(r['rects'][0] is not None and r['arrow'] is not None and r['rows'] >= 1, f'x{k}: listen: the line cut out, the arrow, his thought')
            # the story page: lie p3, the arrow on the raid's taskbar button
            r = await pg.evaluate("o=>window.__lnStep.show(o)", {'kind': 'story', 'page': LIE3, 'done': True, 'targets': [['taskRpg', '']], 'side': 'above', 't': 0, 'bt': 0})
            await pg.wait_for_timeout(150); await pg.screenshot(path=f'{OUT}/step_story_lie3_x{k}.png')
            check(r['rects'][0] is not None and r['arrow'] is not None, f"x{k}: lie p3: the arrow on the raid's taskbar button")
            # the spotlight across layers: three cut-outs at once
            r = await pg.evaluate("o=>window.__lnStep.show(o)", {'kind': 'see', 'page': '(Three places at once.)', 'targets': [['skill1', ''], ['heard', ''], ['taskRpg', '']], 't': 0, 'bt': 0})
            await pg.wait_for_timeout(150); await pg.screenshot(path=f'{OUT}/step_three_cutouts_x{k}.png')
            ins = [await pg.evaluate(DIM, [q[0], q[1], q[2], q[3]]) for q in r['rects'] if q]
            check(len(ins) == 3 and all(v == 0 for v in ins), f'x{k}: three cut-outs on three layers in one frame: each shows the game ({ins})')
            check(not errs, f'x{k}: no page errors {errs[:2]}')
            await pg.close()
        await b.close()
    print(f'{len(fails)} FAILED' if fails else 'PASS')
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
