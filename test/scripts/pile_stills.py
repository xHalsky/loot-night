# The misses as a mess (#401): the toss's room with a pile made by real throws (test/scripts/pile_gen.ts), at x2 and x3, cropped to
# the break's window; and a GIF of one miss landing, rolling and settling. Into test/shots/pile/. No pass/fail. After `npm run build`.
#   python3 test/scripts/pile_stills.py [n] [seed]
import asyncio, io, json, os, subprocess, sys
from playwright.async_api import async_playwright
from PIL import Image
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
N = sys.argv[1] if len(sys.argv) > 1 else '12'; SEED = sys.argv[2] if len(sys.argv) > 2 else '7'
OUT = 'test/shots/pile'; X = 74   # T.FUEL_TRY_EB_X: the try-out puts the break's window in the frame's middle
def crop(im, k): x0, y0 = (X + 46) * k, 30 * k; return im.crop((x0, y0, x0 + 400 * k, y0 + 300 * k))
async def main():
    os.makedirs(OUT, exist_ok=True)
    pile = json.loads(subprocess.run(['npx', 'tsx', 'test/scripts/pile_gen.ts', N, SEED], capture_output=True, text=True).stdout)['pile']
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
            errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
            await pg.goto('file://' + os.path.abspath('dist/index.html') + '?fuel'); await pg.wait_for_timeout(1500)
            await pg.evaluate(EV, "g.floorCans=%s; n.game.stage='toss'; n.game.opened=true; 0" % json.dumps(pile)); await pg.wait_for_timeout(2500)
            im = crop(Image.open(io.BytesIO(await pg.screenshot())), k); im.save(f'{OUT}/pile_{N}_x{k}.png')
            if k == 2:   # one miss: a throw past the bin, the try-out's own canvas recorded every other frame from the throw to still
                urls = await pg.evaluate("""()=>new Promise(res=>{ const c=document.getElementById('fuelArea'), out=[]; let n=0; window.__lnThrow(900, -500);
                  const tick=()=>{ if(n++%2===0) out.push(c.toDataURL()); const r=window.__lnRoll&&window.__lnRoll(); if(out.length>90||(r&&r.t>r.T+0.5)) res(out); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); })""")
                import base64
                frames = [Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').crop((X + 50, 68, X + 50 + 392, 68 + 258)).resize((784, 516), Image.NEAREST) for u in urls]
                frames[0].save(f'{OUT}/miss_x2.gif', save_all=True, append_images=frames[1:] + [frames[-1]] * 15, duration=33, loop=0)
                print('frames', len(frames), 'roll', json.dumps(await pg.evaluate("()=>window.__lnRoll && window.__lnRoll()"))[:300])
            print(k, 'errors', errs[:2])
            await pg.close()
        await b.close()
asyncio.run(main())
