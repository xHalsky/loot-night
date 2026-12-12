"""Goblin Fuel break music: three variants (A Arena, B Lobby, C Boss Hall).
Each: a seamless loop, four tier stingers (SIP, GULP, CHUG, GOBLIN), a final jingle, and a demo.
D minor. Stingers and jingle are non-melodic: pitched hits only on D and A.
Everything synthesised (numpy/scipy), no samples. Placeholders for Pawel's own music."""
import numpy as np, sys, os
from scipy.signal import butter, sosfilt, lfilter
from scipy.io import wavfile

SR = 44100
rng = np.random.default_rng(7)
OUT = sys.argv[1] if len(sys.argv) > 1 else "out"
os.makedirs(OUT, exist_ok=True)

def m2f(m): return 440.0 * 2 ** ((m - 69) / 12)
D2, A2, D3, A3, D4, A4, D1 = m2f(38), m2f(45), m2f(50), m2f(57), m2f(62), m2f(69), m2f(26)

def t_(d): return np.arange(int(d * SR)) / SR
def lp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), 'low', output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f / (SR / 2), 'high', output='sos'), x)
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo / (SR / 2), hi / (SR / 2)], 'band', output='sos'), x)
def noise(d): return rng.standard_normal(int(d * SR))

def place(buf, sig, t, g=1.0):
    i = int(round(t * SR))
    if i >= len(buf): return
    n = min(len(sig), len(buf) - i)
    buf[i:i + n] += g * sig[:n]

def reverb(x, size=1.0, wet=0.3, damp=4000):
    combs = [1557, 1617, 1491, 1422, 1277, 1356, 1188, 1116]
    y = np.zeros_like(x)
    for c in combs:
        D = int(c * size); a = np.zeros(D + 1); a[0] = 1; a[-1] = -0.84
        y += lfilter([1], a, x)
    for ap in [225, 556, 441, 341]:
        D = ap; b = np.zeros(D + 1); b[0] = -0.5; b[-1] = 1; a = np.zeros(D + 1); a[0] = 1; a[-1] = -0.5
        y = lfilter(b, a, y)
    y = lp(y, damp) / len(combs)
    return x * (1 - wet) + y * wet * 3

# ---------- voices ----------
def kick(d=0.45, f0=160, f1=45, punch=1.0, drive=1.0):
    t = t_(d); f = f1 + (f0 - f1) * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * (6 / d))
    s[:200] += punch * 0.5 * rng.standard_normal(200) * np.linspace(1, 0, 200)
    return np.tanh(s * drive) / np.tanh(drive)

def snare(d=0.25, tone=185, gate=None, bright=1.0):
    t = t_(d); n = bp(noise(d), 1200, 9000) * np.exp(-t * 18)
    s = 0.6 * n * bright + 0.5 * np.sin(2 * np.pi * tone * t) * np.exp(-t * 30)
    if gate: s *= (t < gate)
    return s

def rim(d=0.08):
    t = t_(d); return (bp(noise(d), 1500, 5000) * 0.5 + np.sin(2 * np.pi * 820 * t)) * np.exp(-t * 70) * 0.6

def hat(d=0.05, open_=False):
    d = 0.3 if open_ else d; t = t_(d)
    return hp(noise(d), 7000, 4) * np.exp(-t * (9 if open_ else 80))

def crash(d=2.2):
    t = t_(d); s = hp(noise(d), 3500, 2) * np.exp(-t * 2.2)
    m = np.sin(2 * np.pi * 523 * t + 6 * np.sin(2 * np.pi * 1847 * t)) * np.exp(-t * 3) * 0.2
    return s * 0.7 + m

def fm(f, d, ratio=1.0, index=2.0, idecay=6.0, adecay=3.0, attack=0.003):
    t = t_(d); I = index * np.exp(-t * idecay)
    s = np.sin(2 * np.pi * f * t + I * np.sin(2 * np.pi * f * ratio * t))
    e = np.minimum(1, t / attack) * np.exp(-t * adecay)
    return s * e

def square(f, d, duty=0.5, decay=8.0):
    t = t_(d); s = np.where((t * f) % 1 < duty, 1.0, -1.0)
    return lp(s, 6000) * np.exp(-t * decay) * np.minimum(1, t / 0.002)

