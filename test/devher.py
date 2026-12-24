# The dev panel's Real life tab (#543) in Chrome at x2: every button of hers by a real click, on a Monday and a Saturday (`mon`, `sat`: one
# only): the moment it names is on, with its own picture; she stays where the panel puts her; the armed lean; the photos open; nothing is
# spent for the save. A sheet of every one: test/shots/devher/.
import asyncio, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'scripts'))
from ecl_common import *
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright
OUT = 'test/shots/devher'; fails = []; K = 2
DAYS = [(n, d) for n, d in (('mon', 0), ('sat', 5)) if not sys.argv[1:] or n in sys.argv[1:]]
# id: (what must become true, her doorway sprite then: None = any or none)
V = {'pass': ("v.result==='pass'", None), 'forgiven': ("v.result==='forgiven'", 'her_stand_pout'), 'caught1': ("v.result==='caught' && n.catches===1", None), 'caught2': ("v.result==='caught' && n.catches===2", None),
     'caught3': ("v.result==='caught' && n.catches===3", None), 'soon': ("v.cause==='soon' && v.result==='pass'", None), 'full': ("v.cause==='full' && v.result==='pass'", None), 'spotted': ("v.cause==='spotted' && v.stage==='in'", None),
     'woke': ("v.woke && v.stage==='in'", None), 'look': ("v.result==='look'", 'her_tease_lean'), 'fake': ("v.stage==='passing'", None),
     'quip:peek': ("v.quip && v.quip.ctx==='peek'", 'her_ask'), 'quip:idle': ("v.quip && v.quip.ctx==='idle'", 'her_suspicious'), 'quip:seal': ("v.quip && v.quip.ctx==='seal'", 'her_suspicious'),
     'night': ("v.stage==='in' && v.kind==='night'", 'her_come_to_bed'), 'chat': ("v.result==='chat'", 'her_ask'), 'lapsit': ("v.result==='lap'", None), 'leanin': ("!!n.lap", None),
     'snack': ("v.result==='offer' && !v.tea", 'her_plate'), 'cans': ("v.result==='snackFail'", None), 'tea': ("v.result==='offer' && v.tea", 'her_tea'), 'cuddle': ("v.result==='ask'", 'her_ask'),
     'towel': ("v.ask==='towel' && v.stage==='in'", 'her_towel'), 'wine': ("v.ask==='wine' && v.stage==='in'", 'her_towel'), 'tease': ("v.stage==='in' && v.kind==='tease'", 'her_tease_lean'),
     'tease2': ("v.stage==='in' && v.esc", 'her_tease_stretch'), 'fakeD': ("v.stage==='in' && v.fakeout==='peek'", 'her_fake_peek'), 'bed': ("v.stage==='in' && v.bed", 'her_come_to_bed'), 'beat': ("n.beat && n.beat.s==='on'", 'her_eclipse_call')}
