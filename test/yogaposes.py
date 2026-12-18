# Yoga's six poses and their six tells (watching her H3, #480; GF batch 5) in the lean, in Chrome at x2 and x3: each pose at its stage of
# her timer (six equal shares before the credits), busy and her tell, drawn 1:1 from its PNG in her 24, flat blocks, z-tested. Stills:
# test/shots/yoga/pose<n>_x<k>.png, tell<n>_x<k>.png and poses_sheet_x<k>.png (the poses above, their tells under). After `npm run build`.
import asyncio, os, io, sys, json, base64, subprocess, tempfile, re
import numpy as np
from playwright.async_api import async_playwright
from PIL import Image
REL = len(sys.argv) > 1 and sys.argv[1] == 'release'
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel','lean1','lean2','lean3'); n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.tease.left=0; n.tease.bedAt=1e9; 0"
ACT = {'yoga': "n.apt.activity='yoga'; n.apt.room='living'; ", 'couch': "n.apt.activity='tv'; n.apt.room='living'; ", 'kitchen': "n.apt.activity='tea'; n.apt.room='kitchen'; ",
       'mask': "window.__lnBed='mask'; n.apt.activity='mask'; n.apt.room='bathroom'; ", 'bath': "n.apt.activity='bath'; n.apt.room='bathroom'; n.apt.ajar=true; ",
       'mirror': "window.__lnBed='mirror'; n.apt.activity='mask'; n.apt.room='bathroom'; "}   # the routine: the rules' `mask` slot, tonight's pick the mirror
