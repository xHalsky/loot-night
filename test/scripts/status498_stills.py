"""The status row's #498 entries (She heard you, Caught Nx) at x2 and x3: the row, and each icon hovered by the real mouse with its
tooltip. No pass/fail beyond the hover finding its own tooltip. After `npm run build`. -> test/shots/status498/"""
import asyncio, os, json
from playwright.async_api import async_playwright
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
GO = "a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
OUT = 'test/shots/status498'; fails = []
async def run(b, K):
    cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K})
    await cx.add_init_script("window.__lnDay = 4; window.__lnTutorials = false; globalThis.__lnStatusDebug = 1")
    pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    ev = lambda js: pg.evaluate(EV, js)
    await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
    await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'howtoClose')
    await ev("g.realLifeOff = true; n.tired = 0; 0"); await pg.evaluate(GO, 'portal')
    for _ in range(200):
        if await ev("n.location === 'dungeon' && n.phase === 'battle'"): break
        await pg.wait_for_timeout(100)
    await ev("n.enemies.forEach(e => { e.hp = e.maxHp = 99999; e.atk = 1 }); n.tired = 0; n.rpChecks = ['peek']; n.catches = 2; n.guilt = 30; 0")
    await pg.wait_for_timeout(300)
    r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left,r.top,r.width/334]}")
    at = lambda gx, gy: (r[0] + gx * r[2], r[1] + gy * r[2])
    await pg.locator('#rpgArea').screenshot(path=f'{OUT}/row_x{K}.png')
    placed = await pg.evaluate("()=>globalThis.__lnStatusPlaced")
    for q in placed:
        title = q['tip'].split('\n')[0]
        if not (title.startswith('She heard') or title.startswith('Caught')): continue
        await pg.mouse.move(*at(q['x'] + 6.5, q['y'] + 6.5)); await pg.wait_for_timeout(120)
        t = await pg.evaluate("()=>{const t=window.__lnTips.now().rpg; return t ? t.lines.map(l => l[1]).join('\\n') : null}")
        ok = t == q['tip']; print(('ok   ' if ok else 'FAIL ') + f'x{K} hover {title}: {t!r}')
        if not ok: fails.append(title)
        await pg.locator('#rpgArea').screenshot(path=f"{OUT}/{'heard' if title.startswith('She') else 'caught'}_x{K}.png")
    if errs: fails.append(str(errs)); print('errors', errs)
    await cx.close()
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for K in (2, 3): await run(b, K)
        await b.close()
    print('FAILS', fails if fails else 'none')
asyncio.run(main())
