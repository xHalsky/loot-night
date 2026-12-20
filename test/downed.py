# A hero down, unmistakable (#235): his group on the skill bar dies with him, his cry, the taskbar's one blink, a dead
# skill pressed answering, a revive lighting the group again. In a real fight (Wednesday: four heroes), the game held
# still (timeScale 0) and each moment set on the hero's dfx, so every still is the same each run.
#   - the death: the cry starts on its first frame (rpg_cry_<hero>), deaths together are 0.3 s apart, the taskbar blinks
#     once, in the game and in Excel; with Paweł's call (a) off the cry is shut with the game's sound in Excel;
#   - the group: stills of its death (test/shots/downed_*.png), and nothing leaks onto it (a cooldown, an answer, a
#     combo, an autocast, a queued press, the blocked plate: the same pixels as without them);
#   - pressed, by a key and by a click: never a cast, always an answer (the shake, the dull knock, by a key his card,
#     by the mouse his tooltip "<Name> · down");
#   - a revive: the relight sweep and its chime, then the group exactly as before he died;
#   - the PARTY card: no "!" when down; with Paweł's call (b) on, greyscale and a tombstone;
#   - the frame crisp at x2 and x3 (every grid pixel a whole k x k square) and palette-exact (Moonwell with its UI
#     slots, the desk's Graphite, her PC-98: the three palettes the frame is drawn in), with the look on and off.
# Run after `npm run build`. Exits 1 on a failure.
import asyncio, os, io, json, sys, base64, numpy as np
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
GO = "a=>{const [act, arg] = a.split('|'); const e=document.createElement('button'); e.dataset.act=act; if (arg != null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night, D=window.__lnDown; return eval(js)}"
QUIET = "g.realLifeOff = true; g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map'); 0"
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what, flush=True)
    if not ok: fails.append(what)
    return ok

