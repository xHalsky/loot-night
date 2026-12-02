# Q4 in the whole frame (#182): the package's full-frame stills 25 to 27 (the first open, the first hire, HR's mail in
# the room) next to the build's own frame in the same Q4 state (the reference's clips through the game, the room live
# around it), 640 x 360 each, x2: test/shots/q4/full_NAME.png. Run after npm run build: python3 test/q4frames.py
import asyncio, os
from playwright.async_api import async_playwright
from PIL import Image
import sys
if not os.path.isdir('design/q4/stills/x1'): sys.exit('design/q4/stills/x1: archived in the git tag design-archive-0.158 (git worktree add /tmp/arch design-archive-0.158, then run from there)')
CLIPS = open('test/q4stills.py').read().split("CLIPS = r'''")[1].split("'''")[0]
SHOTS = [('25_full_frame_open', 'open', 0.3), ('26_full_frame_first_hire', 'macros', 9.55), ('27_full_frame_promotion_mail', 'promo', 2.8)]
JS = '''([id, T]) => {''' + CLIPS + '''
  const L = window.__lootnight, h = L.q4(), c = clip(id), sc = c.sc || {}, I = sc.init || {};
  L.S.g.night.clock = 20 * 60 + 6;
  h.scene({ ...I, tin: sc.tin ?? 0, gold: sc.gold || [], firstSum: sc.firstSum, noPromo: sc.noPromo });
  h.play(c.ev().map((e) => ({ ...e })), T); return 0;
}'''
async def main():
    os.makedirs('test/shots/q4', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
        for name, clip, T in SHOTS:
            await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
            await pg.evaluate(GO, ['newGame', None]); await pg.wait_for_timeout(300); await pg.evaluate(GO, ['howtoClose', None])
            await pg.evaluate("() => { const g = window.__lootnight.S.g, n = g.night; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','map','phone'); n.visit.nextAt = 1e9; }")
            await pg.evaluate(GO, ['portal', None]); await pg.wait_for_timeout(400)
            await pg.keyboard.press('Tab')
            for _ in range(60):
                if await pg.evaluate("() => { const n = window.__lootnight.S.g.night; return n.monitor === 'excel' && !n.switching; }"): break
                await pg.wait_for_timeout(100)
            await pg.evaluate("() => { window.__lootnight.S.g.paused = true; }")
            await pg.evaluate(JS, [clip, T]); await pg.wait_for_timeout(400)
            # the pause card off for the picture: the frame as it plays
            await pg.evaluate("() => { const m = document.getElementById('modalArea'); if (m) m.style.visibility = 'hidden'; }"); await pg.wait_for_timeout(150)
            await pg.screenshot(path='/tmp/q4full.png')
            mine = Image.open('/tmp/q4full.png').convert('RGB').resize((640, 360), Image.NEAREST)
            ref = Image.open(f'design/q4/stills/x1/{name}.png').convert('RGB')
            pair = Image.new('RGB', (1286, 360), (40, 40, 40)); pair.paste(ref, (0, 0)); pair.paste(mine, (646, 0))
            pair.resize((pair.width * 2, pair.height * 2), Image.NEAREST).save(f'test/shots/q4/full_{name}.png')
            print('wrote', name)
        print('errors', errs)
        await b.close()
asyncio.run(main())
