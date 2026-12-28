"""Find the odd one: a sneaky search groove with a ticking clock, a big ta-da for each find, and a slide whistle as the crowd changes."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; mus = np.zeros(N); fx = np.zeros(N); RD = ep["rounds"]; SW = [7.0, 14.4, 24.95]
def snare(): t = tt(.2); return filt(noise(.2), 1400, "high") * np.exp(-t * 24) * .5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .5
def pizz(m, d=.22): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 17)
def quack(f0=430, d=.16): t = tt(d); return filt(np.sign(np.sin(2 * np.pi * (f0 - 700 * t) * t)), [500, 2600], "band") * fade(d, .01, .05)
tip = [0, None, 7, 3, None, 6, 7, None]; A = [12, 16, 19, 16, 21, 19, 16, 14]; q = 0; rs = np.random.RandomState(7)
while q * .25 < T:
    t = q * .25; s = q % 8; i = next((j for j, r in enumerate(RD) if r[0] <= t < r[1]), None); k = 53 + (0, 5, 7, 0)[(q // 8) % 4]
    if i is not None:                                             # searching
        up = i * 2; m = tip[s]
        if m is not None: put(mus, pizz(53 + m + up), t, .28); put(mus, pizz(65 + m + up, .15), t + .125, .09)
        if q % 2 == 0: put(mus, bass(41 + up, .16), t, .26); put(mus, kick(), t, .26)
        else: put(mus, filt(noise(.05), 3000, "high") * np.exp(-tt(.05) * 60), t, .16)
        put(mus, shaker(), t, .06)
        if RD[i][1] - t <= 3: put(mus, marimba(77 + up + (0 if q % 2 else 7), .12), t, .13)
    else:                                                         # found it
        if q % 2 == 0: put(mus, kick(), t, .55); put(mus, bass(k - 12 + (7 if s % 4 == 2 else 0), .2), t, .32)
        else: put(mus, clap(), t, .22); [put(mus, uke(k + 12 + n), t, .12) for n in (0, 4, 7)]
        put(mus, marimba(65 + A[s], .35), t, .19); put(mus, shaker(), t + .125, .06)
    q += 1
for i, (a, b) in enumerate(RD):
    for j in range(3): put(fx, bell(84 + 2 * j, .3), b - 3 + j, .13); put(fx, pop(900 + 120 * j), b - 3 + j, .24)
    put(fx, slam(), b, .32); [put(fx, brass(60 + n + 2 * i, .6), b + .04, .09) for n in (0, 4, 7, 12)]; [put(fx, bell(77 + n + 2 * i, .7), b + .05 + .06 * j, .11) for j, n in enumerate((0, 4, 7, 12, 16))]; put(fx, splash(), b, .18); put(fx, whoosh(.6, 400, 2400), b + .05, .18)
for x in np.arange(.5, 4.6, .55): put(fx, quack(400 + 90 * rs.rand()), x + .2 * rs.rand(), .045)
for x in (5.05, 5.2, 5.32, 5.5): put(fx, quack(480 + 80 * rs.rand()), x, .07)
put(fx, boing(300, .35), t0("qk"), .12)
put(fx, sweep(600 * 2.6 ** (tt(.3) / .3)) * fade(.3, .02, .05), 12.35, .08); put(fx, boing(330, .5), 12.42, .22); put(fx, pop(700), 12.42, .3)
put(fx, slam(), t0("no") - .06, .18); [put(fx, brass(65 + n, .5), 21.5, .07) for n in (0, 4, 7, 12)]
for x in SW:
    put(fx, sweep(1000 * .35 ** (tt(.4) / .4)) * fade(.4, .03, .05), x - .52, .07)
    for r in range(5): put(fx, pop(360 + 90 * r), x + .06 + .055 * r, .30); put(fx, pop(500 - 60 * r), x - .5 + .055 * r, .16)
    put(fx, boing(260, .3), x + .1, .10)
mixdown(mus, fx)
