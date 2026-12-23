# Her lean-view sprites (0.239.0, #339; 0.240.0, #341; batch 4 0.259.0, #366; docs/design/her-sprites.md) in the browser: yoga, the couch,
# the kitchen, the sheet mask, the bedtime routine at the mirror and the bath, each stage, her tell, spotted (she sees you) and focus (the
# closer framing), drawn 1:1 against their PNGs (raw, in her 24, z-tested: what is nearer hides her), at x2 and x3 through the stage. The
# routine's reflection in the hall mirror, clear and fogged; the sheet mask's stays the rig's. `python3 test/leansprites.py release` builds a release
# (every own/ file faked) and checks the rig shows. Stills: test/shots/leansprites_*.png and test/shots/leansprites_sheet_x2/x3.png.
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
KSTAGE = ["n.apt.t=55; n.apt.dur=60; ", "n.apt.t=14; n.apt.dur=60; ", "n.apt.t=2; n.apt.dur=60; "]   # the kettle: she waits, reaches for a mug at boil 2, holds it in the end cue
CASES = [(a, f) for a in ('yoga', 'couch', 'kitchen', 'mask', 'mirror', 'bath') for f in ('1', '2', '3', 'tell', 'spotted', 'focus')]   # tell and the kitchen and mask 0.240.0; the routine and the bath 0.259.0
U = {'yoga': 0.5, 'couch': 0.62, 'kitchen': 0.1, 'mask': 0.38, 'mirror': 0.38, 'bath': 0.38}
FILE = {('mirror', '1'): 'brush', ('mirror', '2'): 'creme', ('mirror', '3'): 'bun', ('bath', '2'): '1', ('bath', '3'): '1'}   # data/herSprites.ts LEAN_FILE
FILE[('kitchen', 'tell')] = 'tell_empty'; FILE[('kitchen', 'spotted')] = 'spotted_empty'   # at stage 1 she has no mug yet (batch 6)
LOOK = {'tell': 'tell', 'spotted': 'sees'}
PAL = {tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in json.load(open('docs/design/her-sprites-palette.json'))}
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def png(u): return np.asarray(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA'))
async def main():
    os.makedirs('test/shots', exist_ok=True)
    url = 'file:///home/claude/loot-night/dist/index.html'
    if REL:
        tmp = tempfile.mkdtemp(); root = os.path.join(tmp, 'root'); PIX = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')
        for m in re.finditer(r"own: '([^']+)'", open('src/config/placeholders.ts').read()):
            f = os.path.join(root, m.group(1)); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(PIX)
        r = subprocess.run(['node_modules/.bin/vite', 'build', '--mode', 'release', '--outDir', os.path.join(tmp, 'out'), '--emptyOutDir'], capture_output=True, text=True, env={**os.environ, 'LN_ART_ROOT': root})
        check(r.returncode == 0, 'the release build goes through' + ('' if r.returncode == 0 else '\n' + (r.stdout + r.stderr)[-600:]))
        url = 'file://' + os.path.join(tmp, 'out', 'index.html')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for vw, vh in ([(1280, 720)] if REL else [(1280, 720), (1920, 1080)]):
            pg = await (await b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1)).new_page()
            errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:400]))
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script('window.__lnDay = 1'); await pg.goto(url); await pg.wait_for_timeout(600)
            await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
            await ev(QUIET); await go('portal'); await pg.wait_for_timeout(900)
            check(await ev("g.screen === 'night' && !!n"), f'x{(await pg.evaluate("()=>__lnScale().k"))}: in a night')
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
            await ev("g.timeScale = 0.001; n.lean.lookT = 99; n.lean.slit = 160; n.lean.t = 9; n.lean.drift = -1; 0")   # #381: the slit fully open, no drift, so the frames are where the test puts them
            sheet = []
            for act, fr in CASES:
                st = int(fr) - 1 if fr.isdigit() else 0
                await ev(ACT[act] + (KSTAGE if act == 'kitchen' else STAGE)[st] + f"n.apt.moving=0; n.lean.u={U.get(act, 0.1)}; n.lean.focus={'true' if fr == 'focus' else 'false'}; n.lean.look='{LOOK.get(fr, 'busy')}'; n.lean.lookT = 99; 0")
                await pg.wait_for_timeout(350)
                her = await ev("L.leanHer()"); look = await ev("n.lean.look")
                if REL:
                    can = png(await pg.evaluate("()=>document.getElementById('rsSmall').toDataURL()"))[..., :3]
                    mine = sum(1 for c in can[::2, ::2].reshape(-1, 3) if tuple(c) in PAL)
                    check(her is None and await ev("!!n.lean"), f'{act} {fr}: the rig, no sprite ({mine} px in her 24) (release)')
                    if act == 'yoga' and fr == '1': check((await ev("L.pk.leanHand()") or [0] * 5)[4] == 'code', 'his hand: the code-drawn one (release, #382)')
                    continue
                want = f'her_lean_{act}_{FILE.get((act, fr), fr)}'
                check(look == LOOK.get(fr, 'busy') and her is not None, f'{act} {fr}: a sprite is drawn (look {look})')
                if not her: continue
                spr = np.asarray(Image.open(f'src/assets/her/placeholder/{want}.png').convert('RGBA'))
                check((spr.shape[1], spr.shape[0]) == (her['w'], her['h']), f'{act} {fr}: it is {want}.png ({her["w"]} x {her["h"]})')
                can = png(await pg.evaluate("()=>document.getElementById('rsSmall').toDataURL()"))[..., :3]
                vis = same = off = 0; xl = await pg.evaluate("()=>0")
                for j in range(spr.shape[0]):
                    for i in range(spr.shape[1]):
                        x, y = her['x'] + i, her['y'] + j
                        if spr[j, i, 3] < 128 or not (0 <= x < 492 and 0 <= y < 360): continue
                        vis += 1; px = tuple(can[y, x])
                        if px == tuple(spr[j, i, :3]): same += 1
                        elif px in PAL: off += 1   # one of her colours but not hers here: a wrong pixel
                if fr == 'focus' and act in ('yoga', 'mask', 'mirror'):   # the close-ups cut at the bottom (0.245.0, #346): the cut on the view's bottom edge, never mid-frame
                    check(her['y'] + her['h'] == 360, f'{act} focus: the cut on the view\'s bottom edge (rows {her["y"]}..{her["y"] + her["h"]})')
                if fr == 'focus' and act == 'bath':   # the bath's close-up (0.259.0): the rim on the bottom edge, all of her picture in view
                    check(her['y'] >= 0 and her['y'] + her['h'] <= 361, f'bath focus: all of her picture in view (rows {her["y"]}..{her["y"] + her["h"]})')
                if act == 'couch' and fr in ('1', '3', 'tell', 'spotted'):   # sitting behind the couch's back (0.246.0, #347): her picture's cut (its last 4 rows) all hidden (2 sat low already; its last rows hold the couch's own blue)
                    j0 = spr.shape[0] - 4; cut = sum(1 for j in range(j0, spr.shape[0]) for i in range(spr.shape[1]) if spr[j, i, 3] >= 128 and 0 <= her['x'] + i < 492 and 0 <= her['y'] + j < 360 and tuple(can[her['y'] + j, her['x'] + i]) == tuple(spr[j, i, :3]))
                    check(cut == 0, f'couch {fr}: the couch\'s back hides her cut ({cut} px of its last rows showing)')
                check(same > 80, f'{act} {fr}: drawn 1:1 ({same} of {vis} px her own; the rest hidden by the slit or nearer things)')
                check(off == 0, f'{act} {fr}: no pixel of her 24 out of place inside her bounds ({off})')
                if k > 1:
                    back = png(await pg.evaluate("()=>__lnScale().backing()"))[..., :3]; blk = back.reshape(360, k, 640, k, 3)
                    rs = blk[:, 0, 148:, 0]
                    check((blk == blk[:, :1, :, :1, :]).all(), f'{act} {fr} x{k}: every grid pixel a flat {k}x{k} block')
                    hit = sum(1 for j in range(spr.shape[0]) for i in range(spr.shape[1]) if spr[j, i, 3] >= 128 and 0 <= her['x'] + i < 492 and 0 <= her['y'] + j < 360 and tuple(rs[her['y'] + j, her['x'] + i]) == tuple(spr[j, i, :3]))
                    check(hit >= same * 0.97, f'{act} {fr} x{k}: 1:1 through the stage ({hit} px)')
                    sheet.append(Image.fromarray(back[:, 148 * k:]))
                    if k == 2 and act in ('mirror', 'bath'): Image.fromarray(back[:, 148 * k:]).save(f'test/shots/leansprites_{act}_{fr}_x2.png')
                else: Image.fromarray(can).resize((984, 720), Image.NEAREST).save(f'test/shots/leansprites_{act}_{fr}.png')
            # the hall mirror (batch 4): on a routine night her reflection is mirror_her (clear: 1:1; fogged: only her outline in the fog);
            # on a sheet mask night it stays the rig's
            if not REL:
                await ev("g.owned.includes('mirror') || g.owned.push('mirror'); " + ACT['mirror'] + STAGE[1] + "n.apt.moving=0; n.lean.u=0.84; n.lean.focus=false; n.lean.look='busy'; n.leanFog=0; 0")
                await pg.wait_for_timeout(350)
                her = await ev("L.leanHer()"); mode = await ev("L.S.g.night.lean && L.S.g.night.lean.u")
                check(her is not None and her.get('refl') and abs(her['h'] - her['want']) <= 2, f'x{k} the hall mirror, the routine: her reflection is mirror_her ({her and her["w"]} x {her and her["h"]}; the rig would be {her and her.get("want")} px tall)')
                if her:
                    spr = np.asarray(Image.open('src/assets/her/placeholder/her_lean_mirror_her.png').convert('RGBA'))
                    can = png(await pg.evaluate("()=>document.getElementById('rsSmall').toDataURL()"))[..., :3]
                    same = sum(1 for j in range(spr.shape[0]) for i in range(spr.shape[1]) if spr[j, i, 3] >= 128 and 0 <= her['x'] + i < 492 and 0 <= her['y'] + j < 360 and tuple(can[her['y'] + j, her['x'] + i]) == tuple(spr[j, i, :3]))
                    check(same > 300, f'x{k} the hall mirror, clear: drawn 1:1 in the mirror ({same} px)')
                    Image.fromarray(can).resize((984, 720), Image.NEAREST).save(f'test/shots/leansprites_mirror_refl_clear_x{k}.png')
                    await ev("n.leanFog = 999; 0"); await pg.wait_for_timeout(350)
                    can = png(await pg.evaluate("()=>document.getElementById('rsSmall').toDataURL()"))[..., :3]
                    same = sum(1 for j in range(spr.shape[0]) for i in range(spr.shape[1]) if spr[j, i, 3] >= 128 and 0 <= her['x'] + i < 492 and 0 <= her['y'] + j < 360 and tuple(can[her['y'] + j, her['x'] + i]) == tuple(spr[j, i, :3]))
                    pale = len({tuple(c) for c in can[her['y']:her['y'] + her['h'], her['x']:her['x'] + her['w']].reshape(-1, 3)})
                    check(await ev("L.leanHer() && L.leanHer().refl") and same < 20, f'x{k} the hall mirror, fogged: her outline in the fog, not her picture ({same} px of it showing, {pale} colours there)')
                    Image.fromarray(can).resize((984, 720), Image.NEAREST).save(f'test/shots/leansprites_mirror_refl_fog_x{k}.png')
                await ev("n.leanFog = 0; " + ACT['mask'] + "0"); await pg.wait_for_timeout(350)
                check(await ev("L.leanHer() === null"), f'x{k} the hall mirror, the sheet mask: the rig\'s reflection, as before')
                await ev("delete window.__lnBed; 0")
            await pg.mouse.up()
            if sheet:
                w, h = sheet[0].size; nr = (len(sheet) + 5) // 6; S = Image.new('RGB', (w * 6 + 20, h * nr + 4 * (nr - 1)), (20, 18, 24))
                for i, im in enumerate(sheet): S.paste(im, ((i % 6) * (w + 4), (i // 6) * (h + 4)))
                S.save(f'test/shots/leansprites_sheet_x{k}.png')
            check(not errs, f'no page errors {errs}')
        await b.close()
    print('PASS' if not fails else f'FAIL {len(fails)}')
    sys.exit(1 if fails else 0)
asyncio.run(main())
