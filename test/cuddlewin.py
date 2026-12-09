# The cuddle break redesigned (0.225.0, claude/loot-night-cuddle-window.md): the window in the scene frame's look at the right
# screen's 8, 150 over the picture of the two of them (four faces), or over the dimmed battle without it (a release build).
#   python3 test/cuddlewin.py          checks dist/index.html (the playtest build: the picture shows)
#   python3 test/cuddlewin.py release  builds a release into a temp folder and checks the fallback (no picture, the dimmed battle)
# Checks: the window's pixels are her 16 colours only; outside the window the right screen is the picture 1:1; her face (the
# pixels that differ between the four faces) is never under the window; a whole cuddle with the real mouse shows all four faces
# in order, each held 0.3 s or more; a hand wiggling at the ring's edge never flickers a face; the close box pulls away and the
# end holds her annoyed face. Stills test/shots/cuddlewin_*.png (x3) and test/shots/cuddlewin_whole.gif (1x).
import asyncio, base64, io, math, os, subprocess, sys, tempfile, re
import numpy as np
from playwright.async_api import async_playwright
from PIL import Image
REL = len(sys.argv) > 1 and sys.argv[1] == 'release'
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
HER16 = {tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) for h in ['#09080b', '#2f131e', '#4d2f59', '#a280c2', '#466e9e', '#ee6688', '#d89b92', '#ffd7c6', '#edd7b5', '#b68d6e', '#6f3b2e', '#f1a934', '#f1ecd8', '#d5354f', '#6dbac0', '#749970']}
FACES = ['smile', 'eyes_closed', 'annoyed', 'sleepy']
PIC = {f: np.array(Image.open(f'src/assets/scenes/placeholder/cuddle_{f}.png').convert('RGB')) for f in FACES}
WIN = (8, 139, 8 + 268 + 4, 150 + 204 + 4)   # the window's box on the right screen: name tab (11 above), frame, shadow (x0, y0, x1, y1)
SOLID = [(8, 150, 276, 354), (12, 158, 280, 358), (22, 139, 86, 155)]   # what the window covers: frame, shadow, name tab
def solid_mask(shape):
    m = np.zeros(shape, bool)
    for x0, y0, x1, y1 in SOLID: m[y0:y1, x0:x1] = True
    return m
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def dot(p):   # the renderer's heart in window px (cuddle.js cudDot)
    a = p * math.pi * 2; x = 16 * math.sin(a) ** 3; y = 13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)
    return 134 + x * 4.5, 94 - y * 3.75
