"""Excel's music (#164, #168, #204, #216): the corporate job, quietly in the background while Excel is in front (the RPG
is muted then). Registered into make.py:

    python3 tools/sfx/make.py mus_excel

The PC's own sound, so none of the console's chain. Paweł on the first take (an 80s corporate funk at 112 BPM): way
slower, very light on drums, synthy, almost elevator music. On the second (mall wave, 72 BPM): too much like Age of
Judgment's music, an RPG town (#204). On the third (90s office hold music, 96 BPM: a DX piano, a clean guitar on a
tune, a drum machine): still too much like Age of Judgment's music (#216); the player has to feel the change from the
videogame to a clinical corporate job. Against the Crypt it shared the tempo (96), a lead tune over a beat, a hall.

So now the stock music of a corporate video: the onboarding module, the quarterly town hall, the "our values" slide.
Everything Age of Judgment's music is not, but downtempo (#216, Paweł on the first take at 120 BPM with four on the
floor: way slower, too energetic): 80 BPM on a grid (no swing, no human timing), C major on the four chords every
corporate track uses (Cadd9, G, Am7, Fmaj7, a bar each, over and over), no tune to follow, only patterns: a soft synth
pluck's ostinato in eighths, a clean piano holding each chord, a low still saw pad, a round sine bass; a half-time
beat in the middle third only (a soft kick, a clap on the three, a shaker). Hi-fi and dry: a small bright room, wide
stereo, a clean digital master. No tape, no lofi, no hall, no minor key, no strings, no flute, no choir, no bells or
mallets (a marimba or a glockenspiel would be the stock music's, but they are the town's music box again), nothing
sampled from the console. Original music. The form: calm (8 bars: pluck, piano, pad, bass), the beat (8), the break
(8: the pluck's accents over the chords), back to calm.

An exact loop like the RPG's music: rendered twice, the second pass kept, so the room over the loop's end rings into
its start. The file carries LOOP_PAD of wrap-around on both sides; LOOP_SEC in src/data/sounds.ts holds LENGTH.
"""
import os
import subprocess
import tempfile

import numpy as np
from scipy import signal
from scipy.io import wavfile

import dsp as D
from dsp import SR

BPM, BARS = 80, 24
SPB = 60.0 / BPM
LENGTH = BARS * 4 * SPB   # = LOOP_SEC (72 s)
OUT_SR, OUT_BR = 32000, '64k'   # the PC's sound (the desk's rate), in stereo; a little more bitrate: it's hi-fi
tt = D.tt   # the same sample count as D.white(d)


def nf(name):
    """'C4' -> Hz (sharps or flats)."""
    names = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
    k = names[name[0]]
    i = 1
    while i < len(name) and name[i] in '#b':
        k += 1 if name[i] == '#' else -1
        i += 1
    return 440.0 * 2 ** ((k + 12 * (int(name[i:]) + 1) - 69) / 12)


def adsr(n, a, d, s, r, hold):
    """Attack, decay to sustain s, hold until `hold` s, release r (all in seconds; n samples)."""
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    rel = np.clip(1 - (t - hold) / max(r, 1e-4), 0, 1)
    return e * np.where(t > hold, rel, 1)


# ---------------------------------------------------------------- the instruments: clean, clinical
def pluck(f, vel):
    """A synth pluck, the tech explainer's: two saws a few cents apart, the filter snapping shut (each harmonic dies
    faster than the one under it), a touch of its own echo left to the mix."""
    d = 0.5
    t = tt(d)
    y = np.zeros_like(t)
    for det in (1.0, 2 ** (8 / 1200)):
        for k in range(1, 40):
            fk = k * f * det
            if fk > 13000:
                break
            y += (1.0 / k) * np.sin(2 * np.pi * fk * t) * np.exp(-t / (0.22 / (1 + 0.55 * (k - 1))))
    return y * np.minimum(1, t / 0.0015) * np.exp(-t / 0.35) * vel * 0.5


def piano(f, dur, vel):
    """A clean digital piano: a stiff string's partials (a little inharmonic), the high ones dying first, the hammer;
    damped at the key's release."""
    d = dur + 0.18
    t = tt(d)
    y = np.zeros_like(t)
    B = 0.00035
    for k in range(1, 14):
        fk = k * f * np.sqrt(1 + B * k * k)
        if fk > 12000:
            break
        y += (1.0 / k ** 1.1) * np.sin(2 * np.pi * fk * t + 0.3 * k) * np.exp(-t / (1.8 * (261.6 / f) ** 0.3 / (1 + 0.45 * (k - 1))))
    y += D.bp(D.white(d), 900, 5000) * np.exp(-t / 0.003) * 0.15
    damp = np.clip(1 - (t - dur) / 0.12, 0, 1)
    return y * damp * np.minimum(1, t / 0.001) * vel * 0.35


