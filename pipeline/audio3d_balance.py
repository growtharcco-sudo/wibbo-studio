"""Balance: a circus tune that climbs one note per item, a held breath, a tiny tink, then everything comes down."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; mus = np.zeros(N); fx = np.zeros(N); D = ep["drops"]; LAND, TIP, FALL, POP, PLOP, OUT = 14.75, 16.2, 16.75, 18.75, 19.55, 23.7
def snare(): t = tt(.2); return filt(noise(.2), 1400, "high") * np.exp(-t * 24) * .5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .5
def pizz(m, d=.22): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 17)
SC = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16]; A = [0, 7, 4, 7, 9, 7, 4, 2]
q = 0
while q * .25 < T:
    t = q * .25; s = q % 8; n = sum(t >= d for d in D); k = 53 + (0, 5, 7, 0)[(q // 8) % 4]
    if t < 12.3 or t >= 20.9:                                     # oom-pah
        up = min(n, 10) if t < 12.3 else 0; g = .8 + .03 * up
        if q % 2 == 0: put(mus, bass(k - 12 + (7 if s % 4 == 2 else 0), .2), t, .34 * g); put(mus, kick(), t, .34 * g)
        else: [put(mus, uke(k + 12 + m), t, .12 * g) for m in (0, 4, 7)]; put(mus, shaker(), t, .08)
        put(mus, marimba(65 + A[s] + (k - 53 if s % 2 else 0), .3), t, .15)
        if n >= 5 and t < 12.3: put(mus, marimba(77 + A[(s + 2) % 8], .2), t + .125, .08)
        if 10 <= t < 12.3 and s % 4 == 0: [put(mus, brass(k + 12 + m, .3), t, .06) for m in (0, 4, 7)]
    elif t < LAND:                                                # drum roll, nobody breathe
        for j in range(4): put(mus, snare(), t + j * .0625, .05 + .05 * (t - 12.3) / 2.4)
        s % 4 == 0 and put(mus, pizz(41 + (q // 4) % 2, .3), t, .3)
    q += 1
for i, d in enumerate(D):
    put(fx, sweep(1500 * .35 ** (tt(.4) / .4)) * fade(.4, .05, .05), d - .42, .045); m = 72 + SC[i]
    put(fx, bell(m, .6), d, .20); put(fx, pop(420 + 40 * i), d, .30)
    if i == 0: put(fx, boing(300, .3), d, .12)
    if i == 3: put(fx, kick(), d, .7); put(fx, snare(), d + .02, .35)
    if i == 5: put(fx, wub(.45, 150), d, .22)
    if i == 7: put(fx, splash(), d, .20)
    if i == 8:
        for x in (0, .22): t = tt(.16); put(fx, filt(np.sign(np.sin(2 * np.pi * (430 - 700 * t) * t)), [500, 2600], "band") * fade(.16, .01, .05), d + .12 + x, .16)
[put(fx, brass(65 + m, .5), D[-1] + .05, .08) for m in (0, 4, 7, 12)]; put(fx, whoosh(.9, 300, 2200), 9.95, .16)
[put(fx, bell(77 + m, .7), 10.65 + .08 * i, .10) for i, m in enumerate((0, 4, 7, 12))]
for i in range(8): put(fx, filt(noise(.05), [2500, 7000], "band") * fade(.05, .01, .03), 12.9 + i * .22, .05)     # wings
put(fx, bell(100, 1.0), LAND, .16); put(fx, pop(1800), LAND, .08)
for i in range(3): put(fx, wub(.4, 95 - 10 * i), LAND + .35 + .42 * i, .10 + .03 * i)
d = TIP + .55 - 15.65; t = tt(d); put(fx, sweep(180 + 40 * np.sin(2 * np.pi * 5 * t) + 160 * (t / d) ** 2) * fade(d, .2, .05), 15.65, .08)
d = .8; put(fx, sweep(1300 * .22 ** (tt(d) / d)) * fade(d, .05, .05), FALL - .1, .14)
hits = np.random.RandomState(4)
for i in range(15):
    x = FALL + .45 + i * .075 + .02 * hits.rand(); put(fx, slam(), x, .34 * .93 ** i); put(fx, pop(200 + 500 * hits.rand()), x, .26 * .95 ** i); i % 3 == 0 and put(fx, splash(), x, .16)
put(fx, shatter() if callable(shatter) else np.zeros(9), FALL + .75, .0); put(fx, snare(), FALL + .6, .4); put(fx, kick(), FALL + .5, .8)
d = .7; tr = tt(d); put(fx, sweep(900 * (1 + .02 * np.sin(2 * np.pi * 9 * tr)) * np.ones_like(tr)) * np.abs(np.sin(2 * np.pi * (6 * tr - 3 * tr * tr))) * np.exp(-tr * 3), 17.55, .05)   # last thing spinning
put(fx, pop(700), POP, .4); put(fx, boing(280, .5), POP + .02, .2); [put(mus, pizz(m, .3), POP + .25 + .2 * i, .2) for i, m in enumerate((60, 59, 58))]
put(fx, sweep(1600 * .3 ** (tt(.5) / .5)) * fade(.5, .05, .05), PLOP - .52, .07); put(fx, pop(330), PLOP, .5); put(fx, splash(), PLOP, .14); put(fx, bell(84, .8), PLOP + .02, .16)
[put(fx, brass(65 + m, .7), t0("tada") - .05, .085) for m in (0, 4, 7, 12)]; [put(fx, bell(77 + m, .8), t0("tada") + .08 * i, .11) for i, m in enumerate((0, 4, 7, 12, 16))]
for i in range(9): put(fx, whoosh(.4, 500, 1700), OUT + .06 * i, .06); put(fx, pop(500 + 40 * i), OUT + .06 * i, .14)
put(fx, boing(420, .4), 24.35, .16); put(fx, whoosh(.5, 500, 3200), 24.4, .16)
mixdown(mus, fx)
