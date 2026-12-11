# Skip intro's screens (0.274+, Issue 5): every screen the button shows on, with the button where it is now and where a candidate
# spot puts it. Stills at x2 in test/shots/skip/ and sheet.png (left: today, right: candidate). No pass/fail.
#   python3 test/scripts/skip_stills.py [css]    css: extra rules for the candidate, default the top right corner
import asyncio, os, sys
from playwright.async_api import async_playwright
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
GO = "a=>{const e=document.createElement('button'); e.dataset.act=Array.isArray(a)?a[0]:a; if(Array.isArray(a)&&a[1]!=null)e.dataset.arg=a[1]; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,button:0})); e.dispatchEvent(new MouseEvent('click',{bubbles:true})); e.remove(); return 1}"
URL = 'file://' + os.path.abspath('dist/index.html'); OUT = 'test/shots/skip'
CAND = sys.argv[1] if len(sys.argv) > 1 else '#skipIntro{left:auto !important; top:8px !important; right:8px !important}'
async def box(pg):
    return await pg.evaluate("()=>{const e=document.getElementById('skipIntro'); const r=e.getBoundingClientRect(); return {shown:getComputedStyle(e).display!=='none', x:r.left, y:r.top, w:r.width, h:r.height}}")
async def snap2(pg, name):
    os.makedirs(OUT, exist_ok=True)
    b0 = await box(pg); await pg.screenshot(path=f'{OUT}/{name}_now.png')
    h = await pg.add_style_tag(content=CAND); await pg.wait_for_timeout(120)
    b1 = await box(pg); await pg.screenshot(path=f'{OUT}/{name}_top_right.png')
    await pg.evaluate("e=>e.remove()", h)
    print(name, 'shown', b0['shown'], 'now', [round(b0[k]) for k in 'xywh'], 'candidate', [round(b1[k]) for k in 'xywh']); return name
async def main():
    names = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        cx = await b.new_context(viewport={'width': 1280, 'height': 720}); await cx.add_init_script('window.__lnTutorials = true'); pg = await cx.new_page()
        await pg.goto(URL); await pg.wait_for_timeout(500)
        for _ in range(800):
            if await pg.evaluate(EV, "L.title().introDone"): break
            await pg.wait_for_timeout(50)
        await pg.wait_for_timeout(800); await pg.keyboard.press('Enter')
        for _ in range(80):
            if await pg.evaluate(EV, "L.prologue.on()"): break
            await pg.wait_for_timeout(50)
        await pg.wait_for_timeout(2500); names.append(await snap2(pg, '1_opener'))
        await cx.close()
        cx = await b.new_context(viewport={'width': 1280, 'height': 720}); await cx.add_init_script('window.__lnDay = 3; window.__lnTutorials = false'); pg = await cx.new_page()
        await pg.goto(URL); await pg.wait_for_timeout(600)
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg])
        await go('newGame')
        for t, nm in ((600, '2_launch_start'), (3000, '3_launch_login'), (9000, '4_launch_chat')):
            await pg.wait_for_timeout(t - (0 if nm.startswith('2') else {'3': 600, '4': 3000}[nm[0]]))
            names.append(await snap2(pg, nm))
        await b.close()
    from PIL import Image
    ims = [(Image.open(f'{OUT}/{n}_now.png').convert('RGB'), Image.open(f'{OUT}/{n}_top_right.png').convert('RGB')) for n in names]
    w, h = ims[0][0].size; S = Image.new('RGB', (w * 2 + 10, (h + 10) * len(ims)), (40, 40, 40))
    for k, (a, c) in enumerate(ims): S.paste(a, (0, k * (h + 10))); S.paste(c, (w + 10, k * (h + 10)))
    S.resize((S.width // 2, S.height // 2)).save(f'{OUT}/sheet.png')
asyncio.run(main())
