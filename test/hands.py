# The scenes that wait for a night (claude/loot-night-lotion-photos-tights.md, #634 to #636) in Chrome (and Firefox) at x2 and x3 with the real mouse, from the dev panel's own buttons: every picture 1:1 in its own colours, every grid
# pixel one block, the raid running on, Esc, the frame rate; `release`: no trace of them. After `npm run build`. python3 test/hands.py [2 3] [photo tights lotion] [release]; stills test/shots/hands/
import asyncio, base64, io, os, re, subprocess, sys, tempfile
from PIL import Image
from playwright.async_api import async_playwright
KS = [int(a) for a in sys.argv[1:] if a in '23'] or [2, 3]; REL = 'release' in sys.argv; ALL = ['photo', 'tights', 'lotion']; WHAT = [a for a in sys.argv[1:] if a in ALL] or ALL; OUT = 'test/shots/hands'; os.makedirs(OUT, exist_ok=True); fails = []
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night, h=L.hands&&L.hands.now(); return eval(js)}"
GO = re.search(r'^GO = "(.*)"$', open('test/launch.py').read(), re.M).group(1); A = lambda k: Image.open(f'src/assets/hands/placeholder/{k}.png').convert('RGB')
cols = lambda *ks: {c for k in ks for _, c in A(k).getcolors(999)}
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what, flush=True); ok or fails.append(what)
exec(re.search(r'^def release\(\):.*?(?=^async def)', open('test/bednight.py').read(), re.M | re.S).group(0))   # bednight's own release build
async def main():
    url = 'file://' + os.path.abspath(release() if REL else 'dist/index.html')
    if REL:
        html = open(url[7:]).read(); words = ["Take my picture", "Yours is my favourite", "That's the lamp", "hand_shutter", "photo_grab", "PHOTO_HAIR_PX", "Waiting for a night", "These hate me", "Freedom.", "You can keep those", "TIGHTS_", "My back is so dry", "what you drew", "grease up the keyboard", "LOTION_", "assets/hands"]
        left = [w for w in words if w in html]; check(not left, f'a release has none of their words, names or numbers {left}'); f = 'src/assets/hands'; files = [os.path.join(d, x) for d, _, xs in os.walk(f) for x in xs if x.endswith('.png')]
        check(not any(base64.b64encode(open(x, 'rb').read()).decode()[400:480] in html for x in files), f'and none of their {len(files)} pictures')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for K in KS[:1] if REL else KS:
            cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K}); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); ev = lambda js: pg.evaluate(EV, js)
            async def until(js, s=8):
                for _ in range(int(s * 50)):
                    if await ev(js): return True
                    await pg.wait_for_timeout(20)
                return False
            mv = lambda x, y, st=1: pg.mouse.move((17 + x) * K + 1, (15 + y) * K + 1, steps=st)
            async def shot(name):
                im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB'); im.save(f'{OUT}/{name}_x{K}.png'); q = im.crop((17 * K, 15 * K, 623 * K, 345 * K)); g = q.resize((606, 330), Image.NEAREST); check(g.resize(q.size, Image.NEAREST).tobytes() == q.tobytes(), f'x{K} {name}: every grid pixel is one block'); return g
            same = lambda g, k, box: g.crop(box).tobytes() == A(k).crop(box).tobytes()
            async def dev(k):   # the panel's own button
                await pg.keyboard.press('Backquote'); await pg.wait_for_timeout(150); tab = pg.locator('#debug >> text=Real life').first; await tab.click(); await pg.wait_for_timeout(150); bt = pg.locator(f'#debug [data-act="dbgHand"][data-arg="{k}"]'); n = await bt.count(); check(n == 1, f'the dev panel has its button ({k})'); await bt.scroll_into_view_if_needed(); await bt.click(); return await until(f"h && h.kind === '{k}'", 2)
            async def fps(sec=.9): return await pg.evaluate("async (s) => { let n = 0; const t = performance.now(); await new Promise(r => { const f = () => { n++; performance.now() - t > s * 1000 ? r() : requestAnimationFrame(f); }; requestAnimationFrame(f); }); return n / (performance.now() - t) * 1000; }", sec)
            async def esc(): await pg.keyboard.press('Escape'); check(await until("!h", 2) and not await ev("g.paused"), 'Esc: back at the raid, never the pause menu')
            await pg.goto(url); await until("L.pk.ready()", 20); await pg.wait_for_timeout(800); await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(400); await ev("L.launch.skip(); 1"); await pg.wait_for_timeout(300); await ev("g.howto = false; g.voice = null; 1")
            if REL:
                check(not await ev("L.hands"), 'a release has no scenes'); await pg.keyboard.press('Backquote'); await pg.wait_for_timeout(300); tab = pg.locator('#debug >> text=Real life').first
                if await tab.count(): await tab.click(); await pg.wait_for_timeout(200)
                check(await pg.locator('[data-act="dbgHand"]').count() == 0, 'and no buttons'); check(not errs, f'no errors {errs[:2]}'); await cx.close(); continue
            if 'photo' in WHAT:
                P = cols('photo_1', 'photo_2', 'photo_3'); clock = await ev("n.threat"); check(await dev('photo'), f'x{K}: take my picture, from the dev panel'); await mv(303, 105); await until("h.mode === 'shoot' && h.t > 1.2", 4); g = await shot('photo_1');
                fr = [round(await ev("L.hands.view().photo.frame[0]")), round(await ev("L.hands.view().photo.frame[1]"))]; inner = (fr[0] + 42, fr[1] + 61, fr[0] + 76, fr[1] + 115); check(same(g, 'photo_1', inner), "the phone's screen is the picture itself, 1:1")
                async def click(x, y, name, want, wait=0):
                    await mv(x, y, 6); await pg.wait_for_timeout(500); await pg.mouse.down(); await pg.mouse.up(); await until("h.d.after === null && h.ls > .1", 2); line = await ev("h.line"); check(line in want, f'{name}: "{line}"'); await until("h.ls > 1", 2); await shot('photo_' + name); await until("!h.d.next && h.d.busy <= 0", 5)
                await click(60, 100, 'lamp', ["That's the lamp."]); await click(303, 240, 'knees', ['Those are my knees.', 'Nice. My feet say hi.']); await click(303, 150, 'cut', ['You cut off the top of my head.', 'My hair is up there.', 'You cut my head off.', 'Half a face. Bold.'])
                at = await ev("[h.d.shots[0].x, h.d.shots[0].y, h.d.shots[0].cap]"); check(at[0] <= 2 and at[2] == 'art', f'the shot remembers where he aimed {at}')
                await click(303, 105, 'good_1', ['Delete that one.', 'Oh no. Delete that.']); check(await ev("h.d.pose") == 2, 'the next pose'); await pg.wait_for_timeout(500); await shot('photo_2'); await click(303, 105, 'good_2', ['Oh. That one is cute.', 'See? I can be cute.']); await mv(303, 105); await until("h.t > 0 && h.ls > .8", 2); await shot('photo_3')
                await pg.mouse.down(); await pg.mouse.up(); check(await until("h.mode === 'grab' && h.t > .5", 5), '"My turn!"'); print(f'     x{K}: {await fps(.5):.0f} frames a second as she comes'); await shot('photo_mine'); check(await until("h.mode === 'album' && h.t > 3.2", 6), 'the polaroids'); g = await shot('photo_album'); check(await ev("h.line") == 'Yours is my favourite.', '"Yours is my favourite."')
                check(await until("!h", 9), 'back at the raid by itself'); check(await ev("n.threat") > clock, 'the night ran on'); await dev('photo'); await until("h.t > .6", 2); await esc()
            if 'tights' in WHAT:
                C = cols('tights_off', 'tights_on', 'tights_f_on', 'tights_f_laugh', 'tights_f_free', 'tights_toes'); check(await dev('tights'), f'x{K}: the tights, from the dev panel'); await mv(40, 280); await pg.wait_for_timeout(100); await mv(20, 300); await until("h.mode === 'pull' && h.t > 1.2", 4); g = await shot('tights_on'); import numpy as np; q = np.argwhere((np.asarray(g) != np.asarray(A('tights_on')))[150:290, 60:340].any(-1)); len(q) and print('     differs at', q.min(0) + [150, 60], q.max(0) + [150, 60], len(q)); check(same(g, 'tights_on', (60, 150, 340, 290)), 'her legs in tights, 1:1, and no skin along the edge'); worst = 99
                for x, y, name in [(400, 60, 'right'), (107, 20, 'up'), (107, 305, 'down'), (10, 110, 'left'), (400, 285, 'over_her_legs')]:
                    await ev("Object.assign(h.d, { p: .15, stuck: 0, hit: 0 }); 1"); await mv(107, 107); await pg.mouse.down(); await mv((107 + x) // 2, (107 + y) // 2, 3); await mv(x, y, 4); await pg.wait_for_timeout(350); check(await ev("h.d.grab && h.d.d > 60"), f'pulled {name}'); await shot(f'tights_{name}'); worst = min(worst, await fps(.4)); await ev("h.d.d = 0; 1"); await pg.mouse.up(); await pg.wait_for_timeout(150)
                print(f'     x{K}: {worst:.0f} frames a second at the worst, pulling'); await mv(107, 107); await pg.mouse.down(); await mv(330, 200, 5); await pg.wait_for_timeout(400); await pg.mouse.up(); check(await until("h.d.hit > 0", 1), 'let go: they snap back'); await until("h.d.hit < .8", 1); g = await shot('tights_face'); await until("h.d.hit < .4", 1); await shot('tights_slide'); check(await ev("h.face") == 'laugh', 'she laughs at him')
                await until("h.d.hit <= 0", 2); await ev("Object.assign(h.d, { p: .66, stuck: 2 }); 1"); await mv(107, 107); await pg.mouse.down(); await mv(430, 300, 5); await pg.wait_for_timeout(300); await shot('tights_heels'); check(await until("h.mode === 'fly' && h.t > .12", 12), 'the last pull: they fly off'); await shot('tights_fly'); await pg.mouse.up(); await until("h.mode === 'floor' && h.t > .8", 2); await shot('tights_stars'); await until("h.t > 2.2", 3); await shot('tights_floor')
                await until("h.d.free > .3", 3); g = await shot('tights_free'); check(same(g, 'tights_off', (190, 130, 360, 320)) and {c for _, c in g.crop((57, 60, 443, 325)).getcolors(9999)} <= C, 'her free toes, in its own colours'); await until("h.d.toes === 1", 2); await shot('tights_wiggle'); check(await until("h.line === 'You can keep those.' && h.ls > .8", 5), '"You can keep those."'); await shot('tights_keep'); check(await until("!h", 9), 'back at the raid by itself'); await dev('tights'); await until("h.t > .6", 2); await esc()
            if 'lotion' in WHAT:
                C = cols('lotion_dry', 'lotion_oil', 'lotion_f_cold', 'lotion_f_melt', 'lotion_f_knows'); own = lambda g: {c for _, c in g.crop((195, 105, 480, 270)).getcolors(9999)} <= C; check(await dev('lotion'), f'x{K}: the lotion, from the dev panel'); await mv(500, 40); await until("h.mode === 'draw' && h.t > .8", 4); g = await shot('lotion_ask'); check(same(g, 'lotion_dry', (195, 105, 480, 270)), 'her back, 1:1')
                import math; heart = lambda t: (390 + 37 * math.sin(t) ** 3, 190 - 2.2 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))); await mv(*map(int, heart(0))); await pg.mouse.down()
                for i in range(1, 61):
                    await mv(*map(int, heart(i / 60 * 2 * math.pi)))
                    if i == 8: await pg.wait_for_timeout(300); await shot('lotion_cold'); check(await ev("h.line") == 'Cold! Cold cold cold.', '"Cold!"')
                await until("h.ls > .7", 1); await shot('lotion_heart'); check(await ev("h.line") == '...What are you drawing?' and await ev("h.mode") == 'draw', 'she asks, he can draw on')
                for i in range(400):
                    if await ev("h.mode") != 'draw': break
                    await mv(270 + (i * 11) % 80, 170 + (i % 5) * 7)
                check(await ev("h.mode === 'rub' && h.down"), 'the bottle is empty: he rubs at once, the button still held'); await until("h.line === 'I know what you drew.' && h.ls > .9", 2); await shot('lotion_knows'); n = 0
                async def rub(js, x0=240, x1=478, y0=140, y1=258):
                    nonlocal n
                    for _ in range(900):
                        if await ev(js): return True
                        await mv(x0 + (n * 23) % (x1 - x0), y0 + (n * 23 // (x1 - x0) * 11) % (y1 - y0)); n += 1
                    return False
                await rub("h.d.cover > .35"); g = await shot('lotion_rub'); check(await rub("h.face === 'melt'"), 'her eyes close'); await rub("h.d.cover > .55"); ring = await ev("[h.x, h.y]"); f = [0]
                async def meter(): f[0] = await fps(1)
                job = asyncio.create_task(meter()); await rub("h.d.cover > .7"); await job; print(f'     x{K}: {f[0]:.0f} frames a second as he rubs'); await rub("h.mode !== 'rub'"); check(await until("h.mode === 'fin' && h.t > 1.6", 4), 'the rest goes by itself'); await pg.mouse.up(); await mv(560, 60); g = await shot('lotion_done'); check(own(g), "her skin only in the picture's own colours"); check(await until("h.mode === 'slip' && h.t > 1.2", 5), '"Okay. Back to work, mister."')
                await mv(515, 295); await pg.wait_for_timeout(250); await shot('lotion_slip'); off = await ev("Math.hypot(h.d.sx - h.x, h.d.sy - h.y)"); check(off > 5, f'his pointer slides ({off:.0f} px from his hand)'); await pg.mouse.down(); await pg.mouse.up()
                for i in range(20):
                    if await ev("h.mode") == 'end': break
                    await pg.wait_for_timeout(500); await pg.mouse.down(); await pg.mouse.up()
                check(await until("h.mode === 'end' && /keyboard/.test(h.line) && h.ls > 1.4", 4), await ev("h.line")); await mv(-14, 200); await shot('lotion_last'); check(await until("!h", 6), 'back at the raid by itself'); await dev('lotion'); await until("h.t > .6", 2); await esc()
            check(not errs, f'no errors {errs[:2]}'); await cx.close()
        await b.close()
asyncio.run(main()); print('FAILED: ' + '; '.join(fails) if fails else 'PASS'); sys.exit(bool(fails))
