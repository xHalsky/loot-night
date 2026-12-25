# Her doorway sprites (0.238.0, #338; docs/design/her-sprites.md) in the browser: the pose table walked visit by visit and answer by
# answer, each pose drawn 1:1 against its PNG in her panel (raw, never through the panel's dither), no pixel of her outside her 24
# colours, nothing drawn over her (the reaction bubbles are gone), peek_around's cut edge under the doorway's frame; at x2 and x3 the same through the stage.
# `python3 test/doorsprites.py release` builds a release (every own/ file faked) and checks the code-drawn her shows, no sprite.
# The hallway's three sprites (0.241.0) through the peek's gap; the shower daydream at four fog levels (0.243.0). Stills: test/shots/doorsprites_*.png and the sheets test/shots/doorsprites_sheet_x2.png, _x3.png.
import asyncio, os, io, sys, json, base64, subprocess, tempfile, re
import numpy as np
from playwright.async_api import async_playwright
from PIL import Image
REL = len(sys.argv) > 1 and sys.argv[1] == 'release'
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); n.phoneScript=[]; n.friendsLeft=0; n.apt.lastVisitEnd=1e9; n.dog.next=1e9; n.tease.left=0; n.tease.bedAt=1e9; g.timeScale=0.001; 0"
BASE = "Object.assign(n.visit, {stage:'in', checked:true, t:99, lean:false, from:'tv', kind:'peek', result:'pass', quip:null, chat:null, ask:undefined, tea:false, bed:false, esc:false, lapSit:false}); n.monitor='excel'; n.apt.activity='tv'; "
Q = lambda ctx, k=None: f"n.visit.result='quip'; n.visit.quip={{ask:0, ctx:'{ctx}', order:[0,1,2], t:5, react:{'null' if k is None else '{line:\"Ok.\", t:9, k:%d}' % k}}}; "
CASES = [   # name, the visit, the pose the table gives
    ('peek_checks', '', 'peek_around'), ('peek_believed', '', 'stand_neutral'),
    ('aside', Q('peek'), 'ask'), ('idle_excel', Q('idle'), 'suspicious'), ('seal', Q('seal'), 'suspicious'),
    ('sweet', Q('peek', 0), 'stand_smile'), ('meh', Q('peek', 1), 'stand_neutral'), ('rude', Q('peek', 2), 'hurt'), ('silence', Q('peek', 3), 'stand_pout'),
    ('chat_question', "n.visit.kind='chat'; n.visit.result='chat'; n.visit.chat={order:[0,1,2], asked:0, good:0, bad:0, t:8, line:'\"Hm?\"', last:-1, react:null}; ", 'ask'),
    ('chat_rude', "n.visit.kind='chat'; n.visit.result='chatBad'; ", 'hurt'),
    ('snack', "n.visit.kind='snack'; n.visit.result='offer'; ", 'plate'), ('tea', "n.visit.kind='snack'; n.visit.tea=true; n.visit.result='offer'; ", 'tea'),
    ('tease', "n.visit.kind='tease'; n.visit.result=''; ", 'tease_lean'), ('tease_escalated', "n.visit.kind='tease'; n.visit.result=''; n.visit.esc=true; ", 'tease_stretch'),
    ('tease_happy', "n.visit.kind='tease'; n.visit.result='kissed'; ", 'blown_kiss'), ('tease_ignored', "n.visit.kind='tease'; n.visit.result='pout'; ", 'stand_pout'),
    ('come_to_bed', "n.visit.kind='tease'; n.visit.bed=true; n.visit.result=''; n.visit.from='night'; ", 'come_to_bed'),
    ('towel_ignored', "n.visit.ask='towel'; ", 'towel'), ('wine_ignored', "n.visit.ask='wine'; ", 'towel'),
    ('lean_look', "n.visit.result='look'; ", 'tease_lean'),
    ('tank_yoga', "n.visit.from='yoga'; ", 'tank_door'), ('tank_mask_caught', "n.visit.from='mask'; n.visit.result='caught'; ", 'tank_door'), ('tank_woken', "n.visit.from='sleep'; n.visit.woke=true; ", 'tank_door'),   # #594
]
# the hallway through the peek's gap (0.241.0, #342): far (off the right wall, 0.244.0), near (at your door), caught ("What are you doing?!")
HALL = "Object.assign(n.visit, {kind:'peek', result:'', quip:null, chat:null, ask:undefined, from:'tv', lean:false}); n.peek=1; n.peeking=true; n.peekSus=0; n.monitor='game'; "
HCASES = [('hall_far', "n.visit.stage='far'; n.visit.t=99; n.peekCaught=false; ", 'hallway_far'),
          ('hall_near', "n.visit.stage='hall'; n.visit.t=99; n.peekCaught=false; ", 'hallway_near'),
          ('hall_caught', "n.visit.stage='hall'; n.visit.t=99; n.peekCaught=true; ", 'hallway_caught')]
