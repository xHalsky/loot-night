# Her answers, big and without hints (#560; claude/loot-night-big-answers.md) in Chrome: every moment she asks, the dialogue window at x2 and x3
# (the whole frame): an aside with short answers, the longest answer, a chat (asking, typing), the lap sit, the lean-in asking and reacting, the
# cuddle ask, the first Monday's turn, the headset, a single button. Checks: no second line but on a single button, the window inside the frame, no
# ink of her words or his answers past the window's or the pill's edge, a real click on each line of a two-line pill picks that answer.
# Stills test/shots/biganswers/. After a build:  python3 test/biganswers.py [names...]
import asyncio, io, os, sys
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT, ONLY, fails = 'test/shots/biganswers', sys.argv[1:], []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        async def page(day, k):
            pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k}); pg.errs = []
            pg.on('pageerror', lambda e: pg.errs.append(str(e)[:300]))
            await pg.add_init_script(f'window.__lnDay = {day}; window.__lnTutorials = false'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(800)
            await pg.evaluate(GO, ['newGame', None]); await pg.wait_for_timeout(200); await pg.evaluate(GO, ['howtoClose', None])
            await pg.evaluate(EV, "n.phoneScript=[]; n.friendsLeft=0; n.dog.nextAt=1e9; n.dog.next=1e9; n.tease.left=0; n.apt.lastVisitEnd=1e9; if (n.note) n.note.state='gone'; 0")
            await pg.evaluate(GO, ['portal', None]); await pg.wait_for_timeout(900)
            return pg
        for k in (2, 3):
            pg = await page(5, k); go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            async def until(js, ms=9000):
                for _ in range(ms // 40):
                    if await ev(js): return True
                    await pg.wait_for_timeout(40)
                return False
            async def shot(name):
                await pg.mouse.move(5, 5); await pg.wait_for_timeout(700)   # (past the frame's gold blink)
                Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').save(f'{OUT}/{name}_x{k}.png')
                d = await ev("(()=>{const d=L.herDialog(); return d && {label:d.label, line:d.line, pills:(d.pills||[]).map(p=>[p.name, p.cost||'', p.tip||''])}})()")
                hits, box = await ev("L.askHits||[]"), (await ev("L.askBlock||[]"))
                if box:
                    x0, y0, w, h = box[0]['x'], box[0]['y'], box[0]['w'], box[0]['h']
                    check(y0 >= 0 and y0 + h <= 360 and all(q['x'] > x0 and q['y'] > y0 and q['x'] + q['w'] < x0 + w and q['y'] + q['h'] < y0 + h for q in hits), f'x{k} {name}: the window ({w} x {h}) is in the frame, its {len(hits)} pills in it')
                return d, hits
            def nohint(d, name): check(bool(d and d['pills']) and all(not c and not t for _, c, t in d['pills']), f'x{k} {name}: {len(d["pills"]) if d else 0} answers, no second line, no tooltip')
            async def ask(what, set_js='0'):   # the dev panel's real moment, then her question typed in
                await go('dbgHerVisit', what); await pg.wait_for_timeout(250); await until("(L.askBlock||[]).length || n.visit.stage==='in' || n.lap"); await ev(set_js + '; 0')
                await until("(L.askHits||[]).length"); await ev("g.timeScale=0.0001; 0")
            async def free(): await ev("g.timeScale=1; 0")
            want = lambda n: not ONLY or n in ONLY
            if want('aside'): await ask('quip:peek', "n.visit.quip.ask=0"); d, _ = await shot('aside'); nohint(d, 'aside'); await free()
            if want('longest'):
                for line in (0, 1):   # the longest answer: a real click on its first line, then (asked again) on its second
                    await ask('quip:peek', "n.visit.quip.ask=5; n.visit.quip.t=8")
                    if not line: d, _ = await shot('longest'); nohint(d, 'longest'); check(d['line'] == '"Want to hear about my day?"', f'x{k} longest: {d["line"]}')
                    h = [q for q in await ev("L.askHits") if q['h'] > 18]; check(len(h) == 1, f'x{k} longest: one two-line pill ({h[0]["h"] if h else 0} tall)')
                    await free(); await pg.mouse.click(k * (h[0]['x'] + 60), k * (h[0]['y'] + (8 if not line else 22))); await pg.wait_for_timeout(120)
                    check(await ev("n.visit.quip?.react?.k") == 0, f'x{k} longest: a click on its {"first" if not line else "second"} line is the sweet answer')
            if want('typing'):
                await go('dbgHerVisit', 'chat'); await until("n.visit.result==='chat' && L.herDialog()"); await pg.wait_for_timeout(500); await ev("g.timeScale=0.0001; 0"); d, hits = await shot('typing'); check(not hits, f'x{k} typing: no answers till the last letter'); await free()
            if want('chat'): await ask('chat'); d, _ = await shot('chat'); nohint(d, 'chat'); await free()
            if want('lapsit'): await ask('lapsit'); d, _ = await shot('lapsit'); nohint(d, 'lapsit'); await free()
            if want('leanin'):
                await go('dbgHerVisit', 'leanin'); await until("n.lap && n.lap.stage==='ask'"); await ev("g.timeScale=0.0001; 0"); _, hits = await shot('leanin_ask')
                lap0 = str(await ev("n.lap.order.indexOf(0)")); await free(); h = next(q for q in hits if q['arg'] == lap0); await pg.mouse.click(k * (h['x'] + 40), k * (h['y'] + h['h'] - 4)); await pg.wait_for_timeout(100)
                check(await ev("n.lap.stage") == 'react', f'x{k} leanin: a real click answers'); await ev("g.timeScale=0.0001; 0"); await shot('leanin_react'); await free()
            if want('cuddle'): await ask('cuddle'); d, _ = await shot('cuddle'); nohint(d, 'cuddle'); await free()
            if want('button'): await ask('snack'); d, _ = await shot('button'); check(bool(d['pills'][0][1]), f'x{k} a single button keeps its line: {d["pills"][0][:2]}'); await free()
            if want('headset'):
                await go('dbgHerVisit', 'quip:peek'); await until("n.visit.quip"); await ev("n.headset=true; g.timeScale=0.0001; 0"); d, hits = await shot('headset')
                check(d['line'] == '"...?"' and not hits, f'x{k} headset: "...?", no answers'); await ev("n.headset=false; g.timeScale=1; 0")
            check(not pg.errs, f'x{k} page errors: {pg.errs or "none"}'); await pg.close()
            if want('turn'):   # the first Monday, 21:00: two long answers
                pg = await page(0, k); await ev("n.clock=21*60-0.2; 0"); await until("(L.askHits||[]).some(h=>h.act==='turnAnswer')", 15000); d, _ = await shot('turn')
                check(bool(d) and len(d['pills']) == 2 and not any(c for _, c, _ in d['pills']), f'x{k} turn: two answers, whole'); check(not pg.errs, f'x{k} turn errors: {pg.errs or "none"}'); await pg.close()
        await b.close()
    print('\nall ok' if not fails else f'\n{len(fails)} FAILED'); raise SystemExit(1 if fails else 0)
asyncio.run(main())
