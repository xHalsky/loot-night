"""Her activities in stages (watching her H3, #480; docs/design/watch-her.md §4 and §7): one sound per stage, synthesised placeholders
for Paweł's sound pass (none is AI). Each through the wall like the rest of her ('wall' profile); the game's apartment bus muffles them
by the door. Loops carry make.py's LOOP_PAD; their lengths go in src/data/sounds.ts LOOP_SEC.

    python3 tools/sfx/make.py kettle_fill kettle_base ...   (or 'her stages': every cue registered here, see CUES_HERE)
"""
import numpy as np

CUES_HERE = []


def register(cue, write, M):
    D, SR, tt, secs, place = M.D, M.SR, M.tt, M.secs, M.place

    def c(name):
        def deco(fn):
            CUES_HERE.append(name)
            return cue(name)(fn)
        return deco

    def water(d, lo=500, hi=6000, wob=10):
        return D.bp(D.pink(d), lo, hi) * (1 + 0.25 * D.smooth_rand(d, wob, -1, 1))

    def loopw(name, x, L, X, rms=-21):
        write(name, D.rms_norm(D.make_loop(x, L, X), rms), 'wall', loop=L)

    # ---- the kettle (kitchen): the tap fills it, the base and the switch, three boils; the end: click, pour, stir
    @c('kettle_fill')
    def _kfill():
        D.seed(4100); L, X = 3.0, 0.3; d = L + X + 0.2; t = tt(d)
        x = water(d, 600, 7000) * 0.6
        ring = np.zeros(secs(d))
        for k in range(int(d * 9)):   # the kettle's cavity rings under the stream, its pitch rising as it fills
            f = 420 + 380 * (k / (d * 9)) + float(D.rng.uniform(-30, 30))
            place(ring, D.bubble(f, 0.18, cycles=10, rise=0.05), float(D.rng.uniform(0, d)))
        x = D.reverb(x + ring, 0.35, 0.22, 7000)
        loopw('kettle_fill', x, L, X)

    @c('kettle_base')
    def _kbase():
        D.seed(4110); d = 0.8; x = np.zeros(secs(d))
        place(x, D.lp(D.white(0.06), 900) * D.env_exp(0.06, 0.02) * 0.9 + D.osc(110, 0.06) * D.env_exp(0.06, 0.02) * 0.6, 0.02)   # set down
        sw = D.mix(D.click(0.02, 1500, 7000, 0.003) * 1.4, D.peak(D.click(0.04, 800, 4000, 0.004), 2100, 10) * 0.8)
        place(x, sw, 0.45)   # the switch
        write('kettle_base', D.reverb(x, 0.3, 0.2, 7000), 'wall')

    for k, (boil, name) in enumerate(((0.08, 'kettle_boil1'), (0.35, 'kettle_boil2'))):
        def _kb(boil=boil, name=name, k=k):
            D.seed(4120 + k); L, X = 4.0, 0.4; d = L + X + 0.2
            x = M.kettle_bed(d, boil) * (0.45 if boil < 0.2 else 0.8)
            if boil < 0.2: x = D.lp(x, 2500)   # a low hiss, no rolling yet
            loopw(name, D.reverb(x, 0.3, 0.2, 7000), L, X, -23 if boil < 0.2 else -21)
        c(name)(_kb)

    @c('kettle_pour')
    def _kpour():
        D.seed(4130); d = 1.3; t = tt(d)
        x = water(d, 700, 5000, 14) * np.interp(t, [0, 0.08, 1.0, 1.25, d], [0, 1, 1, 0, 0]) * 0.7
        for k in range(20):   # the mug's note rising as it fills
            place(x, D.bubble(500 + 30 * k, 0.2, cycles=8), 0.05 * k + 0.05)
        write('kettle_pour', D.reverb(x, 0.3, 0.2, 7000), 'wall')

    def stir(d, n, scrape, seed):
        D.seed(seed); x = np.zeros(secs(d))
        for k in range(n):   # the spoon on the mug's side
            place(x, M.bell(2600 + float(D.rng.uniform(-150, 150)), 0.25, 0.35), 0.1 + k * (d - 0.3) / n)
        if scrape:   # cocoa: the spoon scraping the powder at the bottom
            t = tt(d); x += D.bp(D.white(d), 1500, 5000) * (0.5 + 0.5 * np.sin(2 * np.pi * 2.2 * t)) ** 2 * 0.12
        return D.reverb(x, 0.3, 0.2, 8000)

    @c('stir_tea')
    def _stea(): write('stir_tea', stir(1.1, 4, False, 4140), 'wall')

    @c('stir_cocoa')
    def _scoc(): write('stir_cocoa', stir(2.0, 7, True, 4150), 'wall')

    # ---- the toilet (bathroom): the lock, then the flush (make.py's)
    @c('lock')
    def _lock():
        D.seed(4200); d = 0.35; x = np.zeros(secs(d))
        place(x, D.click(0.03, 1200, 6000, 0.004) * 1.2, 0.0); place(x, D.peak(D.click(0.05, 600, 3000, 0.006), 1400, 8) * 0.9, 0.08)
        write('lock', D.reverb(x, 0.35, 0.25, 7000), 'wall')

    # ---- the phone (bedroom): the ringtone, "hey!", her murmur, a laugh; the end: "okay... okay", then "bye, love you" (make.py's)
    @c('ring')
    def _ring():
        D.seed(4300); x = np.zeros(secs(1.6))
        for r in range(2):
            for k, n in enumerate(['E6', 'G6', 'C7', 'G6']):
                place(x, D.osc(M.note(n), 0.11, 'square') * D.env_exp(0.11, 0.06) * 0.25, r * 0.75 + k * 0.12)
        write('ring', D.reverb(D.lp(x, 3500), 0.3, 0.2), 'wall')

    def line(plan, contour, f0, seed):
        D.seed(seed); return D.reverb(M.her_line(plan, contour, f0=f0, breath=0.3), 0.3, 0.2, 6000)

    @c('her_hey')
    def _hey():
        x = line([(0.04, None, None, 0), (0.08, 'e', 'e', 0.5), (0.26, 'e', 'ei', 1.0)], [1.0, 1.2, 1.35, 1.25, 1.1], 245, 4310)
        place(x, D.bp(D.white(0.05), 1500, 6000) * D.env_exp(0.05, 0.02) * 0.3, 0.02)   # h
        write('her_hey', D.fade(x, 0.005, 0.05), 'wall')

    @c('her_murmur')
    def _murm():
        D.seed(4320); L, X = 6.0, 0.4
        x = M.babble(L + X + 0.2, speakers=((228, 1.0), (228, 1.0)), rate=(0.09, 0.18))   # her side of the call only (one voice twice)
        loopw('her_murmur', D.reverb(D.lp(x, 2600), 0.3, 0.2, 5000), L, X, -24)

    @c('her_laugh')
    def _laugh():
        D.seed(4330); d = 1.4
        x = M.laugh_person(d, 260, 0.05, 6, 5.0, 1.0)
        write('her_laugh', D.reverb(x, 0.3, 0.2, 6000), 'wall')

    @c('her_okay')
    def _okay():
        o = [(0.10, 'o', 'o', 0.8), (0.03, None, None, 0), (0.22, 'e', 'ei', 0.9)]
        x = np.zeros(secs(1.3))
        place(x, line(o, [1.0, 1.05, 0.95, 0.9], 232, 4340), 0.0)
        place(x, line(o, [1.0, 1.1, 1.15, 1.0], 236, 4341), 0.62)
        write('her_okay', D.fade(x, 0.005, 0.05), 'wall')

    # ---- the shower (bathroom): the pipes knock, water (make.py's shower), her humming over it, the water off and the curtain rings
    @c('pipes')
    def _pipes():
        D.seed(4400); d = 1.2; x = np.zeros(secs(d))
        for k, at in enumerate((0.0, 0.22, 0.38, 0.7)):
            place(x, D.mix(D.osc(70 + 15 * k, 0.12, 'tri') * D.env_exp(0.12, 0.03) * 0.8, D.lp(D.white(0.05), 600) * D.env_exp(0.05, 0.01) * 0.5), at)
        write('pipes', D.reverb(x, 0.5, 0.3, 4000), 'wall')

    @c('curtain')
    def _curtain():
        D.seed(4410); d = 1.4; t = tt(d); x = np.zeros(secs(d))
        sq = np.sin(2 * np.pi * np.cumsum(np.interp(tt(0.2), [0, 0.2], [900, 1300])) / SR) * D.env_lin(0.2, [(0, 0), (0.03, 1), (0.2, 0)])
        place(x, sq * 0.2, 0.0)   # the tap turned off
        for k in range(9):   # the rings along the rail
            place(x, M.bell(3200 + 120 * k, 0.12, 0.12), 0.45 + 0.05 * k)
        place(x, D.bp(D.white(0.5), 2000, 7000) * D.env_lin(0.5, [(0, 0), (0.1, 1), (0.5, 0)]) * 0.08, 0.45)
        write('curtain', D.reverb(x, 0.4, 0.3, 7000), 'wall')

    # ---- the bath (bathroom): the tap filling it, pitch rising; three songs (song 1 is make.py's bath; bath_b, bath_c: a name ending _<digit> would read as a variant of bath)
    @c('bath_fill')
    def _bfill():
        D.seed(4500); L, X = 4.0, 0.4; d = L + X + 0.2
        x = water(d, 300, 5000, 8) * 0.7
        for k in range(int(d * 6)):
            place(x, D.bubble(250 + 260 * k / (d * 6), 0.2, cycles=10, rise=0.04), float(D.rng.uniform(0, d)))
        loopw('bath_fill', D.reverb(x, 0.5, 0.3, 5000), L, X)

    for k, prog in enumerate(([['A3', 'C4', 'E4', 'G4'], ['F3', 'A3', 'C4', 'E4'], ['C4', 'E4', 'G4', 'B4'], ['G3', 'B3', 'D4', 'F4']],
                              [['E4', 'G4', 'B4', 'D5'], ['C4', 'E4', 'G4', 'B4'], ['A3', 'C4', 'E4', 'G4'], ['B3', 'D4', 'F#4', 'A4']])):
        name = ['bath_b', 'bath_c'][k]
        def _song(prog=prog, name=name, k=k):
            D.seed(4510 + k); L, X = 8.0, 0.4; d = L + X + 0.2; x = np.zeros(secs(d)); bar = 2.0
            for i in range(5):
                ch = prog[i % 4]
                place(x, D.fade(M.pad_chord([M.note(n) for n in ch], bar + 0.2, 0.55), 0.15, 0.3), i * bar)
                for b in range(4 if k == 0 else 2):
                    at = i * bar + b * bar / (4 if k == 0 else 2)
                    place(x, D.osc(np.interp(tt(0.18), [0, 0.18], [90, 45]), 0.18) * D.env_exp(0.18, 0.06, 0.003) * 0.5, at)
                for j in range(3 if k == 0 else 2):   # a little tune so the songs tell apart
                    place(x, M.bell(M.note(ch[(j + i) % 4]) * 2, 0.4, 0.16), i * bar + 0.5 + j * 0.5)
            loopw(name, D.reverb(D.lp(x, 1400), 0.5, 0.3, 5000), L, X)
        c(name)(_song)

    # ---- the sheet mask (bathroom): the packet tears, the tap (make.py's), quiet with a phone scroll's tick, the peel
    def tear(d, slow, seed):
        D.seed(seed); t = tt(d)
        x = D.bp(D.white(d), 1500, 8000) * (0.4 + 0.6 * (D.smooth_rand(d, 40 if not slow else 18, 0, 1) > 0.5))
        return D.reverb(x * np.interp(t, [0, 0.03, d * 0.8, d], [0, 1, 0.8, 0]) * (0.5 if slow else 0.8), 0.3, 0.2, 8000)

    @c('packet')
    def _packet(): write('packet', tear(0.45, False, 4600), 'wall')

    @c('peel')
    def _peel(): write('peel', tear(0.9, True, 4610), 'wall')

    @c('scroll')
    def _scroll():
        D.seed(4620); x = np.zeros(secs(0.3)); place(x, D.click(0.015, 2500, 7000, 0.002) * 0.5, 0.0); place(x, D.click(0.015, 2500, 7000, 0.002) * 0.3, 0.09)
        write('scroll', x, 'wall')

    # ---- reading in bed (the bedroom, #581): a page turned (three takes) and the book shutting, both from the CC0 recordings already here
    # (Kenney's cloth and leather: a soft swish and a flat thud), no synthesis but a page's crisp edge
    from aoj_sfx import rec
    def page(k):
        D.seed(4650 + k); x = np.zeros(secs(0.6)); d = 0.3 - 0.03 * k
        sw = rec(('cloth_1', 'cloth_2', 'cloth_1')[k], (5, 6, 7)[k], lo=1400, cut=d); sw = D.fade(sw, 0.05, 0.12); place(x, sw / np.max(np.abs(sw)) * 0.8, 0.0)
        cr = D.bp(D.white(0.16), 2500, 9000) * (D.smooth_rand(0.16, 90, 0, 1) > 0.55) * D.env_lin(0.16, [(0, 0), (0.05, 1), (0.16, 0)]); place(x, D.smooth_rand(0.16, 200, 0.7, 1)[:len(cr)] * cr * 0.25, d * 0.45)   # the paper's crackle as it bends
        return D.reverb(x, 0.3, 0.18, 8000)
    @c('page')
    def _page():
        for k in range(3): write(f'page_{k + 1}', page(k), 'wall')

    @c('bookshut')
    def _bookshut():
        x = np.zeros(secs(0.8)); a = page(2); place(x, a, 0.0, 0.5)
        th = rec('drop_leather', 3, 0.09, 0.03, lo=90, cut=0.35); place(x, th / np.max(np.abs(th)), 0.24)
        write('bookshut', D.reverb(x, 0.35, 0.22, 6000), 'wall')

    # ---- the routine at the mirror (bathroom): brush strokes, a jar lid, the hair tie
    @c('brush')
    def _brush():
        D.seed(4700); L, X = 3.0, 0.3; d = L + X + 0.2; t = tt(d); x = np.zeros(secs(d))
        for k in range(int(d / 0.55)):
            s = D.bp(D.white(0.4), 2000, 7000) * D.env_lin(0.4, [(0, 0), (0.05, 1), (0.4, 0)]) * 0.5
            place(x, s, k * 0.55 + float(D.rng.uniform(0, 0.05)))
        loopw('brush', D.reverb(x, 0.35, 0.25, 7000), L, X, -26)

    @c('jar')
    def _jar():
        D.seed(4710); x = np.zeros(secs(0.6))
        place(x, D.bp(D.white(0.18), 800, 4000) * D.env_lin(0.18, [(0, 0), (0.05, 1), (0.18, 0)]) * 0.4, 0.0)   # unscrewed
        place(x, D.peak(D.click(0.04, 900, 5000, 0.004), 2400, 9), 0.22)   # the lid set down
        write('jar', D.reverb(x, 0.35, 0.25, 7000), 'wall')

    @c('hairtie')
    def _tie():
        D.seed(4720); x = np.zeros(secs(0.4))
        place(x, D.mix(D.click(0.02, 900, 5000, 0.003) * 1.3, D.osc(230, 0.05) * D.env_exp(0.05, 0.01) * 0.5), 0.02)
        write('hairtie', D.reverb(x, 0.35, 0.25, 7000), 'wall')

    # ---- the TV (living room): the show's theme is make.py's credits; tense music for the climax, through the set's speaker
    @c('tv_tense')
    def _tense():
        D.seed(4800); L, X = 6.0, 0.4; d = L + X + 0.2; x = np.zeros(secs(d)); beat = 0.3
        for i in range(int(d / beat)):
            place(x, D.osc(55, beat * 0.8, 'saw') * D.env_exp(beat * 0.8, 0.1) * 0.35, i * beat)   # a pulse
            if i % 4 == 0: place(x, M.pad_chord([M.note('D3'), M.note('F3'), M.note('G#3')], beat * 4, 0.4), i * beat)   # a diminished stab
        x += D.bp(D.white(d), 3000, 7000) * (0.5 + 0.5 * D.smooth_rand(d, 3, 0, 1)) * 0.04   # strings' bow noise
        x = M.tv_speaker(x)
        loopw('tv_tense', D.reverb(x, 0.3, 0.18, 4000), L, X, -21)
