# Flee (#454) and the Halo Shard (#455) in Chrome at x2 and x3: the FLEE plate under the corner, dimmed in a boss fight; the bag's
# crimson ring on this floor's finds; the window's three variants (the grace period, this floor's finds with gold, with a shard),
# its guard, a click outside and Esc as STAY; a real click on FLEE: the run-off, then town with floor 3's finds gone and the earlier
# floor's banked; Moonwell 32 only on the window. Stills test/shots/flee/.
import asyncio, os
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT = 'test/shots/flee'
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
SETUP = """(()=>{ const mk = fl => { const it = L.genItem(3); it.identified = true; it.run = true; it.fl = fl; return { kind: 'item', id: 'f' + fl + Math.random().toString(36).slice(2), item: it, run: true, fl }; };
  g.gaolerDown = %s; g.checkpoints = %s; n.run.startFloor = 2; n.floor = 3; n.run.gold = 100; n.floorGold0 = 70; g.bag = [mk(2), mk(3), mk(3), mk(3)%s]; n.enemies.forEach(e => { e.hp = e.maxHp = 99999; e.atk = 0 }); return 0 })()"""
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script("window.__lnDay = 2; localStorage.setItem('lootnight.prefs', JSON.stringify({music:false}))")
            await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
            await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose'); await go('dbgSkipLaunch'); await pg.wait_for_timeout(1200); await ev('L.launch.skip()')
            await ev("n.note = null; g.realLifeOff = true; 0"); await go('portal')
            for _ in range(150):
                if await ev("n.location==='dungeon' && n.phase==='battle'"): break
                await pg.wait_for_timeout(100)
            r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width/334]}")
            at = lambda x, y: (r[0] + x * r[2], r[1] + y * r[2])
            full = {'x': r[0], 'y': r[1], 'width': 334 * r[2], 'height': 232 * r[2]}
            async def hit(act):
                h = await ev(f"(L.tut.hits().live.find(h => h.act === '{act}') || null)")
                return at(h['x'] + h['w'] / 2, h['y'] + h['h'] / 2) if h else None
            # grace period variant
            await ev(SETUP % ('false', '[1]', '')); await pg.wait_for_timeout(300)
            pt = await hit('fleeOpen'); check(pt is not None, f'x{k}: the FLEE plate under the corner')
            await pg.screenshot(path=f'{OUT}/plate_x{k}.png', clip={'x': r[0], 'y': r[1], 'width': 120 * r[2], 'height': 60 * r[2]})
            await pg.mouse.click(*pt); await pg.wait_for_timeout(250)
            check(await ev("!!n.flee"), f'x{k}: a real click opens the window')
            await pg.screenshot(path=f'{OUT}/window_grace_x{k}.png', clip=full)
            await pg.mouse.click(*at(10, 220)); await pg.wait_for_timeout(250)
            check(await ev("!n.flee"), f'x{k}: a click outside is STAY')
            # this floor's finds, gold
            await ev(SETUP % ('true', '[1, 6]', '')); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'{OUT}/bag_crimson_x{k}.png')
            await pg.mouse.click(*(await hit('fleeOpen'))); await pg.wait_for_timeout(150)
            await pg.mouse.click(*(await hit('fleeGo'))); check(await ev("!!n.flee && n.fleeing == null"), f'x{k}: nothing answers in its first 0.35 s')
            await pg.wait_for_timeout(300); await pg.screenshot(path=f'{OUT}/window_items_x{k}.png', clip=full)
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(200); check(await ev("!n.flee && !g.paused"), f'x{k}: Esc is STAY (no pause)')
            # with a shard
            await ev(SETUP % ('true', '[1, 6]', ", { kind: 'shard', id: 'sh1' }")); await pg.wait_for_timeout(200)
            await pg.mouse.click(*(await hit('fleeOpen'))); await pg.wait_for_timeout(450)
            await pg.screenshot(path=f'{OUT}/window_shard_x{k}.png', clip=full)
            check(await hit('fleeShard') is not None, f'x{k}: with a shard, its button')
            await pg.mouse.click(*(await hit('fleeGo'))); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f'{OUT}/runoff_x{k}.png', clip=full)
            for _ in range(40):
                if await ev("n.location === 'town' && n.fleeing == null"): break
                await pg.wait_for_timeout(100)
            check(await ev("n.location === 'town' && g.bag.filter(e=>e.kind==='item').length === 1 && g.bag.every(e=>!e.run)"), f"x{k}: a real Flee: in town, floor 3's finds gone, floor 2's banked")
            # dimmed in a boss fight
            await go('portal')
            for _ in range(150):
                if await ev("n.location==='dungeon' && n.phase==='battle'"): break
                await pg.wait_for_timeout(100)
            await ev("n.enemies[0].boss = true; n.enemies.forEach(e => { e.hp = e.maxHp = 99999; e.atk = 0 }); 0"); await pg.wait_for_timeout(300)
            check(await hit('fleeOpen') is None and await ev("!!L.tut.hits().live.find(h => h.tip && h.tip.includes('Not while the boss stands.'))"), f'x{k}: in a boss fight the plate is dimmed, its tooltip says why')
            await pg.screenshot(path=f'{OUT}/plate_boss_x{k}.png', clip={'x': r[0], 'y': r[1], 'width': 120 * r[2], 'height': 60 * r[2]})
            check(not errs, f'x{k}: no page errors {errs[:2]}')
            await pg.close()
        await b.close()
    print(f'{len(fails)} FAILED' if fails else 'PASS')
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