PAL = {tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in json.load(open('docs/design/her-sprites-palette.json'))}
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def png(u): return np.asarray(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'))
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
            await pg.add_init_script('window.__lnDay = 3'); await pg.goto(url); await pg.wait_for_timeout(600)
            await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
            await ev(QUIET); await go('portal'); await pg.wait_for_timeout(900)
            check(await ev("g.screen === 'night' && !!n"), f'x{(await pg.evaluate("()=>__lnScale().k"))}: in a night'); await pg.mouse.move(900, 300)
            k = (await pg.evaluate("()=>__lnScale().k")); sheet = []
            for name, js, want in CASES + HCASES:
                if name.startswith('hall'):
                    await ev(HALL + js + "0"); await pg.wait_for_timeout(350)
                elif name != 'peek_believed':
                    await ev("n.visit.stage='idle'; 0"); await pg.wait_for_timeout(150)
                if not name.startswith('hall'): await ev(BASE + js + "0"); await pg.wait_for_timeout(300 if name != 'peek_believed' else 1100)
                if name == 'tease_escalated': await ev("n.say = []; 0"); await pg.wait_for_timeout(60)   # her bubble covers her raised hands: not here
                d = await pg.evaluate("()=>{const d=window.__lootnight.doorSprite(); return d && {id:d.id, pose:d.pose, x:d.x, y:d.y, clip:d.clip}}")
                if REL and name.startswith('hall'):
                    check(d is None, f'{name}: release: no sprite, the code-drawn her in the hallway'); continue
                if REL:   # no sprite; the code-drawn her stands in the doorway (her pixels, not the hallway's, in its middle)
                    panel = png(await pg.evaluate("()=>document.getElementById('herArea').toDataURL()"))
                    mid = panel[60:170, 55:95].reshape(-1, 3); herpx = sum(1 for c in mid if tuple(c) not in PAL and (c[0] > 200 and c[1] > 200 and c[2] > 180 or c[0] < 70))
                    check(d is None and herpx > 200, f'{name}: release: no sprite, the code-drawn her ({herpx} px of her)')
                    if name in ('peek_believed', 'tease_happy'): Image.fromarray(panel[:200]).resize((444, 600), Image.NEAREST).save(f'test/shots/doorsprites_release_{name}.png')
                    continue
                check(d is not None and d['pose'] == want, f'{name}: the pose is {want} ({d and d["pose"]})')
                if not d: continue
                panel = png(await pg.evaluate("()=>document.getElementById('herArea').toDataURL()"))
                back = None
                if k > 1:   # through the stage at x2 / x3 (read a frame later: compared on her pixels only)
                    back = png(await pg.evaluate("()=>__lnScale().backing()")); blk = back.reshape(360, k, 640, k, 3)
                    check((blk == blk[:, :1, :, :1, :]).all(), f'{name} x{k}: every grid pixel a flat {k}x{k} block (no smoothing)')
                    sheet.append((name, Image.fromarray(back[:185 * k, :148 * k])))
                spr = np.asarray(Image.open(f'src/assets/her/placeholder/{d["id"]}.png').convert('RGBA'))
                x0, x1, y0, y1 = d['clip']; tot = same = off = bsame = 0
                for j in range(spr.shape[0]):
                    for i in range(spr.shape[1]):
                        x, y = d['x'] + i, d['y'] + j
                        if spr[j, i, 3] < 128 or not (x0 <= x < x1 and y0 <= y < y1): continue
                        tot += 1; px = tuple(panel[y, x]); same += px == tuple(spr[j, i, :3]); off += px not in PAL
                        if back is not None: bsame += tuple(back[y * k, x * k]) == tuple(spr[j, i, :3])
                if back is not None: check(bsame / max(tot, 1) >= 0.97, f'{name} x{k}: drawn 1:1 through the stage ({bsame}/{tot} px)')
                check(tot > (100 if name.startswith('hall') else 400) and same / tot >= 0.97, f'{name}: drawn 1:1 against {d["id"]}.png ({same}/{tot} px; the rest under her UI)')
                check(off / max(tot, 1) <= 0.03, f'{name}: inside her bounds, {off} px outside her 24 (her UI over her only)')
                if k == 1: Image.fromarray(panel[:200]).resize((148 * 3, 200 * 3), Image.NEAREST).save(f'test/shots/doorsprites_{name}.png')
                if want == 'peek_around':   # its cut edge (column 65) on the doorway's right edge: hidden by the frame, nothing past it
                    edge = d['x'] + 65
                    check(edge >= x1 and d['x'] + 64 < x1 + 1, f'peek_around: the cut edge at grid x {edge}, under the frame (the doorway ends at {x1})')
                    cols = panel[d['y'] + 20:d['y'] + 80, x1:x1 + 3]
                    check(not any(tuple(c) in PAL and tuple(c) != (16, 16, 18) for c in cols.reshape(-1, 3)), 'peek_around: the frame past the edge is frame, not her')
                if name == 'tease':   # mirrored (0.239.1): she leans on the right-hand frame, its cut edge (column 76) under it
                    edge = d['x'] + 76
                    check(edge >= x1 and d['x'] + 75 < x1 + 1, f'tease_lean: on the right-hand frame, the cut edge at grid x {edge} (the doorway ends at {x1})')
                if name == 'hall_far':   # on the runner (#612): canvas rows 291 to 325 of the hallway picture, whole in the widest crack
                    spr = np.asarray(Image.open('src/assets/her/placeholder/her_hallway_far.png').convert('RGBA'))[..., 3] >= 128
                    ys, xs = np.nonzero(spr); foot = (d['y'] + ys.max()) * 2 - 34
                    check(291 <= foot <= 325 and d['x'] + xs.min() >= x0 and d['x'] + xs.max() < x1, f'hall_far: her feet on the runner (row {foot}), all of her in the widest crack')
                if name.startswith('hall'):   # behind her the crack shows the open doorway's own picture (#612): the cream wall by the bedroom's frame
                    r, g, b_ = panel[30:44, 92:100].reshape(-1, 3).mean(0); check(r > 180 and g > 150, f'{name}: the wall across from his door behind her ({r:.0f} {g:.0f} {b_:.0f})')
            # the shower daydream (0.243.0, #344): the picture raw in its own 24 inside the bubble, the fog dithered over it
            DPAL = {tuple(c) for c in np.asarray(Image.open('src/assets/her/placeholder/her_daydream_shower.png').convert('RGB')).reshape(-1, 3)}
            dsheet = []
            for nm, js in [('start', "n.apt.t=115; n.apt.cued=false;"), ('middle', "n.apt.t=60; n.apt.cued=false;"), ('end', "n.apt.t=4; n.apt.cued=false;"), ('water_off', "n.apt.t=0.6; n.apt.cued=true;")]:
                await ev("n.visit.stage='idle'; n.peek=0; n.peeking=false; n.headset=false; n.apt.activity='shower'; n.apt.room='bathroom'; n.apt.moving=0; n.apt.asleep=false; " + js + " 0")
                await pg.wait_for_timeout(300)
                dd, shot = await ev("[L.daydream(), document.getElementById('herArea').toDataURL()]")   # in one call: the bubble bobs, a pixel off a frame later (#572)
                if REL:
                    check(dd is None, f'daydream {nm}: release: no picture, the code-drawn cabin'); continue
                check(dd is not None, f'daydream {nm}: the picture is up (fog {dd and round(dd["fog"], 2)})')
                if not dd: continue
                panel = png(shot)
                pic = np.asarray(Image.open('src/assets/her/placeholder/her_daydream_shower.png').convert('RGB')); h, w = pic.shape[:2]
                x0, y0 = dd['cx'] - w // 2, dd['cy'] - h // 2; tot = same = off = 0
                for j in range(h):
                    for i in range(w):
                        x, y = x0 + i, y0 + j
                        if (x + 0.5 - dd['cx']) ** 2 + (y + 0.5 - dd['cy']) ** 2 > dd['r'] ** 2: continue
                        tot += 1; px = tuple(panel[y, x]); same += px == tuple(pic[j, i]); off += px not in DPAL
                check(tot > 2800 and off == 0, f'daydream {nm}: inside the bubble ({tot} px) nothing outside its own 24 ({off})')
                check(abs((1 - same / tot) - dd['fog']) < 0.12 or same == tot, f'daydream {nm}: the picture 1:1 under the fog ({same}/{tot} px its own; fog {dd["fog"]:.2f})')
                if k > 1:
                    back = png(await pg.evaluate("()=>__lnScale().backing()")); blk = back.reshape(360, k, 640, k, 3)
                    check((blk == blk[:, :1, :, :1, :]).all(), f'daydream {nm} x{k}: every grid pixel a flat block')
                    dsheet.append(Image.fromarray(back[(dd['cy'] - 40) * k:(dd['cy'] + 60) * k, 0:148 * k]))
            if dsheet:
                w0, h0 = dsheet[0].size; D2 = Image.new('RGB', (w0 * 4 + 12, h0), (20, 18, 24))
                for i, im in enumerate(dsheet): D2.paste(im, (i * (w0 + 4), 0))
                D2.save(f'test/shots/daydream_fog_x{k}.png')
            if sheet:
                W = 148 * k; S = Image.new('RGB', (W * 8 + 7 * 4, (185 * k + 4) * ((len(sheet) + 7) // 8)), (20, 18, 24))
                for i, (nm, im) in enumerate(sheet): S.paste(im, ((i % 8) * (W + 4), (i // 8) * (185 * k + 4)))
                for nm, im in sheet:
                    if nm.startswith('hall') or nm in ('come_to_bed', 'peek_believed', 'tease'): im.save(f'test/shots/doorsprites_{nm}_x{k}.png')
                S.save(f'test/shots/doorsprites_sheet_x{k}.png')
            check(not errs, f'no page errors {errs}')
        await b.close()
    print('PASS' if not fails else f'FAIL {len(fails)}')
    sys.exit(1 if fails else 0)
asyncio.run(main())
