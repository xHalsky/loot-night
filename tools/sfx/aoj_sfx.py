"""The RPG's own sounds (#155, docs/design/screen.md, Audio): Age of Judgment on the monitor sounds like the late-90s
console game it looks like, the way its launch already does (launch.py, ps1.py). Registered into make.py:

    python3 tools/sfx/make.py rpg_slash die_gaoler   # any cue
    python3 tools/sfx/make.py 'rpg_*' 'die_*'         # a group (make.py: a trailing * bakes every cue it starts)

Every cue is built at 44.1 kHz from layers: Kenney CC0 impacts pitched down for weight, synthesised iron (inharmonic
partials: bars, bowls, cracked bells), chain, grit and debris, the console's own sampled instruments from ps1.py (choir,
organ, brass, harp, the bell, timpani). Then it goes through the console (psx): a little drive for the crunch, down to
the sample's own rate (16,000 or 22,050 Hz: the console kept its effects small), the 4-bit ADPCM round trip, back up
with a plain interpolation (its grain), the console's reverb at 22,050 Hz.

The world is iron angels, the Church and its crypts (aoj-world.md): everything here is iron, stone, chain, bells,
choir and fire, and it plays it straight. Battle has weight (#157): every blow is a body hit with a fast-falling thump,
a dense crunch and a short edge (blow()), pieces land as thuds and grit, iron is struck and stopped; nothing in battle
rings but the bells, the choir and the organ (ringing iron read as empty pots and porcelain). The jokes stay in real life. The loot goblin (#176, #177) is a crypt goblin
(a critter you catch) staggering under a sack too heavy for him: his voice is throat.py's (a source-filter throat: he
laughs when he gets away and is crushed when caught), his feet, his hoard grinding in the burlap, the gold pouring out. Everything is seeded: a rebuild gives the same
files. The wind-ups are as long as tuning's (BOSS_WINDUP_SEC 3, LOAN_WINDUP_SEC 2, EVICT_WINDUP_SEC 3,
LINE_BREAK_WINDUP_SEC 1) and a little more: the game cuts them where the move lands.
"""
import os
import subprocess

import numpy as np
from scipy import signal

import dsp as D
import ps1
from dsp import SR, tt, secs, place
from ps1 import PSR, nf
from launch import trim_tail, dsine, noise_burst, resample_pitch, thunder_roll, woodtap
import throat as T

KEN = None   # make.py's kenney(), set by register()
_KC = {}


# ---------------------------------------------------------------- the console
def psx(x, rate=22050, drive=0.0, wet=0.14, decay=1.2, pre=0.0, lowcut=0):
    """A cue through the console: drive, the sample at its own rate through ADPCM, back up plainly, the reverb.
    lowcut (#192): the deep sub thinned first, so the loudness goes to the thump and the crunch a laptop plays."""
    x = np.asarray(x, dtype=np.float64)
    if lowcut:
        x = D.hp(x, lowcut, 2)
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.92
    if drive > 0:
        x = np.tanh(drive * x) / np.tanh(drive) * 0.92
    g = int(np.gcd(int(rate), SR))
    y = signal.resample_poly(x, rate // g, SR // g)
    y = ps1.adpcm(np.clip(y, -1, 1))
    if rate != PSR:   # the voice plays it back at the chip's rate: a plain interpolation, no smoothing
        n = int(len(y) * PSR / rate)
        y = np.interp(np.arange(n) * rate / PSR, np.arange(len(y)), y)
    if wet > 0:
        y = ps1.hall(y, decay=decay, wet=wet, pre=pre).mean(axis=1)
    return trim_tail(ps1.from_psr(y), -54)


class Mix:
    """Layers placed in time; the buffer grows to fit them (nothing is cut short)."""

    def __init__(self):
        self.parts = []

    def add(self, src, at=0.0, g=1.0):
        y = np.asarray(src, dtype=np.float64) * g
        f = min(len(y) // 4, secs(0.08))   # every layer dies away at its own end (a cut layer clicks)
        if f > 1:
            y = y.copy()
            y[-f:] *= np.cos(np.linspace(0, np.pi / 2, f)) ** 2
        self.parts.append((secs(at), y))
        return self

    def out(self):
        n = max(i + len(s) for i, s in self.parts)
        y = np.zeros(n)
        for i, s in self.parts:
            y[i:i + len(s)] += s
        return y


# ---------------------------------------------------------------- sources
def K(name, semis=0.0, gain=1.0):
    """A Kenney recording, pitched (semitones, by playing it slower or faster: a sampler's way)."""
    if name not in _KC:
        _KC[name] = KEN(name)
    x = _KC[name]
    if semis:
        x = resample_pitch(x, 2 ** (-semis / 12))
    return x * gain


_RC = {}


def rec(name, semis=0.0, tau=None, hold=0.0, lo=None, hi=None, at=0.0, cut=1.6, onset=True):
    """A recording as it is (#563): from its onset (or `at` seconds after it), pitched, damped by a hand after `hold`, its peak at 1.
    From tools/sfx/vcsl/ (struck things, CC0) or kenney/ (CC0)."""
    if name not in _RC:
        here = os.path.dirname(os.path.abspath(__file__))
        p = os.path.join(here, 'vcsl', name + '.flac')
        p = p if os.path.exists(p) else os.path.join(here, 'kenney', name + '.ogg')
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        _RC[name] = np.frombuffer(raw, np.float32).astype(np.float64)
    x = _RC[name]
    i = int(np.argmax(np.abs(x) > 0.12 * np.max(np.abs(x)))) if onset else 0
    x = x[max(0, i - 60) + secs(at):][:secs(cut)].copy()
    x[:90] *= np.linspace(0, 1, 90)
    if semis:
        x = resample_pitch(x, 2 ** (-semis / 12))
    if lo:
        x = D.hp(x, lo, 2)
    if hi:
        x = signal.sosfilt(signal.butter(2, hi, fs=SR, output='sos'), x)
    if tau:
        t = np.arange(len(x)) / SR
        x = x * np.exp(-np.clip(t - hold, 0, None) / tau)
    return x / (np.max(np.abs(x)) + 1e-9)


IRON = [(1.0, 1.0), (2.32, 0.7), (3.86, 0.5), (5.41, 0.34), (7.13, 0.22), (9.6, 0.12)]     # a plate of angel iron
BAR = [(1.0, 1.0), (2.756, 0.6), (5.404, 0.35), (8.933, 0.18)]                            # a rod, a blade, a bone
BOWL = [(1.0, 1.0), (2.4, 0.55), (4.5, 0.3), (6.9, 0.15)]                                 # a helm, a censer, a cage
BELL_SMALL = [(0.5, 0.25), (1.0, 1.0), (1.19, 0.5), (1.5, 0.35), (2.0, 0.4), (2.5, 0.15), (3.0, 0.1)]
CRACKED = [(1.0, 1.0), (1.13, 0.6), (2.08, 0.5), (2.71, 0.45), (3.5, 0.3), (4.6, 0.2)]     # close partials: it beats
GLASS = [(1.0, 1.0), (2.0, 0.45), (2.95, 0.3), (4.1, 0.15)]


def env_ar(d, a, tau):
    t = tt(d)
    return np.clip(t / max(a, 1e-4), 0, 1) * np.exp(-np.clip(t - a, 0, None) / tau)


def thud(f0, f1, d, tau, a=0.002):
    """A body: a sine falling from f0 to f1."""
    t = tt(d)
    f = f1 + (f0 - f1) * np.exp(-t / (d / 4))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ar(d, a, tau)


def iron(f, d, tau, bright=1.0, ratios=IRON):
    """Struck iron: inharmonic partials, the high ones shorter, each with a slow beat."""
    t = tt(d)
    y = np.zeros(len(t))
    for r, a in ratios:
        if f * r > 10500:
            break
        amp = a * bright ** np.log2(max(r, 1.0))
        tr = tau / max(r, 0.5) ** 0.55
        y += amp * (np.sin(2 * np.pi * f * r * t + r) + 0.3 * np.sin(2 * np.pi * f * r * 1.0031 * t)) * np.exp(-t / tr)
    return y * np.clip(t / 0.001, 0, 1) * np.clip((d - t) / (0.3 * d), 0, 1)   # it dies away inside d, never cut


def tink(f, d=0.12, tau=0.025, ratios=BAR):
    """One small iron piece landing."""
    y = iron(f, d, tau, 0.9, ratios)
    c = D.click(min(d, 0.006), 2000, 9000, 0.0008)
    y[:len(c)] += c * 0.6
    return y


def rattle(d, n, lo, hi, spread, tau=0.025, start=0.0, ratios=BAR, decay=None):
    """n small iron pieces falling: most of them early (an exponential spread), louder first."""
    x = np.zeros(secs(d))
    r = D.rng
    for _ in range(n):
        at = start + r.exponential(spread)
        if at > d - 0.06:
            continue
        a = r.uniform(0.35, 1.0) * np.exp(-(at - start) / (decay or spread * 2.5))
        place(x, tink(r.uniform(lo, hi), 0.14, tau * r.uniform(0.7, 1.3), ratios), at, a)
    return x


def grit(d, tau, lo=1200, hi=8000, dens=900, attack=0.0005):
    """The crunch: sparse impulses and a little hiss, band-passed."""
    n = secs(d)
    r = D.rng
    imp = np.zeros(n)
    m = r.random(n) < dens / SR
    imp[m] = r.standard_normal(int(m.sum()))
    y = D.bp(imp + 0.15 * r.uniform(-1, 1, n), lo, hi)
    return y * D.env_exp(d, tau, attack)


def crackle(d, dens, tau, lo=800, hi=7000):
    """Fire: pops of every size, thinning out."""
    y = np.zeros(secs(d))
    r = D.rng
    t = 0.0
    while True:
        t += r.exponential(1 / dens)
        if t > d - 0.02:
            break
        pop = D.bp(D.white(0.006), lo, hi) * D.env_exp(0.006, 0.0012, 0.0002)
        place(y, pop, t, min(1.0, 0.25 + r.pareto(2.5) * 0.3) * np.exp(-t / tau))
    return y


def chain(d, rate=28, lo=2600, hi=6500, env=None, jit=0.35):
    """Chain links knocking: short bright clinks about `rate` a second; env(t) shapes them."""
    x = np.zeros(secs(d))
    r = D.rng
    t = 0.0
    while t < d - 0.03:
        a = r.uniform(0.4, 1.0) * (env(t) if env else 1.0)
        place(x, iron(r.uniform(lo, hi), 0.05, 0.008, 0.9, [(1, 1), (1.47, 0.6), (2.09, 0.4)]), t, a)
        t += (1 / rate) * r.uniform(1 - jit, 1 + jit)
    return x


def swept(d, pts, env, q=0.6):
    """Noise through a band moving along pts [(fraction, Hz)], shaped by env."""
    nz = D.white(d)
    n = len(nz)
    y = np.zeros(n)
    blk = secs(0.008)
    fr = np.array([p[0] for p in pts])
    lf = np.log([p[1] for p in pts])
    for j0 in range(0, n, blk):
        fc = float(np.exp(np.interp(j0 / n, fr, lf)))
        seg = D.bp(nz[max(0, j0 - blk * 4):j0 + blk], max(40.0, fc * (1 - q / 2)), min(SR * 0.45, fc * (1 + q)))
        y[j0:j0 + blk] = seg[-len(nz[j0:j0 + blk]):]
    return y * env


def whoosh(d, pts, at=0.55, q=0.7, curve=2.0):
    """A swing: swept noise swelling to its peak at `at` (a fraction of d)."""
    u = tt(d) / d
    env = np.where(u < at, (u / at) ** curve, ((1 - u) / (1 - at)) ** 1.4)
    return swept(d, pts, env, q)


def fmz(fc, ratio, d, i0, tau_i, tau_a, attack=0.002, fpath=None):
    """Two-operator FM; fpath(t) moves the pitch (a zap, a shriek)."""
    t = tt(d)
    f = np.broadcast_to(fpath(t) if fpath else fc, t.shape)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph + i0 * np.exp(-t / tau_i) * np.sin(ph * ratio)) * np.exp(-t / tau_a) * np.clip(t / attack, 0, 1)


def drone(f, d, env, voices=3, det=0.006, lp=900):
    y = sum(D.osc(f * (1 + (k - (voices - 1) / 2) * det), d, 'saw') for k in range(voices)) / voices
    return D.lp(y, lp, 2) * env


def growl(d, f0pts, vowel='uh', breath=0.9, jitter=0.16, drive=3.0, male=0.55, env=None):
    """A throat: a big voice through a vowel's formants, rough and driven (the roars, the groans)."""
    t = tt(d)
    f0 = np.interp(t, [p[0] for p in f0pts], [p[1] for p in f0pts])
    F = np.tile(np.array(D.VOWELS[vowel]) * male, (len(t), 1))
    amp = env if env is not None else D.env_lin(d, [(0, 0), (0.08, 1), (d * 0.7, 0.8), (d, 0)])
    v = D.voice(f0, amp, F, breath=breath, tilt=0.6, jitter=jitter, maxf=4000, B=(200, 250, 350))
    v = np.tanh(drive * v / (np.max(np.abs(v)) + 1e-9))
    return v + D.osc(f0 / 2, d) * amp * 0.3


def sigh(d, vowel='a', male=0.8):
    """A breath out: noise through the vowel's formants."""
    nz = D.white(d)
    F = np.array(D.VOWELS[vowel]) * male
    y = sum(D.peak(D.bp(nz, f * 0.7, f * 1.3), f, 6) * w for f, w in zip(F, (1, 0.6, 0.3)))
    return y * D.env_lin(d, [(0, 0), (0.05, 1), (d, 0)])


def ember_out(d=0.7, f0=880):
    """An angel's crimson light going out (an eye, a heart-lens): a falling tone and its fizz."""
    t = tt(d)
    f = f0 * 0.18 ** (t / d)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (d / 3)) * 0.5
    return y + D.bp(D.white(d), 4000, 9000) * np.exp(-t / (d / 4)) * 0.25


# ---------------------------------------------------------------- weight (#157): what a blow is made of
# Paweł on 0.107.0: the blows clanked like empty pots and porcelain, no weight. A blow's weight is a low punch with a
# fast pitch drop, a dense crunch and a short edge; heavy pieces land as thuds and grit; iron is struck and stopped,
# never left ringing (a ring is a pan, a bell, a plate).
def kick(f0, f1, d, tau, sat=1.6, drop=0.03):
    """The weight of a blow: a low thump whose pitch drops fast (as a kick drum's), a little saturated."""
    t = tt(d)
    f = f1 + (f0 - f1) * np.exp(-t / drop)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * env_ar(d, 0.0015, tau)
    return np.tanh(sat * y) / np.tanh(sat)


def crunch(d, tau, lo=300, hi=3500, grain=0.5, attack=0.0008):
    """The crunch of a heavy blow: dense dark noise, a grainy crackle in it."""
    nz = D.bp(D.pink(d), lo, hi)
    nz = nz / (np.max(np.abs(nz)) + 1e-9)
    g = grit(d, tau * 1.4, lo * 1.5, min(hi * 2, 9000), dens=2500)
    g = g / (np.max(np.abs(g)) + 1e-9)
    return (nz * (1 - grain) + g * grain) * D.env_exp(d, tau, attack)


def slap(d=0.015, lo=1200, hi=8000):
    """The edge: the instant it lands."""
    return D.click(d, lo, hi, 0.0025)


def cut(d=0.1, f0=6500, f1=2200, tau=0.035):
    """A blade going through: a bright hiss falling fast."""
    t = tt(d)
    return swept(d, [(0, f0), (1, f1)], np.clip(t / 0.002, 0, 1) * np.exp(-t / tau), q=0.8)


def thunk(f, d=0.12, tau=0.035):
    """Heavy iron struck and stopped (armour, a dropped blade, a helm): low partials that die at once, in noise."""
    t = tt(d)
    y = sum(a * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t / (tau / r ** 0.3)) for r, a in ((1, 1), (1.47, 0.7), (2.09, 0.5), (2.56, 0.35)))
    y = y + 0.8 * D.bp(D.white(d), f * 0.8, min(f * 5, 10000)) * np.exp(-t / (tau * 0.6))
    return y * np.clip(t / 0.0008, 0, 1) * np.clip((d - t) / (0.3 * d), 0, 1)


def boom(d, cut_hz, tau, attack=0.004):
    """The body of a big blast or a fall: low noise."""
    return D.lp(D.white(d), cut_hz, 2) * env_ar(d, attack, tau)


def rubble(d, n, spread, lo=150, hi=900, start=0.0, decay=None):
    """Heavy pieces landing (iron chunks, bones, stone): each a small thump and a gritty knock, never a ping."""
    x = np.zeros(secs(d))
    r = D.rng
    for _ in range(n):
        at = start + r.exponential(spread)
        if at > d - 0.1:
            continue
        a = r.uniform(0.35, 1.0) * np.exp(-(at - start) / (decay or spread * 2.5))
        f = r.uniform(lo, hi)
        place(x, kick(f * 1.6, f * 0.7, 0.09, 0.025, 1.2), at, a * 0.6)
        place(x, D.bp(D.white(0.06), f * 1.5, min(f * 7, 10000)) * D.env_exp(0.06, 0.012), at, a * 0.8)
    return x


def heavy_chain(d, rate=26, env=None, lo=700, hi=2200):
    """A heavy chain: thick links knocking, dull and gritty."""
    x = np.zeros(secs(d))
    r = D.rng
    t = 0.0
    while t < d - 0.04:
        a = r.uniform(0.4, 1.0) * (env(t) if env else 1.0)
        f = r.uniform(lo, hi)
        place(x, thunk(f, 0.06, 0.012), t, a * 0.6)
        place(x, D.bp(D.white(0.03), f, min(f * 4, 10000)) * D.env_exp(0.03, 0.006), t, a)
        t += (1 / rate) * r.uniform(0.65, 1.35)
    return x


def mail(d=0.14, tau=0.04):
    """Mail shivering under a blow: a dense grainy hiss, no rings."""
    g = grit(d, tau, 2500, 7500, dens=9000)
    return g / (np.max(np.abs(g)) + 1e-9)


def squelch(d=0.12, tau=0.04):
    """The meat under the armour: a dark wet burst falling in pitch."""
    t = tt(d)
    return swept(d, [(0, 1300), (1, 350)], np.clip(t / 0.003, 0, 1) * np.exp(-t / tau), q=0.9)


def rasp(d, f=700, rate=38, tau=None):
    """A throat's rasp (a snarl, a shriek of iron): band noise chopped fast."""
    t = tt(d)
    am = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * rate * t))
    env = env_ar(d, 0.01, tau or d / 2.5)
    return D.bp(D.white(d), f * 0.6, f * 2.4) * am * env


def body(d, tau, lo=120, hi=600):
    """The thud of a body taking it: dark noise in the low mids."""
    nz = D.bp(D.pink(d), lo, hi)
    return nz / (np.max(np.abs(nz)) + 1e-9) * env_ar(d, 0.002, tau)


def crack(d=0.03, lo=1800, hi=7500, n=3, tau=0.007):
    """Where it lands (#192): a few hard ticks inside 6 ms over a bright burst, bone and iron giving. The hit's
    instant: without it a blow is a thud heard from the next room."""
    x = np.zeros(secs(d))
    for i in range(n):
        place(x, D.click(0.006, lo * 0.7, hi, 0.0009), i * 0.0021, 1.0 - 0.22 * i)
    nz = D.bp(D.white(d), lo, hi) * D.env_exp(d, tau, 0.0002)
    y = x / (np.max(np.abs(x)) + 1e-9) + 0.8 * nz / (np.max(np.abs(nz)) + 1e-9)
    return np.tanh(1.6 * y)


def blow(m, at, weight=1.0, f0=200, f1=None, tau=None, punch=0, crunch_lo=500, crunch_hi=3200, crunch_tau=None, edge=0.5, crunch_g=1.0, crack_g=1.0):
    """The core of a blow at `at`, heavier with `weight` (0.5 a dagger, 1 a sword, 1.5 a shield or a crit): the punch
    (a Kenney body hit), its low thump, the body's thud, the crunch (where a blow is heard), its edge. Balanced by
    band like a struck body: about a third sub, a third body, a quarter crunch, a little edge (#157). #192: the crack
    on top where it lands, and the crunch reaching up to 5 kHz (it stopped at 3, a dull thud)."""
    f1 = f1 or 85 - 18 * weight
    tau = tau or 0.045 + 0.035 * weight
    ctau = crunch_tau or 0.035 + 0.02 * weight
    m.add(K(f'impact_punch_heavy_00{punch % 3}', -1 - 1.5 * weight), at, 0.55)
    m.add(kick(f0, f1, 0.15 + 0.2 * weight, tau, sat=2.0), at, 0.22)
    m.add(body(0.12 + 0.1 * weight, 0.03 + 0.03 * weight), at, 0.8)
    m.add(crunch(0.1 + 0.08 * weight, ctau, max(crunch_lo, 700), max(crunch_hi, 5500), grain=0.7), at, 3.6 * crunch_g)
    m.add(crack(0.025 + 0.01 * weight, 1600 + 300 * (1.5 - min(weight, 1.5)), 7500), at, 1.5 * crack_g)
    m.add(slap(), at, edge * 1.4)


# ---------------------------------------------------------------- the loot goblin's (#177): his voice and his hoard
GOB = 1.22   # his throat: a small tract (every formant up a fifth of the way), a man's voice pitched up


def gob_say(plan, pts, seed, **kw):
    """The goblin's voice (throat.py): rough (jitter, shimmer, a little rasp), breathy, a small tract."""
    o = dict(size=GOB, jitter=0.024, shimmer=0.11, diplo=0.16, flutter=0.06, tilt=0.3, seed=seed)
    o.update(kw)
    return T.say(plan, pts, **o)


def gob_puff(seed):
    """Puffing under the load: a short hard breath out, a whisper of voice in it."""
    return gob_say([T.seg(0.015, 'uh', 0, 0.5), T.seg(0.08, 'uh', 0.12, 0.9), T.gap(0.04)], [(0, 230), (0.15, 200)], seed, air=0.06)


