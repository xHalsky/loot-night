# The Halsky Labs card (0.367.0, claude/loot-night-halsky-mark.md section 4): the asset in logos.js (HALSKY_CARD) is the spec's
# grid (docs/ref/halsky-labs-mark.txt) and, where Paweł's PNG is there (docs/ref/halsky-labs-mark.png), that PNG pixel for pixel;
# the title draws it at (5, 5) pixel-equal, crisp at x2 and x3, the region in its five colours only; the old badge's corner is the
# clean art (title_bg's own pixels); the confirm box's checker covers the card; the launch's sting shows the same card centred on
# its 474 x 232 screen at (199, 60), pixel-equal once it has scanned in, nothing else of the sting over it. Stills in
# test/shots/halskymark/. Run after `npm run build`.
import asyncio, json, os, re, base64, io
from playwright.async_api import async_playwright
from PIL import Image

URL = 'file://' + os.path.abspath('dist/index.html')
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT = 'test/shots/halskymark'
RGB = {'V': (0x0a, 0x08, 0x14), 'M': (0xf2, 0xef, 0xdc), 'B': (0xc7, 0xb1, 0x8c), 'N': (0x26, 0x31, 0x60), 'T': (0x39, 0x71, 0x9d)}
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

GRID = [l for l in open('docs/ref/halsky-labs-mark.txt').read().split('\n') if l]
W, H = len(GRID[0]), len(GRID)

def region_diff(px, x0, y0, k=1):
    """Pixels of the card's 76 x 111 at (x0, y0) (grid px, k device px a grid px) that differ from the grid."""
    return sum(1 for y in range(H) for x in range(W) if px(x0 + x, y0 + y, k) != RGB[GRID[y][x]])

