# The night's end and the morning, one question each (#643, claude/loot-night-night-end.md) in Chrome (Firefox: tools/firefox/run.py) at x2 and x3. Every ending played by the rules: the three bed rungs, Monday's bedtime, Coming babe, her Mood red, out cold,
# dawn, unplugged, Sunday with the locked star, the first Sunday into the cliffhanger; 0 to 3 stars; a run going or not; a full bag with a chest waiting; the Reliquary first. What stands behind the window, no black frame out of the bed scene (by itself
# and at Esc), her face clear of the window and the photos, the two taps logged on every ending, the keys and the held key. Stills and a sheet: test/shots/nightend/. After `npm run build`: python3 test/nightend.py [2 3] [release <its html>] [--only=dawn,red]
import asyncio, io, os, re, sys
from playwright.async_api import async_playwright
from PIL import Image
KS = [int(a) for a in sys.argv[1:] if a in '23'] or [2, 3]; REL = 'release' in sys.argv; HTML = os.path.abspath(next((a for a in sys.argv[1:] if a.endswith('.html')), 'dist/index.html')); ONLY = next((a[7:].split(',') for a in sys.argv if a.startswith('--only=')), None)
OUT = 'test/shots/nightend' + ('/release' if REL else ''); os.makedirs(OUT, exist_ok=True); fails = []; P = 'src/assets/scenes/placeholder/'
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what, flush=True); ok or fails.append(what)
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night, v=n&&n.visit, b=L.bed.now(); return eval(js)}"
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
QUIET = "g.howto=false; g.voice=null; n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.tease.left=0; n.visit.nextAt=1e9; n.moodDrift=-9999; n.enemies=[]; n.reserve=[]; n.phase='walk'; n.dropPopup=null; "
ITEM = "{id:'i'+Math.random(), name:'Bone Charm', slot:'trinket', rarity:'common', ilvl:3, affixes:[], value:12, identified:true"
RUN = "(()=>{n.run={souls:0,blessings:[],curios:[],deepest:n.deepest,...(n.run||{}),gold:%d}; for(let i=0;i<%d;i++) g.bag.push({id:'t'+Math.random(), kind:'item', run:true, item:" + ITEM + ", run:true}}); return 0})(); "
FACE = {'bed': (80, 95, 232, 248), 'couch': (456, 170, 523, 254), 'chest': (296, 88, 405, 195), 'green': (145, 100, 292, 205), 'yellow': (108, 110, 240, 256), 'red': (456, 170, 523, 254)}   # her face in each picture, on the 640 x 360 grid (measured on the stills)
# every frame the page paints: a few pixels of whatever is on top, left of the window
WATCH = """()=>{window.__fr=[]; const pts=[]; for(let x=40;x<420;x+=38) for(let y=30;y<340;y+=31) pts.push([x,y]); const f=()=>{const t=document.getElementById('teaseArea'), m=document.getElementById('morningArea'), c=getComputedStyle(t).display!=='none'?t:getComputedStyle(m).display!=='none'?m:null; if(c){const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data, k=c.width/640; window.__fr.push([c.id, pts.map(([x,y])=>{const i=(Math.floor(y*k)*c.width+Math.floor(x*k))*4; return d[i]*65536+d[i+1]*256+d[i+2]})])} if(window.__watch) requestAnimationFrame(f)}; window.__watch=true; requestAnimationFrame(f)}"""
CASES = {   # name: (day, set-up, how it ends, what stands behind the window, the head line, stars got, the morning)
  'bed1':      (3, "n.clock=24*60+10; n.mood=12; n.deepest=9;" + RUN % (214, 6), 'sleep', 'bed', 'Logged off', (1, 1, 1), 'chest'),
  'bed2':      (2, "n.clock=26*60; n.mood=50; n.deepest=2; n.everCaught=true; n.catches=1;", 'sleep', 'bed', 'Logged off', (0, 0, 1), 'chest'),
  'bed3':      (4, "n.clock=28*60; n.mood=50; n.deepest=1; n.everCaught=true; n.catches=2;" + RUN % (12345, 12), 'sleep', 'bed', 'Logged off', (0, 0, 1), 'yellow'),
  'monday':    (0, "n.clock=25*60; n.mood=20; n.deepest=3; n.run=null; n.location='town';", None, 'bed', 'Bedtime', (1, 1, 1), 'chest'),
  'coming':    (4, "n.clock=25*60+15; n.mood=80; n.deepest=1; n.apt.asleep=true; n.apt.lastVisitEnd=1e9; n.tease.bedDone=true; g.goodwill=10;", 'coming', 'bed', 'Coming, babe', (0, 1, 0), 'chest'),
  'red':       (3, "n.clock=24*60; n.mood=80; n.deepest=9;" + RUN % (0, 1), 'sleep', 'couch', 'Logged off', (1, 1, 0), 'red'),
  'sundaylock':(6, "n.clock=25*60+20; n.mood=80; n.sweetLock=true; n.deepest=12; n.location='town'; n.run=null; g.weekOne='ended';", 'sleep', 'couch', 'Logged off', (1, 1, 1), 'red'),
  'outcold':   (4, "n.clock=23*60+20; n.mood=20; n.deepest=2; g.monsters=2; n.fuel.cans=3; n.location='town'; n.run=null;", 'faint', 'sky', 'Out cold', (0, 1, 1), 'green'),
  'dawn':      (3, "n.mood=55; n.deepest=7; n.everCaught=true; n.catches=3; n.clock=30*60;" + RUN % (214, 6), None, 'sky', 'Dawn', (1, 0, 1), 'yellow'),
  'unplugged': (1, "n.deepest=5; n.mood=100;" + RUN % (214, 6), 'plug', None, None, (0, 0, 0), 'unplugged'),
}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for K in KS:
            for name, (day, setup, how, pic, line, got, morning) in CASES.items():
                if ONLY and name not in ONLY: continue
                cx = await b.new_context(viewport={'width': 640 * K, 'height': 360 * K}); await cx.add_init_script(f"window.__lnBed = true; window.__lnCaughtPics = true; window.__lnDay = {day}"); pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:300]))
                ev = lambda js: pg.evaluate(EV, js); go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); say = f'x{K} {name}: '
                async def until(js, s=8):
                    for _ in range(int(s * 50)):
                        if await ev(js): return True
                        await pg.wait_for_timeout(20)
                    return False
                async def shot(n_): await pg.mouse.move(600 * K, 352 * K); await pg.wait_for_timeout(120); await pg.screenshot(path=f'{OUT}/{n_}_x{K}.png'); return Image.open(f'{OUT}/{n_}_x{K}.png').convert('RGB')
                await pg.goto('file://' + HTML); await until('L.pk.ready()'); await pg.wait_for_timeout(900); await go('newGame'); await pg.wait_for_timeout(500); await go('skipIntro'); await pg.wait_for_timeout(200); await ev('L.launch.skip(); 1'); await pg.wait_for_timeout(300)
                full = name == 'red'; await ev(QUIET + setup + ("while(g.bag.length<g.bagSize) g.bag.push({id:'f'+g.bag.length, kind:'item', item:" + ITEM + "}});" if full else '') + (" g.relic={s:'banked',fl:7}; n.relic=undefined;" if name == 'sundaylock' else '') + ' 0')
                if how == 'sleep': await go('sleep')
                elif how == 'faint': await go('inspectDrink')
                elif how == 'coming': await go('dbgBedTease'); await until("v.stage==='in'", 6); await go('comingBabe')
                bed = pic == 'bed' and not REL
                if name == 'unplugged':
                    if not REL:
                        for _ in range(40):   # her picture, a click, the dark
                            if await ev("g.screen!=='night'"): break
                            await pg.mouse.click(320 * K, 180 * K); await pg.wait_for_timeout(250)
                    # a key held through it, and one pressed as the morning comes up, start nothing
                    await pg.keyboard.down('Enter'); check(await until("g.screen==='morning'", 8), say + "straight to the morning, no night's end"); await pg.keyboard.press('Space'); await pg.wait_for_timeout(100); check(await ev("g.screen==='morning'"), say + 'a key in its first moment starts nothing'); await pg.keyboard.up('Enter')
                else:
                    if bed:
                        check(await until("g.screen==='results' && !!b", 4), say + 'the bed scene'); await pg.wait_for_timeout(1500); await pg.evaluate(WATCH); esc = name in ('bed1', 'monday')
                        if esc: await pg.keyboard.press('Escape')
                        else:
                            for _ in range(60):
                                if not await ev('!!b') or await ev("b.mode==='sleep'||b.mode==='sleepIn'"): break
                                await pg.keyboard.press('Space'); await pg.wait_for_timeout(250)
                        check(await until('!b', 9), say + ('Esc ends it' if esc else 'it ends by itself')); await pg.keyboard.down('Enter'); await pg.wait_for_timeout(500); fr = await pg.evaluate('()=>{window.__watch=false; return window.__fr}')
                        im = Image.open(P + 'night_asleep.png').convert('RGB'); pts = [(x, y) for x in range(40, 420, 38) for y in range(30, 340, 31)]; want = [(q[0] << 16) + (q[1] << 8) + q[2] for q in (im.getpixel((x - 17, y - 15)) for x, y in pts)]
                        i = next((i for i, f in enumerate(fr) if f[1] == want), None); after = fr[i:] if i is not None else []; ids = [f[0] for f in after]
                        check(i is not None and all(f[1] == want for f in after) and (esc or 'teaseArea' in ids) and 'morningArea' in ids and len(after) > 8, say + f'her asleep holds from the scene into the night\'s end: {len(after)} frames, {sum(f[1] != want for f in after)} differ')
                        lum = lambda f: sum((c >> 16) + (c >> 8 & 255) + (c & 255) for c in f[1])
                        if esc: check(min(lum(f) for f in fr) > 0.8 * lum([0, want]), say + 'no dark frame at Esc')
                    check(await until("g.screen==='results'", 6), say + "the night's end"); await pg.keyboard.down('Enter'); await pg.wait_for_timeout(1500); await pg.keyboard.down('Enter'); await pg.wait_for_timeout(200); check( await ev("g.screen==='results'"), say + 'a held key does not skip it'); await pg.keyboard.up('Enter')
                    errs and print(errs); W = await ev('L.endWin()'); x, y, w, h = W['win']; want = 'sky' if REL else pic; check(W['pic'] == want, say + f'behind it: {W["pic"]}'); check((x, y) == ((440, 22) if want == 'bed' else (8, 22) if want == 'couch' else (224, y)) and w == 192 and y + h <= 350, say + f'the window at {x}, {y}, {w} x {h}')
                    s = await shot(name + '_night')
                    if want in FACE and want != 'sky': f = FACE[want]; check(x >= f[2] or x + w <= f[0] or y + h <= f[1], say + 'her face is clear of it')
                    st = await ev("[g.results.goals.deep,g.results.goals.unseen,g.results.goals.sweet].map(Number)"); print('     stars', st, await ev("[g.results.run, g.results.nearMisses.length, g.results.bed ?? 0]")); check(tuple(st) == got, say + f'the stars {st}')
                # the two taps, by the real mouse, in the log
                hits = {(q['act'], q['arg']): q for q in await ev('L.resultsHits()')}
                for key in (('tapHard', '4'), ('tapNext', 'yes')): q = hits.get(key); check(bool(q), say + f'{key} is there'); q and await pg.mouse.click((q['x'] + q['w'] / 2) * K, (q['y'] + q['h'] / 2) * K); await pg.wait_for_timeout(60)
                check(await ev("g.results.hard===4 && g.results.again==='yes'"), say + 'both questions taken'); 
                if name != 'unplugged':
                    way = {'bed1': 'Enter', 'bed2': ' ', 'bed3': 'Escape'}.get(name)
                    if way: await pg.keyboard.press(way)
                    else: q = hits[('morning', '')]; await pg.mouse.click((q['x'] + 40) * K, (q['y'] + 9) * K)
                    check(await until("g.screen==='morning'", 2), say + f'{"key " + repr(way) if way else "the button"}: the morning')
                    if name == 'sundaylock':
                        await pg.wait_for_timeout(500); check(await ev("L.resultsHits().some(h=>h.act==='relicPick')"), say + 'the Reliquary first'); await shot('reliquary'); q = (await ev("L.resultsHits().filter(h=>h.act==='relicPick')"))[0]; await pg.mouse.click((q['x'] + q['w'] / 2) * K, (q['y'] + q['h'] / 2) * K); await pg.wait_for_timeout(500)
                    if morning == 'chest' and not REL: await until("b?.mode==='morning' && b.said.b", 7); await until('!b', 6)
                await pg.wait_for_timeout(2300); W = await ev('L.endWin()'); want = {'chest': 'green' if await ev('g.results.mood') < 40 or name == 'coming' else 'yellow'}.get(morning, morning) if REL else morning; check(W['pic'] == want, say + f'its morning: {W["pic"]}')
                x, y, w, h = W['win']; await shot(name + '_morning'); sh = W['shots']; top = 256 if want == 'chest' else 234
                check(len(sh) == (sum(got) if not REL else got[2]) and all(q[1] == top for q in sh), say + f'{len(sh)} photos, their top at {top}'); hit = lambda q, f: q[0] < f[2] and q[0] + q[2] > f[0] and q[1] < f[3] and q[1] + q[3] > f[1]
                check(not any(hit(q, W['win'][:2] + [w, h] and [x, y, x + w, y + h]) for q in sh), say + 'no photo under the summary')
                if want in FACE and not REL: check(not any(hit(q, FACE[want]) for q in sh + [W['win']]), say + 'her face is clear')
                if REL: rows = sum(got[:2]); print('     a release: text lines for', rows, 'stars')
                check(not errs, say + f'no page errors {errs[:2]}'); await cx.close()
        await b.close()
asyncio.run(main())
sheet = [f'{OUT}/{n}_{w}_x{KS[0]}.png' for n in CASES for w in ('night', 'morning')]; ims = [Image.open(f).convert('RGB').resize((640, 360), Image.LANCZOS) if os.path.exists(f) else Image.new('RGB', (640, 360)) for f in sheet]
S = Image.new('RGB', (4 * 646, 5 * 366)); [S.paste(im, ((i % 4) * 646, (i // 4) * 366)) for i, im in enumerate(ims)]; S.save(f'{OUT}/sheet.png')
print('FAILED: ' + '; '.join(fails) if fails else 'PASS'); sys.exit(bool(fails))
