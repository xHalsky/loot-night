# The login on the keyboard (#641) in Chrome (and Firefox: tools/firefox/run.py), x2 and x3, on the first Monday and on a later night: the launch held at each of its cues. Every key sound lands on its letter, star, the caret's
# jump or the button; no mouse in the login; no pointer drawn on it but the player's; the caret solid while he types. Stills: test/shots/login/. Run after `npm run build`: python3 test/login.py [2 3]
import asyncio, json, os, subprocess, sys
from playwright.async_api import async_playwright
ok = True; OUT = 'test/shots/login'; URL = 'file://' + os.path.abspath('dist/index.html')
def check(c, m):
    global ok
    print(('ok   ' if c else 'FAIL ') + m); ok = ok and bool(c)
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
# what the panel shows: the bright pixels' right end in each well (letters + caret), the button's colour, and a hash of the whole panel; on the 334 x 232 grid
LOOK = """async T=>{const L=window.__lootnight; L.launch.seek(T, true); for (let i=0;i<4;i++) await new Promise(r=>requestAnimationFrame(r)); const c=document.getElementById('rpgArea'), k=c.width/334, g=c.getContext('2d');
 const at=(x,y)=>{const d=g.getImageData(Math.floor((x+.5)*k),Math.floor((y+.5)*k),1,1).data; return d[0]*65536+d[1]*256+d[2]};
 const lum=v=>(v>>16)+((v>>8)&255)+(v&255); const end=y0=>{let e=0,n=0; for(let x=176;x<300;x++) for(let y=y0;y<y0+7;y++) if(lum(at(x,y))>560){e=Math.max(e,x-175);n++} return [e,n]};
 return {acc:end(136), pw:end(159), btn:at(256,176), t:L.launch.t()}}"""
def sheet_of():   # LAUNCH_SOUND from the page's aoj.js (the one source), through node
    src = open('src/render/page/aoj.js').read(); a = src.index('const LAUNCH_SOUND'); z = src.index('];', a) + 2
    return json.loads(subprocess.run(['node', '-e', src[a:z] + ';console.log(JSON.stringify(LAUNCH_SOUND.map(c=>[c[0],c[1]])))'], capture_output=True, text=True, check=True).stdout)
SHEET = sheet_of()
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in [int(a) for a in sys.argv[1:] if a.isdigit()] or [2, 3]:
            for day in (0, 3):
                pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
                await pg.add_init_script(f'window.__lnDay = {day}'); await pg.goto(URL); await pg.wait_for_timeout(600); await pg.mouse.click(320 * k, 180 * k)
                await pg.evaluate("a=>{const e=document.createElement('button'); e.dataset.act=a; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}", 'newGame'); await pg.wait_for_timeout(1200)
                w = f'x{k} ' + ('the first Monday' if day == 0 else 'Thursday')
                sheet = [(t, c) for t, c in SHEET if 25 <= t < 33]
                keys = [t for t, c in sheet if c == 'kb_clack']
                check(len(keys) == 16 and not any(c == 'mouse' for _, c in sheet), f'{w}: 5 letters, Tab, 9 stars, Enter ({len(keys)} keys), no mouse sound')
                NAME = (await pg.evaluate(LOOK, 28.5))['acc']; miss = []   # "dutch" with no caret
                for i, t in enumerate(keys):
                    a = await pg.evaluate(LOOK, t - 0.03); z = await pg.evaluate(LOOK, t + 0.03)
                    moved = a['acc'] != z['acc'] if i < 5 else (a['pw'][1] == 0 and z['pw'][1] > 0 and z['acc'] == NAME if i == 5 else a['pw'] != z['pw'] if i < 15 else a['btn'] != z['btn'])
                    if not moved: miss.append((i, round(t, 2), a, z))
                check(not miss, f'{w}: each key lands on its letter, star, the caret\'s jump or the button {miss[:2]}')
                solid = [(await pg.evaluate(LOOK, 25 + u))['pw'][0] for u in (2.95, 3.2, 3.5, 3.9, 4.3, 4.6)]; check(all(solid[i] < solid[i + 1] for i in range(5)), f'{w}: the caret is solid while the stars go in {solid}')
                blink = {(await pg.evaluate(LOOK, 25 + u))['acc'][1] for u in (0.95, 1.05, 2.25, 2.4)}; print('     the caret when he pauses:', blink)
                for u, nm in ((1.7, 'account'), (2.55, 'tab'), (3.8, 'password'), (5.15, 'enter'), (6.5, 'after')):
                    await pg.evaluate(LOOK, 25 + u); await pg.mouse.move(330 * k, 60 * k); await pg.wait_for_timeout(120); await pg.screenshot(path=f'{OUT}/d{day}_{nm}_x{k}.png')
                check(not errs, f'{w}: no page errors {errs[:1]}'); await pg.close()
        await b.close()
    print('PASS' if ok else 'FAIL'); sys.exit(0 if ok else 1)
asyncio.run(main())
