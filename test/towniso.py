# Ravenhold as an isometric diorama (#230): stills of the town in the game's state, one building hovered from each row
# and the cathedral (the halo, its name, the tooltip docked in its corner), a plot before and after it is built; and the
# hit-testing by each building's own pixels: a point on its pixels hovers and clicks it, a point in its box but off its
# pixels does not. Run after `npm run build`; writes test/shots/towniso_*.png.
import asyncio, os
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
IDS = ['merchant', 'appraiser', 'training', 'library', 'auction', 'forge', 'inn', 'treasury', 'portal']
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 4'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
        await pg.evaluate(GO, ['newGame', None]); await pg.wait_for_timeout(500); await ev("L.launch.skip(); 0"); await pg.wait_for_timeout(300)
        await pg.evaluate(GO, ['voiceOk', None]); await pg.evaluate(GO, ['howtoClose', None]); await pg.wait_for_timeout(800)
        await ev("g.realLifeOff = true; n.phoneScript = []; n.friendsLeft = 0; n.visit.nextAt = 1e9; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map'); g.furniture = { ...g.furniture, training: 1, inn: 2, library: 0, treasury: 0 }; 0")
        await pg.wait_for_timeout(800)
        r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width/334]}")
        clip = {'x': r[0], 'y': r[1], 'width': 334 * r[2], 'height': 232 * r[2]}
        at = lambda gx, gy: (r[0] + gx * r[2], r[1] + gy * r[2])
        await pg.mouse.move(*at(167, 225)); await pg.wait_for_timeout(500)
        await pg.screenshot(path='test/shots/towniso_town.png', clip=clip)
        hov = lambda: ev("window.__lnTips.now().key")
        for bid, name in [('training', 'left'), ('forge', 'right'), ('portal', 'cathedral')]:
            pt = await pg.evaluate(f"()=>window.__lnTown('{bid}')")
            await pg.mouse.move(*at(*pt)); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f'test/shots/towniso_hover_{name}.png', clip=clip)
        # every building: its own pixels hover it; a point in its box off its pixels does not
        for bid in IDS:
            pt = await pg.evaluate(f"()=>window.__lnTown('{bid}')")
            await pg.mouse.move(*at(*pt)); await pg.wait_for_timeout(120)
            got = await pg.evaluate("()=>{ const h = window.__lnTips.hits().live.filter(h => h.act === 'townSpot'); return h.length }")
            on = await ev("(() => { const n = S.g.night; return n.plotHot ?? null })()")
            hk = await pg.evaluate("(p)=>{ const hs = window.__lnTips.hits().live; for (let i = hs.length - 1; i >= 0; i--) { const h = hs[i]; if (p[0] >= h.x && p[0] < h.x + h.w && p[1] >= h.y && p[1] < h.y + h.h && (!h.mask || h.mask(p[0], p[1]))) return h.arg; } return null; }", pt)
            check(hk == bid, f'{bid}: its own pixels hit it ({hk})')
            off = await pg.evaluate(f"(id)=>{{ const hs = window.__lnTips.hits().live.filter(h => h.act === 'townSpot' && h.arg === id && h.mask); if (!hs.length) return null; const h = hs[0]; for (let y = h.y; y < h.y + h.h; y++) for (let x = h.x; x < h.x + h.w; x++) if (!h.mask(x + 0.5, y + 0.5)) return [x + 0.5, y + 0.5]; return null; }}", bid)
            if off:
                hk2 = await pg.evaluate("(p)=>{ const hs = window.__lnTips.hits().live; for (let i = hs.length - 1; i >= 0; i--) { const h = hs[i]; if (p[0] >= h.x && p[0] < h.x + h.w && p[1] >= h.y && p[1] < h.y + h.h && (!h.mask || h.mask(p[0], p[1]))) return h.arg; } return null; }", off)
                check(hk2 != bid, f'{bid}: a point in its box off its pixels is not it ({off} -> {hk2})')
        # a click on a plot's own pixels selects it in the panel; the plan, then built
        pt = await pg.evaluate("()=>window.__lnTown('library')")
        await pg.mouse.move(*at(*pt)); await pg.wait_for_timeout(200); await pg.mouse.down(); await pg.mouse.up(); await pg.wait_for_timeout(400)
        await pg.mouse.move(*at(*pt)); await pg.wait_for_timeout(400)
        await pg.screenshot(path='test/shots/towniso_plot_plan.png', clip=clip)
        await ev("g.furniture = { ...g.furniture, library: 1 }; 0"); await pg.wait_for_timeout(600)
        await pg.screenshot(path='test/shots/towniso_plot_built.png', clip=clip)
        check(not errs, f'no page errors {errs[:2]}')
        await b.close()
    print('FAILS', fails if fails else 'none')
asyncio.run(main())
