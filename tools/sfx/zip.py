#!/usr/bin/env python3
"""Her dress zip (claude/loot-night-big-teases.md §4): one CC0 recording of a zipper (freesound/README.md) cut up so the hand plays it.
  zip_tooth_0..5  single teeth, for a slow pull      zip_run_0..7  60 ms pieces of the run, for a quick one (the game lays them end over end)
  zip_snag        it catches: the last teeth and the cloth pulled tight      zip_end   the slider against the stop at her waist
   python3 tools/sfx/zip.py [out folder]"""
import os, subprocess, sys, numpy as np
from scipy.signal import butter, sosfilt
SR = 44100; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'src', 'assets', 'sfx')
def rec(p, rate=1.0):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, p), '-ac', '1', '-ar', str(int(SR / rate)), '-f', 'f32le', '-'], capture_output=True, check=True); return np.frombuffer(r.stdout, np.float32).astype(float).copy()
def hp(x, f): return sosfilt(butter(2, f, 'high', fs=SR, output='sos'), x)
def win(x, a, r):
    x = x.copy(); n = int(a * SR); m = int(r * SR); x[:n] *= np.sin(np.linspace(0, np.pi / 2, n)) ** 2; x[-m:] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 2; return x
rms = lambda x: np.sqrt((x ** 2).mean() + 1e-12)
def save(n, x, level):   # each family at one loudness: the mix is in data/sounds.ts
    x = x * level / rms(x); x *= min(1, 0.95 / np.abs(x).max())
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '96k', os.path.join(OUT, n + '.mp3')], input=x.astype(np.float32).tobytes(), check=True)
    print(n, round(len(x) / SR, 3), 's peak', round(np.abs(x).max(), 2))
z = hp(rec('freesound/51175_rutgermuller_zipper_unzip_2_fast.flac'), 180)
# single teeth: the strongest separate clicks in the slow start of the pull (0.12 to 0.27 s), at least 9 ms apart
a, b = int(0.122 * SR), int(0.27 * SR); e = np.abs(z[a:b]).copy(); hits = []
while len(hits) < 6: i = int(e.argmax()); hits.append(a + i); e[max(0, i - int(0.009 * SR)):i + int(0.009 * SR)] = 0
for k, i in enumerate(sorted(hits)): save(f'zip_tooth_{k}', win(z[i - int(0.002 * SR):i + int(0.020 * SR)], 0.001, 0.014), 0.12)
# the run: eight pieces from its steady part, each faded in and out so two that overlap keep the level
for k, t in enumerate(np.linspace(0.23, 0.45, 8)): i = int(t * SR); save(f'zip_run_{k}', win(z[i:i + int(0.06 * SR)], 0.018, 0.026), 0.12)
def put(b, x, at, g): i = int(at * SR); n = min(len(x), len(b) - i); b[i:i + n] += x[:n] * g
n1 = lambda x: x / np.abs(x).max()
s = np.zeros(int(0.42 * SR)); put(s, n1(z[int(0.122 * SR):int(0.2 * SR)]), 0, 0.8); put(s, n1(rec('kenney/cloth_1.ogg', 1.25)), 0.04, 0.5); save('zip_snag', win(s, 0.001, 0.12), 0.09)
s = np.zeros(int(0.4 * SR)); put(s, n1(z[int(0.46 * SR):int(0.56 * SR)]), 0, 0.6); put(s, n1(hp(rec('kenney/metal_click.ogg', 1.5), 900)), 0.055, 0.45); put(s, n1(rec('kenney/cloth_2.ogg', 1.1)), 0.08, 0.22); save('zip_end', win(s, 0.001, 0.15), 0.09)
