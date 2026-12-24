#!/usr/bin/env python3
"""She comes home (claude/loot-night-intro.md, #615): the sounds in front of Monday's zip. Real CC0 recordings only (tools/sfx/intro/, sources in SOURCES.md), cut, placed, filtered
and panned; nothing is synthesised. The hallway's echo is a few late, quiet, dull copies of the recording itself.
  intro_home_0..2   the black beat, three ways: the front door far off to the left, the heel close. Paweł picks by ear (dev panel, Real life); T.INTRO_HOME is the one a new game plays
  intro_heel        the second heel     intro_coat   her coat slides off     intro_bare   bare feet on the wooden floor
  python3 tools/sfx/intro.py [out folder]"""
import os, subprocess, sys
import numpy as np
SR = 44100; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'src', 'assets', 'sfx')
def rec(n, a=0.0, b=None, rate=1.0, fin=0.004, fout=0.04):
    """A piece of a recording, `a` to `b` seconds, at another speed if asked; its ends faded."""
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, 'intro', n + '.flac'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
    x = np.frombuffer(r.stdout, np.float32).astype(float)[int(a * SR):int(b * SR) if b else None]
    if rate != 1: x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
    x = x.copy(); i, o = int(fin * SR), min(len(x) // 2, int(fout * SR)); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o) ** 1.5; return x
def band(x, lo=0.0, hi=0.0):
    n = len(x) + 4096; X = np.fft.rfft(x, n); f = np.fft.rfftfreq(n, 1 / SR)
    if hi: X = X / np.sqrt(1 + (f / hi) ** 4)
    if lo: X = X * np.sqrt((f / lo) ** 4 / (1 + (f / lo) ** 4))
    return np.fft.irfft(X, n)[:len(x)]
norm = lambda x: x / (np.abs(x).max() + 1e-9)
def loud(x):   # the loudest 50 ms, RMS: how loud a hit is
    h = int(0.05 * SR); return max(np.sqrt((x[i:i + h] ** 2).mean()) for i in range(0, max(1, len(x) - h), h // 4)) + 1e-9
class Mix:
    def __init__(s, sec): s.b = np.zeros((int((sec + 0.6) * SR), 2)); s.sec = sec
    def put(s, x, at, db, pan=0.0, far=0.0):
        """`db`: its loudest 50 ms; `pan` -1..1; `far` 0..1: duller, and more of the hallway round it."""
        if far: x = band(x, 0, 9000 * (1 - far) + 1900 * far)
        x = x / loud(x) * 10 ** (db / 20); l, r = np.cos((pan + 1) * np.pi / 4) * 2 ** 0.5, np.sin((pan + 1) * np.pi / 4) * 2 ** 0.5
        def add(y, t, gl, gr): i = int(t * SR); n = min(len(y), len(s.b) - i); s.b[i:i + n, 0] += y[:n] * gl; s.b[i:i + n, 1] += y[:n] * gr
        add(x, at, l, r); wet = 0.10 + 0.30 * far; d = band(x, 180, 2600)
        for k, (t, g) in enumerate(((0.013, 0.8), (0.021, 0.7), (0.034, 0.55), (0.049, 0.42), (0.071, 0.3), (0.103, 0.2), (0.149, 0.12))): add(d, at + t, wet * g * (1.25 if k % 2 else 0.75), wet * g * (0.75 if k % 2 else 1.25))
    def save(s, n, peak=0.8):
        b = s.b[:int(s.sec * SR)]; f = int(0.12 * SR); b[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5; b = b / np.abs(b).max() * peak
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '128k', os.path.join(OUT, n + '.mp3')], input=b.astype(np.float32).tobytes(), check=True); print(n, round(len(b) / SR, 2), 's')
def heel(m, at, db, n, a, b, wood, pan=0.0):
    """One high heel falls over on the wood: its heel, its sole, and it rocks once. Two strikes of one pair of women's shoes, and something light on a wooden top under them."""
    m.put(rec(n, a, a + 0.34), at, db, pan); m.put(band(rec(wood, 0, None, 0.92), 90), at + 0.002, db - 7, pan)
    m.put(rec(n, b, b + 0.30, 1.16), at + 0.118, db - 5, pan + 0.05); m.put(rec(n, b, b + 0.2, 1.38), at + 0.205, db - 13, pan + 0.05)
def bag(m, at, db, pan=-0.12):
    """Her bag: the leather and its buckle settle."""
    m.put(rec('bag', 0), at, db, pan, 0.25); m.put(rec('belt', 0, 0.5), at + 0.02, db - 11, pan, 0.3)
END = 4.6; L = -0.45   # the door is off to the left
if __name__ == '__main__':
    # 0: one real take of a key, a lock and a door opening, then it falls shut
    m = Mix(END); m.put(band(rec('lock_and_door', 0.0, 2.3), 70), 0.02, -19, L, 0.55); m.put(band(rec('door_shut_1', 0.26, 1.4), 45), 2.0, -14, L, 0.45); bag(m, 2.95, -18); heel(m, 3.72, -12, 'heels_1', 1.36, 1.915, 'on_wood_1', 0.08); m.save('intro_home_0')
    # 1: her keys ring, the lock turns, the hinge, the door shuts with its latch
    m = Mix(END); m.put(rec('keys_jingle', 0, 0.62), 0.04, -17.5, L, 0.35); m.put(rec('lock_turn', 0.48, 1.45), 0.62, -18, L, 0.45); m.put(rec('door_open', 0.17, 1.0, 0.9), 1.38, -21, L, 0.55); m.put(rec('door_shut_2', 1.03, 1.6), 2.22, -13, L, 0.4)
    bag(m, 2.95, -17); heel(m, 3.72, -12, 'heels_1', 1.36, 1.915, 'on_wood_1', 0.08); m.save('intro_home_1')
    # 2: you hear her walk in: the lock, the door, three steps in heels coming closer, the bag, then one heel off
    m = Mix(END + 0.4); m.put(rec('keys_jingle', 0.05, 0.5), 0.02, -18, L, 0.35); m.put(rec('lock_turn', 0.48, 1.4), 0.36, -18, L, 0.45); m.put(band(rec('door_shut_1', 0.26, 1.3), 45), 1.3, -14, L, 0.45)
    for at, a, db, pan, far in ((2.02, 0.185, -21, -0.36, 0.5), (2.5, 0.775, -18.5, -0.24, 0.3), (2.98, 1.355, -16, -0.1, 0.12)): m.put(rec('heels_1', a, a + 0.42), at, db, pan, far)
    bag(m, 3.4, -17); heel(m, 4.12, -12, 'heels_1', 1.36, 1.915, 'on_wood_1', 0.08); m.save('intro_home_2')
    m = Mix(1.0); heel(m, 0.01, -12, 'heels_2', 2.40, 3.03, 'on_wood_2', 0.1); m.save('intro_heel')
    m = Mix(1.25); m.put(band(rec('cloth', 0.1, 1.1, 0.9, 0.05, 0.3), 160), 0.0, -14, 0.0); m.save('intro_coat')
    x = rec('bare_steps', 0.12, 2.02, 1, 0.01, 0.2); m = Mix(2.0); m.put(0.5 * band(x, 110) + 5 * band(x, 260, 3500), 0.0, -14, 0.0); m.save('intro_bare')   # the skin on the wood brought up over the boards' thump, which a laptop can't play