def gob_grunt(seed):
    """Heaving the sack higher: a strained grunt through the nose, then out of the mouth, rasping."""
    plan = [T.seg(0.16, 'n', 0.6, 0.05, diplo=0.45, oq=0.42), T.seg(0.2, 'uh', 1.0, 0.12, diplo=0.5, oq=0.42), T.seg(0.1, 'uh', 0.25, 0.6), T.gap(0.04)]
    return gob_say(plan, [(0, 200), (0.18, 225), (0.36, 205), (0.5, 175)], seed, flutter=0.16, shimmer=0.14)


def gob_snicker(seed, calls=4, f0=(380, 320)):
    """A greedy little laugh over his gold, through his teeth: heh heh heh heh."""
    p, f = T.laugh(calls, f0[0], f0[1], 7.0, 6.0, 'e', 0.85, 0.5, h=0.035, seed=seed)
    return gob_say(p + [T.gap(0.04)], f, seed)


def gob_ack(seed):
    """Snatched: a yelp cut off at the throat, "ack!"."""
    plan = [T.seg(0.012, 'ae', 0, 0.45), T.seg(0.12, 'ae', 1.0, 0.15, oq=0.45), T.gap(0.03, 0, 'e'), T.seg(0.018, 'e', 0, 0.25, fric=(0.35, 2300, 2.5)), T.seg(0.03, 'e', 0, 0.2), T.gap(0.04)]
    return gob_say(plan, [(0, 650), (0.04, 760), (0.13, 700), (0.26, 600)], seed, smooth_a=3, tilt=0.2)


def gob_aww(seed):
    """Disappointed: a long whining "awww..." that sinks, breaks into a rasp and runs out of breath."""
    plan = [T.seg(0.05, 'o', 0, 0.5), T.seg(0.42, 'o', 1.0, 0.2), T.seg(0.3, 'oh', 0.8, 0.3), T.seg(0.38, 'u', 0.45, 0.5, diplo=0.45, oq=0.72), T.gap(0.05)]
    pts = [(0, 470), (0.05, 485), (0.2, 535), (0.5, 445), (0.8, 330), (1.15, 238), (1.2, 230)]
    y = gob_say(plan, pts, seed, tilt=0.38, diplo=0.05)   # the whine clear, the rasp only where it breaks
    t = np.arange(len(y)) / SR
    return y * (1 + 0.2 * np.sin(2 * np.pi * 6.5 * t) * np.clip((t - 0.45) / 0.3, 0, 1))   # the sob in it


def gob_sniff(seed):
    """A sniff: breath drawn in hard through the nose."""
    return gob_say([T.seg(0.03, 'n', 0, 0.5), T.seg(0.09, 'n', 0, 1.0), T.gap(0.03)], [(0, 300), (0.2, 300)], seed, air=0.12)


def gob_whimper(seed):
    """A small hurt whimper through the nose, "hnnn"."""
    plan = [T.seg(0.03, 'n', 0, 0.4), T.seg(0.34, 'n', 0.6, 0.25), T.gap(0.04)]
    return gob_say(plan, [(0, 370), (0.12, 400), (0.3, 330), (0.42, 300)], seed, diplo=0.25)


def gob_laugh(seed):
    """Got away: a snicker through his nose, then a full mocking cackle, "HAH HAH HAH ha ha haa", breath drawn in
    with a squeak, and one last "heh"."""
    p1, f1 = T.laugh(3, 340, 320, 7.5, 7.0, 'n', 0.55, 0.45, h=0.03, seed=seed, nasal=True)
    t0 = sum(s['d'] for s in p1)
    p2, f2 = T.laugh(7, 540, 330, 5.4, 3.7, 'a', 1.0, 0.5, seed=seed + 1, last_long=True, start=t0)
    t1 = t0 + sum(s['d'] for s in p2)
    gp, gf = T.gasp(0.3, 780, 0.22)
    p3, f3 = T.laugh(1, 380, 380, 4, 4, 'e', 0.45, 0.45, seed=seed + 2, start=t1 + 0.42)
    plan = p1 + p2 + [T.gap(0.06)] + gp + [T.gap(0.06)] + p3 + [T.gap(0.05)]
    pts = f1 + f2 + [(t1 + 0.06, gf), (t1 + 0.36, gf * 1.1), (t1 + 0.42, 380)] + f3 + [(t1 + 1.2, 330)]
    return gob_say(plan, pts, seed + 3)


# ---------------------------------------------------------------- the heroes' death cries (#235)
# Four men in pain, each in his own throat (throat.py, the goblin's source-filter voice, played straight): a breath
# drawn in, the glottis shut a moment, the cry (pressed, rough, climbing to its peak), the voice breaking, a ragged end
# running out of breath into a rattle of fry. Then he hits the floor (the cue adds the fall and the toll under it).
# What tells them apart (Paweł: four distinct people): the pitch (Arkbishop lowest, Hudzor highest), the vowel, the
# length, the size of the throat and one trait each: Dutch's cry rings inside his great helm, Hixx's is cut off through
# his teeth and caught on a gasp, Hudzor's flips up into falsetto and ends in a sob, Arkbishop's is an old man's,
# wavering, closing to a murmur.
CRY = {
    #           throat  rest, peak   onset, peak, break, tail vowels   open  rasp  flutter  cry s  shimmer jitter  break: f0 x, s
    'knight': dict(size=0.9, f0=(116, 312), v=('uh', 'a', 'a', 'uh'), oq=0.4, diplo=0.32, flutter=0.12, d=1.25, shimmer=0.07, jitter=0.016, brk=(0.58, 0.08), jaw=1.12, tilt=0.08, rough=0.35),
    'rogue': dict(size=1.04, f0=(148, 440), v=('ae', 'ae', 'e', 'ih'), oq=0.48, diplo=0.22, flutter=0.05, d=0.88, shimmer=0.06, jitter=0.014, brk=(0.62, 0.05), jaw=1.1, tilt=0.06, rough=0.28),
    'mage': dict(size=1.09, f0=(164, 520), v=('a', 'ae', 'a', 'oh'), oq=0.64, diplo=0.14, flutter=0.04, d=1.35, shimmer=0.06, jitter=0.012, brk=(1.32, 0.09), jaw=1.08, tilt=0.14, rough=0.18),
    'priest': dict(size=0.95, f0=(102, 268), v=('oh', 'o', 'o', 'u'), oq=0.56, diplo=0.26, flutter=0.09, d=1.4, shimmer=0.12, jitter=0.022, brk=(0.66, 0.07), jaw=1.06, tilt=0.16, rough=0.3),
}
CRY_HEROES = ('knight', 'rogue', 'mage', 'priest')


