"""Can he fit: a game show loop, a rising rumble for each wall, ta-da for a fit, and one enormous splat."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; mus = np.zeros(N); fx = np.zeros(N); H = ep["hits"]; APP = 2.75; BACK = 21.75
def snare(): t = tt(.2); return filt(noise(.2), 1400, "high") * np.exp(-t * 24) * .5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .5
def chip(m, d=.12): t = tt(d); f = hz(m); return filt(np.sign(np.sin(2 * np.pi * f * t)) * .6 + np.sin(2 * np.pi * f * t) * .5, 3800, "low") * fade(d, .004, .05)
def pizz(m, d=.22): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 17)
def squeak(d, f): t = tt(d); w = f * (1 + .10 * np.sin(2 * np.pi * 9 * t) - .28 * t / d); return sweep(w) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 17 * t))) * fade(d, .05, .1)
A = [12, 19, 16, 19, 21, 19, 16, 14]; C = [24, 21, 19, 16, 19, 21, 24, 26]; q = 0
while q * .125 < T:
    t = q * .125; e = q // 2; s = e % 8; bar = (e // 8) % 4; k = 53 + (0, 5, 7, 0)[bar]; on8 = q % 2 == 0; i = next((j for j, h in enumerate(H) if h - 1.9 <= t < h + .1), None)
    if H[3] <= t < BACK + .4:                                     # everything stops
        pass
    elif i is not None:                                           # wall coming: pulse speeds up
        u = (t - H[i] + 1.9) / 2.0
        if on8: put(mus, bass(41 + int(u * 5), .13), t, .34); put(mus, pizz(65 + int(u * 8)), t, .20)
        put(mus, shaker(), t, .06 + .05 * u); (q % 4 == 0 or (u > .6 and on8)) and put(mus, kick(), t, .45); u > .55 and put(mus, snare(), t, .06 + .20 * (u - .5))
    else:
        if q % 4 == 0: put(mus, kick(), t, .56)
        if q % 8 == 4: put(mus, clap(), t, .30)
        if on8: put(mus, bass(k - 12 + (0, 0, 12, 0, 7, 0, 12, 7)[s], .14), t, .30); M = (A if (e // 16) % 2 == 0 else C)[s]; put(mus, marimba(65 + M, .3), t, .19); put(mus, chip(65 + M, .08), t, .03)
        if q % 4 == 2: [put(mus, uke(k + 12 + n), t, .10) for n in (0, 4, 7)]
        put(mus, shaker(), t, .05)
    q += 1
for i, h in enumerate(H):
    put(fx, whoosh(.5, 300, 1800), h - APP, .18); put(fx, slam(), h - APP + .42, .22); d = APP - .4; t = tt(d); u = t / d
    put(fx, filt(noise(d), [60, 380], "band") * u ** 1.5 * fade(d, .1, .06), h - d, .55); put(fx, sweep(90 + 90 * u ** 2) * u * fade(d, .1, .06), h - d, .08)
    for j in range(3): put(fx, chip(72 if j < 2 else 79, .1), h - 1.5 + .5 * j, .07)
    if i < 3:
        put(fx, whoosh(.4, 3200, 500), h - .08, .34); put(fx, whoosh(.5, 900, 200), h + .4, .14); put(fx, slam(), h + 1.0, .16)
        x = h + .48; [put(fx, brass(60 + n + i, .5), x, .085) for n in (0, 4, 7, 12)]; [put(fx, bell(77 + n + i, .7), x + .06 * j, .10) for j, n in enumerate((0, 4, 7, 12, 16))]; put(fx, splash(), x, .16)
put(fx, sweep(300 * 1.5 ** (tt(.3) / .3)) * fade(.3, .02, .1), t0("p1") + .55, .07); put(fx, pop(700), t0("p1") + .72, .3)
put(fx, sweep(260 * 3.0 ** (tt(.4) / .4)) * fade(.4, .02, .06), t0("p2") + .45, .09); put(fx, sweep(800 * .3 ** (tt(.3) / .3)) * fade(.3, .02, .06), H[1] + .45, .06)
put(fx, sweep(620 * .28 ** (tt(.4) / .4)) * fade(.4, .02, .06), t0("p3") + .45, .09); put(fx, wub(.25, 100), t0("p3") + .8, .2); put(fx, boing(260, .4), H[2] + .46, .18)
for j in range(4): put(fx, pop(520 + 110 * j), 16.05 + .25 * j, .28)
h = H[3]; put(fx, slam(), h, .8); put(fx, whoosh(.32, 400, 3800), h, .35); put(fx, wub(.4, 75), h + .32, .45); put(fx, pop(180), h + .33, .7); put(fx, filt(noise(.35), [250, 1600], "band") * np.exp(-tt(.35) * 11), h + .32, .55); put(fx, splash(), h + .33, .2)
put(fx, squeak(.5, 1050), 18.95, .035); put(fx, squeak(.9, 900), 19.95, .045); put(fx, squeak(.4, 700), 20.85, .04); d = .5; put(fx, sweep(700 * .3 ** (tt(d) / d)) * fade(d, .05, .1), 21.25, .07)
t = tt(.16)
for x in (19.3, 19.55): put(fx, filt(np.sign(np.sin(2 * np.pi * (440 - 700 * t) * t)), [500, 2600], "band") * fade(.16, .01, .05), x + .55, .08)
put(fx, sweep(1500 * .3 ** (tt(.42) / .42)) * fade(.42, .05, .04), BACK, .06); put(fx, slam(), BACK + .42, .5); put(fx, boing(230, .5), BACK + .43, .22); [put(fx, bell(96 + 3 * (j % 2), .3), BACK + .6 + .13 * j, .05) for j in range(4)]
mixdown(mus, fx)
