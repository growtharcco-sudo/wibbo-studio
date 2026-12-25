"""Ride Along: chain clicks up the hill, a breath, then wind and a galloping tune; a ta-da for each move and a silly jump."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; mus = np.zeros(N); fx = np.zeros(N); JUMP, LAND, SPLAT, PRESS, CUT = 18.15, 20.45, 12.95, 17.75, 24.6
def snare(): t = tt(.2); return filt(noise(.2), 1400, "high") * np.exp(-t * 24) * .5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .5
def pizz(m, d=.22): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 17)
def quack(f0=430): t = tt(.17); return filt(np.sign(np.sin(2 * np.pi * (f0 - 700 * t) * t)), [500, 2600], "band") * fade(.17, .01, .05)
climb = lambda t: t < 4.05 or t >= CUT; A = [12, 16, 19, 16, 24, 19, 21, 19]; C = [19, 24, 21, 19, 16, 19, 14, 16]; q = 0
while q * .125 < T:
    t = q * .125; e = q // 2; s = e % 8; bar = (e // 8) % 4; k = 53 + (0, 5, 7, 0)[bar]; on8 = q % 2 == 0
    if climb(t):
        u = t if t < 5 else t - CUT; st = int(max(0, u) / 4.05 * 12)
        if on8: put(mus, pizz(53 + st + (0, 7, 4, 7)[e % 4]), t, .26); put(mus, bass(41 + st // 2, .14), t, .22) if e % 2 == 0 else None
        if q % 2 == 0: put(fx, filt(noise(.04), [1500, 5000], "band") * np.exp(-tt(.04) * 90), t, .22); put(fx, pop(260), t, .10)
        if t > 3.2 and t < 4.05: put(mus, snare(), t, .08 + .25 * (t - 3.2))
    elif 11.3 <= t < SPLAT:                                      # sneaky pause
        if on8 and e % 2 == 0: put(mus, pizz(53 + (0, 3, 6, 3)[(e // 2) % 4]), t, .28)
        put(mus, shaker(), t, .04)
    elif JUMP - .05 <= t < LAND:                                 # floating in the air
        if on8: put(mus, bell(77 + (0, 4, 7, 11, 12, 11, 7, 4)[s], .6), t, .08)
    elif 16.9 <= t < PRESS:
        if on8: put(mus, pizz(65 + e % 2), t, .2)
    else:                                                        # gallop
        if q % 4 == 0: put(mus, kick(), t, .60)
        if q % 4 == 2: put(mus, snare(), t, .26)
        if q % 4 != 1: put(mus, bass(k - 12 + (7 if q % 8 == 6 else 0), .1), t, .30)
        if q % 4 in (2, 3): [put(mus, uke(k + 12 + n, .1), t, .09) for n in (0, 4, 7)]
        if on8: M = (A if (e // 16) % 2 == 0 else C)[s]; put(mus, marimba(65 + M, .3), t, .20); put(mus, brass(53 + M, .16), t, .05)
        put(mus, shaker(), t, .05)
    q += 1
def wind(a, b, g): d = b - a; put(fx, filt(noise(d), [350, 1500], "band") * (.75 + .25 * np.sin(2 * np.pi * 1.7 * tt(d))) * fade(d, .5, .5), a, g); put(fx, filt(noise(d), [60, 200], "band") * fade(d, .4, .4), a, g * 1.6)
wind(4.1, 11.4, .11); wind(12.9, 18.2, .09); wind(LAND, CUT, .06); wind(JUMP, LAND, .07)
put(fx, whoosh(1.0, 300, 4000), 4.1, .30)
for x in (5.35, 5.6, 5.85, 7.5, 7.8, 8.1, 8.4, 8.7, 9.6, 9.9, 10.2, 10.5, 10.8, 17.0, 21.6, 22.2, 22.8, 23.4, 24.0): put(fx, whoosh(.16, 900, 3200), x - .08, .10); put(fx, bell(89 + int(x * 10) % 5, .25), x, .035)
for a in (t0("left") - .03, t0("right") - .03): [put(fx, brass(60 + n, .3), a, .06) for n in (0, 4, 7)]; put(fx, whoosh(.5, 400, 1900), a + .1, .22)
put(fx, pop(500), t0("duck"), .4); put(fx, boing(260, .35), 11.95, .2); put(fx, quack(), 12.02, .10)
put(fx, wub(.35, 130), SPLAT, .40); put(fx, pop(220), SPLAT, .5); put(fx, splash(), SPLAT, .25); put(fx, filt(noise(.3), [300, 1200], "band") * np.exp(-tt(.3) * 12), SPLAT, .4)
[put(fx, bell(77 + n, .6), t0("yum") + .08 * i, .10) for i, n in enumerate((0, 4, 7, 12))]
d = 2.3; put(fx, sweep(260 + 520 * np.sin(np.pi * tt(d) / d)) * fade(d, .2, .3), 14.55, .05); put(fx, whoosh(1.2, 300, 3000), 14.6, .22); put(fx, whoosh(1.1, 3000, 300), 15.75, .22)
for x in (17.0, 17.25, 17.5): put(fx, bell(84, .2), x, .08)
put(fx, pop(900), PRESS, .5); put(fx, slam(), PRESS, .3); d = 1.3; put(fx, roar(d) * fade(d, .06, .8), PRESS + .05, .30); put(fx, sweep(200 + 900 * (tt(.5) / .5) ** 2) * fade(.5, .05, .1), PRESS + .02, .07)
d = LAND - JUMP; put(fx, sweep(420 + 480 * np.sin(np.pi * tt(d) / d) + 14 * np.sin(2 * np.pi * 7 * tt(d))) * fade(d, .15, .1), JUMP, .06); [put(fx, quack(480), 18.9 + .22 * i, .07) for i in range(3)]
put(fx, slam(), LAND, .6); put(fx, boing(180, .6), LAND + .02, .28); put(fx, splash(), LAND, .22); put(fx, boing(240, .4), LAND + .4, .12)
[put(fx, brass(65 + n, .6), t0("again") - .05, .085) for n in (0, 4, 7, 12)]; [put(fx, bell(77 + n, .8), t0("again") + .07 * i, .11) for i, n in enumerate((0, 4, 7, 12, 16))]
put(fx, bell(84, .9), CUT, .12); put(fx, bell(79, .9), CUT + .18, .10)
mixdown(mus, fx)