def saw(f, d):
    t = t_(d); return 2 * ((t * f) % 1) - 1

def hit(f, d=0.7, noise_amt=0.5, drop=1.6, decay=5.0, fmidx=1.2, drive=1.0):
    """Pitched percussion (a tuned tom/FM hit) on one pitch. Non-melodic: only D and A are used."""
    t = t_(d); ff = f * (1 + (drop - 1) * np.exp(-t * 40))
    ph = 2 * np.pi * np.cumsum(ff) / SR
    s = np.sin(ph + fmidx * np.exp(-t * 12) * np.sin(2 * ph))
    s = s * np.exp(-t * decay)
    nz = bp(noise(d), 800, 6000) * np.exp(-t * 35) * noise_amt
    return np.tanh((s + nz) * drive) / max(np.tanh(drive), 1e-6)

def crowd(d, peak_at, level=1.0, bright=1.0):
    """Noise-only crowd roar: many band-limited voices with slow random wobble, swelling to peak_at."""
    t = t_(d); out = np.zeros(len(t))
    for k in range(10):
        lo = rng.uniform(300, 900); hi = lo * rng.uniform(1.6, 3.2) * bright
        v = bp(noise(d), lo, min(hi, 9000))
        rate = rng.uniform(3, 9); ph = rng.uniform(0, 6.28)
        v *= 0.6 + 0.4 * np.sin(2 * np.pi * rate * t + ph)
        out += v
    for fc in (700, 1150):  # a vowel-ish colour ("aaah"), still noise
        out += 0.6 * bp(noise(d), fc * 0.85, fc * 1.15)
    env = np.where(t < peak_at, (t / peak_at) ** 2, np.exp(-(t - peak_at) * 5))
    return out / 10 * env * level

def footsteps(n, gap):  # stand-in for her footsteps, only to show the duck in the demo
    out = np.zeros(int((n * gap + 0.5) * SR))
    for k in range(n):
        tt = t_(0.18); s = lp(noise(0.18), 300) * np.exp(-tt * 25) * 3 + np.sin(2 * np.pi * 70 * tt) * np.exp(-tt * 30)
        place(out, s, k * gap)
    return out

# ---------- variants ----------
class V:
    pass

def chord_tones(name):
    return {
        'Dm':  [50, 53, 57, 62], 'Bb': [46, 50, 53, 58], 'C': [48, 52, 55, 60], 'A': [45, 49, 52, 57],
        'Dm9': [50, 53, 57, 60, 64], 'Bbmaj7': [46, 50, 53, 57], 'Gm9': [43, 46, 50, 53, 57],
        'A7sus4': [45, 50, 52, 55], 'A7': [45, 49, 52, 55], 'Eb': [51, 55, 58, 63],
    }[name]

def loop_A():
    bpm = 140; b = 60 / bpm; bars = 4; L = bars * 4 * b
    buf = {k: np.zeros(int((L + 3) * SR)) for k in ('drums', 'bass', 'arp', 'pluck')}
    prog = ['Dm', 'Bb', 'C', 'A']
    for bar in range(bars):
        root = chord_tones(prog[bar])[0] - 12
        tones = chord_tones(prog[bar])
        for beat in range(4):
            t0 = (bar * 4 + beat) * b
            place(buf['drums'], kick(0.4, 170, 48, 1.0, 1.6), t0, 1.0)
            if beat in (1, 3): place(buf['drums'], snare(0.22, 190, gate=0.16, bright=1.2), t0, 0.8)
            for s16 in range(4):
                place(buf['drums'], hat(open_=(s16 == 2)), t0 + s16 * b / 4, 0.22 if s16 != 2 else 0.18)
            for e in range(2):  # octave-pumping square bass in 8ths
                place(buf['bass'], square(m2f(root + 12 * e), b / 2 * 0.95, 0.5, 4), t0 + e * b / 2, 0.35)
            for s16 in range(4):  # 16th arpeggio, chord tones up
                n = tones[(beat * 4 + s16) % len(tones)] + 12
                place(buf['arp'], square(m2f(n), b / 4 * 0.9, 0.25, 14), t0 + s16 * b / 4, 0.12)
            place(buf['pluck'], fm(m2f(tones[1] + 12), 0.2, 2, 3, 20, 14) + fm(m2f(tones[2] + 12), 0.2, 2, 3, 20, 14),
                  t0 + b / 2, 0.16)
    # sidechain pump on the tonal parts
    n = len(buf['bass']); tt = np.arange(n) / SR
    pump = 1 - 0.55 * np.exp(-((tt % b)) * 14)
    for k in ('bass', 'arp', 'pluck'): buf[k] *= pump
    mix = buf['drums'] + buf['bass'] + buf['arp'] + reverb(buf['pluck'], 0.8, 0.35)
    return bpm, L, mix

