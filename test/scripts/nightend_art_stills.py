# Stills of the night's end with the playtests' pictures (0.207.0): the four mornings with their summary and caption (the red
# one's summary on the left), and caught on each rung with its text window; plus the code-drawn fallback a release shows.
# Output: test/shots/nightend_*.png at 1x and 3x.
import asyncio, os, base64, io
from playwright.async_api import async_playwright
from PIL import Image
DATA = "{sold: 2, paid: 14, cash: 88, gold: 340, debt: 1, best: 2, q4: 12, night: 'Tuesday', when: 'Wed 07:40', stars: [{name: 'Deep', got: true, reward: 'a chest: 1 item, floor 5'}, {name: 'Unseen', got: false, reward: 'Trust: Goodwill +20'}, {name: 'Sweet', got: true, reward: 'Breakfast: sleep debt -1'}]}"
COST = ['Caught 1 of 3 tonight · Flow reset', 'Caught 2 of 3 · Guilt: the party deals 10% less for 30 s', 'Caught 3 · she turns your monitor off for 8 s · Flow reset']
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(1500)
        async def save(js, name):
            url = await pg.evaluate("js => eval(js).toDataURL()", js)
            im = Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGB')
            im.save(f'test/shots/nightend_{name}_1x.png'); im.resize((1920, 1080), Image.NEAREST).save(f'test/shots/nightend_{name}_3x.png')
        for sc in ['green', 'yellow', 'red', 'unplugged']:
            d = DATA if sc != 'unplugged' else DATA.replace("night: 'Tuesday'", "night: 'Tuesday', replay: true")
            if sc == 'red': d = d.replace("name: 'Sweet', got: true", "name: 'Sweet', got: false")   # a red morning: her Mood ended red, so no Sweet star (and no Breakfast)
            await save(f"window.__lootnight.endFrames.morning('{sc}', {d})", f'morning_{sc}')
        await save(f"window.__lootnight.endFrames.morning('red', {DATA.replace("name: 'Sweet', got: true", "name: 'Sweet', got: false")}, false)", 'morning_red_fallback')
        for r in (1, 2, 3):
            await save(f"window.__lootnight.endFrames.caught({r}, 1.5, {COST[r-1]!r})", f'caught_{r}')
        await save(f"window.__lootnight.endFrames.caught(1, 0.35, {COST[0]!r})", 'caught_shake')
        await save(f"window.__lootnight.endFrames.caught(1, 1.5, {COST[0]!r}, false)", 'caught_fallback')
        await b.close()
asyncio.run(main())
