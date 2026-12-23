# The lean's flat apartment, every activity, stage, tell and spotted (claude/loot-night-lean-rooms.md): stills in the starting slit (64 px) and with
# the door wide (160 px), and each picture checked 1:1 against its PNG (raw, in her 24). `python3 test/scripts/leanflat_stills.py [2 3] [--only=bath,read]`
# after a build. Output: test/shots/leanflat/sheet_x{k}.png (the slits only) and one PNG a picture.
import asyncio, os, sys, io, base64, re
import numpy as np
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
sys.path.insert(0, 'test')
_s = open('test/leanflat.py').read().split('if len(__import__')[0]; _ns = {}; exec(compile(_s, 'leanflat', 'exec'), _ns); night = _ns['night']
KS = [int(a) for a in sys.argv[1:] if a.isdigit()] or [2, 3]; ONLY = next((a[7:].split(',') for a in sys.argv if a.startswith('--only=')), None)
OUT = 'test/shots/leanflat/'; fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
L3 = ('busy', 'tell', 'sees')
# name, activity, room, seconds left of 90, her bedtime pick, the looks
CASES = [(f'yoga{i + 1}', 'yoga', 'living', t, None, L3) for i, t in enumerate((85, 70, 55, 40, 26, 10))] + [(f'couch{i + 1}', 'tv', 'living', t, None, L3 if i == 1 else ('busy',)) for i, t in enumerate((85, 50, 12))] + \
        [('fakeout', 'tv', 'living', 50, None, ('busy', 'sees'))] + [(f'kitchen{i + 1}', 'tea', 'kitchen', t, None, L3) for i, t in enumerate((85, 20, 2))] + \
        [(f'mask{i + 1}', 'mask', 'bathroom', t, 'mask', L3 if i == 1 else ('busy',)) for i, t in enumerate((85, 50, 12))] + [(f'mirror{i + 1}', 'mask', 'bathroom', t, 'mirror', L3 if i == 1 else ('busy',)) for i, t in enumerate((85, 50, 12))] + \
        [(f'call{i + 1}', 'phone', 'bedroom', t, 'call', L3 if i else ('busy',)) for i, t in enumerate((85, 12))] + [('read', 'phone', 'bedroom', 50, 'read', L3), ('asleep', 'sleep', 'bedroom', 50, None, ('busy',))] + \
        [(f'bath{i + 1}', 'bath', 'bathroom', t, None, L3) for i, t in enumerate((85, 50, 12))]
SET = lambda act, room, t, bed, fake: (f"window.__lnBedroom='{bed}'; " if act == 'phone' else f"window.__lnBed='{bed}'; " if bed else '') + f"n.apt.activity='{act}'; n.apt.room='{room}'; n.apt.ajar=true; n.apt.moving=0; n.apt.asleep={'true' if act == 'sleep' else 'false'}; n.apt.dur=90; n.apt.t={t}; n.apt.calm=99; n.apt.calmHard=true; n.fake='{fake}'; "
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in KS:
            pg, ev, door, errs, ctx = await night(b, k); tiles = []
            await pg.mouse.move(*door); await pg.mouse.down(); await pg.wait_for_timeout(1300); check(await ev('!!n.lean'), f'x{k}: leaning in')
            for name, act, room, t, bed, looks in CASES:
                if ONLY and not any(name.startswith(o) for o in ONLY): continue
                for look in looks:
                    await ev("g.timeScale=0.001; " + SET(act, room, t, bed, 'A' if name == 'fakeout' else 'B') + f"n.lean.look='{look}'; n.lean.lookT=99; n.lean.spotX=null; n.lean.slit=64; n.lean.bar=0; n.lean.moved=1; const s=L.leanSpot(); L.leanAt(s ? s.u : 0.5); 0")
                    await pg.wait_for_timeout(220); her = await ev('L.leanHer()'); pics = []
                    for slit in (64, 160):
                        await ev(f'n.lean.slit={slit}; 0'); await pg.wait_for_timeout(130)
                        im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').resize((640, 360), 0); pics.append(im)
                    can = np.asarray(pics[1])[:, 148:]; tag = f'x{k} {name} {look}'
                    if name == 'asleep': check(await ev('L.leanSeen()') > 4000 and her is None, f'{tag}: she is in the picture of the room, seen')
                    else: check(her is not None, f'{tag}: a picture of her is drawn')
                    if her:
                        spr = np.asarray(Image.open(io.BytesIO(base64.b64decode(her['src'].split(',')[1]))).convert('RGBA')); same = vis = 0
                        for j in range(spr.shape[0]):
                            y = her['y'] + j
                            if not 26 <= y < min(300, {'tv': 216, 'bath': 265}.get(act, 300)): continue   # she is behind the couch's back and the tub's rim
                            for i in range(spr.shape[1]):
                                x = her['x'] + i
                                if 168 <= x < 324 and spr[j, i, 3] >= 128: vis += 1; same += tuple(can[y, x]) == tuple(spr[j, i, :3])
                        check(vis > 0 and same / vis > 0.8, f'{tag}: her picture 1:1 ({same} of {vis} px; the rest behind the edge or a prop, or its bar)')
                    pics[1].crop((148 + 160, 0, 148 + 332, 360)).save(f'{OUT}{name}_{look}_x{k}.png'); tiles.append((f'{name} {look}', pics))
            W = 72 + 172; cols = 8; S = Image.new('RGB', (cols * W, -(-len(tiles) // cols) * 374), (12, 12, 16)); d = ImageDraw.Draw(S)
            for q, (n_, (a, c)) in enumerate(tiles):
                x, y = q % cols * W, q // cols * 374; S.paste(a.crop((148 + 212, 0, 148 + 280, 360)), (x, y + 12)); S.paste(c.crop((148 + 160, 0, 148 + 332, 360)), (x + 70, y + 12)); d.text((x + 2, y), n_, fill=(230, 220, 210))
            S.save(f'{OUT}sheet_x{k}.png'); check(not errs, f'x{k}: no page errors {errs[:2]}'); await ctx.close()
        await b.close()
    print(f'\n{len(fails)} FAILED' if fails else '\nPASS'); raise SystemExit(1 if fails else 0)
asyncio.run(main())