def loop_B():
    bpm = 100; b = 60 / bpm; bars = 4; L = bars * 4 * b; sw = 0.62  # swung 8ths
    buf = {k: np.zeros(int((L + 3) * SR)) for k in ('drums', 'bass', 'keys')}
    prog = ['Dm9', 'Bbmaj7', 'Gm9', 'A7sus4']
    for bar in range(bars):
        tones = chord_tones(prog[bar]); root = tones[0] - 12
        if prog[bar] == 'A7sus4': root = 45 - 12
        bt = bar * 4 * b
        for kb in (0, 1.5 * 1, 2.62):  # boom-bap kick
            place(buf['drums'], kick(0.4, 120, 50, 0.4, 1.0), bt + kb * b, 0.85)
        for sb in (1, 3): place(buf['drums'], snare(0.2, 200, bright=0.6), bt + sb * b, 0.5)
        place(buf['drums'], rim(), bt + 3.62 * b, 0.25)
        for beat in range(4):
            for e, off in enumerate((0, sw)):
                place(buf['drums'], hat(0.04), bt + (beat + off) * b, 0.12 if e == 0 else 0.08)
        # soft FM bass: root on 1, fifth-ish pickup
        place(buf['bass'], fm(m2f(root), 1.3 * b, 1, 0.8, 3, 1.4, 0.01), bt, 0.5)
        place(buf['bass'], fm(m2f(root), 0.6 * b, 1, 0.8, 3, 2.5, 0.01), bt + 2.62 * b, 0.4)
        # FM electric piano: chord on 1 and a swung push
        for when, g in ((0, 0.09), (1.62, 0.06), (3.0, 0.05)):
            for n in tones[1:]:
                place(buf['keys'], fm(m2f(n), 1.6 * b, 1, 1.6, 5, 1.6, 0.004), bt + when * b, g)
                place(buf['keys'], fm(m2f(n), 0.2, 14, 1, 30, 25), bt + when * b, 0.15 * g)
        if prog[bar] == 'A7sus4':  # resolve sus to A7 on beat 3 (harmony, not a melody)
            for n in chord_tones('A7')[1:]:
                place(buf['keys'], fm(m2f(n), b, 1, 1.6, 5, 1.6, 0.004), bt + 2 * b, 0.07)
    hiss = lp(hp(noise(L + 3), 4000), 9000) * 0.004
    mix = lp(buf['drums'], 9000) + buf['bass'] + reverb(buf['keys'], 0.9, 0.3) + hiss
    return bpm, L, mix

