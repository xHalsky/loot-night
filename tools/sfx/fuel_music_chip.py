"""Goblin Fuel break, round 2: 8-bit stingers and final jingle over Arena's loop (A, approved by Pawel).
NES-style voices only: 2 pulse channels (12.5/25/50% duty), a triangle, a noise channel (15-bit LFSR), volume in 16 steps
updated 60 times a second, no reverb (a quiet delayed copy fakes an echo, as cartridge games did).
Notes come only from D, E and A (a Dsus2 set), so every cue sits on all four of the loop's chords (Dm, Bb, C, A).
Original sounds: no real game's cue is copied."""
import numpy as np, sys, os
from scipy.signal import butter, sosfilt
from scipy.io import wavfile

SR = 44100
OUT = sys.argv[1] if len(sys.argv) > 1 else "out2"
LOOP = sys.argv[2] if len(sys.argv) > 2 else "out/A_arena_loop.wav"
os.makedirs(OUT, exist_ok=True)
BPM = 140; B = 60 / BPM; S16 = B / 4; FR = 1 / 60

def n(name):  # note name like 'D6' -> Hz
    pc = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}[name[0]]
    return 440 * 2 ** ((pc + 12 * (int(name[1:]) + 1) - 69) / 12)

def quant_env(env):  # NES volume: 16 steps, changed once per 1/60 s frame
    fl = int(SR * FR); out = env.copy()
    for i in range(0, len(env), fl): out[i:i + fl] = np.round(env[i] * 15) / 15
    return out

def pulse(freqs, dur, duty=0.25, vol=1.0, decay=0.0, sweep=0.0, vib=0.0):
    """freqs: Hz, or a list of (Hz, seconds) steps played in order (an arpeggio held to the end)."""
    N = int(dur * SR); t = np.arange(N) / SR
    if np.isscalar(freqs): f = np.full(N, float(freqs))
    else:
        f = np.zeros(N); i = 0
        for hz, d in freqs:
            k = int(d * SR); f[i:i + k] = hz; i += k
        f[i:] = freqs[-1][0]
    if sweep: f = f * 2 ** (sweep * t)          # octaves a second
    if vib: f = f * (1 + 0.012 * np.sin(2 * np.pi * vib * t) * np.minimum(1, t / 0.15))
    ph = np.cumsum(f) / SR
    s = np.where(ph % 1 < duty, 1.0, -1.0)
    env = vol * np.exp(-decay * t); env[-int(0.004 * SR):] *= np.linspace(1, 0, int(0.004 * SR))
    return s * quant_env(env)

def tri(freq, dur, vol=1.0, slide_to=None):
    N = int(dur * SR); t = np.arange(N) / SR
    f = np.full(N, freq) if slide_to is None else freq * (slide_to / freq) ** (t / dur)
    ph = np.cumsum(f) / SR
    s = np.round((2 * np.abs(2 * (ph % 1) - 1) - 1) * 7.5) / 7.5  # 4-bit stepped triangle
    s[-int(0.004 * SR):] *= np.linspace(1, 0, int(0.004 * SR))
    return s * vol

def lfsr(short):
    r = 1; out = []
    for _ in range(93 if short else 32767):
        bit = (r ^ (r >> (6 if short else 1))) & 1
        r = (r >> 1) | (bit << 14); out.append(1.0 if r & 1 else -1.0)
    return np.array(out)
LONG, SHORT = lfsr(False), lfsr(True)

def noise(dur, rate=8000, vol=1.0, decay=20.0, short=False):
    N = int(dur * SR); t = np.arange(N) / SR
    src = SHORT if short else LONG
    s = src[(np.floor(t * rate)).astype(int) % len(src)]
    return s * quant_env(vol * np.exp(-decay * t))

def place(buf, sig, t, g=1.0):
    i = int(round(t * SR)); m = min(len(sig), len(buf) - i)
    if m > 0: buf[i:i + m] += g * sig[:m]

def echo(x, delay=0.11, g=0.3):  # the cartridge trick: a quieter delayed copy
    y = x.copy(); d = int(delay * SR); y[d:] += g * x[:-d]; return y

