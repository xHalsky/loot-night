# Goblin Fuel's music (#409) in Chrome, the page's own output recorded. A whole try in ?fuel with the real mouse and Space (the Trick
# pour's tiers lowered as it goes: each next tier one point over the score banked so far, so each banked combo reaches exactly one): the loop starts with the break and its seam has no click; each tier's stinger plays
# once, at its bank, with the loop 6 dB down under it; the jingle with the result, the loop stopping at its silent beat, which measures
# silent; AGAIN cuts the jingle and starts the loop from its top without a click. Then a night (Thursday) with the break open: the RPG's
# music holds silent under the loop, her footsteps (the game's own step sound, through her side of the door) duck the loop 12 dB and it
# comes back; the tray's speaker silences it; closing the break cuts the loop and brings the RPG's music back. #418: the try-out from the
# title's can: the title's theme holds silent (keeping its place) under the loop, the jingle and AGAIN, and comes back when the jingle ends,
# the break closes and after BACK, with no click. Writes a clip of the try with its sound for Paweł:
# docs/review/goblin-fuel/fuel_music_try.mp4. After `npm run build`.   python3 test/fuelmusic.py [tiers, e.g. 300,1500,3500,6000]
import asyncio, base64, io, math, os, subprocess, sys, tempfile, glob
import numpy as np
from scipy.io import wavfile
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from fueltry import play, X, intro_done   # noqa: E402  (one whole break with the real mouse)
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
URL = 'file://' + os.path.abspath('dist/index.html')
STING = {'fuel_mus_sip': 0.7, 'fuel_mus_gulp': 0.9, 'fuel_mus_chug': 1.4, 'fuel_mus_goblin': 2.2}
SILENT = 8 * 60 / 140
# the tiers follow the pour: the ones reached stay, the next is one point over the score banked so far, the rest out of reach
TIER_STEP = """() => { clearInterval(window.__tierI); let tiers = [1, 1e9, 2e9, 3e9]; window.__lnTrickTiers(tiers);
  window.__tierI = setInterval(() => { const f = window.__lnFluid(); if (!f) return; const s = f.trick, k = tiers.filter(v => v <= s).length;
    if (k < 4 && tiers[k] > s + 1) { tiers = tiers.map((v, i) => i < k ? v : i === k ? s + 1 : 1e9 * i); window.__lnTrickTiers(tiers); } }, 30); }"""
REC0 = """async () => { const L = window.__lootnight; let tap = null; for (let k = 0; k < 400 && !tap; k++) { tap = L.audio.tap(); if (!tap) await new Promise(r => setTimeout(r, 5)); }
  const rec = new MediaRecorder(tap, { mimeType: 'audio/webm' }); window.__rec = { rec, parts: [] }; rec.ondataavailable = e => window.__rec.parts.push(e.data);
  rec.start(); window.__rec.t0 = L.audio.time(); window.__rec.w0 = performance.now();
  window.__fm = []; window.__fmI = setInterval(() => { const f = L.audio.fuelMusic(); window.__fm.push([L.audio.time(), f.dip, f.loop ? 1 : 0]); }, 10);
  return [window.__rec.t0, window.__rec.w0]; }"""
REC1 = """async () => { clearInterval(window.__fmI); const R = window.__rec; R.rec.stop(); await new Promise(r => R.rec.onstop = r);
  const b = new Blob(R.parts), buf = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i++) s += String.fromCharCode(buf[i]); return btoa(s); }"""
fails = []
def check(ok, what):
    print(('ok   ' if ok else 'FAIL ') + what)
    if not ok: fails.append(what)
def db(x): return 20 * math.log10(max(1e-9, x))
def decode(web, d):
    open(os.path.join(d, 'a.webm'), 'wb').write(web)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(d, 'a.webm'), '-ac', '1', '-ar', '48000', os.path.join(d, 'a.wav')], check=True)
    sr, x = wavfile.read(os.path.join(d, 'a.wav')); return sr, x.astype(np.float64) / 32768

