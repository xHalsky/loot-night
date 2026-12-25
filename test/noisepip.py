# The buzz's Noise chip on a text bubble's header row (#533), in Chrome at x2 and x3: on the name's line at the right, clear of the
# name, the text and her gold timer chip, the bubble no wider than 96; two digits; a long text. Each case is read from what the desk
# placed and from the pixels: the same bubble while the chip shows and after it goes, and every pixel the chip covers must be the
# bubble's plain fill. Stills test/shots/pip/<case>_x1.png (native) and <case>_crop.png (4x). Run after `npm run build`.
import asyncio, io, os
from PIL import Image
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT = 'test/shots/pip'; fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
ASK = "n.interrupts.push({kind:'text',t:58,max:60,msgs:['u up?'],pend:[],pingAt:-9}); L.texts.in('Jessie','babe','%s',true); 0"
CASES = [   # name, what she heard, the texts
    ('one', 4, ["L.texts.in('Mike','boys','im in'); 0"]),
    ('burst', 4, ["L.texts.in('Billy','boys','raid at 11?'); 0", "L.texts.in('Billy','boys','bring fuel'); 0", "L.texts.in('Billy','boys','dude'); 0"]),
    ('chip', 4, [ASK % 'u up?']),
    ('chip_long', 4, [ASK % 'are you coming to bed or do i have to come and get you']),
    ('digits', 10, ["L.texts.in('Jessie','babe','ok'); 0"]),
    ('digits_chip', 10, [ASK % 'ok']),
    ('long', 4, ["L.texts.in('Lance','boys','the tower is up and we need a tank who is not afk for once in his life'); 0"]),
]
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome')
        for k in (2, 3):
            for name, heard, steps in CASES:
                pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
                ev = lambda js: pg.evaluate(EV, js)
                await pg.add_init_script('window.__lnDay = 4; (() => { const r = window.requestAnimationFrame.bind(window), q = []; window.__hold = false; window.requestAnimationFrame = f => window.__hold ? q.push(f) : r(f); window.__go = () => { const w = q.splice(0); for (const f of w) r(f); }; })()'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(400)
                await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(200); await pg.evaluate(GO, 'howtoClose'); await pg.evaluate(GO, 'dbgSkipLaunch'); await pg.wait_for_timeout(900); await ev('L.launch.skip()'); await pg.wait_for_timeout(200)
                await ev(f"g.day = 4; g.realLifeOff = true; n.turn = null; n.note = null; n.phoneDown = 0; n.interrupts = []; n.noise = 0; n.phoneScript = []; n.friendsLeft = 0; n.dog.next = 1e9; Object.assign(n.apt,{{activity:'tv',room:'living',moving:0,t:500,calm:60,calmHard:true}}); 0")
                await pg.wait_for_timeout(3200)
                for s in steps:
                    await ev(s + f"; for (const u of L.texts.view()) if (u.buzz) u.buzz.n = {heard}; 0"); await pg.wait_for_timeout(60)
                await pg.wait_for_function("window.__lootnight.texts.view().every(u => u.age > 0.6)")   # all in and still (they slide up for 0.15 s, #638), by the game's clock; the chip stays 1.2 s
                await ev("window.__hold = true; 0"); await pg.wait_for_timeout(120)   # the frame loop held: a still to read
                v = await ev("L.noiseFx()"); st = await ev("L.pk.deskGeom().stack"); tv = await ev("L.texts.view()")
                rect = await pg.evaluate("()=>{const c=document.getElementById('noiseFx'),d=c.getContext('2d').getImageData(0,0,640,360).data;let a=[999,999,-1,-1];for(let y=0;y<360;y++)for(let x=0;x<640;x++)if(d[(y*640+x)*4+3]){a[0]=Math.min(a[0],x);a[1]=Math.min(a[1],y);a[2]=Math.max(a[2],x);a[3]=Math.max(a[3],y)}return a}")   # the chip as drawn on its layer
                on = [c for c in v['chips'] if c['at'] == 'phone']
                check(len(on) == 1, f'x{k} {name}: one chip at the phone (+{on and round(on[0]["heard"])})')
                shot = lambda: pg.screenshot()
                A = Image.open(io.BytesIO(await shot())).convert('RGB').resize((640, 360), Image.NEAREST)
                await ev("window.__hold = false; window.__go(); 0"); await pg.wait_for_function("!window.__lootnight.noiseFx().chips.length"); await ev("window.__hold = true; 0"); await pg.wait_for_timeout(120)   # the chip's 1.2 s are over: the same bubble without it
                st2 = await ev("L.pk.deskGeom().stack"); check([q[:3] for q in st2['blocks']] == [q[:3] for q in st['blocks']], f'x{k} {name}: the bubbles stand still when the chip goes')
                B = Image.open(io.BytesIO(await shot())).convert('RGB').resize((640, 360), Image.NEAREST)
                if not on: await pg.close(); continue
                x0, y0, x1, y1 = rect
                under = {B.getpixel((x, y)) for y in range(y0, y1 + 1) for x in range(x0 - 1, x1 + 2)}
                check(A.getpixel((x0, y0)) != B.getpixel((x0, y0)), f'x{k} {name}: the chip is on the screen, then gone')
                check(len(under) == 1, f'x{k} {name}: nothing under the chip or a pixel beside it but the bubble\'s fill ({len(under)} colours)')
                bl = next(q for q in st['blocks'] if q[1] <= y0 <= q[1] + q[3] and q[0] + 148 <= x0 <= q[0] + q[2] + 148)
                check(y0 == bl[1] + 1 + 1 and y1 - y0 == 6, f'x{k} {name}: on the name\'s line, 7 rows (rows {y0 - bl[1] - 1} to {y1 - bl[1] - 1} of the bubble)')
                w = max(q[2] - 2 for q in st['blocks']); check(w <= (97 if name == 'long' else 96), f'x{k} {name}: the widest bubble is {w} px (96 at most; a full 88 px line has made 97 since 0.169.0)')
                if not tv[-1]['chip']: check(bl[0] + 148 + bl[2] - 1 - 1 - x1 == 5, f'x{k} {name}: 5 px to the bubble\'s right edge, as on the left ({bl[0] + 148 + bl[2] - 2 - x1})')
                check(not errs, f'x{k} {name}: no page errors {errs[:1]}')
                bx = st['box']; crop = (148 + max(0, bx[0] - 8), bx[1] - 8, 148 + bx[2] + 12, min(360, bx[3] + 6))
                if k == 2: A.save(f'{OUT}/{name}_x1.png'); cr = A.crop(crop); cr.resize((cr.width * 4, cr.height * 4), Image.NEAREST).save(f'{OUT}/{name}_crop.png')
                await pg.close()
        await b.close()
    print('FAILED ' + str(len(fails)) if fails else 'PASS'); raise SystemExit(bool(fails))
asyncio.run(main())
