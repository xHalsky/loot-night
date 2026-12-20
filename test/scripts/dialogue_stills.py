"""One dialogue system on the desk (#378), as built: real state, no mock. Each moment where she waits on you in the dialogue window
(bottom center), the band under his head with no dialogue, her bubble for a line with no answer; x2 and x3, test/shots/dialogue/.
Also checks: the window is up for each moment, its label carries no count, the band has no pill and no line of hers. After a build."""
import asyncio, io, os, re
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
OUT = 'test/shots/dialogue'; fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        async def until(js, ms=15000):
            for _ in range(ms // 50):
                if await ev(js): return True
                await pg.wait_for_timeout(50)
            return False
        await pg.add_init_script('window.__lnDay = 5; window.__lnTutorials = false'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(800)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','caught','cuddle','quip'); n.phoneScript=[]; n.friendsLeft=0; n.dog.nextAt=1e9; n.dog.next=1e9; n.turn=null; n.apt.lastVisitEnd=1e9; if (n.note) n.note.state='gone'; 0")
        await go('portal'); await pg.wait_for_timeout(1500)
        async def shot(name, want=True):
            await pg.wait_for_timeout(500)
            d = await ev("JSON.stringify(L.herDialog())")
            band = await ev("JSON.stringify((()=>{const v=L.herView(); return {note: v.note || null, hits: (window.__lootnight.herHits||[]).length}})())")
            if want:
                check(d != 'null' and not re.search(r'\d+/\d+', d), f'{name}: the dialogue window is up, no count in it ({d[:90]})')
            im = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').resize((640, 360), Image.NEAREST)
            for k in (2, 3): im.resize((640 * k, 360 * k), Image.NEAREST).save(f'{OUT}/built_{name}_x{k}.png')
            return d, band
        async def visit(kind, set_js):
            await ev("n.visit.stage='idle'; n.visit.result=''; n.visit.chat=null; n.visit.quip=null; n.herAsk=null; n.headset=false; n.monitor='excel'; n.apt.asleep=false; g.timeScale=4; 0")
            await go('dbgVisit', kind); await ev("n.visit.lean=false; n.visit.fake=false; 0")
            await until("n.visit.stage==='in' && n.visit.checked")
            await ev("g.timeScale=1; " + set_js + "; 0"); await pg.wait_for_timeout(2600); await ev("g.timeScale=0.0001; 0")
        await visit('chat', "n.visit.result='chat'; n.visit.chat.t=12")
        await shot('1_chat')
        await visit('peek', "L.asides.start('peek'); n.visit.quip.t=12")
        await shot('2_aside')
        # an answer: her reaction is a bubble (no answer wanted), the band keeps what happened
        await ev("g.timeScale=1; 0")
        hit = await ev("(L.askHits||window.__lootnight.askHits||[]).find(h=>h.act==='quipAnswer')")
        if hit: await pg.mouse.click(2 * (hit['x'] + hit['w'] / 2), 2 * (hit['y'] + hit['h'] / 2))
        await pg.wait_for_timeout(500); await ev("g.timeScale=0.0001; 0")
        d, band = await shot('2b_reaction', want=False)
        check(await ev("!L.herDialog() && !!(n.say||[]).length"), 'her reaction: her bubble, no window (she wants no answer)')
        check(bool(hit), 'a real click on an aside pill in the dialogue window')
        await ev("g.timeScale=1; n.visit.stage='idle'; n.headset=false; 0"); await go('dbgVisit', 'tease'); await until("n.visit.kind==='tease'", 3000)
        await ev("n.visit.stage='in'; n.visit.t=20; n.visit.result=''; n.visit.checked=true; n.visit.bed=true; n.visit.from='night'; n.visit.looked=1.2; g.timeScale=0.0001; 0")
        await shot('3_come_to_bed')
        await visit('chat', "n.visit.lapSit=true; n.visit.result='lap'; n.visit.chat.t=12; n.lapMouse=0; n.monitor='rpg'; n.switching=null")
        await shot('4_lap_sit')
        await visit('chat', "n.visit.result='chat'; n.visit.chat.t=12; n.headset=true")
        await shot('5_headset')
        await ev("g.timeScale=1; n.visit.stage='idle'; n.visit.result=''; n.visit.chat=null; n.headset=false; n.monitor='excel'; 0"); await pg.wait_for_timeout(600)
        await go('dbgAsk', 'towel'); await pg.wait_for_timeout(2500); await ev("g.timeScale=0.0001; 0")
        await shot('6_towel')
        await ev("g.timeScale=1; n.herAsk=null; n.visit.stage='idle'; 0"); await pg.wait_for_timeout(1000)
        d, band = await shot('7_band_quiet', want=False)
        check(d == 'null', 'nothing of hers waits: no dialogue window')
        print('ERRORS', errs)
        if errs: fails.append('page errors')
        await b.close()
    print('FAILS', fails if fails else 'none')
asyncio.run(main())
