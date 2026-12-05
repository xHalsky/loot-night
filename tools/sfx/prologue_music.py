"""The opener's music (#271; claude/loot-night-prologue.md section 1, Sound): a soft FM pad under her TV, the evening in her
living room. Registered into make.py:

    python3 tools/sfx/make.py prologue_pad

Placeholder until Paweł's music: a PC-98 dating-sim pad (two-operator FM, slow in and out, a touch of vibrato and a
detuned twin in the other ear), four chords of eight seconds (Dmaj9, Bm9, Gmaj9, A6/9 with the 4th), 60 BPM, 16 bars,
and now and then a glassy FM bell high above it. Nothing like the title's theme or the RPG's music: no beat, no tune.
The PC's own sound (stereo, 32 kHz), so none of the console's chain. An exact loop, as the other music: rendered twice,
the second pass kept, so the chords' release rings into the loop's start; the file carries LOOP_PAD of wrap-around on both
sides and LOOP_SEC in src/data/sounds.ts holds LENGTH.
"""
import os
import subprocess
import tempfile

import numpy as np
from scipy.io import wavfile

import dsp as D
from dsp import SR

BPM, BARS = 60, 16
BEAT = 60.0 / BPM
LENGTH = BARS * 4 * BEAT   # 64 s
OUT_SR, OUT_BR = 32000, '56k'
NOTE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def nf(name):
    k = NOTE[name[0]]; i = 1
    while i < len(name) and name[i] in '#b':
        k += 1 if name[i] == '#' else -1; i += 1
    return 440.0 * 2 ** ((k - 9 + 12 * (int(name[i:]) - 4)) / 12)


CHORDS = [['D3', 'A3', 'C#4', 'E4', 'F#4'], ['B2', 'F#3', 'A3', 'C#4', 'D4'], ['G2', 'D3', 'F#3', 'A3', 'B3'], ['A2', 'E3', 'F#3', 'B3', 'C#4']]
BARS_EACH = 4   # 16 bars, four chords, four bars (16 s) each... the pad breathes: each note lasts the chord and a little over


def fm_pad(f, d, seed, side):
    """Two-operator FM: a carrier with a modulator at the same ratio, a slow index swell, vibrato, a detuned twin."""
    n = int(d * SR); t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    out = np.zeros(n)
    for det in (-1.6, 1.4):
        fd = f * 2 ** ((det + side * 0.8) / 1200)
        vib = 1 + 0.0018 * np.sin(2 * np.pi * (4.7 + det * 0.1) * t + rng.uniform(0, 6))
        idx = 0.45 + 0.9 * np.exp(-t / 1.4) + 0.25 * np.sin(2 * np.pi * 0.11 * t + rng.uniform(0, 6))
        mod = np.sin(2 * np.pi * np.cumsum(fd * vib) / SR * 1.0)
        out += np.sin(2 * np.pi * np.cumsum(fd * vib) / SR + idx * mod)
    atk, rel = 2.4, 3.2
    env = np.minimum(1, t / atk) ** 1.6 * np.minimum(1, (d - t) / rel) ** 1.6
    return out * env


def bell(f, d, vel):
    """A glassy FM bell: a 1:3.5 pair with a fast-dying index."""
    n = int(d * SR); t = np.arange(n) / SR
    idx = 2.2 * np.exp(-t / 0.35)
    y = np.sin(2 * np.pi * f * t + idx * np.sin(2 * np.pi * f * 3.5 * t)) * np.exp(-t / 1.6) * np.minimum(1, t / 0.004)
    return y * vel


def render():
    total = LENGTH * 2 + 6
    L = np.zeros(int(total * SR)); R = np.zeros_like(L)
    seg = LENGTH / len(CHORDS)   # 16 s a chord
    for p in range(2):
        for ci, ch in enumerate(CHORDS):
            at = p * LENGTH + ci * seg
            for k, nm in enumerate(ch):
                for buf, side in ((L, -1), (R, 1)):
                    x = fm_pad(nf(nm), seg + 4.0, ci * 31 + k * 7 + (1 if side > 0 else 0), side)
                    gain = 0.5 if k == 0 else 0.34
                    a = int(at * SR); buf[a:a + len(x)] += x * gain / len(ch)
        # the bells: a sparse high note every few bars, never on the chord change
        for j, (b, nm) in enumerate([(7.5, 'F#5'), (22.5, 'A5'), (37, 'D6'), (51, 'C#6')]):
            x = bell(nf(nm), 4.0, 0.16); a = int((p * LENGTH + b) * SR)
            for buf, pan in ((L, 0.65 if j % 2 else 0.4), (R, 0.4 if j % 2 else 0.65)):
                buf[a:a + len(x)] += x * pan
    L, R = D.lp(L, 5200), D.lp(R, 5200)   # filtered before the second pass is cut out: no filter start in it
    a, b = int(LENGTH * SR), int(LENGTH * 2 * SR)
    return np.stack([L[a:b], R[a:b]])


def level(x2):
    m = x2.mean(axis=0); w = int(0.3 * SR)
    st = np.sqrt(np.max(np.convolve(m ** 2, np.ones(w) / w, mode='same'))) + 1e-9
    return x2 * min(10 ** (-18 / 20) / st, 10 ** (-1 / 20) / (np.max(np.abs(x2)) + 1e-9))


def write_loop(out_dir, name, x2, pad):
    p = int(round(pad * SR))
    x2 = np.concatenate([x2[:, -p:], x2, x2[:, :p]], axis=1)
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f:
        wavfile.write(f.name, SR, (np.clip(x2, -1, 1) * 32767).astype(np.int16).T.copy()); tmp = f.name
    dst = os.path.join(out_dir, name + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-ac', '2', '-ar', str(OUT_SR), '-b:a', OUT_BR, '-map_metadata', '-1', '-write_xing', '1', dst], check=True)
    os.unlink(tmp)


def register(cue, out_dir, pad):
    @cue('prologue_pad')
    def _():
        write_loop(out_dir, 'prologue_pad', level(render()), pad)
