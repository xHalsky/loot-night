# STILLS (#527, the fakeouts; checks only that each picture is the one drawn): at x3 (1920 x 1080) in the playtest build.
#   A: the lean at the couch on A's night: A1 at a stage, the tell, the focus; A2 when she spots him; the built stage beside them.
#   B: the photo's bubble (B_preview, its own picture, painted whole) in her thread, then opened (B).
#   D: the tease's escalation as built (tease_stretch) and as D1; the kiss as built (blown_kiss) and as D2.
# test/shots/fakeouts/. Uses the dev state only (n.fake, n.visit.fakeout): the rules that set them are not this script's.
import asyncio, os, io, base64
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel','lean1','lean2','lean3'); n.phoneScript=[]; n.friendsLeft=0; n.apt.lastVisitEnd=1e9; n.dog.next=1e9; n.tease.left=0; n.tease.bedAt=1e9; g.timeScale=0.2; 0"
BASE = "Object.assign(n.visit, {stage:'in', checked:true, t:99, lean:false, from:'tv', kind:'tease', result:'', quip:null, chat:null, ask:undefined, tea:false, bed:false, esc:false, lapSit:false, fakeout:undefined}); n.monitor='game'; n.apt.activity='tv'; "
OUT = 'test/shots/fakeouts/'
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def png(u): return np.asarray(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA'))

async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await (await b.new_context(viewport={'width': 1920, 'height': 1080}, device_scale_factor=1)).new_page()
        errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:400]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 5'); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(800)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev(QUIET); await go('portal'); await pg.wait_for_timeout(1000); await ev(QUIET)
        check(await ev("g.screen === 'night' && !!n"), 'in a night (Saturday)')
        k = await pg.evaluate("()=>__lnScale().k"); check(k == 3, f'x{k}')
        her = await pg.evaluate("()=>{const r=document.getElementById('herArea').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]}")

        # --- D: the doorway ---
        for name, js, want in [('D0_escalation_built', "n.visit.esc=true; ", 'her_tease_stretch'), ('D1_peek', "n.visit.esc=true; n.visit.fakeout='peek'; ", 'her_fake_peek'),
                               ('D0_kiss_built', "n.visit.result='kissed'; ", 'her_blown_kiss'), ('D2_jump', "n.visit.result='kissed'; n.visit.fakeout='jump'; ", 'her_fake_jump')]:
            await ev("n.visit.stage='idle'; 0"); await pg.wait_for_timeout(150)
            await ev(BASE + js + "0"); await pg.wait_for_timeout(400)
            d = await pg.evaluate("()=>{const d=window.__lootnight.doorSprite(); return d && {id:d.id, x:d.x, y:d.y, clip:d.clip}}")
            check(bool(d) and d['id'] == want, f'{name}: the doorway draws {want} ({d})')
            await pg.screenshot(path=f'{OUT}{name}_x3.png', clip={'x': her[0], 'y': her[1], 'width': her[2], 'height': min(her[3], 620)})
        await ev("n.visit.stage='idle'; n.visit.kind='peek'; n.visit.fakeout=undefined; 0"); await pg.wait_for_timeout(300)
        # D played by the rules: a tease escalates (D1 by fakeOk), then the real mouse rests on her webcam (looking) until the kiss (D2)
        await pg.mouse.move(1900, 1060)
        await ev("g.tipsSeen.push('her_show'); g.timeScale=1; n.fake=undefined; g.fakes=[]; n.monitor='game'; " + BASE + "n.visit.t=0.3; 0")
        for _ in range(40):
            await pg.wait_for_timeout(100)
            if await ev("!!n.visit.esc"): break
        check(await ev("n.visit.fakeout === 'peek' && n.fake === 'D' && g.fakes.includes('D')"), 'D by the rules: the escalation is D1, spent for the save')
        await pg.wait_for_timeout(1200); await pg.screenshot(path=f'{OUT}D1_rules_x3.png', clip={'x': her[0], 'y': her[1], 'width': her[2], 'height': min(her[3], 620)})
        await pg.mouse.move(her[0] + her[2] / 2, her[1] + 300)
        for _ in range(80):
            await pg.wait_for_timeout(100)
            if await ev("n.visit.result === 'kissed'"): break
        check(await ev("n.visit.result === 'kissed' && n.visit.fakeout === 'jump'"), 'D by the rules: looked at, D2')
        await pg.wait_for_timeout(500); await pg.screenshot(path=f'{OUT}D2_rules_x3.png', clip={'x': her[0], 'y': her[1], 'width': her[2], 'height': min(her[3], 620)})
        await pg.mouse.move(1900, 1060); await ev("n.visit.stage='idle'; n.visit.kind='peek'; n.visit.fakeout=undefined; g.timeScale=0.2; 0"); await pg.wait_for_timeout(300)

        # --- B: the photo in her thread, then opened ---
        await ev("(g.herThread ??= []).push({s: 'l', text: 'Saved you a spot.', night: g.nightsPlayed, day: g.day ?? g.nightsPlayed, clock: Math.floor(n.clock)}); 0")
        await go('dbgSelfie', 'fake_couch'); await pg.wait_for_timeout(300); await ev("g.herThread[g.herThread.length - 1].stay = true; 0")
        ph = await pg.evaluate("()=>{const h=(window.__lootnight.deskHits||[]).find(h=>h.act==='phone'); return h ? [(296 + (h.x + h.w / 2) * 2) * 1.5, (h.y + h.h / 2) * 3] : null}")
        await pg.mouse.move(*ph); await pg.mouse.down(); await pg.mouse.up(); await pg.wait_for_timeout(500)
        await go('phApp', 'babe'); await pg.wait_for_timeout(600); await pg.mouse.move(1900, 1060); await pg.wait_for_timeout(300)
        await pg.screenshot(path=f'{OUT}B_bubble_x3.png', clip={'x': 480, 'y': 330, 'width': 380, 'height': 740})
        pv = np.asarray(Image.open('src/assets/scenes/placeholder/selfie_fake_couch_preview.png').convert('RGB'))
        shot = np.asarray(Image.open(f'{OUT}B_bubble_x3.png').convert('RGB'))[::3, ::3]
        found = any((shot[y + 27, x + 4:x + 70] == pv[27, 4:70]).all() and (shot[y + 10:y + 44, x + 37] == pv[10:44, 37]).all()
                    for y in range(0, shot.shape[0] - 54) for x in range(0, shot.shape[1] - 74))
        check(found, 'B: the bubble shows B_preview whole, 1:1')
        idx = await ev("g.herThread.length - 1")
        h = next((h for h in await pg.evaluate("()=>window.__lnPhone()") if h['act'] == 'photoOpen' and h['arg'] == str(idx)), None)
        check(h is not None, 'B: the bubble can be tapped')
        if h: await pg.mouse.click(h['x'], h['y']); await pg.wait_for_timeout(700)
        await pg.screenshot(path=f'{OUT}B_open_x3.png', clip={'x': 480, 'y': 140, 'width': 1180, 'height': 930})
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(300)

        # --- A: the lean at the couch (a fresh page, Tuesday, as test/leansprites.py) ---
        pg = await (await b.new_context(viewport={'width': 1920, 'height': 1080}, device_scale_factor=1)).new_page()
        pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:400]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 1'); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(800)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev(QUIET.replace('g.timeScale=0.2; ', '')); await go('portal'); await pg.wait_for_timeout(1000); await pg.mouse.move(900, 300)
        await ev("n.apt.moving=0; n.apt.calm=99; n.apt.calmHard=true; n.apt.lastVisitEnd=1e9; n.apt.activity='tv'; n.apt.room='living'; 0")
        door = None
        for yy in range(120 * k // 2, 420 * k // 2, 10 * k):
            for xx in range(60 * k // 2, 260 * k // 2, 10 * k):
                await pg.mouse.move(xx, yy); await pg.wait_for_timeout(10)
                if await pg.evaluate("()=>document.getElementById('herArea').style.cursor") == 'grab': door = (xx, yy); break
            if door: break
        check(door is not None, 'A: the door in the webcam')
        if door:
            await pg.mouse.move(*door); await pg.mouse.down(); await pg.wait_for_timeout(900)
            check(await ev("!!n.lean"), 'A: leaning in')
            await ev("g.timeScale = 0.001; n.lean.lookT = 99; n.lean.slit = 160; n.lean.t = 9; n.lean.drift = -1; 0")
            for name, fake, js, want in [('A0_stage1_built', False, "n.apt.t=55; n.apt.dur=60; n.lean.focus=false; n.lean.look='busy'; ", 'her_lean_couch_1'),
                                         ('A1_stage', True, "n.apt.t=30; n.apt.dur=60; n.lean.focus=false; n.lean.look='busy'; ", 'her_lean_fakea_1'),
                                         ('A1_tell', True, "n.lean.focus=false; n.lean.look='tell'; ", 'her_lean_fakea_1'),
                                         ('A1_focus', True, "n.lean.focus=true; n.lean.look='busy'; ", 'her_lean_fakea_focus'),
                                         ('A2_spotted', True, "n.lean.focus=false; n.lean.look='sees'; ", 'her_lean_fakea_spotted'),
                                         ('A0_spotted_built', False, "n.lean.focus=false; n.lean.look='sees'; ", 'her_lean_couch_spotted')]:
                await ev(f"n.fake = {repr('A') if fake else 'undefined'}; n.apt.activity='tv'; n.apt.moving=0; n.lean.u=0.62; n.lean.lookT = 99; " + js + "0")
                await pg.wait_for_timeout(400)
                hs = await ev("L.leanHer()")
                spr = np.asarray(Image.open(f'src/assets/her/placeholder/{want}.png').convert('RGBA'))
                check(bool(hs) and (hs['w'], hs['h']) == (spr.shape[1], spr.shape[0]), f'{name}: the lean draws {want} ({hs})')
                await pg.screenshot(path=f'{OUT}{name}_x3.png', clip={'x': 148 * 3, 'y': 0, 'width': 492 * 3, 'height': 1080})
                if hs:
                    cx, cy = 148 + hs['x'] + hs['w'] // 2, hs['y'] + hs['h'] // 2
                    x0, y0 = max(148, cx - 60), max(0, cy - 45)
                    await pg.screenshot(path=f'{OUT}{name}_close_x3.png', clip={'x': x0 * 3, 'y': y0 * 3, 'width': 120 * 3, 'height': 90 * 3})
            await pg.mouse.up()
        check(not errs, 'no page errors ' + ' | '.join(errs))
        await b.close()
    print('FAIL' if fails else 'PASS')
asyncio.run(main())
