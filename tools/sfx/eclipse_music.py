"""The drop beat's two stems (E4, #537; docs/design/eclipse.md): synthesised placeholders, Paweł composes the real ones (own/ecl_choir,
own/ecl_song: the same length each). They loop together from one start, so the one he points at can swell while the other sinks:
  ecl_choir  the Eclipse: a low wordless choir in open fifths over a D pedal, a cold glass shimmer
  ecl_song   her slow song: a soft electric piano, a round bass, a brushed beat
60 BPM, four bars of 4 s: Dm9 | Bbmaj7 | Fmaj7 | C6. 16 s, seamless: every note's tail folds onto the loop's start. Seeded."""
import numpy as np
import dsp as D
from dsp import SR

SEC, L = 16.0, int(16 * SR)
CH = [([50, 57, 62], [65, 69, 72, 76], 38), ([46, 53, 58], [62, 65, 69, 74], 34), ([53, 57, 60], [64, 65, 69, 72], 41), ([48, 55, 60], [64, 67, 69, 72], 36)]
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def fold(x):
    out = np.zeros(L)
    for k in range(0, len(x), L):
        s = x[k:k + L]; out[:len(s)] += s
    return out


def put(bus, y, t):
    i = int(t * SR); bus[i:i + len(y)] += y[:max(0, len(bus) - i)]


def env(n, a, r):
    e = np.ones(n); A, R = int(a * SR), int(r * SR); e[:A] = np.sin(np.linspace(0, np.pi / 2, A)) ** 2; e[-R:] *= np.cos(np.linspace(0, np.pi / 2, R)) ** 2; return e


def choir():
    r = np.random.default_rng(5371); bus = np.zeros(L * 2)
    for b, (low, _, _) in enumerate(CH):
        n = int(5.2 * SR); t = np.arange(n) / SR
        for m in low + [low[0] + 12]:
            for v in range(4):   # four singers a note, each a little out
                f = hz(m) * 2 ** (r.normal(0, 6) / 1200); vib = 1 + 0.0035 * np.sin(2 * np.pi * (4.6 + r.random()) * t + r.random() * 6)
                ph = 2 * np.pi * np.cumsum(f * vib) / SR; y = np.zeros(n)
                for h in range(1, 14):   # "ah": two bumps, near 650 and 1100 Hz
                    fh = f * h
                    if fh > 5000: break
                    y += np.sin(h * ph + r.random() * 6) / h * (0.25 + 1.2 * np.exp(-((fh - 650) / 220) ** 2) + 0.8 * np.exp(-((fh - 1100) / 260) ** 2))
                put(bus, y * env(n, 1.1, 1.3) * 0.05, b * 4.0)
        for k in range(3):   # the shimmer: a high glass tone on the fifth
            n2 = int(3 * SR); t2 = np.arange(n2) / SR; f = hz(low[1] + 24 + (12 if k == 2 else 0))
            put(bus, np.sin(2 * np.pi * f * t2) * env(n2, 0.9, 1.6) * 0.012, b * 4 + k * 1.33)
    return fold(bus)


def song():
    r = np.random.default_rng(5372); bus = np.zeros(L * 2)
    def ep(m, d, v):   # the electric piano: a sine and its bell, dying away
        n = int(d * SR); t = np.arange(n) / SR; f = hz(m)
        y = np.sin(2 * np.pi * f * t + 1.1 * np.exp(-t / 0.5) * np.sin(2 * np.pi * f * t)) + 0.18 * np.exp(-t / 0.12) * np.sin(2 * np.pi * f * 14 * t) * (f * 14 < 9000)
        return y * np.exp(-t / 1.5) * env(n, 0.006, 0.3) * v * (1 + 0.12 * np.sin(2 * np.pi * 4.2 * t))
    for b, (_, up, bass) in enumerate(CH):
        T0 = b * 4.0
        for i, m in enumerate(up): put(bus, ep(m - 12, 3.4, 0.085), T0 + i * 0.045)
        for i, m in enumerate((up[2], up[3], up[1])): put(bus, ep(m, 1.8, 0.06), T0 + 1.5 + i * 0.75)   # three notes up over the chord
        for at, d in ((0, 1.7), (2.5, 1.2)):
            n = int(d * SR); t = np.arange(n) / SR; put(bus, np.sin(2 * np.pi * hz(bass) * t) * np.exp(-t / 0.9) * env(n, 0.012, 0.2) * 0.2 + 0.05 * np.sin(4 * np.pi * hz(bass) * t) * np.exp(-t / 0.4), T0 + at)
        for q in range(8):   # brushes, the backbeat a little louder
            n = int(0.16 * SR); y = D.hp(r.normal(0, 1, n), 3500)[:n]; put(bus, y * np.exp(-np.arange(n) / SR / 0.05) * (0.022 if q % 4 == 2 else 0.009), T0 + q * 0.5)
    return fold(bus)


def register(cue, write):
    for name, fn in (('ecl_choir', choir), ('ecl_song', song)):
        def bake(name=name, fn=fn):
            x = fn(); x = x * (10 ** (-20 / 20) / np.sqrt(np.mean(x ** 2))); x = x / max(1.0, np.max(np.abs(x)) / 0.9)   # the same loudness each
            write(name, x, 'room', loop=True)
        cue(name)(bake)
