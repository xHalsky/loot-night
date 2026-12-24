# Stills of her card in the scene frame (B4, #354): Mood at 5, 3 and 1 hearts, Goodwill empty, half and full, at x2 and x3, whole
# frame's her card cropped (440, 114, 188 x 148) and the card in the whole frame at x2. Review only, no pass/fail.
# Run after `npm run build`: python3 test/scripts/hercard_stills.py <out prefix>   e.g. docs/review/hercard/after
import asyncio, os, sys, base64, io
from playwright.async_api import async_playwright
from PIL import Image
OUT = sys.argv[1] if len(sys.argv) > 1 else 'test/shots/hercard'
VIEW = """([hearts, gw, hide]) => {
  const L = window.__lootnight, P = L.prologue, img = P.pic('couch_default');
  const when = { week: 'WEEK 1', day: 'Tuesday', time: '23:40', today: 1, stars: [3, 0, 0, 0, 0, 0, 0], hide: {} };
  const her = { portrait: { img: P.pic('couch_portrait'), sx: 0, sy: 0 }, mood: 'annoyed', activity: 'her show', hearts, goodwill: gw, gwMarks: [0.4, 0.6], where: 'Her TV, living room', hide: hide || {} };
  return P.frame({ img, imgFrom: null, k: 1, plate: 'Living room', when, her, say: { who: 'Jessie', line: 'Come to bed soon.', n: 99, done: true, t: 0, sub: '' }, menu: null, fade: 0 }).toDataURL();
}"""
CASES = [(5, 0), (5, 0.5), (3, 0.5), (3, 1), (1, 0), (1, 1)]
async def main():
    os.makedirs(os.path.dirname(OUT) or '.', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width': 1280, 'height': 720})).new_page()
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(900)
        for _ in range(100):
            if await pg.evaluate("window.__lootnight.pk.ready()"): break
            await pg.wait_for_timeout(100)
        ims = []
        for h, g in CASES:
            d = await pg.evaluate(VIEW, [h, g, None]); im = Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'); ims.append(im)
            card = im.crop((440, 114, 628, 262))
            for k in (2, 3): card.resize((188 * k, 148 * k), Image.NEAREST).save(f'{OUT}_h{h}_g{int(g*100)}_x{k}.png')
        for k in (2, 3):
            sheet = Image.new('RGB', (3 * 188 * k + 4 * 6, 2 * 148 * k + 3 * 6), (20, 16, 24))
            for n, im in enumerate(ims): sheet.paste(im.crop((440, 114, 628, 262)).resize((188 * k, 148 * k), Image.NEAREST), (6 + (n % 3) * (188 * k + 6), 6 + (n // 3) * (148 * k + 6)))
            sheet.save(f'{OUT}_sheet_x{k}.png')
        ims[1].resize((1280, 720), Image.NEAREST).save(f'{OUT}_frame_x2.png')
        await b.close()
asyncio.run(main())