async def main():
    os.makedirs(OUT, exist_ok=True)
    # 1. the asset: the grid's shape, logos.js's copy, Paweł's PNG if it is in the tree
    check(H == 111 and all(len(r) == 76 for r in GRID) and set(''.join(GRID)) <= set(RGB), f'the grid is 76 x 111 in V M B N T ({W} x {H})')
    js = open('src/render/page/logos.js').read()
    m = re.search(r"const HALSKY_CARD = \[\n([\s\S]*?)\];", js)
    rows = re.findall(r"'([VMBNT]+)'", m.group(1)) if m else []
    check(rows == GRID, 'logos.js HALSKY_CARD is the grid, row for row')
    png = 'docs/ref/halsky-labs-mark.png'
    if os.path.exists(png):
        im = Image.open(png).convert('RGB'); pp = im.load()
        check(im.size == (W, H) and all(pp[x, y] == RGB[GRID[y][x]] for y in range(H) for x in range(W)), "Paweł's PNG is the grid, pixel for pixel")
    else: print('     (docs/ref/halsky-labs-mark.png is not in the tree: the PNG check is skipped)')
    bg = Image.open('tools/title/runtime/title_bg.png').convert('RGB'); base = Image.open('tools/title/runtime/title_base.png').convert('RGB')
    check(all(base.getpixel((x, y)) == bg.getpixel((x, y)) for x in range(490, 640) for y in range(296, 360)), "the old badge's corner of the title art is the clean art (title_bg's own pixels)")
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k, (w, h) in ((2, (1280, 720)), (3, (1920, 1080))):
            pg = await b.new_page(viewport={'width': w, 'height': h}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.goto(URL); await pg.wait_for_timeout(600)
            for _ in range(140):
                if await pg.evaluate(EV, "L.title().introDone"): break
                await pg.wait_for_timeout(50)
            await pg.wait_for_timeout(300)
            grid = await pg.evaluate("()=>Array.from(document.getElementById('titleArea').getContext('2d').getImageData(0, 0, 640, 360).data)")
            gp = lambda x, y, kk=1: tuple(grid[(y * 640 + x) * 4:(y * 640 + x) * 4 + 3])
            if k == 2:
                check(region_diff(gp, 5, 5) == 0, 'the title: the card at (5, 5), pixel-equal to the grid')
                cols = {gp(x, y) for x in range(5, 81) for y in range(5, 116)}
                check(cols <= set(RGB.values()) and len(cols) == 5, f'the region holds exactly the five colours ({len(cols)})')
                old = sum(1 for x in range(490, 640) for y in range(296, 345) if gp(x, y) != bg.getpixel((x, y)))
                print(f'     bottom right (490..640, 296..345) against the clean art: {old} px differ (the room\'s own motion only)')
            await pg.locator('#titleArea').screenshot(path=f'{OUT}/title_x{k}.png')
            sh = Image.open(f'{OUT}/title_x{k}.png').convert('RGB'); spx = sh.load()
            flat = sum(1 for y in range(5, 116) for x in range(5, 81) if any(spx[x * k + i, y * k + j] != spx[x * k, y * k] for i in range(k) for j in range(k)))
            ok_k = flat == 0 and region_diff(lambda x, y, kk: spx[x * k, y * k], 5, 5) == 0
            check(ok_k, f'x{k}: the card on screen, crisp ({flat} grid px not a whole {k} x {k} block) and pixel-equal')
            if k == 2:
                # the confirm box: its 50% checker covers the card
                fr = await pg.evaluate("()=>{const c = window.__lootnight.titleFrame({ t: 9, menu: { box: true, plates: [] } }); return c ? Array.from(c.getContext('2d').getImageData(5, 5, 76, 111).data) : null}")
                if fr:
                    on = sum(1 for y in range(H) for x in range(y & 1, W, 2) if tuple(fr[((y) * W + x) * 4:((y) * W + x) * 4 + 3]) == RGB['V'])
                    check(on >= (W * H) // 2 - 60, f'the confirm box: the checker covers the card ({on} of its {W * H // 2} checker pixels void)')
                    await pg.evaluate(EV, "L.S.g.day = 1; L.save(); 0"); await pg.reload(); await pg.wait_for_timeout(600)
                    for _ in range(140):
                        if await pg.evaluate(EV, "L.title().introDone"): break
                        await pg.wait_for_timeout(50)
                    await pg.keyboard.press('ArrowDown'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(500)
                    await pg.locator('#titleArea').screenshot(path=f'{OUT}/title_box_x2.png')
                else: check(False, 'the title frame hook answers')
                # the launch's sting: the same card centred on its screen (474 x 232), pixel-equal once it has scanned in
                for T, name in ((7.5, 'sting_held'), (7.75, 'sting_lock'), (9.5, 'sting_presents')):
                    d = await pg.evaluate(f"()=>{{const c = window.__lootnight.pk.launch({T}); return c ? [c.width, c.height, Array.from(c.getContext('2d').getImageData(0, 0, c.width, c.height).data)] : null}}")
                    if not d: check(False, 'PK.launch answers'); break
                    cw, chh, D = d
                    lp = lambda x, y, kk=1: tuple(D[(y * cw + x) * 4:(y * cw + x) * 4 + 3])
                    im = Image.new('RGB', (cw, chh)); im.putdata([tuple(D[i:i + 3]) for i in range(0, len(D), 4)]); im.resize((cw * 2, chh * 2), Image.NEAREST).save(f'{OUT}/{name}_x2.png')
                    x0, y0 = (cw - W) // 2, (chh - H) // 2
                    if T == 7.5:
                        check((cw, chh, x0, y0) == (474, 232, 199, 60), f'the sting\'s screen is {cw} x {chh}: the card centred at ({x0}, {y0})')
                        check(region_diff(lp, x0, y0) == 0, 'the sting: the card pixel-equal once scanned in, nothing over it')
                    if T == 9.5:
                        inner = sum(1 for y in range(4, H - 4) for x in range(4, W - 4) if lp(x0 + x, y0 + y) != RGB[GRID[y][x]])
                        check(inner == 0, f'with PRESENTS up: nothing of the sting inside the card (its sparkles twinkle on the frame, up to 3 px in; {inner} px)')
            check(not errs, f'no page errors {errs[:2]}')
            await pg.close()
        await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED')

asyncio.run(main())
