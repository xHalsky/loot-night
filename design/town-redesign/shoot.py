# Render each mockup to PNG at 3x (and native) via headless Chrome. Usage: python3 shoot.py [A B C] [t]
import asyncio, base64, os, sys, subprocess
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.abspath(__file__))
names = [a for a in sys.argv[1:] if not a.replace('.', '').isdigit()] or ['A', 'B', 'C']
subprocess.run(['python3', os.path.join(HERE, 'build.py')], check=True)
async def main():
    os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e) + ' ' + (e.stack or '')[:400])); pg.on('console', lambda m: m.type == 'error' and errs.append(m.text))
        await pg.goto('file://' + os.path.join(HERE, 'harness.html')); await pg.wait_for_timeout(300)
        if errs: print('load errors:', errs[:3])
        await pg.evaluate('window.ready')
        for n in names:
            for sc in [1, 3]:
                opt = "{hover:'forge', noTip:false}" if n == 'Cforge' else '{}'
                nn = 'Cbuilt' if n == 'Cforge' else n
                url = await pg.evaluate(f"window.shot('{nn}', 2.3, {sc}, {opt})")
                open(os.path.join(HERE, 'out', f'town_{n}{"" if sc == 3 else "_1x"}.png'), 'wb').write(base64.b64decode(url.split(',')[1]))
        print('errors:', errs[:5] or 'none'); await b.close()
asyncio.run(main())
