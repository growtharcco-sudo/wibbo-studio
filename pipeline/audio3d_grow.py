"""Music and effects for "How big can Wibbo grow?": the band gets bigger and lower with every size, then lets go like a balloon."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; t1 = lambda k: B[k]["t1"]; mus = np.zeros(N); fx = np.zeros(N); fly0, fly1 = t0("fly"), t1("fly"); bite = t0("bite") + .1
def saw(m, d, br=2200): t = tt(d); f = hz(m); return filt(sum(((f * x * t) % 1 - .5) for x in (1, 1.006, .994)), br, "low") * np.clip(t / .01, 0, 1) * np.clip((d - t) / .05, 0, 1)
def tim(): t = tt(.7); return np.sin(2 * np.pi * (74 * t + 5 * np.exp(-t * 20) * t)) * np.exp(-t * 6) + .2 * filt(noise(.7), 800, "low") * np.exp(-t * 16)
starts = [t0("z%d" % i) for i in range(1, 6)] + [t0("yum")]
prog = [0, 5, 7, 5]; tune = [12, 16, 19, 16, 21, 19, 16, 12, 17, 21, 24, 21, 19, 23, 26, 23]
q = 0
while q * .125 < T:
    t = q * .125; lv = sum(t >= s for s in starts); e8 = q // 2; st = e8 % 8; bar = (e8 // 8) % 4; on8 = q % 2 == 0; on4 = q % 4 == 0; k = 48 + min(lv, 5) * 1; r = k + prog[bar]
    if t >= fly1: lv = 0; k = 48; r = k + prog[bar]
    if t0("yum") <= t < fly1: q += 1; continue
    if on8: put(mus, marimba(k + 12 + (12 if lv == 0 else 0) + tune[(e8 * 1) % 16], .45), t, .20 if lv < 3 else .13)
    if on8 and st % 2: [put(mus, uke(r + n), t + j * .006, .10) for j, n in enumerate((12, 16, 19, 24))]
    if on8: put(mus, bass(r - (12 if st % 2 == 0 else 5), .2), t, .16 + .05 * min(lv, 4))
    put(mus, shaker(), t, .05)
    if lv >= 1 and on4: put(mus, kick(), t, .42 + .08 * lv)
    if lv >= 2 and on8 and st % 4 == 2: put(mus, clap(), t, .30)
    if lv >= 3 and on8 and st in (0, 3, 6): [put(mus, brass(r + 12 + n, .28), t, .055) for n in (0, 4, 7)]
    if lv >= 4 and on4: put(mus, tim(), t, .30)
    if lv >= 4 and st == 0 and on8: [put(mus, saw(r + n, .95), t, .045) for n in (0, 7, 12, 16)]
    if lv >= 5 and on8: put(mus, bell(84 + (0, 4, 7, 12, 7, 4, 0, 7)[st], .6), t, .05)
    q += 1
for i in range(6):   # three growing pumps: lower and heavier each time
    g = t0("g%d" % i); base = 420 * .74 ** i
    for m in range(3): d = .2 + .02 * i; t = tt(d); put(fx, sweep(base * (1 + .28 * m) * (1 + .55 * (t / d) ** .7)) * fade(d, .01, .06), g + m * .165, .20); put(fx, pop(base * 2.2), g + m * .165, .16)
    put(fx, [pop(900), slam(), slam(), tim(), tim(), tim()][i], g + .40, [.2, .22, .34, .5, .6, .75][i])
    [put(fx, bell(79 + n, .8), g + .42 + j * .045, .06) for j, n in enumerate((0, 4, 7, 12))]
for i in range(1, 6): z = B["z%d" % i]; d = z["t1"] - z["t0"] + .25; put(fx, whoosh(d, 3800, 350), z["t0"] - .05, .34); t = tt(d); put(fx, sweep(1100 * (.18 ** (t / d))) * fade(d, .08, .1), z["t0"], .055)
put(fx, wub(.7, 120), t0("n1"), .03); t = tt(1.7); put(fx, sum(np.sin(2 * np.pi * hz(60 + n) * t + 2 * np.sin(2 * np.pi * .7 * t + n)) for n in (0, 7, 12, 16)) / 4 * fade(1.7, .3, .8), t0("n5") - .3, .10)
def crunch(): d = .32; t = tt(d); return crackle(.2, 40, 900, 4200)[:len(t)] * .8 + filt(noise(d), [300, 2600], "band") * np.exp(-t * 16) * .8
put(fx, crunch(), bite, .70); put(fx, slam(), bite, .4); [put(fx, crunch(), bite + .26 + i * .19, .16) for i in range(3)]
[put(fx, marimba(60 + n, .3), t0("yum") + j * .125, .12) for j, n in enumerate((0, 4, 7, 12, 7, 4, 0, 4))]
put(fx, slam(), t0("no") - .10, .30); put(fx, brass(41, .3) * .8, t0("no") - .02, .13)
for i in (0, .24): d = .14; t = tt(d); put(fx, sweep(320 + 900 * (t / d) ** 2) * fade(d, .01, .03), t0("hic") + i, .26)
d = fly1 - fly0; t = tt(d); u = t / d; flap = 95 + 60 * np.sin(2 * np.pi * 1.7 * t) + 60 * u; ph = np.cumsum(flap) / SR; rasp = np.tanh(3 * filt(2 * (ph % 1) - 1, [260, 1500], "band")) * fade(d, .03, .2) * (1 - .45 * u)
put(fx, rasp, fly0, .24); put(fx, sweep(420 + 1500 * u ** 1.2 + 140 * np.sin(2 * np.pi * 2.6 * t)) * fade(d, .05, .1), fly0, .10); put(fx, whoosh(d, 400, 4800), fly0, .26)
[put(fx, marimba(96 - (j * 2) % 24 - j // 3, .25), fly0 + .1 + j * .0905, .07) for j in range(24)]
put(fx, pop(900), fly1, .4); put(fx, boing(330, .5), fly1, .20); [put(fx, bell(91 + (0, 3, 0, 3, 0)[i], .3), fly1 + .1 + i * .12, .05) for i in range(5)]
mixdown(mus, fx)
