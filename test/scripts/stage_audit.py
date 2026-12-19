# The stage layouts' audit (claude/loot-night-stage-layouts.md §5), review stills at x2: each gated view at each of its stages. Monday's
# allowance (the taskbar before Excel's button), the town's side panel and its tabs, the floor map with and without Flow, the phone's home
# screen and Messages. Out: test/shots/stages/audit_<day>_<view>.png and audit_sheet.png. After `npm run build`.
import asyncio, os, sys
from playwright.async_api import async_playwright
from PIL import Image
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT = 'test/shots/stages'; K = 2; DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']
shots = []
async def night(b, d, allowance=False):
    cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K})
    await cx.add_init_script("window.__lnDay = %d; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {off: true, seen: {}, shows: {}}}))" % d)
    pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    ev = lambda s: pg.evaluate(EV, s)
    await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
    await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300)
    if await ev("!g.night"):
        await ev("L.launch.skip(); 0"); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'voiceOk'); await pg.wait_for_timeout(300)
    await pg.evaluate(GO, 'howtoClose'); await pg.wait_for_timeout(300)
    await ev("g.realLifeOff = true; g.heroes.forEach(h => h.level = 6); n.note = null; n.phoneScript = []; n.friendsLeft = 0; 0" + ("" if allowance else "; if (n.turn) n.turn.ran = true; 0"))
    return cx, pg, ev, errs
async def shot(pg, name):
    await pg.mouse.move(2, 2); await pg.wait_for_timeout(500)
    p = f'{OUT}/audit_{name}.png'; await pg.screenshot(path=p); shots.append((name, p)); print('shot', name)
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        # Monday's allowance: Excel's button isn't on the taskbar yet
        cx, pg, ev, errs = await night(b, 0, allowance=True); await shot(pg, 'mon_allowance'); await cx.close()
        for d in (0, 1, 2, 3, 4):
            cx, pg, ev, errs = await night(b, d)
            await shot(pg, f'{DAYS[d]}_town')   # the town's side panel and its tabs
            await pg.evaluate(GO, 'portal')
            for _ in range(200):
                if await ev("n.location === 'dungeon' && n.phase === 'battle'"): break
                await pg.wait_for_timeout(100)
            await ev("n.enemies.forEach(e => { e.hp = e.maxHp = 99999; e.atk = 0 }); 0")
            # the floor map
            await ev("g.timeScale = 1; 0"); await pg.evaluate(GO, 'dbgFloor')
            for _ in range(80):
                if await ev("n.phase === 'mapChoice' && !!n.paths"): break
                await pg.wait_for_timeout(150)
            await ev("g.timeScale = 0; n.mapAway = 0; 0"); await shot(pg, f'{DAYS[d]}_map'); await ev("g.timeScale = 1; 0")
            # the phone: its home screen and Messages
            ph = await pg.evaluate("()=>{const h=(window.__lootnight.deskHits||[]).find(h=>h.act==='phone'); return h ? [296 + (h.x + h.w / 2) * 2, (h.y + h.h / 2) * 2] : null}")
            if ph:
                await pg.mouse.move(*ph); await pg.mouse.down(); await pg.mouse.up(); await pg.wait_for_timeout(600)
                hs = await pg.evaluate("()=>window.__lnPhone()")
                hm = next((h for h in hs if h['act'] == 'phApp' and h['arg'] == 'home'), None)
                if hm: await pg.mouse.click(hm['x'], hm['y']); await pg.wait_for_timeout(500)
                await pg.screenshot(path=f'{OUT}/audit_{DAYS[d]}_phone.png'); shots.append((f'{DAYS[d]}_phone', f'{OUT}/audit_{DAYS[d]}_phone.png'))
                hs = await pg.evaluate("()=>window.__lnPhone()")
                print(DAYS[d], 'phone apps', sorted({h['arg'] for h in hs if h['act'] == 'phApp'}))
                h = next((h for h in hs if h['act'] == 'phApp' and h['arg'] in ('messages', 'msgs', 'chat')), None)
                if h:
                    await pg.mouse.click(h['x'], h['y']); await pg.wait_for_timeout(500)
                    await pg.screenshot(path=f'{OUT}/audit_{DAYS[d]}_messages.png'); shots.append((f'{DAYS[d]}_messages', f'{OUT}/audit_{DAYS[d]}_messages.png'))
            print(DAYS[d], 'errors', errs[:1])
            await cx.close()
        await b.close()
    ims = [(n, Image.open(pth)) for n, pth in shots]
    S = Image.new('RGB', (4 * 648, ((len(ims) + 3) // 4) * 368), (20, 18, 24))
    for i, (n, im) in enumerate(ims): S.paste(im.resize((640, 360)), ((i % 4) * 648, (i // 4) * 368))
    S.save(f'{OUT}/audit_sheet.png'); print('sheet', len(ims))
asyncio.run(main())