def loop_C():
    bpm = 120; b = 60 / bpm; bars = 4; L = bars * 4 * b
    buf = {k: np.zeros(int((L + 4) * SR)) for k in ('drums', 'bass', 'pad', 'bell')}
    prog = [50, 50, 51, 49]  # pad roots: D, D, Eb (Phrygian, as Age of Judgment), C# (A7's 3rd as the pull back)
    pads = [[50, 53, 57], [50, 53, 57], [51, 55, 58], [49, 52, 57]]
    for bar in range(bars):
        bt = bar * 4 * b
        place(buf['drums'], kick(0.7, 120, 38, 0.8, 2.5), bt, 1.0)
        place(buf['drums'], kick(0.7, 120, 38, 0.8, 2.5), bt + 2.5 * b, 0.8)
        place(buf['drums'], snare(0.45, 160, bright=0.9), bt + 2 * b, 0.75)
        for beat in range(4):
            place(buf['drums'], hat(0.06), bt + beat * b + b / 2, 0.1)
        # distorted FM bass drone on D (moves to Eb on bar 3, C# under bar 4)
        bn = prog[bar] - 24
        for h in range(2):
            s = fm(m2f(bn), 2 * b, 1, 3.0, 1.5, 0.4, 0.01)
            r = int(0.04 * SR); s[-r:] *= np.linspace(1, 0, r)
            place(buf['bass'], lp(np.tanh(s * 3), 900), bt + h * 2 * b, 0.35)
        # low choir-ish pad: detuned saws, filtered
        d = 4 * b; seg = np.zeros(int(d * SR))
        for n in pads[bar]:
            for det in (-0.12, 0, 0.11):
                seg += saw(m2f(n - 12 + det), d)
        tt = t_(d); env = np.minimum(1, tt / 0.4) * np.minimum(1, (d - tt) / 0.3)
        place(buf['pad'], lp(seg, 900, 2) * env * 0.05, bt)
        if bar % 2 == 1:  # bell on D every second bar
            place(buf['bell'], fm(D4, 3.5, 3.5, 4, 1.2, 1.1, 0.002) + 0.5 * fm(D3, 3.5, 3.5, 3, 1.5, 1.0), bt, 0.18)
    mix = buf['drums'] + buf['bass'] + reverb(buf['pad'], 1.2, 0.4, 2500) + reverb(buf['bell'], 1.4, 0.55, 3500)
    return bpm, L, mix

def seamless(mix, L):
    n = int(L * SR); out = mix[:n].copy(); tail = mix[n:]
    out[:len(tail)] += tail[:n]
    return out

# ---------- stingers (non-melodic: hits on D and A only) ----------
def stingers(style, bpm):
    b = 60 / bpm; s16 = b / 4
    P = {
        'A': dict(noise=0.7, drop=1.8, decay=5, drive=1.8, rev=0.25, crowd=1.0, roar_peak=1.0, roar_len=1.6, snr=True),
        'B': dict(noise=0.2, drop=1.25, decay=6, drive=1.0, rev=0.3, crowd=0.45, roar_peak=0.5, roar_len=0.9, snr=False),
        'C': dict(noise=0.4, drop=1.5, decay=2.5, drive=2.5, rev=0.5, crowd=0.7, roar_peak=0.8, roar_len=1.6, snr=True),
    }[style]
    def H(f, d=0.8): return hit(f, d, P['noise'], P['drop'], P['decay'], 1.2, P['drive'])
    def body(t, f, buf, g=1.0, k=True):
        place(buf, H(f), t, g)
        if k: place(buf, kick(0.5 if style != 'C' else 0.9, 150, 40, 0.8, 2.0 if style == 'C' else 1.5), t, 0.8 * g)
        if P['snr']: place(buf, snare(0.3, 190, gate=0.18 if style == 'A' else None), t, 0.45 * g)
        else: place(buf, rim(), t, 0.4 * g)
    out = {}
    # SIP: one hit
    buf = np.zeros(int(1.5 * SR)); body(0, D3, buf); out['sip'] = buf
    # GULP: two hits, D then A
    buf = np.zeros(int(1.8 * SR)); body(0, D3, buf); body(2 * s16, A3, buf, 1.0, False); out['gulp'] = buf
    # CHUG: four hits rising by octaves/fifths, D A D A
    buf = np.zeros(int(2.4 * SR))
    for i, f in enumerate((D3, A3, D4, A4)): body(i * s16, f, buf, 0.8 + 0.07 * i, i in (0, 3))
    out['chug'] = buf
    # GOBLIN: a roll, then a crash and the crowd
    buf = np.zeros(int(3.6 * SR)); seq = (D2, D3, A3, D3, A3, D4)
    for i, f in enumerate(seq): body(i * s16 * (1 if style != 'C' else 1.5), f, buf, 0.75 + 0.05 * i, i in (0, 5))
    tl = len(seq) * s16 * (1 if style != 'C' else 1.5)
    place(buf, kick(0.9, 150, 36, 1, 2), tl, 1.0); place(buf, H(D2, 1.4), tl, 1.0); place(buf, crash(), tl, 0.5)
    place(buf, crowd(P['roar_len'] + 0.4, P['roar_peak'] * 0.35, P['crowd']), tl - 0.1, 1.0)
    if style == 'C': place(buf, fm(D4, 3.0, 3.5, 4, 1.2, 1.2, 0.002), tl, 0.35)
    out['goblin'] = buf
    for k in out: out[k] = reverb(out[k], 1.0, P['rev'])
    return out

