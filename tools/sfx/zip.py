#!/usr/bin/env python3
"""Her dress zip: a CLICK for every step of the pull (Paweł, 2026-12-24: "more of a *click*"; claude/loot-night-big-teases.md §4). Real recordings only, all CC0
(kenney/, vcsl/): one dry tick of a few hundredths of a second, no thump under it, nothing ringing. Three to pick from by ear (T.ZIP_CLACK):
  zip_a_0..2   ratchet: one tooth of a wooden ratchet, a little metal in it     zip_b_0..2   pen: a ballpoint, down and up, two ticks close together     zip_c_0..2   switch: a round, deeper key
  zip_snag     it catches: two dull ones                                        zip_end      the stop: a press stud, down and home
The game plays them higher the lower the pull is (sfx.zipClack, T.ZIP_PITCH). Not this: a recording cut in pieces (0.420.0), whole recorded pulls (0.422.0: too fast), a
built ring under a click from the zipper he sent (0.423.0: thin), clacks with a thump under them (0.426.0: a latch, a wood block, a bolt).
   python3 tools/sfx/zip.py [out folder]"""
import os, subprocess, sys, numpy as np
from scipy.signal import butter, sosfiltfilt
SR = 44100; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'src', 'assets', 'sfx'); n = lambda s: int(s * SR)
def rec(f, at, st=0, dur=.05, stop=.02, hp=0, lp=0):
    """`f` from its hit at `at` s, `st` semitones up, held `dur` and stopped dead in `stop` more; peak 1"""
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, f), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
    a = n(at); a = max(0, a - n(.004)) + int(np.abs(x[max(0, a - n(.004)):a + n(.008)]).argmax()); a = max(0, a - n(.0012)); x = np.interp(np.arange(0, n(dur + stop)) * 2 ** (st / 12) + a, np.arange(len(x)), x, right=0)
    if hp: x = sosfiltfilt(butter(2, hp, 'high', fs=SR, output='sos'), x)
    if lp: x = sosfiltfilt(butter(2, lp, 'low', fs=SR, output='sos'), x)
    x[-n(stop):] *= np.cos(np.linspace(0, np.pi / 2, n(stop))) ** 2; x[:n(.0006)] *= np.linspace(0, 1, n(.0006)); return x / np.abs(x).max()
def lay(*parts):
    o = np.zeros(max(n(at) + len(x) for at, _, x in parts))
    for at, g, x in parts: o[n(at):n(at) + len(x)] += g * x
    return o
rng = np.random.default_rng(3); t = np.arange(n(.13)) / SR; ROOM = sosfiltfilt(butter(1, (300, 4500), 'band', fs=SR, output='sos'), rng.standard_normal(len(t)) * np.exp(-t / .028) * (t > .006)); ROOM /= np.sqrt((ROOM ** 2).sum())
def save(name, x, drive=.6, peak=.89, room=.05):   # hardly any room and no squeeze: a click is its first few milliseconds
    x = np.concatenate([x, np.zeros(n(.05))]); w = np.convolve(x, ROOM)[:len(x)]; x = x + room * w; x[-n(.02):] *= np.linspace(1, 0, n(.02))
    x = np.tanh(x / np.abs(x).max() * drive); x = x / np.abs(x).max() * peak
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '160k', os.path.join(OUT, name + '.mp3')], input=x.astype(np.float32).tobytes(), check=True); print(name, round(len(x) / SR, 3), 's')
for f in os.listdir(OUT):
    if f.startswith('zip_') and f.endswith('.mp3'): os.remove(os.path.join(OUT, f))
K, V = 'kenney/', 'vcsl/'; tooth = lambda i, st, d=.010: rec(V + 'ratchet_teeth.flac', (.039, .1754, .2548)[i], st, d, .012, hp=500); tick = lambda st, d=.007: rec(V + 'claves_ff.flac', .009, st, d, .009, hp=700)
metal = lambda st, d=.008: rec(K + 'metal_click.ogg', .273, st, d, .010, hp=900); key = lambda st, d=.012: rec(V + 'woodclick_f.flac', .020, st, d, .012, hp=350)
for i, v in enumerate((0, .4, -.4)):   # three of each, never two alike in a row
    save(f'zip_a_{i}', lay((0, 1, tooth(i, -8 + v)), (0, .55, metal(2 + v)), (0, .3, key(5 + v, .008))))
    save(f'zip_b_{i}', lay((0, .55, tick(-3 + v, .004)), (.013, 1, tick(-6 + v)), (.013, .4, metal(5 + v, .006))))
    save(f'zip_c_{i}', lay((0, 1, key(3 + v)), (0, .6, tick(-5 + v, .005)), (.0005, .3, metal(-1 + v, .006))))
save('zip_snag', lay((0, .7, key(-2, .012)), (.06, 1, key(-5, .016)), (.06, .4, tick(-12))), room=.08)
save('zip_end', lay((0, .6, metal(0)), (0, .4, tick(-3)), (.034, 1, rec(K + 'metal_latch.ogg', .044, -2, .016, .02)), (.034, .9, key(-1, .02)), (.034, .7, tick(-9))), room=.1)
