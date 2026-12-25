# She leaves in what she wore (#569; docs/design/leave-outfits.md) in Chrome at x2 and x3. Every kind of visit from every room, set up by
# hand: what she wears at the door, and whatever is drawn after the visit ends, is the same outfit, or the door shuts at once. Then three
# played by the rules: a snack run from the kitchen at 22:00 (the plate), a cuddle ask after a shower (friendly; refused, annoyed), and the
# couch fakeout from the lean (the real mouse) to the door: pink on the couch, pink at the door, believed (she walks away in it) and
# caught (the door shuts at once). A sheet of each: test/shots/herwear/. Run after `npm run build`.
import asyncio, base64, os, io, sys
from playwright.async_api import async_playwright
from PIL import Image
src = open('test/doorsprites.py').read(); exec(src[src.index('GO = '):src.index('CASES = [')]); OUT = 'test/shots/herwear'; fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
WEAR = {'tank_door': 'tank', 'come_to_bed': 'tank', 'leaving_tank': 'tank', 'towel': 'towel', 'towel_happy': 'towel', 'leaving_towel': 'towel', 'pink_door': 'pink', 'fake_jump': 'pink', 'fake_leaving': 'pink', 'fake_peek': 'peek'}
wear = lambda i: None if not i else WEAR.get(i.replace('her_', '', 1), 'tee')
R = lambda kind, res, x='': f"n.visit.kind='{kind}'; n.visit.result='{res}'; {x}"
CHAT = "n.visit.chat={order:[0,1,2], asked:0, good:0, bad:0, t:8, line:'\"Hm?\"', last:-1, react:null}; "
KINDS = {'believed': R('peek', 'pass'), 'caught': R('peek', 'caught'), 'forgiven': R('peek', 'forgiven'), 'just looks': R('peek', 'look'), 'aside, sweet': R('peek', 'quipDone') + Q('peek', 0) + "n.visit.result='quipDone'; ",
         'aside, rude': R('peek', 'quipDone') + Q('peek', 2) + "n.visit.result='quipDone'; ", 'chat': R('chat', 'chat', CHAT), 'chat, good': R('chat', 'chatGood'), 'chat, bad': R('chat', 'chatBad'), 'snack': R('snack', 'offer'), 'snack, taken': R('snack', 'snackOk'),
         'tea': R('snack', 'offer', 'n.visit.tea=true; '), 'cuddle ask': R('cuddle', 'ask'), 'cuddle, refused': R('cuddle', 'refused'), 'back from a cuddle': R('cuddle', 'cuddleGood'), 'tease, happy': R('tease', 'kissed'), 'tease, ignored': R('tease', 'pout')}
WANT = {('shower', k): 'towel' for k in KINDS} | {('bath', k): 'towel' for k in KINDS} | {(w, k): 'tee' for w in ('shower', 'bath') for k in ('snack', 'snack, taken', 'tea', 'back from a cuddle')} | {('A', k): 'pink' for k in ('believed', 'caught', 'forgiven', 'just looks', 'aside, sweet', 'aside, rude', 'chat', 'chat, good', 'chat, bad')}
WANT |= {(w, k): 'tank' for w in ('yoga', 'mask') for (a, k) in list(WANT) if a == 'A'}   # #594: she checks on him or asks about work
ONCE = [('towel ignored', "n.visit.ask='towel'; n.visit.from='shower'; ", 'towel'), ('wine ignored', "n.visit.ask='wine'; n.visit.from='bath'; ", 'towel'), ('come to bed', R('tease', 'kissed', "n.visit.bed=true; n.visit.from='night'; "), 'tank'), ('the walk-by', R('night', 'night', "n.visit.from='night'; "), 'tank'),
        ('the tease fakeout, looked at', R('tease', 'kissed', "n.visit.esc=true; n.visit.fakeout='jump'; "), 'pink'), ('the tease fakeout, ignored', R('tease', 'pout', "n.visit.esc=true; n.visit.fakeout='peek'; "), 'peek')]
