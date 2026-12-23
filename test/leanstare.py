# Staring at her always ends in being spotted (#586), in Chrome with the real door: every activity the lean shows, the view on her and a little to
# either side, nobody touching her look cycle; the seconds he really saw her before she got up. `python3 test/leanstare.py [2 3]` after a build.
import asyncio, sys
from playwright.async_api import async_playwright
sys.path.insert(0, 'test')
_s = open('test/leanflat.py').read().split('if len(__import__')[0]; _ns = {}; exec(compile(_s, 'leanflat', 'exec'), _ns); night = _ns['night']
KS = [int(a) for a in sys.argv[1:] if a.isdigit()] or [2]; fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
CASES = [(f'yoga{i + 1}', 'yoga', 'living', t, None) for i, t in enumerate((85, 70, 55, 40, 26))] + [(f'couch{i + 1}', 'tv', 'living', t, None) for i, t in enumerate((85, 50, 20))] + [('fakeout', 'tv', 'living', 50, None)] + \
        [(f'kitchen{i + 1}', 'tea', 'kitchen', t, None) for i, t in enumerate((85, 24))] + [('mask', 'mask', 'bathroom', 50, 'mask'), ('mirror', 'mask', 'bathroom', 50, 'mirror'), ('call', 'phone', 'bedroom', 50, 'call'), ('read', 'phone', 'bedroom', 50, 'read'), ('bath', 'bath', 'bathroom', 50, None)]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in KS:
            pg, ev, door, errs, ctx = await night(b, k)
            for name, act, room, t, bed in CASES:
                got = []
                for off in (0, -70, 70):
                    await ev("n.visit.stage='idle'; n.visit.nextAt=1e9; n.visit.t=0; n.leanSpotted=null; n.leanMem=null; n.say=[]; n.monitor='rpg'; g.timeScale=1; 0")
                    await ev((f"window.__lnBedroom='{bed}'; " if act == 'phone' else f"window.__lnBed='{bed}'; " if bed else '') + f"n.apt.activity='{act}'; n.apt.room='{room}'; n.apt.ajar=true; n.apt.moving=0; n.apt.asleep=false; n.apt.dur=90; n.apt.t={t}; n.apt.calm=99; n.apt.calmHard=true; n.fake='{'A' if name == 'fakeout' else 'B'}'; 0")
                    await pg.mouse.move(*door); await pg.mouse.down()
                    for _ in range(60):
                        if await ev('!!n.lean'): break
                        await pg.wait_for_timeout(50)
                    await ev(f"n.lean.moved=1; n.lean.safe=0; n.lean.scripted=false; L.leanAt(L.leanSpot().u + {off}/3679); window.__see=0; window.__was=n.threat; window.__iv=setInterval(()=>{{ const N=L.S.g.night, d=N.threat-window.__was; window.__was=N.threat; if (N.lean && N.lean.seen) window.__see+=d; N.apt.t=Math.max(N.apt.t, {t}-1); }}, 30); 0")
                    r = None
                    for _ in range(200):
                        if await ev('!!n.leanSpotted'): r = await ev('window.__see'); break
                        await pg.wait_for_timeout(50)
                    await ev('clearInterval(window.__iv); 0'); await pg.mouse.up(); got.append(r); await pg.wait_for_timeout(200)
                check(all(r is not None and r < 7 for r in got), f"x{k} {name}: she spots him after {', '.join('NEVER' if r is None else f'{r:.1f} s' for r in got)} (on her, 70 px left, 70 px right)")
            check(not errs, f'x{k}: no page errors {errs[:2]}'); await ctx.close()
        await b.close()
    print(f'\n{len(fails)} FAILED' if fails else '\nPASS'); raise SystemExit(1 if fails else 0)
asyncio.run(main())
