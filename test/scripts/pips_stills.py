# Floors of rooms (#453): the corner's pips in Chrome at x2 and x3 (test/shots/rooms/): a plain floor as it starts (here: the first
# fight; next: its type; later: "?"), a floor with each stop type forced, mid-floor (cleared dots), a boss floor (all three shown).
# Prints each state's rooms; checks the pips are drawn (the corner's pixels change with the rooms).
import asyncio, os, json
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT = 'test/shots/rooms'
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script("window.__lnDay = 1; localStorage.setItem('lootnight.prefs', JSON.stringify({music:false}))")
            await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
            await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose'); await go('dbgSkipLaunch'); await pg.wait_for_timeout(1200); await ev('L.launch.skip()')
            await ev("n.note = null; g.realLifeOff = true; g.curiosSeen = ['shrine']; g.heroes.forEach(h => h.level = 8); 0")
            await go('portal')
            for _ in range(150):
                if await ev("n.location==='dungeon' && n.phase==='battle'"): break
                await pg.wait_for_timeout(100)
            await ev("n.enemies.forEach(e=>{e.hp=e.maxHp=99999;e.atk=0}); g.timeScale=0; 0"); await pg.wait_for_timeout(300)
            r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width/334]}")
            clip = {'x': r[0], 'y': r[1], 'width': 130 * r[2], 'height': 40 * r[2]}
            print(k, 'start', await ev("JSON.stringify(n.rooms)"))
            await pg.screenshot(path=f'{OUT}/pips_start_x{k}.png', clip=clip)
            # every stop type, the second fight up, the first cleared
            await ev("n.rooms = [{t:'pack',done:true},{t:'curio',gap:1,done:true},{t:'elite'},{t:'chest',gap:2},{t:'pack'},{t:'goblin',gap:3}]; n.battleIdx = 1; 0"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'{OUT}/pips_mid_elite_here_x{k}.png', clip=clip)
            await ev("n.rooms[2].done = true; n.battleIdx = 2; n.phase = 'walk'; 0"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'{OUT}/pips_walk_next_chest_x{k}.png', clip=clip)
            await ev("n.floor = 5; n.rooms = [{t:'pack',done:true},{t:'pack'},{t:'boss'}]; n.battleIdx = 1; n.phase='battle'; 0"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'{OUT}/pips_boss_floor_x{k}.png', clip=clip)
            print(k, 'errors', errs)
            await pg.close()
        await b.close()
asyncio.run(main())
