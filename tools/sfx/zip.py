#!/usr/bin/env python3
"""Her dress zip: a CLACK for every step of the pull (Paweł, 2026-12-24: "more of a satisfying CLACK"; claude/loot-night-big-teases.md §4). Real recordings only, all
CC0 (kenney/, vcsl/): a hard crack, a short stop-dead body, a small thump under it, nothing left ringing. Three to pick from by ear (T.ZIP_CLACK):
  zip_a_0..2   latch: a metal click on a damped iron plate     zip_b_0..2   block: a slapstick's crack on a hard wood block, a little iron     zip_c_0..2   bolt: a small click, then iron slamming home
  zip_snag     it catches: two dull ones                       zip_end      the stop: the same, heavier, and the iron rings out
The game plays them higher the lower the pull is (sfx.zipClack, T.ZIP_PITCH). Not this: a recording cut in pieces (0.420.0), whole recorded pulls (0.422.0: too fast), a
built ring under a click from the zipper he sent (0.423.0: thin).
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
def save(name, x, drive=1.8, peak=.89, room=.16):   # a small bedroom round it, so it stops dead but isn't cut off
    x = np.concatenate([x, np.zeros(n(.09))]); w = np.convolve(x, ROOM)[:len(x)]; x = x + room * w; x[-n(.02):] *= np.linspace(1, 0, n(.02))
    x = np.tanh(x / np.abs(x).max() * drive); x = x / np.abs(x).max() * peak
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '160k', os.path.join(OUT, name + '.mp3')], input=x.astype(np.float32).tobytes(), check=True); print(name, round(len(x) / SR, 3), 's')
for f in os.listdir(OUT):
    if f.startswith('zip_') and f.endswith('.mp3'): os.remove(os.path.join(OUT, f))
K, V = 'kenney/', 'vcsl/'; thump = lambda st, d=.022: rec(K + 'impact_wood_heavy_000.ogg', .003, st, d, .02)
for i, v in enumerate((0, .35, -.35)):   # three of each, never two alike in a row
    iron = K + f'impact_metal_light_00{(1, 2, 0)[i]}.ogg'
    save(f'zip_a_{i}', lay((0, .9, rec(K + 'metal_click.ogg', .273, -4 + v, .018, .012)), (.001, 1, rec(iron, .001, -9 + v, .030, .025)), (0, .75, thump(9 + v))))
    save(f'zip_b_{i}', lay((0, .9, rec(V + 'slapstick_1.flac', .021, -3 + v, .012, .014)), (.0005, 1, rec(V + 'woodblock_ff.flac', .008, -5 + v, .026, .022)), (0, .35, rec(iron, .001, -4 + v, .022, .02)), (0, .7, thump(7 + v))))
    save(f'zip_c_{i}', lay((0, .45, rec(K + 'metal_click.ogg', .102, 0 + v, .008, .008)), (.017, .9, rec(K + 'metal_latch.ogg', .044, -7 + v, .016, .014)), (.017, 1, rec(V + 'brake_0.flac', .014, -8 + v, .034, .03)), (.017, .8, thump(6 + v))))
save('zip_snag', lay((0, .8, rec(V + 'woodblock_ff.flac', .008, -12, .02, .02, lp=2600)), (.055, 1, rec(V + 'woodblock_ff.flac', .008, -15, .03, .03, lp=2200)), (.055, .8, thump(4))))
save('zip_end', lay((0, .5, rec(K + 'metal_click.ogg', .273, -4, .015, .012)), (.03, 1, rec(K + 'metal_latch.ogg', .044, -9, .02, .02)), (.03, .9, rec(V + 'brake_0.flac', .014, -5, .25, .35)), (.03, .8, rec(V + 'woodblock_ff.flac', .008, -7, .04, .04)), (.03, 1, thump(3, .05))))
