# Out of the room his PC is silent (#648) in Chrome, the output measured: a fight, a rare drop, a boss's wind-up and a whole wipe while he rubs her feet, is in the bath with her, brings her the towel, in a waiting scene, or fetches
# her wine: nothing from the PC, not the wipe's slam either; "Go. They need you." still comes; no rubbing cue is ever played; back at the desk it is heard again; charging the phone changes nothing. After `npm run build`: python3 test/outroom.py
import asyncio, os, sys
from playwright.async_api import async_playwright
fails = []
def check(ok, what): print(('ok   ' if ok else 'FAIL ') + what, flush=True); ok or fails.append(what)
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night, r=L.rub.now(); return eval(js)}"
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
SCENES = {   # how he leaves, and how he is back
  'the massage': ("L.rub.start('bed', false); L.rub.now().mode = 'play'; 0", "n.rub = null; 0"), 'the wine and the bath': ("L.rub.start('bath', false); 0", "n.rub = null; 0"), 'the towel': ("L.towel.start(false); 0", "n.towel = null; 0"),
  'a waiting scene': ("L.hands.start('lotion'); 0", "n.hand = null; 0"), 'fetching her wine': ("n.pre = { id: 'wine', stage: 'doing', t: 99, max: 99, away: true, withHer: true, mult: 1, outcome: 'ok' }; n.action = 'pre'; 0", "n.pre = null; n.action = 'none'; 0"),
  'the cuddle on the couch': ("Object.assign(n.visit, { stage: 'in', kind: 'cuddle', result: 'cuddling', t: 99 }); n.game = { kind: 'cuddle', t: 99, max: 99, warmth: .5, mx: 0, my: 0, lastMx: 0, lastMy: 0, jerk: 0 }; n.action = 'miniGame'; 0", "n.game = null; n.action = 'none'; n.visit.stage = 'idle'; 0"),
}
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required']); pg = await b.new_page(viewport={'width': 1280, 'height': 720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js); go = lambda a, arg=None: pg.evaluate(GO, [a, arg])
        await pg.add_init_script('window.__lnDay = 5; window.__lnTeases = true'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(700)
        async def fight():
            await go('newGame'); await pg.wait_for_timeout(400); await go('skipIntro'); await pg.wait_for_timeout(300); await pg.evaluate("()=>window.__lootnight.audio.init()")
            for _ in range(100):
                st = await ev("L.audio.soundStatus()")
                if st['loaded'] + st['failed'] >= st['files']: break
                await pg.wait_for_timeout(100)
            await ev("g.howto = false; g.voice = null; g.tutOff = true; g.realLifeOff = true; g.gaolerDown = false; 0"); await go('portal')
            for _ in range(200):
                if await ev("n.phase === 'battle' && n.enemies.some(e => e.hp > 0)"): break
                await pg.wait_for_timeout(100)
            await ev("n.enemies.forEach(e => { e.maxHp = e.hp = 1e7; }); g.heroes.forEach(h => { h.hp = 1e6; }); 0")
        async def loud(sec):   # the loudest the PC gets in the next seconds, dB
            m = -120
            for _ in range(int(sec * 12)): m = max(m, await ev("L.audio.pcLevel()")); await pg.wait_for_timeout(70)
            return m
        for name, (leave, back) in SCENES.items():
            await pg.reload(); await pg.wait_for_timeout(900); await fight(); here = await loud(1.5); check(here > -60, f'{name}: at the desk the fight is heard ({here:.0f} dB)')
            await ev(leave); await pg.wait_for_timeout(900); check(await ev("!L.audio.pcSoundNow()"), f'{name}: he is out of the room'); await ev("L.audio.soundLog(true); 0")
            await go('dbgLeg'); await ev("L.audio.play('rpg_wind_smash', { bus: 'loud' }); L.audio.play('legendary'); 0"); m = await loud(3); log = await ev("L.audio.soundLog(true)")
            check(m < -100 and any(c.startswith('rpg_') for c in log), f'{name}: a fight, a rare drop, a wind-up: {len(log)} sounds played, the PC at {m:.0f} dB')
            await ev("n.enemies.forEach(e => { e.atk = 0; }); g.heroes.forEach(h => { h.hp = 0; h.downed = true; }); 0"); said = False; m = -120
            for _ in range(150):
                a = await ev("[L.audio.pcLevel(), !L.audio.pcSoundNow(), !!(r && r.line.startsWith('Go. They need')) || !!(L.towel.now() && L.towel.now().line.startsWith('Go. They need')), !!n.fallen]"); said |= a[2]
                if not a[1]: break
                m = max(m, a[0]); await pg.wait_for_timeout(60)
            log += await ev("L.audio.soundLog(true)"); check(m < -100, f'{name}: the party falls: the PC at {m:.0f} dB'); check('slam' not in log, f'{name}: his fist on the desk is not heard')
            if name in ('the massage', 'the wine and the bath', 'the towel'): check(said, f'{name}: "Go. They need you."')
            check(not any('stroke' in c or 'slick' in c for c in log), f'{name}: no rubbing cue')
            await ev(back); await ev("n.fallen = null; 0"); await pg.wait_for_timeout(200); await ev("L.audio.play('rpg_wind_smash'); 0"); m = await loud(1.5); check(m > -60 and await ev("L.audio.pcSoundNow()"), f'{name}: back at the desk it is heard again ({m:.0f} dB)')
        await ev("n.pre = { id: 'charge', stage: 'doing', t: 99, max: 99, away: true, withHer: false, mult: 1, outcome: 'ok' }; n.action = 'pre'; 0"); await pg.wait_for_timeout(700); check(await ev("L.audio.pcSoundNow()"), 'charging the phone: as it was')
        await ev("n.pre = null; n.action = 'none'; 0"); check(not errs, f'no page errors {errs[:2]}'); await b.close()
    print('PASS' if not fails else f'{len(fails)} FAILED: ' + '; '.join(fails)); sys.exit(bool(fails))
asyncio.run(main())
