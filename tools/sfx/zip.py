#!/usr/bin/env python3
"""Her dress zip, one clack for every step of the pull (Paweł, 2026-12-24; claude/loot-night-big-teases.md §4). The click is real metal, cut from the zipper
Paweł sent (pawel/zipper.mp3: its four cleanest); under it a small ring built here (inharmonic, like a steel slider), so the clack has a pitch the ear can follow.
The game plays it higher the lower the pull is (sfx.zipClack in src/ui/audio.ts, T.ZIP_PITCH):
  zip_clack_0..3   one step          zip_snag   it catches: two dull ones          zip_end   the stop: the same clack, heavy, and it rings out
Not this: one recording cut in pieces (0.420.0) or whole recorded pulls (0.422.0): their own speed is heard, and it is too fast (Paweł).
   python3 tools/sfx/zip.py [out folder]"""
import os, subprocess, sys, numpy as np
from scipy.signal import butter, sosfiltfilt
SR = 44100; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'src', 'assets', 'sfx'); rng = np.random.default_rng(11)
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, 'pawel', 'zipper.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
rec = sosfiltfilt(butter(2, 260, 'high', fs=SR, output='sos'), np.frombuffer(r.stdout, np.float32).astype(float))   # its room's rumble out
n = lambda s: int(s * SR)
def click(at, dur):
    """one tooth: from 2 ms before its peak, `dur` long"""
    a = n(at); a += int(np.abs(rec[a:a + n(.02)]).argmax()) - n(.002); c = rec[a:a + n(dur)].copy(); c[:n(.001)] *= np.linspace(0, 1, n(.001)); c[-n(.008):] *= np.linspace(1, 0, n(.008)); return c / np.abs(c).max()
def ring(f, dur, long=1.0, seed=0):
    t = np.arange(n(dur)) / SR; g = np.random.default_rng(seed); y = np.zeros_like(t)
    for m, a, d in ((1, .75, .021), (1.506, .6, .019), (2.31, .65, .015), (3.13, .5, .012), (4.28, .4, .009), (5.62, .3, .006)):   # many short ones, not one note
        y += a * g.uniform(.8, 1.2) * np.sin(2 * np.pi * f * m * t + g.uniform(0, 6)) * np.exp(-t / (d * long))
    y += .55 * np.sin(2 * np.pi * f * .31 * t) * np.exp(-t / (.011 * long))   # the slider's body: the "ck"
    k = n(.0006); y[:k] *= np.linspace(0, 1, k); y[-n(.01):] *= np.linspace(1, 0, n(.01)); return y / np.abs(y).max()
def lay(dur, *parts):
    o = np.zeros(n(dur))
    for at, g, x in parts: a = n(at); x = x[:len(o) - a]; o[a:a + len(x)] += g * x
    return o
def low(x, f): return sosfiltfilt(butter(2, f, 'low', fs=SR, output='sos'), x)
def slow(x, k): return np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x)   # the same metal, bigger
def save(name, x, peak):
    x = np.tanh(x / np.abs(x).max() * 1.25); x = x / np.abs(x).max() * peak
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '160k', os.path.join(OUT, name + '.mp3')], input=x.astype(np.float32).tobytes(), check=True); print(name, round(len(x) / SR, 3), 's')
F = 1400   # zip_end rings where the last steps have climbed to (1.5 F), with the first one's note under it
C = [click(a, d) for a, d in ((.192, .040), (.268, .038), (.105, .026), (1.38, .028))]
for i, c in enumerate(C): save(f'zip_clack_{i}', lay(.13, (0, 1, c), (.002, .5, ring(F, .12, seed=i))), .8)
save('zip_snag', lay(.2, (0, .8, low(slow(C[0], .72), 3200)), (.045, 1, low(slow(C[1], .6), 2600)), (.046, .5, low(ring(F * .42, .1, .7, 9), 2400))), .8)
save('zip_end', lay(.62, (0, .6, C[1]), (.030, 1, slow(C[0], .62)), (.031, .8, ring(F * 1.5, .55, 5, 5)), (.031, .6, ring(F * .75, .5, 4, 6)), (.030, .7, ring(F * .32, .2, 1.3, 7))), .85)
