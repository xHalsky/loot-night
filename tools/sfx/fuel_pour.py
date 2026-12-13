"""Goblin Fuel's drink sounds (0.286.0, #404; the design chat's sound3.py, 2026-12-11 16:44 to 16:52). Synthesised placeholders:
Pawel may replace any of them (own/ wins, same cue names).

    fuel_fizz       the can's carbonation: short quiet pops, a loop (the game layers two of it, the second as the flow rises: denser)
    fuel_glug_0..4  the can's glug on each surge, rising in pitch as the can empties (the game picks by how much is left)
    fuel_gulp_0..2  his gulp, one per mouthful, the three takes in turn
    fuel_cough      when he chokes on it (the overflow), on top (0.306.0, #428: Paweł's found recording, fuel_found.py; not made here)

Where each comes from:
  * fizz and gulps: this recipe (the functions below are sound3.py's, unchanged). `python3 tools/sfx/fuel_pour.py <dir>` writes
    sfx-C2-gulp.wav, sfx-E-fizz.wav and goblin-fuel-pour-sound-preview-3.wav byte for byte as the design chat's pack has them.
  * the glug and the cough: the pack's own files (tools/sfx/fuel/sfx-B-can-glug.wav, sfx-D-cough.wav), made in an earlier round
    whose recipe is not in the pack; sliced here as they are (the glug file's five glugs at rising pitch are the five variants).

Levels (MIX in src/data/sounds.ts): as the preview mix has them, measured on the baked files: the glug as loud as the fizz, the gulp
1.6 times, the cough 2 times (RMS over the sound's own samples). `levels()` prints the MIX numbers that give those ratios.

Registered into make.py:   python3 tools/sfx/make.py 'fuel_*'
"""
import os
import sys
import wave

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'fuel')
rng = np.random.default_rng(23)


# ---- sound3.py, as the design chat wrote it ----
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bpf(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def rms(x): return np.sqrt(np.mean(x[np.abs(x) > 1e-6] ** 2))


def save(x, name, peak=0.8):
    x = x / np.max(np.abs(x)) * peak
    with wave.open(name, 'w') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())


def bubble(f0, dur, rise=1.6, dec=None):
    n = int(dur * SR); t = np.arange(n) / SR; dec = dec or dur / 3
    f = f0 * (1 + (rise - 1) * t / dur); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / dec) * np.minimum(1, t / 0.002)


def sweep_res(x, f0, f1, q, dur):   # noise through a resonant band-pass whose centre slides f0 -> f1 (time-varying biquad)
    y = np.zeros_like(x); z1 = z2 = 0.0
    for i in range(len(x)):
        u = min(1, i / (dur * SR)); fc = f0 * (f1 / f0) ** u
        w0 = 2 * np.pi * fc / SR; al = np.sin(w0) / (2 * q); a0 = 1 + al
        b0, b2, a1, a2 = al / a0, -al / a0, -2 * np.cos(w0) / a0, (1 - al) / a0
        v = x[i] - a1 * z1 - a2 * z2; y[i] = b0 * v + b2 * z2; z2 = z1; z1 = v
    return y


def gulp(seed):   # noise only (no tones): a wet, muffled "gluk": the mouth's click, the throat's closing sweep, a soft low thud
    r = np.random.default_rng(seed); n = int(0.22 * SR); t = np.arange(n) / SR
    click = lp(hp(r.standard_normal(n), 300), 2200) * np.exp(-t / 0.006) * np.minimum(1, t / 0.0015)
    throat = sweep_res(r.standard_normal(n), r.uniform(950, 1150), r.uniform(230, 280), 6.0, 0.07) * np.exp(-((t - 0.035) / 0.035) ** 2)
    thud = lp(r.standard_normal(n), 140, 4) * np.exp(-((t - 0.06) / 0.04) ** 2)
    g = click * 0.25 + throat * 1.0 + thud * 2.5
    return lp(g, 1800)