page = lambda x, y: (296 + (8 + x) * 2, (150 + y) * 2)   # window px -> page px at 1280 x 720
def img(url): return np.array(Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGB'))
async def main():
    os.makedirs('test/shots', exist_ok=True)
    url = 'file:///home/claude/loot-night/dist/index.html'
    if REL:   # a release build with every own/ file "present" (1 x 1 stand-ins), so it builds; it carries no placeholder's bytes
        tmp = tempfile.mkdtemp(); root = os.path.join(tmp, 'root'); PIX = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')
        for m in re.finditer(r"own: '([^']+)'", open('src/config/placeholders.ts').read()):
            f = os.path.join(root, m.group(1)); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(PIX)
        r = subprocess.run(['node_modules/.bin/vite', 'build', '--mode', 'release', '--outDir', os.path.join(tmp, 'out'), '--emptyOutDir'], capture_output=True, text=True, env={**os.environ, 'LN_ART_ROOT': root})
        check(r.returncode == 0, 'the release build goes through' + ('' if r.returncode == 0 else '\n' + (r.stdout + r.stderr)[-600:]))
        built = open(os.path.join(tmp, 'out', 'index.html')).read()
        check(not any(base64.b64encode(open(f'src/assets/scenes/placeholder/cuddle_{f}.png', 'rb').read()).decode()[400:480] in built for f in FACES), 'the release carries none of the four pictures')
        url = 'file://' + os.path.join(tmp, 'out', 'index.html')
    # her face: where the four pictures differ densely (4 x 4 blocks over 60% changed; the AI renders also differ by a scatter of
    # dither pixels elsewhere, which is not her face)
    diff = np.zeros(PIC['smile'].shape[:2], bool)
    for f in FACES[1:]: diff |= (PIC[f] != PIC['smile']).any(-1)
    face = np.zeros_like(diff)
    for by in range(0, 360, 4):
        for bx in range(0, 492, 4):
            if diff[by:by + 4, bx:bx + 4].mean() > 0.6: face[by:by + 4, bx:bx + 4] = True
    ys, xs = np.nonzero(face)
    check(face.any() and not (face & solid_mask(face.shape)).any(), f'her face (x {xs.min()}..{xs.max() + 1}, y {ys.min()}..{ys.max() + 1}) is never under the window')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:400]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 4'); await pg.goto(url); await pg.wait_for_timeout(1200)
        # ---- the window, drawn straight by the renderer (repeatable stills): on her breath, too fast, a pull-away's end
        FRAME = """([v, face, bg])=>{const L=window.__lootnight, a=v.p*2*Math.PI, x=16*Math.sin(a)**3, y=13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a);
          let B=null; if (bg) { B=document.createElement('canvas'); B.width=492; B.height=360; const c=B.getContext('2d'); for (let i=0;i<492;i+=12) { c.fillStyle=i%24?'#c16229':'#39719d'; c.fillRect(i,0,12,360); } }
          const st={...v, mx: v.hand ? 134+x*4.5+3 : null, my: v.hand ? 94-y*3.75+2 : null};
          return L.pk.cuddle(B, st, 10.2, L.prologue.pic('cuddle_'+face)).canvas.toDataURL()}"""
        views = {'on': ({'p': 5 / 12, 'warmth': 0.45, 'jerk': 0, 'near': True, 'secs': 7, 'hand': True}, 'eyes_closed'),
                 'toofast': ({'p': 0.44, 'warmth': 0.28, 'jerk': 0.3, 'near': False, 'secs': 5, 'hand': True}, 'annoyed'),
                 'pullaway': ({'p': 0.3, 'warmth': 0.5, 'jerk': 0, 'near': False, 'secs': 9, 'hand': False, 'done': True}, 'annoyed'),
                 'pass': ({'p': 1, 'warmth': 0.82, 'jerk': 0, 'near': False, 'secs': 1, 'hand': False, 'done': True}, 'sleepy')}
        for k, (v, face) in views.items():
            f = img(await pg.evaluate(FRAME, [v, face, True]))
            off = {tuple(c) for c in f[solid_mask(f.shape[:2])].reshape(-1, 3)} - HER16
            check(not off, f'{k}: the window is her 16 colours only' + ('' if not off else f' (off: {sorted(off)[:4]})'))
            mask = np.ones(f.shape[:2], bool); mask[WIN[1]:WIN[3], WIN[0]:WIN[2]] = False
            if not REL: check((f[mask] == PIC[face][mask]).all(), f'{k}: outside the window the right screen is the {face} picture, 1:1')
            else: check(not (f[mask] == PIC[face][mask]).all() and {tuple(c) for c in f[mask].reshape(-1, 3)} != {tuple(c) for c in PIC[face][mask].reshape(-1, 3)}, f'{k}: no picture; the dimmed battle behind (release)')
            Image.fromarray(f).resize((492 * 3, 360 * 3), Image.NEAREST).save(f'test/shots/cuddlewin_{"release_" if REL else ""}{k}.png')
        check(await ev("L.cuddle.pic('smile')") == (not REL), 'the picture is ' + ('there (playtest)' if not REL else 'not there (release)'))
        # ---- a whole cuddle with the real mouse: opening, on her breath, too fast, back on, a pass
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','caught','cuddle'); n.phoneScript=[]; n.friendsLeft=0; n.dog.nextAt=1e9; 0")
        await go('portal'); await pg.wait_for_timeout(800)
        async def until(js, ms=20000):
            for _ in range(ms // 50):
                if await ev(js): return True
                await pg.wait_for_timeout(50)
            return False
        async def start():
            await ev("n.visit.stage='idle'; n.visit.nextAt=1e9; n.lastDemand=-100; n.monitor='rpg'; g.timeScale=4; 0")
            await go('dbgVisit', 'cuddle'); await ev("n.visit.lean=false; 0")
            check(await until("n.visit.result === 'ask'"), 'she asks for a cuddle')
            await ev("g.timeScale=1; 0"); await go('cuddle', '1')
            check(await until("n.game && n.game.kind === 'cuddle'", 2000), 'the cuddle break opens')
        frames = []
        async def grab():   # the right screen's cuddle layer at 1x, straight from its canvas (a page screenshot stalls the mouse)
            u = await pg.evaluate("()=>{const c=document.getElementById('ebArea'); return c.style.display==='block' ? c.toDataURL() : null}")
            if u: frames.append(Image.fromarray(img(u)))
        q = lambda: ev("n.game && n.game.kind === 'cuddle' ? 1 - n.game.t / n.game.max : 2")
        async def follow(to, lead=0.004):
            while True:
                pp = await q()
                if pp >= to: return pp
                await pg.mouse.move(*page(*dot(min(1, pp + lead)))); await pg.wait_for_timeout(30); n_ = len(frames)
                if (await q()) * 100 // 3 != pp * 100 // 3: await grab()
        await start()
        await pg.mouse.move(*page(40, 60))   # the hand off her breath: her smile
        for _ in range(4): await grab()
        await follow(0.3)
        x, y = dot(await q()); await pg.mouse.move(*page(x - 40, y)); await pg.mouse.move(*page(x + 40, y), steps=2)
        check(await ev("n.game.jerk > 0"), 'a rushed move is too fast')
        for _ in range(4): await grab()
        await follow(1.5)
        check(await until("n.visit.result === 'cuddleGood'", 3000), 'passed')
        for _ in range(6): await grab()
        faces = await ev("L.cuddle.faces()")
        seq = [f['f'] for f in faces]
        check(seq[0] == 'smile' and seq[-1] == 'sleepy' and 'eyes_closed' in seq and 'annoyed' in seq, f'a whole cuddle shows all four faces: {" > ".join(seq)}')
        gaps = [round(faces[i + 1]['at'] - faces[i]['at'], 2) for i in range(len(faces) - 1)]
        check(all(g >= 0.3 - 1e-6 for g in gaps), f'each face held 0.3 s or more ({gaps})')
        check(len(frames) > 20, f'{len(frames)} frames for the GIF')
        frames[0].save(f'test/shots/cuddlewin_{"release_" if REL else ""}whole.gif', save_all=True, append_images=frames[1:], duration=350, loop=0)
        await pg.wait_for_timeout(2500)
        # ---- the ring's edge: a hand wiggling in and out of the catch radius (17 px) never flickers a face
        await start(); t0 = await pg.evaluate("()=>performance.now()")
        for k in range(70):
            x, y = dot(await q()); r = 15 if k % 2 else 19
            await pg.mouse.move(*page(x + r, y)); await pg.wait_for_timeout(40)
        faces = await ev("L.cuddle.faces()")
        gaps = [round(faces[i + 1]['at'] - faces[i]['at'], 2) for i in range(len(faces) - 1)]
        check(all(g >= 0.3 - 1e-6 for g in gaps), f'at the ring\'s edge: {len(faces)} faces in about 4 s, every one held 0.3 s or more ({gaps[:8]})')
        # ---- the close box: pulling away, her annoyed face holds at the end, nothing to click
        await pg.mouse.click(*page(246 + 6, 10 + 6)); await pg.wait_for_timeout(450)
        check(await ev("!n.game && n.visit.result === 'refused' && L.cuddle.outro()"), 'the close box pulls away; the end holds')
        check(await ev("L.cuddle.faces().slice(-1)[0].f") == 'annoyed', 'pulling away: her annoyed face')
        s = Image.open(io.BytesIO(await pg.screenshot(clip={'x': 296, 'y': 0, 'width': 984, 'height': 720}))).convert('RGB')
        s.resize((492, 360), Image.NEAREST).resize((1476, 1080), Image.NEAREST).save(f'test/shots/cuddlewin_{"release_" if REL else ""}pullaway_live.png')
        await pg.wait_for_timeout(1800)
        check(not await ev("L.cuddle.outro()") and await pg.evaluate("()=>document.getElementById('ebArea').style.display") == 'none', 'then the right screen is the game again')
        check(not errs, 'errors: ' + ('none' if not errs else errs[0]))
        await b.close()
    print('\nall ok' if not fails else f'\n{len(fails)} FAILED'); raise SystemExit(1 if fails else 0)
asyncio.run(main())
