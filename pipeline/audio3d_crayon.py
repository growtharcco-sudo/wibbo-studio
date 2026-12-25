"""Magic Crayon: scribbles over a curious tune that rises with the drawing, a pop, and a little scene for each thing that comes alive."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; mus = np.zeros(N); fx = np.zeros(N); DR = ep["draw"]; PO = [d[1] + .18 for d in DR]
def snare(): t = tt(.2); return filt(noise(.2), 1400, "high") * np.exp(-t * 24) * .5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .5
def pizz(m, d=.22): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 17)
def scrib(d, r=7.0): t = tt(d); e = np.abs(np.sin(np.pi * r * t + .8 * np.sin(2.1 * t))) ** .7; return filt(noise(d), [1700, 5200], "band") * (.25 + .75 * e) * fade(d, .06, .06)
def honk(): t = tt(.16); return filt(np.sign(np.sin(2 * np.pi * 392 * t)) + np.sign(np.sin(2 * np.pi * 494 * t)), [300, 2400], "band") * fade(.16, .01, .04)
A = [12, 16, 19, 16, 21, 19, 16, 14]; Q = [0, 7, 4, 7, 9, 7, 4, 7]; q = 0
while q * .25 < T:
    t = q * .25; s = q % 8; k = 53 + (0, 9, 5, 7)[(q // 8) % 4]; ch = (0, 3, 7) if k == 62 else (0, 4, 7); i = next((j for j, d in enumerate(DR) if d[0] - .1 <= t < d[1] + .1), None)
    rainy = 14.5 <= t < 16.6; hush = PO[3] + .1 <= t < 22.2
    if i is not None:                                            # guessing: tune climbs with the picture
        u = (t - DR[i][0]) / (DR[i][1] - DR[i][0]); up = int(max(0, u) * 5)
        put(mus, pizz(60 + Q[s] + up), t, .24); q % 2 == 0 and put(mus, bass(41 + up, .18), t, .22); put(mus, shaker(), t, .05); q % 4 == 3 and put(mus, bell(84 + up, .3), t, .05)
    elif rainy: q % 2 == 0 and put(mus, marimba(65 + (0, 3, 7, 3)[(q // 2) % 4], .5), t, .16); q % 4 == 0 and put(mus, bass(38, .4), t, .24)
    elif hush: q % 2 == 0 and put(mus, pizz(60 + (0, 1)[(q // 2) % 2]), t, .16)
    else:
        if q % 2 == 0: put(mus, kick(), t, .48); put(mus, bass(k - 12 + (7 if s % 4 == 2 else 0), .2), t, .30)
        else: put(mus, clap(), t, .16); [put(mus, uke(k + 12 + n), t, .11) for n in ch]
        put(mus, marimba(65 + A[s], .35), t, .18); put(mus, shaker(), t + .125, .05)
        if t >= 22.2: put(mus, marimba(77 + A[(s + 2) % 8], .25), t + .125, .10)
    q += 1
for i, (a, b) in enumerate(DR): put(fx, scrib(b - a, 6 + i * .5), a, .17); put(fx, sweep(400 * 2.2 ** (tt(.2) / .2)) * fade(.2, .03, .03), b, .07)
for i, p in enumerate(PO):
    put(fx, pop(520 + 60 * i), p, .6); put(fx, splash(), p, .16); put(fx, slam(), p, .18); [put(fx, bell(77 + n, .6), p + .05 * j, .10) for j, n in enumerate((0, 4, 7, 12))]
put(fx, boing(420, .3), 4.7, .12); d = 2.2; put(fx, sweep(300 + 700 * (tt(d) / d) ** 1.5 + 12 * np.sin(2 * np.pi * 6 * tt(d))) * fade(d, .2, .6), 5.1, .05)
for x in (5.3, 5.62, 5.95): t = tt(.17); put(fx, filt(np.sign(np.sin(2 * np.pi * (470 - 700 * t) * t)), [500, 2600], "band") * fade(.17, .01, .05), x, .08)
L = PO[1] + .95; put(fx, slam(), L, .5); put(fx, boing(200, .4), L, .18); put(fx, honk(), 9.85, .10); put(fx, honk(), 10.06, .10); put(fx, pop(700), 9.8, .2)
d = 1.6; t = tt(d); x = 2 * ((70 * t + 26 * t * t) % 1) - 1; put(fx, filt(x, 600, "low") * fade(d, .1, .6), 10.0, .16); put(fx, whoosh(.8, 500, 2600), 10.6, .16)
d = 2.3; put(fx, filt(noise(d), [2200, 8000], "band") * fade(d, .25, .5), 14.5, .11); rs = np.random.RandomState(3)
for i in range(26): put(fx, pop(900 + 900 * rs.rand()), 14.6 + 2.0 * rs.rand(), .07)
put(fx, whoosh(.35, 700, 2400), 16.78, .14); put(fx, pop(500), PO[3] + .9, .35); put(fx, boing(260, .4), PO[3] + .92, .16)
put(fx, whoosh(.9, 500, 3000), 24.72, .20); put(fx, filt(noise(.5), [900, 4000], "band") * fade(.5, .15, .25), 24.95, .10); put(fx, pop(420), 25.65, .18)
mixdown(mus, fx)
