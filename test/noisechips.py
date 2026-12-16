# Noise chips and his shout in Chrome (N3, #447; claude/loot-night-noise.md §3), at x2 and x3: a chip at each of the five anchors
# (his head, the keyboard, the phone, your door, the bezel), "+N" gold on plum, "+0" lilac in the shower; his shout over his head
# with its chip on the bubble's top right corner, a newer shout replacing one, a level up not; never over her (in the doorway:
# no bubble, the chip at his head); only her 16 on the layer. Read from the layer's own canvas; stills test/shots/noise/chips_*.
# Run after `npm run build`.
import asyncio, os
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
COLS = "()=>{const c=document.getElementById('noiseFx'),d=c.getContext('2d').getImageData(0,0,640,360).data,s=new Set();for(let i=0;i<d.length;i+=4)if(d[i+3])s.add(d[i]+','+d[i+1]+','+d[i+2]+','+d[i+3]);return [...s]}"
BOX = "([x,y,w,h])=>{const c=document.getElementById('noiseFx'),d=c.getContext('2d').getImageData(x,y,w,h).data,s={};for(let i=0;i<d.length;i+=4)if(d[i+3]){const k=d[i]+','+d[i+1]+','+d[i+2];s[k]=(s[k]||0)+1}return s}"
URL = 'file://' + os.path.abspath('dist/index.html')
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
hexrgb = lambda h: f'{int(h[1:3],16)},{int(h[3:5],16)},{int(h[5:7],16)}'

async def main():
    os.makedirs('test/shots/noise', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in (2, 3):
            pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
            errs = []; pg.on('pageerror', lambda e: errs.append((e.stack or str(e))[:300]))
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script('window.__lnDay = 1'); await pg.goto(URL); await pg.wait_for_timeout(500)
            await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose'); await go('dbgSkipLaunch'); await pg.wait_for_timeout(1200); await ev('L.launch.skip()'); await pg.wait_for_timeout(200)
            await ev("n.turn=null; n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.note=null; Object.assign(n.apt,{activity:'tv',room:'living',moving:0,t:500,calm:60,calmHard:true}); 0")
            pc = await ev("L.pk.palettes().pc98"); her16 = {hexrgb(h) for h in pc}
            C = {nm: hexrgb(pc[i]) for nm, i in (('void', 0), ('plum', 1), ('lilac', 3), ('gold', 11), ('moon', 12))}
            async def fire(js, ms=120):
                await ev(js + "; 0"); await pg.wait_for_timeout(ms)
            # his shout: a boss kill
            await fire("L.noiseAdd(20,'boss')")
            v = await ev("L.noiseFx()")
            check(v['shout'] is not None and len(v['chips']) == 1 and v['chips'][0]['right'], f"x{k}: a boss kill: his shout ({v['shout'] and v['shout']['line']}), its chip on the bubble's corner")
            sh = v['shout']; inside = await pg.evaluate(BOX, [sh['x'], sh['y'], sh['w'], sh['h']])
            check(inside.get(C['moon'], 0) > 300 and inside.get(C['void'], 0) > 40 and inside.get(C['plum'], 0) > 10, f'x{k}: the bubble: moon fill, void outline, plum caps')
            ch = v['chips'][0]; cb = await pg.evaluate(BOX, [ch['x'] - 14, ch['y'] - 8, 16, 9])
            check(cb.get(C['gold'], 0) > 4 and cb.get(C['plum'], 0) > 10, f'x{k}: the chip "+20": gold on plum')
            check(await ev("L.herView && document.getElementById('noiseFx').style.display") == 'block', f'x{k}: the layer is up')
            await pg.screenshot(path=f'test/shots/noise/chips_shout_x{k}.png')
            await fire("L.noiseAdd(6,'level')")
            check((await ev("L.noiseFx()"))['shout']['src'] == 'boss', f'x{k}: a level up does not replace it')
            await fire("L.noiseAdd(30,'vault')")
            check((await ev("L.noiseFx()"))['shout']['src'] == 'vault', f'x{k}: the vault replaces it')
            await pg.wait_for_timeout(1800)
            # the four other anchors
            for src, at in (('buzz', 'phone'), ('creak', 'door'), ('game', 'bezel')):
                await fire(f"L.noiseAdd(8,'{src}')", 60)
            v = await ev("L.noiseFx()"); ats = {c['at'] for c in v['chips']}
            check({'phone', 'door', 'bezel'} <= ats, f'x{k}: a chip at the phone, your door, the bezel ({sorted(ats)})')
            await pg.screenshot(path=f'test/shots/noise/chips_anchors_x{k}.png')
            await pg.wait_for_timeout(1500)
            # the shower: +0 in lilac, he still shouts
            await ev("Object.assign(n.apt,{activity:'shower',room:'bathroom'}); 0")
            await fire("L.noiseAdd(20,'boss')")
            v = await ev("L.noiseFx()"); ch = v['chips'][0]; cb = await pg.evaluate(BOX, [ch['x'] - 14, ch['y'] - 8, 16, 9])
            check(v['shout'] is not None and round(ch['heard']) == 0 and cb.get(C['lilac'], 0) > 4 and cb.get(C['gold'], 0) == 0, f'x{k}: in the shower he still shouts; "+0" in lilac')
            await pg.screenshot(path=f'test/shots/noise/chips_shower_x{k}.png')
            await pg.wait_for_timeout(1800)
            # she is in the doorway: no bubble, the chip at his head
            await ev("Object.assign(n.apt,{activity:'tv',room:'living'}); n.visit.stage='in'; n.visit.t=30; n.visit.kind='peek'; 0"); await pg.wait_for_timeout(100)
            await ev("n.visit.stage='idle'; L.noiseAdd(20,'boss'); n.visit.stage='in'; 0"); await pg.wait_for_timeout(100)
            await ev("n.visit.stage='idle'; L.noiseAdd(10,'slam'); n.visit.stage='in'; 0"); await pg.wait_for_timeout(60)
            v = await ev("L.noiseFx()")
            check(any(c['at'] == 'keys' for c in v['chips']), f"x{k}: the wipe's slam with no bubble: its chip at the keyboard")
            await pg.screenshot(path=f'test/shots/noise/chips_keys_x{k}.png')
            v['chips'] = [c for c in v['chips'] if c['at'] != 'keys']
            check(v['shout'] is None and len(v['chips']) == 1 and v['chips'][0]['at'] == 'head' and not v['chips'][0]['right'], f'x{k}: she is in the doorway: no bubble, the chip at his head')
            await pg.screenshot(path=f'test/shots/noise/chips_doorway_x{k}.png')
            cols = await pg.evaluate(COLS)
            check(all(c.rsplit(',', 1)[1] == '255' and c.rsplit(',', 1)[0] in her16 for c in cols), f'x{k}: flat blocks, her 16 only ({len(cols)} colours)')
            check(not errs, f'x{k}: no page errors ({errs[:2]})')
            await pg.close()
        await b.close()
    print(f'{len(fails)} FAILED' if fails else 'PASS')
    raise SystemExit(1 if fails else 0)
asyncio.run(main())
