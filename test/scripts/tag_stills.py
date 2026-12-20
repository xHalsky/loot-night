# Dutch's name tag (#374): the four tags on the walk and at loot after a fight, x2 and x3, and with Dutch downed (his tag grey, as the others').
# Writes test/shots/tags/ (the battle area, from the first walk after a won fight).
import asyncio, io, base64, sys
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
CAP = """ms => new Promise(res => { const cv=document.getElementById('rpgArea'), out=[], t0=performance.now();
  const step = () => { out.push([performance.now()-t0, cv.toDataURL()]); if (performance.now()-t0 < ms) requestAnimationFrame(step); else res(out); }; requestAnimationFrame(step); })"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        errs = []
        for k in (2, 3):
            for down in (False, True):
                pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
                pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
                go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
                await pg.add_init_script("window.__lnDay = 4; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false, tutorial: {off: true, seen: {}, shows: {}}}))")
                await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(600)
                await pg.mouse.click(320 * k, 180 * k); await pg.wait_for_timeout(300)
                await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
                await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','caught','cuddle','windup'); n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.dog.nextAt=1e9; n.apt.lastVisitEnd=1e9; n.tease.left=0; n.tease.bedAt=1e9; n.tired=0; 0")
                await go('portal')
                for _ in range(120):
                    await pg.wait_for_timeout(150)
                    if await ev("n.phase==='battle'"): break
                if down: await ev("g.heroes.find(h=>h.id==='knight').hp=0; g.heroes.find(h=>h.id==='knight').downed=true; 0")
                await ev("n.enemies.forEach(e=>{e.hp=0}); 0")
                got = None
                for i in range(40):
                    await pg.wait_for_timeout(100)
                    ph = await ev("n.phase")
                    if ph in ('walk', 'loot'):
                        await pg.wait_for_timeout(300)
                        tags = await ev("JSON.stringify((L.lastRpgVm||{}).tags||null)")
                        await pg.screenshot(path=f"test/shots/tags/tags_{'down_' if down else ''}{ph}_x{k}.png", clip={'x': 148 * k, 'y': 60 * k, 'width': 334 * k, 'height': 160 * k})
                        got = ph; break
                print(k, 'down' if down else 'up', 'phase', got)
                await pg.close()
        print('ERRORS', errs)
        await b.close()
asyncio.run(main())