async def tryout(b):
    d = tempfile.mkdtemp(); vd = os.path.join(d, 'v'); os.makedirs(vd)
    cx = await b.new_context(viewport={'width': 1280, 'height': 720}, record_video_dir=vd, record_video_size={'width': 1280, 'height': 720})
    pg = await cx.new_page(); w_page = await pg.evaluate("performance.timeOrigin")
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    await pg.goto(URL + '?fuel'); await pg.wait_for_timeout(1200)
    await pg.mouse.click(5, 5)   # a first gesture: the sound starts, and with it the break's loop
    for _ in range(100):
        if await pg.evaluate("()=>['fuel_mus_loop','fuel_mus_sip','fuel_mus_gulp','fuel_mus_chug','fuel_mus_goblin','fuel_mus_jingle'].every(c=>!!window.__lootnight.audio.bufferInfo(c))"): break
        await pg.wait_for_timeout(100)

    await pg.evaluate(TIER_STEP)
    await pg.wait_for_timeout(600)
    first = await pg.evaluate("()=>window.__lootnight.audio.soundLogT().filter(c=>c[0]==='fuel_mus_loop').length")
    check(first == 1, f'the loop starts with the break (once: {first})')
    # AGAIN at once would cut the first try; record from the start of a fresh break instead: close nothing, start the recorder, play
    loop0 = [t for c, t in await pg.evaluate("()=>window.__lootnight.audio.soundLogT()") if c == 'fuel_mus_loop'][-1]
    rec_t0, rec_w0 = await pg.evaluate(REC0)
    await pg.evaluate("()=>window.__lootnight.audio.soundLogT(true)")
    ok = await play(pg, 2, burst=True)
    print('  the try (drawer, grab, open, toss reached):', ok)
    t_end = await pg.evaluate("()=>window.__lootnight.audio.time()")
    await pg.wait_for_timeout(4600)   # into the jingle, past its silent beat
    t_again = await pg.evaluate("()=>window.__lootnight.audio.time()")
    await pg.keyboard.press('Enter')   # AGAIN
    await pg.wait_for_timeout(2500)
    log = await pg.evaluate("()=>window.__lootnight.audio.soundLogT()")
    check(not await pg.evaluate("()=>window.__lootnight.audio.titleLevel()"), '?fuel: no title behind it, no theme (#418)')
    rep = await pg.evaluate("()=>window.__lnFuel().report"); print('  the try: Trick', rep and rep['trick'], 'drunk', rep and round(rep['drunk'] * 100))
    now = await pg.evaluate("()=>window.__lootnight.audio.fuelMusic()")
    web = base64.b64decode(await pg.evaluate(REC1)); fm = await pg.evaluate("()=>window.__fm")
    seam = await pg.evaluate("()=>window.__lootnight.audio.seamStep('fuel_mus_loop')")
    await pg.close(); await cx.close()
    sr, x = decode(web, d)
    at = lambda t: int((t - rec_t0) * sr)
    win = lambda a, b: x[max(0, at(a)):max(0, at(b))]
    rms = lambda a, b: float(np.sqrt(np.mean(win(a, b) ** 2))) if len(win(a, b)) else 0.0
    mus = [(c, t) for c, t in log if c.startswith('fuel_mus')]
    print('  cues:', [(c[9:], round(t - rec_t0, 2)) for c, t in mus])
    st = [(c, t) for c, t in mus if c in STING]
    check([c for c, _ in st] == list(STING), f"each tier's stinger once, in order ({[c[9:] for c, _ in st]})")
    for c, t in st:
        under = [v for (tt, v, _) in fm if t + 0.08 < tt < t + STING[c] * 0.6 - 0.02]
        check(under and abs(db(min(under)) + 6) < 0.8 and abs(db(max(under)) + 6) < 1.2, f"the loop 6 dB down under {c[9:]} ({db(min(under)) if under else 0:.1f} to {db(max(under)) if under else 0:.1f} dB)")
    jg = [t for c, t in mus if c == 'fuel_mus_jingle']
    check(len(jg) == 1 and t_end - 1 < jg[0] < t_end + 0.5, 'the jingle once, with the result')
    if jg:
        j = jg[0]; sil, before = rms(j + SILENT + 0.03, j + 3.83), rms(j + 0.3, j + SILENT - 0.1)
        check(db(sil) < -60 and db(before) > -40, f"the jingle's silent beat measures silent ({db(sil):.0f} dBFS; before it {db(before):.0f})")
        under = [v for (tt, v, _) in fm if j + 0.08 < tt < j + SILENT - 0.05]
        check(under and abs(db(min(under)) + 12) < 0.8, f"the loop 12 dB down under the jingle ({db(min(under)) if under else 0:.1f} dB)")
    # the seam: the loop's own decode, and the recording round every wrap (a click is a step well over the music's own)
    check(seam and seam[0] <= seam[1] * 1.5, f"the loop's seam (step across it {seam[0]:.4f}, the loop's own 99.9% {seam[1]:.4f})")
    dx = np.abs(np.diff(x)); body = np.percentile(dx[at(rec_t0 + 0.5):at(t_end - 1)], 99.99) if at(t_end - 1) > at(rec_t0 + 0.5) else 1
    wraps = [loop0 + 6.857142857 * m for m in range(1, 60)]
    wraps = [w for w in wraps if rec_t0 + 0.2 < w < (jg[0] + SILENT - 0.1 if jg else t_end)]
    worst = max([float(dx[max(0, at(w) - 240):at(w) + 240].max()) for w in wraps] or [0])
    check(worst <= body * 1.3, f'no click at the loop\'s wraps in the recording ({len(wraps)} wraps, the biggest step {worst:.4f}, the music\'s own 99.99% {body:.4f})')
    # AGAIN: the jingle cut, the loop from its top, no click
    again_loop = [t for c, t in mus if c == 'fuel_mus_loop' and t > t_again - 0.1]
    check(len(again_loop) == 1 and now['loop'] and not now['cues'], f'AGAIN starts the loop from its top and nothing else plays ({now})')
    near = float(dx[at(t_again - 0.05):at(t_again + 0.35)].max()) if at(t_again + 0.35) < len(dx) else 0
    check(near <= body * 1.3, f'AGAIN cuts with no click (the biggest step {near:.4f})')
    check(not errs, f'no page errors {errs[:2]}')
    # the clip: Playwright's video of the page with the recording under it
    vids = glob.glob(os.path.join(vd, '*.webm'))
    if vids:
        off = (rec_w0 / 1000)   # seconds from the page's start to the recorder's start
        out = 'docs/review/goblin-fuel/fuel_music_try.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{off:.3f}', '-i', vids[0], '-i', os.path.join(d, 'a.wav'), '-map', '0:v', '-map', '1:a',
                        '-vf', 'crop=800:600:%d:60,fps=30' % ((X + 46) * 2), '-c:v', 'libx264', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', out], check=True)
        print('  wrote', out)