def jingle(style, bpm):
    b = 60 / bpm
    cfg = {  # roll beats, hit spacing (beats), stop-time (beats), final ring (s)
        'A': dict(roll=4, gap=1.0, stop=1.0, ring=0.9, crowd=1.0, bright=1.0),
        'B': dict(roll=2, gap=0.5, stop=1.5, ring=0.9, crowd=0.45, bright=0.8),
        'C': dict(roll=2, gap=1.0, stop=2.0, ring=1.6, crowd=0.7, bright=0.9),
    }[style]
    st = {'A': (0.7, 1.8, 5, 1.8), 'B': (0.2, 1.25, 6, 1.0), 'C': (0.4, 1.5, 2.5, 2.5)}[style]
    def H(f, d=0.9): return hit(f, d, st[0], st[1], st[2], 1.2, st[3])
    R = cfg['roll'] * b; hits_t = [R + i * cfg['gap'] * b for i in range(4)]
    stop_t = hits_t[-1] + cfg['gap'] * b; final_t = stop_t + cfg['stop'] * b
    total = final_t + cfg['ring'] + 1.5
    music = np.zeros(int(total * SR))
    # roll: density climbs (8ths, 16ths, 32nds), crescendo, kick on each downbeat
    t = 0.0
    while t < R - 1e-6:
        frac = t / R; step = b / 2 if frac < 0.25 else (b / 4 if frac < 0.7 else b / 8)
        snr = snare(0.15, 190, bright=1.0) if style != 'B' else snare(0.12, 210, bright=0.5)
        place(music, snr, t, 0.25 + 0.5 * frac)
        t += step
    for k in range(int(cfg['roll'])): place(music, kick(0.4, 150, 45, 0.6, 1.4), k * b, 0.7)
    # four hits: D, A, D, low D
    for i, (tt, f) in enumerate(zip(hits_t, (D3, A3, D4, D2))):
        place(music, H(f), tt, 0.9)
        place(music, kick(0.5 if style != 'C' else 0.9, 150, 40, 0.8, 2.0), tt, 0.85)
        if style != 'B': place(music, snare(0.25, 190, gate=0.18 if style == 'A' else None), tt, 0.4)
        else: place(music, rim(), tt, 0.4)
    place(music, crash(1.6), hits_t[-1], 0.4)
    # crowd swell peaking on the fourth hit, cut hard for the stop-time
    cr_start = hits_t[0] - (0.6 if style != 'B' else 0.2)
    music = reverb(music, 1.0, {'A': 0.25, 'B': 0.3, 'C': 0.45}[style])
    cut = int(stop_t * SR)  # hard stop: the whole bar goes silent (gate the reverb too)
    fade = int(0.02 * SR)
    music[cut:cut + fade] *= np.linspace(1, 0, fade); music[cut + fade:] = 0
    cr = crowd(hits_t[-1] - cr_start + 0.1, hits_t[-1] - cr_start, cfg['crowd'], cfg['bright'])
    crb = np.zeros_like(music); place(crb, cr, cr_start); crb[cut:] = 0
    crb[cut - fade:cut] *= np.linspace(1, 0, fade)
    music += crb
    # final low D, rings out
    fin = np.zeros_like(music)
    place(fin, hit(D2, cfg['ring'] + 1.0, st[0], st[1], 1.8, 1.2, st[3]), final_t, 1.0)
    place(fin, kick(1.0, 140, 36, 1.0, 2.0), final_t, 1.0)
    place(fin, crash(2.0), final_t, 0.35)
    if style == 'C': place(fin, fm(D4, 3.0, 3.5, 4, 1.2, 1.0, 0.002) + 0.6 * fm(D3, 3.0, 3.5, 3, 1.5, 1.0), final_t, 0.4)
    music += reverb(fin, 1.2, 0.35)
    end = int((final_t + cfg['ring'] + 0.6) * SR)
    music = music[:end]; music[-int(0.3 * SR):] *= np.linspace(1, 0, int(0.3 * SR))
    return music, final_t, stop_t

