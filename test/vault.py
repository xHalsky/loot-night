# The Vault, the boss floor's music (#246), in Chrome with the real sound: the stems decode to one length and loop with no
# click, a seeded boss floor brings them in on bar lines, the drop lands on a beat and Judgment follows it by 1.5 s,
# and the pause, the tray speaker and Excel silence all of it (the drop too). The rules alone: test/vault.ts.
# Run after `npm run build`.
import asyncio, math
from playwright.async_api import async_playwright
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
SEED = "(() => { let a = 7; Math.random = function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; window.__lnDay = 4; })()"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def on_line(t, t0, unit): k = (t - t0) / unit; return abs(k - round(k)) < 1e-5

async def boot(b, errs):
    pg = await b.new_page(viewport={'width': 1280, 'height': 720}); pg.on('pageerror', lambda e: errs.append(str(e)))
    ev = lambda js: pg.evaluate(EV, js)
    await pg.add_init_script(SEED); await pg.goto('file:///home/claude/loot-night/dist/index.html'); await pg.wait_for_timeout(500)
    await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(200); await pg.evaluate(GO, 'howtoClose')
    await ev("g.realLifeOff = true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map'); 0")
    for _ in range(100):
        st = await ev("L.audio.soundStatus()")
        if st['loaded'] + st['failed'] >= st['files']: break
        await pg.wait_for_timeout(100)
    await pg.wait_for_timeout(300)
    return pg, ev

async def to_map(pg, ev):
    """Down the portal, floor 9 cleared: the map with 'the boss waits below'."""
    await pg.evaluate(GO, 'portal')
    for _ in range(100):
        if await ev("n.location === 'dungeon' && n.phase === 'walk'"): break
        await pg.wait_for_timeout(100)
    await ev("n.floor = 9; n.enemies = []; n.reserve = []; n.pack = null; n.curioPlan = []; n.goblin = null; 0")
    await pg.evaluate(GO, 'dbgFloor'); await pg.wait_for_timeout(300)

async def until(ev, pg, js, sec=30):
    for _ in range(int(sec / 0.05)):
        if await ev(js): return True
        await pg.wait_for_timeout(50)
    return False

async def play_floor(pg, ev, stop):
    """The stairs, then the boss floor: each fight is won the moment it starts. Returns when `stop` (a JS test) is true."""
    await pg.evaluate(GO, 'path|0')
    for _ in range(4000):
        await ev("if (n.floor === 10) n.curioPlan = []; if (n.phase === 'battle') { n.enemies.forEach(e => { e.hp = 0 }); n.reserve = [] } 0")
        if await ev(stop): return True
        await pg.wait_for_timeout(25)
    return False

