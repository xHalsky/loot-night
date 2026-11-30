"""Excel's music (#164, #168, #204, #216): the corporate job, quietly in the background while Excel is in front (the RPG
is muted then). Registered into make.py:

    python3 tools/sfx/make.py mus_excel

The PC's own sound, so none of the console's chain. Paweł on the first take (an 80s corporate funk at 112 BPM): way
slower, very light on drums, synthy, almost elevator music. On the second (mall wave, 72 BPM): too much like Age of
Judgment's music, an RPG town (#204). On the third (90s office hold music, 96 BPM: a DX piano, a clean guitar on a
tune, a drum machine): still too much like Age of Judgment's music (#216); the player has to feel the change from the
videogame to a clinical corporate job. Against the Crypt it shared the tempo (96), a lead tune over a beat, a hall.

Then the stock music of a corporate video at 120 BPM: not Age of Judgment's, but too energetic (Paweł). Slowed to 80
with the beat in a third of it, its pluck arpeggio over the four chords became a retro JRPG town (Paweł): a diatonic
progression arpeggiated, with no beat, is what a town theme is.

So now the corporate lounge, the music of the lobby and of the slide under the quarterly numbers: downtempo
electronic. What says "not a game" is kept the whole way: a clean, straight electronic beat (the kick on one and three,
finger snaps on two and four, a closed hat on every and; no swing, no dust, no human timing), a sub bass, chord stabs
through a low-pass on the offbeats with a ping-pong echo, a pad ducking under the kick. And nothing a town theme is
made of: no tune, no arpeggio, no piano, no bells or mallets, no cadence: a two-chord vamp in F Lydian (Fmaj9, Em9,
two bars each, over and over). 84 BPM; hi-fi, dry and bright; nothing sampled from the console. Original music. The
form: the vamp (8 bars), a shaker and busier stabs (8), the stabs thinned and darker (8).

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

BPM, BARS = 84, 24
SPB = 60.0 / BPM
LENGTH = BARS * 4 * SPB   # = LOOP_SEC (68.571 s)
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


# ---------------------------------------------------------------- the instruments: electronic, clean
def stab(fs, dur, vel):
    """A deep-house chord stab, slowed: two saws a voice a few cents apart through a low-pass that opens on the hit and
    settles dark (each harmonic weighed by the moving cutoff), short."""
    d = dur + 0.12
    t = tt(d)
    fc = 700 + 2600 * np.exp(-t / 0.07)
    y = np.zeros_like(t)
    for f in fs:
        for det in (1.0, 2 ** (9 / 1200)):
            for k in range(1, 30):
                fk = k * f * det
                if fk > 9000:
                    break
                y += (1.0 / k) * np.sin(2 * np.pi * fk * t + 0.9 * k) * np.exp(-fk / fc)
    return y / (2 * len(fs)) * adsr(len(t), 0.003, 0.25, 0.55, 0.08, dur) * vel


def sub(f, dur, vel):
    """A sub bass: a sine with some of its second harmonic (so a laptop's speakers hear it), round attack, cut clean."""
    d = dur + 0.04
    t = tt(d)
    y = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)
    return y * adsr(len(t), 0.008, 0.5, 0.85, 0.035, dur) * vel


def pad(fs, dur, vel, duck_period=None):
    """An airy pad: three detuned saws a voice, low-passed, slow in and out; ducking under the kick (its sidechain,
    the kick every duck_period seconds from the note's start)."""
    d = dur + 0.4
    t = tt(d)
    y = np.zeros_like(t)
    for f in fs:
        for dt in (-0.06, 0.0, 0.07):
            ph = (f * (1 + dt / 100) * t) % 1.0
            y += 2 * ph - 1
    y = D.lp(y / (3 * len(fs)), 1200)
    duck = 1 - 0.5 * np.exp(-(t % duck_period) / 0.16) if duck_period else 1.0
    return y * adsr(len(t), 0.6, 1.0, 1.0, 0.5, dur) * duck * vel


# ---------------------------------------------------------------- the drums: clean, straight, soft
def _kick():
    t = tt(0.35)
    f = 46 + 55 * np.exp(-t / 0.02)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16) * np.minimum(1, t / 0.002)