def sinebass(f, dur, vel):
    """A round sine bass with a touch of its second harmonic, cut clean."""
    d = dur + 0.03
    t = tt(d)
    y = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(4 * np.pi * f * t)
    return y * adsr(len(t), 0.004, 0.4, 0.8, 0.025, dur) * vel


def pad(fs, dur, vel, pump=False):
    """An airy pad: three detuned saws a voice, low-passed, slow in and out; pumping, it ducks under every beat (the
    kick's sidechain)."""
    d = dur + 0.4
    t = tt(d)
    y = np.zeros_like(t)
    for f in fs:
        for dt in (-0.06, 0.0, 0.07):
            ph = (f * (1 + dt / 100) * t) % 1.0
            y += 2 * ph - 1
    y = D.lp(y / (3 * len(fs)), 1400)
    duck = 1 - 0.7 * np.exp(-(t % SPB) / 0.09) if pump else 1.0
    return y * adsr(len(t), 0.5, 1.0, 1.0, 0.4, dur) * duck * vel


# ---------------------------------------------------------------- the drums: small, tight, quantized
def _kick():
    t = tt(0.3)
    f = 48 + 70 * np.exp(-t / 0.018)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.11) * np.minimum(1, t / 0.0015)


def _clap():
    t = tt(0.25)
    burst = np.zeros_like(t)
    for k, at in enumerate((0.0, 0.011, 0.022)):
        burst += np.where(t >= at, np.exp(-(t - at) / (0.006 if k < 2 else 0.07)), 0) * (0.8 if k < 2 else 1.0)
    return D.bp(D.white(0.25), 900, 4500) * burst


def _shaker(acc):
    t = tt(0.07)
    return D.hp(D.white(0.07), 6000) * np.minimum(1, t / 0.006) * np.exp(-t / 0.022) * acc


# ---------------------------------------------------------------- the song: four chords, over and over
CH = {   # (voicing, bass)
    'C': (['C4', 'E4', 'G4', 'D5'], 'C2'), 'G': (['B3', 'D4', 'G4', 'D5'], 'G1'),
    'Am': (['A3', 'C4', 'E4', 'G4'], 'A1'), 'F': (['A3', 'C4', 'E4', 'F4'], 'F1')}
PROG = ['C', 'G', 'Am', 'F']
ARP = {   # the pluck's sixteenths (an octave up from the voicing, by the voicing's index; -1 a rest)
    'C': [0, 2, 1, 3, 2, 1, 0, 2, 3, 1, 2, 0, 3, 2, 1, 2], 'G': [0, 2, 1, 3, 2, 1, 0, 2, 3, 1, 2, 0, 3, 2, 1, 2],
    'Am': [0, 2, 1, 3, 2, 1, 0, 2, 3, 1, 2, 0, 3, 2, 1, 2], 'F': [0, 2, 1, 3, 2, 1, 0, 2, 3, 1, 2, 0, 3, 2, 1, 2]}
ACC = [1.0, 0.6, 0.75, 0.85, 0.6, 0.8, 0.7, 0.6]   # the pluck's eighths
CALM, BEAT, BREAK = range(0, 8), range(8, 16), range(16, 24)


class Tl:
    """Stereo buses on a timeline two loops long (+ tail); every note goes in both passes."""
    def __init__(self):
        self.n = int((2 * LENGTH + 5) * SR)
        self.bus = {}

    def at(self, bar, beat):
        return (bar * 4 + beat) * SPB   # on the grid: no swing, no human timing

    def put(self, bus, x, t, gain=1.0, pan=0.0):
        b = self.bus.setdefault(bus, np.zeros((self.n, 2)))
        lg, rg = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        for p in (0, 1):
            i = int((t + p * LENGTH) * SR)
            m = min(len(x), self.n - i)
            if m > 0:
                b[i:i + m, 0] += x[:m] * gain * lg
                b[i:i + m, 1] += x[:m] * gain * rg


