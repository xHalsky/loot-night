# Screenshot: the Gaoler's third Smash winding up, with the CHAIN tag and "Smash x3" (#255), test/shots/chain_tag.png. Run after `npm run build`.
# Run after `npm run build`.
import asyncio, sys
from playwright.async_api import async_playwright
async def act(pg, sel):
    await pg.evaluate("s=>{const e=document.querySelector(s); const m=/^\\[data-act=\\x22?(\\w+)\\x22?\\](?:\\[data-arg=\\x22?([^\\x22\\]]*)\\x22?\\])?$/.exec(s); if(!e && m){const b=document.createElement('button'); b.dataset.act=m[1]; if(m[2]!=null) b.dataset.arg=m[2]; document.getElementById('stage').appendChild(b); b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); b.remove(); return;} e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0}))}", sel); await pg.wait_for_timeout(120)
CLIP={'x':314,'y':16,'width':948,'height':464}   # the game screen (#49)
async def boss_shot(pg, floor, name, defId, extra):
    # the boss staged mid-move on its floor (the floor flow itself is test/routes.ts's and test/scripts/dmap.py's)
    await pg.evaluate("""([f,id,x])=>{const S=window.__lootnight.S; const n=S.g.night; n.floor=f; n.phase='battle'; n.reserve=[]; S.g.timeScale=0;
      n.enemies=[Object.assign({uid:990, defId:id, name:id, hp:1500, maxHp:1700, atk:28, armor:5, speed:8, atb:0, aliveSec:5, stunned:0, boss:true, flash:0, slot:5}, x)]}""", [floor, defId, extra])
    await pg.wait_for_timeout(400)
    await pg.screenshot(path=f'test/{name}.png', clip=CLIP)
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.add_init_script('window.__lnDay = 4'); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(500)
        await act(pg,'[data-act=newGame]'); await act(pg, '[data-act=howtoClose]')
        await pg.evaluate("()=>{const n=window.__lootnight.S.g.night; n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.apt.lastVisitEnd=1e9; n.tired=0}")
        await act(pg,'[data-act=portal]')
        await pg.evaluate("()=>{const S=window.__lootnight.S; const n=S.g.night; n.floor=4; S.g.heroes.forEach(h=>{h.level=6})}")
        for _ in range(80):
            await pg.wait_for_timeout(150)
            if await pg.evaluate("()=>window.__lootnight.S.g.night.phase==='battle'"): break
        for n_ in (1, 3):
            await boss_shot(pg, 5, f'shots/chain_smash{n_}', 'bailiff', {'wind': 1.5, 'windMax': 3, 'smashN': n_, 'smashNext': 99})
        print('ERRORS', errs)
        await b.close()
asyncio.run(main())
