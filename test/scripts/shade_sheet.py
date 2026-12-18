# #473: a contact sheet of each palette's shade map (every slot next to the slot its shade lands on), for Pawel's eye:
# python3 test/scripts/shade_sheet.py  ->  docs/review/step-look/shade_map_{her,moon,desk}.png and shade_maps.png
import asyncio, os
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
OUT = 'docs/review/step-look'
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 640, 'height': 360})
        await pg.add_init_script("window.__lnDay = 0; localStorage.setItem('lootnight.prefs', JSON.stringify({music:false}))")
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
        await pg.evaluate("()=>{const e=document.createElement('button'); e.dataset.act='newGame'; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"); await pg.wait_for_timeout(800)
        maps = {n: await pg.evaluate("n=>window.__lnStep.shadeMap(n)", n) for n in ('her', 'moon', 'desk')}
        await b.close()
    names = {'her': "her PC-98 16", 'moon': 'Moonwell 32 (the monitor)', 'desk': 'Graphite (the desk)'}
    sw, rows = 22, max(len(m) for m in maps.values())
    sheet = Image.new('RGB', (3 * (sw * 2 + 200), 24 + rows * (sw + 2)), (24, 24, 28)); sd = ImageDraw.Draw(sheet)
    for col, (n, m) in enumerate(maps.items()):
        one = Image.new('RGB', (sw * 2 + 200, 24 + len(m) * (sw + 2)), (24, 24, 28)); od = ImageDraw.Draw(one)
        for img_d, ox in ((od, 0), (sd, col * (sw * 2 + 200))):
            img_d.text((ox + 4, 6), f'{names[n]}: slot, its shade', fill=(230, 230, 230))
            for i, (c, s) in enumerate(m):
                y = 24 + i * (sw + 2)
                img_d.rectangle([ox + 4, y, ox + 4 + sw - 1, y + sw - 1], fill=tuple(c)); img_d.rectangle([ox + 4 + sw + 4, y, ox + 4 + 2 * sw + 3, y + sw - 1], fill=tuple(s))
                img_d.text((ox + 4 + 2 * sw + 10, y + 5), '#%02x%02x%02x' % tuple(c), fill=(160, 160, 170))
        one = one.resize((one.width * 2, one.height * 2), Image.NEAREST); one.save(f'{OUT}/shade_map_{n}.png')
    sheet = sheet.resize((sheet.width * 2, sheet.height * 2), Image.NEAREST); sheet.save(f'{OUT}/shade_maps.png')
    print('wrote', OUT)
asyncio.run(main())
