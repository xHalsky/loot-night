# Excel in front (#164): Age of Judgment's sound shuts (its music plays on silently) and Excel's own music plays
# quietly, back off as you switch back; Ravenhold starts as the town comes in at the first launch's end, under the
# chat and the How-to cards (#166); the game choosing for you while Excel is in front blinks its taskbar button a few
# times and stops (#165). Run after `npm run build`.
import asyncio
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
async def level(ev, pg, secs=3.0):
    lv = []
    for _ in range(int(secs / 0.25)):
        lv.append(await ev("L.audio.outputLevel()")); await pg.wait_for_timeout(250)
    return sorted(lv)[len(lv) // 2]
async def until(ev, pg, js, sec=10):
    for _ in range(int(sec / 0.1)):
        if await ev(js): return True
        await pg.wait_for_timeout(100)
    return False
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        errs = []
        # the first Monday's launch: Ravenhold with the town, the chat and the How-to cards still up (#166)
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}); pg.on('pageerror', lambda e: errs.append(str(e)))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(500)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(1500)
        await ev("L.launch.seek(36); 0"); await pg.wait_for_timeout(100)   # 0.220.0 (#315): the load runs 30.4 to 40 in 2 real s now
        check(await ev("L.audio.musicNow()") is None, 'the launch still runs: no music under its theme')
        await until(ev, pg, "L.launch.t() > 40.3", 5)
        now = await ev("L.audio.musicNow()")
        check(now and now['cue'] == 'mus_town' and now['level'] == 1 and await ev("g.howto"), f'the town is in: Ravenhold plays under the chat, the night waits for Let\'s go {now}')
        await pg.close()
        # a later night, Excel in front
        pg = await b.new_page(viewport={'width': 1280, 'height': 720}); pg.on('pageerror', lambda e: errs.append(str(e)))
        ev = lambda js: pg.evaluate(EV, js)
        await pg.add_init_script('window.__lnDay = 4'); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(500)
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(200); await pg.evaluate(GO, 'howtoClose')
        await ev("g.realLifeOff = true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map'); 0")
        for _ in range(60):
            st = await ev("L.audio.soundStatus()")
            if st['loaded'] + st['failed'] >= st['files']: break
            await pg.wait_for_timeout(100)
        await pg.wait_for_timeout(2500)
        rpg = await level(ev, pg)
        check(await ev("L.audio.aojSoundNow()") == 1 and await ev("L.audio.deskMusicNow()") is None, 'the game in front: its sound open, no Excel music')
        await pg.evaluate(GO, 'showExcel')
        await until(ev, pg, "n.monitor === 'excel' && !n.switching", 5); await pg.wait_for_timeout(1500)
        dm, mn = await ev("L.audio.deskMusicNow()"), await ev("L.audio.musicNow()")
        check(await ev("L.audio.aojSoundNow()") == 0, 'Excel in front: Age of Judgment shut')
        check(dm and dm['cue'] == 'mus_excel' and dm['level'] == 1, f'...Excel\'s music plays {dm}')
        check(mn and mn['cue'] == 'mus_town', f'...and Ravenhold plays on behind it, silently {mn}')
        xl = await level(ev, pg)
        check(-60 < xl < rpg - 4, f'...quietly: {xl:.1f} dBFS against the RPG music\'s {rpg:.1f}')
        await pg.evaluate(GO, 'showRpg')
        await until(ev, pg, "n.monitor === 'rpg' && !n.switching", 5); await pg.wait_for_timeout(600)
        check(await ev("L.audio.aojSoundNow()") == 1 and await ev("L.audio.deskMusicNow()") is None, 'back in the game: its sound open, Excel\'s music gone')
        # the game chooses for you while Excel is in front: the path at a floor's end
        await pg.evaluate(GO, 'portal')
        await until(ev, pg, "n.location === 'dungeon' && n.enemies.some(e => e.hp > 0)", 20)
        await pg.evaluate(GO, 'dbgFloor')
        ok = await until(ev, pg, "n.phase === 'mapChoice'", 10)
        check(ok, 'a floor ends: the path choice is up')
        check(not await ev("L.audio.blinkLit()"), 'no blink while you choose')
        await pg.evaluate(GO, 'showExcel')
        lit_at, chose_at = None, None
        for i in range(120):
            if chose_at is None and await ev("n.phase !== 'mapChoice'"): chose_at = i
            if await ev("L.audio.blinkLit()"):
                lit_at = i; break
            await pg.wait_for_timeout(100)
        check(chose_at is not None and lit_at is not None and lit_at - chose_at <= 2, f'nobody picked: the path is taken for you and the button blinks (chosen at {chose_at}, lit at {lit_at})')
        lits = []
        for _ in range(30):
            lits.append(await ev("L.audio.blinkLit()")); await pg.wait_for_timeout(100)
        flips = sum(1 for a, c in zip(lits, lits[1:]) if a != c)
        check(flips >= 3 and not lits[-1], f'...a few blinks, then it stops ({flips} changes in 3 s)')
        check(not await ev("L.audio.blinkLit()") and await ev("L.audio.blinkAge()") > 2, '...and stays off')
        # the tray's speaker (#167): the music off, the effects on, Excel's too; kept over a reload
        await pg.evaluate(GO, 'showRpg'); await until(ev, pg, "n.monitor === 'rpg' && !n.switching", 5)
        await until(ev, pg, "n.phase === 'battle' && n.enemies.some(e => e.hp > 0)", 30)   # the fight, not the pack waiting in the corridor
        await ev("n.enemies.forEach(e => { e.hp = e.maxHp = 1e6; }); n.lastStand = 1e9; 0"); await pg.wait_for_timeout(1500)
        check(await ev("L.audio.musicOn()"), 'the music is on by default')
        await pg.evaluate(GO, 'music'); await pg.wait_for_timeout(400)
        mn = await ev("L.audio.musicNow()")
        check(not await ev("L.audio.musicOn()") and mn and mn['level'] == 0, f'the speaker clicked: the music off, holding its place {mn}')
        n0 = await ev("L.audio.soundLog().length"); await pg.wait_for_timeout(3000)
        fx = await ev(f"L.audio.soundLog().slice({n0}).map(x => x.cue || x).filter(c => /^rpg_|^die_/.test(c)).length")
        check(fx > 0 and await ev("L.audio.aojSoundNow()") == 1, f'...the fight still sounds ({fx} effects in 3 s)')
        await pg.evaluate(GO, 'showExcel'); await until(ev, pg, "n.monitor === 'excel' && !n.switching", 5); await pg.wait_for_timeout(1200)
        dm = await ev("L.audio.deskMusicNow()")
        check(dm and dm['cue'] == 'mus_excel' and dm['level'] == 0, f'...and in Excel its music is off too {dm}')
        await pg.reload(); await pg.wait_for_timeout(800)
        check(not await ev("L.audio.musicOn()"), 'reloaded: still off (lootnight.prefs)')
        await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(200); await pg.evaluate(GO, 'howtoClose'); await pg.wait_for_timeout(2500)
        mn = await ev("L.audio.musicNow()")
        check(mn and mn['cue'] == 'mus_town' and mn['level'] == 0, f'a new game keeps it: Ravenhold silent {mn}')
        await pg.evaluate(GO, 'music'); await pg.wait_for_timeout(300)
        mn = await ev("L.audio.musicNow()")
        check(await ev("L.audio.musicOn()") and mn and mn['level'] == 1, f'clicked again: on {mn}')
        check(errs == [], f'no page errors {errs[:3]}')
        await b.close()
    print('all passed' if not fails else f'{len(fails)} FAILED')
asyncio.run(main())
