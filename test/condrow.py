# The floor's condition in the status row (#451, claude/loot-night-floor-condition-icon.md) in Chrome at x2 and x3: on each condition
# floor its map icon on the iron plaque, pinned to the corner slot, "floor" under it; the real mouse's tooltip = the path card's
# lines with the bullets, ending "Until the next floor."; nothing on a plain floor, on the floor map, in town; with 15 states it
# stays and "+N" folds the others; a curio card and a boss winding up don't cover it. Stills test/shots/status/cond_*.
# Run after `npm run build`.
import asyncio, os, json
from playwright.async_api import async_playwright
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
PX = "([x,y])=>{const c=document.getElementById('rpgArea'),k=c.width/334,d=c.getContext('2d').getImageData(Math.floor(x*k),Math.floor(y*k),1,1).data;return d[0]+','+d[1]+','+d[2]}"
MANY = ("n.lastStand=4; n.taunt=3; n.ward=4; n.smoke=2; n.heist=6; n.sanctuary=3; n.frenzy=[1.2,2,2.8]; n.sulk=20;"
        "n.fuel={rush:3,crash:0,cans:1,billTired:0,billCrash:0}; n.goodDog=30; n.guilt=10; n.headset=true; n.zone=1; n.tired=92; n.sharpEars=120; n.wired=true;")
CLEAR = "n.fuel={rush:0,crash:0,cans:0,billTired:0,billCrash:0};n.lastStand=0;n.taunt=0;n.ward=0;n.smoke=0;n.heist=0;n.sanctuary=0;n.frenzy=[];n.goodDog=0;n.guilt=0;n.sulk=0;n.headset=false;n.zone=0;n.tired=0;n.sharpEars=0;n.wired=false;n.partyBuffs=[];"
BOSS = ("n.phase='battle'; n.reserve=[]; n.pack=null; n.floorLoot=[]; n.curio=null;"
        "n.enemies=[{uid:7, defId:'bailiff', name:'The Gaoler', hp:9000, maxHp:9000, atk:1, armor:5, speed:0, atb:-1e9, aliveSec:5, stunned:0, boss:true, flash:0, slot:5, acts:9, wind:1.6, windMax:3, smashN:4}];"
        "n.bossSay={x:250,text:'You will rot down here with the rest.',t:0.5}; g.timeScale=0;")
CURIO = "n.enemies=[]; n.bossSay=null; n.phase='curio'; n.curio={id:'shrine',stage:'ask',t:5,max:7}; n.curioAt={id:'shrine',x:210,passed:false}; g.timeScale=0;"
NAMES = {'silent': 'Silent Halls', 'haunted': 'Haunted', 'flooded': 'Flooded', 'dark': 'Pitch Dark', 'swarm': 'Swarming', 'cursed': 'Cursed'}
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def main():
    os.makedirs('test/shots/status', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for K in (2, 3):
            cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K})
            await cx.add_init_script("window.__lnDay = 4; globalThis.__lnStatusDebug = 1; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false}))")
            pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            ev = lambda js: pg.evaluate(EV, js)
            await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
            await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'howtoClose')
            await ev("g.realLifeOff = true; g.heroes.forEach(h => h.level = 6); n.tired = 0; 0")
            await pg.evaluate(GO, 'portal')
            for _ in range(200):
                if await ev("n.location === 'dungeon' && n.phase === 'battle'"): break
                await pg.wait_for_timeout(100)
            await ev("n.enemies.forEach(e => { e.hp = e.maxHp = 99999; e.atk = 1 }); n.tired = 0; g.timeScale = 0; 0")
            r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width/334]}")
            at = lambda gx, gy: (r[0] + gx * r[2], r[1] + gy * r[2])
            placed = lambda: ev("globalThis.__lnStatusPlaced || []")
            await ev(f"(()=>{{ {CLEAR} n.cond = null; return 0 }})()"); await pg.wait_for_timeout(200)
            check(not any('Until the next floor.' in p['tip'] for p in await placed()), f'x{K}: a plain floor: no plaque')
            await pg.screenshot(path=f'test/shots/status/cond_plain_x{K}.png')
            for c, name in NAMES.items():
                await ev(f"n.cond = '{c}'; 0"); await pg.wait_for_timeout(200)
                P = await placed()
                first = P[0] if P else None
                check(first and first['tip'].split('\n')[0] == name and first['tip'].endswith('Until the next floor.'), f'x{K}: {name}: the plaque in the first slot')
                if first:
                    ring = {await pg.evaluate(PX, [first['x'] - 1, first['y'] + 6]), await pg.evaluate(PX, [first['x'] + 6, first['y'] - 1]), await pg.evaluate(PX, [first['x'] + 13, first['y'] + 6])}
                    check(ring == {'83,152,181'}, f'x{K}: {name}: the stone ring round the well ({ring})')
                    await pg.mouse.move(*at(first['x'] + 6, first['y'] + 6)); await pg.wait_for_timeout(250)
                    tip = await ev("JSON.stringify(L.itemUi.tip())")
                    lines = json.loads(tip)['lines'] if tip and tip != 'null' else []
                    kinds = [k for k, _ in lines]
                    check(lines and lines[0] == ['h', name] and '+' in kinds and '-' in kinds and lines[-1][1] == 'Until the next floor.', f'x{K}: {name}: the real mouse: the tooltip with its bullets ({kinds})')
                    await pg.mouse.move(*at(20, 200))
                if c in ('flooded', 'dark'): await pg.screenshot(path=f'test/shots/status/cond_{c}_x{K}.png')
            await ev(f"(()=>{{ n.cond = 'dark'; {MANY} return 0 }})()"); await pg.wait_for_timeout(250)
            P = await placed()
            check(P and P[0]['tip'].startswith('Pitch Dark') and any(p['more'] for p in P), f'x{K}: 15 states: the plaque stays, "+N" folds the others')
            await pg.screenshot(path=f'test/shots/status/cond_many_x{K}.png')
            await ev(f"(()=>{{ {CLEAR} {CURIO} return 0 }})()"); await pg.wait_for_timeout(250)
            P = await placed(); check(P and P[0]['tip'].startswith('Pitch Dark'), f'x{K}: a curio card up: the plaque shows')
            await pg.screenshot(path=f'test/shots/status/cond_curio_x{K}.png')
            await ev(f"(()=>{{ {BOSS} return 0 }})()"); await pg.wait_for_timeout(250)
            P = await placed(); check(P and P[0]['tip'].startswith('Pitch Dark'), f'x{K}: a boss winding up: the plaque shows')
            await pg.screenshot(path=f'test/shots/status/cond_boss_x{K}.png')
            await ev("n.phase = 'mapChoice'; 0"); await pg.wait_for_timeout(250)
            check(not any('Until the next floor.' in p['tip'] for p in await placed()), f'x{K}: the floor map: no plaque')
            check(not errs, f'x{K}: no page errors ({errs[:2]})')
            await cx.close()
        await b.close()
    print(f'{len(fails)} FAILED' if fails else 'PASS')
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