async def level(ev, pg, secs=1.0):
    lv = []
    for _ in range(int(secs / 0.1)):
        lv.append(await ev("L.audio.outputLevel()")); await pg.wait_for_timeout(100)
    return sorted(lv)[len(lv) // 2]

async def drop_window(ev, pg):
    """The output level while the drop rings, before Judgment starts (the drop's own 1.5 s)."""
    vals = []
    for _ in range(400):
        v = await ev("L.audio.vaultNow()")
        if v['now'] > v['judgmentAt'] - 0.05: break
        if v['now'] >= v['dropAt'] + 0.1: vals.append(await ev("L.audio.outputLevel()"))
        await pg.wait_for_timeout(40)
    return (sum(vals) / len(vals), len(vals)) if vals else (-120, 0)

async def kill_boss(ev, pg, stop, sec=60):
    for _ in range(int(sec / 0.05)):
        await ev("if (n.phase === 'battle') { n.enemies.forEach(e => { e.hp = 0 }); n.reserve = [] } 0")
        if await ev(stop): return True
        await pg.wait_for_timeout(50)
    return False

async def drop_scenario(b, errs, muted):
    """The boss floor after two fights, quiet (nothing but the Vault); then the boss's pack is planted. Returns the level
    with the stems playing, the level while the drop rings (before Judgment), and the Vault's state."""
    pg, ev = await boot(b, errs)
    if muted: await pg.evaluate(GO, 'music')
    await pg.evaluate(GO, 'portal')
    for _ in range(100):
        if await ev("n.location === 'dungeon' && n.phase === 'walk'"): break
        await pg.wait_for_timeout(100)
    await ev("n.floor = 10; n.battleIdx = 2; n.curioPlan = []; n.enemies = []; n.reserve = []; n.pack = null; n.goblin = null; n.floorLoot = []; n.phaseT = -60; 0")
    check(await until(ev, pg, "L.audio.vaultNow().phase === 'on'", 5), 'a boss floor entered with two fights cleared: the Vault starts at A+B+C')
    await pg.wait_for_timeout(3500)
    base = await level(ev, pg, 1.0)
    await ev("n.phaseT = 5; 0")   # the boss's pack is planted in the corridor now
    check(await until(ev, pg, "L.audio.vaultNow().phase === 'dropped'", 5), "the boss's pack waits: the drop")
    lv, nd = await drop_window(ev, pg)
    v = await ev("L.audio.vaultNow()")
    await pg.close()
    return base, lv, nd, v

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        errs = []

        # ---------------- the files, as Chrome decodes them
        pg, ev = await boot(b, errs)
        info = {k: await ev(f"L.audio.bufferInfo('aoj_vault_{k}')") for k in ('a', 'b', 'c', 'drop')}
        check(all(info[k] for k in info), 'the three stems and the drop decoded')
        lens = {info[k]['length'] for k in 'abc'}
        check(len(lens) == 1, f"the three stems decode to the same length: {[info[k]['length'] for k in 'abc']} samples at {info['a']['rate']} Hz")
        ls = {tuple(info[k]['loop']) for k in 'abc'}
        check(len({x[0] for x in ls}) == 1, f"...and loop from one point: {[round(info[k]['loop'][0], 6) for k in 'abc']}")
        for k in 'abc':
            ln = info[k]['loop'][1] - info[k]['loop'][0]
            check(abs(ln - 64.0) < 1e-3, f'stem {k} loops {ln:.4f} s (the loop is exactly 64.000 s)')
        for k in 'abc':
            seam, p = await ev(f"L.audio.seamStep('aoj_vault_{k}')")
            check(seam <= p, f'stem {k}: no click at the seam (the step across it {seam:.4f}, the loop\'s own 99.9th percentile {p:.4f})')
        check(info['drop']['length'] / info['drop']['rate'] > 8.5, f"the drop is {info['drop']['length'] / info['drop']['rate']:.2f} s, its sound starts {info['drop']['onset'] * 1000:.1f} ms in")
        await pg.close()

        # ---------------- a seeded boss floor, with the real sound: map, stairs, two fights, the boss's pack
        pg, ev = await boot(b, errs)
        await pg.evaluate(GO, 'dbgSpeed|3')
        await to_map(pg, ev)
        await pg.wait_for_timeout(500)
        v = await ev("L.audio.vaultNow()")
        log = await ev("L.audio.vaultLog.slice()")
        check(v['phase'] == 'on' and v['running'] and log and log[0]['op'] == 'start', f"the map 'boss waits below': the Vault starts ({v['phase']})")
        check(v['gains'] == [0.5, 0, 0], f"A at -6 dB (0.5), B and C at gain 0: {v['gains']}")
        t0 = v['t0']
        now = await ev("L.audio.musicNow()")
        check(now is None, f'the Crypt is on its way out (no track in the music slot): {now}')
        lv = await level(ev, pg, 1.5); base = lv
        await ev("g.paused = true; 0"); await pg.wait_for_timeout(1500)
        lv = await level(ev, pg, 0.6); g = await ev("L.audio.vaultNow().outGain")
        check(g < 1e-3 and lv < base - 8, f'paused: it holds, silent (output gain {g:.5f}, {lv:.1f} dBFS against {base:.1f} playing)')
        p0 = await ev("L.audio.vaultPos()"); await pg.wait_for_timeout(1000); p1 = await ev("L.audio.vaultPos()")
        check(abs((p1 - p0) % 64 - 1.0) < 0.15, f'...and runs on silently ({p0:.2f} -> {p1:.2f} s)')
        await ev("g.paused = false; 0"); await pg.wait_for_timeout(1500)
        g = await ev("L.audio.vaultNow().outGain"); check(g > 0.1, f'unpaused: back (output gain {g:.3f})')
        await ev("n.monitor = 'excel'; 0"); await pg.wait_for_timeout(700)
        check(await ev("L.audio.aojSoundNow()") == 0 and (await ev("L.audio.vaultNow().running")), "Excel in front: Age of Judgment's sound is shut, the Vault runs on silently")
        await ev("n.monitor = 'rpg'; 0"); await pg.wait_for_timeout(700)

        ok = await play_floor(pg, ev, "L.audio.vaultNow().phase === 'dropped'")
        await pg.evaluate(GO, 'dbgSpeed|1')   # the boss fight itself at the real speed: the party must live to hear Judgment
        check(ok, "the stairs, two fights and the boss's pack in the corridor")
        await pg.wait_for_timeout(100)
        log = await ev("L.audio.vaultLog.slice()")
        stems = [e for e in log if e['op'] == 'stem']
        check([e['i'] for e in stems] == [0, 1, 2], f"A at the stairs, B after the first fight, C after the second: {[e['i'] for e in stems]}")
        check(all(on_line(e['at'], t0, 4) for e in stems), f"every stem comes in on a bar line (loop positions {[round(e['pos'], 4) for e in stems]})")
        check(all(abs(e['sec'] - 4) < 1e-9 for e in stems) and stems[0]['from'] == 0.5 and stems[0]['to'] == 1, 'each fades in over one bar; A from -6 dB to full')
        check(sum(e['op'] == 'start' for e in log) == 1, 'the stems started once, together, and never restarted')
        cut = next(e for e in log if e['op'] == 'cut'); drop = next(e for e in log if e['op'] == 'drop')
        check(on_line(drop['at'], t0, 1) and cut['at'] == drop['at'] and abs(cut['sec'] - 0.12) < 1e-9, f"the stems fade out over 0.12 s and the drop plays on the Vault's next beat (loop position {drop['pos']:.4f} s)")
        v = await ev("L.audio.vaultNow()")
        check(abs(v['judgmentAt'] - v['dropAt'] - 1.5) < 1e-9, f"Judgment is set for {v['judgmentAt'] - v['dropAt']:.3f} s after the drop")
        now = await ev("L.audio.musicNow()")
        check(now and now['cue'] == 'mus_boss' and abs(now['t0'] - v['judgmentAt']) < 1e-9, f"Judgment's start is scheduled at the drop + 1.5 s ({now})")
        waited = await until(ev, pg, f"L.audio.vaultNow().now > {v['judgmentAt'] + 0.3}", 10)
        now = await ev("L.audio.musicNow()")
        check(waited and now and now['cue'] == 'mus_boss' and now['level'] > 0, f'Judgment plays, the boss standing ({now})')
        check(await kill_boss(ev, pg, "n.battleIdx === 3"), 'the boss falls')
        await pg.wait_for_timeout(600)
        now = await ev("L.audio.musicNow()"); v = await ev("L.audio.vaultNow()")
        check(now and now['cue'] == 'mus_dungeon' and v['phase'] == 'off', f"the Crypt is back and the Vault is over ({now and now['cue']}, {v['phase']})")
        await pg.close()

        # ---------------- the drop on its own, heard and then with the tray's speaker off
        base, heard, nd, v = await drop_scenario(b, errs, False)
        check(nd >= 8 and abs(v['judgmentAt'] - v['dropAt'] - 1.5) < 1e-9, f"the drop rings {nd} samples of the way to Judgment")
        mbase, silent, nd2, v2 = await drop_scenario(b, errs, True)
        check(v2['outGain'] < 1e-3 and v2['phase'] == 'dropped', f"the speaker off: the Vault's output is shut ({v2['outGain']:.5f}) while the drop plays")
        check(heard > silent + 3, f"the drop is heard with the music on ({heard:.1f} dBFS) and not with the speaker off ({silent:.1f}; the pack's own sounds are in both, the quiet before it was {mbase:.1f})")
        check(not errs, 'no page errors ' + str(errs[:2]))
        await b.close()
    print(f'{len(fails)} failed' if fails else 'all passed')
asyncio.run(main())
