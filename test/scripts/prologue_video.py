# The opener, played through as a player would (#271): a video with her TV and the pad (the game's own output, recorded from
# its audio tap and laid over the page's video), and stills of both states (smiling, eyebrow raised) and the blink.
# Writes test/shots/prologue_opener.mp4 (choice 2, "all yours": the raised eyebrow) and prologue_smile.png / prologue_brow.png /
# prologue_blink.png. Run after `npm run build`; needs ffmpeg.
import asyncio, os, base64, subprocess, time, glob, shutil
from playwright.async_api import async_playwright
EV = "js=>{const L=window.__lootnight, S=L.S, g=S.g, n=g.night; return eval(js)}"
URL = 'file://' + os.path.abspath('dist/index.html')
REC = """async () => {
  const s = window.__lootnight.audio.tap(), r = new MediaRecorder(s, { mimeType: 'audio/webm' }), parts = [];
  r.ondataavailable = (e) => parts.push(e.data); r.start();
  window.__recStop = () => new Promise((res) => { r.onstop = async () => { const b = new Blob(parts); const buf = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < buf.length; i += 8192) s += String.fromCharCode(...buf.subarray(i, i + 8192)); res(btoa(s)); }; r.stop(); });
  return true;
}"""
async def main():
    os.makedirs('test/shots', exist_ok=True); shutil.rmtree('/tmp/prov', ignore_errors=True)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'])
        t0 = time.time()
        cx = await b.new_context(viewport={'width': 1280, 'height': 720}, record_video_dir='/tmp/prov', record_video_size={'width': 1280, 'height': 720})
        await cx.add_init_script("window.__lnTutorials = true")
        pg = await cx.new_page(); ev = lambda js: pg.evaluate(EV, js)
        await pg.goto(URL); await pg.wait_for_timeout(500)
        for _ in range(200):
            if await ev("L.title().introDone"): break
            await pg.wait_for_timeout(50)
        await pg.evaluate(REC); ta = time.time() - t0
        await pg.keyboard.press('Enter')
        for _ in range(100):
            if await ev("L.prologue.on()"): break
            await pg.wait_for_timeout(50)
        await ev("L.prologue.couch()")
        async def line_done():
            for _ in range(200):
                if await ev("L.prologue.done()"): break
                await pg.wait_for_timeout(50)
            await pg.wait_for_timeout(1200)   # reads it
        async def blink_still():
            for _ in range(400):
                if (await ev("L.prologue.view().blink")):
                    await pg.screenshot(path='test/shots/prologue_blink.png'); return
                await pg.wait_for_timeout(20)
        await line_done(); await pg.screenshot(path='test/shots/prologue_smile.png'); await blink_still(); await pg.keyboard.press('Space')
        await line_done(); await pg.keyboard.press('Space')
        await line_done()
        h = (await ev("L.prologue.hits()"))[1]; await pg.mouse.click((h['x'] + h['w'] / 2) * 2, (h['y'] + h['h'] / 2) * 2)
        await line_done(); await pg.screenshot(path='test/shots/prologue_brow.png'); await pg.keyboard.press('Space')
        await line_done(); await pg.keyboard.press('Space')
        await line_done(); await pg.keyboard.press('Space')
        await pg.wait_for_timeout(2500)
        data = await pg.evaluate("()=>window.__recStop()")
        await cx.close()
        open('/tmp/prov_audio.webm', 'wb').write(base64.b64decode(data))
        vid = sorted(glob.glob('/tmp/prov/*.webm'))[0]
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vid, '-itsoffset', f'{ta:.2f}', '-i', '/tmp/prov_audio.webm', '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', '-c:a', 'aac', '-b:a', '128k', '-shortest', 'test/shots/prologue_opener.mp4'], check=True)
        print('wrote test/shots/prologue_opener.mp4', round(ta, 2))
        await b.close()
asyncio.run(main())