def _snap():
    """A finger snap: two quick bursts, bright, short."""
    t = tt(0.12)
    burst = np.where(t >= 0, np.exp(-t / 0.004), 0) * 0.7 + np.where(t >= 0.008, np.exp(-np.maximum(0, t - 0.008) / 0.028), 0)
    return D.bp(D.white(0.12), 1600, 7000) * burst


def _hat():
    t = tt(0.06)
    return D.hp(D.white(0.06), 7500) * np.exp(-t / 0.014) * np.minimum(1, t / 0.0005)


def _shaker(acc):
    t = tt(0.07)
    return D.hp(D.white(0.07), 6000) * np.minimum(1, t / 0.006) * np.exp(-t / 0.022) * acc


# ---------------------------------------------------------------- the song: a two-chord vamp, over and over
CH = {   # (voicing, sub)
    'Fmaj9': (['F3', 'A3', 'C4', 'E4', 'G4'], 'F1'), 'Em9': (['E3', 'G3', 'B3', 'D4', 'F#4'], 'E1')}
PROG = ['Fmaj9', 'Fmaj9', 'Em9', 'Em9']   # F Lydian: two bars each, no cadence, no tune
STABS = [(0.75, 0.42, 0.7), (2.5, 0.42, 0.9), (3.25, 0.3, 0.55)]   # the stabs: (beat, length in beats, velocity)
STABS_B = [(0.75, 0.42, 0.7), (1.5, 0.3, 0.5), (2.5, 0.42, 0.9), (3.5, 0.3, 0.6)]
SUBS = [(0, 1.4, 0.9), (1.75, 0.55, 0.6), (2.5, 1.3, 0.8)]   # the sub's rhythm
A_, B_, C_ = range(0, 8), range(8, 16), range(16, 24)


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
    K, SN, HT = _kick(), _snap(), _hat()
    for bar in range(BARS):
        ch = PROG[bar % 4]
        vo, root = CH[ch]
        fs, r = [nf(x) for x in vo], nf(root)
        # the beat, the whole way: the kick on one and three, snaps on two and four, a hat on every and, a soft shaker
        for b in (0, 2):
            tl.put('drums', K, tl.at(bar, b), 0.85)
        for b in (1, 3):
            tl.put('drums', SN, tl.at(bar, b), 1.2, 0.15)
        for e in range(4):
            tl.put('hats', HT, tl.at(bar, e + 0.5), 0.4 if bar not in C_ else 0.3, -0.25)
        if bar in B_:
            for s in range(16):
                tl.put('shk', _shaker(0.5 if s % 2 else 0.25), tl.at(bar, s / 4), 1.0, 0.45)
        # the sub
        for b, dur, v in SUBS:
            tl.put('bass', sub(r * 2, dur * SPB, v), tl.at(bar, b))
        # the chord stabs on the offbeats (busier in B, sparse and darker in C)
        pat = STABS_B if bar in B_ else STABS
        for b, dur, v in pat:
            if bar in C_ and v < 0.7:
                continue
            tl.put('stab', stab(fs[1:] if bar in C_ else fs, dur * SPB, v), tl.at(bar, b), 1.0, 0.0)
        # the pad: the chord held two bars, ducking under the kick
        if bar % 2 == 0:
            tl.put('pad', pad([f * 0.5 for f in fs[:3]] + fs[3:], 8 * SPB, 0.5, duck_period=2 * SPB), tl.at(bar, 0), 1.0, 0.0)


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


# the balance: no tune, so the stabs sit on top; the drums tight and present (it's the beat that says "corporate")
BUS_GAIN = {'stab': 0.55, 'pad': 1.0, 'bass': 0.17, 'drums': 0.4, 'hats': 0.4, 'shk': 0.25}


def mixdown(tl):
    """A small bright room and a dotted-eighth ping-pong on the stabs, a chorus on the pad, the beat and the sub dry."""
    b = tl.bus
    parts = {}
    parts['stab'] = plate(echo(b['stab'], 0.75 * SPB, 0.3, 0.2, 4000), 0.8, 0.1)
    parts['pad'] = chorus(b['pad'], 0.25, 0.003, 0.012)
    parts['bass'] = b['bass']
    parts['drums'] = plate(b['drums'], 0.5, 0.05)
    parts['hats'] = b['hats']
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
