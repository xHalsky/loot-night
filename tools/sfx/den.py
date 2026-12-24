#!/usr/bin/env python3
"""The den's sounds (claude/loot-night-intro.md §3b, #617), from tools/sfx/den/ (SOURCES.md there), at the approved mock's levels and times.
  den_harp    Paweł's harp gliss, raised one semitone by the design chat     UNCONFIRMED LICENCE
  den_choir   Paweł's choir: in over 2.2 s, held, out over 4.6 s, gone 12.25 s after it starts     UNCONFIRMED LICENCE
  den_fan     a real computer fan (CC0), a loop, with the mock's fan's colour
  python3 tools/sfx/den.py [out folder]"""
import os, subprocess, sys
import numpy as np
SR = 44100; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'src', 'assets', 'sfx'); PAD = 0.25
def rec(n, ch=2): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, 'den', n), '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float).reshape(-1, ch)
def save(n, x, kbps=128): subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-', '-map_metadata', '-1', '-b:a', f'{kbps}k', os.path.join(OUT, n + '.mp3')], input=x.astype(np.float32).tobytes(), check=True); print(n, round(len(x) / SR, 2), 's, peak', round(20 * np.log10(np.abs(x).max()), 1))
db = lambda v: 10 ** (v / 20)
save('den_harp', rec('harp.flac') * db(-3))
c = rec('choir.mp3')[:int(12.25 * SR)] * db(-6); t = np.arange(len(c)) / SR; save('den_choir', c * (np.clip(t / 2.2, 0, 1) * np.clip((12.25 - t) / 4.6, 0, 1))[:, None])
# the fan: the recording's own spectrum bent to the mock's fan (its level a band, dB of the whole), 8 s, its end folded into its start
x = rec('computerfans.flac', 1)[:, 0]; n = int(8 * SR); m = int(1.5 * SR); X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); B = ((20, 60, -13.3), (60, 120, -5.9), (120, 250, -3.5), (250, 500, -6.5), (500, 1000, -15.4), (1000, 2000, -29.4), (2000, 5000, -44.3), (5000, 12000, -57.7))
P = np.abs(X) ** 2; g = [db(v) / np.sqrt(P[(f >= a) & (f < b)].sum()) for a, b, v in B]; G = np.exp(np.interp(np.log(np.maximum(f, 1)), [np.log((a * b) ** 0.5) for a, b, _ in B], np.log(g))); G[f < 25] = 0; x = np.fft.irfft(X * G, len(x))
k = np.linspace(0, 1, m); y = x[m:m + n].copy(); y[-m:] = y[-m:] * np.sqrt(1 - k) + x[:m] * np.sqrt(k); y = y / np.sqrt((y ** 2).mean()) * db(-22); p = int(PAD * SR)
save('den_fan', np.concatenate([y[-p:], y, y[:p]])[:, None], 64)
