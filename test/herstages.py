# Her activities in stages (watching her H3, #480; docs/design/watch-her.md §4) in Chrome: for every activity, her timer put in each
# stage in turn; each stage's loop is the one playing (the game's ambience) and its one-shot is in the game's sound log as the stage
# starts, in order; her end cue (the kettle: the click, the pour, the stir, cocoa after 23:00; the phone: "okay... okay", "bye"); every
# cue decoded. Through the shut door her sounds are low-passed; open on the lean, clear (the door's sound state). x2.
import asyncio, os
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:1,pointerType:'mouse',button:0,clientX:1,clientY:1})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
END = 3.5
# set: (activity, room, [(loop, once)], end cues)
SETS = {
    'tea': ('tea', 'kitchen', [('kettle_fill', None), (None, 'kettle_base'), ('kettle_boil1', None), ('kettle_boil2', None), ('kettle', None)], ['kettleoff', 'kettle_pour', 'stir_tea'], [.25, .1, .2, .2, .25]),
    'toilet': ('toilet', 'bathroom', [(None, 'lock'), (None, 'flush')], ['tap'], [.2, .8]),
    'phone': ('phone', 'bedroom', [(None, 'ring'), (None, 'her_hey'), ('her_murmur', None), ('her_murmur', 'her_laugh')], ['her_okay', 'bye'], [.1, .1, .5, .3]),
    'read': ('phone', 'bedroom', [(None, 'page'), (None, None), (None, None), (None, None)], ['bookshut'], [.1, .4, .3, .2]),
    'shower': ('shower', 'bathroom', [(None, 'pipes'), ('shower', None), ('shower', None), (None, 'curtain')], ['dryer'], [.1, .4, .35, .15]),
    'bath': ('bath', 'bathroom', [('bath_fill', None), ('bath', None), ('bath_b', None), ('bath_c', None)], ['drain'], [.15, .28, .28, .29]),
    'mask': ('mask', 'bathroom', [(None, 'packet'), (None, 'tap'), (None, None), (None, 'peel')], ['tap'], [.1, .1, .6, .2]),
    'mirror': ('mask', 'bathroom', [('brush', None), (None, 'jar'), (None, 'hairtie')], ['tap'], [.4, .35, .25]),
    'tv': ('tv', 'living', [(None, 'credits'), ('tv', None), ('tv_tense', None)], ['credits'], [.2, .45, .35]),
    'yoga': ('yoga', 'living', [('tv', None)] * 6, ['credits'], [1 / 6] * 6),
}
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--autoplay-policy=no-user-gesture-required'])
        cx = await b.new_context(viewport={'width': 1280, 'height': 720})
        await cx.add_init_script("window.__lnDay = 4; localStorage.setItem('lootnight.prefs', JSON.stringify({music: false}))")
        pg = await cx.new_page(); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        ev = lambda js: pg.evaluate(EV, js); go = lambda a: pg.evaluate(GO, a)
        await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(500)
        await pg.mouse.click(640, 360); await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose')
        await ev("n.turn = null; n.phoneScript=[]; n.friendsLeft=0; n.dog.next=1e9; n.tease.left=0; n.interrupts=[]; 0")
        await go('portal'); await pg.wait_for_timeout(1500)
        for _ in range(100):
            st = await ev("L.audio.soundStatus()")
            if st['loaded'] >= st['files'] - st['failed']: break
            await pg.wait_for_timeout(100)
        st = await ev("L.audio.soundStatus()")
        check(st['failed'] == 0, f'every sound decodes ({st["loaded"]} of {st["files"]})')
        HOLD = "n.apt.asleep=false; n.apt.calm=9999; n.apt.calmHard=true; n.apt.lastVisitEnd=n.threat; n.apt.forceDoor=false; n.visit.stage='idle'; n.noise=0; n.herAsk=null; n.apt.towelAsk=false; n.apt.wineAt=-1; "
        for name, (act, room, stages, ends, shares) in SETS.items():
            bed = "window.__lnBed='mirror'; " if name == 'mirror' else "window.__lnBed='mask'; "
            bed += "window.__lnBedroom='%s'; " % ('read' if name == 'read' else 'call')
            await ev(bed + HOLD + f"n.apt.activity='{act}'; n.apt.room='{room}'; n.apt.dur=40; n.apt.t=40; n.apt.cued=false; n.apt.ajar=true; n.apt.moving=0.2; n.clock=22*60; 0")
            await ev("L.audio.soundLogT(true); 0")   # cleared before she arrives: stage 1's one-shot plays as she does
            await pg.wait_for_timeout(400)
            acc = 0; heard = []
            for i, (loop, once) in enumerate(stages):
                mid = acc + shares[i] / 2; acc += shares[i]
                t = END + (40 - END) * (1 - mid)
                await ev(HOLD + f"n.apt.t={t}; n.apt.moving=0; 0"); await pg.wait_for_timeout(350)
                amb = await ev("L.audio.ambienceNow()"); log = [c for c, _ in await ev("L.audio.soundLogT(true)")]
                heard.append(log)
                check((amb['cue'] if amb else None) == loop, f'{name} stage {i + 1}: the loop is {loop} ({amb and amb["cue"]})')
                if once: check(once in log, f'{name} stage {i + 1}: {once} as it starts ({log})')
            await ev(HOLD + f"n.apt.t={END + 0.3}; 0"); await pg.wait_for_timeout(2600)
            log = [c for c, _ in await ev("L.audio.soundLogT(true)")]
            if name == 'read': check(not {'ring', 'her_hey', 'her_murmur', 'her_laugh', 'her_okay', 'bye'} & set(sum(heard, []) + log), f'reading: no phone sound ({heard})')
            check(all(e in log for e in ends) and [log.index(e) for e in ends] == sorted(log.index(e) for e in ends), f'{name} end cue: {ends} in order ({log})')
        # cocoa after 23:00
        await ev("window.__lnBed='mask'; " + HOLD + "n.apt.activity='tea'; n.apt.room='kitchen'; n.apt.dur=40; n.apt.t=" + str(END + 0.3) + "; n.apt.cued=false; n.apt.moving=0; n.clock=23*60+20; L.audio.soundLogT(true); 0")
        await pg.wait_for_timeout(2800); log = [c for c, _ in await ev("L.audio.soundLogT(true)")]
        check('stir_cocoa' in log and 'stir_tea' not in log, f'the kettle after 23:00: cocoa ({log})')
        # through the door: shut, dull; the lean open, clear
        ds = await ev("L.audio.doorSound()")
        check(ds is not None and ds['open'] < 0.1 and ds['lowpass'] < 4000, f'the door shut: her sounds low-passed ({ds})')
        check(not errs, f'no page errors {errs[:2]}')
        await b.close()
    print('FAIL' if fails else 'PASS'); raise SystemExit(1 if fails else 0)
asyncio.run(main())
