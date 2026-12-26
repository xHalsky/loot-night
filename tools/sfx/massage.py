#!/usr/bin/env python3
"""The foot massage and the wine (claude/loot-night-massage.md, #621, #622): placeholder sounds, Paweł redoes them. Her voice is the game's own murmur (her_ask.py: the same throat, the same pitch), opened up for a sigh, a
giggle and an "Ow!"; her breath and the rubbing are noise through it. The cushion, the foam and the glass are real CC0 recordings (tools/sfx/massage/SOURCES.md).
   python3 tools/sfx/massage.py [out folder]"""
import os, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from her_ask import glottal, reson, nasal, env, contour, vib, SR
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'src', 'assets', 'sfx'); rng = np.random.default_rng(621)
def rec(n, rate=1.0):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, 'massage', n + '.flac'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True); x = np.frombuffer(r.stdout, np.float32).astype(float)
    return np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
def lp(x, f): X = np.fft.rfft(x, len(x) + 4096); q = np.fft.rfftfreq(len(x) + 4096, 1 / SR); return np.fft.irfft(X / np.sqrt(1 + (q / f) ** 4), len(x) + 4096)[:len(x)]
def hp(x, f): X = np.fft.rfft(x, len(x) + 4096); q = np.fft.rfftfreq(len(x) + 4096, 1 / SR); return np.fft.irfft(X * np.sqrt((q / f) ** 4 / (1 + (q / f) ** 4)), len(x) + 4096)[:len(x)]
norm = lambda x, p=0.7: x / (np.abs(x).max() + 1e-9) * p
def mix(sec, *parts):
    o = np.zeros(int(sec * SR))
    for at, x, v in parts: i = int(at * SR); n = min(len(x), len(o) - i); o[i:i + n] += x[:n] * v
    return o
def save(n, x, p=0.7):
    x = norm(x, p); f = min(len(x) // 4, int(.02 * SR)); x[-f:] *= np.linspace(1, 0, f); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '112k', os.path.join(OUT, n + '.mp3')], input=x.astype(np.float32).tobytes(), check=True); print(n, round(len(x) / SR, 2), 's')
def say(sec, pitch, om, att=.05, rel=.15, h=.05, bright=0.0):
    """Her murmur, `om` how open her mouth is (0 closed lips, 1 a soft "uh"), `h` breath in it, `bright` more of an "ah"."""
    n = int(sec * SR); g = glottal(contour(n, pitch) * vib(n)); o = contour(n, om); v = nasal(g, 0) * (1 - o) + (nasal(g, 1) + bright * (reson(g, 820, 120) * .7 + reson(g, 1250, 150) * .5)) * o
    b = rng.standard_normal(n); b = reson(b, 750, 420) + reson(b, 1600, 600) * .5; return norm(lp(hp(norm(v, 1) + h * norm(b, 1), 120), 3400), 1) * env(n, att, rel)
def breath(sec, inn):
    n = int(sec * SR); b = rng.standard_normal(n); k = contour(n, [(0, .2), (1, 1)] if inn else [(0, 1), (1, .1)]); x = lp(reson(b, 900, 700), 2600) * (1 - k) + (reson(b, 1900, 900) + .5 * reson(b, 3200, 1200)) * k; return norm(hp(x, 300), 1) * env(n, sec * (.6 if inn else .18), sec * (.3 if inn else .7))
def stroke(k):   # oil under a thumb: soft, low, one small swell
    n = int(.3 * SR); b = rng.standard_normal(n); x = lp(reson(b, 520 + 90 * k, 420) + .35 * reson(b, 1500 + 150 * k, 900), 2300); return hp(x, 160) * np.sin(np.linspace(0, np.pi, n)) ** 1.6
if __name__ == '__main__':
    for k in range(4): stroke(k)   # the rubbing is silent (#648, Paweł, 2026-12-26: no rubbing sound at all); still drawn, so the others' dice stay where they were
    save('rub_gasp', breath(.32, True), .5)
    for k, (a, b) in enumerate(((330, 233), (311, 220))): save(f'rub_ahh_{k}', mix(1.6, (0, say(1.05, [(0, a * .92), (.12, a), (1, b)], [(0, .2), (.15, 1), (.8, .8), (1, .2)], .08, .45, .12, .5), 1), (.62, breath(.9, False), .28)))
    for k, (a, c) in enumerate(((440, 5), (466, 4))): save(f'rub_giggle_{k}', mix(.16 * c + .35, (0, breath(.14, True), .35), *[(.1 + i * .135, say(.12, [(0, a - i * 22), (.3, a - i * 16), (1, a * .86 - i * 22)], [(0, .5), (.2, 1), (1, .6)], .012, .07, .3, .7), 1 - .09 * i) for i in range(c)]))
    for k, a in enumerate((466, 440)): save(f'rub_ow_{k}', say(.34, [(0, a * .9), (.12, a), (1, a * .6)], [(0, .9), (.4, 1), (1, .15)], .012, .16, .1, .9), .75)
    save('rub_peak', mix(4.2, (0, breath(.55, True), .5), (.48, say(.62, [(0, 294), (1, 392)], [(0, .1), (.5, .6), (1, 1)], .1, .2, .12, .3), .8), (1.0, say(1.6, [(0, 392), (.15, 415), (1, 220)], [(0, 1), (.7, .9), (1, .1)], .08, .7, .16, .5), 1), (2.3, breath(1.7, False), .4)))
    save('rub_sleep', mix(3.4, (0, breath(1.3, True), .5), (1.6, breath(1.6, False), .6)), .3)
    save('rub_cushion', mix(.7, (0, lp(rec('soft', .8), 1400), 1), (.01, lp(rec('cloth_1', .8), 3000), .5)), .8)
    save('rub_foam_0', mix(1, (0, lp(rec('splash_02', 1.15), 4200), 1), (.02, stroke(3), .5)), .7); save('rub_foam_1', mix(1.4, (0, lp(rec('splash_01', 1.05), 5000), 1)), .6)
    save('rub_glass', mix(1.2, (0, hp(rec('glass_2', 1.0), 900), 1), (.03, rec('glass_1', 1.3), .25)), .5)
