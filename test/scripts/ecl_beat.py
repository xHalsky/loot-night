# E4 (#537): the drop beat "Baby, wait." in Chrome at x2 and x3, by a real mouse and a real Space: both at once (the event picture, one click),
# looking only (the toast, the claim waits), the loot only (she pouts), a ring let go and picked up again; the two music stems' one clock.
# Stills in test/shots/ecl/. `python3 test/scripts/ecl_beat.py release` builds a release (every own/ file faked) and plays the both-at-once beat with the
# fallbacks: no AI picture, the code-drawn her and the eclipse itself.
import asyncio, base64, os, re, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ecl_common import *
import ecl_common as C
from playwright.async_api import async_playwright
OUT = 'test/shots/ecl'; fails = []
REL = 'release' in sys.argv; KS = [2] if REL else [int(a) for a in sys.argv[1:]] or [2, 3]
LEAVE = "'her_eclipse_leaving'" in open('src/config/placeholders.ts').read()
HER, AWAY = (74, 58), (420, 250)
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def main():
    os.makedirs(OUT, exist_ok=True)
    if REL:
        tmp = tempfile.mkdtemp(); root = os.path.join(tmp, 'root'); PIX = base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==')
        for m in re.finditer(r"own: '([^']+)'", open('src/config/placeholders.ts').read()):
            f = os.path.join(root, m.group(1)); os.makedirs(os.path.dirname(f), exist_ok=True); open(f, 'wb').write(PIX)
        r = subprocess.run(['node_modules/.bin/vite', 'build', '--mode', 'release', '--outDir', os.path.join(tmp, 'out'), '--emptyOutDir'], capture_output=True, text=True, env={**os.environ, 'LN_ART_ROOT': root})
        check(r.returncode == 0, 'the release build goes through' + ('' if r.returncode == 0 else (r.stdout + r.stderr)[-600:])); C.URL = 'file://' + os.path.join(tmp, 'out', 'index.html')
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for k in KS:
            P = await boot(b, k, prefs="{music: true, tutorial: {off: true, seen: {}, shows: {}}}"); ev = P.ev
            async def shot(n): (await P.shot()).save(f'{OUT}/{n}{"_release" if REL else ""}_x{k}.png')
            async def until(js, ms=8000, step=30):
                for _ in range(ms // step):
                    if await ev(js): return True
                    await P.wait(step)
                return False
            async def walks(when):   # #541: her back in the doorway, then the door shut; without the picture the door only shuts
                if not LEAVE: check(await until("!L.doorSprite()", 500, 15), f'x{k}: {when} the door shuts at once'); return
                check(await until("L.doorSprite() && L.doorSprite().id==='her_eclipse_leaving'", 500, 15), f'x{k}: {when} she walks away in the same clothes'); await P.wait(200); await shot('beat_leave_' + when.split()[-1])
                check(await until("!L.doorSprite()", 2000), f'x{k}: ...and the door is shut')
            async def kill():   # totality again, him down
                await ev("g.realLifeOff=true; n.ecl={}; n.relic=undefined; n.beat=undefined; n.sweetLock=false; n.floor=7; n.clock=24*60+2; g.gaolerDown=true; g.relic=undefined; n.enemies=[]; n.phase='walk'; n.phaseT=0; n.visit.stage='idle'; n.mood=20; g.heroes.forEach(h=>{h.hp=L.maxHp(h); h.downed=false}); 0")
                ok = await until("(n.phase==='battle' && !(n.ecl && n.ecl.fight) && n.enemies.forEach(e=>e.hp=0), n.phase==='battle' && !!n.ecl && n.ecl.fight)", 60000, 100)
                await ev("n.enemies[0].hp=0; g.realLifeOff=false; n.dog.next=1e9; n.phoneScript=[]; 0"); 
                if not await until("!!n.relic", 6000): print('   no kill:', ok, await ev("JSON.stringify([n.phase, n.phaseT, n.location, n.ecl, n.clock, n.enemies.length, n.floorLoot.length, n.beat, !!n.curio, !!n.door, n.monitor, n.visit.stage, n.visit.kind, g.paused])")); await P.shot()
                return ok
            await P.at(*AWAY)
            # ---- both
            await kill(); check(await until("n.beat && n.beat.s==='on'"), f'x{k}: she calls after his fall')
            check(await ev("n.visit.beat==='call' && n.visit.stage==='in' && n.visit.kind==='tease'"), f'x{k}: she is in the doorway, no footsteps')
            await P.wait(350); await shot('beat_call')
            await P.at(*HER); await P.pg.keyboard.down('Space'); await P.wait(900); await shot('beat_both1')
            m0 = await ev("L.beatMusicNow()"); await P.wait(600); await shot('beat_both2')
            check(await ev("n.visit.beat==='smile'"), f'x{k}: her picture steps to the smile')
            m1 = await ev("L.beatMusicNow()")
            check(bool(m1) and m1['t0'] == m0['t0'] and m1['loops'][0] == m1['loops'][1], f"x{k}: both stems on one start and one loop ({m1 and m1['loops'][0]})")
            check(bool(m0) and m0['to'][1] == 1 and m0['to'][0] < 0.5, f'x{k}: her song is the one that swells')
            got = await until("n.beat.s==='cg'", 5000)
            check(got, f'x{k}: both rings, both held: the event picture'); check(await ev("n.relic && n.relic.on==='carried' && n.sweetLock===true"), f'x{k}: claimed, and the Sweet star locked')
            await P.pg.keyboard.up('Space'); c0 = await ev('n.clock'); await P.wait(900); await shot('beat_cg0'); await P.wait(1600); await shot('beat_cg')
            check(await ev('n.clock') == c0, f'x{k}: the night waits under it'); await P.pg.keyboard.press('Space'); await P.wait(150)
            check(await ev("n.beat.s==='cg'"), f'x{k}: Space does not close it')
            await P.pg.mouse.down(); await P.pg.mouse.up(); await P.wait(250)
            check(await ev("n.beat.s==='done' && n.visit.stage==='idle' && n.relic.on==='carried'"), f'x{k}: one click: back, the Reliquary claimed'); check(await ev('!L.doorSprite()'), f'x{k}: after the event picture nobody walks away'); await shot('beat_back')
            await P.wait(3600); await P.at(*AWAY); await shot('beat_after')
            if REL: check(not P.errs, f'x{k}: no page errors {P.errs[:1]}'); await P.pg.close(); continue
            # ---- looking only, the claim let go and picked up
            await kill(); await until("n.beat && n.beat.s==='on'"); await P.pg.keyboard.down('Space'); await P.wait(700); await P.pg.keyboard.up('Space'); h = await ev('n.relic.hold')
            await P.at(*HER); await P.wait(500); check(abs(await ev('n.relic.hold') - h) < 1e-9 and h > 0.3, f'x{k}: let go, the ice ring waits ({h:.2f} s)')
            check(await until("n.visit.result==='kissed'", 6000), f'x{k}: a full look: she is happy'); await P.wait(500); await shot('beat_warm')
            check(await ev("n.visit.beat==='warm' && n.sweetLock && n.relic.on==='floor'"), f'x{k}: the toast, the star locked, the claim waits')
            check(await until("n.beat.s==='done'", 5000), f'x{k}: she leaves'); await walks('after the toast'); await P.at(*AWAY); await P.wait(300); await shot('beat_waits')
            await P.pg.keyboard.down('Space'); check(await until("n.relic && n.relic.on==='carried'", 5000), f'x{k}: the claim still works after'); await P.pg.keyboard.up('Space')
            # ---- the loot only
            await kill(); await until("n.beat && n.beat.s==='on'"); md = await ev('n.mood'); await P.pg.keyboard.down('Space'); await until("n.relic && n.relic.on==='carried'", 5000); await P.pg.keyboard.up('Space')
            check(await ev("n.beat.s==='on'"), f'x{k}: the loot first, she still stands there'); check(await until("n.visit.result==='pout'", 6000), f'x{k}: not looked at, she pouts'); await P.wait(300); await shot('beat_pout'); check(await ev("L.doorSprite().id==='her_eclipse_pout'"), f'x{k}: the pout has its own picture')
            check(await ev('n.mood') > md and not await ev('n.sweetLock'), f'x{k}: the ignored tease costs its Mood, no star'); check(await until("n.beat.s==='done'", 5000), f'x{k}: she goes'); await walks('after the pout')
            check(not P.errs, f'x{k}: no page errors {P.errs[:1]}'); await P.pg.close()
        await b.close()
    print('FAILED' if fails else 'PASS'); raise SystemExit(bool(fails))
asyncio.run(main())