async def night(b):
    pg = await b.new_page(viewport={'width': 1280, 'height': 720})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    ev = lambda js: pg.evaluate(EV, js)
    GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
    go = lambda a, arg=None: pg.evaluate(GO, [a, arg])
    await pg.add_init_script('window.__lnDay = 4; window.__lnTutorials = false'); await pg.goto(URL); await pg.wait_for_timeout(500)
    await pg.mouse.click(5, 5)
    await go('newGame'); await pg.wait_for_timeout(300); await ev("L.launch.skip(); 0"); await go('voiceOk'); await go('howtoClose')
    await ev("g.tipsSeen.push('coach:loot','coach:steps','coach:door','coach:phone','coach:windup','coach:headset','map','phone','dog','inspect:fuel'); n.phoneScript=[]; n.friendsLeft=0; n.dog.nextAt=1e9; n.visit.nextAt=1e9; g.monsters=3; 0")
    for _ in range(60):
        if (await ev("L.audio.musicNow()")) and await pg.evaluate("()=>!!window.__lootnight.audio.bufferInfo('fuel_mus_loop')"): break
        await pg.wait_for_timeout(100)
    m0 = await ev("L.audio.musicNow()")
    await ev("n.game={kind:'monster', stage:'drawer', opened:false, feedback:'', drunk:0, result:null}; n.action='miniGame'; 0"); await pg.wait_for_timeout(1500)
    f = await ev("L.audio.fuelMusic()"); m1 = await ev("L.audio.musicNow()")
    check(f['loop'] and m0 and m0['level'] > 0 and m1['level'] == 0, f"a night: the loop plays and the RPG's music holds silent under it ({m0} -> {m1})")
    await pg.evaluate("()=>{window.__fm=[]; window.__fmI=setInterval(()=>{const L=window.__lootnight; window.__fm.push([L.audio.time(), L.audio.fuelMusic().dip])},10)}")
    t0 = await ev("L.audio.time()")
    for k in range(5): await ev("L.audio.herStep(0.4); 0"); await pg.wait_for_timeout(450 if k < 3 else 800)   # her walk: 0.45 s apart, slow 0.8
    t1 = await ev("L.audio.time()") - 0.8; await pg.wait_for_timeout(2200)
    print('  her side meanwhile:', [(c, round(t - t0, 2)) for c, t in await ev("L.audio.soundLogT()") if t > t0 - 0.5 and c != 'dlg_blip'][:30])
    fm = await pg.evaluate("()=>{clearInterval(window.__fmI); return window.__fm}")
    under = [v for (t, v) in fm if t0 + 0.1 < t < t1]
    after = [v for (t, v) in fm if t > t1 + 1.6]
    check(under and abs(db(min(under)) + 12) < 0.8 and max(under) < 10 ** (-10 / 20), f'her footsteps duck the loop 12 dB ({db(min(under)) if under else 0:.1f} to {db(max(under)) if under else 0:.1f} dB while she walks)')
    check(after and min(after) > 0.95, f'and it comes back after them ({db(min(after)) if after else 0:.1f} dB)')
    await go('music'); await pg.wait_for_timeout(400); fo = await ev("L.audio.fuelMusic()")   # the tray's speaker off
    check(not fo['on'] and not fo['loop'], f"the tray's speaker off silences the loop ({fo})")
    await go('music'); await pg.wait_for_timeout(600); fo = await ev("L.audio.fuelMusic()")
    check(fo['on'] and fo['loop'], f"and back on, it plays again ({fo})")
    await ev("L.S.g.night.game=null; L.S.g.night.action='none'; 0"); await pg.wait_for_timeout(1200)   # the break closed (as its close box does)
    f2 = await ev("L.audio.fuelMusic()"); m2 = await ev("L.audio.musicNow()")
    check(not f2['on'] and m2 and m2['level'] > 0, f"closing the break cuts the loop and the RPG's music comes back ({f2}, {m2})")
    check(not errs, f'a night: no page errors {errs[:2]}')
    await pg.close()