def fizz(n, flow):   # carbonation, tiny bubbles popping: very short clicks, high and dense, rising with the flow
    x = np.zeros(n); t = 0.0
    while t < n / SR - 0.01:
        fl = flow[int(t * SR)]
        if fl > 0.03:
            m = int(rng.uniform(0.0006, 0.0025) * SR)
            c = rng.standard_normal(m) * np.exp(-np.arange(m) / (m / 3)); i = int(t * SR); x[i:i + m] += c * rng.uniform(0.2, 1) * fl
            t += rng.exponential(1 / (120 + 380 * fl))
        else: t += 0.01
    return bpf(x, 2500, 9000)


def glug(f0):   # the can's glug (kept from round 2)
    g = bubble(f0, 0.13, 1.9, 0.05); h = bubble(f0 * 2.02, 0.1, 1.8, 0.03); g[:len(h)] += 0.5 * h; g2 = bubble(f0 * 1.25, 0.10, 1.7, 0.04)
    out = np.zeros(int(0.2 * SR)); out[:len(g)] += np.tanh(g * 1.5) * 0.5; j = int(0.07 * SR); out[j:j + len(g2)] += np.tanh(g2 * 1.5) * 0.35
    return out


def cough():
    n = int(0.6 * SR); cd = np.zeros(n)
    for tc, gg in ((0.0, 0.7), (0.24, 0.5)):
        m = int(0.2 * SR); t_ = np.arange(m) / SR; c = bpf(rng.standard_normal(m), 200, 1800) * np.exp(-t_ / 0.07) * np.minimum(1, t_ / 0.004); i = int(tc * SR); cd[i:i + m] += c * gg
        for k in range(6): b = bubble(rng.uniform(250, 700), 0.03, 1.6); j = int((tc + rng.uniform(0, 0.1)) * SR); cd[j:j + len(b)] += 0.15 * b
    return cd


def preview(out):
    """sound3.py's main, unchanged: the gulps' file, the fizz alone and the 10 s mix (the design chat's pack)."""
    global rng
    rng = np.random.default_rng(23)
    gs = [gulp(s) for s in (1, 2, 3)]
    n = int(1.7 * SR); gc = np.zeros(n)
    for k, tk in enumerate((0.1, 0.65, 1.2)): x = gs[k]; i = int(tk * SR); gc[i:i + len(x)] += x / np.max(np.abs(x))
    save(gc, os.path.join(out, 'sfx-C2-gulp.wav'))
    n4 = 4 * SR; fz = fizz(n4, np.full(n4, 0.6)); tt4 = np.arange(n4) / SR; fz *= np.minimum(1, tt4 / 0.3) * np.minimum(1, (4 - tt4) / 0.3)
    save(fz, os.path.join(out, 'sfx-E-fizz.wav'), 0.6)
    T = 10.8; N = int(SR * T); tt = np.arange(N) / SR
    flow = np.clip(np.interp(tt, [0, 0.6, 1.2, 6.0, 6.4, 7.2, 7.6, 9.6, 10.2], [0, 0.2, 0.55, 0.6, 1.0, 1.0, 0.45, 0.4, 0]), 0, 1)
    F = fizz(N, flow); G = np.zeros(N); GU = np.zeros(N); C = np.zeros(N)
    t = 0.9
    while t < 10.0:
        if flow[int(t * SR)] > 0.15: x = glug(110 + 140 * t / 10.2); i = int(t * SR); G[i:i + len(x)] += x
        t += 0.6 + rng.uniform(-0.08, 0.08)
    mouth, last, t, dt, cool, k = 0.0, -1, 0.0, 0.005, -1, 0
    while t < 10.6:
        fl = flow[min(N - 1, int(t * SR))]; mouth += (2.6 * fl + 7 * fl ** 4) * dt
        if mouth >= 1.0 and t - last > 0.33:
            x = gs[k % 3] / np.max(np.abs(gs[k % 3])); k += 1; i = int(t * SR); GU[i:i + len(x)] += x; mouth -= 1.0; last = t
        if t < cool: mouth = min(mouth, 0.5)
        elif mouth > 2.4:
            x = cough(); i = int(t * SR); m = min(len(x), N - i); C[i:i + m] += x[:m]; mouth = 0; last = t + 0.5; cool = t + 1.0
        t += dt
    G *= rms(F) / rms(G); GU *= 1.6 * rms(F) / rms(GU); C *= 2.0 * rms(F) / rms(C)
    save(F + G + GU + C, os.path.join(out, 'goblin-fuel-pour-sound-preview-3.wav'), 0.85)
    return rms(F)


