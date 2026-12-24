#!/usr/bin/env python3
"""The sounds after her caught picture (2026-12-24): the eye, the monitor off and on, the plug. Built from the repo's CC0 recordings (tools/sfx/kenney,
tools/sfx/vcsl); only the backlight's whine, the speakers' pop and the fans' air are made. The eye's hits sit on tuning.ts EYE: 0.02 open, 1.15 off, 1.55 landed.
  python3 tools/sfx/caught_sfx.py [out folder]"""
import os, subprocess, sys
import numpy as np
SR = 44100; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'src', 'assets', 'sfx')
def rec(p, rate=1.0):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(HERE, p), '-ac', '1', '-ar', str(int(SR / rate)), '-f', 'f32le', '-'], capture_output=True, check=True); return np.frombuffer(r.stdout, np.float32).astype(float)
def buf(s): return np.zeros(int(s * SR))
def put(b, x, at, g=1.0):
    i = int(at * SR); n = min(len(x), len(b) - i); b[i:i + n] += x[:n] * g
def lp(x, f):
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / np.sqrt(1 + (fr / f) ** 4), len(x))
def hp(x, f): return x - lp(x, f)
def norm(x, p=0.9): return x / (np.abs(x).max() + 1e-9) * p
rng = np.random.default_rng(7)
def air(s): return rng.standard_normal(int(s * SR))
def t(s): return np.arange(int(s * SR)) / SR
def save(n, x):
    x = norm(x); f = int(0.01 * SR); x[-f:] *= np.linspace(1, 0, f)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '128k', os.path.join(OUT, n + '.mp3')], input=x.astype(np.float32).tobytes(), check=True); print(n, round(len(x) / SR, 2))
drum, brake, slap, cajon = rec('vcsl/bassdrum_0.flac'), rec('vcsl/brake_0.flac'), rec('vcsl/slapstick_0.flac'), rec('vcsl/cajon_0.flac')
click, latch = rec('kenney/metal_click.ogg'), rec('kenney/metal_latch.ogg')
# caught: a drum and an iron plate as the eye opens, air as it flies, a stamp in the slot (Paweł's pick over three others, 2026-12-24)
b = buf(2.1); put(b, norm(drum), 0.02, 0.9); put(b, norm(slap), 0.02, 0.5); put(b, norm(rec('vcsl/brake_1.flac', 0.7)), 0.03, 0.45)
w = air(0.42); w = hp(lp(w, 2600), 500) * np.sin(np.linspace(0, np.pi, len(w))) ** 2 * np.linspace(0.4, 1.3, len(w)); put(b, norm(w), 1.14, 0.32)
put(b, norm(rec('kenney/impact_plate_light_001.ogg')), 1.55, 0.7); put(b, norm(cajon), 1.55, 0.7); put(b, norm(click), 1.56, 0.4); save('cg_caught', b)
# let off: a soft breath out and two warm wooden notes, falling into place
b = buf(1.5)
for at, r, g in ((0.03, 1.0, 0.35), (0.62, 1.5, 0.6), (0.76, 2.0, 0.6)): put(b, norm(lp(rec('kenney/impact_wood_heavy_000.ogg', r), 1800)), at, g)
for at, f in ((0.62, 523.25), (0.76, 783.99)): x = t(0.6); put(b, np.sin(2 * np.pi * f * x) * np.exp(-x * 6) + 0.25 * np.sin(4 * np.pi * f * x) * np.exp(-x * 11), at, 0.4)
save('cg_letoff', b)
b = buf(0.6); put(b, norm(lp(click, 5000)), 0.3, 0.5); x = t(0.25); put(b, np.sin(2 * np.pi * 659.25 * x) * np.exp(-x * 14), 0.33, 0.35); save('cg_safe', b)
# the monitor: her finger on the button, the relay, the backlight's whine dying, its glass ticking as it cools
b = buf(2.6); put(b, norm(click), 0.0, 0.9); put(b, norm(rec('kenney/metal_latch.ogg', 1.3)), 0.075, 0.55); put(b, norm(lp(drum, 160)), 0.08, 0.5)
x = t(0.5); put(b, np.sin(2 * np.pi * np.cumsum(9000 * np.exp(-x * 7) + 60) / SR) * np.exp(-x * 9), 0.08, 0.10)
for at in (0.9, 1.25, 1.95): put(b, norm(hp(rec('kenney/impact_glass_light_000.ogg', 1.9), 2500)), at, 0.05)
save('cg_monoff', b)
b = buf(0.7); put(b, norm(click), 0.0, 0.7); put(b, norm(latch), 0.12, 0.4); x = t(0.4); put(b, np.sin(2 * np.pi * np.cumsum(60 + 8000 * (1 - np.exp(-x * 9))) / SR) * np.exp(-x * 9), 0.12, 0.05); save('cg_monon', b)
# the plug: ripped out of the wall, a spark, the speakers' pop, the cord on the floor, the fans running down
b = buf(3.4); put(b, norm(slap), 0.0, 0.7); put(b, norm(rec('kenney/impact_punch_heavy_000.ogg')), 0.0, 0.9); put(b, norm(drum), 0.02, 1.0)
x = air(0.09) * np.exp(-t(0.09) * 40); put(b, norm(hp(x, 3000)), 0.01, 0.6); x = t(0.12); put(b, np.sin(2 * np.pi * 70 * x) * np.exp(-x * 30), 0.05, 1.0)
n = int(2.3 * SR); k = np.linspace(0, 1, n); sp = np.exp(-k * 3.2); fan = lp(air(2.3)[:n], 900); hum = np.sin(2 * np.pi * np.cumsum(118 * sp + 18) / SR) + 0.6 * np.sin(2 * np.pi * np.cumsum(236 * sp + 30) / SR) + 0.35 * np.sin(2 * np.pi * np.cumsum(708 * sp + 40) / SR)
put(b, (norm(fan) * 0.30 + hum * 0.13) * (1 - k) ** 1.6, 0.05, 1.0)
for at, f in ((0.42, 'kenney/impact_soft_heavy_000.ogg'), (0.55, 'kenney/drop_leather.ogg')): put(b, norm(rec(f)), at, 0.22)
save('cg_plug', b)