async def title(b):
    """#418: the try-out opened from the title's can (a real click): the title's theme holds silent (keeping its place) under the loop and the
    jingle and through AGAIN, comes back when the jingle ends, when the break closes to the card (Esc) and after BACK; no click at any of it."""
    d = tempfile.mkdtemp()
    pg = await b.new_page(viewport={'width': 1280, 'height': 720})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
    ev = lambda js: pg.evaluate(EV, js); tl = lambda: ev("L.audio.titleLevel()"); now = lambda: ev("L.audio.time()")
    await pg.goto(URL); await intro_done(pg)
    for _ in range(100):
        l = await tl()
        if l and l['gain'] > 0.95: break
        await pg.wait_for_timeout(100)
    check(l and l['gain'] > 0.95, f"the title's theme plays at full ({l})")
    for _ in range(100):   # the break's music decoded (a cold title loads it after its own)
        if await pg.evaluate("()=>['fuel_mus_loop','fuel_mus_jingle'].every(c=>!!window.__lootnight.audio.bufferInfo(c))"): break
        await pg.wait_for_timeout(100)
    lp = (await ev("L.audio.loopPoints()"))['title_theme']; LL = lp[1] - lp[0]
    rec_t0, _ = await pg.evaluate(REC0)
    await pg.evaluate("()=>{window.__tl=[]; window.__tlI=setInterval(()=>{const L=window.__lootnight, t=L.audio.titleLevel(); window.__tl.push([L.audio.time(), t ? t.gain : 0, t ? t.pos : 0, L.audio.fuelMusic().on ? 1 : 0])},10)}")
    await pg.wait_for_timeout(1500)
    marks = {}
    async def mark(k): marks[k] = await now()
    for _ in range(40):   # pointed at, the can lights up: then the click
        await pg.mouse.move((12 + 9) * 2, (293 + 20) * 2); await pg.wait_for_timeout(100)
        if await pg.evaluate("()=>window.__lnFuel().canHot"): break
    await mark('open'); await pg.mouse.down(); await pg.mouse.up()
    await pg.wait_for_timeout(2500)
    st = await pg.evaluate("()=>window.__lnFuel()"); f = await ev("L.audio.fuelMusic()")
    check(st['on'] and not st['link'] and f['loop'], f"a real click on the title's can: the try-out and its loop ({st['phase']}, {f})")
    async def throw():
        await ev("n.game.stage='toss'; n.game.opened=true; 0"); await pg.wait_for_timeout(700)
        await pg.evaluate("()=>window.__lnThrow(629, -561)")   # a miss
        for _ in range(100):
            if await pg.evaluate("()=>window.__lnFuel().phase") == 'end': break
            await pg.wait_for_timeout(30)
    await throw(); await mark('jingle1'); await pg.wait_for_timeout(1200)
    await mark('again'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(2000)   # AGAIN while the jingle still plays
    await throw(); await mark('jingle2')
    for _ in range(100):   # the jingle ends under the card
        if not (await ev("L.audio.fuelMusic()"))['on']: break
        await pg.wait_for_timeout(50)
    await mark('jingleEnd'); await pg.wait_for_timeout(1500)
    await mark('again2'); await pg.keyboard.press('Enter'); await pg.wait_for_timeout(2000)
    await mark('esc'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(1500)   # Esc in the break: closed to the card
    await mark('back'); await pg.keyboard.press('Escape'); await pg.wait_for_timeout(1500)   # Esc on the card: BACK to the title
    await mark('end')
    await pg.evaluate("()=>clearInterval(window.__tlI)"); tls = await pg.evaluate("()=>window.__tl")
    cues = await pg.evaluate("()=>window.__lootnight.audio.soundLogT()")
    on_title = await ev("L.S.g.screen === 'title' && !window.__lnFuel().on")
    web = base64.b64decode(await pg.evaluate(REC1)); await pg.close()
    sr, x = decode(web, d); dx = np.abs(np.diff(x))
    at = lambda t: max(0, int((t - rec_t0) * sr))
    span = lambda a, b: [r for r in tls if a <= r[0] <= b]
    gmax = lambda a, b: max([r[1] for r in span(a, b)] or [1])
    gmin = lambda a, b: min([r[1] for r in span(a, b)] or [0])
    check(gmax(marks['open'] + 1.0, marks['jingle1']) < 0.01, f"held silent under the loop (its gain at most {gmax(marks['open'] + 1.0, marks['jingle1']):.4f})")
    check(gmax(marks['jingle1'], marks['again'] + 1.8) < 0.01, f"held under the jingle and through AGAIN (at most {gmax(marks['jingle1'], marks['again'] + 1.8):.4f})")
    jend = [r[0] for r in span(marks['jingle2'], marks['jingleEnd'] + 0.1) if r[3] == 0]
    check(jend and gmin(jend[0] + 0.8, marks['again2']) > 0.95, f"back at full once the jingle ends, under the card (at least {gmin(jend[0] + 0.8, marks['again2']) if jend else 0:.3f})")
    check(gmax(marks['again2'] + 1.0, marks['esc']) < 0.01, f"AGAIN: held again under the new loop (at most {gmax(marks['again2'] + 1.0, marks['esc']):.4f})")
    check(gmin(marks['esc'] + 0.8, marks['back']) > 0.95, f"back when the break closes to the card (Esc) (at least {gmin(marks['esc'] + 0.8, marks['back']):.3f})")
    check(on_title and gmin(marks['back'] + 0.3, marks['end']) > 0.95, f"back on the title after BACK, at full (at least {gmin(marks['back'] + 0.3, marks['end']):.3f})")
    # keeping its place: its position runs on with the clock all the way (a restart would jump back to the loop's start)
    worst = max(abs(((b_[2] - a_[2]) - (b_[0] - a_[0]) + LL / 2) % LL - LL / 2) for a_, b_ in zip(tls, tls[1:]))
    check(worst < 0.02, f"it keeps its place: its position follows the clock through all of it (worst {worst * 1000:.1f} ms)")
    # no click: the steps in the output round each hold and return, against the theme's own
    # (the hold and the returns share the moment with the break's loop starting or stopping: the bar is the louder of the two musics' own)
    # the bar: the biggest step the music makes on its own in any window as long (the theme alone, then the loop with the theme held)
    W = int(0.65 * sr)
    def own(a, b):
        seg = dx[at(a):at(b)]; return max([float(seg[i:i + W].max()) for i in range(0, max(1, len(seg) - W), W // 2)] or [0])
    body = max(own(rec_t0 + 0.2, marks['open'] - 0.1), own(marks['open'] + 1.0, marks['jingle1'] - 0.2))
    # the glide (a 0.15 s time constant) changes at most 1/0.15 a second; the samples' own spacing (the page can stall a moment as the
    # try-out opens) is on the audio clock
    rate = lambda p_: abs(p_[1][1] - p_[0][1]) / max(1e-3, p_[1][0] - p_[0][0])
    jat = max(zip(tls, tls[1:]), key=rate)
    check(rate(jat) < 1.1 / 0.15, f"the theme's gain glides, never jumps (fastest {rate(jat):.2f} a second, at {jat[0][0] - rec_t0:.2f} s: {jat[0][1]:.3f} -> {jat[1][1]:.3f} over {(jat[1][0] - jat[0][0]) * 1000:.0f} ms)")
    for k in ('open', 'esc', 'back'):
        seg = dx[at(marks[k] - 0.05):at(marks[k] + 0.6)]; w = float(seg.max()); wt = marks[k] - 0.05 + int(seg.argmax()) / sr
        near = [(c, round(t - wt, 3)) for c, t in cues if abs(t - wt) < 0.15]
        check(w <= body * 1.15, f"no click at the {'hold' if k == 'open' else 'return'} ({k}: the biggest step {w:.4f} at +{wt - marks[k]:.3f} s, the music's own in 0.65 s {body:.4f}; sounds starting by it {near})")
    if jend:
        w = float(dx[at(jend[0] - 0.05):at(jend[0] + 0.6)].max())
        check(w <= body * 1.15, f"no click as it comes back after the jingle (the biggest step {w:.4f})")
    check(not errs, f'the title: no page errors {errs[:2]}')
    out = 'docs/review/goblin-fuel/fuel_title_hold.mp3'   # for Paweł's ear: the theme, the click on the can, the hold, the jingle, the return, BACK
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(d, 'a.wav'), '-c:a', 'libmp3lame', '-b:a', '128k', out], check=True); print('  wrote', out)

async def main():
    os.makedirs('docs/review/goblin-fuel', exist_ok=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        await tryout(b)
        await night(b)
        await title(b)
        await b.close()
    print('\nall Goblin Fuel music checks passed' if not fails else f'\n{len(fails)} failed'); raise SystemExit(1 if fails else 0)
asyncio.run(main())
