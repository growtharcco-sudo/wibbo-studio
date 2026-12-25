"""Claw Machine: bouncy arcade tune, a humming motor, wind-ups that go nowhere, then the big win."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; mus = np.zeros(N); fx = np.zeros(N); LET, OUT, TOSS, LAND = 18.85, 19.45, 24.35, 25.4
def snare(): t = tt(.2); return filt(noise(.2), 1400, "high") * np.exp(-t * 24) * .5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .5
def chip(m, d=.13): t = tt(d); f = hz(m); return filt(np.sign(np.sin(2 * np.pi * f * t)) * .6 + np.sin(2 * np.pi * f * t) * .5, 4200, "low") * fade(d, .004, .05)
def motor(d, f=105): t = tt(d); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * t) + .3 * filt(noise(d), [300, 1400], "band")) * (.75 + .25 * np.sin(2 * np.pi * 24 * t)) * fade(d, .04, .06)
A = [12, 16, 19, 24, 19, 16, 21, 19]; C = [12, 19, 24, 28, 26, 24, 21, 24]; q = 0
while q * .125 < T:
    t = q * .125; e = q // 2; st = e % 8; bar = (e // 8) % 4; k = 53 + (0, 5, 7, 0)[bar]; on8 = q % 2 == 0
    tense = 3.9 <= t < 5.6 or 8.4 <= t < 9.0 or 15.7 <= t < 16.75; hush = 12.6 <= t < 14.4 or 5.6 <= t < 6.25 or 18.75 <= t < OUT; big = OUT + .5 <= t < TOSS
    if tense:
        if on8: put(mus, chip(65 + min(int((t % 2) * 4), 7), .10), t, .055); put(mus, bass(41, .12), t, .26)
        put(mus, shaker(), t, .06)
    elif hush:
        if 12.6 <= t < 14.4 and on8: put(mus, marimba(53 + (0, 3, 6, 3)[e % 4], .25), t, .26)
    else:
        if q % 4 == 0: put(mus, kick(), t, .62 if big else .48)
        if q % 8 == 4: put(mus, clap(), t, .30); big and put(mus, snare(), t, .32)
        if on8: put(mus, bass(k - 12 + (0, 0, 7, 0, 12, 7, 0, 7)[st], .16), t, .30); put(mus, marimba(65 + (C if big else A)[st], .35), t, .20); put(mus, chip(65 + (C if big else A)[st], .09), t, .035)
        if q % 4 == 2: [put(mus, uke(k + 12 + n), t, .09) for n in (0, 4, 7)]
        put(mus, shaker(), t, .055)
        if big and q % 8 == 0: [put(mus, brass(k + 12 + n, .3), t, .055) for n in (0, 4, 7)]
    q += 1
for a, b, f in ((2.3, 3.1, 118), (3.2, 3.9, 96), (4.25, 5.25, 128), (7.0, 7.6, 118), (7.7, 8.35, 96), (8.7, 9.55, 128), (9.7, 10.25, 118), (15.0, 15.6, 118), (15.7, 16.35, 96), (16.8, 17.75, 128), (18.0, 18.6, 118)): put(fx, motor(b - a, f), a, .085); put(fx, pop(330), b, .16)
for x in (3.95, 8.42, 16.5): put(fx, pop(760), x, .30); put(fx, bell(96, .4), x + .08, .05)
for x in (4.2, 8.65): put(fx, pop(980), x, .2)
d = .55; t = tt(d); put(fx, np.sin(2 * np.pi * (900 + 60 * np.sin(2 * np.pi * 21 * t)) * t) * fade(d, .1, .05), 4.8, .035)      # star wobbling
put(fx, sweep(900 * .3 ** (tt(.42) / .42)) * fade(.42, .01, .08), 5.38, .13); put(fx, slam(), 5.8, .30); put(fx, boing(260, .5), 5.8, .22)
for i, m in enumerate((62, 61, 60, 59)): put(mus, brass(m, .16 if i < 3 else .42), 5.62 + .15 * i, .085)      # wah wah
def stink(): t = tt(.5); return filt(noise(.5), [900, 2600], "band") * (.6 + .4 * np.sin(2 * np.pi * 13 * t)) * fade(.5, .1, .2)
put(fx, stink(), 8.95, .10); put(fx, wub(.5, 140), 9.0 + .95, .10)
put(fx, sweep(700 * .4 ** (tt(.4) / .4)) * fade(.4, .01, .08), 10.48, .10); put(fx, pop(500), 10.94, .35); put(fx, whoosh(.4, 500, 2600), 10.96, .22); put(fx, splash(), 11.36, .22); put(fx, pop(240), 11.36, .4)
put(fx, whoosh(.45, 1800, 400), 12.15, .2)
for i in range(6): put(fx, pop(480 + 60 * (i % 3)), 13.0 + i * .17, .14)
put(fx, pop(900), 14.28, .45); put(fx, splash(), 14.3, .16); put(fx, boing(330, .6), 14.32, .26); [put(fx, brass(60 + n, .35), 14.34, .06) for n in (0, 4, 7)]
for i in range(9): put(fx, pop(420 + 45 * (i * 5 % 7)), 14.36 + i * .06, .12)
put(fx, slam(), t0("no") - .08, .20); d = 1.0; put(fx, sweep(330 + 420 * tt(d)) * fade(d, .06, .2), 16.85, .06)
put(fx, pop(700), LET, .3); d = .55; put(fx, sweep(1100 * .25 ** (tt(d) / d)) * fade(d, .02, .06), LET + .02, .13)
for i in range(4): put(fx, slam(), 19.12 + i * .08, .12)
put(fx, whoosh(.5, 400, 3400), OUT - .02, .32); put(fx, pop(520), OUT, .45); put(fx, slam(), OUT + .6, .38); put(fx, splash(), OUT + .6, .22)
for i, m in enumerate((72, 76, 79, 84, 79, 84, 88)): put(fx, bell(m, .7), OUT + .6 + i * .09, .14); put(fx, chip(m, .10), OUT + .6 + i * .09, .06)
[put(fx, brass(53 + n, .7), OUT + .6, .085) for n in (0, 4, 7, 12, 16)]
put(fx, whoosh(.5, 500, 3000), TOSS, .28); d = 1.0; put(fx, sweep(620 + 700 * np.sin(np.pi * tt(d) / d)) * fade(d, .05, .1), TOSS, .05)
put(fx, pop(640), LAND, .32); put(fx, bell(91, .6), LAND + .02, .14); [put(fx, pop(430 + 50 * i), LAND + .05 + .06 * i, .10) for i in range(4)]
mixdown(mus, fx)