async def night(b, k, day=5):
    pg = await b.new_page(viewport={'width': 640 * k, 'height': 360 * k}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
    await pg.add_init_script(f'window.__lnDay = {day}; window.__lnTutorials = false'); await pg.goto('file://' + os.path.abspath('dist/index.html')); await pg.wait_for_timeout(600)
    await go('newGame'); await pg.wait_for_timeout(200); await go('howtoClose'); await ev(QUIET + "; n.turn=null; n.quips=99; if (n.note) n.note.state='gone'; 0"); await go('portal'); await pg.wait_for_timeout(900); await pg.mouse.move(600 * k, 300)
    return pg, go, ev, errs
CA = "()=>window.__lnCaught()"
SAID = "(n.say || []).forEach(s => { s.t = 0.2; }); 0"   # her line typed to its end, for the stills
ID = "(L.doorSprite() || {}).id || null"
HER = {open(f'src/assets/her/placeholder/{f}', 'rb').read(): f[:-4] for f in os.listdir('src/assets/her/placeholder')}
lean_id = lambda u: HER.get(base64.b64decode(u.split(',')[1]), '?') if ',' in u else u
async def after(ev, pg, sec=1.3):   # everything drawn in the doorway after the visit ends
    seen = []
    for _ in range(int(sec / 0.05)):
        i = await ev(ID)
        if i not in seen: seen.append(i)
        await pg.wait_for_timeout(50)
    return seen
async def main():
    os.makedirs(OUT, exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for k in (2, 3):
            pg, go, ev, errs = await night(b, k); shots = []; clip = {'x': 0, 'y': 0, 'width': 148 * k, 'height': 185 * k}; n = bad = 0; shut = []
            todo = [(f'{fr}: {nm}', BASE + js + f"n.visit.from='{'tv' if fr == 'A' else fr}'; n.fake={repr('A') if fr == 'A' else 'undefined'}; ", WANT.get((fr, nm), 'tee')) for fr in ('tv', 'tea', 'yoga', 'mask', 'shower', 'bath', 'A') for nm, js in KINDS.items()] + [(nm, BASE + "n.fake=undefined; " + js, want) for nm, js, want in ONCE]
            for nm, js, want in todo:
                await ev("n.visit.stage='idle'; n.visit.fakeout=undefined; 0"); await pg.wait_for_timeout(40); await ev(js + "n.say=[]; g.timeScale=0.001; 0"); await pg.wait_for_timeout(120); await ev(SAID); await pg.wait_for_timeout(40); at = await ev(ID); keep = k == 2 or not nm.startswith(('yoga', 'mask'))
                a = Image.open(io.BytesIO(await pg.screenshot(clip=clip))).convert('RGB') if keep else None
                await ev("n.visit.stage='idle'; 0"); await pg.wait_for_timeout(110); await ev(SAID); await pg.wait_for_timeout(40); lv = await ev(ID); c = Image.open(io.BytesIO(await pg.screenshot(clip=clip))).convert('RGB') if keep else None
                ok = wear(at) == want and wear(lv) in (None, want); n += 1; bad += not ok
                if not ok: check(False, f'x{k} {nm}: {want} at the door ({at}), leaving {lv}')
                if lv is None: shut.append(nm)
                if keep and (nm.split(':')[0] in ('shower', 'A') or nm in [o[0] for o in ONCE] or nm in ('tea: snack', 'tea: believed', 'tea: tea', 'tv: believed')): shots.append((a, c)); a.save(f'{OUT}/{nm.replace(": ", "_").replace(", ", "_").replace(" ", "_")}_door_x{k}.png'); c.save(f'{OUT}/{nm.replace(": ", "_").replace(", ", "_").replace(" ", "_")}_leave_x{k}.png')
            check(not bad, f'x{k}: {n} visits, the same outfit at the door and leaving; the door shuts at once after {len(shut)}: {", ".join(shut)}')
            W, H = 148 * k, 185 * k; S = Image.new('RGB', ((W * 2 + 12) * 6, (H + 8) * ((len(shots) + 5) // 6)), (20, 18, 24))
            for i, (a, c) in enumerate(shots): S.paste(a, ((i % 6) * (W * 2 + 12), (i // 6) * (H + 8))); S.paste(c, ((i % 6) * (W * 2 + 12) + W + 2, (i // 6) * (H + 8)))
            S.save(f'{OUT}/sheet_x{k}.png'); check(not errs, f'x{k}: no page errors {errs[:2]}'); await pg.close()
            # by the rules
            pg, go, ev, errs = await night(b, k)
            LIVE = "g.timeScale=1; n.visit.stage='idle'; n.visit.fakeout=undefined; n.say=[]; n.fake='B'; n.apt.moving=0; n.apt.asleep=false; n.apt.t=60; n.apt.dur=90; n.mood=10; "
            async def door(sec=15):
                for _ in range(int(sec * 20)):
                    if await ev("n.visit.stage === 'in'"): return True
                    await pg.wait_for_timeout(50)
                return False
            await ev(LIVE + "n.clock=22*60; n.apt.activity='tea'; n.apt.room='kitchen'; n.monitor='excel'; 0"); await go('dbgVisit', 'snack'); got = await door(); await pg.wait_for_timeout(300); i = await ev(ID)
            check(got and i in ('her_plate', 'her_tea'), f'x{k}: a snack run from the kitchen at 22:00: {i}'); await pg.screenshot(path=f'{OUT}/snack_2200_x{k}.png')
            await ev(LIVE + "n.apt.activity='shower'; n.apt.room='bathroom'; n.monitor='excel'; 0"); await pg.wait_for_timeout(1200); await go('dbgVisit', 'cuddle'); got = await door(); await pg.wait_for_timeout(500); i = await ev(ID); await pg.screenshot(path=f'{OUT}/cuddle_ask_x{k}.png')
            await go('cuddle', '0'); await pg.wait_for_timeout(200); j = await ev(ID); r = await ev("n.visit.result"); await pg.screenshot(path=f'{OUT}/cuddle_refused_x{k}.png')
            check(got and i == 'her_towel_happy' and j == 'her_towel', f'x{k}: a cuddle ask after a shower: {i}; refused ({r}): {j}'); lv = await after(ev, pg, 6); check({wear(x) for x in lv} <= {None, 'towel'}, f'x{k}: ...and leaves in it ({lv})')
            # #594: she comes by herself from yoga and the mask, and he wakes her: the tank top at the door, full screen and walking away; believed too
            for nm, st in (('yoga', "n.apt.activity='yoga'; n.apt.room='living'; "), ('mask', "n.apt.activity='mask'; n.apt.room='bathroom'; "), ('woken', "n.apt.activity='sleep'; n.apt.room='bedroom'; n.apt.asleep=true; n.apt.textSent=true; n.apt.wake=200; ")):
                for mon in ('game', 'excel'):
                    await ev(LIVE + st + f"n.quips=99; n.mood=45; g.goodwill=0; n.monitorOff=0; n.switching=null; n.monitor='{mon}'; n.apt.calm=0; n.apt.calmHard=false; n.apt.lastVisitEnd=-1e9; n.visit.woke=false; " + ("" if nm == 'woken' else "n.apt.forceDoor=true; n.apt.forceKind='peek'; n.apt.t=0.02; ") + "0")
                    got = await door(); at = []; pic = None
                    for _ in range(260):
                        q = await ev(f"n.q4.lastAct = n.threat; [n.visit.stage, {ID}, n.visit.from, n.visit.kind, n.visit.result]")
                        if q[0] != 'in': break
                        if q[1] and q[1] not in at: at.append(q[1]); await pg.wait_for_timeout(120); await pg.screenshot(path=f'{OUT}/tank_{nm}_{"caught" if mon == "game" else "believed"}_door_x{k}.png')
                        if q[4] == 'caught' and not pic and (await pg.evaluate(CA))['t'] > 1.2:
                            pic = (await pg.evaluate(CA))['pic']; await pg.screenshot(path=f'{OUT}/tank_{nm}_caught_full_x{k}.png'); await pg.mouse.click(600 * k, 300)
                        await pg.wait_for_timeout(40); last = q
                    await pg.wait_for_timeout(150); await pg.screenshot(path=f'{OUT}/tank_{nm}_{"caught" if mon == "game" else "believed"}_leaving_x{k}.png'); lv = await after(ev, pg)
                    check(got and at == ['her_tank_door'] and 'her_leaving_tank' in lv and {wear(x) for x in lv} <= {None, 'tank'} and (last[4], pic) == (('caught', 'caught_tank') if mon == 'game' else (last[4], None)), f'x{k}: {nm}, {"caught" if mon == "game" else "believed"} ({last[2:]}): at the door {at}, full screen {pic}, leaving {lv}')
                    await ev("n.visit.stage='idle'; n.lap=null; n.apt.asleep=false; 0"); await pg.wait_for_timeout(2500)
            await ev(LIVE + "n.apt.activity='tv'; n.apt.room='living'; n.apt.ajar=true; n.apt.calm=99; n.apt.calmHard=true; n.monitor='game'; g.tipsSeen.push('lean:first'); 0"); await pg.wait_for_timeout(600); grab = None
            for yy in range(120 * k // 2, 420 * k // 2, 10 * k):
                for xx in range(60 * k // 2, 260 * k // 2, 10 * k):
                    await pg.mouse.move(xx, yy); await pg.wait_for_timeout(10)
                    if await pg.evaluate("()=>document.getElementById('herArea').style.cursor") == 'grab': grab = (xx, yy); break
                if grab: break
            for mon in ('excel', 'game'):
                await ev(LIVE + "g.fakes=[]; n.fake=undefined; n.apt.activity='tv'; n.apt.room='living'; n.apt.ajar=true; n.apt.calm=99; n.apt.calmHard=true; n.monitor='game'; g.tipsSeen.push('lean:first'); 0"); await pg.wait_for_timeout(300)
                await pg.mouse.move(*grab); await pg.mouse.down(); await pg.wait_for_timeout(1900); a = lean_id(await ev("(L.leanHer() || {}).src || ''")); fk = await ev("n.fake")
                await ev("n.lean.u=L.leanSpot().u; n.lean.look='tell'; n.lean.lookT=0.05; 0"); await pg.wait_for_timeout(350); s = lean_id(await ev("(L.leanHer() || {}).src || ''")); await pg.screenshot(path=f'{OUT}/fakeA_{mon}_couch_x{k}.png')
                for _ in range(80):
                    if await ev("!!n.leanSpotted"): break
                    await pg.wait_for_timeout(50)
                await pg.mouse.up(); await ev(f"n.monitor='{mon}'; n.catches=0; n.quips=99; n.mood=45; 0"); got = await door(); at = []   # her Mood yellow: a believed visit in the green can end on his lap (LAP_CHANCE), no walk-away
                for _ in range(200):
                    st = await ev(f"n.q4.lastAct = n.threat; [n.visit.stage, {ID}]")
                    if st[0] != 'in': break
                    if st[1] is None and await ev("n.visit.result === 'caught' && !(n.scare > 0)"): await pg.mouse.click(600 * k, 300)   # the caught screen holds till a click; the doorway is behind it
                    if st[1] not in at: at.append(st[1]); await pg.screenshot(path=f'{OUT}/fakeA_{mon}_door_x{k}.png')
                    await pg.wait_for_timeout(40)
                res = await ev("n.visit.result"); lv = await after(ev, pg); pink = {'pink'}
                check(fk == 'A' and got and {wear(x) for x in at if x} == pink and {wear(x) for x in lv} <= {None, 'pink'} and (('her_fake_leaving' in lv) == (mon == 'excel')), f'x{k}: the couch fakeout, {"believed" if mon == "excel" else "caught"} ({res}): on the couch {a}, spotted {s}; at the door {at}; leaving {lv}')
                await ev("n.visit.stage='idle'; n.lap=null; 0"); await pg.wait_for_timeout(400)
            check(not errs, f'x{k}: no page errors, played {errs[:2]}'); await pg.close()
        await b.close()
    print(f'FAIL {len(fails)}' if fails else 'PASS'); sys.exit(1 if fails else 0)
asyncio.run(main())
