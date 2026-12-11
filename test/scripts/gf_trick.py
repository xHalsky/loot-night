# The Trick pour's stills and a GIF (#399): one high pour with the real mouse and Space at x2, frames of the break's window every ~90 ms
# into test/shots/gf/trick_pour_x2.gif, and stills when tier 1, 3 and 4 are reached (trick_tier1_x2.png ...). The tiers are lowered for
# this run with the dev panel's hook (__lnTrickTiers [800, 2500, 4500, 7000]) so one pour shows all four; no pass/fail.
#   python3 test/scripts/gf_trick.py [k]    k: the scale (2 or 3)
import asyncio, io, math, os, sys
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); n.phoneScript=[]; n.friendsLeft=0; n.dog.nextAt=1e9; n.visit.nextAt=1e9; g.monsters=3; 0"
K = int(sys.argv[1]) if len(sys.argv) > 1 else 2
def can_for(hx, hy, a): return (hx - (12 * math.cos(a) + 40 * math.sin(a)), hy - (12 * math.sin(a) - 40 * math.cos(a)))
async def main():
    os.makedirs('test/shots/gf', exist_ok=True); k = K; frames = []
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        sc = lambda x, y: ((148 + 50 + x) * k, (68 + y) * k)
        clip = {'x': (148 + 46) * k, 'y': 30 * k, 'width': 400 * k, 'height': 300 * k}
        await pg.add_init_script('window.__lnDay = 4; window.__lnTutorials = false'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
        await go('newGame'); await pg.wait_for_timeout(300); await ev("L.launch.skip(); 0"); await go('voiceOk'); await go('howtoClose'); await ev(QUIET)
        await go('portal'); await pg.wait_for_timeout(4500)
        print('tiers', await pg.evaluate("()=>window.__lnTrickTiers([800, 2500, 4500, 7000])"))
        await ev("n.game={kind:'monster', stage:'drink', opened:true, feedback:'', drunk:0, result:null}; n.action='miniGame'; 0"); await pg.wait_for_timeout(700)
        f = await pg.evaluate("()=>window.__lnFluid()"); off = f['off']; mx, my = f['mx'], f['my']
        await pg.mouse.click(*sc(f['x'] + off[0], f['y'] + off[1])); await pg.wait_for_timeout(150)
        # the pour runs in the page, frame by frame (screenshots between frames would make Space too coarse): the hole held 165 px over
        # his mouth, led 50 px, Space feathered; every 3rd frame the picture is kept, and the frames where tiers 1, 3 and 4 pop
        DRIVE = """async ([k, off, mx, my]) => {
          const cv = document.getElementById('ebArea'), px = document.getElementById('pixels'), out = [], tiers = {};
          const sc = (x, y) => [(148 + 50 + x + off[0]) * k, (68 + y + off[1]) * k];
          const canFor = (hx, hy, a) => [hx - (12 * Math.cos(a) + 40 * Math.sin(a)), hy - (12 * Math.sin(a) - 40 * Math.cos(a))];
          const key = (type) => document.dispatchEvent(new KeyboardEvent(type, { key: ' ', code: 'Space', bubbles: true }));
          let down = false, n = 0; const t0 = performance.now();
          while (performance.now() - t0 < 14000) {
            await new Promise(r => requestAnimationFrame(r));
            const f = window.__lnFluid(), a = Math.max(f.a, 1.2), [cx, cy] = canFor(mx - 50, my - 165, a), [X, Y] = sc(cx, cy);
            cv.dispatchEvent(new PointerEvent('pointermove', { clientX: X, clientY: Y, bubbles: true }));
            const tt = (performance.now() - t0) / 1000, want = (tt % 0.5) < 0.36 && f.inCan > 0;
            if (want !== down) { key(want ? 'keydown' : 'keyup'); down = want; }
            const tr = window.__lnTrick();
            const at = { 1: 3, 3: 9, 4: 12 }, hit = (w) => tr.notch >= at[w] && tr.call && tiers[w] == null;
            const keep = (++n % 3 === 0) || [1, 3, 4].some(hit);
            if (keep) { const c = document.createElement('canvas'); c.width = 400 * k; c.height = 300 * k; c.getContext('2d').drawImage(px, (148 + 46) * k, 30 * k, 400 * k, 300 * k, 0, 0, 400 * k, 300 * k); const u = c.toDataURL(); out.push(u); for (const w of [1, 3, 4]) if (hit(w)) tiers[w] = out.length - 1; }
            if (f.inCan === 0 && tr.tierUp !== undefined) {}
            if (f.inCan === 0 && tt > 3) { for (let j = 0; j < 30; j++) { await new Promise(r => requestAnimationFrame(r)); if (j % 3 === 0) { const c = document.createElement('canvas'); c.width = 400 * k; c.height = 300 * k; c.getContext('2d').drawImage(px, (148 + 46) * k, 30 * k, 400 * k, 300 * k, 0, 0, 400 * k, 300 * k); out.push(c.toDataURL()); } } break; }
          }
          if (down) key('keyup');
          return { frames: out, tiers };
        }"""
        import base64
        r = await pg.evaluate(DRIVE, [k, off, mx, my])
        frames = [Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB') for u in r['frames']]
        for w, ix in r['tiers'].items(): frames[ix].save(f'test/shots/gf/trick_tier{w}_x{k}.png'); print('tier', w, 'frame', ix)
        frames[-1].save(f'test/shots/gf/trick_end_x{k}.png')
        tr = await pg.evaluate("()=>window.__lnTrick()"); print('score', tr['score'], 'tier', tr['tier'], 'bails', tr['bails'])
        await b.close()
    small = [fr.resize((400, 300), Image.NEAREST) if k != 2 else fr for fr in frames]
    small[0].save(f'test/shots/gf/trick_pour_x{k}.gif', save_all=True, append_images=small[1:], duration=50, loop=0)
    print('gif frames', len(small))
asyncio.run(main())
