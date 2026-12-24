# The scene frame (0.200.0; claude/loot-night-scene-frame.md) as a reusable piece: any scene gives a view model and may leave any
# card field out. Here a cutscene-like view hides two fields of her card (where, goodwill) and two of the when card (stars, week),
# and the frame draws without them while the rest stays. Also: the layout's fixed rectangles, the text in the baked atlas, the
# pictures drawn 1:1 in their own colours (the art area equals the source picture, pixel for pixel). Stills: test/shots/scene_*.png.
# Run after `npm run build`.
import asyncio, os, base64, io
from playwright.async_api import async_playwright
from PIL import Image
EV = "js=>{const L=window.__lootnight; return eval(js)}"
URL = 'file://' + os.path.abspath('dist/index.html')
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

VIEW = """(hide) => {
  const P = L.prologue, img = P.pic('couch_default');
  const when = { week: 'WEEK 1', day: 'Tuesday', time: '23:40', today: 1, stars: [3, 0, 0, 0, 0, 0, 0], hide: hide.when };
  const her = { portrait: { img: P.pic('couch_portrait'), sx: 0, sy: 0 }, mood: 'annoyed', activity: 'her tea', hearts: 3, goodwill: 0.5, gwMarks: [0.4, 0.6], where: 'Kitchen', hide: hide.her };
  const c = P.frame({ img, imgFrom: null, k: 1, plate: 'Kitchen', when, her, say: { who: 'Jessie', line: 'Come to bed soon.', n: 99, done: true, t: 0, sub: '' }, menu: null, fade: 0 });
  return c.toDataURL();
}"""

async def draw(pg, hide):
    d = await pg.evaluate("(h) => { const L = window.__lootnight; return (" + VIEW + ")(h) }", hide)
    return Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB')

def region_colors(im, box):
    return set(im.crop(box).getdata())

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width': 1280, 'height': 720})).new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto(URL); await pg.wait_for_timeout(900)
        for _ in range(100):
            if await pg.evaluate("window.__lootnight.pk.ready()"): break
            await pg.wait_for_timeout(100)
        full = await draw(pg, {'when': {}, 'her': {}})
        part = await draw(pg, {'when': {'stars': True, 'week': True}, 'her': {'where': True, 'goodwill': True}})
        full.save('test/shots/scene_reuse_full.png'); part.save('test/shots/scene_reuse_two_hidden.png')
        check(full.size == (640, 360), 'the frame is one 640 x 360 grid')
        # the picture: 1:1, the source's own pixels
        src = Image.open('src/assets/scenes/placeholder/couch_default.png').convert('RGB')
        art = full.crop((17, 15, 17 + 410, 15 + 242))
        diff = sum(1 for a, c in zip(art.getdata(), src.getdata()) if a != c)
        # her plate covers a corner of the picture; everything else is the picture itself
        plate = full.crop((17 + 6, 15 + 6, 17 + 6 + 120, 15 + 6 + 17)); inside = sum(1 for a, c in zip(plate.getdata(), src.crop((6, 6, 126, 23)).getdata()) if a != c)
        check(diff - inside == 0, f'the art area is the source picture, pixel for pixel, 1x, its own colours (differs only under the location plate: {diff - inside} elsewhere)')
        # her card's location row and goodwill bar: present in full, gone when hidden
        row = (445 + 1, 114 + 148 - 24, 445 + 176, 114 + 148 - 8)
        gw = (445 + 60, 114 + 71 + 15 - 3, 445 + 176, 114 + 71 + 15 + 8)
        check(len(region_colors(full, row)) > 3 and len(region_colors(part, row)) <= 2, 'her location row (pin and text) is there, then hidden: only paper left')
        stars = (440 + 6, 10 + 58, 440 + 182, 10 + 90)
        check(region_colors(full, stars) != region_colors(part, stars) or full.crop(stars).tobytes() != part.crop(stars).tobytes(), 'the week strip differs when its stars are hidden')
        # the rest is untouched: the picture window and the dialogue window are byte for byte the same
        same = lambda box: full.crop(box).tobytes() == part.crop(box).tobytes()
        check(same((12, 10, 432, 262)) and same((12, 258, 628, 350)), 'the picture window and the dialogue window are the same either way')
        check(same((440, 114, 628, 114 + 60)), "the top of her card (portrait, name, mood, Activity) is the same either way")
        # her card's Mood and Goodwill rows (B4, #354): 13 x 13 hearts on a 24 px pitch, filled for each heart, and a 9 px bar the hearts' width
        px = lambda x, y: full.getpixel((x, y))
        hc = [px(440 + 68 + 24 * i + 6, 114 + 62 + 11 + 6) for i in range(5)]
        check(hc[0] == hc[1] == hc[2] != hc[3] and hc[3] == hc[4], f'3 hearts: three filled, two empty ({hc})')
        by = 114 + 62 + 11 + 13 + 12 + 1; bx = 440 + 68
        col = lambda dx: px(bx + dx, by + 5)
        check(col(10) == col(40) != col(100) and px(bx - 1, by + 5) != col(40) and px(bx + 20, by + 8) != px(bx + 20, by + 9) and px(bx + 20, by) != px(bx + 20, by - 1) and px(bx + 20, by + 4) != px(bx + 20, by), f'Goodwill 0.5: the bar is 9 px tall and half full ({col(10)}, {col(100)})')
        check(not errs, f'no page errors {errs[:2]}')
        await b.close()
    print('\nPASS' if not fails else '\nFAIL: %d' % len(fails))
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
