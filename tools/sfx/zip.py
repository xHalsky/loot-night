#!/usr/bin/env python3
"""Her dress zip (claude/loot-night-big-teases.md §4) from real zippers, CC0 (freesound/README.md). Two ways to follow the hand (sfx.zipHand in src/ui/audio.ts, T.ZIP_SOUND picks):
  0  zip_tug_0..2      a zipper's three pulls as recorded (bmacphail), whole and untouched: one tug after another while the hand moves
  1  zip_level         a jacket's pull (RutgerMuller) played along its own tooth curve, so the teeth come at an even LEVEL_HZ, 2.4 s round: the only rise and fall left is the hand's
  zip_snag   it catches: a slider's own clicks (pbimal)      zip_end   the end of a real pull, where the hand stops (bmacphail)
Not this: the recording cut in 60 ms pieces and set off again and again (0.420.0): a toy, not a zipper (Paweł, 2026-12-24).
   python3 tools/sfx/zip.py [out folder]"""
import os, subprocess, sys, numpy as np
from scipy.signal import butter, sosfiltfilt
SR = 44100; LEVEL_HZ = 560; RING = 2.4; PAD = 0.3
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'src', 'assets', 'sfx'); rng = np.random.default_rng(7)
def rec(p):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, 'freesound', p), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    return sosfiltfilt(butter(2, 110, 'high', fs=SR, output='sos'), np.frombuffer(r.stdout, np.float32).astype(float))
rms = lambda x: np.sqrt((x ** 2).mean() + 1e-12); cut = lambda x, a, b: x[int(a * SR):int(b * SR)]
def edge(x, a, r):
    x = x.copy(); n, m = int(a * SR), int(r * SR); x[:n] *= np.sin(np.linspace(0, np.pi / 2, n)) ** 2; x[-m:] *= np.cos(np.linspace(0, np.pi / 2, m)) ** 2; return x
def save(n, x, level):
    x = x * level / rms(x); pk = np.abs(x).max(); x = np.tanh(x / 0.9) * 0.9 if pk > 0.9 else x
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '128k', os.path.join(OUT, n + '.mp3')], input=x.astype(np.float32).tobytes(), check=True); print(n, round(len(x) / SR, 3), 's, peak', round(pk, 2))
for f in os.listdir(OUT):
    if f.startswith('zip_') and f.endswith('.mp3'): os.remove(os.path.join(OUT, f))
big, jkt, clk = rec('569540_bmacphail_zipper_zipping_slow.ogg'), rec('51175_rutgermuller_zipper_unzip_2_fast.flac'), rec('555161_pbimal_zipper_01_01.ogg')
for k, (a, b) in enumerate(((0.19, 0.83), (1.05, 1.68), (1.77, 2.12))): save(f'zip_tug_{k}', edge(cut(big, a, b), 0.008, 0.05), 0.12)
# ---- the jacket's teeth. Its tooth curve (Hz over s), read off the spectrogram and settled on the strongest harmonic sum within 12%
K = np.array([(.150, 215), (.175, 260), (.200, 330), (.225, 450), (.250, 680), (.275, 870), (.300, 945), (.320, 790), (.340, 570), (.360, 530), (.400, 548), (.430, 620), (.450, 645), (.470, 590), (.490, 460), (.510, 330)])
def settle(t, f):
    n = int(.03 * SR); i = int(t * SR); s = np.abs(np.fft.rfft(jkt[i - n:i + n] * np.hanning(2 * n), 1 << 16)); c = f * np.linspace(.88, 1.12, 97); h = lambda q: sum(s[int(round(q * m * (1 << 16) / SR))] for m in (1, 2, 3)); return c[np.argmax([h(q) for q in c])]
f0 = np.array([settle(t, f) for t, f in K]); print('teeth a second:', [int(v) for v in f0]); grid = np.arange(int(.15 * SR), int(.51 * SR)); fi = np.interp(grid / SR, K[:, 0], np.convolve(np.pad(f0, 1, mode='edge'), [.2, .6, .2], 'valid')); ph = np.cumsum(fi / SR)
# the whole pull played along its own curve, so every tooth comes at LEVEL_HZ: time bends, the teeth and what they ring stay as recorded
src = np.interp(np.arange(0, ph[-1], LEVEL_HZ / SR), ph, grid); lev = np.interp(src, np.arange(len(jkt)), jkt); e = np.sqrt(np.convolve(lev ** 2, np.ones(int(.05 * SR)) / int(.05 * SR), 'same')) + 1e-5; lev = lev / e; print('level pull', round(len(lev) / SR, 3), 's')
# round for RING seconds: stretches of it, each set down where it lies best on the one before (never the same stretch twice running)
X, N = int(.02 * SR), int(RING * SR); o = lev[:int(.2 * SR)].copy(); was = 0
up = np.sin(np.linspace(0, np.pi / 2, X)); dn = up[::-1]
def lie(tail, lo, hi):   # where in lev[lo:hi] does the end of what is there go on best
    seg = lev[lo:hi + X]; c = np.correlate(seg, tail, 'valid'); q = np.sqrt(np.convolve(seg ** 2, np.ones(X), 'valid')); return lo + int(np.argmax(c / q))
while len(o) < N + int(PAD * SR):
    L = int(rng.uniform(.09, .17) * SR); lo = int(rng.integers(0, len(lev) - L - X - 800))
    if abs(lo - was) < .05 * SR: continue
    a = lie(o[-X:], lo, lo + 700); was = a; g = lev[a:a + X + L]; o[-X:] = o[-X:] * dn + g[:X] * up; o = np.concatenate([o, g[X:]])
best = max(range(N, N + 800), key=lambda q: float(o[q:q + X] @ o[:X])); o = o[:best + X]; o[:X] = o[:X] * up + o[best:best + X] * dn; o = o[:best]
save('zip_level', np.concatenate([o, o[:int(PAD * SR)]]), 0.12); print('  ring', round(best / SR, 5))
save('zip_snag', edge(cut(clk, 0.455, 0.56), 0.002, 0.03), 0.10); save('zip_end', edge(cut(big, 0.71, 0.93), 0.012, 0.08), 0.10)
