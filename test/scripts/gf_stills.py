# Goblin Fuel rework stills (#395 to #399): each step's scene at x2 and x3, cropped to the break's window, into
# test/shots/gf/<name>_x<k>.png, and test/shots/gf/sheet_x2.png. No pass/fail. Run after `npm run build`.
#   python3 test/scripts/gf_stills.py [names...]   names: bin drawer grab open toss (default: all)
import asyncio, os, sys
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); n.phoneScript=[]; n.friendsLeft=0; n.dog.nextAt=1e9; n.visit.nextAt=1e9; g.monsters=3; 0"
GAME = "n.game={kind:'monster', stage:'%s', opened:%s, feedback:'', drunk:0, result:null}; n.action='miniGame'; 0"
WANT = sys.argv[1:] or ['bin', 'drawer', 'grab', 'open', 'toss']
OUT = 'test/shots/gf'
def crop(path, k):   # the break's window on the right screen (grid 148 + 46, 30, 400 x 300)
    im = Image.open(path); x0, y0 = (148 + 46) * k, 30 * k; im.crop((x0, y0, x0 + 400 * k, y0 + 300 * k)).save(path)
async def main():
    os.makedirs(OUT, exist_ok=True); made = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script('window.__lnDay = 4; window.__lnTutorials = false'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
            await go('newGame'); await pg.wait_for_timeout(300); await ev("L.launch.skip(); 0"); await go('voiceOk'); await go('howtoClose'); await ev(QUIET)
            await go('portal'); await pg.wait_for_timeout(5000)
            async def shot(name, wait=400):
                await pg.wait_for_timeout(wait); path = f'{OUT}/{name}_x{k}.png'; await pg.screenshot(path=path); crop(path, k); made.append((name, k, path))
            if 'bin' in WANT:   # three cans resting in the bin, two on the floor by it
                await ev("n.bin=[{x:500,y:263.5,a:0},{x:512,y:246,a:0.1},{x:522,y:250,a:1.57}]; g.floorCans=[{x:440,y:263.5,a:0},{x:565,y:263.5,a:3.14}]; " + GAME % ('toss', 'true'))
                await shot('bin', 1200)
            for st in ('drawer', 'grab', 'open'):
                if st in WANT: await ev(GAME % (st, 'false')); await shot(st, 900)
            if 'toss' in WANT:
                await ev("n.bin=[]; g.floorCans=[{x:300,y:263.5,a:0},{x:400,y:263.5,a:0},{x:560,y:263.5,a:3.14}]; " + GAME % ('toss', 'true')); await shot('toss', 1200)
            print(f'x{k} errors:', errs or 'none')
            await pg.close()
        await b.close()
    names = [m for m in made if m[1] == 2]
    if names:
        S = Image.new('RGB', (810, 610 * ((len(names) + 1) // 2)), (20, 14, 24))
        for i, (n, _, path) in enumerate(names): S.paste(Image.open(path).convert('RGB').resize((400, 300)), ((i % 2) * 410, (i // 2) * 310))
        S.save(f'{OUT}/sheet_x2.png'); print('sheet', S.size)
asyncio.run(main())