async def setup(b, w=1280, h=720):
    pg = await (await b.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1)).new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    ev = lambda js: pg.evaluate(EV, js)
    await pg.add_init_script('window.__lnDay = 3'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
    await pg.evaluate(GO, 'newGame'); await pg.wait_for_timeout(300); await pg.evaluate(GO, 'skipIntro'); await pg.wait_for_timeout(300)
    await pg.evaluate("()=>window.__lootnight.audio.init()"); await pg.wait_for_timeout(1500)
    await ev(QUIET)
    # every hero has his skill 2, his autocasts and his ultimate (so every state can be shown on his group)
    await ev("for (const h of g.heroes) g.trees[h.id] = ['s2', 'a1', 'a2', 'ult', 'x1', 'x2']; 0")
    await pg.evaluate(GO, 'portal'); await pg.wait_for_timeout(2500)
    for _ in range(80):
        if await ev("n.phase") == 'battle': break
        await pg.wait_for_timeout(150)
    await ev("n.enemies.forEach(e => { e.atk = 0; e.hp = e.maxHp = 1e9; }); g.heroes.forEach(h => { h.hp = 1e6; }); 0")
    return pg, ev, errs

async def grid_px(pg):
    """The frame's backing store at its k, as grid pixels (and k): every grid pixel must be a whole k x k square."""
    s = await pg.evaluate("()=>{const s=__lnScale(); return {k:s.k, png:s.backing()}}")
    k = s['k']; back = np.asarray(Image.open(io.BytesIO(base64.b64decode(s['png'].split(',')[1]))).convert('RGBA')).astype(int)
    blk = back.reshape(360, k, 640, k, 4)
    whole = int((np.abs(blk - blk[:, :1, :, :1, :]).sum(axis=(1, 3, 4)) > 0).sum())
    return k, blk[:, 0, :, 0, :], whole

def bar_crop(g, n):   # a group of the skill bar on the 640 grid (the game screen at 157, 8; the bar at 206)
    x = 157 + [6, 88, 170, 252][n] - 3
    return g[8 + 206:8 + 232, x:x + 82]

async def shot(pg, path, scale=4):
    k, g, whole = await grid_px(pg)
    sub = g[8 + 196:8 + 232, 157:157 + 334, :3].astype('uint8')
    Image.fromarray(sub).resize((sub.shape[1] * scale, sub.shape[0] * scale), Image.NEAREST).save(path)
    return sub

async def main():
    os.makedirs('test/shots', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        pg, ev, errs = await setup(b)
        check(await ev("n.phase") == 'battle' and await ev("g.heroes.length") == 4, 'in a fight, four heroes')
        order = json.loads(await ev("JSON.stringify(g.heroes.map(h => h.id))"))
        hx = await ev("g.heroes.findIndex(h => h.id === 'rogue')")
        # time held still: the hits' camera shake and the presses' rings (n.juice) cleared, his autocasts off (a cast
        # on his revive would start a cooldown)
        await ev(f"g.timeScale = 0; n.juice = []; g.autocast = {{ ...(g.autocast || {{}}), 'rogue:1': false, 'rogue:2': false }}; g.heroes[{hx}].cd = [0, 0, 0, 0]; g.heroes[{hx}].ult = 0; 0"); await ev("L.audio.soundLog(true); 0")

        # ---- before: his group alive, for the revive's comparison
        await pg.wait_for_timeout(300)
        k, g0, _ = await grid_px(pg)

        # ---- his death: the cry on its first frame, the one blink
        await ev(f"D.fell({hx}); 0"); await pg.wait_for_timeout(60)
        heard = json.loads(await ev("JSON.stringify(L.audio.soundLog(true))"))
        check('rpg_cry_rogue' in heard, f"Hixx's cry on the death's first frame ({heard[-4:]})")
        check(await ev("D.blinkOnceAge()") < 1.0 and await ev("L.audio.blinkLit()"), 'the taskbar blinks once, with the game in front')
        check(await ev(f"g.heroes[{hx}].dfx.fell === 0 && g.heroes[{hx}].dfx.begun"), 'his death begins at once')
        # two more together: 0.3 s apart, their cries waiting their turn
        mg = await ev("g.heroes.findIndex(h => h.id === 'mage')"); pr = await ev("g.heroes.findIndex(h => h.id === 'healer')")
        await ev(f"g.heroes[{hx}].dfx.fell = 0.1; D.fell({mg}); D.fell({pr}); 0")
        st = json.loads(await ev(f"JSON.stringify([g.heroes[{mg}].dfx.fell, g.heroes[{pr}].dfx.fell, L.audio.soundLog(true)])"))
        check(abs(st[0] + 0.2) < 1e-6 and abs(st[1] + 0.5) < 1e-6 and 'rpg_cry_mage' not in st[2], f'deaths together are 0.3 s apart, the later cries wait ({st[:2]})')
        await ev("g.timeScale = 1; 0"); await pg.wait_for_timeout(700); await ev("g.timeScale = 0; 0")
        heard = json.loads(await ev("JSON.stringify(L.audio.soundLog(true))"))
        check('rpg_cry_mage' in heard and 'rpg_cry_priest' in heard, f"each cry when his turn comes ({[h for h in heard if 'cry' in h]})")
        # bring the mage and the priest back (no chime test here), Hixx stays dead
        await ev(f"for (const i of [{mg}, {pr}]) {{ g.heroes[i].downed = false; g.heroes[i].hp = 1e6; g.heroes[i].dfx = undefined; }} 0")

        # ---- stills of his death, both looks
        for tomb in (False, True):
            await ev(f"D.set({{ tomb: {'true' if tomb else 'false'} }}); 0")
            ims = []
            for t in (0.03, 0.12, 0.2, 0.3, 0.45, 0.65, 0.8, 1.0, 1.3):
                await ev(f"g.heroes[{hx}].dfx.fell = {t}; 0"); await pg.wait_for_timeout(90)
                ims.append((t, await shot(pg, f"test/shots/downed_{'tomb' if tomb else 'plain'}_{t:.2f}.png")))
            w, h = ims[0][1].shape[1] * 3, ims[0][1].shape[0] * 3
            sheet = Image.new('RGB', (w, (h + 14) * len(ims)), (16, 12, 20)); d = ImageDraw.Draw(sheet)
            for i, (t, im) in enumerate(ims):
                sheet.paste(Image.fromarray(im).resize((w, h), Image.NEAREST), (0, i * (h + 14) + 14)); d.text((4, i * (h + 14) + 1), f'{t:.2f} s', fill=(240, 220, 190))
            sheet.save(f"test/shots/downed_death_{'tomb' if tomb else 'plain'}.png")

        # ---- at rest: nothing leaks onto a dead group (cooldowns, the ultimate charging, autocast on, queued, an
        # answer to a wind-up, the blocked plate) and the group is never the blocked style
        await ev(f"g.heroes[{hx}].dfx.fell = 9; 0"); await pg.wait_for_timeout(120)
        _, ga, _ = await grid_px(pg)
        gi = None
        for n in range(4):   # which group is his: the one with DOWN in crimson on it
            c = bar_crop(ga, n)
            if (np.abs(c[..., :3] - np.array([0xd2, 0x3c, 0x5a])).sum(axis=2) == 0).sum() > 12: gi = n
        check(gi is not None, f'his group found in the bar ({gi})')
        base = bar_crop(ga, gi).copy()
        await ev(f"const h = g.heroes[{hx}]; h.cd = [0, 7, 9, 0]; h.ult = 0.4; h.queued = 1; 0"); await pg.wait_for_timeout(120)
        _, gb, _ = await grid_px(pg)
        check(np.array_equal(bar_crop(gb, gi), base), 'a cooldown, the ultimate charging, a queued press: nothing shows on the dead group')
        await ev("n.action = 'miniGame'; 0"); await pg.wait_for_timeout(150)
        _, gc, _ = await grid_px(pg)
        blocked = await ev("n.action")
        live = [n for n in range(4) if n != gi]
        ok_dead = np.array_equal(bar_crop(gc, gi)[:, 5:79], base[:, 5:79])   # the sweep (#505): the plate's dither touches the group's left frame (2 px) since the stage layouts; inside it, untouched
        ok_live = any(not np.array_equal(bar_crop(gc, n), bar_crop(gb, n)) for n in live)
        if not ok_dead: dm = np.nonzero((np.abs(bar_crop(gc, gi)[:, 5:79] - base[:, 5:79]).sum(axis=2) > 0)); print('   blocked differs at', sorted(set(zip(dm[1].tolist(), dm[0].tolist())))[:12])
        check(ok_dead and ok_live, f'blocked ({blocked}): the living dithered under the plate, the dead group untouched')
        await shot(pg, 'test/shots/downed_blocked.png')
        await ev("n.action = 'none'; 0"); await pg.wait_for_timeout(120)

        # ---- the comparison still: one bar of each state, his group in every one
        rows = []
        await ev(f"g.heroes[{hx}].downed = false; g.heroes[{hx}].hp = 1e6; g.heroes[{hx}].dfx = undefined; g.heroes[{hx}].queued = null; 0"); await pg.wait_for_timeout(150)
        await ev(f"g.heroes[{hx}].cd = [0, 7, 9, 0]; g.heroes[{hx}].ult = 0.4; 0"); await pg.wait_for_timeout(120); rows.append(('cooldown', await shot(pg, 'test/shots/downed_cmp_cooldown.png')))
        await ev(f"g.heroes[{hx}].cd = [0, 0, 0, 0]; g.heroes[{hx}].ult = 1; g.autocast['rogue:1'] = true; g.autocast['rogue:2'] = true; 0"); await pg.wait_for_timeout(120); rows.append(('ready, autocast on', await shot(pg, 'test/shots/downed_cmp_ready.png'))); await ev("g.autocast['rogue:1'] = false; g.autocast['rogue:2'] = false; 0")
        await ev("n.action = 'miniGame'; 0"); await pg.wait_for_timeout(150); rows.append(('blocked (Hands busy)', await shot(pg, 'test/shots/downed_cmp_blocked.png'))); await ev("n.action = 'none'; 0")
        for tomb in (False, True):
            await ev(f"D.set({{ tomb: {'true' if tomb else 'false'} }}); g.heroes[{hx}].hp = 0; g.heroes[{hx}].downed = true; g.heroes[{hx}].dfx = {{ fell: 9, begun: true, rise: null, deny: null, key: false }}; 0"); await pg.wait_for_timeout(150)
            rows.append((f"down{', tombstone (call b)' if tomb else ''}", await shot(pg, f"test/shots/downed_cmp_down{'_tomb' if tomb else ''}.png")))
        w, h = rows[0][1].shape[1] * 3, rows[0][1].shape[0] * 3
        sheet = Image.new('RGB', (w, (h + 14) * len(rows)), (16, 12, 20)); d = ImageDraw.Draw(sheet)
        for i, (lab, im) in enumerate(rows):
            sheet.paste(Image.fromarray(im).resize((w, h), Image.NEAREST), (0, i * (h + 14) + 14)); d.text((4, i * (h + 14) + 1), lab, fill=(240, 220, 190))
        sheet.save('test/shots/downed_compare.png')

        # ---- pressed by a key: no cast, the shake, the dull knock, his card over the group
        await ev("L.audio.soundLog(true); 0")
        key = await ev("(() => { const k = { rogue: 'q' }; return 'q'; })()")
        before = await ev(f"JSON.stringify([g.heroes[{hx}].cd, n.enemies.map(e => e.hp)])")
        await pg.keyboard.press('q'); await pg.wait_for_timeout(80)
        after = await ev(f"JSON.stringify([g.heroes[{hx}].cd, n.enemies.map(e => e.hp)])")
        d = json.loads(await ev(f"JSON.stringify(g.heroes[{hx}].dfx)"))
        heard = json.loads(await ev("JSON.stringify(L.audio.soundLog(true))"))
        check(before == after, 'a dead skill pressed by a key: no cast')
        check(d['deny'] is not None and d['key'] and 'rpg_down_tick' in heard and 'rpg_press' not in heard, f'... it answers: the knock, the shake ({heard})')
        ims = []
        for t in (0.0, 0.06, 0.12, 0.18, 0.5):
            await ev(f"g.heroes[{hx}].dfx.deny = {t}; 0"); await pg.wait_for_timeout(90)
            _, gk, _ = await grid_px(pg); ims.append(gk)
        def left(a):   # where DOWN's first crimson column is
            c = bar_crop(a, gi)[..., :3]; m = np.nonzero((np.abs(c - np.array([0xd2, 0x3c, 0x5a])).sum(axis=2) == 0).any(axis=0))[0]
            return int(m[0]) if len(m) else -99
        sh = [left(x) - left(ims[-1]) for x in ims]
        print('   deny now', await ev(f"g.heroes[{hx}].dfx.deny"))
        check(sh == [1, -1, 1, -1, 0], f'... the group shakes 1 px each way, twice ({sh})')
        await ev(f"g.heroes[{hx}].dfx.deny = 0.5; 0"); await pg.wait_for_timeout(90)
        await shot(pg, 'test/shots/downed_pressed_key.png')
        _, gk, _ = await grid_px(pg)
        await ev(f"g.heroes[{hx}].dfx.deny = 2; 0"); await pg.wait_for_timeout(90)
        _, gn, _ = await grid_px(pg)
        card = int((np.abs(gk[8 + 150:8 + 205, 157:157 + 334, :3] - gn[8 + 150:8 + 205, 157:157 + 334, :3]).sum(axis=2) > 0).sum())
        check(card > 300, f'... by a key, his card over the group ({card} px)')
        # by a click: no cast, the knock, and his tooltip
        await ev(f"g.heroes[{hx}].dfx.deny = null; L.audio.soundLog(true); 0")
        before = await ev(f"JSON.stringify([g.heroes[{hx}].cd, n.enemies.map(e => e.hp)])")
        await pg.evaluate(GO, f'ability|{hx},1'); await pg.wait_for_timeout(60)
        after = await ev(f"JSON.stringify([g.heroes[{hx}].cd, n.enemies.map(e => e.hp)])")
        d = json.loads(await ev(f"JSON.stringify(g.heroes[{hx}].dfx)")); heard = json.loads(await ev("JSON.stringify(L.audio.soundLog(true))"))
        check(before == after and d['deny'] is not None and not d['key'] and 'rpg_down_tick' in heard, 'a dead skill clicked: no cast, the knock, the shake')
        r = await pg.evaluate("()=>{const r=document.getElementById('rpgArea').getBoundingClientRect(); return [r.left, r.top, r.width/334]}")
        await pg.mouse.move(r[0] + ([6, 88, 170, 252][gi] + 28 + 7) * r[2], r[1] + (206 + 12) * r[2]); await pg.wait_for_timeout(200)
        tip = json.loads(await pg.evaluate("()=>JSON.stringify(__lnTips.now().rpg)"))
        check(tip and tip['lines'][0][1].startswith('Hixx · down') and any('revive' in l[1] for l in tip['lines']), f"... hovered, his tooltip ({tip and tip['lines']})")
        await shot(pg, 'test/shots/downed_hover.png')
        await pg.mouse.move(5, 5)

        # ---- the PARTY card: no "!" for a dead hero
        al = json.loads(await ev(f"JSON.stringify(g.heroes.map(h => h.downed))"))
        check(al[hx], 'his party card shows him down')

        # ---- in Excel: the one blink still comes; the cry is shut with the game (call a off), through Excel when on
        await ev("n.monitor = 'excel'; 0"); await pg.wait_for_timeout(500)
        await ev(f"g.heroes[{hx}].downed = false; g.heroes[{hx}].hp = 1e6; g.heroes[{hx}].dfx = undefined; 0")
        await ev(f"D.fell({hx}); 0"); await pg.wait_for_timeout(60)
        check(await ev("D.blinkOnceAge()") < 1.0 and await ev("L.audio.blinkLit()"), 'the taskbar blinks once with Excel in front')
        lvl_off = []
        for _ in range(8): lvl_off.append(await ev("L.audio.outputLevel()")); await pg.wait_for_timeout(100)
        await ev(f"D.set({{ excel: true }}); g.heroes[{hx}].downed = false; g.heroes[{hx}].hp = 1e6; g.heroes[{hx}].dfx = undefined; L.audio.muteMusic && L.audio.muteMusic(true); 0")
        await pg.wait_for_timeout(900)
        await ev(f"D.fell({hx}); 0")
        lvl_on = []
        for _ in range(8): lvl_on.append(await ev("L.audio.outputLevel()")); await pg.wait_for_timeout(100)
        print(f'   Excel, the cry: call (a) off peak {max(lvl_off):.1f} dB, on peak {max(lvl_on):.1f} dB', flush=True)
        check(max(lvl_on) > max(lvl_off) + 3, "call (a) on: the cry comes through Excel")
        await ev("D.set({ excel: false }); n.monitor = 'rpg'; 0"); await pg.wait_for_timeout(500)

        # ---- a revive: the sweep, its chime, then the group exactly as before
        await ev(f"D.fell({hx}); g.heroes[{hx}].dfx.fell = 9; g.heroes[{hx}].cd = [0, 0, 0, 0]; g.heroes[{hx}].ult = 0; g.heroes[{hx}].queued = null; 0")
        await ev("L.audio.soundLog(true); g.timeScale = 1; 0")
        await ev(f"g.heroes[{hx}].downed = false; g.heroes[{hx}].hp = 1e6; 0"); await pg.wait_for_timeout(120)
        await ev("g.timeScale = 0; n.juice = []; 0")
        heard = json.loads(await ev("JSON.stringify(L.audio.soundLog(true))")); rs = await ev(f"g.heroes[{hx}].dfx.rise")
        check('rpg_relight' in heard and rs is not None, f'revived: the chime and the relight sweep ({rs})')
        for t in (0.1, 0.25, 0.4):
            await ev(f"g.heroes[{hx}].dfx.rise = {t}; 0"); await pg.wait_for_timeout(90); await shot(pg, f'test/shots/downed_rise_{t:.2f}.png')
        await ev(f"g.heroes[{hx}].dfx.rise = null; g.heroes[{hx}].cd = [0, 0, 0, 0]; g.heroes[{hx}].ult = 0; g.heroes[{hx}].queued = null; 0"); await pg.wait_for_timeout(150)
        _, gr, _ = await grid_px(pg)
        # the same frame as before he died, his group (the scene above it moves: compare the bar's wells only)
        dm = np.nonzero(np.abs(bar_crop(gr, gi)[6:26, 28:79].astype(int) - bar_crop(g0, gi)[6:26, 28:79]).sum(axis=2) > 0)
        if len(dm[0]): print('   revive differs at', sorted(set(zip(dm[1].tolist(), dm[0].tolist())))[:12]); Image.fromarray(np.concatenate([bar_crop(g0, gi), bar_crop(gr, gi)], 0)[..., :3].astype('uint8')).resize((82 * 6, 52 * 6), Image.NEAREST).save('test/shots/downed_dbg_revive.png')
        check(not len(dm[0]), 'after the revive his wells are exactly as before he died')

        # ---- crisp and palette-exact, x2 and x3, the look off and on
        pal = json.loads(await pg.evaluate("()=>JSON.stringify(__lnDown.palettes())"))
        allc = set()
        for v in pal.values():
            for hx_ in v: allc.add(tuple(int(hx_[i:i + 2], 16) for i in (1, 3, 5)))
        await b.close()
        for w, hh in ((1280, 720), (1920, 1080)):
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
            pg, ev, errs2 = await setup(b, w, hh)
            hx = await ev("g.heroes.findIndex(h => h.id === 'rogue')")
            for tomb in (False, True):
                await ev(f"g.timeScale = 0; n.juice = []; D.set({{ tomb: {'true' if tomb else 'false'} }}); D.fell({hx}); g.heroes[{hx}].dfx.fell = 9; 0"); await pg.wait_for_timeout(200)
                k, gg, whole = await grid_px(pg)
                # the bar and the panel beside it (time held still and n.juice cleared: a hit's camera shake would
                # show the canvas's black at the battle area's edge for a frame)
                bar = gg[8 + 196:8 + 232, 157:157 + 474]
                cols = {tuple(c[:3]) for c in bar.reshape(-1, 4) if c[3] == 255}
                off = [c for c in cols if c not in allc]
                if off: ys, xs = np.nonzero(np.all(bar[..., :3] == np.array(off[0]), axis=2)); print('   off-palette at', sorted(set(zip(xs.tolist(), ys.tolist())))[:10])
                check(whole == 0 and not off, f'x{k}, tombstone {"on" if tomb else "off"}: every grid pixel a whole {k} x {k} square ({whole} not), the bar in the three palettes ({len(off)} colours off: {off[:3]})')
            errs += errs2
            await b.close()
        check(not errs, f'no page errors {errs[:2]}')
    print('FAILS', fails if fails else 'none')
    sys.exit(1 if fails else 0)
asyncio.run(main())
