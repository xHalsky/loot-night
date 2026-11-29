import asyncio, base64, os, subprocess, json
from playwright.async_api import async_playwright
import os
OUT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
STILLS = [  # name, clip, T (clip time, s)
  ('01_open', 'open', 0.3), ('02_typing_coin', 'typing', 1.3), ('03_month_full', 'full', 2.25), ('04_sum_stamp_lands', 'sum', 2.9),
  ('05_sum_bills_fly', 'sum', 3.05), ('06_report_done', 'save', 7.75), ('07_save_paper', 'save', 8.3), ('08_first_hire', 'macros', 9.55),
  ('09_intern_typing', 'macros', 11.55), ('10_golden_cell', 'golden', 0.9), ('11_crunch_time', 'golden', 2.75),
  ('12_promotion_mail_opens', 'promo', 2.33), ('13_promotion_mail', 'promo', 2.8), ('14_promotion_approved', 'promo', 4.3),
  ('15_mail_crumples', 'promo', 6.5), ('16_mail_into_the_bin', 'promo', 6.68), ('17_new_toys', 'promo', 8.6),
  ('18_later_fill_down', 'later', 1.6), ('19_later_sort_flap', 'later', 3.2), ('20_later_pivot_golden', 'later', 4.4),
  ('21_stamp_CHECKED', 'CHECKED', 1.15), ('22_stamp_TIDY', 'TIDY', 1.15), ('23_stamp_BALANCED', 'BALANCED', 1.15), ('24_stamp_AUDIT-PROOF', 'AUDIT-PROOF', 1.22),
]
VIDEOS = [('watch_first_10s', 'watch', 0, 12.4), ('golden_crunch', 'golden', 0, 4.8), ('promotion', 'promo', 0, 9.6), ('later_analyst', 'later', 0, 5.6),
  ('stamp_BALANCED', 'BALANCED', 0, 2.9), ('stamp_AUDIT-PROOF', 'AUDIT-PROOF', 0, 3.4)]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1500, 'height': 1000})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + OUT + '/page/index.html'); await pg.wait_for_timeout(2500)
        await pg.click('#v-game')
        async def frame(clip, T):
            d = await pg.evaluate('''([clip, T]) => { if (Q4R.id !== clip || !Q4R.on) q4rSet(clip); const c = Q4R.clip; Q4R.t0 = 0; drawQ4r(T - c.from); return Q4R_CANVAS.toDataURL('image/png'); }''', [clip, T])
            return base64.b64decode(d.split(',')[1])
        for name, clip, T in STILLS:
            open(f'{OUT}/stills/x1/{name}.png', 'wb').write(await frame(clip, T))
        for name, clip, t0, t1 in VIDEOS:
            d = f'{OUT}/frames/{name}'; os.makedirs(d, exist_ok=True)
            n = int((t1 - t0) * 30) + 1
            for k in range(n):
                open(f'{d}/{k:04d}.png', 'wb').write(await frame(clip, t0 + k / 30))
            # hold the last frame a second
            for k in range(n, n + 30): open(f'{d}/{k:04d}.png', 'wb').write(open(f'{d}/{n-1:04d}.png', 'rb').read())
        print('errors', errs)
        await b.close()
asyncio.run(main())
