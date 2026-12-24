"""The song for "Wibbo Band". Each player's loop comes from the same step pattern the picture uses. 120 bpm; turbo plays the same loops twice as fast and higher."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; mus = np.zeros(N); fx = np.zeros(N); BD = ep["band"]; ALL, HUSH, PRESS, CR = ep["all"], ep["hush"], ep["press"], ep["crash"]
def saw(f, d): t = tt(d); return 2 * ((f * t) % 1) - 1
def big_kick(): t = tt(.34); return np.sin(2 * np.pi * (48 * t + 9 * (1 - np.exp(-t * 30)))) * np.exp(-t * 9) + .25 * filt(noise(.34), 2500, "low") * np.exp(-t * 90)
def big_clap():
    t = tt(.24); o = np.zeros(len(t)); n = filt(noise(.24), [900, 5200], "band")
    for d in (0, .011, .022): i = int(d * SR); o[i:] += n[:len(t) - i] * np.exp(-t[:len(t) - i] * 95)
    return o + n * np.exp(-np.maximum(0, t - .03) * 24) * (t > .03) * .8
def dum(m, d=.24): f = hz(m); t = tt(d); s = filt(saw(f, d), 520, "low") * .8 + np.sin(2 * np.pi * f * t); return s * np.clip(t / .006, 0, 1) * np.clip((d - t) / .05, 0, 1) * np.exp(-t * 3.2)
def ding(m): t = tt(1.0); f = hz(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 4.5) + .45 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 9) + .2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 18))
def la(m, d=.36):   # a small sung "la": a buzzy voice source through three vowel filters, with a soft L at the start
    t = tt(d); f = hz(m) * (1 + .012 * np.sin(2 * np.pi * 5.8 * t) * np.clip((t - .10) / .1, 0, 1)) * (1 - .05 * np.exp(-t * 40)); ph = np.cumsum(f) / SR; src = (2 * (ph % 1) - 1); src = src + .5 * (2 * ((ph * 1.004) % 1) - 1)
    v = filt(src, [650, 1050], "band") * 1.0 + filt(src, [1150, 1650], "band") * .7 + filt(src, [2700, 3500], "band") * .28 + .25 * filt(src, 500, "low"); L = filt(src, [250, 450], "band"); k = np.clip((t - .02) / .035, 0, 1)
    return (v * k + L * (1 - k) * .8) * np.clip(t / .012, 0, 1) * np.clip((d - t) / .09, 0, 1)
vz = np.load(f"{W}/voice.npz"); other = [vz[k] for k in vz.files if vz[k].ndim == 1 and len(vz[k]) > SR and k != "lips"]; b5 = B["b5"]; qs = max((o[int((b5["t0"] - .01) * SR):int((b5["t1"] - .10) * SR)] for o in other), key=lambda x: np.abs(x).max()); qs = qs / (np.abs(qs).max() + 1e-9)
i0 = int(np.argmax(np.abs(qs) > .08)); qs = qs[max(0, i0 - 60):i0 + int(.26 * SR)]; qs = qs * np.clip((len(qs) - np.arange(len(qs))) / (.05 * SR), 0, 1)
def quack(r=1.0): x = np.arange(0, len(qs) - 1, r); return np.interp(x, np.arange(len(qs)), qs)
CH = [(0, 4, 7), (9 - 12, 0, 4), (5, 9, 12), (7, 11, 14)]; RT = [0, -3, 5, 7]            # C Am F G
BASS = [0, 0, 7, 0, 12, 7]; BELL = [0, 2, 1, 2, 0]; LAA = [[7, 4, 5, 7, 12], [9, 7, 5, 4, 0], [9, 9, 7, 5, 9], [11, 9, 7, 5, 2]]
def play(i, j, t, bar, tr, sp, g=1.0):
    r = RT[bar % 4]; c = CH[bar % 4]
    if i == 0: put(mus, big_kick(), t, .95 * g)
    if i == 1: put(mus, big_clap(), t, .62 * g)
    if i == 2: put(mus, dum(36 + tr + r + BASS[j], .24 / sp), t, .50 * g)
    if i == 3: put(mus, ding(72 + tr + c[BELL[j]] + (12 if j == 3 else 0)), t, .17 * g)
    if i == 4: put(mus, la(60 + tr + LAA[bar % 4][j], (.42 if j in (0, 3, 4) else .22) / sp), t, .30 * g)
    if i == 5: put(mus, quack((1.0, 1.12, .92)[j] * (1.35 if sp > 1 else 1)), t, .36 * g)
for i, b in enumerate(BD):
    for bar in range(b["bar"], int(HUSH / 2)):
        for j, s in enumerate(b["steps"]): play(i, j, bar * 2 + s * .125, bar, 0, 1, 1.12 if bar == b["bar"] else 1.0 if bar * 2 >= ALL else .92)
    for k in range(int(CR - PRESS)):
        for j, s in enumerate(b["steps"]): play(i, j, PRESS + k + s * .0625, k, 3 if k < 2 else 5, 2, .80)
# glue for the full song: hats, soft chords and a bright top line
q = 0
while q * .125 < CR:
    t = q * .125; bar = int(t // 2)
    if BD[1]["bar"] * 2 <= t < HUSH: put(mus, shaker(), t, .07 if q % 2 == 0 else .04)
    if ALL <= t < HUSH:
        if q % 4 == 2: [put(mus, brass(60 + n, .22), t, .075) for n in CH[bar % 4]]
        if q % 2 == 0: put(mus, marimba(84 + CH[bar % 4][(q // 2) % 3], .3), t, .10)
        if q % 16 == 0: put(mus, splash(), t, .10)
    if PRESS <= t: put(mus, shaker(), t, .10); put(mus, shaker(), t + .0625, .07); k = int(t - PRESS); q % 2 == 0 and [put(mus, brass(63 + (0 if k < 2 else 2) + n, .11), t, .05) for n in CH[k % 4]]
    q += 1
for i in range(8): put(mus, marimba(72 + (0, 4, 7, 12, 7, 4, 7, 12)[i], .35), i * .25, .13 if i < 6 else .08)          # tiny intro
for i in range(4): put(fx, pop(700 + 120 * i), 1.0 + i * .25, .07)
for i, b in enumerate(BD):
    t = b["bar"] * 2; d = .42; put(fx, filt(noise(d), 1200, "high") * np.linspace(0, 1, int(d * SR)) ** 2 * .5, t - .44, .13); put(fx, whoosh(.3, 500, 3400), t - .10, .22); [put(fx, bell(84 + n + i, .5), t + .02 + j * .04, .045) for j, n in enumerate((0, 4, 7, 12))]
d = .9; put(fx, filt(noise(d), 900, "high") * np.linspace(0, 1, int(d * SR)) ** 2, ALL - .9, .13); put(fx, splash(), ALL, .24)
# music stops: record scratch, creeping, press
t = tt(.3); put(fx, filt(noise(.3), [700, 3400], "band") * np.abs(np.sin(2 * np.pi * (3 + 9 * t) * t)) * fade(.3, .01, .08), HUSH, .42)
for i, x in enumerate((18.62, 18.80, 18.98, 19.16)): put(fx, uke(48 + i, .3)[:int(.2 * SR)] * np.exp(-tt(.2) * 12), x, .22)
d = .75; t = tt(d); put(fx, sweep(300 + 700 * (t / d) ** 2) * fade(d, .1, .02), PRESS - .75, .05); put(fx, slam(), PRESS, .75); put(fx, pop(260), PRESS, .5); t = tt(.5); put(fx, sweep(300 + 1700 * (t / .5) ** .6) * fade(.5, .01, .1), PRESS, .10)
d = 1.9; t = tt(d); put(fx, sweep(500 + 900 * t / d + 160 * np.sin(2 * np.pi * 2.2 * t)) * fade(d, .3, .02), CR - 1.9, .045); put(fx, filt(noise(d), 1500, "high") * (t / d) ** 2, CR - 1.9, .12)
put(fx, slam(), CR, 1.0); put(fx, splash(), CR, .5); put(fx, filt(noise(.9), [90, 700], "band") * np.exp(-tt(.9) * 5) * 2, CR, .4); [put(fx, boing(330 - 40 * i, .4), CR + .16 + i * .15, .10) for i in range(4)]; [put(fx, whoosh(.2, 2600, 700), CR + .1 + i * .05, .10) for i in range(6)]
d = .7; t = tt(d); put(fx, sweep(700 * (.3 ** (t / d))) * fade(d, .02, .1), CR + .05, .09)
[put(fx, bell(79 + n, .6), T - .55 + j * .07, .05) for j, n in enumerate((0, 4, 7, 12))]
mixdown(mus * .92, fx)
