#!/usr/bin/env python3
"""Her dress zip: Paweł's own clack for every step of the pull (zip/clack.mp3, 2026-12-24; claude/loot-night-big-teases.md §4). It is two hits: a small tick, and the clack 46 ms later.
  zip_step   the whole of it, as he sent it: a step on its own     zip_hit    only the clack: the steps of a pull that runs, closer together than its two hits
  zip_snag   it catches: the clack twice, lower and dull           zip_end    the stop: the whole of it, lower and with more weight
The game plays the steps higher the lower the pull is (sfx.zipClack, T.ZIP_PITCH). **Not shippable yet:** clack.mp3 is from freesound.org (Paweł); which sound and its licence are to be confirmed.
Not this: a recording cut in pieces (0.420.0), whole recorded pulls (0.422.0: too fast), a built ring under a click (0.423.0: thin), clacks and clicks built from other recordings (0.426.0, 0.428.0).
   python3 tools/sfx/zip.py [out folder]"""
import os, subprocess, sys, numpy as np
from scipy.signal import butter, sosfiltfilt
SR = 44100; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'src', 'assets', 'sfx'); n = lambda s: int(s * SR)
X = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, 'zip', 'clack.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
X /= np.abs(X).max()   # the file runs over full scale: read as floats, nothing is cut off
def cut(a, z, fin, fout):
    x = X[n(a):n(z)].copy(); x[:n(fin)] *= np.linspace(0, 1, n(fin)); x[-n(fout):] *= np.linspace(1, 0, n(fout)); return x
def low(x, st, lp=0):   # `st` semitones up (below 0: down)
    x = np.interp(np.arange(0, len(x) - 1, 2 ** (st / 12)), np.arange(len(x)), x); return sosfiltfilt(butter(2, lp, 'low', fs=SR, output='sos'), x) if lp else x
def lay(*parts):
    o = np.zeros(max(n(at) + len(x) for at, _, x in parts))
    for at, g, x in parts: o[n(at):n(at) + len(x)] += g * x / np.abs(x).max()
    return o
def save(name, x):
    x = x / np.abs(x).max() * .89
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '160k', os.path.join(OUT, name + '.mp3')], input=x.astype(np.float32).tobytes(), check=True); print(name, round(len(x) / SR, 3), 's')
for f in os.listdir(OUT):
    if f.startswith('zip_') and f.endswith('.mp3'): os.remove(os.path.join(OUT, f))
whole, hit = cut(.049, .26, .001, .06), cut(.0965, .20, .002, .04)
save('zip_step', whole); save('zip_hit', hit)
save('zip_snag', lay((0, .7, low(hit, -7, 3200)), (.07, 1, low(hit, -9, 2600))))
save('zip_end', lay((0, 1, low(whole, -4)), (.0605, .55, low(hit, -12, 1800))))
