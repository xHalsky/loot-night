# The rush's sound (the fuel rush F2, #484), review only: the same fight 8 s without a rush and 8 s in a rush at x1.5 and x2, the page's
# own output through a second analyser (its peak and loudness), and the fight's cues a second and the most of one cue at once (from the
# sound log and each file's length). Music off, real life off: the party's swings and hits alone. After `npm run build`.
import asyncio, os, json
from playwright.async_api import async_playwright
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
METER = """()=>{ const s = window.__lootnight.audio.tap(); const c = new AudioContext(); const a = c.createAnalyser(); a.fftSize = 2048;
  c.createMediaStreamSource(s).connect(a); const d = new Float32Array(a.fftSize); window.__m = {peak: 0, over: 0, e: 0, n: 0};
  setInterval(() => { a.getFloatTimeDomainData(d); for (const v of d) { const x = Math.abs(v); if (x > window.__m.peak) window.__m.peak = x; if (x >= 0.99) window.__m.over++; window.__m.e += v * v; window.__m.n++; } }, 20); return 1 }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script("window.__lnDay = 4; localStorage.setItem('lootnight.prefs', JSON.stringify({music:false}))")
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
        await pg.mouse.click(640, 360); await pg.evaluate("()=>window.__lootnight.audio.init()")
        await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose')
        await ev("n.note = null; g.realLifeOff = true; g.heroes.forEach(h => h.level = 8); n.turn = null; 0")
        await go('portal')
        for _ in range(150):
            if await ev("n.location==='dungeon' && n.phase==='battle'"): break
            await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(1500)
        await pg.evaluate(METER)
        lens = {}
        for label, mult, rush in (('none', 2, 0), ('x1.5', 1.5, 99), ('x2', 2, 99)):
            await ev("n.enemies.forEach(e=>{e.hp=e.maxHp=99999; e.atk=0}); n.fuel = {rush: %d, crash: 0, cans: 1, billTired: 0, billCrash: 0}; 0" % rush)
            await pg.evaluate(f"()=>window.__lootnight.fuelMult({mult})")
            await pg.wait_for_timeout(600)
            await pg.evaluate("()=>{window.__lootnight.audio.soundLogT(true); Object.assign(window.__m, {peak: 0, over: 0, e: 0, n: 0})}")
            t0 = await pg.evaluate("()=>window.__lootnight.audio.time()")
            await pg.wait_for_timeout(8000)
            log = await pg.evaluate("()=>window.__lootnight.audio.soundLogT()")
            m = await pg.evaluate("()=>window.__m")
            for c, _ in log:
                if c not in lens:
                    bi = await pg.evaluate("c=>window.__lootnight.audio.bufferInfo(c)", c)
                    lens[c] = bi['length'] / bi['rate'] if bi else 0.2
            per = {}
            for c, t in log: per.setdefault(c, []).append(t)
            most = {c: max(sum(1 for u in ts if t <= u < t + lens[c]) for t in ts) for c, ts in per.items()}
            rms = (m['e'] / max(1, m['n'])) ** 0.5
            print(json.dumps({'rush': label, 'cues_a_sec': round(len(log) / 8, 1), 'peak': round(m['peak'], 3), 'samples_at_full_scale': m['over'],
                              'rms_db': round(20 * __import__('math').log10(rms + 1e-9), 1), 'most_at_once': {c: v for c, v in sorted(most.items(), key=lambda x: -x[1])[:5]},
                              'counts': {c: len(v) for c, v in sorted(per.items(), key=lambda x: -len(x[1]))[:6]}}))
        print('errors', errs)
        await b.close()
asyncio.run(main())