HERS = ('tv', 'fakeA', 'yoga', 'tea', 'mask', 'mirror', 'bath', 'phone', 'read')
MON_OFF = {'cans'}   # no cans before Tuesday: she brings the plate
def check(ok, what):
    if not ok: fails.append(what); print('FAIL ' + what)
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for name, day in DAYS:
            P = await boot(b, K, day=day, prefs="{music: false, tutorial: {off: true, seen: {}, shows: {}}}"); ev = P.ev; pg = P.pg; tiles = []
            await pg.set_viewport_size({'width': 640 * K + 460, 'height': 360 * K}); await P.wait(300)
            fr = await pg.evaluate("()=>{const r=document.getElementById('herArea').getBoundingClientRect(); return [r.left,r.top]}"); ox = fr[0]
            async def until(js, ms=5000):
                for _ in range(ms // 40):
                    if await ev(f"(()=>{{const v=n.visit; return !!({js})}})()"): return True
                    await P.wait(40)
                return False
            async def click(act, arg=''):
                sel = f'#debug [data-act="{act}"][data-arg="{arg}"]'; await pg.locator(sel).first.click()
            async def tile(label):
                im = (await P.shot()); x0 = int(round(gx)); im = im.crop((x0, int(gy), x0 + 1280, int(gy) + 720)).resize((640, 360), 0); tiles.append((label, im))
            keep = "g.heroes.forEach(h=>{h.hp=L.maxHp(h); h.downed=false}); n.mood=20; n.tired=0; n.clock=Math.min(n.clock, 21*60); g.paused=false; 0"
            await ev("g.realLifeOff=false; g.debug=true; n.dog.next=1e9; n.phoneScript=[]; 0"); await P.wait(300)
            await click('dbgTab', 'life'); await click('dbgSide'); await P.wait(300)
            r = await pg.evaluate("()=>{const c=[...document.querySelectorAll('canvas')].map(c=>c.getBoundingClientRect()).filter(r=>Math.round(r.width)>=1270)[0]; return c?[c.left,c.top]:[0,0]}"); gx, gy = r
            spent = await ev("JSON.stringify([g.fakes||[], g.photosSent||[]])")
            for vid, (want, sprite) in V.items():
                if vid in MON_OFF and day == 0: continue
                await ev(keep); await ev("n.relic=undefined; g.goodwill=50; 0"); await click('dbgHerVisit', vid)
                ok = await until(want); check(ok, f'{name} {vid}: {want}' + ('' if ok else ' ' + str(await ev("JSON.stringify([n.visit, n.monitor, n.turn&&n.turn.stage, n.location, n.phase, n.beat])"))[:500]))
                if sprite: check(await until(f"L.doorSprite() && L.doorSprite().id==='{sprite}'", 1500), f'{name} {vid}: her picture is {sprite}, got {await ev("L.doorSprite() && L.doorSprite().id")}')
                await P.wait(350); await tile(vid)
            await click('dbgHerVisit', 'caught1'); await until(V['caught1'][0]); await P.wait(300); check(await pg.evaluate("()=>__lnCaught().t >= 0"), f'{name}: Caught 1 after Caught 3 shows her again')
            await click('dbgHerVisit', 'snack'); await P.wait(200); check(await pg.evaluate("()=>__lnCaught().t < 0"), f'{name}: the next button takes the caught picture away')
            await ev("n.beat=undefined; n.relic=undefined; 0"); await click('dbgHerVisit', 'fake'); await ev("n.visit.t=0; 0"); await P.wait(1200)
            for aid, stages in await ev("[...document.querySelectorAll('#debug [data-act=dbgHerAct]')].map(e=>e.dataset.arg).reduce((m,x)=>{const [a,i]=x.split(':'); const e=m.find(q=>q[0]===a); e?e[1].push(+i):m.push([a,[+i]]); return m}, [])"):
                for i in stages:
                    await ev(keep); await click('dbgHerAct', f'{aid}:{i}'); await P.wait(250)
                    got = await ev("[n.apt.activity, n.apt.asleep, n.apt.t, n.fake||'']"); await P.wait(700)
                    check(await ev("n.visit.stage==='idle' && n.apt.t") == got[2], f'{name} {aid} {i}: she stays there'); check((got[3] == 'A') == (aid == 'fakeA'), f'{name} {aid}: the fakeout only on its button')
                    await ev("n.peeking=true; 0"); await until("!!n.lean"); await ev(f"n.lean.u=(L.leanSpot()||{{u: 0.75}}).u; n.lean.lookT=99; n.lean.t=9; 0"); await P.wait(500)
                    if aid in HERS: check(await ev("!!L.leanHer()"), f'{name} {aid} {i}: she is in the lean')
                    if aid == 'sleep': check(await ev('L.leanSeen()') > 1500, f'{name} asleep: she is in the lean')
                    await tile(f'{aid} {i}'); await ev("n.peeking=false; 0"); await P.wait(250)
            for arm, want in (('tell', "n.lean && n.lean.look!=='busy'"), ('spot', "n.visit.cause==='spotted' && n.visit.stage!=='idle'")):
                await ev(keep); await click('dbgHerAct', 'yoga:1'); await click('dbgHerArm', arm); await ev("n.peeking=true; 0"); await until("!!n.lean"); await ev("n.lean.u=L.leanSpot().u; 0"); check(await until(want, 9000), f'{name}: the armed lean, {arm}'); await tile('lean ' + arm); await ev("n.peeking=false; 0"); await P.wait(300)
            await ev("n.visit.stage='idle'; 0"); await P.wait(200)
            for pid in await ev("[...document.querySelectorAll('#debug [data-act=dbgHerPhoto]')].map(e=>e.dataset.arg).filter(x=>x!=='all')"):
                await ev(keep); await click('dbgHerPhoto', pid); await P.wait(500)
                i = await ev("g.herThread.map(l=>l.s).lastIndexOf('photo')"); check(str(await ev(f"g.herThread[{i}].text")).startswith(pid) and await ev("n.phApp==='babe' && n.preMenu==='phone'"), f'{name} photo {pid}: sent, her chat is up'); await tile('chat ' + pid)
                await P.go('photoOpen', str(i)); await P.wait(300); check(await ev("!!n.photo"), f'{name} photo {pid}: opens'); await tile('photo ' + pid); await P.go('photoClose')
            n0 = await ev("g.herThread.filter(l=>l.s==='photo').length"); await click('dbgHerPhoto', 'all'); await P.wait(200); check(await ev("g.herThread.filter(l=>l.s==='photo').length") - n0 >= 8, f'{name}: all the photos at once')
            for tid in ('night', 'nightRed', 'life', 'bedtime'):
                await ev("n.preMenu=null; n.interrupts=[]; 0"); c0 = await ev("JSON.stringify(g.herThread)"); await click('dbgHerText', tid); await P.wait(400)
                check(await ev("JSON.stringify(g.herThread)") != c0 or await ev("n.interrupts.length>0"), f'{name} text {tid}'); await tile('text ' + tid)
            await ev("n.interrupts=[]; n.preMenu=null; 0"); await click('dbgHerNote', '3'); await P.wait(200); check(await ev("n.note && n.note.state==='stuck'"), f'{name}: a note'); await tile('note')
            check(await ev("JSON.stringify([g.fakes||[], g.photosSent||[]])") == spent, f'{name}: nothing spent for the save')
            for m in ('green', 'yellow', 'red', 'unplugged'):
                await click('dbgHerMorning', m); await P.wait(900)
                if m == 'unplugged':   # the real one: her picture, a click, the blackout, then the night's end
                    check((await pg.evaluate('()=>__lnCaught()'))['pic'] == 'unplugged_cord', f'{name} unplugged: her picture first'); await P.wait(400); await tile('plug'); await pg.mouse.click(gx + 640, gy + 360); await P.wait(1500); await tile('plug, the dark'); await P.wait(3000)
                check(await ev("g.screen") != 'night', f'{name} morning {m}: {await ev("g.screen")}'); await tile('morning ' + m)
                await ev("0"); await P.go('dbgDay', str(day)); await P.wait(500); await P.go('dbgSkipLaunch'); await P.wait(700); await ev(QUIET); await ev("g.realLifeOff=false; 0")
            check(not P.errs, f'{name}: no page errors {P.errs[:2]}')
            W = 5; H = -(-len(tiles) // W); sh = Image.new('RGB', (W * 648, H * 384), (30, 28, 36)); d = ImageDraw.Draw(sh)
            for i, (lab, im) in enumerate(tiles): x, y = i % W * 648, i // W * 384; sh.paste(im, (x + 4, y + 20)); d.text((x + 6, y + 4), lab, fill=(240, 220, 160))
            sh.save(f'{OUT}/sheet_{name}.png'); (await P.shot()).save(f'{OUT}/panel_{name}.png'); print(name, len(tiles), 'moments'); await pg.close()
        await b.close()
    print('FAILED' if fails else 'PASS'); raise SystemExit(bool(fails))
asyncio.run(main())
