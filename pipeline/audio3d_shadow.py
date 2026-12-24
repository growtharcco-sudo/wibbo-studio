"""Shadow Theatre: tiptoe mystery music for the guessing, a bright ta-da for each answer, a playful spooky bit, then a silly reveal."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; mus = np.zeros(N); fx = np.zeros(N); RD = ep["rounds"]; MO, LI, BY = ep["monster"], ep["lights"], ep["bye"]; RV = 2.35
def snare(): t = tt(.2); return filt(noise(.2), 1400, "high") * np.exp(-t * 24) * .5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .5
def pizz(m, d=.22): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 17)
tip = [0, 7, 3, 7, 0, 8, 3, 7]; joy = [12, 16, 19, 16, 21, 19, 16, 14]
q = 0
while q * .25 < T:
    t = q * .25; s = q % 8; r = next((x for x in reversed(RD) if t >= x["t"]), None); u = t - r["t"] if r else -1; rev = r is not None and t < MO and RV <= u < 4.2
    if t < MO and not rev:                       # tiptoe
        put(mus, pizz(53 + tip[s]), t, .34); q % 2 and put(mus, pizz(65 + tip[(s + 2) % 8], .16), t, .13); put(mus, shaker(), t, .05)
        if s == 7: put(mus, marimba(77 + (q // 8) % 3 * 2, .3), t, .10)
    elif rev or LI + .3 <= t < T - .5:           # party
        k = 53 + (0, 5, 7, 5)[(q // 8) % 4]
        if q % 2 == 0: put(mus, kick(), t, .62); put(mus, bass(k - 12, .2), t, .30)
        else: put(mus, clap(), t, .28); [put(mus, uke(k + 12 + n), t, .10) for n in (0, 4, 7)]
        put(mus, marimba(65 + joy[s], .4), t, .20); put(mus, shaker(), t, .07); put(mus, shaker(), t + .125, .04)
    elif MO + .3 <= t < LI - .1:                 # spooky but silly
        put(mus, pizz(41 + (0, 1, 0, -1)[(q // 2) % 4] + (0 if q % 2 else 0), .3), t, .46 if q % 2 == 0 else .20); q % 2 == 0 and put(mus, bell(77 + (0, 6, 3, 6)[(q // 2) % 4], .8), t, .05)
    q += 1
for i, r in enumerate(RD):
    a = r["t"]; a > 1.9 and put(fx, whoosh(.45, 300, 1700), a, .24)
    for j, x in enumerate((.95, 1.45, 1.95)): put(fx, pop(620 + 70 * j), a + x, .26)
    x = a + RV; put(fx, whoosh(.25, 700, 3600), x - .24, .20); put(fx, slam(), x, .30); [put(fx, brass(60 + n, .42), x, .085) for n in (0, 4, 7, 12)]; put(fx, splash(), x, .12); put(fx, bell(84 + i * 2, .8), x + .05, .10)
    put(fx, whoosh(.35, 1700, 400), a + 3.85, .18)
put(fx, whoosh(.5, 1700, 300), T - 1.0, .16)
# the "monster" rises, then the light comes on
put(fx, sweep(420 * .4 ** (tt(.7) / .7)) * fade(.7, .05, .3), MO - .1, .07); d = 1.4; put(fx, sweep(90 + 60 * tt(d)) * fade(d, .2, .3), MO + .35, .10); put(fx, filt(noise(d), [60, 320], "band") * fade(d, .3, .4), MO + .35, .30)
for x in (MO + .8, MO + 1.25): put(fx, slam(), x, .26)
put(fx, slam(), t0("raar") - .02, .30)
put(fx, pop(1100), LI - .02, .40); put(fx, slam(), LI, .28); put(fx, boing(300, .55), LI + .04, .26); d = .5; put(fx, sweep(720 * .42 ** (tt(d) / d)) * fade(d, .02, .2), LI + .32, .07)
put(fx, slam(), t0("no") - .08, .20); [put(fx, brass(60 + n, .5), t0("me") - .06, .08) for n in (0, 4, 7, 12)]; put(fx, splash(), t0("me") - .06, .16)
put(fx, whoosh(.6, 1500, 300), BY, .22); put(fx, boing(420, .4), BY + .95, .14)
mixdown(mus, fx)
