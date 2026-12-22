# Her voice on the desk in Chrome (0.264.0; claude/loot-night-her-voice.md): her question types into her window with the typing blip and one
# murmur at the first letter, her pills and bar come with the last letter, the A2 blink on a question makes no blip of its own; her bubble
# types in and holds longer; the headset on is silent. Stills at x2 (and the typing, mid-line): test/shots/hervoice_*.png. Needs a build.
# The blip and the murmur overlapping on the same frame is an assumption this cannot hear: listen to it in Chrome.
import asyncio, io, os
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:400]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        async def until(js, ms=15000):
            for _ in range(ms // 50):
                if await ev(js): return True
                await pg.wait_for_timeout(50)
            return False
        async def panel(name):
            s = Image.open(io.BytesIO(await pg.screenshot(clip={'x': 0, 'y': 0, 'width': 296, 'height': 720}))).convert('RGB')
            one = s.resize((148, 360), Image.NEAREST)
            one.resize((296, 720), Image.NEAREST).save(f'test/shots/hervoice_{name}_x2.png')
        log = lambda: ev("L.audio.soundLog(true)")
        await pg.add_init_script('window.__lnDay = 3'); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(700)
        await pg.mouse.click(640, 360)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','caught','cuddle'); n.phoneScript=[]; n.friendsLeft=0; n.dog.nextAt=1e9; n.turn=null; 0")
        await go('portal'); await pg.wait_for_timeout(600)
        st = await ev("L.audio.soundStatus()")
        check(st['loaded'] == st['files'] and not st['failed'], f"every sound file decodes ({st['files']}), her_ask included")
        check(await ev("L.audio.bufferInfo('her_ask') && L.audio.bufferInfo('her_ask').length > 0"), 'her_ask is loaded (three murmurs)')
        async def aside(headset=False):
            await ev(f"n.visit.stage='idle'; n.lastVisitKind=''; n.quips=0; n.headset={'true' if headset else 'false'}; n.monitor='excel'; n.apt.lastVisitEnd=n.threat; g.timeScale=4; 0")
            await log(); await go('dbgVisit', 'peek'); await ev("n.visit.lean=false; n.visit.fake=false; 0")   # (the log from here: her roll may ask by itself before our own call)
            await until("n.visit.stage==='in' && n.visit.checked")
            await ev("g.timeScale=1; 0")
            await ev("if (n.visit.result==='pass') { L.asides.start('peek'); } 0")
            return await until("n.visit.result==='quip'", 3000)
        # --- a question with the headset off ---
        check(await aside(), 'a believed peek: she asks')
        await pg.wait_for_timeout(150)
        w = await ev("L.herView().win"); full = await ev("n.herTy.line")
        check(len(w['line']) <= len(full) and (len(w['line']) == len(full) or not w.get('pills')), f"{len(w['line'])} of {len(full)} letters in, no pills until the last (a short line may already be done)")
        hs = await log()
        check(hs.count('her_ask') == 1, f"one murmur at the first letter ({hs.count('her_ask')})")
        blips = hs.count('dlg_blip'); check(blips >= 3, f'the typing blips ({blips} in the first 0.25 s)')
        await until("L.herView().win.pills && L.herView().win.pills.length === 3", 4000)
        await log(); await pg.wait_for_timeout(700)
        hs = await log()
        check(hs.count('her_ask') == 0 and hs.count('dlg_blip') == 0, 'when the pills come up: no second murmur and no blip (the A2 blink has its own, silent, cue here)')
        w = await ev("L.herView().win")
        check(w['line'] == full and len(w['pills']) == 3, 'the whole line and three pills')
        await panel('typed')
        t0 = await ev("n.visit.quip.t"); await pg.wait_for_timeout(1000); t1 = await ev("n.visit.quip.t")
        check(0.7 < t0 - t1 < 1.3, f'her bar drains once typed ({t0 - t1:.2f} s in 1 s)')
        await ev("L.asides.answer(0); 0"); await pg.wait_for_timeout(2500)
        # --- the headset on: silent ---
        check(await aside(True), 'with the headset on she still asks')
        await pg.wait_for_timeout(400)
        hs = await log()
        check(hs.count('her_ask') == 0 and hs.count('dlg_blip') == 0, 'headset on: no murmur, no blip')
        check((await ev("L.herView().win"))['line'] == '"...?"', '...and "...?" in her window')
        await pg.keyboard.press('h'); await pg.wait_for_timeout(300)
        for _ in range(20):   # the sweep (#505): her window redraws a beat after the key
            w = await ev("L.herView().win")
            if w and w.get('pills'): break
            await pg.wait_for_timeout(50)
        hs = await log()
        check(hs.count('her_ask') == 0 and w['line'].startswith('"') and len(w.get('pills') or []) == 3, f'H takes it off: the line whole, her pills, no murmur ({hs.count("her_ask")}, {w})')
        await ev("n.visit.quip && L.asides.answer(0); 0"); await pg.wait_for_timeout(2500)
        # --- the towel, a long line: caught mid-typing for the still ---
        await ev("n.visit.stage='idle'; n.headset=false; n.herAsk={kind:'towel', t:10, max:10}; n.herTy={line:'\"I forgot my towel. Bring me one?\"', t:0}; 0"); await log()
        await pg.wait_for_timeout(520)
        w = await ev("L.herView().win")
        check(0 < (w.get('typed') or 0) < 34 and not w.get('pills'), f"the towel mid-typing: {w.get('typed')} of 34 letters, no pill")
        await panel('typing'); await pg.wait_for_timeout(1000)
        w = await ev("L.herView().win"); check(len(w['line']) == 34 and len(w['pills']) == 1, 'the towel typed: the whole line and its pill')
        await panel('typed_towel'); await ev("n.herAsk=null; 0")
        # --- her bubble: types in, blips, holds ---
        await ev("n.visit.stage='idle'; n.headset=false; n.say=[{text:'I forgot my towel. Bring me one?', t:4.4, max:4.4}]; 0"); await log()
        await pg.wait_for_timeout(300)
        hs = await log(); typed = await ev("L.herView().say && L.herView().say.typed")
        check(hs.count('dlg_blip') >= 3 and typed is not None and 0 < typed < 32, f"her bubble types in with the blip ({hs.count('dlg_blip')} blips, {typed} letters at 0.3 s)")
        await panel('bubble')
        check(await ev("n.say.length") == 1, 'it holds')
        check(not errs, 'errors: ' + ('none' if not errs else errs[0]))
        await b.close()
    print('\nall ok' if not fails else f'\n{len(fails)} FAILED'); raise SystemExit(1 if fails else 0)
asyncio.run(main())
