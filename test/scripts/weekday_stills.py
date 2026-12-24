# STILLS (no pass/fail of its own beyond photoart.py's checks): her weekday selfies (0.368.0) at x3, each as its bubble in her thread
# and opened in the photo window. test/shots/weekday/. Copied from test/photoart.py's selfie part.
# and the wine (0.259.0) as AI placeholder pictures: in her chat the bubble crop, tapped the whole photo at 1:1, and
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
    os.makedirs('test/shots/weekday', exist_ok=True)
    url = 'file:///home/claude/loot-night/dist/index.html'; tmp = None; pre = 'weekday/'
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1920, 'height': 1080})
        errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:400]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        async def shot(name, wait=400, clip=None):
            await pg.wait_for_timeout(wait); path = f'test/shots/{pre}{name}.png'; await pg.screenshot(path=path, clip=clip); shots.append(path)
        async def tap(act, arg=None):
            h = next((h for h in await pg.evaluate("()=>window.__lnPhone()") if h['act'] == act and (arg is None or h['arg'] == arg)), None)
            if not h: return False
            await pg.mouse.click(h['x'], h['y']); await pg.wait_for_timeout(300); return True
        await pg.add_init_script('window.__lnDay = 5'); await pg.goto(url); await pg.wait_for_timeout(800)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev(QUIET); await go('portal'); await pg.wait_for_timeout(900)
        # --- the two selfies: the bubble in her thread, the photo window ---
        WEEKDAY = [('couch_intro', 'selfie_couch_intro', (66, 60)), ('couch_episode', 'selfie_couch_episode', (72, 58)), ('couch_climax', 'selfie_couch_climax', (56, 66)), ('couch_credits', 'selfie_couch_credits', (28, 86)),
                   ('headstand', 'selfie_yoga', (36, 48)), ('pasta_closeup', 'selfie_pasta_closeup', (53, 50)), ('bed_reading', 'selfie_bed_reading', (52, 164)), ('mirror_selfie', 'selfie_mirror', (62, 44)), ('pillow', 'goodnight_pillow', (34, 56))]   # her weekday selfies (0.368.0)
        LINES = {'couch_intro': "My show's on. Bye forever.", 'couch_episode': 'This show is unhinged.', 'couch_climax': "The smart one is dead. I'm in mourning.", 'couch_credits': "It's over. I need the next one.",
                 'headstand': 'Headstand. 40 seconds. Tell no one.', 'pasta_closeup': 'Bring a fork.', 'bed_reading': "Bed's cold. Just saying.", 'mirror_selfie': 'Cosy level: maximum.', 'pillow': 'night night'}
        for key, pic, crop in WEEKDAY:
            line = LINES[key]   # her line as the life text sends it, then the photo
            await ev("(g.herThread ??= []).push({s: 'l', text: %s, night: g.nightsPlayed, day: g.day ?? g.nightsPlayed, clock: Math.floor(n.clock)}); 0" % repr(line))
            await go('dbgSelfie', key); await pg.wait_for_timeout(300)
            if key not in ('jersey', 'duvet'): await ev("g.herThread[g.herThread.length - 1].stay = true; 0")   # as the life text sends it: no 60 s
            await ev("n.phone = n.phone; 0")
            ph = await pg.evaluate("()=>{const h=(window.__lootnight.deskHits||[]).find(h=>h.act==='phone'); return h ? [(296 + (h.x + h.w / 2) * 2) * 1.5, (h.y + h.h / 2) * 3] : null}")
            if key == 'couch_intro':
                await pg.mouse.move(*ph); await pg.mouse.down(); await pg.mouse.up(); await pg.wait_for_timeout(500)
            await go('phApp', 'babe'); await pg.wait_for_timeout(500)
            await pg.mouse.move(1900, 1060); await shot(f'{key}_1_bubble_x3', clip={'x': 480, 'y': 330, 'width': 380, 'height': 740})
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
            await shot(f'{key}_2_open_x3', 600, clip={'x': 480, 'y': 140, 'width': 1180, 'height': 930})
            w = await pg.evaluate("()=>{const c=window.__lootnight.pk.photo(%s,0,{}).canvas; const d=c.getContext('2d').getImageData(362,66,180,240); return {w:180,h:240,d:Array.from(d.data)}}" % repr(await ev("n.photo.key")))
            same = (arr(w) == PIC(pic)).all()
            check(same if not REL else not same, f'{key}: the window shows the whole picture 1:1, not recoloured' if not REL else f'{key}: the window shows the code-drawn selfie (not the placeholder)')
            await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)
        check(not errs, 'no page errors ' + ' | '.join(errs))
        await b.close()
    print('FAIL' if fails else 'PASS', len(shots), 'shots')
asyncio.run(main())