def cry(who, k):
    """A hero's death cry, variant k: returns (voice at SR peak 1, where it ends in seconds)."""
    V = CRY[who]
    rng = np.random.default_rng(23500 + 10 * CRY_HEROES.index(who) + k)
    j = lambda a=1.0: 1 + a * rng.uniform(-1, 1)   # noqa: E731  (each variant a little different)
    rest, peak = V['f0'][0] * j(0.05), V['f0'][1] * j(0.07)
    d = V['d'] * j(0.1)
    v0, v1, v2, v3 = V['v']
    if k == 1:   # the other vowel a man might find in the same cry
        v1 = {'a': 'ae', 'ae': 'a', 'o': 'oh'}.get(v1, v1)
    inhale = 0.12 + 0.07 * rng.random()
    shut = 0.03 + 0.02 * rng.random()
    on, body, brk_at = 0.07, d * (0.42 + 0.06 * rng.uniform(-1, 1)), 0.0
    bx, bd = V['brk']
    tail = d - on - body - bd
    oq = V['oq']
    plan = [T.seg(0.02, 'ih', 0.0, 0.3), T.seg(inhale, 'ih', 0.06, 0.85, oq=0.8), T.gap(shut, 0.0, v0)]
    plan += [T.seg(on, v0, 0.9, 0.3, oq=oq - 0.08, diplo=V['diplo'] * 0.6, fs=V['jaw'])]
    plan += [T.seg(body * 0.4, v1, 1.0, 0.24, oq=oq - 0.04, diplo=V['diplo'], fs=V['jaw']), T.seg(body * 0.6, v2, 1.0, 0.28, oq=oq, diplo=V['diplo'], fs=V['jaw'])]
    plan += [T.seg(bd, v2, 0.62, 0.3, oq=oq + 0.05, diplo=0.72)]                            # the voice breaking
    plan += [T.seg(tail * 0.55, v3, 0.75, 0.3, oq=min(0.8, oq + 0.12), diplo=V['diplo'] + 0.18),
             T.seg(tail * 0.45, v3, 0.32, 0.55, oq=0.78, diplo=0.62)]                      # ragged, out of breath
    if who == 'priest':   # the lips closing on it: a murmur
        plan[-1] = T.seg(tail * 0.45, 'm', 0.3, 0.35, oq=0.78, diplo=0.55, nasal=True)
    plan += [T.seg(0.16, 'uh', 0.0, 0.42), T.gap(0.05)]                                       # the last breath out
    if who == 'rogue':   # cut off through his teeth, then caught on a gasp
        plan[-2] = T.seg(0.05, 'ih', 0.0, 0.5, fric=(0.25, 4200, 2.0))
        plan[-1] = T.gap(0.06)
        plan += [T.seg(0.13, 'ih', 0.05, 0.7, oq=0.8), T.gap(0.05)]
    # the pitch: a dense track, every 10 ms, so the break can jump
    t0 = 0.02 + inhale + shut
    t1, t2 = t0 + on, t0 + on + body
    t3, t4 = t2 + bd, t2 + bd + tail
    total = sum(s['d'] for s in plan)
    pts = []
    wob = np.convolve(rng.standard_normal(int(total * 100) + 40), np.hanning(9) / np.hanning(9).sum(), 'same') * 2.2
    for tq in np.arange(0, total + 0.01, 0.01):
        if tq < t0:
            f = rest * 1.15
        elif tq < t1:   # the onset: up from a low push to most of the peak
            q = (tq - t0) / on
            f = rest * 1.5 + (peak * 0.86 - rest * 1.5) * (1 - (1 - q) ** 2)
        elif tq < t2:   # the peak: still climbing a little, straining
            q = (tq - t1) / body
            f = peak * (0.86 + 0.14 * np.sin(q * np.pi * 0.8))
        elif tq < t3:   # the break: a jump (up into falsetto, or down into a crack)
            f = peak * bx * (1 + 0.04 * np.sin((tq - t2) * 90))
        elif tq < t4:   # sinking, running out
            q = (tq - t3) / tail
            f = peak * 0.8 * (1 - q) ** 1.6 + rest * 0.62 * (1 - (1 - q) ** 1.6)
            if q > 0.6:   # into the fry
                f = f * (1 - 0.35 * (q - 0.6) / 0.4)
        else:
            f = rest * 0.55
        if who == 'priest':   # an old man's tremor
            f *= 1 + 0.045 * np.sin(2 * np.pi * 5.2 * tq)
        if t0 <= tq < t4:   # no throat holds a cry steady: it wanders, and trembles hardest at the peak
            strain = 1.0 if t1 <= tq < t3 else 0.5
            f *= 1 + 0.035 * wob[int(tq * 100)] + 0.022 * strain * np.sin(2 * np.pi * (8.5 + 2 * wob[int(tq * 100) // 7]) * tq)
        pts.append((float(tq), float(f)))
    y = T.say(plan, pts, size=V['size'], jitter=V['jitter'], shimmer=V['shimmer'], flutter=V['flutter'], diplo=V['diplo'],
              tilt=V['tilt'], oq=oq, seed=23500 + 10 * CRY_HEROES.index(who) + k, smooth_f=18, smooth_a=6, air=0.05)
    t = np.arange(len(y)) / SR
    if who == 'mage':   # the sob in the tail
        y = y * (1 + 0.32 * np.sin(2 * np.pi * 6.4 * t) * np.clip((t - t3) / 0.15, 0, 1))
    if who == 'knight':   # inside his great helm: the voice rings in the iron (a short comb)
        dl = secs(0.0017)
        z = y.copy()
        for _ in range(3):
            z[dl:] += 0.42 * z[:-dl]
        y = 0.55 * y + 0.45 * D.lp(z / (np.max(np.abs(z)) + 1e-9), 4200)
    # the strain: a rough flutter of the loudness at the peak (the folds slapping), and the throat driven hard
    rough = D.lp(rng.standard_normal(len(y)), 45, 2)
    rough /= np.max(np.abs(rough)) + 1e-9
    at_peak = np.clip((t - t0) / 0.08, 0, 1) * np.clip((t4 - t) / 0.25, 0, 1)
    y = y * (1 + V['rough'] * rough * at_peak)
    y = np.tanh(2.2 * y / (np.max(np.abs(y)) + 1e-9))
    y = D.hp(y, 90, 2)
    return y / (np.max(np.abs(y)) + 1e-9), t4


COIN = [(1.0, 1.0), (1.59, 0.62), (2.14, 0.46), (2.65, 0.3), (3.16, 0.2)]   # a thin gold disc


def coin(f=None, tau=None):
    """One coin landing on the stone: a small disc's bright ring, very short, and its tick."""
    f = f or float(D.rng.uniform(2300, 3700))
    return tink(f, 0.1, tau or 0.01 + 0.014 * D.rng.random(), COIN)


def coin_pour(d, mode, n):
    """The hoard pouring out on the stone: a few first, the rush, then the stragglers; some bounce."""
    y = np.zeros(secs(d + 0.3))
    for _ in range(n):
        at = min(d, float(D.rng.gamma(2.0, mode)))
        f = float(D.rng.uniform(2300, 3700))
        g = 0.35 + 0.65 * D.rng.random()
        place(y, coin(f), at, g)
        if D.rng.random() < 0.45:   # it bounces once
            place(y, coin(f * 1.01, 0.008), at + 0.04 + 0.07 * D.rng.random(), g * 0.35)
    return y


def spin_down(d=0.85, f=3100):
    """A coin spinning down on the stone: its rattle quickening as it falls flat, then still."""
    y = np.zeros(secs(d + 0.15))
    at, k = 0.0, 0
    while at < d:
        q = at / d
        place(y, coin(f * (1.0 + 0.015 * (k % 2)), 0.006), at, 0.55 * (1 - 0.55 * q))
        at += 1 / (8 + 60 * q ** 2.2)
        k += 1
    place(y, coin(f * 0.97, 0.03), d, 0.6)
    return y


def footfall(heavy=1.0):
    """A bare clawed foot slapping the stone under a load: the slap, the flesh, the weight behind it, a claw's tick."""
    m = Mix()
    m.add(slap(0.012, 900, 6500), 0, 0.6)
    m.add(D.lp(D.white(0.05) * D.env_exp(0.05, 0.009), 1700), 0, 0.6)
    m.add(thunk(105 + 30 * D.rng.random(), 0.09, 0.022), 0.002, 0.55 * heavy)
    m.add(tink(4300 + 600 * D.rng.random(), 0.03, 0.004), 0.008, 0.12)
    return m.out()


def jostle(g=1.0):
    """The hoard shifting in the sack as a foot lands: a fistful of coins grinding, muffled by the burlap."""
    x = K('handle_coins', float(D.rng.uniform(-5, -2)))
    i = int(D.rng.integers(0, max(1, len(x) - secs(0.24))))
    return D.lp(D.fade(x[i:i + secs(0.24)], 0.004, 0.09), 5000) * g


def rip(d=0.3):
    """Burlap tearing: fibres snapping faster and faster, then gone."""
    y = np.zeros(secs(d + 0.05))
    at = 0.0
    while at < d:
        place(y, D.bp(D.white(0.009), 1400, 6800) * D.env_exp(0.009, 0.002), at, 0.5 + 0.5 * D.rng.random())
        at += (0.5 + D.rng.random()) / (40 + 240 * at / d)
    return y + 0.45 * grit(d + 0.05, d * 0.5, 1200, 7000, 1500)


# ---------------------------------------------------------------- paper and stairs (#179)
def crumple(d, squeezes, dens=700, bright=1.0):
    """Paper crumpled in a fist: crackles in bursts (one per squeeze: (at, width) in seconds), each crackle a tiny click
    in its own band (the sheet's folds snapping), a few loud, most small; a dry rustle under them."""
    n = secs(d)
    t = np.arange(n) / SR
    env = sum(np.exp(-0.5 * ((t - a) / w) ** 2) for a, w in squeezes)
    y = np.zeros(n)
    k = 0
    while k < n:   # clumps of crackles following the squeezes (a fold gives, then the next)
        k += int(D.rng.exponential(SR / (dens * max(0.03, env[min(k, n - 1)]))))
        if k >= n:
            break
        for j in range(int(D.rng.integers(1, 5))):
            L = int(D.rng.uniform(0.0003, 0.0018) * SR) + 4
            fc = float(D.rng.uniform(1800, 8500)) * bright
            c = D.bp(D.rng.standard_normal(L + 40), fc * 0.7, min(10500, fc * 1.4), 2)[:L + 40] * np.exp(-np.arange(L + 40) / L)
            place(y, c * env[k] * min(3.0, D.rng.pareto(2.5) + 0.3) * 0.4, k / SR + j * float(D.rng.uniform(0.002, 0.007)))
    rustle = D.bp(D.rng.standard_normal(n), 1200, 7500, 2) * env * 0.035
    return y + rustle


def stair_step(who, k, g=1.0):
    """One foot coming down a stone step with the body's weight behind it: the heel lands (a low thump whose pitch
    falls, a real boot on a hard step pitched down, the stone's knock), the sole rolls forward a beat later and scuffs
    the grit on the worn step; then who it is: the knight's plate settles and his mail shivers, the rogue's soft
    leather, the mage's robe dragging, the priest's staff knocking the step before him."""
    m = Mix()
    heavy = {'knight': 1.3, 'rogue': 0.6, 'mage': 0.85, 'priest': 1.0}[who]
    f = 98 + 14 * D.rng.random()
    m.add(D.hp(kick(f * 1.7, f, 0.12, 0.03, 1.5), 60), 0, 0.5 * heavy)             # the weight landing (low mids: small speakers keep it)
    m.add(K(f'footstep_wood_00{k % 5}', -4 if who != 'rogue' else -2), 0, 1.1 * heavy)   # a boot on a hard step (a real one, pitched down)
    m.add(slap(0.01, 1400, 7000), 0.001, 0.45 * heavy)                              # the heel's click on stone
    m.add(thunk(175 + 30 * D.rng.random(), 0.1, 0.02), 0.002, 0.6 * heavy)         # the stone's knock
    m.add(grit(0.11, 0.03, 900, 6000, 1100), 0.045, 0.8)                            # the sole rolling forward on the grit
    if who == 'knight':
        m.add(D.lp(K(f'impact_plate_light_00{k % 5}', -7), 3500), 0.012, 0.3)         # his plate settling
        m.add(D.lp(mail(0.16, 0.045), 6000), 0.014, 0.13)
    elif who == 'rogue':
        m.add(D.lp(K(f'footstep_carpet_00{k % 5}', -2), 3200), 0.0, 0.55)
    elif who == 'mage':
        m.add(D.fade(D.hp(K('cloth_1', -3), 500)[:secs(0.28)], 0.01, 0.1), 0.0, 0.4)  # his robe dragging over the step
    elif who == 'priest' and k % 2 == 0:
        m.add(woodtap(470, 0.1), 0.085, 0.5)                                         # the staff, a step ahead of him
        m.add(thunk(320, 0.07, 0.012), 0.085, 0.3)
    return m.out() * g


def stairwell(x, decay=1.7, size=0.6, damp=0.42):
    """A stone stair winding down: the close walls throw a sound straight back (a flutter of short echoes), and the
    stone tube rings on in a dark tail. Freeverb's shape at full rate, smaller and brighter than ps1.hall's. Wet only."""
    x = D.hp(D.lp(np.asarray(x, dtype=np.float64), 3600, 2), 170, 2)   # the stone swallows the highs first; the lows don't wash
    n = len(x) + int(decay * SR * 1.1)
    xin = np.concatenate([x, np.zeros(n - len(x))])
    er = np.zeros(n)
    for i, (d, a) in enumerate([(0.007, 0.6), (0.013, 0.5), (0.021, 0.42), (0.029, 0.34), (0.038, 0.27), (0.05, 0.2), (0.063, 0.15), (0.079, 0.1)]):
        place(er, D.lp(x, 6000 - 500 * i), d, a)                                    # the flutter between the walls
    acc = np.zeros(n)
    for c in (1116, 1188, 1277, 1356, 1422, 1491, 1557, 1617):
        L = int(c * size)
        gfb = 10 ** (-3 * L / SR / decay)
        a = np.zeros(L + 2); a[0] = 1; a[L] = -gfb * (1 - damp); a[L + 1] = -gfb * damp
        b = np.zeros(L + 1); b[L] = 1
        acc += signal.lfilter(b, a, xin + 0.5 * er)
    acc /= 8
    for ap in (556, 441, 341, 225):
        L = int(ap * size)
        b = np.zeros(L + 1); b[0] = -0.5; b[L] = 1
        a = np.zeros(L + 1); a[0] = 1; a[L] = -0.5
        acc = signal.lfilter(b, a, acc)
    return er + D.lp(acc * 3.0, 4200, 1)


def timp(note='D2', d=1.6, vel=1.0, seed=700):
    """A timpani hit d long, let go over its last 40% (the console's own decays longer)."""
    y = ps1.from_psr(ps1.timpani_hit(nf(note), d, vel, seed=seed))
    return y * np.clip((len(y) - np.arange(len(y))) / (0.4 * len(y)), 0, 1)


def snuff(d=0.22):
    """A candle pinched out."""
    t = tt(d)
    return D.bp(D.white(d), 1500, 6000) * np.clip(t / 0.01, 0, 1) * np.exp(-t / 0.07)


# ---------------------------------------------------------------- the console's instruments (ps1.py)
_INST = {}


def inst(name):
    if name not in _INST:
        keep = D.rng   # built once with their own seed: a cue sounds the same baked alone or with the rest
        D.seed(9100 + sum(map(ord, name)))
        if name.startswith('choir_'):
            i = ps1.Instrument(ps1.choir_samples(name[6:]), adsr=(0.06, 0.4, 0.85, 0.5), gain=0.9, dull=0.42)
        elif name == 'organ':
            i = ps1.Instrument(ps1.organ_samples(), adsr=(0.02, 0.3, 0.9, 0.35), gain=0.8)
        elif name == 'brass':
            i = ps1.Instrument(ps1.brass_samples(), adsr=(0.04, 0.25, 0.8, 0.25), gain=1.0, dull=0.45)
        elif name == 'harp':
            i = ps1.Instrument(ps1.harp_samples(), adsr=(0.001, 2.0, 1.0, 0.4), gain=1.0, dull=0.45)
        elif name == 'bell':
            i = ps1.Instrument([ps1.bell_sample('D3', 6.0)], adsr=(0.001, 8.0, 1.0, 1.2), gain=1.0, dull=0.45)
        else:
            raise ValueError(name)
        D.rng = keep
        _INST[name] = i
    return _INST[name]


def play(m, name, n, at, dur, vel=1.0, adsr=None):
    """A note on one of the console's instruments, into the mix. A one-shot sample (the harp, the bell) ends sooner the
    higher it plays: its note lets go before the sample runs out, so nothing is cut."""
    f = nf(n) if isinstance(n, str) else n
    i = inst(name)
    s = i.pick(f)
    if not s.loop:
        dur = min(dur, len(s.data) / PSR / (f / s.root) * 0.85 - (adsr or i.adsr)[3])
    y = i.render(f, max(0.05, dur), vel, adsr=adsr)
    y = y * np.clip((len(y) - np.arange(len(y))) / (0.25 * len(y)), 0, 1)
    m.add(ps1.from_psr(y), at)


# ---------------------------------------------------------------- the cues
def register(cue, write, kenney):
    global KEN
    KEN = kenney

    def out(name, x, profile='game', **kw):
        write(name, psx(x.out() if isinstance(x, Mix) else x, **kw), profile)

    # ================================================ the heroes' blows (one per weapon; #157: weight, not clank)
    @cue('rpg_slash')
    def _slash():
        """The Knight's sword: a short swing, the blade biting through, the blow's weight, mail and meat under it."""
        for k in range(3):
            D.seed(12000 + k)
            m = Mix()
            m.add(whoosh(0.07, [(0, 400), (1, 1800)], at=0.85, q=1.0), 0.0, 0.3)
            hit = 0.028
            blow(m, hit, 1.0, 150 - 10 * k, 46, 0.08, punch=k, crunch_hi=3200)
            m.add(cut(0.09, 6000 - 400 * k, 2000), hit, 0.45)
            m.add(squelch(0.1, 0.035), hit + 0.004, 0.35)
            m.add(thunk(230 + 25 * k, 0.1, 0.025), hit, 0.25)
            out(f'rpg_slash_{k}', m, 'gamehq', lowcut=95, drive=4.0, wet=0.03, decay=0.5)

    @cue('rpg_stab')
    def _stab():
        """The Rogue's dagger: quick and deep, a short hiss, the point going in, a wet punch."""
        for k in range(3):
            D.seed(12100 + k)
            m = Mix()
            m.add(whoosh(0.05, [(0, 900), (1, 3000)], at=0.85, q=0.9), 0.0, 0.25)
            hit = 0.022
            blow(m, hit, 0.6, 210 - 10 * k, 75, 0.045, punch=k + 1, crunch_lo=600, crunch_hi=4000, crunch_tau=0.025, crunch_g=1.6)
            m.add(cut(0.06, 7000, 3000, 0.02), hit, 0.35)
            m.add(squelch(0.09, 0.03), hit + 0.006, 0.5)
            out(f'rpg_stab_{k}', m, 'gamehq', lowcut=95, drive=3.8, wet=0.03, decay=0.5)

    @cue('rpg_bolt')
    def _bolt():
        """The Mage's bolt: a crackling burst that slams in, a low blast under it."""
        for k in range(3):
            D.seed(12200 + k)
            m = Mix()
            d = 0.14
            top = 1100 + 120 * k
            m.add(fmz(0, 1.41, d, 5, 0.05, 0.06, fpath=lambda t: top * (140 / top) ** np.clip(t / d, 0, 1)), 0.0, 0.4)
            m.add(grit(0.12, 0.04, 1200, 7000, dens=4000), 0.0, 0.45)
            m.add(kick(160, 55, 0.35, 0.07), 0.02, 0.4)
            m.add(boom(0.35, 1500, 0.07), 0.02, 0.5)
            m.add(crunch(0.16, 0.04, 500, 5000, grain=0.7), 0.02, 2.4)
            m.add(crack(0.03, 2000, 8000, 4), 0.02, 1.6)   # #192: where it lands
            out(f'rpg_bolt_{k}', m, 'gamehq', lowcut=95, drive=4.0, wet=0.04, decay=0.6)

    @cue('rpg_smite')
    def _smite():
        """The Priest's mace: a heavy blunt blow, a dull crack, a breath of light."""
        for k in range(2):
            D.seed(12300 + k)
            m = Mix()
            m.add(whoosh(0.08, [(0, 300), (1, 1200)], at=0.8, q=1.0), 0.0, 0.3)
            hit = 0.035
            blow(m, hit, 1.2, 170, 50, 0.09, punch=k, crunch_lo=300, crunch_hi=2800, crunch_tau=0.05, edge=0.35, crunch_g=1.4)
            m.add(K(f'impact_wood_heavy_00{k}', -6), hit, 0.45)
            t = tt(0.4)
            m.add(D.bp(D.white(0.4), 3500, 8000) * np.clip(t / 0.03, 0, 1) * np.exp(-t / 0.12), hit + 0.01, 0.12)   # the light
            out(f'rpg_smite_{k}', m, 'gamehq', lowcut=95, drive=4.0, wet=0.04, decay=0.6)

    @cue('rpg_bash')
    def _bash():
        """Bash: the Knight's shield driven in with his weight behind it. It plays at the press and lands at the picture's contact, 0.12 s later.
        Every layer is a recording (#563: the built one, noise bursts and falling sines, sounded fake); nothing here is synthesised but the room.
        An iron plate struck twice over (the shield's face, bigger under it), a heavy door slammed (its boards and ironwork), a wooden box hit hard,
        a hammer on iron stopped by the hand, a slapstick's crack, a bass drum with its bottom off, then his leather and mail 20 ms behind. Three
        takes, each from other recordings and a little off in pitch. The boards and his body lead, the iron sits back (Paweł's pick of three mixes, #565). Played no more than 7 semitones slow: slower, a small thing slowed down is heard."""
        hit = 0.12
        for k in range(3):
            dt = (0, -0.6, 0.5)[k]
            door = (('door_close_1', 0.178, 0.45), ('door_close_4', 0.0, 0.5)) if k < 2 else (('door_close_3', 0.232, 0.45), ('door_close_4', 0.0, 0.5))
            m = Mix()
            m.add(rec('cloth_1', -2 + dt, lo=200, cut=0.1, onset=False), hit - 0.105, 0.1)   # his cloak and mail as he goes in
            m.add(rec(f'impact_plate_light_00{k}', -4 + dt, 0.12, 0.04), hit, 0.55)
            m.add(rec(f'impact_plate_light_00{(k + 2) % 5}', -7 + dt, 0.16, 0.05), hit + 0.003, 0.8)
            for j, (n, at, g) in enumerate(door):
                m.add(rec(n, (-4, -1)[j] + dt, 0.07, 0.05, at=at, cut=0.3), hit, g * (1.0, 0.8, 1.1)[(k + j) % 3])
            m.add(rec(f'cajon_{k}', -5 + dt, 0.12, 0.05), hit + 0.001, 1.2)
            m.add(rec(f'brake_{k % 2}', -9 + dt, 0.05, 0.01), hit, 0.07)   # struck and stopped, never a ring
            m.add(rec(f'slapstick_{k}', -6 + dt, 0.05, 0.01), hit, 0.18)
            m.add(rec(f'bassdrum_{k % 2}', 4 + dt, 0.07, 0.03, lo=80), hit + 0.002, 0.8)
            m.add(rec('drop_leather', -1 + dt, 0.1, 0.05, lo=110, at=0.07), hit + 0.022, 0.6)
            m.add(rec(f'impact_punch_heavy_00{k}', 3 + dt, 0.08, 0.03, lo=110), hit + 0.018, 0.45)
            m.add(rec('handle_coins', -5 + dt, 0.05, 0.04, hi=6000, cut=0.12), hit + 0.03, 0.1)
            m.add(rec('metal_latch', -4 + dt, 0.1), hit + 0.075, 0.09)
            for n, st, at, g in ((f'impact_tin_medium_00{k}', -2, 0.17, 0.09), (f'impact_tin_medium_00{k + 1}', 1, 0.24, 0.07), ('impact_wood_heavy_001', 5, 0.33, 0.05)):
                m.add(rec(n, st + dt, 0.12), hit + at, g)   # the chips coming down
            x = D.hp(m.out(), 85, 2)
            x = np.tanh(2.0 * x / np.max(np.abs(x))) / np.tanh(2.0)   # only the first milliseconds' tips are rounded, as tape would
            g = int(np.gcd(PSR, SR))
            y = ps1.hall(signal.resample_poly(x, PSR // g, SR // g), decay=1.0, wet=0.1, pre=0.012, damp=0.55).mean(axis=1)   # the RPG's room, without the console's grain
            write(f'rpg_bash_{k}', trim_tail(ps1.from_psr(y), -50), 'real')

    @cue('rpg_backstab')
    def _backstab():
        """Backstab: a dagger drawn in a hiss, driven in deep with the shoulder behind it, twisted."""
        D.seed(13600)
        m = Mix()
        t = tt(0.1)
        m.add(swept(0.1, [(0, 2500), (1, 7000)], np.clip(t / 0.01, 0, 1) * np.exp(-t / 0.05), q=0.6), 0.0, 0.3)
        hit = 0.09
        blow(m, hit, 1.3, 170, 50, 0.1, punch=2, crunch_lo=350, crunch_hi=3200, crunch_tau=0.055, crunch_g=1.4)
        m.add(squelch(0.16, 0.05), hit + 0.005, 0.6)
        m.add(crunch(0.2, 0.07, 250, 1800, grain=0.8), hit + 0.06, 0.5)   # the twist
        m.add(crack(0.035, 2200, 8000, 3), hit, 0.8)                      # #192: the point going through
        m.add(cut(0.12, 7500, 2500, 0.04), hit - 0.01, 0.5)
        out('rpg_backstab', m, 'gamehq', lowcut=95, drive=4.2, wet=0.05, decay=0.7)

    # ---- Backstab redone (#228): he vanishes, appears behind it, two stabs (the second heavier), the execute. 3 to 5 dB
    # over the blows, through the same chain.
    @cue('rpg_bs_vanish')
    def _bs_vanish():
        """Backstab, the vanish: a cloak snapped shut and a puff of smoke, a breath sucked in."""
        D.seed(22801)
        m = Mix()
        t = tt(0.32)
        m.add(swept(0.32, [(0, 5200), (1, 1400)], np.clip(t / 0.01, 0, 1) * np.exp(-t / 0.08), q=1.4), 0.0, 0.75)   # the puff
        m.add(whoosh(0.22, [(0, 900), (1, 3800)]), 0.0, 0.6)                                                                    # the cloak
        m.add(thud(140, 60, 0.08, 0.03), 0.0, 0.35)
        out('rpg_bs_vanish', m, 'gamehq', lowcut=95, drive=3.0, wet=0.08, decay=0.6)

    @cue('rpg_bs_appear')
    def _bs_appear():
        """Backstab, the appear: a rush of air arriving from behind and a boot set down on stone."""
        D.seed(22802)
        m = Mix()
        t = tt(0.2)
        m.add(swept(0.2, [(0, 1600), (1, 6500)], np.clip(t / 0.12, 0, 1) * np.exp(-np.maximum(0, t - 0.12) / 0.02), q=1.0), 0.0, 0.7)
        m.add(thud(110, 50, 0.1, 0.03), 0.16, 0.7)
        m.add(crunch(0.06, 0.02, 600, 3000, grain=0.6), 0.16, 0.35)
        out('rpg_bs_appear', m, 'gamehq', lowcut=95, drive=3.2, wet=0.06, decay=0.6)

    @cue('rpg_bs_stab1')
    def _bs_stab1():
        """Backstab, the thrust: the point driven in from behind, wet, the blade grating on bone."""
        D.seed(22803)
        m = Mix()
        hit = 0.03
        blow(m, hit, 1.35, 180, 55, 0.08, punch=2, crunch_lo=400, crunch_hi=3400, crunch_tau=0.05, crunch_g=1.3)
        m.add(squelch(0.14, 0.045), hit + 0.004, 0.75)
        m.add(crack(0.03, 2400, 8200, 3), hit, 0.85)
        m.add(cut(0.08, 8000, 3000, 0.03), hit - 0.015, 0.5)
        out('rpg_bs_stab1', m, 'gamehq', lowcut=95, drive=4.4, wet=0.05, decay=0.65)

    @cue('rpg_bs_stab2')
    def _bs_stab2():
        """Backstab, the reverse slash: heavier, the blade ripped out and across, a wet tear and the body jolting."""
        D.seed(22804)
        m = Mix()
        t = tt(0.12)
        m.add(swept(0.12, [(0, 3000), (1, 8000)], np.clip(t / 0.01, 0, 1) * np.exp(-t / 0.04), q=0.7), 0.0, 0.4)
        hit = 0.05
        blow(m, hit, 1.6, 150, 45, 0.12, punch=1, crunch_lo=300, crunch_hi=3000, crunch_tau=0.07, crunch_g=1.6)
        m.add(squelch(0.2, 0.06), hit + 0.006, 0.85)
        m.add(crunch(0.22, 0.08, 220, 1700, grain=0.85), hit + 0.04, 0.55)
        m.add(cut(0.16, 7000, 2200, 0.05), hit - 0.01, 0.6)
        out('rpg_bs_stab2', m, 'gamehq', lowcut=95, drive=4.6, wet=0.06, decay=0.75)

    @cue('rpg_bs_execute')
    def _bs_execute():
        """Backstab's execute: a deep iron toll under a crack, the body giving way, a cold breath out."""
        D.seed(22805)
        m = Mix()
        m.add(iron(70, 0.9, 0.45), 0.0, 0.7)
        m.add(thud(80, 40, 0.3, 0.08), 0.0, 0.9)
        m.add(crack(0.05, 1800, 7000, 4), 0.0, 0.9)
        m.add(crunch(0.4, 0.15, 180, 1500, grain=0.9), 0.04, 0.6)
        t = tt(0.8)
        m.add(swept(0.8, [(0, 2400), (1, 500)], np.clip(t / 0.1, 0, 1) * np.exp(-t / 0.3), q=1.4), 0.1, 0.4)
        out('rpg_bs_execute', m, 'gamehq', lowcut=80, drive=4.8, wet=0.12, decay=1.1)

    @cue('rpg_fire')
    def _fire():
        """Fire: the burst on them, its blast and roar and the crackling after (heard once however many it hits)."""
        D.seed(12500)
        d = 1.1
        m = Mix()
        t = tt(d)
        m.add(swept(d, [(0, 400), (0.15, 1500), (1, 350)], np.clip(t / 0.03, 0, 1) * np.exp(-t / 0.3), q=1.2), 0.0, 0.8)
        m.add(boom(0.7, 700, 0.18, attack=0.015), 0.0, 1.0)
        m.add(kick(130, 42, 0.5, 0.13, drop=0.05), 0.0, 0.45)
        m.add(crackle(1.0, 70, 0.35, 700, 6000), 0.03, 0.55)
        m.add(K('impact_punch_heavy_002', -6), 0.0, 0.7)    # #192: the burst lands hard, then roars
        m.add(crack(0.05, 1200, 6500, 4, 0.014), 0.0, 1.6)
        m.add(crunch(0.3, 0.09, 800, 5500, grain=0.85), 0.0, 1.8)
        m.add(crackle(0.8, 160, 0.25, 1500, 7000), 0.02, 0.6)
        out('rpg_fire', m, 'gamehq', lowcut=95, rate=22050, drive=3.4, wet=0.1, decay=1.0)

    @cue('rpg_frost')
    def _frost():
        """Frost: ice slamming shut on them, a hard crack, a few crystals, the cold hissing off."""
        D.seed(12600)
        m = Mix()
        m.add(kick(170, 55, 0.35, 0.08), 0.02, 0.4)
        m.add(body(0.2, 0.05, 150, 700), 0.02, 0.8)
        m.add(crunch(0.22, 0.05, 700, 5000, grain=0.75), 0.02, 2.6)   # the crack
        m.add(K('impact_punch_heavy_001', -4), 0.02, 0.6)
        m.add(rattle(0.4, 7, 2600, 5200, 0.07, tau=0.02, ratios=GLASS), 0.03, 0.15)
        m.add(noise_burst(0.7, 3500, 9000, 0.2, 0.02), 0.04, 0.25)
        m.add(crack(0.04, 2500, 9000, 4, 0.01), 0.02, 1.8)   # #192: the ice snapping shut
        m.add(crunch(0.18, 0.05, 1500, 7000, grain=0.9), 0.02, 1.6)
        m.add(K('impact_glass_light_001', -3), 0.025, 0.55)
        m.add(K('impact_glass_light_002', 2), 0.06, 0.3)
        out('rpg_frost', m, 'gamehq', lowcut=95, drive=3.4, wet=0.09, decay=0.9)

    @cue('rpg_crit')
    def _crit():
        """A critical hit, over the weapon's own: a much heavier blow, a deep boom, a hard crack."""
        for k in range(2):
            D.seed(12700 + k)
            m = Mix()
            m.add(K(f'impact_punch_heavy_00{k + 1}', -5), 0.0, 0.7)
            m.add(kick(150, 45, 0.5, 0.13, sat=2.2), 0.0, 0.45)
            m.add(boom(0.5, 900, 0.12), 0.0, 0.4)
            m.add(body(0.3, 0.08), 0.0, 1.0)
            m.add(crunch(0.25, 0.07, 400, 4000, grain=0.75), 0.0, 3.0)
            m.add(slap(0.02, 1500, 8000), 0.0, 0.7)
            m.add(crack(0.05, 1500, 7500, 4, 0.012), 0.0, 2.0)   # #192: bone giving way
            m.add(crunch(0.2, 0.06, 900, 6000, grain=0.85), 0.0, 2.0)
            out(f'rpg_crit_{k}', m, 'gamehq', lowcut=95, drive=4.6, wet=0.05, decay=0.7)

    @cue('rpg_combo')
    def _combo():
        """A mark cashed in (Shatter, a Backstab on Stagger): a double blow, the second the heavier, and something
        breaking under it."""
        D.seed(12800)
        m = Mix()
        blow(m, 0.0, 0.7, 170, 60, 0.05, punch=0, crunch_hi=4000)
        blow(m, 0.075, 1.5, 120, 30, 0.14, punch=2, crunch_lo=200, crunch_hi=3500, crunch_tau=0.07)
        m.add(crunch(0.3, 0.09, 700, 6000, grain=0.85), 0.08, 0.6)
        m.add(boom(0.6, 500, 0.15), 0.075, 0.6)
        out('rpg_combo', m, 'gamehq', lowcut=95, drive=4.4, wet=0.06, decay=0.8)

    @cue('rpg_shieldbreak')
    def _shieldbreak():
        """A shield broken: a great iron-bound shield split in two, splinters and plates coming down, its halo cracking."""
        D.seed(12900)
        m = Mix()
        blow(m, 0.0, 1.6, 110, 30, 0.16, punch=0, crunch_lo=200, crunch_hi=3000, crunch_tau=0.08)
        m.add(K('impact_wood_heavy_001', -5), 0.0, 1.0)
        m.add(K('impact_wood_heavy_000', -2), 0.05, 0.6)
        m.add(crunch(0.45, 0.13, 500, 5000, grain=0.9), 0.01, 0.7)   # it splits
        m.add(thunk(160, 0.25, 0.06), 0.0, 0.4)
        m.add(rubble(1.0, 10, 0.15, 180, 900), 0.12, 0.6)
        m.add(K('impact_glass_light_000', -8), 0.03, 0.15)
        out('rpg_shieldbreak', m, 'gamehq', lowcut=95, drive=4.2, wet=0.08, decay=0.9)

    @cue('rpg_whiff')
    def _whiff():
        """A miss (Smoke Bomb, a dodge, a drowsy swing): the swing alone, through air."""
        for k in range(2):
            D.seed(13000 + k)
            m = Mix()
            m.add(whoosh(0.22, [(0, 300 + 100 * k), (0.6, 1800), (1, 700)], at=0.45, q=1.0), 0.0, 0.9)
            m.add(D.hp(K('cloth_1', 2), 500)[:secs(0.12)], 0.02, 0.2)
            out(f'rpg_whiff_{k}', m, drive=1.6, wet=0.05, decay=0.6)

    # ================================================ the enemies' blows on the party
    @cue('rpg_hurt')
    def _hurt():
        """A hero takes a blow: a heavy hit on his armour and the body under it, the mail shivering."""
        for k in range(3):
            D.seed(13100 + k)
            m = Mix()
            blow(m, 0.0, 1.0, 170, 55, 0.07, punch=k, crunch_lo=350, crunch_hi=2800, edge=0.35, crunch_g=1.4)
            m.add(K(f'impact_soft_heavy_00{k}', -3), 0.0, 0.7)
            m.add(mail(0.14, 0.04), 0.004, 0.18)
            m.add(thunk(200 + 30 * k, 0.1, 0.03), 0.0, 0.2)
            out(f'rpg_hurt_{k}', m, 'gamehq', lowcut=95, drive=4.0, wet=0.03, decay=0.5)

    @cue('rpg_bite')
    def _bite():
        """An Ironwing or a Cherub bites: a rasping snarl, the jaw snapping shut, bone crunching."""
        for k in range(2):
            D.seed(13200 + k)
            m = Mix()
            m.add(rasp(0.14, 900 - 150 * k, 42), 0.0, 0.45)
            hit = 0.05
            blow(m, hit, 0.5, 220, 70, 0.04, punch=k + 1, crunch_lo=600, crunch_hi=4500, crunch_tau=0.03)
            m.add(crunch(0.1, 0.03, 900, 5000, grain=0.9), hit + 0.01, 0.6)
            out(f'rpg_bite_{k}', m, 'gamehq', lowcut=95, drive=3.8, wet=0.03, decay=0.5)

    @cue('rpg_hex')
    def _hex():
        """The Confessor's curse lands on the back line: a whisper rushing in, a sour tritone, a blow from nowhere."""
        D.seed(13300)
        m = Mix()
        t = tt(0.22)
        m.add(swept(0.22, [(0, 1200), (1, 4500)], (t / 0.22) ** 2, q=0.9), 0.0, 0.45)
        m.add(fmz(110, 1.41, 0.55, 3.5, 0.2, 0.22), 0.2, 0.4)
        m.add(fmz(155.6, 1.41, 0.55, 3.0, 0.2, 0.2), 0.2, 0.28)
        m.add(kick(120, 36, 0.45, 0.12), 0.2, 1.0)
        m.add(K('impact_soft_heavy_000', -3), 0.2, 0.7)
        m.add(crunch(0.15, 0.05, 250, 2500), 0.2, 0.4)
        out('rpg_hex', m, 'gamehq', lowcut=95, rate=16000, drive=3.4, wet=0.14, decay=1.2)

    @cue('rpg_darkmend')
    def _darkmend():
        """The Confessor mends one of them: a low choir on a tritone, its censer swinging on a heavy chain."""
        D.seed(13400)
        m = Mix()
        for n_, v in (('D3', 0.5), ('Ab3', 0.4), ('D4', 0.25)):
            play(m, 'choir_o', n_, 0.0, 0.8, v, adsr=(0.15, 0.4, 0.8, 0.5))
        m.add(heavy_chain(0.5, 14, env=lambda u: np.sin(np.pi * min(u, 0.5) / 0.5)), 0.1, 0.3)
        m.add(sigh(0.9, 'o', 0.7), 0.05, 0.25)
        out('rpg_darkmend', m, drive=1.2, wet=0.32, decay=2.0)

    # ================================================ the skills (each its own)
    @cue('rpg_taunt')
    def _taunt():
        """Taunt: the sword beaten twice on the shield, a war horn."""
        D.seed(13500)
        m = Mix()
        for i, at in enumerate((0.0, 0.17)):   # the sword's pommel beaten on the shield
            blow(m, at, 0.8, 190, 60, 0.06, punch=i, crunch_lo=400, crunch_hi=3000, edge=0.3)
            m.add(K(f'impact_wood_heavy_00{i}', -2), at, 0.7)
        for n_, v in (('D3', 0.9), ('A3', 0.7), ('D2', 0.6)):
            play(m, 'brass', n_, 0.3, 0.75, v, adsr=(0.06, 0.3, 0.85, 0.35))
        m.add(timp('D2', 1.5, 0.9, 711), 0.3, 0.7)
        m.add(crack(0.04, 1500, 7000, 3, 0.01), 0.0, 0.7)    # #192: the two blows on the shield bite
        m.add(crack(0.04, 1500, 7000, 3, 0.01), 0.17, 0.8)
        m.add(rasp(0.5, 260, 30, 0.16), 0.3, 0.35)           # and he roars into the horn
        out('rpg_taunt', m, 'gamehq', lowcut=95, drive=2.2, wet=0.2, decay=1.6)

    @cue('rpg_smoke')
    def _smoke():
        """Smoke Bomb: a glass vial bursts, the smoke billows out hissing."""
        D.seed(13700)
        m = Mix()
        m.add(K('impact_glass_light_000', -2), 0.0, 0.8)
        m.add(K('impact_glass_light_002', 0), 0.012, 0.5)
        m.add(thud(160, 60, 0.15, 0.05), 0.0, 0.5)
        t = tt(1.4)
        m.add(swept(1.4, [(0, 4200), (1, 900)], np.clip(t / 0.06, 0, 1) * np.exp(-t / 0.5), q=1.6), 0.02, 0.7)
        m.add(D.lp(D.white(1.0), 500) * env_ar(1.0, 0.08, 0.3), 0.02, 0.6)
        m.add(crack(0.03, 2500, 8500, 3), 0.0, 1.4)          # #192: the vial bursting
        m.add(kick(160, 70, 0.2, 0.05), 0.0, 0.2)
        out('rpg_smoke', m, 'gamehq', lowcut=95, drive=1.8, wet=0.18, decay=1.2)

    @cue('rpg_mend')
    def _mend():
        """Mend: the choir on a warm chord, a harp rising, a little light falling."""
        D.seed(13800)
        m = Mix()
        for n_, v in (('D4', 0.55), ('F#4', 0.45), ('A4', 0.45), ('D3', 0.35)):
            play(m, 'choir_a', n_, 0.05, 0.9, v, adsr=(0.12, 0.5, 0.8, 0.6))
        for i, n_ in enumerate(('D4', 'F#4', 'A4', 'D5', 'F#5')):
            play(m, 'harp', n_, i * 0.055, 1.2, 0.5)
        m.add(rattle(1.0, 12, 3500, 7500, 0.35, tau=0.06, ratios=GLASS, decay=1.0), 0.1, 0.35)
        play(m, 'bell', 'D5', 0.0, 1.2, 0.5)                 # #192: it answers at once: a bright bell on the press
        t = tt(0.5)
        m.add(swept(0.5, [(0, 900), (1, 5000)], np.clip(t / 0.02, 0, 1) * np.exp(-t / 0.18), q=0.8), 0.0, 0.35)   # the light rising
        out('rpg_mend', m, 'gamehq', lowcut=95, drive=1.4, wet=0.28, decay=1.8)

    @cue('rpg_heal')
    def _heal():
        """The Priest heals one: two harp notes, a breath of choir."""
        for k in range(2):
            D.seed(13900 + k)
            m = Mix()
            notes = ('A4', 'D5') if k == 0 else ('F#4', 'D5')
            for n_, v in zip(notes, (0.4, 0.3)):
                play(m, 'choir_a', n_, 0.0, 0.35, v, adsr=(0.06, 0.3, 0.7, 0.4))
            for i, n_ in enumerate(notes):
                play(m, 'harp', n_, i * 0.07, 1.0, 0.45)
            m.add(rattle(0.6, 6, 4000, 7500, 0.15, tau=0.05, ratios=GLASS), 0.05, 0.1)
            out(f'rpg_heal_{k}', m, drive=1.0, wet=0.3, decay=1.8)

    @cue('rpg_ward')
    def _ward():
        """Ward: a deep bell, the barrier humming up round the party."""
        D.seed(14000)
        m = Mix()
        play(m, 'bell', 'D3', 0.0, 2.0, 0.6)
        t = tt(1.6)
        hum = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate((220, 330.4, 440.7))) / 3
        hum *= np.clip(t / 0.25, 0, 1) * np.exp(-np.clip(t - 0.25, 0, None) / 0.5) * (1 + 0.25 * np.sin(2 * np.pi * 7 * t))
        m.add(hum, 0.0, 0.35)
        m.add(D.lp(D.white(0.5), 600) * env_ar(0.5, 0.05, 0.12), 0.0, 0.4)
        m.add(rattle(0.9, 10, 3000, 6000, 0.25, tau=0.05, ratios=GLASS), 0.05, 0.1)
        m.add(K('impact_plate_light_002', -6), 0.0, 0.9)     # #192: the barrier slamming up round them
        m.add(kick(150, 70, 0.25, 0.07), 0.0, 0.2)
        m.add(crack(0.03, 2000, 7000, 3), 0.0, 1.2)
        m.add(rattle(0.5, 8, 2500, 6000, 0.08, tau=0.03, ratios=GLASS), 0.0, 0.4)
        out('rpg_ward', m, 'gamehq', lowcut=95, drive=1.6, wet=0.26, decay=1.8)

    @cue('rpg_laststand')
    def _laststand():
        """Last Stand: the shield slammed down, war drums, the horns and the men's choir."""
        D.seed(14100)
        m = Mix()
        blow(m, 0.0, 1.6, 150, 40, 0.14, punch=0, crunch_lo=300, crunch_hi=2800)   # the shield slammed down
        m.add(K('impact_wood_heavy_001', -4), 0.0, 0.8)
        for at, v in ((0.0, 1.0), (0.36, 0.8), (0.54, 0.9)):
            m.add(timp('D2', 1.6, v, 710 + int(at * 100)), at, 0.8)
        for n_, v in (('D2', 0.7), ('D3', 0.9), ('A3', 0.75), ('D4', 0.4)):
            play(m, 'brass', n_, 0.1, 1.3, v, adsr=(0.1, 0.4, 0.85, 0.5))
        for n_, v in (('D3', 0.4), ('A3', 0.35)):
            play(m, 'choir_a', n_, 0.15, 1.2, v, adsr=(0.2, 0.5, 0.8, 0.6))
        out('rpg_laststand', m, drive=2.0, wet=0.28, decay=2.2)

    @cue('rpg_heist')
    def _heist():
        """Heist: a lock picked in three clicks, coins pouring, a sly harp running up."""
        D.seed(14200)
        m = Mix()
        for i in range(3):
            m.add(D.hp(K('metal_click', 5 + 2 * i), 1000), i * 0.07, 0.6)
        m.add(K('handle_coins', -1), 0.2, 0.9)
        m.add(K('handle_coins_2', 1), 0.32, 0.7)
        for i, n_ in enumerate(('D4', 'E4', 'F4', 'A4', 'Bb4', 'D5', 'E5', 'F5', 'A5', 'D6')):
            play(m, 'harp', n_, 0.18 + i * 0.028, 0.8, 0.35)
        m.add(whoosh(0.3, [(0, 600), (1, 3000)], at=0.7), 0.15, 0.25)
        out('rpg_heist', m, drive=1.4, wet=0.22, decay=1.5)

    @cue('rpg_cataclysm')
    def _cataclysm():
        """Cataclysm: fire comes down, a blast, the crypt's stone falling, the rumble, a choir in terror."""
        D.seed(14300)
        m = Mix()
        t = tt(0.16)
        m.add(swept(0.16, [(0, 300), (1, 2400)], (t / 0.16) ** 1.5, q=1.0), 0.0, 0.6)
        hit = 0.13
        m.add(kick(120, 30, 1.0, 0.3, drop=0.06), hit, 0.5)
        m.add(crunch(0.4, 0.12, 300, 3500, grain=0.8), hit, 1.8)
        m.add(D.lp(D.white(1.2), 2400) * env_ar(1.2, 0.005, 0.35), hit, 0.9)
        m.add(K('impact_punch_heavy_000', -10), hit, 0.9)
        m.add(crackle(1.6, 50, 0.7, 700, 6000), hit + 0.05, 0.6)
        m.add(rubble(1.6, 24, 0.35, 180, 1000), hit + 0.1, 0.6)
        m.add(thunder_roll(2.6, 260, seed=14301), hit + 0.1, 0.9)
        D.seed(14302)
        for n_, v in (('D3', 0.4), ('Eb3', 0.3), ('A3', 0.3)):
            play(m, 'choir_a', n_, hit, 1.2, v, adsr=(0.05, 0.5, 0.6, 0.8))
        out('rpg_cataclysm', m, drive=3.2, wet=0.3, decay=2.4)

    @cue('rpg_miracle')
    def _miracle():
        """Miracle: the whole choir and the organ on a bright chord, bells, the harp, light falling."""
        D.seed(14400)
        m = Mix()
        for n_, v in (('D4', 0.55), ('F#4', 0.45), ('A4', 0.45), ('D5', 0.35), ('D3', 0.4)):
            play(m, 'choir_a', n_, 0.1, 2.0, v, adsr=(0.25, 0.6, 0.85, 0.9))
        for n_, v in (('D3', 0.35), ('A3', 0.3)):
            play(m, 'organ', n_, 0.1, 2.0, v, adsr=(0.2, 0.5, 0.9, 0.8))
        play(m, 'bell', 'D4', 0.1, 2.5, 0.45)
        play(m, 'bell', 'A3', 0.55, 2.5, 0.3)
        for i, n_ in enumerate(('D4', 'F#4', 'A4', 'D5', 'F#5', 'A5', 'D6')):
            play(m, 'harp', n_, 0.05 + i * 0.05, 1.4, 0.4)
        m.add(rattle(2.0, 22, 3500, 8000, 0.6, tau=0.06, ratios=GLASS, decay=1.6), 0.1, 0.12)
        out('rpg_miracle', m, drive=1.0, wet=0.38, decay=2.8)

    @cue('rpg_refuse')
    def _refuse():
        """Not now (a skill not ready, the wrong slot, locked): a latch that will not give."""
        D.seed(14500)
        m = Mix()
        m.add(D.lp(K('metal_latch', -5), 3500), 0.0, 0.9)
        m.add(thud(120, 80, 0.1, 0.03), 0.0, 0.5)
        m.add(D.lp(K('metal_click', -3), 3000), 0.08, 0.5)
        out('rpg_refuse', m, drive=1.6, wet=0.06, decay=0.7)

    # ================================================ the party
    @cue('rpg_levelup')
    def _levelup():
        """A hero levels up: a harp up the chord, the choir, a high bell."""
        D.seed(14600)
        m = Mix()
        for i, n_ in enumerate(('D4', 'F#4', 'A4', 'D5', 'F#5', 'A5')):
            play(m, 'harp', n_, i * 0.06, 1.4, 0.55)
        for n_, v in (('D5', 0.4), ('A4', 0.4), ('F#4', 0.35)):
            play(m, 'choir_a', n_, 0.3, 0.8, v, adsr=(0.08, 0.4, 0.8, 0.6))
        play(m, 'bell', 'D5', 0.3, 1.8, 0.35)
        m.add(rattle(1.2, 14, 4000, 8000, 0.3, tau=0.05, ratios=GLASS), 0.3, 0.12)
        out('rpg_levelup', m, drive=1.0, wet=0.3, decay=2.0)

    @cue('down')
    def _down():
        """A hero falls (audio-first): his armour crashing down, a low toll for him."""
        D.seed(14700)
        m = Mix()
        fall(m, 0.0, 1.3, punch=1, soft=1)
        m.add(rubble(0.6, 8, 0.08, 200, 900), 0.04, 0.6)
        play(m, 'bell', 'A2', 0.18, 1.6, 0.55)
        for n_, v in (('D3', 0.3), ('F3', 0.25)):
            play(m, 'choir_o', n_, 0.2, 0.7, v, adsr=(0.15, 0.4, 0.7, 0.6))
        out('down', m, drive=2.0, wet=0.28, decay=2.0)

    # ================================================ a hero's death (#235): his own cry, then he hits the floor
    @cue('rpg_cry')
    def _cry():
        """A hero dies (audio-first): his own cry (cry(): three takes each, so a second death of the same man is not
        the same sound), then his body hitting the floor with his kit (the knight's plate, the rogue's leather, the
        mage's robe, the priest's staff), and under it the old toll for the fallen (the bell; the choir is gone: no
        music in a death). Played straight."""
        for hi, who in enumerate(CRY_HEROES):
            heavy = {'knight': 1.3, 'rogue': 0.8, 'mage': 0.9, 'priest': 1.0}[who]
            for k in range(3):
                D.seed(23600 + 10 * hi + k)
                m = Mix()
                y, end = cry(who, k)
                m.add(y, 0.0, 1.0)
                at = end - 0.05
                f = Mix()
                fall(f, 0.0, heavy, punch=k + hi, soft=k)
                if who == 'knight':
                    f.add(D.lp(K('impact_plate_light_002', -8), 4000), 0.01, 0.9); f.add(D.lp(mail(0.3, 0.07), 6000), 0.02, 0.4)
                elif who == 'rogue':
                    f.add(K('drop_leather', -3), 0.0, 0.8)
                elif who == 'mage':
                    f.add(D.hp(K('cloth_1', -5), 300), 0.0, 0.7)
                else:
                    f.add(woodtap(380, 0.12, 1.0), 0.07, 0.6); f.add(woodtap(330, 0.1, 1.0), 0.18, 0.35)   # his staff clattering
                m.add(f.out(), at, 0.5)
                b = Mix()
                play(b, 'bell', 'A2', 0.0, 1.6, 0.55)
                m.add(b.out(), 0.14, 0.3)
                out(f'rpg_cry_{who}_{k}', m, profile='gamehq', drive=0.6, wet=0.2, decay=1.6)

    @cue('rpg_down_tick')
    def _down_tick():
        """A dead hero's skill pressed: a dull knock on a dead well, no blow in it (nothing happens)."""
        D.seed(23650)
        m = Mix()
        m.add(thunk(170, 0.07, 0.018), 0.0, 0.9)
        m.add(D.lp(grit(0.03, 0.008, 300, 2000, 900), 1800), 0.0, 0.25)
        out('rpg_down_tick', m, drive=0.6, wet=0.06, decay=0.6)

    @cue('rpg_hang_on')
    def _hang_on():
        """Hanging on (#377, K2): one low heartbeat, lub-dub, when a hero stays in at 1 HP. Not looping."""
        D.seed(23670)
        m = Mix()
        m.add(thunk(62, 0.16, 0.012), 0.0, 1.0)
        m.add(thunk(54, 0.18, 0.012), 0.21, 0.8)
        out('rpg_hang_on', m, drive=0.5, wet=0.08, decay=0.6)

    @cue('rpg_hang_pip')
    def _hang_pip():
        """A pip breaks while he hangs on (#377, K2): a quieter beat with a small dry crack on it."""
        D.seed(23675)
        m = Mix()
        m.add(thunk(66, 0.12, 0.01), 0.0, 0.55)
        m.add(D.lp(grit(0.025, 0.004, 1800, 6000, 3000), 6500), 0.0, 0.22)
        out('rpg_hang_pip', m, drive=0.5, wet=0.05, decay=0.5)

    @cue('rpg_relight')
    def _relight():
        """A hero back on his feet (#235): his skills light again along the bar, a small rising glint and a soft bell."""
        D.seed(23660)
        m = Mix()
        t = tt(0.35)
        m.add(swept(0.35, [(0, 900), (1, 4200)], (t / 0.35) ** 2, q=0.9), 0.0, 0.12)
        for i, f_ in enumerate((1568, 2093, 2637)):
            m.add(tink(f_, 0.3, 0.06), 0.06 + i * 0.07, 0.3 - 0.06 * i)
        play(m, 'bell', 'D5', 0.22, 1.2, 0.3)
        out('rpg_relight', m, drive=0.4, wet=0.26, decay=1.6)

    @cue('rpg_revive')
    def _revive():
        """Back on his feet (the shrine, a feather): a breath drawn in, the choir rising, a bell."""
        D.seed(14800)
        m = Mix()
        t = tt(0.6)
        m.add(swept(0.6, [(0, 400), (1, 3500)], (t / 0.6) ** 2, q=0.8), 0.0, 0.3)
        for n_, v in (('D4', 0.5), ('A4', 0.45), ('F#4', 0.4)):
            play(m, 'choir_a', n_, 0.25, 1.0, v, adsr=(0.3, 0.5, 0.8, 0.6))
        for i, n_ in enumerate(('A3', 'D4', 'F#4', 'A4', 'D5')):
            play(m, 'harp', n_, 0.3 + i * 0.07, 1.2, 0.45)
        play(m, 'bell', 'D4', 0.55, 1.6, 0.3)
        out('rpg_revive', m, drive=1.0, wet=0.32, decay=2.0)

    @cue('rpg_swap')
    def _swap():
        """The marching order changes: two steps on stone, armour shifting."""
        D.seed(14850)
        m = Mix()
        for at, k in ((0.0, 1), (0.24, 3)):
            m.add(K(f'footstep_wood_00{k}', -5), at, 0.7)
        m.add(chain(0.35, 30, 2600, 6000, env=lambda u: np.sin(np.pi * min(u, 0.35) / 0.35)), 0.04, 0.25)
        m.add(D.hp(K('cloth_2', -1), 600)[:secs(0.25)], 0.06, 0.3)
        out('rpg_swap', m, drive=1.6, wet=0.12, decay=1.0)

    # ================================================ the big moves: wind-ups (cut where they land) and blows
    @cue('rpg_wind_smash')
    def _wind_smash():
        """The Gaoler whirls the ball over his head, faster and faster (3 s; audio-first: you hear it from Excel): each
        pass a heavy whoosh, the chain's thick links knocking, a dread rising under it."""
        D.seed(14900)
        d = 3.3
        m = Mix()
        t = 0.25
        while t < d - 0.05:
            f = 1.1 + 3.1 * (t / 3.0) ** 1.4
            pd = min(0.5, 0.9 / f)
            m.add(whoosh(pd, [(0, 120), (0.5, 600 + 300 * t / 3), (1, 160)], at=0.5, q=1.2), t, 0.6 + 0.35 * t / 3)
            m.add(heavy_chain(0.12, 40, env=lambda u: np.exp(-u / 0.05)), t + pd * 0.45, 0.25 + 0.15 * t / 3)
            t += 1 / f
        m.add(heavy_chain(0.3, 30, env=lambda u: np.sin(np.pi * min(u, 0.3) / 0.3)), 0.0, 0.5)   # he hauls it up off the floor
        m.add(kick(90, 40, 0.3, 0.08), 0.0, 0.5)
        u = tt(d)
        m.add(drone(55, d, (u / d) ** 1.6, lp=700), 0.0, 0.4)
        m.add(drone(82.4, d, (u / d) ** 2.2, lp=900), 0.0, 0.3)
        out('rpg_wind_smash', m, drive=2.2, wet=0.16, decay=1.4)

    @cue('rpg_smash')
    def _smash():
        """SMASH lands: the iron ball through the floor, the stone breaking, chips raining, the chain, the rumble."""
        D.seed(15000)
        m = Mix()
        m.add(whoosh(0.1, [(0, 150), (1, 600)], at=0.9, q=1.0), 0.0, 0.6)
        hit = 0.06
        blow(m, hit, 2.0, 140, 30, 0.2, punch=0, crunch_lo=250, crunch_hi=3000, crunch_tau=0.09, crunch_g=1.4)
        m.add(K('impact_wood_heavy_001', -7), hit, 0.8)
        m.add(boom(0.9, 900, 0.25), hit, 0.7)
        m.add(rubble(1.4, 26, 0.25, 180, 1100), hit + 0.04, 0.6)
        m.add(heavy_chain(0.5, 32, env=lambda u: np.exp(-u / 0.2)), hit + 0.03, 0.4)
        m.add(thunder_roll(1.8, 260, seed=15001), hit + 0.05, 0.6)
        out('rpg_smash', m, drive=3.4, wet=0.16, decay=1.6)

    @cue('rpg_wind_toll')
    def _wind_toll():
        """The Bellringer hauls the rope: the yoke creaks, the bell swings up, the choir draws breath (2 s)."""
        D.seed(15100)
        d = 2.3
        m = Mix()
        m.add(K('creak_1', -6), 0.0, 0.7)
        m.add(K('creak_3', -4), 0.85, 0.6)
        u = tt(d)
        m.add(D.lp(D.brown(d), 220) * (u / d) ** 1.2, 0.0, 0.5)
        for n_, v in (('D3', 0.35), ('Eb3', 0.3), ('A3', 0.3)):
            play(m, 'choir_o', n_, 0.2, d - 0.3, v, adsr=(d - 0.5, 0.3, 1.0, 0.3))
        m.add(thunk(140, 0.2, 0.05), 1.6, 0.4)   # the tongue knocks
        out('rpg_wind_toll', m, drive=1.5, wet=0.3, decay=2.0)

    @cue('rpg_toll')
    def _toll():
        """The bell tolls and the choir comes (Summon), or swells round one of them (Empower)."""
        D.seed(15200)
        m = Mix()
        play(m, 'bell', 'A1', 0.0, 3.5, 1.0)
        play(m, 'bell', 'D2', 0.0, 3.0, 0.5)
        m.add(kick(90, 38, 0.6, 0.2), 0.0, 0.6)
        m.add(boom(0.6, 600, 0.18), 0.0, 0.4)
        for n_, v in (('D3', 0.45), ('A3', 0.4), ('D4', 0.3), ('F3', 0.3)):
            play(m, 'choir_o', n_, 0.12, 1.6, v, adsr=(0.1, 0.5, 0.8, 0.8))
        out('rpg_toll', m, drive=1.8, wet=0.36, decay=2.8)

    @cue('rpg_wind_execute')
    def _wind_execute():
        """The Inquisitor draws the headsman's sword (a long scrape), his wings rise with a rush, drums close in, the
        organ climbs (3 s)."""
        D.seed(15300)
        d = 3.3
        m = Mix()
        t = tt(0.8)
        m.add(swept(0.8, [(0, 1200), (1, 4200)], np.clip(t / 0.05, 0, 1) * np.clip((0.8 - t) / 0.1, 0, 1), q=0.5), 0.0, 0.5)
        m.add(thunk(260, 0.25, 0.06), 0.78, 0.5)   # out of the scabbard
        m.add(whoosh(0.9, [(0, 120), (0.6, 700), (1, 200)], at=0.6, q=1.2), 0.8, 0.7)   # the wings
        t2 = tt(1.2)
        m.add(D.bp(D.white(1.2), 2500, 7000) * np.sin(np.pi * t2 / 1.2) ** 2 * (0.6 + 0.4 * D.smooth_rand(1.2, 30, 0, 1)), 0.85, 0.15)
        for at, v in ((1.2, 0.5), (1.9, 0.6), (2.4, 0.7), (2.75, 0.8), (3.0, 0.9)):
            m.add(timp('D2', 0.9, v, 720 + int(at * 10)), at, 0.7)
        for n_, v in (('D2', 0.4), ('Eb2', 0.35), ('A2', 0.3)):
            play(m, 'organ', n_, 0.3, d - 0.4, v, adsr=(d - 0.6, 0.3, 1.0, 0.2))
        out('rpg_wind_execute', m, drive=2.0, wet=0.22, decay=1.6)

    @cue('rpg_execute')
    def _execute():
        """EXECUTE lands: the great swing, the headsman's blade biting deep, the floor taking it, a choir stab."""
        D.seed(15400)
        m = Mix()
        m.add(whoosh(0.16, [(0, 180), (1, 1600)], at=0.85, q=1.0), 0.0, 0.8)
        hit = 0.13
        blow(m, hit, 2.0, 150, 32, 0.2, punch=2, crunch_lo=300, crunch_hi=3500, crunch_tau=0.09, crunch_g=1.4)
        m.add(cut(0.14, 5500, 1500, 0.05), hit, 0.6)
        m.add(squelch(0.18, 0.06), hit + 0.005, 0.5)
        m.add(thunk(190, 0.3, 0.07), hit + 0.02, 0.4)   # the blade into the floor
        m.add(boom(0.8, 800, 0.22), hit, 0.6)
        for n_, v in (('D3', 0.45), ('F3', 0.4), ('Ab3', 0.35)):
            play(m, 'choir_a', n_, hit, 0.5, v, adsr=(0.02, 0.3, 0.6, 0.7))
        out('rpg_execute', m, drive=3.4, wet=0.2, decay=1.6)

    @cue('rpg_wind_hook')
    def _wind_hook():
        """The Penitent swings his hook on its chain (1 s)."""
        D.seed(15500)
        m = Mix()
        for i, at in enumerate((0.05, 0.45, 0.78)):
            m.add(whoosh(0.3, [(0, 200), (0.5, 1000), (1, 250)], at=0.5, q=1.2), at, 0.5 + 0.15 * i)
            m.add(heavy_chain(0.12, 40, env=lambda u: np.exp(-u / 0.05)), at + 0.14, 0.35)
        out('rpg_wind_hook', m, drive=2.0, wet=0.12, decay=1.0)

    @cue('rpg_hook')
    def _hook():
        """Hook lands: the chain lashes out, the hook bites, the hero dragged to the front over the stone."""
        D.seed(15600)
        m = Mix()
        m.add(noise_burst(0.05, 1200, 6000, 0.01), 0.0, 0.7)   # the lash
        m.add(heavy_chain(0.3, 45, env=lambda u: np.exp(-u / 0.12)), 0.0, 0.6)
        blow(m, 0.03, 1.0, 180, 55, 0.07, punch=1, crunch_g=1.3)
        t = tt(0.6)
        m.add(D.bp(D.white(0.6), 200, 1400) * np.clip(t / 0.03, 0, 1) * np.clip((0.6 - t) / 0.2, 0, 1) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)), 0.12, 0.5)   # dragged
        m.add(heavy_chain(0.6, 24, env=lambda u: max(0.0, 1 - u / 0.6)), 0.12, 0.35)
        out('rpg_hook', m, drive=3.0, wet=0.1, decay=1.0)

    @cue('rpg_wind_shove')
    def _wind_shove():
        """The Gravedigger heaves himself up: a growl behind the iron face, two heavy steps, his coffin lids knock (1 s)."""
        D.seed(15700)
        m = Mix()
        m.add(growl(0.75, [(0, 70), (0.4, 92), (0.75, 80)], 'o', 0.9, 0.14, 2.4, 0.55), 0.1, 0.55)
        for at in (0.0, 0.55):
            m.add(K('impact_soft_heavy_000', -6), at, 0.7)
            m.add(kick(110, 45, 0.25, 0.06), at, 0.4)
        m.add(K('impact_wood_heavy_000', -2), 0.56, 0.35)
        m.add(K('impact_wood_heavy_001', 0), 0.62, 0.3)
        out('rpg_wind_shove', m, drive=2.2, wet=0.12, decay=1.0)

    @cue('rpg_shove')
    def _shove():
        """Shove lands: his whole weight, the coffin lids clattering, the hero thrown back and sliding."""
        D.seed(15800)
        m = Mix()
        blow(m, 0.0, 1.8, 140, 35, 0.16, punch=0, crunch_lo=250, crunch_hi=2800, crunch_tau=0.08, crunch_g=1.3)
        m.add(K('impact_wood_heavy_000', -4), 0.01, 0.7)
        m.add(K('impact_wood_heavy_001', -3), 0.07, 0.5)
        m.add(rubble(0.7, 8, 0.1, 200, 900), 0.02, 0.45)
        t = tt(0.45)
        m.add(D.bp(D.white(0.45), 250, 1800) * np.exp(-t / 0.16), 0.05, 0.5)   # the slide
        out('rpg_shove', m, drive=3.2, wet=0.1, decay=1.0)

    @cue('rpg_interrupt')
    def _interrupt():
        """Bash stops the SMASH: shield meets the ball's chain hard, the chain goes slack, the ball drops. B2 (#493): it plays at the press and
        lands at the picture's contact (0.12 s): a deep anvil clang with a few high shard ticks (the bar breaking), then the ball's thud as it
        hits the floor (the contact, the 0.1 s freeze and about 0.8 s of fall)."""
        D.seed(15900)
        m = Mix()
        hit = 0.12
        blow(m, hit, 1.4, 170, 45, 0.11, punch=1, crunch_lo=400, crunch_hi=4000, crunch_g=1.4)
        m.add(iron(180, 1.4, 0.45, 0.7), hit, 0.5)   # the anvil clang
        m.add(thunk(330, 0.15, 0.04), hit, 0.4)
        for k, (f, at) in enumerate([(4200, 0.03), (5600, 0.07), (3800, 0.12), (6100, 0.18), (4700, 0.26)]):
            m.add(tink(f, 0.08, 0.018), hit + at, 0.16 - 0.02 * k)   # the bar's shards
        m.add(heavy_chain(0.5, 26, env=lambda u: np.exp(-u / 0.18)), hit + 0.04, 0.4)
        land = hit + 0.1 + 0.8
        m.add(kick(90, 35, 0.4, 0.12), land, 0.6)   # the ball hits the floor
        m.add(K('impact_wood_heavy_001', -8), land, 0.6)
        m.add(rubble(0.4, 5, 0.06, 150, 700), land + 0.02, 0.3)
        out('rpg_interrupt', m, drive=3.0, wet=0.12, decay=1.1)

    @cue('enrage')
    def _enrage():
        """A boss ENRAGED (audio-first: the fight of the night). One each: 0 the Gaoler, 1 the Bellringer, 2 the
        Inquisitor, 3 the Abbot (also his roar when he wakes on the tithe)."""
        for k in range(4):
            D.seed(16000 + k)
            m = Mix()
            if k == 0:   # muzzled; his chains thrash, the ball drags
                m.add(growl(1.4, [(0, 66), (0.3, 92), (1.0, 86), (1.4, 58)], 'u', 1.0, 0.2, 3.2, 0.62), 0.0, 1.0)
                m.add(heavy_chain(1.3, 30, env=lambda u: min(1.0, u / 0.2) * np.exp(-u / 0.8)), 0.05, 0.45)
                m.add(D.lp(D.brown(1.0), 600) * env_ar(1.0, 0.1, 0.4), 0.2, 0.5)
            elif k == 1:   # his bell rung wild, a shriek over it
                m.add(growl(1.2, [(0, 120), (0.4, 160), (1.2, 100)], 'a', 0.9, 0.16, 2.6, 0.8), 0.15, 0.6)
                at = 0.0
                for i in range(6):
                    play(m, 'bell', 'E2', at, 0.35, 0.55 - 0.05 * i)
                    at += 0.24 * 0.84 ** i
                for n_, v in (('D5', 0.25), ('Eb5', 0.22)):
                    play(m, 'choir_i', n_, 0.2, 1.0, v, adsr=(0.15, 0.4, 0.8, 0.4))
            elif k == 2:   # an iron roar behind the angel mask, the wings rising in a rush, the organ
                g = growl(1.4, [(0, 72), (0.3, 98), (1.0, 90), (1.4, 62)], 'a', 1.0, 0.18, 3.0, 0.6)
                m.add(g * (0.6 + 0.4 * np.sin(2 * np.pi * 61 * tt(1.4))), 0.0, 1.0)
                m.add(whoosh(0.8, [(0, 150), (0.6, 800), (1, 200)], at=0.5, q=1.2), 0.1, 0.5)
                for n_, v in (('D2', 0.4), ('Eb2', 0.35), ('Ab2', 0.3)):
                    play(m, 'organ', n_, 0.1, 1.1, v, adsr=(0.15, 0.3, 0.9, 0.4))
            else:   # through the iron jaw, the pipe hissing, the jaw-plate rattling
                g = growl(1.5, [(0, 60), (0.35, 84), (1.1, 78), (1.5, 52)], 'o', 1.0, 0.2, 3.0, 0.58)
                m.add(D.bp(g, 150, 2400), 0.0, 1.0)
                t = tt(1.2)
                m.add(D.bp(D.white(1.2), 3000, 9000) * np.clip(t / 0.3, 0, 1) * np.exp(-np.clip(t - 0.3, 0, None) / 0.4), 0.3, 0.35)
                m.add(heavy_chain(0.4, 30, env=lambda u: np.exp(-u / 0.15)), 0.02, 0.3)
            m.add(kick(60, 32, 1.2, 0.5, drop=0.2), 0.0, 0.4)
            out(f'enrage_{k}', m, drive=2.4, wet=0.24, decay=1.6)

    # ================================================ the fallen (#154): one per kind, the bosses and the Abbot their own
    # The fall lasts DEATH_SEC (0.9 s): the chunks land from about 0.2 s to 0.65 s (taller ones later), so the pieces
    # do: heavy and dull (a body coming down, armour, iron chunks), never pinging (#157); then the light goes out.
    def fall(m, at, weight=1.0, punch=1, soft=0):
        """A body coming down at `at`: its weight on the floor."""
        m.add(K(f'impact_punch_heavy_00{punch % 3}', -3 - 2 * weight), at, 0.7)
        m.add(K(f'impact_soft_heavy_00{soft % 3}', -2 - 2 * weight), at + 0.01, 0.6)
        m.add(kick(130, 70 - 20 * weight, 0.3 + 0.2 * weight, 0.07 + 0.05 * weight), at, 0.4)
        m.add(body(0.25 + 0.1 * weight, 0.06 + 0.03 * weight, 100, 500), at, 0.9)
        m.add(crunch(0.16, 0.05, 300, 2500, grain=0.7), at, 1.6)

    @cue('die_hollow')
    def _die_hollow():
        """The Hollow: his frame folding, plate and bones landing, the kite shield, the greatsword, the great helm
        rolling off."""
        D.seed(17000)
        m = Mix()
        m.add(ember_out(0.7, 760), 0.0, 0.2)
        m.add(rubble(1.0, 12, 0.16, 180, 800, start=0.16), 0.0, 0.8)
        m.add(thunk(300, 0.15, 0.04), 0.26, 0.5)   # the helm
        fall(m, 0.32, 1.0, punch=1, soft=0)
        m.add(K('impact_wood_heavy_000', -4), 0.42, 0.7)   # the shield
        m.add(thunk(220, 0.2, 0.05), 0.52, 0.55)   # the greatsword
        t = tt(0.18)
        m.add(D.bp(D.white(0.18), 900, 3500) * np.exp(-t / 0.06), 0.53, 0.25)   # it skids
        at = 0.62
        for i in range(5):   # the helm rolls
            m.add(thunk(340 - 10 * i, 0.1, 0.03), at, 0.35 * 0.75 ** i)
            at += 0.13 * (1 + 0.1 * i)
        out('die_hollow', m, drive=3.0, wet=0.12, decay=1.2)

    @cue('die_guardian')
    def _die_guardian():
        """The Guardian: his frame in a heap, then the great shield slamming down face up, its halo cracking through."""
        D.seed(17100)
        m = Mix()
        m.add(ember_out(0.8, 700), 0.0, 0.2)
        m.add(rubble(1.0, 10, 0.18, 160, 700, start=0.18), 0.0, 0.8)
        fall(m, 0.32, 1.1, punch=2, soft=1)
        m.add(K('impact_wood_heavy_001', -6), 0.48, 1.0)   # the great shield
        m.add(kick(110, 40, 0.5, 0.14), 0.48, 0.45)
        m.add(boom(0.5, 700, 0.12), 0.48, 0.5)
        m.add(crunch(0.25, 0.07, 600, 4500, grain=0.85), 0.5, 1.4)   # the halo cracks
        m.add(thunk(180, 0.25, 0.06), 0.48, 0.4)
        out('die_guardian', m, drive=3.0, wet=0.12, decay=1.3)

    @cue('die_revenant')
    def _die_revenant():
        """The Revenant: the heart-lens dying, the bare frame coming apart, rods and joints in a high heap, the lens
        cracking."""
        D.seed(17200)
        m = Mix()
        m.add(fmz(0, 2.0, 0.9, 1.5, 0.3, 0.35, fpath=lambda u: 520 * (90 / 520) ** (u / 0.9)), 0.0, 0.3)
        m.add(rubble(1.2, 24, 0.2, 200, 1100, start=0.12), 0.0, 1.0)   # rods and joints
        fall(m, 0.36, 1.0, punch=0, soft=2)
        m.add(thunk(260, 0.15, 0.04), 0.45, 0.4)   # the skull
        m.add(crunch(0.18, 0.05, 900, 5000, grain=0.85), 0.6, 1.0)   # the lens cracks
        out('die_revenant', m, drive=3.0, wet=0.12, decay=1.2)

    @cue('die_penitent')
    def _die_penitent():
        """The Penitent: a last breath, his body and robe coming down, the scourge's weights, the head-cage rolling off,
        the candle out."""
        D.seed(17300)
        m = Mix()
        m.add(sigh(0.6, 'a', 0.75), 0.0, 0.35)
        fall(m, 0.33, 1.0, punch=2, soft=2)
        m.add(K('cloth_1', -5), 0.3, 0.6)
        m.add(K('drop_leather', -4), 0.36, 0.7)
        m.add(rubble(0.9, 6, 0.15, 200, 700, start=0.3), 0.0, 0.5)
        for i, at in enumerate((0.42, 0.48, 0.56)):   # the scourge's iron weights
            m.add(thunk(380 + 40 * i, 0.1, 0.025), at, 0.35)
        at = 0.5
        for i in range(6):   # the head-cage rolls off
            m.add(thunk(420, 0.08, 0.02), at, 0.35 * 0.8 ** i)
            at += 0.11 * (1 + 0.12 * i)
        m.add(snuff(0.25), 0.62, 0.3)
        out('die_penitent', m, drive=2.8, wet=0.12, decay=1.2)

    @cue('die_confessor')
    def _die_confessor():
        """The Confessor: the glow behind its grille going out in a whisper of choir, the robe falling, the grille, the
        crozier, the censer on its heavy chain, its last smoke."""
        D.seed(17400)
        m = Mix()
        play(m, 'choir_o', 'A3', 0.0, 0.5, 0.35, adsr=(0.02, 0.3, 0.5, 0.4))
        play(m, 'choir_o', 'Eb3', 0.05, 0.5, 0.3, adsr=(0.02, 0.3, 0.5, 0.4))
        m.add(ember_out(0.9, 600), 0.0, 0.25)
        fall(m, 0.32, 0.8, punch=1, soft=1)
        m.add(K('cloth_2', -4), 0.3, 0.6)
        m.add(thunk(320, 0.12, 0.03), 0.42, 0.5)   # the grille
        m.add(thunk(210, 0.2, 0.05), 0.55, 0.5)   # the crozier
        m.add(heavy_chain(0.3, 30, env=lambda u: np.exp(-u / 0.12)), 0.62, 0.4)   # the censer
        m.add(thunk(280, 0.15, 0.04), 0.66, 0.4)
        t = tt(1.8)
        m.add(D.bp(D.white(1.8), 1200, 4500) * np.clip(t / 0.15, 0, 1) * np.exp(-t / 0.4), 0.7, 0.2)
        out('die_confessor', m, drive=2.6, wet=0.18, decay=1.5)

    @cue('die_cherub')
    def _die_cherub():
        """A Cherub (one per body): it drops, its porcelain face cracks in a crunch, its little iron wing, its halo's spark."""
        for k in range(3):
            D.seed(17500 + k)
            m = Mix()
            t = tt(0.3)
            m.add(np.sin(2 * np.pi * np.cumsum(1800 * 0.25 ** (t / 0.3)) / SR) * np.exp(-t / 0.1) * 0.4, 0.0, 0.2)
            m.add(K(f'impact_punch_heavy_00{k}', 1), 0.2, 0.6)
            m.add(kick(220, 90, 0.18, 0.04), 0.2, 0.35)
            m.add(body(0.12, 0.03, 200, 900), 0.2, 0.8)
            m.add(crunch(0.12, 0.03, 900, 5500, grain=0.85), 0.2, 1.8)   # the face cracks
            m.add(thunk(480 + 60 * k, 0.08, 0.02), 0.27, 0.3)   # a wing
            out(f'die_cherub_{k}', m, drive=2.8, wet=0.1, decay=0.9)

    @cue('die_ironwing')
    def _die_ironwing():
        """The Ironwing: a last rasping shriek, it drops, the leather wings slap the floor, the struts splay, the skull."""
        D.seed(17600)
        m = Mix()
        m.add(rasp(0.34, 1100, 45), 0.0, 0.5)
        m.add(fmz(0, 2.01, 0.34, 2.0, 0.15, 0.14, attack=0.01, fpath=lambda u: 1300 * (450 / 1300) ** (u / 0.34)), 0.0, 0.25)
        fall(m, 0.32, 0.7, punch=0, soft=0)
        m.add(K('cloth_2', -3), 0.3, 0.6)
        m.add(K('drop_leather', -1), 0.34, 0.6)
        m.add(rubble(0.6, 8, 0.1, 250, 1000, start=0.32), 0.0, 0.6)
        m.add(thunk(360, 0.12, 0.03), 0.46, 0.4)
        m.add(ember_out(0.6, 900), 0.3, 0.15)
        out('die_ironwing', m, drive=2.8, wet=0.12, decay=1.1)

    @cue('die_vigil')
    def _die_vigil():
        """The Vigil: its rotor winding down, the iron feathers knocking slower, the drum crashing down on its side."""
        D.seed(17700)
        m = Mix()
        d = 0.9
        t = tt(d)
        fr = 85 * (12 / 85) ** (t / d)
        m.add(D.bp(D.osc(fr, d, 'saw'), 150, 2200) * np.exp(-t / 0.5) * np.clip(t / 0.01, 0, 1), 0.0, 0.45)
        ph = np.cumsum(fr / 6) / SR
        for i in np.nonzero(np.diff(np.floor(ph)) > 0)[0]:
            m.add(thunk(D.rng.uniform(380, 600), 0.06, 0.015), i / SR, 0.3)
        fall(m, 0.68, 1.0, punch=1, soft=1)
        m.add(thunk(200, 0.25, 0.06), 0.68, 0.5)   # the drum
        m.add(rubble(0.7, 8, 0.12, 250, 900), 0.7, 0.5)
        m.add(ember_out(0.7, 1000), 0.6, 0.15)
        out('die_vigil', m, drive=2.8, wet=0.12, decay=1.1)

    @cue('die_gravedigger')
    def _die_gravedigger():
        """The Gravedigger: a groan behind the coffin-lid face, his weight coming down, the lids, the spade, his chain."""
        D.seed(17800)
        m = Mix()
        m.add(growl(0.8, [(0, 88), (0.5, 70), (0.8, 50)], 'o', 0.95, 0.12, 2.0, 0.55, env=D.env_lin(0.8, [(0, 0), (0.05, 1), (0.5, 0.6), (0.8, 0)])), 0.0, 0.4)
        for i, (at, sm) in enumerate(((0.48, -2), (0.62, -3), (0.8, -4))):
            m.add(K(f'impact_wood_heavy_00{i % 2}', sm), at, 0.7)
        fall(m, 0.55, 1.6, punch=0, soft=0)
        m.add(boom(0.6, 600, 0.16), 0.55, 0.5)
        m.add(heavy_chain(0.6, 30, env=lambda u: np.exp(-u / 0.2)), 0.6, 0.4)
        m.add(thunk(240, 0.25, 0.06), 0.72, 0.5)   # the spade
        m.add(ember_out(0.7, 640), 0.4, 0.15)
        out('die_gravedigger', m, drive=3.0, wet=0.14, decay=1.3)

    @cue('die_gaoler')
    def _die_gaoler():
        """The Gaoler: a roar dying in the muzzle, the ball dropping through the floor, its chain running out, the keys,
        the giant coming down, the manacle, the rumble, the last link settling."""
        D.seed(17900)
        m = Mix()
        m.add(growl(1.3, [(0, 84), (0.4, 72), (1.3, 40)], 'u', 1.0, 0.2, 2.8, 0.6, env=D.env_lin(1.3, [(0, 0), (0.06, 1), (0.8, 0.6), (1.3, 0)])), 0.0, 0.7)
        blow(m, 0.22, 2.0, 120, 30, 0.22, punch=0, crunch_lo=250, crunch_hi=2800, crunch_tau=0.09)   # the ball
        m.add(boom(0.9, 700, 0.25), 0.22, 0.7)
        m.add(heavy_chain(1.3, 26, env=lambda u: np.exp(-u / 0.5)), 0.24, 0.55)
        m.add(rubble(0.8, 10, 0.15, 300, 1000), 0.6, 0.4)   # the keys
        fall(m, 0.85, 2.0, punch=2, soft=0)
        m.add(K('impact_wood_heavy_001', -6), 0.85, 0.7)
        m.add(thunk(260, 0.15, 0.04), 1.05, 0.4)   # the manacle
        m.add(thunder_roll(1.6, 220, seed=17901), 0.3, 0.5)
        D.seed(17902)
        m.add(ember_out(1.2, 520), 0.9, 0.2)
        m.add(thunk(400, 0.12, 0.03), 2.1, 0.2)
        out('die_gaoler', m, drive=3.0, wet=0.2, decay=1.8)

    @cue('die_bellringer')
    def _die_bellringer():
        """The Bellringer: the yoke breaks, the bell comes down on the stone and tolls once more, deep and cracked, and
        rolls; his candles go out; the choir drops away."""
        D.seed(18000)
        m = Mix()
        for n_, v in (('D3', 0.3), ('A3', 0.28), ('D4', 0.22)):
            play(m, 'choir_o', n_, 0.0, 0.9, v, adsr=(0.05, 0.4, 0.6, 0.9))
        m.add(K('creak_2', -6), 0.0, 0.6)
        m.add(K('impact_wood_heavy_000', -3), 0.32, 0.8)   # the yoke breaks
        m.add(crunch(0.2, 0.06, 400, 3500, grain=0.85), 0.32, 1.2)
        hit = 0.6
        blow(m, hit, 2.0, 110, 30, 0.22, punch=0, crunch_lo=250, crunch_hi=2500, crunch_tau=0.08)
        play(m, 'bell', 'A1', hit, 3.0, 0.9)   # its last toll
        t = tt(2.5)
        m.add(D.bp(D.white(2.5), 800, 2500) * np.exp(-t / 0.7) * (0.5 + 0.5 * np.sin(2 * np.pi * 7.3 * t)) ** 2, hit, 0.15)   # the crack buzzes
        for i in range(5):   # it rolls, slower
            m.add(thunk(150, 0.2, 0.06), hit + 0.55 + i * 0.26 * 1.2 ** i, 0.4 * 0.72 ** i)
        for at in (0.9, 1.1):
            m.add(snuff(0.2), at, 0.25)
        out('die_bellringer', m, drive=2.6, wet=0.28, decay=2.4)

    @cue('die_inquisitor')
    def _die_inquisitor():
        """The Inquisitor: the choir screams and falls, his blade-feathers come down in a heavy iron rain, the armour
        crashes down, the headsman's sword drops flat on the stone, the organ holds the end of judgment."""
        D.seed(18100)
        m = Mix()
        for n_, v in (('D4', 0.4), ('Eb4', 0.35), ('A4', 0.3)):
            play(m, 'choir_a', n_, 0.0, 0.5, v, adsr=(0.03, 0.3, 0.7, 0.3))
        for n_, v in (('D3', 0.4), ('Eb3', 0.35), ('A2', 0.35)):
            play(m, 'choir_a', n_, 0.45, 1.2, v, adsr=(0.1, 0.5, 0.6, 1.0))
        m.add(rubble(1.4, 34, 0.3, 250, 1300, start=0.1), 0.0, 0.9)   # the feathers
        m.add(crunch(0.8, 0.25, 600, 5000, grain=0.9), 0.15, 0.6)
        hit = 0.85
        fall(m, hit, 2.0, punch=1, soft=1)
        m.add(boom(0.9, 700, 0.25), hit, 0.6)
        m.add(K('impact_wood_heavy_001', -6), hit + 0.02, 0.6)
        m.add(thunk(170, 0.35, 0.09), hit + 0.2, 0.6)   # the sword
        m.add(kick(120, 50, 0.3, 0.08), hit + 0.2, 0.35)
        for n_, v in (('D2', 0.35), ('A2', 0.3)):
            play(m, 'organ', n_, 0.4, 2.0, v, adsr=(0.3, 0.6, 0.8, 1.0))
        m.add(ember_out(1.4, 480), hit, 0.2)
        out('die_inquisitor', m, drive=2.8, wet=0.26, decay=2.4)

    @cue('die_abbot')
    def _die_abbot():
        """The Abbot: a groan through the jaw-plate, the halo mace dropped, his banner coming down, the war-priest
        crashing down, the iron jaw, the pipe's last breath, the tithe spilling."""
        D.seed(18200)
        m = Mix()
        g = growl(0.9, [(0, 76), (0.5, 62), (0.9, 44)], 'o', 1.0, 0.16, 2.4, 0.56, env=D.env_lin(0.9, [(0, 0), (0.05, 1), (0.6, 0.5), (0.9, 0)]))
        m.add(D.bp(g, 150, 2400), 0.0, 0.5)
        t = tt(0.7)
        m.add(swept(0.7, [(0, 700), (1, 250)], np.sin(np.pi * t / 0.7) ** 2, q=1.4), 0.3, 0.35)   # the banner
        m.add(thunk(230, 0.25, 0.06), 0.4, 0.6)   # the mace
        m.add(kick(140, 55, 0.3, 0.08), 0.4, 0.35)
        fall(m, 0.7, 2.0, punch=2, soft=2)
        m.add(boom(0.7, 700, 0.2), 0.7, 0.5)
        m.add(thunk(300, 0.12, 0.03), 0.78, 0.4)   # the iron jaw
        m.add(K('cloth_1', -6), 0.85, 0.5)
        t2 = tt(1.6)
        m.add(swept(1.6, [(0, 5000), (1, 1300)], np.clip(t2 / 0.08, 0, 1) * np.exp(-t2 / 0.6), q=1.2), 0.9, 0.3)
        m.add(K('handle_coins', -3), 0.95, 0.55)
        m.add(K('handle_coins_2', -4), 1.1, 0.4)
        m.add(ember_out(1.0, 560), 0.8, 0.15)
        out('die_abbot', m, drive=2.8, wet=0.2, decay=1.8)

    # ================================================ the crypt
    @cue('rpg_spotted')
    def _spotted():
        """The next pack sees the party ("!"): a ring of steel, a drum, their eyes lighting, a sour choir stab."""
        D.seed(18300)
        m = Mix()
        m.add(cut(0.18, 3000, 6500, 0.07), 0.0, 0.35)   # blades drawn
        m.add(timp('D2', 1.0, 0.8, 730), 0.0, 0.8)
        d = 0.18
        m.add(fmz(0, 1.5, d, 2.0, 0.1, 0.12, fpath=lambda u: 300 * 3 ** (u / d)), 0.02, 0.35)
        play(m, 'choir_a', 'D4', 0.02, 0.2, 0.3, adsr=(0.01, 0.2, 0.5, 0.3))
        play(m, 'choir_a', 'Ab4', 0.02, 0.2, 0.25, adsr=(0.01, 0.2, 0.5, 0.3))
        out('rpg_spotted', m, drive=2.0, wet=0.24, decay=1.5)

    @cue('rpg_portal')
    def _portal():
        """Through the portal (to the crypt, back to town): a vortex rising and falling, a drone, and through."""
        D.seed(18400)
        d = 1.9
        m = Mix()
        t = tt(d)
        m.add(swept(d, [(0, 150), (0.55, 1800), (1, 350)], np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5, q=1.2), 0.0, 0.7)
        m.add(drone(55, d, np.sin(np.pi * t / d) ** 2, lp=800), 0.0, 0.35)
        m.add(drone(82.4, d, np.sin(np.pi * t / d) ** 2, lp=900), 0.0, 0.25)
        m.add(rattle(1.4, 20, 2500, 7000, 0.5, tau=0.05, ratios=GLASS, decay=2.0), 0.2, 0.12)
        m.add(D.lp(D.white(0.5), 600) * env_ar(0.5, 0.01, 0.12), d - 0.15, 0.6)
        m.add(thud(90, 40, 0.4, 0.12), d - 0.15, 0.5)
        out('rpg_portal', m, drive=1.6, wet=0.3, decay=2.0)

    @cue('rpg_victory')
    def _victory():
        """A boss or the Abbot slain: a drum roll, the brass, the choir and a bell."""
        D.seed(18500)
        m = Mix()
        for i, at in enumerate(np.arange(0, 0.5, 0.06)):
            m.add(timp('D2', 0.6, 0.35 + at, 740 + i), at, 0.5)
        m.add(timp('D2', 2.0, 1.0, 760), 0.55, 0.8)
        for at, notes, dur in ((0.0, ('D3', 'A3'), 0.14), (0.18, ('D3', 'A3'), 0.14), (0.36, ('F3', 'C4'), 0.14), (0.55, ('D3', 'A3', 'D4', 'F#4'), 1.4)):
            for n_ in notes:
                play(m, 'brass', n_, at, dur, 0.7, adsr=(0.02, 0.2, 0.85, 0.4))
        for n_, v in (('D4', 0.4), ('F#4', 0.35), ('A4', 0.35)):
            play(m, 'choir_a', n_, 0.55, 1.4, v, adsr=(0.1, 0.5, 0.85, 0.8))
        play(m, 'bell', 'D4', 0.55, 2.0, 0.4)
        out('rpg_victory', m, drive=1.6, wet=0.3, decay=2.2)

    @cue('rpg_floor')
    def _floor():
        """A floor cleared: the bounty, a bell, a horn."""
        D.seed(18600)
        m = Mix()
        play(m, 'bell', 'D3', 0.0, 2.0, 0.45)
        for n_ in ('D3', 'A3'):
            play(m, 'brass', n_, 0.05, 0.7, 0.55, adsr=(0.06, 0.3, 0.8, 0.4))
        m.add(K('handle_coins', -2), 0.25, 0.7)
        m.add(K('drop_leather', -3), 0.25, 0.5)
        out('rpg_floor', m, drive=1.4, wet=0.28, decay=2.0)

    @cue('rpg_door')
    def _door():
        """The floor's door (#178): the bolt drawn, the iron-bound leaves groaning open on their hinges, dragging on the
        stone, their weight landing against the walls; a breath of cold air up the stair."""
        D.seed(18650)
        m = Mix()
        m.add(K('metal_latch', -6), 0.0, 0.7)                        # the bolt
        m.add(thunk(170, 0.16, 0.045), 0.02, 0.55)
        m.add(K('creak_2', -9), 0.12, 0.8)                           # the hinges, the oak's weight on them
        m.add(K('creak_3', -11), 0.3, 0.6)
        m.add(grit(0.75, 0.32, 250, 2200, 420), 0.14, 0.45)           # the leaves dragging on the stone
        m.add(D.lp(D.white(0.9), 700) * D.env_lin(0.9, [(0, 0), (0.35, 1), (0.9, 0)]), 0.35, 0.35)   # the stair's cold breath
        for at, f in ((0.66, 120), (0.74, 105)):                      # each leaf's weight landing against the wall
            m.add(thunk(f, 0.2, 0.06), at, 0.6)
            m.add(rubble(0.3, 5, 0.12, 200, 900), at, 0.2)
        out('rpg_door', m, drive=0.8, wet=0.26, decay=2.0)

    @cue('rpg_cathedral')
    def _cathedral():
        """The cathedral's great doors (#210), heard in town as the party goes in: the iron bar lifted out of its
        brackets, the huge oak leaves groaning open on old hinges (long, low, creaking in fits), dragging on the stone
        sill, each landing against the inner wall with a boom that rolls down the dark nave."""
        D.seed(18660)
        m = Mix()
        m.add(K('metal_latch', -9), 0.0, 0.8)                                   # the bar lifted
        m.add(thunk(110, 0.22, 0.06), 0.03, 0.7)
        m.add(K('metal_click', -12), 0.16, 0.45)
        for at, name, semis, g in ((0.18, 'creak_1', -12, 0.95), (0.42, 'creak_2', -10, 0.85), (0.62, 'creak_3', -13, 0.8), (0.86, 'creak_2', -14, 0.6)):
            m.add(D.lp(K(name, semis), 3800), at, g)                             # the hinges, the oak's weight on them, in fits
        m.add(D.lp(K('door_open_1', -9), 4200), 0.2, 0.75)
        m.add(grit(1.0, 0.45, 160, 1600, 380), 0.24, 0.5)                       # the leaves dragging over the sill
        for at, f in ((1.02, 70), (1.12, 62)):                                   # each leaf's weight landing against the wall
            m.add(boom(0.9, 220, 0.28), at, 0.8)
            m.add(thunk(f, 0.3, 0.09), at, 0.7)
            m.add(rubble(0.4, 6, 0.2, 140, 700), at + 0.02, 0.22)
        m.add(D.lp(D.white(1.4), 520) * D.env_lin(1.4, [(0, 0), (0.5, 1), (1.4, 0)]), 0.5, 0.18)   # the nave's cold breath
        out('rpg_cathedral', m, drive=0.7, wet=0.42, decay=3.4)

    @cue('rpg_greatshut')
    def _greatshut():
        """The cathedral's great doors swinging shut behind the party (#210): a last groan, the boom of the leaves
        meeting, the bar dropping into its brackets, and the nave ringing with it."""
        D.seed(18670)
        m = Mix()
        m.add(D.lp(K('creak_3', -12), 3500), 0.0, 0.6)
        m.add(grit(0.45, 0.25, 160, 1400, 320), 0.05, 0.35)
        m.add(boom(1.1, 200, 0.34), 0.42, 1.0)                                   # the leaves meet
        m.add(thunk(58, 0.34, 0.1), 0.42, 0.85)
        m.add(K('impact_wood_heavy_000', -8), 0.42, 0.7)
        m.add(K('metal_latch', -10), 0.62, 0.6)                                  # the bar dropped home
        m.add(thunk(140, 0.16, 0.05), 0.64, 0.4)
        out('rpg_greatshut', m, drive=0.8, wet=0.46, decay=3.6)

    @cue('rpg_doorshut')
    def _doorshut():
        """A floor's door swinging shut behind the party (#211): the hinge, the leaves meeting, the latch."""
        D.seed(18680)
        m = Mix()
        m.add(D.lp(K('creak_2', -6), 5000), 0.0, 0.45)
        m.add(D.lp(K('door_close_2', -4), 6000), 0.18, 0.8)
        m.add(thunk(120, 0.16, 0.05), 0.22, 0.6)
        m.add(K('metal_latch', -5), 0.3, 0.5)
        out('rpg_doorshut', m, drive=0.6, wet=0.3, decay=2.0)

    @cue('wipe')
    def _wipe():
        """PARTY WIPE (audio-first): a dirge on the organ, down to D minor, the funeral bell. Retimed for the party
        falling (#234): it starts 0.3 s after the fall and is done by about 2.6 s (the bell that calls the Sextons
        comes at 2.2); he slams the desk on its last chord (sfx.fallen)."""
        D.seed(18800)
        m = Mix()
        for at, ch in ((0.0, ('D3', 'F3', 'A3')), (0.38, ('C3', 'E3', 'A3')), (0.76, ('Bb2', 'D3', 'F3'))):
            for n_ in ch:
                play(m, 'organ', n_, at, 0.36, 0.5, adsr=(0.03, 0.25, 0.9, 0.22))
        for n_ in ('D2', 'A2', 'D3', 'F3'):
            play(m, 'organ', n_, 1.2, 0.8, 0.5, adsr=(0.03, 0.3, 0.9, 0.5))
        for n_, v in (('D3', 0.3), ('A3', 0.25)):
            play(m, 'choir_o', n_, 1.2, 0.75, v, adsr=(0.15, 0.4, 0.8, 0.5))
        play(m, 'bell', 'D2', 0.0, 1.1, 0.4)
        play(m, 'bell', 'D2', 1.2, 1.1, 0.6)
        out('wipe', m, drive=1.6, wet=0.3, decay=1.6)

    # ================================================ a wipe (#234, #256): the Gaoler's scene (the turnkeys' boots, the bodies in the water,
    # the doors, the rain) and his voice; the Sextons' bell, doors, heave and breath went with their scene (#256)
    @cue('rpg_fallen_step')
    def _fallen_step():
        """A Sexton's foot: iron coming down on wet stone, the splash under it, the iron bell at its hip clinking."""
        for k in range(3):
            D.seed(23410 + k)
            m = Mix()
            f = 70 + 8 * k
            m.add(D.hp(kick(f * 1.8, f, 0.16, 0.05, 1.8), 45), 0.0, 0.8)           # the weight
            m.add(D.lp(K(f'impact_metal_light_00{k}', -9), 3000), 0.0, 0.55)       # iron on stone
            m.add(K(f'footstep_wood_00{k + 1}', -7), 0.0, 0.6)
            m.add(squelch(0.12, 0.04), 0.004, 0.5)                                  # the wet
            m.add(grit(0.08, 0.025, 2000, 8000, 1600), 0.01, 0.4)
            m.add(tink(2500 + 180 * k, 0.3, 0.09), 0.07, 0.22)                     # the hip bell
            m.add(tink(3600 + 140 * k, 0.2, 0.06), 0.11, 0.12)
            out(f'rpg_fallen_step_{k}', m, drive=1.2, wet=0.32, decay=2.0)

    @cue('rpg_fallen_body')
    def _fallen_body():
        """A body landing at the foot of the steps, in the puddle: the battle's fall thud, water, and his own layer
        (0 the knight's plate, 1 the rogue's leather, 2 the mage's robe, 3 the priest's staff)."""
        for k, who in enumerate(('knight', 'rogue', 'mage', 'priest')):
            D.seed(23430 + k)
            m = Mix()
            heavy = {'knight': 1.3, 'rogue': 0.75, 'mage': 0.85, 'priest': 1.0}[who]
            m.add(body(0.28, 0.08), 0.0, 0.9 * heavy)                               # the fall
            m.add(kick(120, 50, 0.3, 0.08, 1.6), 0.0, 0.6 * heavy)
            m.add(K(f'impact_soft_heavy_00{k % 3}', -5), 0.0, 0.7)
            m.add(D.hp(grit(0.3, 0.09, 1500, 9000, 2600), 900), 0.005, 0.7)        # the splash
            m.add(squelch(0.2, 0.06), 0.01, 0.7)
            if who == 'knight':
                m.add(D.lp(K('impact_plate_light_002', -9), 4000), 0.01, 0.8); m.add(D.lp(mail(0.3, 0.07), 6000), 0.02, 0.35)
            elif who == 'rogue':
                m.add(K('drop_leather', -3), 0.0, 0.7)
            elif who == 'mage':
                m.add(D.hp(K('cloth_1', -5), 300), 0.0, 0.6)
            else:
                m.add(woodtap(380, 0.12, 1.0), 0.06, 0.6); m.add(woodtap(330, 0.1, 1.0), 0.16, 0.35)   # the staff clattering
            out(f'rpg_fallen_body_{k}', m, drive=1.4, wet=0.3, decay=1.6)

    @cue('rpg_fallen_shut')
    def _fallen_shut():
        """The great doors booming shut behind the Sextons, then the bolt shot home; the square ringing with it."""
        D.seed(23440)
        m = Mix()
        m.add(D.lp(K('creak_3', -18), 2000), 0.0, 0.4)
        m.add(boom(1.4, 160, 0.4), 0.18, 1.1)
        m.add(thunk(46, 0.4, 0.14), 0.18, 0.9)
        m.add(K('impact_wood_heavy_001', -10), 0.18, 0.8)
        m.add(K('metal_latch', -12), 0.62, 0.8)                                 # the bolt
        m.add(thunk(120, 0.2, 0.06), 0.64, 0.45)
        out('rpg_fallen_shut', m, drive=0.9, wet=0.48, decay=3.4)

    @cue('rpg_gaoler_say')
    def _gaoler_say():
        """The Gaoler speaking (#256): no words, a big man's growl through the iron muzzle (the goblin's throat, a large tract,
        low and slow, rough), muffled by the iron. 0 the call (a bark, "TURN-KEYS!"), 1 why (a long grumble), 2 the gear
        (a dismissive growl)."""
        plans = [
            ([T.seg(0.05, 'uh', 0.5, 0.3), T.seg(0.22, 'uh', 1.0, 0.2, diplo=0.55, oq=0.4), T.gap(0.06, 0, 'i'), T.seg(0.3, 'i', 1.0, 0.2, diplo=0.6, oq=0.38), T.seg(0.12, 'i', 0.4, 0.5), T.gap(0.06)],
             [(0, 120), (0.1, 150), (0.3, 140), (0.4, 165), (0.7, 120), (0.8, 100)]),
            ([T.seg(0.06, 'm', 0.4, 0.3), T.seg(0.35, 'uh', 0.9, 0.25, diplo=0.5), T.seg(0.25, 'o', 0.8, 0.25, diplo=0.5), T.gap(0.05, 0, 'e'), T.seg(0.3, 'e', 0.85, 0.25, diplo=0.55), T.seg(0.35, 'oh', 0.7, 0.35, diplo=0.6), T.seg(0.15, 'n', 0.3, 0.4), T.gap(0.06)],
             [(0, 82), (0.2, 92), (0.45, 86), (0.75, 95), (1.1, 80), (1.45, 70)]),
            ([T.seg(0.08, 'uh', 0.6, 0.4, diplo=0.6), T.seg(0.3, 'a', 0.9, 0.25, diplo=0.55, oq=0.45), T.gap(0.08, 0.2, 'uh'), T.seg(0.4, 'uh', 0.8, 0.3, diplo=0.6), T.seg(0.18, 'uh', 0.35, 0.55), T.gap(0.06)],
             [(0, 96), (0.15, 104), (0.4, 92), (0.55, 88), (0.9, 74), (1.1, 66)]),
        ]
        for k, (plan, pts) in enumerate(plans):
            D.seed(25600 + k)
            v = T.say(plan, pts, size=0.8, jitter=0.03, shimmer=0.14, diplo=0.35, flutter=0.1, tilt=0.45, seed=25600 + k, air=0.03)
            v = D.lp(v, 950) * 1.6 + D.bp(v, 180, 600) * 0.6   # the iron muzzle: the top gone, the chest in it
            m = Mix()
            m.add(v / (np.max(np.abs(v)) + 1e-9), 0.0, 1.0)
            m.add(D.lp(mail(0.25, 0.05), 5000), 0.02, 0.12)   # his collar's chain moving with him
            out(f'rpg_gaoler_say_{k}', m, drive=1.3, wet=0.36, decay=2.4)

    @cue('rpg_gaoler_keys')
    def _gaoler_keys():
        """His keys (#256): a great iron ring of them shaken, the keys knocking each other and the ring."""
        D.seed(25610)
        m = Mix()
        m.add(rattle(0.7, 16, 1800, 4800, 0.45, tau=0.05, decay=0.7), 0.0, 0.8)
        m.add(chain(0.6, rate=22, lo=2200, hi=6000), 0.04, 0.5)
        m.add(thunk(160, 0.1, 0.03), 0.0, 0.25)
        out('rpg_gaoler_keys', m, drive=1.0, wet=0.34, decay=2.0)

    @cue('rpg_turnkey_drag')
    def _turnkey_drag():
        """The turnkeys dragging the fallen by the ankles (#256): armour and boots scraping over the flags, chains clinking."""
        D.seed(25620)
        m = Mix()
        m.add(grit(0.8, 0.5, 300, 3000, 500), 0.0, 0.7)
        m.add(D.lp(mail(0.6, 0.12), 6000), 0.05, 0.35)
        m.add(chain(0.7, rate=12, lo=2400, hi=6200), 0.08, 0.35)
        m.add(D.lp(K('creak_2', -22), 1500), 0.1, 0.3)
        out('rpg_turnkey_drag', m, drive=1.0, wet=0.32, decay=2.0)

    @cue('rpg_thrown_thunder')
    def _thrown_thunder():
        """Far thunder over the cathedral square (#256): a long low roll, no crack."""
        D.seed(25630)
        m = Mix()
        m.add(boom(3.2, 120, 1.1, attack=0.25), 0.0, 0.9)
        m.add(drone(38, 3.2, D.env_exp(3.2, 1.2), voices=4, lp=200), 0.1, 0.4)
        out('rpg_thrown_thunder', m, drive=0.6, wet=0.5, decay=3.0)

    @cue('rpg_fallen_rain')
    def _fallen_rain():
        """The death screen's rain bed (7.5 s): drops on wet stone, the run-off, a far hush; in and out softly."""
        D.seed(23460)
        d = 7.5
        x = D.hp(grit(d, d, 1800, 9000, 2400), 600) * 0.5 + D.lp(D.white(d) * 0.25, 900) + D.hp(crackle(d, 90, 0.01, 1200, 7000), 800) * 0.6
        env = np.clip(tt(d) / 0.6, 0, 1) * np.clip((d - tt(d)) / 1.2, 0, 1)
        out('rpg_fallen_rain', x * env, drive=0.3, wet=0.4, decay=2.0)

    @cue('rpg_descend')
    def _descend():
        """A path card taken (the route choice, #179 to #181): three heavy steps down the stone stair behind the floor's
        door, at a walking pace, in the stair's ring ("thump, thump. thump"), then the next floor's door creaking open in
        the same stair. The screen is dark while it plays; the next floor fades in with the door (DESCEND_SEC)."""
        D.seed(18700)
        dry, send = np.zeros(secs(3.6)), np.zeros(secs(3.6))
        for k, at in enumerate((0.0, 0.5, 1.16)):                                # thump, thump. thump
            x = stair_step('knight', k + 1, 1.15)
            place(dry, D.lp(x, 9500 - 1500 * k), at, 1.0 - 0.07 * k)              # each one a turn further down
            place(send, x, at, 0.65 + 0.1 * k)
        d0 = 1.56                                                                 # the door at the bottom
        door = Mix()
        door.add(K('metal_latch', -4), 0.0, 0.75)
        door.add(thunk(150, 0.14, 0.04), 0.012, 0.45)
        door.add(D.lp(K('door_open_2', -3), 6500), 0.1, 0.95)                    # the leaf creaking open on its hinges
        door.add(K('creak_2', -6), 0.22, 0.35)
        dx = door.out()
        place(dry, dx, d0, 0.85)
        place(send, dx, d0, 0.7)
        m = Mix()
        m.add(dry, 0.0, 1.0)
        m.add(stairwell(send, decay=1.9), 0.0, 0.5)
        m.add(D.lp(D.white(0.9), 900) * D.env_lin(0.9, [(0, 0), (0.3, 1), (0.9, 0)]), d0 + 0.4, 0.1)   # the next floor's air
        out('rpg_descend', m, drive=0.3, wet=0.06, decay=1.2, profile='gamehq')

    # ================================================ loot
    @cue('rpg_floordrop')
    def _floordrop():
        """A kill drops something: it clinks on the stone and bounces."""
        for k in range(2):
            D.seed(19000 + k)
            m = Mix()
            m.add(K('drop_leather', -1 - k), 0.0, 0.7)
            m.add(thunk(330 + 50 * k, 0.12, 0.03), 0.0, 0.5)
            m.add(kick(200, 90, 0.12, 0.03), 0.0, 0.3)
            m.add(thunk(380 + 50 * k, 0.08, 0.02), 0.09, 0.2)   # a bounce
            out(f'rpg_floordrop_{k}', m, drive=1.6, wet=0.14, decay=1.0)

    @cue('rpg_lost')
    def _lost():
        """A held drop's time runs out (#189): its light dies, it sinks into the stone with a low thud and one dull bell."""
        D.seed(19050)
        m = Mix()
        m.add(D.lp(D.white(0.5), 500) * env_ar(0.5, 0.06, 0.12), 0.0, 0.6)   # the stone closing over it
        m.add(kick(110, 42, 0.45, 0.16, sat=1.2), 0.04, 1.9)
        m.add(thud(150, 60, 0.35, 0.1), 0.04, 1.1)
        m.add(iron(196, 2.2, 0.75, 0.3), 0.07, 0.95)   # one dull bell, far off
        out('rpg_lost', m, drive=0.8, wet=0.2, decay=1.6)

    @cue('rpg_glint')
    def _glint():
        """...and when it is rare or better, it glints as it lands."""
        D.seed(19100)
        m = Mix()
        m.add(iron(2637, 1.0, 0.35, 0.5, GLASS), 0.0, 0.5)
        m.add(rattle(0.6, 8, 4500, 8500, 0.12, tau=0.04, ratios=GLASS), 0.03, 0.2)
        out('rpg_glint', m, drive=1.0, wet=0.26, decay=1.6)

    @cue('rpg_pickup')
    def _pickup():
        """The looter walks over it and picks it up: leather, a small clink."""
        for k in range(2):
            D.seed(18900 + k)
            m = Mix()
            m.add(K('drop_leather', 3 + k), 0.0, 0.6)
            m.add(D.hp(K('cloth_1', 2), 700)[:secs(0.12)], 0.0, 0.3)
            m.add(tink(2400 + 400 * k, 0.08, 0.015), 0.03, 0.25)
            out(f'rpg_pickup_{k}', m, drive=1.4, wet=0.08, decay=0.8)

    @cue('rpg_loot')
    def _loot():
        """It goes in the bag and shows what it is: 0 common, 1 uncommon, 2 rare, 3 epic, each a step richer (the
        legendary has its own)."""
        for r in range(4):
            D.seed(19200 + r)
            m = Mix()
            m.add(K('drop_leather', 1), 0.0, 0.6)
            m.add(tink(1900, 0.08, 0.015), 0.01, 0.2)
            if r >= 1:
                play(m, 'harp', 'A4' if r == 1 else 'D5', 0.06, 0.8, 0.5)
            if r >= 2:
                play(m, 'harp', 'A5', 0.13, 0.9, 0.45)
                play(m, 'bell', 'A4', 0.13, 1.2, 0.25)
                m.add(rattle(0.6, 8, 4000, 8000, 0.15, tau=0.05, ratios=GLASS), 0.13, 0.12)
            if r >= 3:
                for i, n_ in enumerate(('F5', 'A5', 'D6')):
                    play(m, 'harp', n_, 0.2 + i * 0.05, 0.9, 0.4)
                for n_, v in (('D4', 0.3), ('F4', 0.25), ('A4', 0.25)):
                    play(m, 'choir_a', n_, 0.13, 0.7, v, adsr=(0.06, 0.4, 0.8, 0.6))
            out(f'rpg_loot_{r}', m, drive=1.2, wet=0.2 + 0.05 * r, decay=1.4 + 0.3 * r)

    @cue('legendary')
    def _legendary():
        """A legendary (audio-first, unmistakable under Excel): the sky opens: a rising shimmer, a drum, the whole choir
        on D major with the brass, two bells, the harp up to the top, light falling."""
        D.seed(19300)
        m = Mix()
        m.add(ps1.from_psr(ps1.rev_cymbal(0.3, seed=19301)), 0.0, 0.5)
        hit = 0.28
        m.add(timp('D2', 2.0, 1.0, 19302), hit, 0.9)
        m.add(kick(120, 45, 0.5, 0.12), hit, 0.4)
        D.seed(19303)
        for n_, v in (('D4', 0.55), ('F#4', 0.5), ('A4', 0.5), ('D5', 0.45), ('D3', 0.45)):
            play(m, 'choir_a', n_, hit, 1.3, v, adsr=(0.04, 0.5, 0.85, 0.7))
        for n_ in ('D3', 'A3', 'D4'):
            play(m, 'brass', n_, hit, 1.1, 0.6, adsr=(0.03, 0.3, 0.85, 0.5))
        play(m, 'bell', 'D4', hit, 2.0, 0.55)
        play(m, 'bell', 'A4', hit + 0.25, 2.0, 0.35)
        for i, n_ in enumerate(('D5', 'F#5', 'A5', 'D6', 'F#6', 'A6')):
            play(m, 'harp', n_, hit + 0.05 + i * 0.045, 1.0, 0.4)
        m.add(rattle(1.6, 24, 4000, 9000, 0.5, tau=0.05, ratios=GLASS, decay=1.4), hit, 0.15)
        out('legendary', m, drive=1.8, wet=0.32, decay=2.4)

    @cue('bagfull')
    def _bagfull():
        """The bag is full (audio-first): a stuffed bag thumps, the leather strains, then 'nuh-uh' on a dull iron bell."""
        D.seed(19400)
        m = Mix()
        m.add(K('drop_leather', -4), 0.0, 1.0)
        m.add(K('impact_soft_heavy_001', -3), 0.0, 0.6)
        m.add(D.hp(K('cloth_2', -2), 500)[:secs(0.25)], 0.03, 0.4)
        for at, f in ((0.16, nf('A3')), (0.3, nf('E3'))):
            m.add(iron(f, 0.35, 0.12, 0.35, BOWL) * env_ar(0.35, 0.005, 0.1), at, 0.6)
            m.add(thud(f * 0.5, f * 0.5, 0.2, 0.06), at, 0.3)
        out('bagfull', m, drive=2.0, wet=0.14, decay=1.0)

    @cue('rpg_gold')
    def _gold():
        """Gold in the realm (a reliquary's old coins, the guild bank): coins in the hand, one more on top."""
        D.seed(19600)
        m = Mix()
        m.add(K('handle_coins', -1), 0.0, 0.8)
        m.add(K('handle_coins_2', 1), 0.08, 0.5)
        m.add(tink(3300, 0.1, 0.02, ratios=[(1, 1), (2.4, 0.4)]), 0.25, 0.25)
        out('rpg_gold', m, drive=1.4, wet=0.14, decay=1.0)

    @cue('rpg_goldpick')
    def _goldpick():
        """Gold taken off the floor (#219), Diablo's way: a handful of coins in the hand, bright, quick, a last coin
        ringing on top. Three takes."""
        for k in range(3):
            D.seed(19650 + k)
            m = Mix()
            body = K('handle_coins' if k != 1 else 'handle_coins_2', 3 + k)[:secs(0.22)]
            body = body * np.linspace(1, 0, len(body)) ** 1.5
            m.add(D.hp(body, 1500), 0.0, 0.5)
            for j, at in enumerate((0.0, 0.028 + 0.006 * k, 0.062)):
                m.add(tink(float(D.rng.uniform(3300, 4700)), 0.1, 0.012 + 0.01 * D.rng.random(), COIN), at, 0.55 - 0.08 * j)
            m.add(tink(5000 + 300 * k, 0.45, 0.11, COIN), 0.07, 0.24)   # the ring on top
            out(f'rpg_goldpick_{k}', m, drive=1.2, wet=0.12, decay=0.7)

    @cue('rpg_golddrop')
    def _golddrop():
        """A few coins falling on the stone where an enemy fell (#219): tick, tick, one bounces."""
        for k in range(3):
            D.seed(19700 + k)
            m = Mix()
            m.add(coin_pour(0.12, 0.025, 3 + k), 0.0, 0.5)
            m.add(thunk(260 + 30 * k, 0.05, 0.012), 0.0, 0.15)
            out(f'rpg_golddrop_{k}', m, drive=1.2, wet=0.1, decay=0.6)

    @cue('rpg_goldhoard')
    def _goldhoard():
        """A boss's hoard spilling on the stone (#219): a rush of coins, the stragglers, one spinning down."""
        D.seed(19750)
        m = Mix()
        m.add(coin_pour(0.3, 0.05, 16), 0.0, 0.55)
        m.add(spin_down(0.5, 3300), 0.25, 0.3)
        m.add(thunk(180, 0.08, 0.02), 0.0, 0.25)
        out('rpg_goldhoard', m, drive=1.3, wet=0.14, decay=0.9)

    @cue('rpg_sell')
    def _sell():
        """Sold to the merchant: set on the counter, coins pushed back."""
        D.seed(19900)
        m = Mix()
        m.add(woodtap(420, 0.1, 1.0), 0.0, 0.6)
        m.add(K('handle_coins_2', -2), 0.06, 0.8)
        m.add(tink(2900, 0.1, 0.02, ratios=[(1, 1), (2.4, 0.4)]), 0.2, 0.25)
        out('rpg_sell', m, drive=1.4, wet=0.12, decay=1.0)

    @cue('rpg_souls')
    def _souls():
        """Souls (salvage, auto-salvage): something drawn out of the iron, a whisper of choir, a glass note."""
        D.seed(19700)
        m = Mix()
        t = tt(0.45)
        m.add(swept(0.45, [(0, 600), (1, 3000)], (t / 0.45) ** 2.2, q=0.9), 0.0, 0.45)
        play(m, 'choir_o', 'D4', 0.3, 0.3, 0.35, adsr=(0.03, 0.3, 0.5, 0.4))
        play(m, 'choir_o', 'A4', 0.3, 0.3, 0.3, adsr=(0.03, 0.3, 0.5, 0.4))
        m.add(iron(1760, 0.8, 0.25, 0.5, GLASS), 0.43, 0.3)
        m.add(thud(110, 60, 0.2, 0.06), 0.43, 0.4)
        out('rpg_souls', m, drive=1.2, wet=0.28, decay=1.6)

    @cue('rpg_identify')
    def _identify():
        """The Appraiser reads it: parchment, the runes lighting up one after another (then its rarity's sound)."""
        D.seed(19800)
        m = Mix()
        m.add(D.hp(K('cloth_2', 5), 1200)[:secs(0.25)], 0.0, 0.5)
        m.add(grit(0.3, 0.12, 2500, 8000, dens=300), 0.02, 0.4)
        for i in range(6):
            m.add(iron(1200 * 2 ** (i / 6), 0.3, 0.08, 0.5, GLASS), 0.08 + i * 0.045, 0.12 + 0.02 * i)
        out('rpg_identify', m, drive=1.2, wet=0.22, decay=1.4)

    @cue('rpg_list')
    def _list():
        """Listed at the market: the quill, the wax seal pressed."""
        D.seed(20000)
        m = Mix()
        for at, d in ((0.0, 0.09), (0.12, 0.07), (0.22, 0.12)):
            t = tt(d)
            m.add(D.bp(D.white(d), 2500, 7000) * np.sin(np.pi * t / d) * (0.6 + 0.4 * D.smooth_rand(d, 60, 0, 1)), at, 0.4)
        m.add(thud(140, 70, 0.15, 0.04), 0.45, 0.7)
        m.add(K('impact_soft_heavy_002', 1), 0.45, 0.5)
        out('rpg_list', m, drive=1.2, wet=0.12, decay=1.0)

    @cue('rpg_build')
    def _build():
        """A building raised or upgraded: three hammer blows, a horn chord, a bell."""
        D.seed(20100)
        m = Mix()
        for i, at in enumerate((0.0, 0.2, 0.4)):
            m.add(K(f'impact_wood_heavy_00{i % 2}', -1 + i), at, 0.7)
            m.add(thunk(260 + 30 * i, 0.12, 0.03), at, 0.4)
            m.add(rattle(0.2, 4, 700, 2500, 0.04), at + 0.01, 0.2)
        for n_ in ('D3', 'A3', 'D4'):
            play(m, 'brass', n_, 0.62, 0.7, 0.6, adsr=(0.04, 0.3, 0.85, 0.5))
        play(m, 'bell', 'A3', 0.62, 1.4, 0.3)
        out('rpg_build', m, drive=1.6, wet=0.24, decay=1.8)

    @cue('rpg_tree')
    def _tree():
        """A point in the tree: a rune catches fire, two iron notes, a breath of choir, its ember."""
        D.seed(20200)
        m = Mix()
        m.add(D.lp(D.white(0.4), 500) * env_ar(0.4, 0.02, 0.1), 0.0, 0.6)
        m.add(thud(100, 50, 0.3, 0.08), 0.0, 0.5)
        for i, f in enumerate((nf('A4'), nf('E5'))):
            m.add(iron(f, 1.2, 0.45, 0.6, BELL_SMALL), 0.02 + 0.04 * i, 0.3)
        for n_, v in (('A3', 0.3), ('E4', 0.28)):
            play(m, 'choir_a', n_, 0.05, 0.6, v, adsr=(0.05, 0.4, 0.7, 0.5))
        m.add(crackle(0.5, 40, 0.2, 2000, 8000), 0.03, 0.3)
        out('rpg_tree', m, drive=1.4, wet=0.26, decay=1.8)

    @cue('rpg_respec')
    def _respec():
        """Respec: the runes going dark (a ring backwards), the Souls drawn back."""
        D.seed(20300)
        m = Mix()
        m.add(iron(nf('A4'), 0.7, 0.25, 0.6, BELL_SMALL)[::-1], 0.0, 0.35)
        t = tt(0.6)
        m.add(swept(0.6, [(0, 3000), (1, 400)], np.sin(np.pi * t / 0.6), q=0.9), 0.1, 0.4)
        out('rpg_respec', m, drive=1.2, wet=0.24, decay=1.4)

    @cue('rpg_equip')
    def _equip():
        """Equipped: the buckle, a strap pulled tight, the mail settling."""
        for k in range(2):
            D.seed(20400 + k)
            m = Mix()
            m.add(K('metal_latch', -2 - 2 * k), 0.0, 0.7)
            m.add(K('metal_click', -3), 0.12, 0.5)
            m.add(chain(0.2, 70, 2500, 6000, env=lambda u: np.exp(-u / 0.07)), 0.0, 0.3)
            m.add(D.hp(K('cloth_1', 0), 600)[:secs(0.15)], 0.02, 0.3)
            out(f'rpg_equip_{k}', m, drive=1.6, wet=0.08, decay=0.8)

    @cue('rpg_unequip')
    def _unequip():
        """Taken off: a buckle undone, leather sliding."""
        D.seed(20500)
        m = Mix()
        m.add(K('metal_click', -4), 0.0, 0.7)
        m.add(D.hp(K('cloth_2', 1), 500)[:secs(0.2)], 0.03, 0.5)
        m.add(chain(0.12, 60, 2500, 5500, env=lambda u: np.exp(-u / 0.05)), 0.05, 0.2)
        out('rpg_unequip', m, drive=1.4, wet=0.08, decay=0.8)

    @cue('rpg_drop')
    def _drop():
        """Dropped from the bag: set down on the stone."""
        D.seed(20600)
        m = Mix()
        m.add(thunk(300, 0.12, 0.03), 0.0, 0.6)
        m.add(K('drop_leather', 2), 0.0, 0.5)
        out('rpg_drop', m, drive=1.4, wet=0.1, decay=0.9)

    @cue('rpg_lock')
    def _lock():
        """Locked or unlocked: a small key turning in an iron lock."""
        D.seed(20700)
        m = Mix()
        m.add(K('metal_click', 4), 0.0, 0.7)
        m.add(K('metal_latch', 2), 0.07, 0.6)
        out('rpg_lock', m, drive=1.4, wet=0.08, decay=0.8)

    @cue('rpg_press')
    def _press():
        """A skill pressed (and the realm's big buttons): a stone key driven down into iron, a hard click, a grain of
        grit. Under the skill's own sound, so the press itself answers (#192)."""
        for k in range(2):
            D.seed(20900 + k)
            m = Mix()
            m.add(crack(0.02, 2400, 8000, 2, 0.004), 0.0, 1.0)
            m.add(thunk(300 + 40 * k, 0.07, 0.018), 0.003, 0.6)
            m.add(kick(240, 110, 0.07, 0.018, sat=2.0), 0.003, 0.3)
            m.add(crunch(0.05, 0.012, 900, 5500, grain=0.8), 0.004, 1.6)
            out(f'rpg_press_{k}', m, 'gamehq', lowcut=95, drive=2.6, wet=0.0)

    @cue('rpg_tab')
    def _tab():
        """A tab or a hero picked: a leather-bound page slapped over, an iron clasp snapping (#192)."""
        for k in range(2):
            D.seed(20920 + k)
            m = Mix()
            m.add(D.hp(K('drop_leather', 4 + 2 * k), 400)[:secs(0.09)], 0.0, 0.8)
            m.add(K('metal_click', -1 - 2 * k), 0.018, 0.7)
            m.add(crack(0.018, 2600, 8500, 2, 0.004), 0.018, 0.45)
            out(f'rpg_tab_{k}', m, 'gamehq', lowcut=95, drive=2.0, wet=0.0)

    @cue('rpg_select')
    def _select():
        """Something picked (an item, a node, a building): an iron rivet tapped, crisp, with a grain of grit (#192)."""
        for k in range(3):
            D.seed(20940 + k)
            m = Mix()
            m.add(K('metal_click', 2 - 1.5 * k), 0.0, 0.8)
            m.add(woodtap(1300 + 250 * k, 0.05, 1.0), 0.0, 0.4)
            m.add(crunch(0.035, 0.008, 1500, 6500, grain=0.9), 0.0, 0.6)
            out(f'rpg_select_{k}', m, 'gamehq', lowcut=95, drive=2.0, wet=0.0)

    @cue('rpg_hover')
    def _hover():
        """The pointer over a card (a floor on the map, a curio's choice): a corner of parchment flicked (#192)."""
        for k in range(3):
            D.seed(20960 + k)
            m = Mix()
            t = tt(0.05)
            m.add(D.bp(D.white(0.05), 2200 + 400 * k, 8000) * np.clip(t / 0.004, 0, 1) * np.exp(-t / 0.012), 0.0, 0.8)
            m.add(D.click(0.008, 3000, 8000, 0.0012), 0.0, 0.5)
            out(f'rpg_hover_{k}', m, 'gamehq', lowcut=95, drive=1.4, wet=0.0)

    @cue('rpg_stamp')
    def _stamp():
        """A floor chosen on the map: the seal pressed into the wax on its card, hard, a crunch of the wax (#192)."""
        D.seed(20980)
        m = Mix()
        m.add(K('impact_soft_heavy_001', -3), 0.0, 0.6)
        m.add(kick(200, 80, 0.15, 0.04, sat=2.2), 0.0, 0.3)
        m.add(crunch(0.12, 0.035, 900, 5500, grain=0.85), 0.004, 2.4)
        m.add(crack(0.025, 1800, 7000, 3, 0.006), 0.0, 1.2)
        m.add(D.hp(K('cloth_2', 3), 900)[:secs(0.16)], 0.05, 0.35)   # the vellum under it
        out('rpg_stamp', m, 'gamehq', lowcut=95, drive=2.8, wet=0.05, decay=0.6)

    @cue('rpg_close')
    def _close():
        """A card or a page put away (Walk past, a service closed): an iron latch dropping shut (#192)."""
        D.seed(21000 - 5)
        m = Mix()
        m.add(K('metal_latch', -3), 0.0, 0.8)
        m.add(thunk(220, 0.09, 0.022), 0.01, 0.5)
        m.add(crack(0.02, 2000, 7000, 2, 0.005), 0.01, 0.4)
        out('rpg_close', m, 'gamehq', lowcut=95, drive=2.2, wet=0.04, decay=0.5)

    @cue('rpg_toggle')
    def _toggle():
        """A switch (auto-salvage on or off): a lever thrown over two notches, the second the heavier (#192)."""
        for k in range(2):
            D.seed(21010 + k)
            m = Mix()
            m.add(K('metal_click', 1 - 2 * k), 0.0, 0.6)
            m.add(K('metal_click', -3 - 2 * k), 0.06, 0.9)
            m.add(thunk(260 - 60 * k, 0.07, 0.02), 0.06, 0.5)
            m.add(crunch(0.04, 0.01, 1200, 5000, grain=0.9), 0.06, 0.5)
            out(f'rpg_toggle_{k}', m, 'gamehq', lowcut=95, drive=2.2, wet=0.0)

    @cue('rpg_tick')
    def _tick():
        """A step on a dial (the floor picker's arrows): a ratchet pawl clicking over one tooth (#192)."""
        for k in range(2):
            D.seed(21020 + k)
            m = Mix()
            m.add(K('metal_click', 4 - 2 * k), 0.0, 0.7)
            m.add(crack(0.015, 3000, 9000, 2, 0.003), 0.0, 0.4)
            m.add(thunk(520 - 60 * k, 0.04, 0.01), 0.002, 0.35)
            out(f'rpg_tick_{k}', m, 'gamehq', lowcut=95, drive=2.0, wet=0.0)

    # ================================================ curios
    @cue('rpg_curio')
    def _curio():
        """Something stands in the corridor: a low hum of choir, two harp notes, the crypt's air."""
        D.seed(21000)
        m = Mix()
        play(m, 'choir_m', 'D3', 0.0, 0.9, 0.35, adsr=(0.3, 0.4, 0.8, 0.6))
        play(m, 'choir_m', 'A3', 0.0, 0.9, 0.25, adsr=(0.3, 0.4, 0.8, 0.6))
        play(m, 'harp', 'D4', 0.1, 1.0, 0.4)
        play(m, 'harp', 'A4', 0.28, 1.0, 0.35)
        t = tt(1.4)
        m.add(D.bp(D.white(1.4), 300, 1200) * np.sin(np.pi * t / 1.4) ** 2, 0.0, 0.25)
        out('rpg_curio', m, drive=1.0, wet=0.32, decay=2.0)

    @cue('rpg_pick')
    def _pick():
        """Picking the lock: small iron clicks, feeling for the pins."""
        D.seed(21100)
        m = Mix()
        at = 0.0
        for i in range(9):
            m.add(D.hp(K('metal_click', 6 + D.rng.uniform(0, 4)), 1500), at, D.rng.uniform(0.3, 0.7))
            at += D.rng.uniform(0.08, 0.17)
        out('rpg_pick', m, drive=1.4, wet=0.08, decay=0.8)

    @cue('rpg_chest')
    def _chest():
        """The chest opens (picked, or the armful while he snores): the hinge, the lid, coins, a glint."""
        D.seed(21200)
        m = Mix()
        m.add(K('creak_2', -3), 0.0, 0.6)
        m.add(K('impact_wood_heavy_001', 2), 0.42, 0.5)
        m.add(K('handle_coins', 0), 0.5, 0.7)
        play(m, 'harp', 'D5', 0.55, 0.8, 0.35)
        m.add(iron(2637, 0.8, 0.25, 0.5, GLASS), 0.6, 0.2)
        out('rpg_chest', m, drive=1.4, wet=0.2, decay=1.4)

    @cue('rpg_heavy')
    def _heavy():
        """A heavy hit landing on the party (#375, view and sound only): the weight under Smash and EXECUTE's own cues. A deep body thud,
        a soft heavy impact for the floor, a short low rumble. No coins, no wood: iron and stone, played straight."""
        D.seed(21350)
        m = Mix()
        m.add(thud(62, 34, 0.55, 0.16), 0.0, 1.0)
        m.add(K('impact_soft_heavy_001', -6), 0.0, 0.8)
        m.add(K('impact_punch_heavy_002', -9), 0.01, 0.45)
        m.add(thud(110, 48, 0.25, 0.06), 0.0, 0.5)
        out('rpg_heavy', m, drive=2.2, wet=0.25, decay=1.6)

    @cue('rpg_crash')
    def _crash():
        """The chest smashed: wood splintering, its iron bands, what was inside spilling."""
        D.seed(21300)
        m = Mix()
        m.add(K('impact_wood_heavy_000', -2), 0.0, 1.0)
        m.add(K('impact_wood_heavy_001', -4), 0.03, 0.8)
        m.add(thud(90, 40, 0.3, 0.1), 0.0, 0.7)
        m.add(crackle(0.5, 220, 0.12, 900, 6000), 0.0, 0.7)
        m.add(rattle(0.8, 10, 800, 3000, 0.12), 0.04, 0.4)
        m.add(K('handle_coins_2', -1), 0.15, 0.5)
        out('rpg_crash', m, drive=2.6, wet=0.2, decay=1.4)

    @cue('rpg_kick')
    def _kick():
        """The potion rack kicked: a boot on wood, the bottles rattling."""
        D.seed(21400)
        m = Mix()
        m.add(K('impact_wood_heavy_001', -3), 0.0, 0.9)
        m.add(thud(110, 50, 0.2, 0.06), 0.0, 0.6)
        m.add(rattle(0.5, 12, 1800, 4500, 0.08, tau=0.04, ratios=GLASS), 0.02, 0.4)
        out('rpg_kick', m, drive=2.0, wet=0.14, decay=1.1)

    @cue('rpg_glass')
    def _glass():
        """...and the bottles go: glass breaking on stone, the potion splashing."""
        D.seed(21500)
        m = Mix()
        for i in range(3):
            m.add(K(f'impact_glass_light_00{i}', -3 + i), 0.05 + 0.04 * i, 0.8)
        m.add(rattle(0.8, 18, 2500, 7000, 0.12, tau=0.025, ratios=GLASS), 0.06, 0.4)
        t = tt(0.4)
        m.add(D.bp(D.white(0.4), 500, 2500) * np.exp(-t / 0.12), 0.08, 0.4)
        for at, f in ((0.12, 600), (0.18, 820), (0.26, 520)):
            m.add(D.bubble(f, 0.6), at, 0.4)
        out('rpg_glass', m, drive=2.0, wet=0.18, decay=1.3)

    @cue('rpg_groan')
    def _groan():
        """The reliquary's stone lid ground open."""
        D.seed(21600)
        m = Mix()
        d = 1.0
        t = tt(d)
        grind = D.bp(D.brown(d), 150, 1200) * (0.5 + 0.5 * np.abs(D.smooth_rand(d, 14, -1, 1))) * np.sin(np.pi * t / d) ** 0.6
        m.add(grind, 0.0, 0.9)
        m.add(grit(d, 0.6, 800, 4000, dens=500), 0.0, 0.4)
        m.add(K('creak_3', -6), 0.1, 0.4)
        m.add(thud(90, 50, 0.3, 0.1), 0.95, 0.5)
        out('rpg_groan', m, drive=1.8, wet=0.26, decay=1.6)

    @cue('rpg_curse')
    def _curse():
        """A curse on the party: a whisper, a low sour chord, a hiss."""
        D.seed(21700)
        m = Mix()
        m.add(sigh(1.0, 'o', 0.7), 0.0, 0.4)
        for n_, v in (('D2', 0.45), ('Eb2', 0.4), ('A2', 0.3)):
            play(m, 'organ', n_, 0.1, 0.9, v, adsr=(0.15, 0.4, 0.8, 0.5))
        t = tt(0.8)
        m.add(D.bp(D.white(0.8), 2500, 7000) * np.clip(t / 0.2, 0, 1) * np.exp(-t / 0.3), 0.2, 0.3)
        out('rpg_curse', m, drive=1.6, wet=0.3, decay=2.0)

    @cue('rpg_bless')
    def _bless():
        """A run blessing taken, one each: 0 the war shrine, 1 the pilgrim's oath, 2 the supply cache, 3 the blood
        altar, 4 the moonwell, 5 the ritual, 6 the potion caught."""
        for k in range(7):
            D.seed(21800 + k)
            m = Mix()
            if k == 0:
                m.add(timp('D2', 1.2, 0.9, 790), 0.0, 0.8)
                play(m, 'bell', 'D3', 0.0, 1.4, 0.4)
                for n_ in ('D3', 'A3'):
                    play(m, 'choir_a', n_, 0.05, 0.6, 0.4, adsr=(0.04, 0.4, 0.8, 0.5))
            elif k == 1:
                for n_, v in (('D4', 0.35), ('G4', 0.3), ('B4', 0.3)):
                    play(m, 'choir_o', n_, 0.0, 0.9, v, adsr=(0.2, 0.4, 0.8, 0.7))
                play(m, 'harp', 'G4', 0.1, 1.0, 0.35)
                play(m, 'harp', 'D5', 0.22, 1.0, 0.3)
            elif k == 2:
                m.add(K('drop_leather', -3), 0.0, 0.8)
                m.add(rattle(0.4, 6, 1500, 4000, 0.06), 0.02, 0.3)
                play(m, 'harp', 'A4', 0.15, 1.0, 0.4)
                play(m, 'harp', 'D5', 0.25, 1.0, 0.35)
            elif k == 3:
                for n_, v in (('D2', 0.45), ('A2', 0.35)):
                    play(m, 'organ', n_, 0.0, 1.0, v, adsr=(0.15, 0.4, 0.8, 0.5))
                for at in (0.1, 0.32, 0.9, 1.12):
                    m.add(thud(65, 40, 0.2, 0.06), at, 0.6)
                t = tt(0.6)
                m.add(D.bp(D.white(0.6), 2000, 6000) * np.clip(t / 0.1, 0, 1) * np.exp(-t / 0.2), 0.0, 0.25)
            elif k == 4:
                for at, f in ((0.0, 700), (0.09, 950), (0.2, 620), (0.31, 1100)):
                    m.add(D.bubble(f, 0.6), at, 0.4)
                m.add(rattle(1.0, 14, 3500, 7500, 0.3, tau=0.05, ratios=GLASS), 0.1, 0.15)
                for n_, v in (('A4', 0.3), ('D5', 0.25)):
                    play(m, 'choir_o', n_, 0.2, 0.8, v, adsr=(0.2, 0.4, 0.8, 0.6))
            elif k == 5:
                for n_, v in (('D2', 0.45), ('A2', 0.4), ('D3', 0.3)):
                    play(m, 'choir_m', n_, 0.0, 1.0, v, adsr=(0.6, 0.4, 0.9, 0.5))
                for at in (0.35, 0.7, 1.0):
                    m.add(timp('D2', 0.8, 0.6 + at * 0.3, 795 + int(at * 10)), at, 0.5)
            else:
                m.add(K('impact_glass_light_001', 2), 0.0, 0.6)
                m.add(fmz(0, 1.0, 0.05, 0.0, 1, 0.012, fpath=lambda u: 700 + 0 * u), 0.12, 0.4)   # the cork
                m.add(D.bubble(500, 0.6), 0.2, 0.4)
                play(m, 'harp', 'D5', 0.15, 0.8, 0.35)
            out(f'rpg_bless_{k}', m, drive=1.4, wet=0.28, decay=1.8)

    @cue('rpg_sneak')
    def _sneak():
        """Sneaking past the sleeping Abbot: soft steps, cloth."""
        D.seed(21900)
        m = Mix()
        for at, k in ((0.0, 0), (0.35, 2), (0.7, 4)):
            m.add(D.lp(K(f'footstep_carpet_00{k}', -3), 2500), at, 0.6)
            m.add(D.hp(K('cloth_1', -2), 500)[:secs(0.15)], at + 0.05, 0.25)
        out('rpg_sneak', m, drive=1.0, wet=0.16, decay=1.2)

    @cue('rpg_withdraw')
    def _withdraw():
        """One item from the guild bank, quietly: a sleeve, a clink."""
        D.seed(22000)
        m = Mix()
        m.add(D.hp(K('cloth_2', 2), 600)[:secs(0.2)], 0.0, 0.5)
        m.add(tink(2800, 0.1, 0.02), 0.12, 0.3)
        m.add(K('handle_coins_2', 2), 0.16, 0.35)
        out('rpg_withdraw', m, drive=1.2, wet=0.12, decay=1.0)

    # ================================================ the loot goblin (#176, #177): a crypt goblin, his sack too heavy
    @cue('goblin')
    def _goblin():
        """A loot goblin (audio-first): he staggers in under his sack, bare feet slapping the stone, the hoard grinding
        in the burlap on every step, puffing; he heaves it higher with a grunt, the relics clank, and he snickers."""
        D.seed(2000)
        m = Mix()
        at, k = 0.0, 0
        while at < 2.05:   # an uneven, labouring gait, coming in
            q = min(1.0, at / 0.5)
            m.add(footfall(), at, 0.5 * (0.45 + 0.55 * q))
            m.add(jostle(), at + 0.012, 0.6 * (0.45 + 0.55 * q))
            at += 0.2 + 0.05 * D.rng.random() + (0.09 if k % 4 == 3 else 0)
            k += 1
        for b, sd in ((0.1, 2010), (0.47, 2011), (0.84, 2012)):
            m.add(gob_puff(sd), b, 0.3)
        m.add(gob_grunt(2013), 1.0, 0.75)
        m.add(K('handle_coins', -4), 1.08, 0.75)                     # the hoard slumps as he heaves it
        m.add(thunk(240, 0.12, 0.03), 1.1, 0.3)
        m.add(iron(1240, 0.7, 0.24, 0.6, GLASS), 1.12, 0.12)          # the saint's gilt halo against the angel's feather
        m.add(tink(1850, 0.3, 0.05), 1.14, 0.12)
        m.add(gob_snicker(2014), 1.5, 0.85)
        out('goblin', m, drive=0.35, wet=0.16, decay=1.4, profile='gamehq')

    @cue('goblincatch')
    def _goblincatch():
        """Caught (audio-first): "ack!", the sack rips and the hoard pours out onto the stone, the relics land, one coin
        spins down; and he's crushed: a long whining "awww...", a sniff, a whimper."""
        D.seed(2001)
        m = Mix()
        m.add(gob_ack(2020), 0.0, 0.85)
        m.add(K('impact_soft_heavy_000', 5), 0.0, 0.3)                # snatched by the scruff
        m.add(rip(0.3), 0.1, 0.5)
        m.add(K('handle_coins', -2), 0.2, 0.8)
        m.add(K('handle_coins_2', -1), 0.34, 0.6)
        m.add(coin_pour(1.2, 0.2, 80), 0.22, 0.55)
        m.add(thunk(250, 0.14, 0.035), 0.4, 0.4)                       # the relics hit the floor
        m.add(iron(1180, 1.0, 0.32, 0.6, GLASS), 0.4, 0.16)            # the gilt halo rings
        m.add(tink(1900, 0.35, 0.06), 0.5, 0.2)                        # the iron feather
        m.add(spin_down(0.85, 3150), 1.0, 0.45)
        m.add(gob_aww(2021), 0.5, 1.0)
        m.add(gob_sniff(2022), 1.82, 0.3)
        m.add(gob_whimper(2023), 2.0, 0.55)
        out('goblincatch', m, drive=0.3, wet=0.16, decay=1.5, profile='gamehq')

    @cue('goblinlost')
    def _goblinlost():
        """He got away (audio-first): laughing at you, a snicker and then a full cackle, as he runs off down the
        corridor, his feet and his gold going with him into the dark."""
        D.seed(2002)
        m = Mix()
        m.add(gob_laugh(2030), 0.0, 1.0)
        at, k = 0.04, 0
        while at < 1.9:   # running off, lighter now he's free of you: quick steps, the sack still clinking
            m.add(footfall(0.6), at, 0.42)
            if k % 2 == 0:
                m.add(jostle(), at + 0.01, 0.4)
            at += 0.14 + 0.03 * D.rng.random()
            k += 1
        y = m.out()
        t = np.arange(len(y)) / SR
        far = np.clip((t - 0.25) / 1.9, 0, 1)                       # down the corridor: duller and quieter
        y = (y * (1 - far) + D.lp(y, 2600, 2) * far) * (1 - 0.55 * far)
        out('goblinlost', y, drive=0.3, wet=0.24, decay=2.2, profile='gamehq')