def nes_out(x):  # the console's own output filters (high-passes ~90 Hz, low-pass ~14 kHz)
    x = sosfilt(butter(1, 90 / (SR / 2), 'high', output='sos'), x)
    return sosfilt(butter(1, 14000 / (SR / 2), 'low', output='sos'), x)

def arp(notes, step):
    return [(n(x), step) for x in notes]

# ---------- stingers: each tier a bigger pickup ----------
def sip():  # a pickup blip: a fifth up, D6 to A6
    buf = np.zeros(int(0.7 * SR))
    place(buf, pulse(arp(['D6', 'A6'], 0.055), 0.5, 0.25, 0.9, 6), 0)
    return echo(buf, 0.09, 0.25)

def gulp():  # a quick run up the D-E-A set, ending high
    buf = np.zeros(int(0.9 * SR))
    place(buf, pulse(arp(['D6', 'E6', 'A6', 'D7'], 0.045), 0.6, 0.25, 0.85, 5), 0)
    place(buf, pulse(arp(['A5', 'D6', 'E6', 'A6'], 0.045), 0.6, 0.125, 0.4, 5), 0.0)
    place(buf, noise(0.08, 14000, 0.35, 40), 0.135)
    return echo(buf, 0.1, 0.25)

def chug():  # a power-up: four rising stairs of the same three notes, a triangle drop under it
    buf = np.zeros(int(1.4 * SR)); stairs = [['D5', 'E5', 'A5'], ['A5', 'D6', 'E6'], ['E6', 'A6', 'D7'], ['A6', 'D7', 'E7']]
    t = 0; step = 0.035
    for i, st in enumerate(stairs):
        last = i == len(stairs) - 1
        place(buf, pulse(arp(st, step), (0.6 if last else 3 * step), 0.5 if i % 2 else 0.25, 0.8, 4 if last else 0, vib=7 if last else 0), t)
        t += 3 * step
    place(buf, tri(n('D4'), 0.35, 0.9, slide_to=n('D2')), 0)
    place(buf, noise(0.25, 20000, 0.3, 14), t)
    return echo(buf, 0.1, 0.22)

def goblin():  # the top tier: a two-octave run, a fast trill that rings, a noise cymbal, a bass drop
    buf = np.zeros(int(2.2 * SR))
    run = ['D5', 'E5', 'A5', 'D6', 'E6', 'A6', 'D7']; step = 0.03
    place(buf, pulse(arp(run, step), len(run) * step, 0.25, 0.85), 0)
    place(buf, pulse(arp(['A4', 'D5', 'E5', 'A5', 'D6', 'E6', 'A6'], step), len(run) * step, 0.125, 0.45), 0)
    t = len(run) * step
    trill = [(n('D7') if k % 2 == 0 else n('A6'), 0.033) for k in range(30)]
    place(buf, pulse(trill, 1.4, 0.5, 0.8, 2.2), t)
    place(buf, pulse([(n('A6') if k % 2 == 0 else n('E6'), 0.033) for k in range(30)], 1.4, 0.25, 0.4, 2.2), t)
    place(buf, tri(n('D3'), 0.12, 1.0), t); place(buf, tri(n('D2'), 0.9, 1.0), t + 0.12)
    place(buf, noise(1.2, 22000, 0.45, 3.5), t)
    place(buf, noise(0.06, 4000, 0.6, 30), t)
    return echo(buf, 0.12, 0.22)

