"""Surprise Eggs: a skipping tune that stops for three claps, crack, and a different little fanfare for each baby."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; mus = np.zeros(N); fx = np.zeros(N); C, HA = ep["claps"], ep["hatch"]; NEW, OUT = 25.2, 24.0
def snare(): t = tt(.2); return filt(noise(.2), 1400, "high") * np.exp(-t * 24) * .5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .5
def pizz(m, d=.22): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 17)
def cheep(f=2300): t = tt(.13); return sweep(f + 900 * np.sin(np.pi * t / .13)) * fade(.13, .01, .05)
def crk(d, g): return crackle(d, 45, 1200, 6500)[:int(d * SR)] * np.exp(-tt(d) * 7) * g
A = [12, 16, 19, 16, 21, 19, 16, 14]; q = 0
clapz = lambda t: any(c[0] - .12 <= t < h for c, h in zip(C, HA))
while q * .25 < T:
    t = q * .25; s = q % 8; k = 53 + (0, 5, 7, 0)[(q // 8) % 4]
    if clapz(t):                                                 # drum circle under the claps
        put(mus, shaker(), t, .06); s % 2 == 0 and put(mus, bass(41, .15), t, .24)
        i = next(j for j, h in enumerate(HA) if t < h); u = t - C[i][0]
        put(mus, pizz(60 + int(max(0, u) * 4), .18), t, .16)
    elif 13.9 <= t < 15.3: put(mus, pizz(53 + (q % 2), .2), t, .2) if q % 2 == 0 else None
    elif HA[2] <= t < HA[2] + .6: pass
    else:
        big = t >= HA[2]
        if q % 2 == 0: put(mus, kick(), t, .5 if big else .38); put(mus, bass(k - 12 + (7 if s % 4 == 2 else 0), .2), t, .30)
        else: put(mus, clap(), t, .13); [put(mus, uke(k + 12 + n), t, .11) for n in (0, 4, 7)]
        put(mus, marimba(65 + A[s], .35), t, .18); put(mus, shaker(), t + .125, .05); big and put(mus, brass(53 + A[s], .2), t, .045)
    q += 1
for i, c in enumerate(C):
    for j, x in enumerate(c):
        put(fx, clap(), x, .95); put(fx, clap(), x + .012, .5); put(fx, crk(.25 + .1 * j, .30 + .10 * j), x + .05, .8); put(fx, pop([420, 190, 900][i]), x + .03, .25)
    d = HA[i] - c[2] - .14; put(fx, wub(max(.2, d), 90), c[2] + .14, .10); put(fx, sweep(300 * 3 ** (tt(d) / d)) * fade(d, .05, .03), c[2] + .14, .05)
for i, h in enumerate(HA):
    put(fx, crk(.7, .7), h, 1.0); put(fx, pop([600, 260, 900][i]), h, .5); put(fx, slam(), h, [.3, .5, .85][i]); put(fx, splash(), h, [.14, .2, .4][i])
[put(fx, bell(77 + n, .7), 4.35 + .07 * i, .12) for i, n in enumerate((0, 4, 7, 12))]
for x in (4.5, 4.62, 5.65, 5.8, 9.2 + .7, 17.4): put(fx, cheep(), x, .08)
put(fx, sweep(1500 * .25 ** (tt(.5) / .5)) * fade(.5, .05, .05), 6.12, .08); put(fx, slam(), 6.6, .85); put(fx, kick(), 6.6, .9); put(fx, boing(150, .5), 6.62, .2)
d = .9; put(fx, sweep(900 * .3 ** (tt(d) / d)) * fade(d, .05, .1), 9.6, .05); [put(fx, bell(96 + n, .35), 10.05 + .09 * i, .10) for i, n in enumerate((0, 4, 7))]
for x in (10.9 + .5, 11.6): put(fx, cheep(1700), x, .05)
for i, x in enumerate((12.55, 12.72, 12.9, 13.05)): put(fx, pop(1100 - 60 * i), x, .22 - .03 * i)
put(fx, whoosh(.4, 500, 2200), 13.45, .14); put(fx, slam(), t0("no") - .06, .2); put(fx, whoosh(.4, 2200, 500), 15.0, .12)
put(fx, roar(1.4) * fade(1.4, .02, 1.0), HA[2], .20); [put(fx, brass(53 + n, 1.0), HA[2] + .12, .11) for n in (0, 4, 7, 12, 16)]
for x in (18.6, 19.0, 19.4): put(fx, slam(), x, .34); put(fx, wub(.25, 70), x, .16)
d = .55; t = tt(d); put(fx, sweep(210 + 90 * np.sin(np.pi * t / d)) * fade(d, .1, .2), 19.45, .07)
for i in range(8): put(fx, bell(84 + (0, 4, 7, 9, 12, 16, 19, 24)[i], .7), 20.4 + i * .17, .08)
for x in (20.8, 21.15, 21.5): put(fx, wub(.22, 210), x, .10)
put(fx, whoosh(.7, 1800, 300), OUT, .22); [put(fx, pop(520 + 70 * i), OUT + .12 * i, .14) for i in range(5)]
put(fx, sweep(1700 * .3 ** (tt(.4) / .4)) * fade(.4, .05, .05), NEW - .4, .06); put(fx, pop(420), NEW, .45); put(fx, slam(), NEW, .22); put(fx, boing(330, .3), NEW + .02, .12)
mixdown(mus, fx)