STAGE = ["n.apt.t=55; n.apt.dur=60; ", "n.apt.t=30; n.apt.dur=60; ", "n.apt.t=5; n.apt.dur=60; "]
CASES = [(a, f) for a in ('yoga', 'couch', 'kitchen', 'mask', 'mirror', 'bath') for f in ('1', '2', '3', 'tell', 'spotted', 'focus')]   # tell and the kitchen and mask 0.240.0; the routine and the bath 0.259.0
U = {'yoga': 0.5, 'couch': 0.62, 'kitchen': 0.1, 'mask': 0.38, 'mirror': 0.38, 'bath': 0.38}
FILE = {('mirror', '1'): 'brush', ('mirror', '2'): 'creme', ('mirror', '3'): 'bun', ('bath', '2'): '1', ('bath', '3'): '1', ('bath', 'spotted'): 'tell'}   # data/herSprites.ts LEAN_FILE
LOOK = {'tell': 'tell', 'spotted': 'sees'}
PAL = {tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in json.load(open('docs/design/her-sprites-palette.json'))}
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def png(u): return np.asarray(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA'))

FILES = ['her_lean_yoga_1', 'her_lean_yoga_warrior', 'her_lean_yoga_dog', 'her_lean_yoga_2', 'her_lean_yoga_bridge', 'her_lean_yoga_3']
TELLS = ['her_lean_yoga_tell', 'her_lean_yoga_tell_warrior', 'her_lean_yoga_tell_dog', 'her_lean_yoga_tell_sit', 'her_lean_yoga_tell_bridge', 'her_lean_yoga_tell_lie']
async def main():
    os.makedirs('test/shots/yoga', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for vw, vh in [(1280, 720), (1920, 1080)]:
            pg = await (await b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1)).new_page()
            errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:400]))
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script('window.__lnDay = 1'); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(600)
            await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
            await ev(QUIET); await go('portal'); await pg.wait_for_timeout(900)
            await ev("n.apt.moving=0; n.apt.calm=99; n.apt.calmHard=true; n.apt.lastVisitEnd=1e9; 0")
            k = await pg.evaluate("()=>__lnScale().k"); door = None
            for yy in range(120 * k // 2, 420 * k // 2, 10 * k):
                for xx in range(60 * k // 2, 260 * k // 2, 10 * k):
                    await pg.mouse.move(xx, yy); await pg.wait_for_timeout(10)
                    if await pg.evaluate("()=>document.getElementById('herArea').style.cursor") == 'grab': door = (xx, yy); break
                if door: break
            check(door is not None, f'x{k}: the door in the webcam')
            if not door: continue
            await pg.mouse.move(*door); await pg.mouse.down(); await pg.wait_for_timeout(900)
            check(await ev("!!n.lean"), f'x{k}: leaning in')
            await ev("g.timeScale = 0.001; n.lean.lookT = 99; n.lean.slit = 160; n.lean.t = 9; n.lean.drift = -1; 0")
            rows = {'busy': [], 'tell': []}
            for i in range(6):
                t = 3.5 + 56.5 * (1 - (i + 0.5) / 6)
                for look in ('busy', 'tell'):
                    await ev(ACT['yoga'] + f"n.apt.t={t}; n.apt.dur=60; n.apt.moving=0; n.lean.u={os.environ.get('YU', '0.64')}; n.lean.focus=false; n.lean.look='{look}'; n.lean.lookT=99; 0")
                    await pg.wait_for_timeout(350)
                    her = await ev("L.leanHer()"); want = (FILES if look == 'busy' else TELLS)[i]
                    spr = np.asarray(Image.open(f'src/assets/her/placeholder/{want}.png').convert('RGBA'))
                    ok = her is not None and (spr.shape[1], spr.shape[0]) == (her['w'], her['h'])
                    check(ok, f'x{k} pose {i + 1} {look}: {want}.png drawn ({her and (her["w"], her["h"])})')
                    if not ok: continue
                    can = png(await pg.evaluate("()=>document.getElementById('rsSmall').toDataURL()"))[..., :3]
                    vis = same = off = 0
                    for j in range(spr.shape[0]):
                        for ii in range(spr.shape[1]):
                            x, y = her['x'] + ii, her['y'] + j
                            if spr[j, ii, 3] < 128 or not (0 <= x < 492 and 0 <= y < 360): continue
                            vis += 1; px = tuple(can[y, x])
                            if px == tuple(spr[j, ii, :3]): same += 1
                            elif px in PAL: off += 1
                    check(same > 80 and off == 0, f'x{k} pose {i + 1} {look}: 1:1 ({same} of {vis} px her own, {off} of her 24 out of place)')
                    back = png(await pg.evaluate("()=>__lnScale().backing()"))[..., :3]; blk = back.reshape(360, k, 640, k, 3)
                    check((blk == blk[:, :1, :, :1, :]).all(), f'x{k} pose {i + 1} {look}: every grid pixel a flat {k}x{k} block')
                    rows[look].append(Image.fromarray(back[:, 148 * k:]))
            # the TV's four stages (H3): intro, episode, climax, credits, each a different picture on the set; stills test/shots/yoga/tv<n>_x<k>.png
            tvs = []
            for i, t in enumerate((3.5 + 56.5 * 0.9, 3.5 + 56.5 * 0.55, 3.5 + 56.5 * 0.15, 2.0)):
                await ev(ACT['couch'] + f"n.apt.t={t}; n.apt.dur=60; n.apt.moving=0; n.lean.u=0.57; n.lean.focus=false; n.lean.look='busy'; n.lean.lookT=99; 0")
                await pg.wait_for_timeout(400)
                back = png(await pg.evaluate("()=>__lnScale().backing()"))[..., :3]
                tvs.append(back); Image.fromarray(back[:, 148 * k:]).save(f'test/shots/yoga/tv{i + 1}_x{k}.png')
            diff = [int((tvs[i] != tvs[i + 1]).any(-1).sum()) for i in range(3)]
            check(all(d > 200 for d in diff), f'x{k} the TV: each of its four stages looks different ({diff} px changed)')
            await pg.mouse.up()
            check(not errs, f'x{k}: no page errors {errs[:1]}')
            ims = rows['busy'] + rows['tell']
            if len(ims) == 12:
                w, h = ims[0].size; cw, ch = w // 2, h // 2
                S = Image.new('RGB', (cw * 6 + 20, ch * 2 + 4), (20, 18, 24))
                for i, im in enumerate(ims): S.paste(im.resize((cw, ch), Image.NEAREST) if k == 3 else im.crop((w // 4, h // 4, w // 4 + cw, h // 4 + ch)), ((i % 6) * (cw + 4), (i // 6) * (ch + 4)))
                S.save(f'test/shots/yoga/poses_sheet_x{k}.png')
                for i, im in enumerate(ims): im.save(f'test/shots/yoga/{"pose" if i < 6 else "tell"}{i % 6 + 1}_x{k}.png')
        await b.close()
    print('FAIL' if fails else 'PASS'); raise SystemExit(1 if fails else 0)
asyncio.run(main())