# she bursts in, as her picture lands (recordings only): the handle gives, the door hits the wall, bounces, its handle rattles, and it creaks back
def trim(x, th=0.05): a = np.abs(x); return x[max(0, np.argmax(a > th * a.max()) - 30):]
def K(n, r=1.0, th=0.05): return norm(trim(rec(f'kenney/{n}.ogg', r), th))
def V(n, r=1.0): return norm(trim(rec(f'vcsl/{n}.flac', r)))
def hit(n, r, th, s=0.13): x = K(n, r, th)[:int(s * SR)].copy(); m = int(0.07 * SR); x[-m:] *= np.linspace(1, 0, m) ** 2; return x   # only the blow out of a longer recording
def room(x, t60=0.45, wet=0.2):   # the hallway round it
    n = int(t60 * SR); ir = np.random.default_rng(3).standard_normal(n) * np.exp(-np.arange(n) / SR * 6.9 / t60); ir = lp(hp(ir, 250), 4200); ir[:int(0.006 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum())
    N = len(x) + n; return x + wet * np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[:len(x)]
def finish(b, s): b = np.tanh(norm(room(b[:int(s * SR)]), 2.4)); n = int(0.35 * SR); b[-n:] *= np.linspace(1, 0, n) ** 1.5; return b
b = buf(3); put(b, K('metal_latch', 0.85), 0, 0.45); put(b, K('door_open_1', 1.1, 0.35), 0, 0.6); put(b, V('cajon_0', 0.9), 0, 0.45)
W = 0.075   # the wall
for x, g in ((K('door_close_4', 0.72, 0.3), 0.8), (K('impact_wood_heavy_000', 0.9), 0.45), (V('cajon_1', 0.6), 0.6), (V('logdrum', 0.55), 0.18), (hp(V('slapstick_1', 0.7), 500), 0.8), (hit('door_close_1', 0.8, 0.4), 0.75),
             (V('woodblock_ff', 0.5), 0.35), (K('impact_punch_heavy_000', 0.9), 0.5), (V('bassdrum_fff', 0.95), 0.35)): put(b, x, W, g)
put(b, hit('door_close_3', 0.72, 0.6), W + 0.006, 0.6)
for at, a, r in ((0.235, 0.30, 1.12), (0.345, 0.17, 1.2), (0.425, 0.09, 1.3)): put(b, K('door_close_4', 0.95 * r, 0.3), at, a); put(b, V('cajon_2', 0.85 * r), at, a * 0.7); put(b, K('metal_latch', 1.1 * r), at + 0.012, a * 0.5)
x = K('creak_2', 0.62); put(b, x * np.linspace(0.6, 1, len(x)), 0.62, 0.2); save('cg_burst', finish(b, 1.9))
# her picture with no door in it: he goes back to the game while she stands there, or she holds up the cables
x = V('brake_1', 0.62); b = buf(2.2)
for x, g in ((V('bassdrum_fff'), 0.6), (V('cajon_1', 0.6), 0.5), (hp(V('slapstick_1', 0.8), 500), 0.8), (hp(x * np.exp(-np.arange(len(x)) / SR * 3), 250), 0.6), (V('tenor', 0.8), 0.5)): put(b, x, 0, g)
save('cg_turn', finish(b, 1.2))
