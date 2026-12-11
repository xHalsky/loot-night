# One dialogue system on the desk (claude/loot-night-dialogue.md §6): the mock stills before anything is wired. Real state for each
# moment; her panel redrawn with no dialogue in the band, the dialogue window (the lean-in's, herask.js askWin) drawn with the
# moment's content and the longest line and answers of its pool. test/shots/dialogue/*_x2.png and *_x3.png, and fit.json. Needs a build.
import asyncio, io, json, base64
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
P = json.load(open('/tmp/pools2.json'))
# her panel without dialogue: a window with her line or pills goes from the band (spec §3); the ASLEEP meter stays
MOCK = """(([line, names, extra]) => { const L=window.__lootnight, hv=L.herView(), w=hv.win, st={...hv};
  let win = null;
  if (w && (w.pills || w.line && /"/.test(w.line))) { win = {...w, ...extra}; win.label = (win.label || "").replace(/\s*\d+\/\d+$/, ""); if (line) win.line = line; if (names && win.pills) win.pills = win.pills.map((p,k)=>({...p, name: names[k] ?? p.name})); delete st.win; st.say = undefined; }
  const r=L.pk.her(document.getElementById('doorCanvas'), st, performance.now()/1000);
  const out={her:r.canvas.toDataURL(), win};
  if (win) out.ask = L.pk.herAsk({win}, performance.now()/1000).canvas.toDataURL();
  return out; })"""
async def main():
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
        await pg.add_init_script('window.__lnDay = 5'); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(800)
        await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose')
        await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','caught','cuddle','quip'); n.phoneScript=[]; n.friendsLeft=0; n.dog.nextAt=1e9; n.dog.next=1e9; n.turn=null; n.tease.left=0; n.tease.bedAt=1e9; n.apt.lastVisitEnd=1e9; 0")
        await go('portal'); await pg.wait_for_timeout(1500)
        wrap = lambda s: ev(f"L.pk.herWrap ? L.pk.herWrap({json.dumps(s)}, 212).length : -1")
        # the fit: every question at the window's wrap (236 - 24)
        fit = {}
        for k, qs in P.items():
            fit[k] = []
            for x in qs: fit[k].append([x['q'], await ev(f"L.pk.herWrap({json.dumps(x['q'])}, 212).length")])
        longq = {k: max(v, key=lambda r: (r[1], len(r[0])))[0] for k, v in fit.items()}
        longa = {k: max(P[k], key=lambda x: max(len(a) for a in x['a']))['a'] for k in P}
        async def shot(name, line=None, names=None, extra=None):
            await pg.wait_for_timeout(400)
            r = await pg.evaluate(MOCK, [line, names, extra or {}])
            full = Image.open(io.BytesIO(await pg.screenshot())).convert('RGB').resize((640, 360), Image.NEAREST)
            her = Image.open(io.BytesIO(base64.b64decode(r['her'].split(',')[1]))).convert('RGBA'); full.paste(her, (0, 0), her)
            if r.get('ask'):
                a = Image.open(io.BytesIO(base64.b64decode(r['ask'].split(',')[1]))).convert('RGBA'); full.paste(a, (0, 0), a)
            for k in (2, 3): full.resize((640 * k, 360 * k), Image.NEAREST).save(f'test/shots/dialogue/{name}_x{k}.png')
            print('still', name, (r.get('win') or {}).get('label'))
        async def visit(kind, set_js):
            await ev("n.visit.stage='idle'; n.visit.result=''; n.visit.chat=null; n.visit.quip=null; n.herAsk=null; n.herTy=null; n.headset=false; n.monitor='excel'; n.apt.asleep=false; g.timeScale=4; 0")
            await go('dbgVisit', kind); await ev("n.visit.lean=false; n.visit.fake=false; 0")
            await until("n.visit.stage==='in' && n.visit.checked")
            await ev("g.timeScale=0.0001; " + set_js + "; n.herTy=null; n.say=[]; 0")
        await visit('chat', "n.visit.result='chat'; n.visit.chat.t=4")
        await shot('1_chat', longq['chat'], longa['chat'])
        await visit('peek', "L.asides.start('peek'); n.visit.quip.t=2.6")
        await shot('2_aside', longq['asides'], longa['asides'])
        await ev("n.visit.stage='idle'; n.headset=false; 0"); await go('dbgVisit', 'tease'); await until("n.visit.kind==='tease'", 3000)
        await ev("n.visit.stage='in'; n.visit.t=20; n.visit.result=''; n.visit.checked=true; n.visit.bed=true; n.visit.from='night'; n.visit.looked=1.2; g.timeScale=0.0001; n.say=[]; 0")
        await shot('3_come_to_bed', extra={'right': None})
        await visit('chat', "n.visit.lapSit=true; n.visit.result='lap'; n.visit.chat.order=[0]; n.visit.chat.asked=0; n.visit.chat.t=8; n.lapSay=null; n.lapMouse=0; n.monitor='rpg'; n.switching=null")
        await shot('4_lap_sit', longq['lap'], longa['lap'])
        # the tallest case (dialogue.md 2b): three answers, each with its second line
        await shot('4b_lap_sit_tall', longq['lap'], longa['lap'], {'pills': [{'name': a, 'cost': c, 'act': 'lapSitAnswer', 'arg': str(k), 'tip': ''} for k, (a, c) in enumerate(zip(longa['lap'], ['a promise', 'ends the night', 'she stays a bit']))]})
        await visit('chat', "n.visit.result='chat'; n.visit.chat.t=3; n.headset=true")
        await shot('5_headset')
        # the band with no dialogue: quiet, she's walking, asleep
        await ev("n.visit.stage='idle'; n.visit.result=''; n.visit.chat=null; n.headset=false; n.monitor='excel'; g.timeScale=1; 0"); await pg.wait_for_timeout(2500)
        await ev("g.timeScale=0.0001; 0"); await shot('6_band_quiet')
        await ev("g.timeScale=1; 0"); await go('dbgVisit', 'peek'); await until("n.visit.stage==='far'", 4000); await ev("g.timeScale=0.0001; n.visit.t=9; 0")
        await shot('7_band_walking')
        await ev("n.visit.stage='idle'; n.apt.asleep=true; n.apt.wake=35; n.apt.activity='sleep'; 0"); await shot('8_band_asleep')
        json.dump({'fit': fit, 'longest_q': longq, 'longest_a': longa}, open('test/shots/dialogue/fit.json', 'w'), indent=1)
        print('over 3 lines at 212:', [(k, s, n) for k, v in fit.items() for s, n in v if n > 3])
        print('ERRORS', errs)
        await b.close()
asyncio.run(main())