def compose(tl):
    D.seed(64100)
    K, CL = _kick(), _clap()
    for bar in range(BARS):
        ch = PROG[bar % 4]
        vo, root = CH[ch]
        fs, r = [nf(x) for x in vo], nf(root)
        brk, beat = bar in BREAK, bar in BEAT
        # the pluck's ostinato in eighths, soft; in the break only its accents
        for e in range(8):
            k = ARP[ch][2 * e]
            if brk and ACC[e] < 0.8:
                continue
            tl.put('plk', pluck(fs[k] * 2, ACC[e] * 0.6), tl.at(bar, e / 2), 1.0, -0.3 if e % 2 else 0.3)
        # the piano: the chord held on the one, its top again on the three
        for f in fs:
            tl.put('pno', piano(f, 2 * SPB * 0.95, 0.5), tl.at(bar, 0), 1.0, -0.1)
        tl.put('pno', piano(fs[-1], 2 * SPB * 0.9, 0.32), tl.at(bar, 2), 1.0, -0.1)
        # the pad, always, low and still
        tl.put('pad', pad([f * 0.5 for f in fs] + [fs[-1]], 4 * SPB, 0.45), tl.at(bar, 0), 1.0, 0.0)
        # the bass: the root held a bar (half notes with the beat)
        if beat:
            for b in (0, 2):
                tl.put('bass', sinebass(r * 2, 1.9 * SPB, 0.8 if b == 0 else 0.6), tl.at(bar, b))
        else:
            tl.put('bass', sinebass(r * 2, 3.9 * SPB, 0.7), tl.at(bar, 0))
        # the beat, half-time: the kick on the one and the and of two, a soft clap on the three, a shaker in eighths
        if beat:
            tl.put('drums', K, tl.at(bar, 0), 0.8)
            tl.put('drums', K, tl.at(bar, 1.5), 0.55)
            tl.put('drums', CL, tl.at(bar, 2), 0.4, 0.05)
            for e in range(8):
                tl.put('shk', _shaker(0.5 if e % 2 else 0.28), tl.at(bar, e / 2), 1.0, 0.5)


# ---------------------------------------------------------------- effects and the master
def chorus(x, rate=0.7, depth=0.0022, base=0.011):
    n = len(x)
    t = np.arange(n) / SR
    out = np.zeros_like(x)
    for c, ph in ((0, 0.0), (1, np.pi / 2)):
        d = (base + depth * np.sin(2 * np.pi * rate * t + ph)) * SR
        idx = np.arange(n) - d
        out[:, c] = 0.6 * x[:, c] + 0.55 * np.interp(idx, np.arange(n), x[:, c])
    return out


def echo(x, delay, fb=0.3, wet=0.22, lp=3500):
    """A ping-pong echo."""
    n = len(x)
    d = int(delay * SR)
    y = np.zeros_like(x)
    tap = D.lp(x.mean(axis=1), lp)
    g = 1.0
    for k in range(1, 6):
        g *= fb if k > 1 else 1.0
        i = d * k
        if i >= n:
            break
        y[i:, k % 2] += tap[:n - i] * g
    return x + y * wet


def _comb(x, L, g, damp=0.3):
    """y[n] = x[n-L] + g((1-damp) y[n-L] + damp y[n-L-1]), block by block (L samples at a time)."""
    n = len(x)
    y = np.zeros(n + L + 1)
    xd = np.concatenate([np.zeros(L), x])[:n]
    for s0 in range(0, n, L):
        e0 = min(s0 + L, n)
        o = s0 + L + 1   # y is offset by L + 1
        y[o:e0 + L + 1] = xd[s0:e0] + g * ((1 - damp) * y[o - L:e0 + 1] + damp * y[o - L - 1:e0])
    return y[L + 1:]


def _allpass(x, L, g=0.5):
    """y[n] = -g x[n] + x[n-L] + g y[n-L], block by block."""
    n = len(x)
    y = np.zeros(n + L)
    xd = np.concatenate([np.zeros(L), x])[:n]
    for s0 in range(0, n, L):
        e0 = min(s0 + L, n)
        y[s0 + L:e0 + L] = -g * x[s0:e0] + xd[s0:e0] + g * y[s0:e0]
    return y[L:]


_IR = {}


def _plate_ir(decay):
    """The plate's impulse response (Freeverb's combs and all-passes), stereo, made once per decay."""
    if decay not in _IR:
        n = int(decay * 1.3 * SR)
        imp = np.zeros(n)
        imp[0] = 1.0
        outs = []
        for ch in (0, 1):
            acc = np.zeros(n)
            for c in (1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617):
                L = c + (23 if ch else 0)
                acc += _comb(imp, L, 10 ** (-3 * L / SR / decay))
            acc /= 8
            for ap in (556, 441, 341, 225):
                acc = _allpass(acc, ap + (23 if ch else 0))
            outs.append(D.lp(acc, 7000, 1))
        _IR[decay] = np.stack(outs, axis=1) * 3.0
    return _IR[decay]


def plate(x, decay=1.6, wet=0.18):
    """A bright short plate, by convolution with its response."""
    ir = _plate_ir(decay)
    mono = x.mean(axis=1)
    w = np.stack([signal.fftconvolve(mono, ir[:, c])[:len(x)] for c in (0, 1)], axis=1)
    return x * (1 - wet) + w * wet


