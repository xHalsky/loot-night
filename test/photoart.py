# Her selfies and the towel (0.221.0), her weekday selfies (0.368.0) and the wine (0.259.0) as AI placeholder pictures: in her chat the bubble crop, tapped the whole photo at 1:1, and
# while you bring her a towel the picture on the right screen under the away card. All drawn 1:1 in their own colours.
# `python3 test/photoart.py` checks dist/index.html (the playtest build: the pictures show). `python3 test/photoart.py release`
# builds a release into a temp folder (every own/ file faked, so it is let through) and checks the fallback art shows.
# Screens test/shots/photoart_*.png (or photoart_release_*.png).
import asyncio, os, sys, subprocess, tempfile, shutil, base64, io
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
REL = len(sys.argv) > 1 and sys.argv[1] == 'release'
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); n.phoneScript=[]; n.friendsLeft=0; n.apt.lastVisitEnd=1e9; n.dog.next=1e9; n.tease.left=0; n.tease.bedAt=1e9; n.clock = 24 * 60 + 41; g.timeScale=0.2; 0"
PIC = lambda n: np.array(Image.open(f'src/assets/scenes/placeholder/{n}.png').convert('RGB'))
CANVAS = "sel=>{const c=[...document.querySelectorAll('canvas')].find(c=>eval(sel)); if(!c) return null; const d=c.getContext('2d').getImageData(0,0,c.width,c.height); return {w:c.width,h:c.height,d:Array.from(d.data)}}"
shots, fails = [], []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def arr(o): return np.array(o['d'], dtype=np.uint8).reshape(o['h'], o['w'], 4)[:, :, :3]
async def main():
    os.makedirs('test/shots', exist_ok=True)
    url = 'file:///home/claude/loot-night/dist/index.html'; tmp = None
    if REL:   # a release build with every own/ file "present" (1 x 1 stand-ins), so it builds; it carries no placeholder's bytes
        tmp = tempfile.mkdtemp(); root = os.path.join(tmp, 'root'); PIX = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')
        import re; src = open('src/config/placeholders.ts').read()
        for m in re.finditer(r"own: '([^']+)'", src):
            f = os.path.join(root, m.group(1)); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(PIX)
        r = subprocess.run(['node_modules/.bin/vite', 'build', '--mode', 'release', '--outDir', os.path.join(tmp, 'out'), '--emptyOutDir'], capture_output=True, text=True, env={**os.environ, 'LN_ART_ROOT': root})
        check(r.returncode == 0, 'the release build goes through' + ('' if r.returncode == 0 else '\n' + (r.stdout + r.stderr)[-600:]))
        url = 'file://' + os.path.join(tmp, 'out', 'index.html')
    pre = 'photoart_release_' if REL else 'photoart_'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:400]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        async def shot(name, wait=400, clip=None):
            await pg.wait_for_timeout(wait); path = f'test/shots/{pre}{name}.png'; await pg.screenshot(path=path, clip=clip); shots.append(path)
        async def tap(act, arg=None):
            h = next((h for h in await pg.evaluate("()=>window.__lnPhone()") if h['act'] == act and (arg is None or h['arg'] == arg)), None)
            if not h: return False
            await pg.mouse.click(h['x'], h['y']); await pg.wait_for_timeout(300); return True
        async def herhit(act):
            h = None
            for _ in range(40):   # her question types in first (0.264.0): the pills come with its last letter
                h = next((h for h in await pg.evaluate("()=>window.__lootnight.herHits") if h['act'] == act), None)
                if h: break
                await pg.wait_for_timeout(100)
            if not h: return False
            await pg.mouse.click(h['x'] * 2 + h['w'], h['y'] * 2 + h['h']); await pg.wait_for_timeout(300); return True
        await pg.add_init_script('window.__lnDay = 5'); await pg.goto(url); await pg.wait_for_timeout(800)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev(QUIET); await go('portal'); await pg.wait_for_timeout(900)
        # --- the two selfies: the bubble in her thread, the photo window ---
        WEEKDAY = [('couch_intro', 'selfie_couch_intro', (66, 60)), ('couch_episode', 'selfie_couch_episode', (72, 58)), ('couch_climax', 'selfie_couch_climax', (56, 66)), ('couch_credits', 'selfie_couch_credits', (28, 86)),
                   ('headstand', 'selfie_yoga', (36, 48)), ('pasta_closeup', 'selfie_pasta_closeup', (53, 50)), ('bed_reading', 'selfie_bed_reading', (52, 164)), ('mirror_selfie', 'selfie_mirror', (62, 44))]   # her weekday selfies (0.368.0)
        for key, pic, crop in [('jersey', 'selfie_hoodie', (53, 38)), ('duvet', 'selfie_bed', (37, 64)), ('goodnight', 'goodnight_bed', (50, 65)), ('pillow', 'goodnight_pillow', (34, 56))] + WEEKDAY:
            await go('dbgSelfie', key); await pg.wait_for_timeout(300)
            if key not in ('jersey', 'duvet'): await ev("g.herThread[g.herThread.length - 1].stay = true; 0")   # as the life text sends it: no 60 s
            await ev("n.phone = n.phone; 0")
            ph = await pg.evaluate("()=>{const h=(window.__lootnight.deskHits||[]).find(h=>h.act==='phone'); return h ? [296 + (h.x + h.w / 2) * 2, (h.y + h.h / 2) * 2] : null}")
            if key == 'jersey':
                await pg.mouse.move(*ph); await pg.mouse.down(); await pg.mouse.up(); await pg.wait_for_timeout(500)
            await go('phApp', 'babe'); await pg.wait_for_timeout(500)
            await shot(f'{key}_1_chat')
            ph_c = await pg.evaluate(CANVAS, "c.id==='phone' || c.id==='phCanvas' || (c.width>=100 && c.width<=130 && c.height>=200 && c.height<=260 && c.style.display==='block')")
            crop_png = PIC(pic)[crop[1]:crop[1] + 54, crop[0]:crop[0] + 74]
            found = False
            if ph_c:
                A = arr(ph_c); H, W = A.shape[:2]
                for y in range(4, H - 54):
                    for x in range(0, W - 74):
                        # her colours only at the pixels well inside the rounded corners
                        if (A[y + 20, x + 4:x + 70] == crop_png[20, 4:70]).all() and (A[y + 30, x + 4:x + 70] == crop_png[30, 4:70]).all() and (A[y + 10:y + 44, x + 37] == crop_png[10:44, 37]).all():
                            found = True; break
                    if found: break
            check(found if not REL else not found, f'{key}: the bubble shows the picture\'s crop {crop} at 1:1' if not REL else f'{key}: the bubble does NOT show the placeholder (release: the code-drawn selfie)')
            idx = await ev("g.herThread.length - 1")
            check(await tap('photoOpen', str(idx)), f'{key}: tap the bubble')
            await shot(f'{key}_2_open', 600)
            w = await pg.evaluate("()=>{const c=window.__lootnight.pk.photo(%s,0,{}).canvas; const d=c.getContext('2d').getImageData(362,66,180,240); return {w:180,h:240,d:Array.from(d.data)}}" % repr(await ev("n.photo.key")))
            same = (arr(w) == PIC(pic)).all()
            check(same if not REL else not same, f'{key}: the window shows the whole picture 1:1, not recoloured' if not REL else f'{key}: the window shows the code-drawn selfie (not the placeholder)')
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        # --- the towel: the picture on the right screen under the away card ---
        await go('dbgBath'); await ev("n.apt.towelAsk=false; n.apt.wineAt=-1; 0"); await pg.wait_for_timeout(2500)
        await ev("g.timeScale = 1; 0"); await go('dbgAsk', 'towel'); await pg.wait_for_timeout(300)
        check(await herhit('herAsk'), 'Bring her a towel')
        check(await ev("n.pre && n.pre.id === 'towel' && n.pre.away"), 'away from the PC, bringing a towel')
        await ev("n.pre.t = 8; 0"); await pg.wait_for_timeout(700)
        await shot('towel_away', 100)
        rs = await pg.evaluate(CANVAS, "c.id==='rsSmall' && c.style.display==='block'")
        if rs:
            A = arr(rs); P = PIC('towel')
            outside = np.ones((360, 492), bool); outside[88:170, 0:195] = False   # the away card's box (on the left over the picture) stays free
            same = (A == P)[outside].all()
            check(same if not REL else not same, 'the right screen shows the towel picture 1:1 (the card on top)' if not REL else 'the right screen shows the dimmed screen and the chair (release)')
        else: check(False, 'the right screen\'s away canvas is up')
        # back: the right screen comes back as today
        await ev("n.pre.t = 0.05; 0"); await pg.wait_for_timeout(600)
        check(await ev("!n.pre"), 'the away ends') ; await shot('towel_back', 200)
        # --- the wine (0.259.0, #366): the same, her in the bath reaching for the glass ---
        await go('dbgAsk', 'wine'); await pg.wait_for_timeout(300)
        check(await herhit('herAsk'), 'Bring her wine')
        check(await ev("n.pre && n.pre.id === 'wine' && n.pre.away"), 'away from the PC, bringing wine')
        await ev("n.pre.t = 8; 0"); await pg.wait_for_timeout(700)
        await shot('wine_away', 100)
        rs = await pg.evaluate(CANVAS, "c.id==='rsSmall' && c.style.display==='block'")
        if rs:
            A = arr(rs); P = PIC('wine')
            outside = np.ones((360, 492), bool); outside[88:170, 0:195] = False
            same = (A == P)[outside].all()
            check(same if not REL else not same, 'the right screen shows the wine picture 1:1 (the card on top)' if not REL else 'the right screen shows the dimmed screen and the chair (release)')
        else: check(False, 'the right screen\'s away canvas is up')
        await ev("n.pre.t = 0.05; 0"); await pg.wait_for_timeout(600)
        check(await ev("!n.pre"), 'the wine away ends')
        check(not errs, 'no page errors ' + ' | '.join(errs))
        await b.close()
    if tmp: shutil.rmtree(tmp, ignore_errors=True)
    print('FAIL' if fails else 'PASS', len(shots), 'shots')
    sys.exit(1 if fails else 0)
asyncio.run(main())