def master(x, peak_db=-1.0):
    x = np.tanh(x / (np.max(np.abs(x)) + 1e-9) * 1.4)
    return x / np.max(np.abs(x)) * 10 ** (peak_db / 20)

def save(name, x):
    wavfile.write(os.path.join(OUT, name + '.wav'), SR, (np.clip(x, -1, 1) * 32767).astype(np.int16))

def db(x): return 10 ** (x / 20)

if __name__ == '__main__':
    report = []
    for style, fn, label in (('A', loop_A, 'arena'), ('B', loop_B, 'lobby'), ('C', loop_C, 'bosshall')):
        bpm, L, mix = fn()
        loop = master(seamless(mix, L), -3.0)
        st = {k: master(v, -1.0) for k, v in stingers(style, bpm).items()}
        jg, final_t, stop_t = jingle(style, bpm); jg = master(jg, -1.0)
        save(f'{style}_{label}_loop', loop)
        for k, v in st.items(): save(f'{style}_{label}_stinger_{k}', v)
        save(f'{style}_{label}_jingle', jg)
        # demo: 4 loops, stingers on bars 3, 7, 11, 14 (loop ducks 6 dB under each),
        # footsteps stand-in on bar 9 (loop ducks 12 dB), then the jingle (loop ducks 12 dB, fades 0.5 s after the last hit)
        b = 60 / bpm; bar = 4 * b; reps = 4
        bed = np.tile(loop, reps); total = len(bed) / SR + len(jg) / SR + 0.5
        demo = np.zeros(int(total * SR)); gain = np.ones(len(demo))
        def duck(t0, t1, dbv, rel=0.5):
            i0, i1 = int(t0 * SR), int(t1 * SR); g = db(-dbv)
            a = int(0.03 * SR); r = int(rel * SR)
            seg = np.ones(len(gain)); seg[i0:i1] = g
            seg[max(i0 - a, 0):i0] = np.linspace(1, g, min(a, i0))
            e = min(i1 + r, len(seg)); seg[i1:e] = np.linspace(g, 1, e - i1)
            np.minimum(gain, seg, out=gain)
        bedfull = np.zeros(len(demo)); bedfull[:len(bed)] = bed
        jstart = reps * 4 * bar - 0.0
        # the loop keeps going under the jingle, then fades
        extra = np.tile(loop, 2); place(bedfull, extra, jstart)
        fx = np.zeros(len(demo))
        for barno, k in ((2, 'sip'), (6, 'gulp'), (10, 'chug'), (13, 'goblin')):
            t0 = barno * bar; place(fx, st[k], t0, db(-2)); duck(t0, t0 + len(st[k]) / SR * 0.6, 6, 0.4)
        fs = footsteps(6, 0.55); t0 = 8 * bar + b; place(fx, fs, t0, db(-4)); duck(t0, t0 + len(fs) / SR - 0.3, 12, 0.5)
        place(fx, jg, jstart, db(-1)); duck(jstart, len(demo) / SR, 12, 0.0)
        fo = int((jstart + stop_t) * SR); n5 = int(0.02 * SR)
        fade = np.ones(len(demo)); fade[fo:fo + n5] = np.linspace(1, 0, n5); fade[fo + n5:] = 0
        demo = bedfull * gain * fade * db(-4) + fx
        demo = demo / np.max(np.abs(demo)) * db(-1)
        save(f'{style}_{label}_DEMO', demo)
        report.append(f'{style} {label}: {bpm} bpm, loop {L:.2f} s, jingle {len(jg)/SR:.2f} s, '
                      + ', '.join(f'{k} {len(v)/SR:.2f} s' for k, v in st.items())
                      + f', demo {len(demo)/SR:.1f} s')
    print('\n'.join(report))