# ---- the game's files ----
FIZZ_LOOP = (0.35, 3.65)   # the fizz's full-level middle (the file fades in and out over 0.3 s), cut at quiet samples


def _wav(name):
    sr, x = wavfile.read(os.path.join(SRC, name)); assert sr == SR
    return x.astype(np.float64) / 32768


def _quiet(x, at):   # the quietest sample within 10 ms of `at` (s): a cut there does not click
    a, b = int((at - 0.01) * SR), int((at + 0.01) * SR)
    return a + int(np.argmin(np.abs(x[a:b])))


def fizz_loop():
    """The pack's fizz (flow 0.6, 4 s) without its fades: one loop. A pop is a few ms, so cutting at quiet samples leaves no click."""
    global rng
    rng = np.random.default_rng(23)
    for s in (1, 2, 3): gulp(s)   # sound3.py made the gulps first (their own generators: the fizz's dice are unchanged by them)
    n4 = 4 * SR; fz = fizz(n4, np.full(n4, 0.6))
    a, b = _quiet(fz, FIZZ_LOOP[0]), _quiet(fz, FIZZ_LOOP[1])
    return fz[a:b] / np.max(np.abs(fz)) * 0.6


def gulps():
    return [g / np.max(np.abs(g)) * 0.8 for g in (gulp(s) for s in (1, 2, 3))]


def glugs():
    """The five glugs of the pack's sfx-B-can-glug.wav (0.62 s apart, each higher), each from 10 ms before it starts."""
    x = _wav('sfx-B-can-glug.wav')
    e = np.abs(x) > 0.02
    starts = [i for i in range(1, len(x)) if e[i] and not e[max(0, i - int(0.3 * SR)):i].any()]
    return [x[max(0, s - int(0.01 * SR)):s + int(0.3 * SR)] for s in starts]


def cough_file():
    x = _wav('sfx-D-cough.wav')
    s = int(np.argmax(np.abs(x) > 0.01))
    return x[max(0, s - int(0.005 * SR)):]


def levels(write_level):
    """The MIX numbers that put the baked files at the preview's ratios (glug = fizz, gulp 1.6x, cough 2x), the gulp at `GULP_MIX`."""
    GULP_MIX = 0.5
    f = fizz_loop(); gl = [write_level(g) for g in glugs()]; gu = [write_level(g) for g in gulps()]; c = write_level(cough_file())
    r = {'fuel_fizz': rms(f), 'fuel_glug': np.mean([rms(g) for g in gl]), 'fuel_gulp': np.mean([rms(g) for g in gu]), 'fuel_cough': rms(c)}
    k = GULP_MIX * r['fuel_gulp'] / 1.6
    return {'fuel_fizz': k / r['fuel_fizz'], 'fuel_glug': k / r['fuel_glug'], 'fuel_gulp': GULP_MIX, 'fuel_cough': 2.0 * k / r['fuel_cough']}


def register(cue, write):
    cue('fuel_fizz')(lambda: write('fuel_fizz', fizz_loop(), 'desk', loop=True))
    def _gl():
        for i, g in enumerate(glugs()): write(f'fuel_glug_{i}', g, 'desk')
    def _gu():
        for i, g in enumerate(gulps()): write(f'fuel_gulp_{i}', g, 'desk')
    cue('fuel_glug')(_gl)
    cue('fuel_gulp')(_gu)
    # fuel_cough is Paweł's found recording since 0.306.0 (#428): tools/sfx/fuel_found.py (cough_file() stays for levels())


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else '.'
    print('ok', round(preview(out), 4))