def glue(x, thr_db=-16, ratio=2.0, att=0.01, rel=0.2):
    """A gentle bus compressor (RMS envelope, stereo-linked)."""
    lvl = np.sqrt(signal.lfilter([1 - np.exp(-1 / (0.03 * SR))], [1, -np.exp(-1 / (0.03 * SR))], x.mean(axis=1) ** 2) + 1e-12)
    db = 20 * np.log10(lvl)
    over = np.maximum(0, db - thr_db)
    gr = -over * (1 - 1 / ratio)
    # smooth the gain: attack and release
    a, r = np.exp(-1 / (att * SR)), np.exp(-1 / (rel * SR))
    out = np.zeros_like(gr)
    g = 0.0
    for i in range(0, len(gr), 64):   # block-wise is enough for a glue
        target = gr[i:i + 64].min()
        k = a if target < g else r
        g = target + (g - target) * k ** 64
        out[i:i + 64] = g
    return x * (10 ** (out / 20))[:, None]


# the balance: no tune, so the pluck sits on top; the drums tight and present (it's the beat that says "corporate")
BUS_GAIN = {'plk': 0.5, 'pno': 0.45, 'pad': 0.22, 'bass': 0.3, 'drums': 0.36, 'shk': 0.12}


def mixdown(tl):
    """A small bright room on the melodic parts, the drums and the bass dry."""
    b = tl.bus
    parts = {}
    parts['plk'] = plate(echo(b['plk'], 0.75 * SPB, 0.18, 0.1, 6000), 0.6, 0.08)
    parts['pno'] = plate(b['pno'], 0.7, 0.1)
    parts['pad'] = chorus(b['pad'], 0.3, 0.003, 0.012)
    parts['bass'] = b['bass']
    parts['drums'] = b['drums']
    parts['shk'] = b['shk']
    return {k: v * BUS_GAIN[k] for k, v in parts.items()}


def shelf(x, f, db):
    """A high shelf (RBJ, S = 1)."""
    A_ = 10 ** (db / 40)
    w = 2 * np.pi * f / SR
    al = np.sin(w) / 2 * np.sqrt(2)
    c = np.cos(w)
    b = [A_ * ((A_ + 1) + (A_ - 1) * c + 2 * np.sqrt(A_) * al), -2 * A_ * ((A_ - 1) + (A_ + 1) * c),
         A_ * ((A_ + 1) + (A_ - 1) * c - 2 * np.sqrt(A_) * al)]
    a = [(A_ + 1) - (A_ - 1) * c + 2 * np.sqrt(A_) * al, 2 * ((A_ - 1) - (A_ + 1) * c), (A_ + 1) - (A_ - 1) * c - 2 * np.sqrt(A_) * al]
    return signal.lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=0)


def master(y):
    """A clean digital master: glue, +1.5 dB of shine from 5 kHz up to the file's top, a clean limit."""
    y = glue(y, -20, 2.0, 0.01, 0.15)
    y = shelf(y, 5000, 1.5)
    y = signal.sosfiltfilt(signal.butter(2, 15500 / (SR / 2), 'low', output='sos'), y, axis=0)
    pk = np.max(np.abs(y)) + 1e-9
    return np.tanh(1.02 * y / pk) / np.tanh(1.02) * pk


def render(stems=False):
    tl = Tl()
    compose(tl)
    parts = mixdown(tl)
    a, b = int(LENGTH * SR), int(2 * LENGTH * SR)
    if stems:
        return {k: v[a:b] for k, v in parts.items()}
    y = master(sum(parts.values()))
    return y[a:b].copy()


def level(x2):
    """The loudest 300 ms at -18 dB RMS unless the peak would pass -1 dB (as the RPG's music)."""
    m = x2.mean(axis=1)
    w = int(0.3 * SR)
    st = np.sqrt(np.max(np.convolve(m ** 2, np.ones(w) / w, mode='same'))) + 1e-9
    return x2 * min(10 ** (-18 / 20) / st, 10 ** (-1 / 20) / (np.max(np.abs(x2)) + 1e-9))


def write_loop(out_dir, name, x2, pad):
    p = int(round(pad * SR))
    x2 = np.concatenate([x2[-p:], x2, x2[:p]])
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f:
        wavfile.write(f.name, SR, (np.clip(x2, -1, 1) * 32767).astype(np.int16))
        tmp = f.name
    dst = os.path.join(out_dir, name + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-ac', '2', '-ar', str(OUT_SR), '-b:a', OUT_BR,
                    '-map_metadata', '-1', '-write_xing', '1', dst], check=True)
    os.unlink(tmp)


def register(cue, out_dir, pad):
    @cue('mus_excel')
    def _():
        write_loop(out_dir, 'mus_excel', level(render()), pad)
