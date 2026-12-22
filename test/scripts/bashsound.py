# Bash's sound in the game's own mix (#562): the page's output recorded in Chrome while Dutch fights with the music on, the real key 1 every 2.6 s.
# How far a Bash stands over the fight around it, over Dutch's own sword blows, over the music alone, for good speakers (K-weighted, BS.1770)
# and for a laptop's (nothing under 220 Hz). Clips: test/shots/bash/bash_<label>_<monday|party>.mp3. After `npm run build`.
#   python3 test/scripts/bashsound.py [label] [html]
import asyncio, base64, os, re, subprocess, sys
import numpy as np
from scipy import signal
from playwright.async_api import async_playwright
LABEL = sys.argv[1] if len(sys.argv) > 1 else 'now'; HTML = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else 'dist/index.html'); OUT = 'test/shots/bash'; SR = 48000; N = 10
GO = "([a,arg])=>{const e=document.createElement('button'); e.dataset.act=a; if(arg!=null) e.dataset.arg=arg; document.getElementById('stage').appendChild(e); e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0})); e.remove()}"
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
REC0 = """async () => { const L = window.__lootnight; const s = L.audio.tap(), c = new AudioContext({sampleRate: 48000}), src = c.createMediaStreamSource(s), sp = c.createScriptProcessor(4096, 2, 1);
  window.__pcm = []; window.__t0 = null; sp.onaudioprocess = e => { const a = e.inputBuffer.getChannelData(0), b = e.inputBuffer.getChannelData(1); if (window.__t0 == null) window.__t0 = L.audio.time(); const m = new Float32Array(a.length); for (let i = 0; i < m.length; i++) m[i] = (a[i] + b[i]) / 2; window.__pcm.push(m); };
  src.connect(sp); sp.connect(c.destination); window.__recC = c; }"""
REC1 = """() => { const n = window.__pcm.reduce((a, b) => a + b.length, 0), o = new Float32Array(n); let i = 0; for (const p of window.__pcm) { o.set(p, i); i += p.length; } window.__recC.close();
  const u = new Uint8Array(o.buffer); let s = ''; for (let k = 0; k < u.length; k += 32768) s += String.fromCharCode(...u.subarray(k, k + 32768)); return [btoa(s), window.__t0]; }"""
def kw(x):
    x = signal.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x)
    return signal.lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], x)
LAP = signal.butter(4, [220, 9000], 'band', fs=SR, output='sos')
def env(x, w): n = int(w * SR); c = np.cumsum(np.concatenate([[0], x ** 2])); return 10 * np.log10((c[n:] - c[:-n]) / n + 1e-12)
def at(e, t, a, b): i, j = max(0, int((t + a) * SR)), int((t + b) * SR); return e[i:j].max() if j > i and i < len(e) else np.nan
async def main():
    os.makedirs(OUT, exist_ok=True); low, peak = 99, 0
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        for scene, day in (('monday', 0), ('party', 4)):
            pg = await b.new_page(viewport={'width': 1280, 'height': 720}); errs = []; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            go = lambda a, arg=None: pg.evaluate(GO, [a, arg]); ev = lambda js: pg.evaluate(EV, js)
            await pg.add_init_script(f"window.__lnDay = {day}; window.__lnTutorials = false")
            await pg.goto('file://' + HTML); await pg.wait_for_timeout(500); await pg.mouse.click(640, 360); await pg.evaluate("()=>window.__lootnight.audio.init()")
            await go('newGame'); await pg.wait_for_timeout(300); await go('howtoClose'); await ev("n.note = null; g.realLifeOff = true; n.turn = null; g.tipsSeen.push('windup'); 0"); await go('portal')
            for _ in range(150):
                if await ev("n.location==='dungeon' && n.phase==='battle'"): break
                await pg.wait_for_timeout(100)
            HOLD = "n.enemies.forEach(e=>{e.hp=e.maxHp=99999; e.shield=false; e.stunned=0; e.marks={}}); g.heroes.forEach(h=>{h.hp=9999})"
            await ev(HOLD + "; 0"); await pg.wait_for_timeout(4000)   # the music's fade in
            await pg.evaluate(REC0); await pg.wait_for_timeout(600); await pg.evaluate("()=>window.__lootnight.audio.soundLogT(true)")
            for _ in range(N):
                await ev(HOLD + "; const k=g.heroes.find(h=>h.id==='knight'); k.cd=[0,0,0,0]; 0"); await pg.keyboard.press('1'); await pg.wait_for_timeout(2600)
            log = await pg.evaluate("()=>window.__lootnight.audio.soundLogT()")
            await ev("n.enemies.forEach(e=>e.atb=-1e9); g.heroes.forEach(h=>{h.atb=-1e9; h.cd=[99,99,99,99]}); 0"); await pg.wait_for_timeout(2500); mus0 = await pg.evaluate("()=>window.__lootnight.audio.time()"); await pg.wait_for_timeout(5000)
            pcm, t0 = await pg.evaluate(REC1); x = np.frombuffer(base64.b64decode(pcm), np.float32).astype(float); t0 -= 4096 / SR
            bash = [t - t0 + 0.12 for c, t in log if c == 'rpg_bash']; slash = [t - t0 + 0.03 for c, t in log if c == 'rpg_slash' and all(abs(t - t0 - q) > 0.7 for q in bash)]
            print(f'{LABEL} {scene}: {len(bash)} Bashes, {len(slash)} sword blows, errors {errs or "none"}')
            for name, y in (('speakers', kw(x)), ('laptop', kw(signal.sosfilt(LAP, x)))):
                e5, e2 = env(y, .05), env(y, .3); B = np.array([at(e5, t, -.04, .12) for t in bash]); B2 = np.array([at(e2, t, -.05, .12) for t in bash])
                near = np.array([np.median(e5[int((t - .9) * SR):int((t - .25) * SR)]) if t > .95 else np.nan for t in bash]); Sl = np.array([at(e5, t, -.04, .1) for t in slash]); m = e5[int((mus0 - t0) * SR):]
                print(f'   {name:8s} Bash {np.median(B):6.1f} dB (50 ms; {B.min():.1f} to {B.max():.1f}), 300 ms {np.median(B2):6.1f} | over the fight just before {np.nanmedian(B - near):+5.1f} | over a sword blow {np.median(B) - np.median(Sl) if len(Sl) else float("nan"):+5.1f} | over the music alone {np.median(B) - np.median(m):+5.1f}')
            low = min(low, np.median(B) - np.median(Sl)); peak = max(peak, np.abs(x).max())
            print(f'   peak {20 * np.log10(np.abs(x).max() + 1e-9):.1f} dBFS')
            pcm16 = (np.clip(x * 2.2, -1, 1) * 32767).astype(np.int16).tobytes()   # (the clip 7 dB up, for listening)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-t', '14', '-b:a', '128k', f'{OUT}/bash_{LABEL}_{scene}.mp3'], input=pcm16, check=True)
            np.save(f'/tmp/bash_{LABEL}_{scene}.npy', x); await pg.close()
        await b.close()
    ok = low >= 7 and peak < 0.9; print(('ok   ' if ok else 'FAIL ') + f'a Bash is at least 7 dB over a sword blow in both fights ({low:+.1f}) and nothing clips'); raise SystemExit(0 if ok else 1)
asyncio.run(main())