# ---------- final jingle: build, four stabs, a silent beat, the last chord rings ----------
def jingle():
    roll = 4 * B; hits = [roll + i * B for i in range(4)]; stop = hits[-1] + B; final = stop + B
    buf = np.zeros(int((final + 1.6) * SR))
    # the build: a noise roll that gets denser and louder, the triangle climbing D2, A2, D3, A3 a beat each
    t = 0.0
    while t < roll - 1e-6:
        fr = t / roll; step = B / 2 if fr < 0.25 else (B / 4 if fr < 0.7 else B / 8)
        place(buf, noise(0.07, 12000, 0.25 + 0.45 * fr, 35), t); t += step
    for k, nn in enumerate(['D2', 'A2', 'D3', 'A3']): place(buf, tri(n(nn), B * 0.9, 0.9), k * B)
    place(buf, pulse(n('A4'), roll, 0.125, 0.25, sweep=0.5), 0)  # a rising siren under the build
    # four stabs: a quick up-arpeggio each, the root climbing D, A, D, then the low D
    stabs = [['D5', 'E5', 'A5', 'D6'], ['A5', 'D6', 'E6', 'A6'], ['D6', 'E6', 'A6', 'D7'], ['D4', 'A4', 'D5', 'A5']]
    bass = ['D3', 'A2', 'D3', 'D2']
    for h, st, bn in zip(hits, stabs, bass):
        place(buf, pulse(arp(st, 0.03), 0.3, 0.25, 0.85, 7), h)
        place(buf, pulse(arp(st[1:] + [st[-1]], 0.03), 0.3, 0.5, 0.35, 7), h + 0.015)
        place(buf, tri(n(bn), 0.3, 1.0), h)
        place(buf, noise(0.12, 9000, 0.5, 25), h)
    buf[int(stop * SR):] = 0   # the stop-time: dead silence for a beat
    # the last chord: D and A held with vibrato, a trill on top, the triangle on D2, a long noise cymbal
    place(buf, pulse(arp(['D5', 'A5', 'D6'], 0.03), 1.3, 0.25, 0.8, 1.6, vib=6), final)
    place(buf, pulse([(n('A6') if k % 2 == 0 else n('D7'), 0.04) for k in range(14)] + [(n('D7'), 1)], 1.3, 0.125, 0.4, 2.2), final + 0.09)
    place(buf, tri(n('D2'), 1.1, 1.0), final)
    place(buf, noise(1.3, 22000, 0.45, 3.2), final)
    end = int((final + 1.4) * SR); buf = buf[:end]
    buf = echo(buf, 0.12, 0.2); buf[int(stop * SR):int(final * SR)] = 0
    return buf, final, stop

def master(x, db=-1.0):
    x = nes_out(x); return x / np.max(np.abs(x)) * 10 ** (db / 20)

def save(name, x):
    wavfile.write(os.path.join(OUT, name + '.wav'), SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))

if __name__ == '__main__':
    st = {'sip': sip(), 'gulp': gulp(), 'chug': chug(), 'goblin': goblin()}
    st = {k: master(v) for k, v in st.items()}
    jg, final_t, stop_t = jingle(); jg = master(jg)
    for k, v in st.items(): save(f'A_arena_8bit_stinger_{k}', v)
    save('A_arena_8bit_jingle', jg)
    sr, loop = wavfile.read(LOOP); loop = loop / 32768
    bar = 4 * B; reps = 4; db = lambda v: 10 ** (v / 20)
    total = reps * len(loop) / SR + len(jg) / SR + 0.3
    N = int(total * SR); bed = np.zeros(N); place(bed, np.tile(loop, reps + 2), 0)
    gain = np.ones(N); fx = np.zeros(N)
    def duck(t0, t1, dbv, rel=0.4):
        i0, i1 = int(t0 * SR), min(int(t1 * SR), N); g = db(-dbv); seg = np.ones(N); seg[i0:i1] = g
        a = int(0.02 * SR); seg[max(i0 - a, 0):i0] = np.linspace(1, g, min(a, i0))
        e = min(i1 + int(rel * SR), N); seg[i1:e] = np.linspace(g, 1, e - i1); np.minimum(gain, seg, out=gain)
    for barno, k in ((2, 'sip'), (6, 'gulp'), (10, 'chug'), (13, 'goblin')):
        t0 = barno * bar; place(fx, st[k], t0, db(-3)); duck(t0, t0 + len(st[k]) / SR * 0.6, 6)
    js = reps * 4 * bar; place(fx, jg, js, db(-2)); duck(js, total, 12, 0)
    cut = int((js + stop_t) * SR); bed[cut:] = 0
    demo = bed * gain * db(-5) + fx; demo = demo / np.max(np.abs(demo)) * db(-1)
    save('A_arena_8bit_DEMO', demo)
    print('jingle', round(len(jg) / SR, 2), 's; stinger lengths', {k: round(len(v) / SR, 2) for k, v in st.items()},
          'demo', round(len(demo) / SR, 1), 's')
