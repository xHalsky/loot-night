# The Trick pour's callouts as particles (#410): one high pour with the real mouse and Space, the tiers lowered (__lnTrickTiers) so
# the notches come in bursts; a GIF of the scene (every 2nd frame) and stills: three hanging with the oldest falling as a 4th comes,
# and the frame a tier is banked (no gold bonus line). No pass/fail; test/trickCalls.ts checks the motion's rules.
#   python3 test/scripts/gf_callouts.py [k] [tiers]    k: the scale (2 or 3); tiers: four numbers, comma-separated
import asyncio, base64, io, os, sys
from playwright.async_api import async_playwright
from PIL import Image
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
QUIET = "g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); n.phoneScript=[]; n.friendsLeft=0; n.dog.nextAt=1e9; n.visit.nextAt=1e9; g.monsters=3; 0"
K = int(sys.argv[1]) if len(sys.argv) > 1 else 2
TIERS = [int(v) for v in (sys.argv[2] if len(sys.argv) > 2 else '400,1200,2400,4000').split(',')]
HIGH = int(os.environ.get('HIGH', '140'))
async def main():
    os.makedirs('test/shots/gf', exist_ok=True); k = K
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k})
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        sc = lambda x, y: ((148 + 50 + x) * k, (68 + y) * k)
        await pg.add_init_script('window.__lnDay = 4; window.__lnTutorials = false'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
        await go('newGame'); await pg.wait_for_timeout(300); await ev("L.launch.skip(); 0"); await go('voiceOk'); await go('howtoClose'); await ev(QUIET)
        await go('portal'); await pg.wait_for_timeout(4500)
        print('tiers', await pg.evaluate("t=>window.__lnTrickTiers(t)", TIERS))
        await ev("n.game={kind:'monster', stage:'drink', opened:true, feedback:'', drunk:0, result:null}; n.action='miniGame'; 0"); await pg.wait_for_timeout(700)
        f = await pg.evaluate("()=>window.__lnFluid()"); off = f['off']; mx, my = f['mx'], f['my']
        await pg.mouse.click(*sc(f['x'] + off[0], f['y'] + off[1])); await pg.wait_for_timeout(150)
        DRIVE = """async ([k, off, mx, my, high, lead]) => {
          const cv = document.getElementById('ebArea'), px = document.getElementById('pixels'), out = [], marks = {};
          const sc = (x, y) => [(148 + 50 + x + off[0]) * k, (68 + y + off[1]) * k];
          const canFor = (hx, hy, a) => [hx - (12 * Math.cos(a) + 40 * Math.sin(a)), hy - (12 * Math.sin(a) - 40 * Math.cos(a))];
          const key = (type) => document.dispatchEvent(new KeyboardEvent(type, { key: ' ', code: 'Space', bubbles: true }));
          const grab = () => { const c = document.createElement('canvas'); c.width = 400 * k; c.height = 270 * k; c.getContext('2d').drawImage(px, (148 + 46) * k, 60 * k, 400 * k, 270 * k, 0, 0, 400 * k, 270 * k); out.push(c.toDataURL()); return out.length - 1; };
          let down = false, n = 0, tier = 0, himMax = 0; const pend = []; const n0 = window.__lnFluid().inCan; const t0 = performance.now();
          while (performance.now() - t0 < 16000) {
            await new Promise(r => requestAnimationFrame(r));
            const f = window.__lnFluid(), a = Math.max(f.a, 1.2), [cx, cy] = canFor(mx - lead, my - high, a), [X, Y] = sc(cx, cy);
            cv.dispatchEvent(new PointerEvent('pointermove', { clientX: X, clientY: Y, bubbles: true }));
            const tt = (performance.now() - t0) / 1000, want = (tt % 0.5) < 0.36 && f.inCan > 0;
            if (want !== down) { key(want ? 'keydown' : 'keyup'); down = want; }
            const tr = window.__lnTrick(), st = tr.stream || [], hang = st.filter(c => !c[4]).length, falling = st.filter(c => c[4]).length;
            const fresh = st.some(c => !c[4] && c[3] === 'a6');
            // the canvas shows the frame before the state read here: a mark is kept on the next frame's picture
            let ix = -1;
            if (++n % 2 === 0 || pend.length) ix = grab();
            for (const m of pend) marks[m] = ix; pend.length = 0;
            if (hang === 3 && falling >= 1 && marks.stack == null && !pend.includes('stack')) pend.push('stack');
            if (hang === 3 && falling >= 1 && fresh && marks.fourth == null) pend.push('fourth');
            if (tr.tier > tier) { tier = tr.tier; pend.push('tier' + tier); }
            const pct = 1 - f.inCan / n0;
            if (tt > 1.2 && marks.early == null && !pend.includes('early')) pend.push('early');
            if (pct >= 0.6 && marks.half == null && !pend.includes('half')) pend.push('half');
            if (f.shown / n0 >= 0.85 && marks.full == null && !pend.includes('full')) pend.push('full');
            himMax = Math.max(himMax, window.__lootnight.pk.ebMap.mouthStats().himX1);
            if (f.inCan === 0 && tt > 3) { marks.queuedAtEmpty = window.__lnTrick().queued; if (window.__lnTrick().tier > tier) { tier = window.__lnTrick().tier; pend.push('tier' + tier); } for (let j = 0; j < 60; j++) { await new Promise(r => requestAnimationFrame(r)); if (j % 2 === 0 || pend.length) { const ix = grab(); for (const m of pend) marks[m] = ix; pend.length = 0; if (j === 20 || j === 36) marks["end" + j] = ix; } } break; }
          }
          if (down) key('keyup');
          return { frames: out, marks, himMax, glassX0: window.__lootnight.pk.ebMap.mouthStats().glassX0 };
        }"""
        r = await pg.evaluate(DRIVE, [k, off, mx, my, HIGH, int(os.environ.get('LEAD', '50'))])
        frames = [Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB') for u in r['frames']]
        print('his right-most px', r['himMax'], 'the glass from', r['glassX0']); print('queued when the can emptied', r['marks'].pop('queuedAtEmpty', None))
        for name, ix in r['marks'].items(): frames[ix].save(f'test/shots/gf/{os.environ.get("PRE", "callouts")}_{name}_x{k}.png'); print(name, 'frame', ix)
        tr = await pg.evaluate("()=>window.__lnTrick()"); print('score', tr['score'], 'tier', tr['tier'], 'notch', tr['notch'], 'bails', tr['bails'])
        await b.close()
    if k == 2: frames[0].save(f'test/shots/gf/{os.environ.get("PRE", "callouts")}_x2.gif', save_all=True, append_images=frames[1:], duration=33, loop=0); print('gif frames', len(frames))
asyncio.run(main())
