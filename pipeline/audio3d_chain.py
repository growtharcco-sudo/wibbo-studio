"""Music and effects for "Wibbo Machine": every domino plays the next note up the scale; each link of the chain has its own sound."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; mus = np.zeros(N); fx = np.zeros(N); E = ep; push, hel, drop, land, thr, spl, shk = (E[k] for k in ("push", "helix", "drop", "land", "throw", "splat", "shake"))
def pizz(m, d=.22): return uke(m, .42)[:int(d * SR)] * np.exp(-tt(d) * 9)
prog = [0, 5, 7, 5]; tune = [12, 16, 19, 16, 21, 19, 16, 12, 17, 21, 24, 21, 19, 16, 14, 12]; q = 0
while q * .125 < T:
    t = q * .125; e8 = q // 2; st = e8 % 8; bar = (e8 // 8) % 4; on8 = q % 2 == 0; on4 = q % 4 == 0; r = 48 + prog[bar]
    intro = t < push - .1 or t >= shk + .5; hush = land <= t < thr or spl - .02 <= t < spl + 1.1 or t0("no") - .05 <= t < t0("no") + .6
    if hush: q += 1; continue
    run = push <= t < spl
    if on8: put(mus, pizz(r + tune[e8 % 16]), t, .24 if intro else .15)
    if on8 and st % 2: [put(mus, uke(r + n), t + j * .006, .09) for j, n in enumerate((12, 16, 19, 24))]
    if on8: put(mus, bass(r - (12 if st % 2 == 0 else 5), .2), t, .24)
    if on4: put(mus, kick(), t, .50 if run else .36)
    if on8 and st % 4 == 2: put(mus, clap(), t, .22 if run else .12)
    put(mus, shaker(), t, .05)
    if intro and t > shk and on8 and st in (0, 3): put(mus, brass(r + 12 + (4 if st else 0)), t, .10)
    q += 1
def click(): t = tt(.05); return filt(noise(.05), [1500, 6000], "band") * np.exp(-t * 110) + .6 * np.sin(2 * np.pi * 1100 * t) * np.exp(-t * 120)
# dominoes: about 48 of them, up four octaves of a major scale and round again
maj = (0, 2, 4, 5, 7, 9, 11); n = 48; dm = hel - push - .10
put(fx, whoosh(.3, 400, 2000), push - .2, .16); put(fx, slam(), push + .22, .30)
for i in range(n):
    t = push + .22 + dm * i / (n - 1); k = i % 28; m = 60 + maj[k % 7] + 12 * (k // 7); put(fx, click(), t, .22); put(fx, marimba(m, .5), t, .24); put(fx, bell(m + 12, .5), t, .05)
# ball: rolls faster and faster round the slide
put(fx, pop(500), hel, .4); d = drop - .42 - hel; t = tt(d); u = t / d
put(fx, filt(noise(d), [140, 900], "band") * (.45 + .55 * u) * (.7 + .3 * np.sin(2 * np.pi * np.cumsum(3 + 9 * u) / SR)) * fade(d, .05, .05), hel, .42); put(fx, sweep(260 + 520 * u ** 1.6 + 30 * np.sin(2 * np.pi * 5 * t)) * fade(d, .1, .05), hel, .045)
for i in range(18): x = (i / 18) ** .70; put(fx, bell(96 - (i * 2) % 17, .4), hel + d * x, .06)
put(fx, sweep(900 - 500 * tt(.4) / .4) * fade(.4, .02, .05), drop - .42, .08)
put(fx, slam(), drop, .75); put(fx, boing(150, .8), drop + .03, .28)
d = land - drop - .05; t = tt(d); u = t / d; put(fx, sweep(420 + 1500 * 4 * u * (1 - u) * .62 + 25 * np.sin(2 * np.pi * 7 * t)) * fade(d, .05, .05), drop + .05, .11)
for x in np.arange(drop + .15, land - .1, .11): put(fx, whoosh(.09, 700, 1600), x, .10)
put(fx, slam(), land, .8); put(fx, boing(190, .5), land + .02, .16)
def buzz(d): t = tt(d); return np.tanh(3 * np.sin(2 * np.pi * 196 * t)) * fade(d, .01, .05)
for i in range(3): put(fx, buzz(.18), land + .12 + i * .36, .035)
for i in range(6): put(fx, pop(500 + 110 * i), land + .12 + i * .13, .20)
for i in range(9): put(fx, click(), land + .36 + i * .10, .34); put(fx, thud() if "thud" in globals() else click(), land + .36 + i * .10, .2)
d = thr - land - .35; t = tt(d); put(fx, sweep(130 + 260 * (t / d) ** 1.5) * fade(d, .1, .02), land + .35, .10)
put(fx, slam(), thr + .04, .7); put(fx, boing(110, .7), thr + .06, .25); put(fx, whoosh(.5, 300, 3600), thr + .02, .34)
d = spl - thr - .15; t = tt(d); u = t / d; put(fx, sweep(1900 * (.26 ** u) + 60 * np.sin(2 * np.pi * 9 * t)) * fade(d, .15, .03), thr + .15, .10)
for x in np.arange(thr + .3, spl - .1, .22): put(fx, whoosh(.18, 900, 2400), x, .14)
put(fx, splash(), spl, .75); put(fx, slam(), spl, .8); t = tt(.5); put(fx, filt(noise(.5), [200, 1500], "band") * np.exp(-t * 9) * (.7 + .3 * np.sin(2 * np.pi * 22 * t)), spl, .6)
[put(fx, pop(260 + 60 * i), spl + .35 + i * .17, .14) for i in range(3)]; [put(fx, pop(1100), spl + x, .16) for x in (.74, .98, 1.22)]
t = tt(.5); put(fx, (np.sin(2 * np.pi * 1900 * t) + .5 * np.sin(2 * np.pi * 2870 * t)) * np.exp(-t * 9), spl + 1.0, .09); put(fx, slam(), spl + 1.0, .16)
[put(fx, bell(79 + n2, .8), t0("yum") - .12 + j * .05, .08) for j, n2 in enumerate((0, 4, 7, 12))]
put(fx, slam(), t0("no") - .06, .32); put(fx, brass(41, .3) * .8, t0("no") - .02, .13)
put(fx, whoosh(.6, 500, 4200), shk, .30); put(fx, wub(.55, 260), shk, .08)
re = T - 2.7
for i in range(n): k = 27 - i % 28; m = 60 + maj[k % 7] + 12 * (k // 7); put(fx, click(), re + i * .030 + .12, .11); put(fx, marimba(m, .3), re + i * .030 + .12, .085)
mixdown(mus, fx)
