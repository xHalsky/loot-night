import asyncio, base64, os
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'])
        pg = await b.new_page()
        await pg.goto('file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'page', 'index.html'))); await pg.wait_for_timeout(2000)
        for k, n in [('mail', 'promotion_mail'), ('crunch', 'mail_deleted_empty_bin')]:
            d = await pg.evaluate('(k) => q4rWav(k)', k)
            open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio', f'{n}.wav'), 'wb').write(base64.b64decode(d))
        await b.close()
asyncio.run(main())
