"""Magic Doors: smooth lift music, a ding, then a different band for each world: icy bells, bubbly sea, bouncy jelly, floaty space."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; mus = np.zeros(N); fx = np.zeros(N)
CY = [(1.75, 2.15, 3.25, 3.65), (6.05, 6.45, 7.55, 7.95), (10.25, 10.65, 11.75, 12.15), (14.45, 14.85, 15.2, 15.55), (17.95, 18.15, 19.55, 19.95), (24.35, 24.75, 25.2, 25.6)]
def snare(): t = tt(.2); return filt(noise(.2), 1400, "high") * np.exp(-t * 24) * .5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .5
def pad(m, d): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .6 * np.sin(2 * np.pi * f * 1.004 * t) + .25 * np.sin(4 * np.pi * f * t)) * fade(d, d * .3, d * .4)
def bub(f): t = tt(.11); return sweep(f * (1 + 6 * t)) * np.sin(np.pi * t / .11)
def world(t):
    k = 0
    for i, c in enumerate(CY):
        if t >= c[2]: k = i + 1
        if c[0] + .2 <= t < c[2]: return "crazy" if i == 4 else "lift"
    return ["cabin", "snow", "sea", "jelly", "cabin", "space", "cabin"][k]
prog = [0, 9, 5, 7]; q = 0
while q * .125 < T:
    t = q * .125; e = q // 2; st = e % 8; bar = (e // 8) % 4; k = 53 + prog[bar]; w = world(t); on8, on4 = q % 2 == 0, q % 4 == 0; ch = (0, 3, 7) if prog[bar] == 9 else (0, 4, 7)
    if w in ("cabin", "lift"):                      # smooth lift bossa
        if q % 16 in (0, 6, 12): put(mus, bass(k - 12, .2), t, .30)
        if q % 16 in (2, 5, 8, 11, 14): [put(mus, uke(k + 12 + n, .3), t, .11) for n in ch]
        if on8: put(mus, shaker(), t, .07)
        if w == "cabin" and on8 and st in (0, 2, 3, 5, 6): put(mus, marimba(k + 24 + (0, 0, 4, 7, 0, 9, 7, 4)[st] - (1 if prog[bar] == 9 and st == 2 else 0), .4), t, .20)
    elif w == "snow":
        if on8: put(mus, bell(k + 24 + (0, 7, 12, 7, 14, 12, 7, 12)[st], .7), t, .11); put(mus, filt(noise(.05), 7000, "high") * np.exp(-tt(.05) * 60), t, .12)
        if on4: put(mus, bass(k - 12, .3), t, .24); put(mus, bell(96, .15), t, .03)
    elif w == "sea":
        if on8: put(mus, marimba(k + 12 + (0, 7, 12, 16, 12, 7, 4, 7)[st], .5), t, .22)
        if q % 8 == 0: put(mus, bass(k - 12, .4), t, .32); [put(mus, pad(k + 12 + n, .95), t, .045) for n in ch]
        if q % 3 == 0: put(fx, bub(420 + 90 * (q * 7 % 6)), t + .03, .10)
    elif w == "jelly":
        if on4: put(mus, kick(), t, .62)
        if q % 8 == 4: put(mus, clap(), t, .32)
        if on8: put(mus, bass(k - 12 + (0, 12)[st % 2], .13), t, .32); put(mus, marimba(k + 24 + (0, 4, 7, 12, 9, 7, 4, 7)[st], .3), t, .20)
        if q % 4 == 2: [put(mus, brass(k + 12 + n, .15), t, .065) for n in (0, 4, 7)]
    elif w == "crazy":
        put(mus, marimba(60 + (q * 5) % 13, .14), t, .22); put(mus, shaker(), t, .1); on8 and put(mus, bass(41 + (q % 16) // 2, .1), t, .30); t >= 18.9 and put(mus, snare(), t, .10 + .25 * (t - 18.9))
    elif w == "space":
        if q % 16 == 0: [put(mus, pad(k + n, 2.1), t, .075) for n in (0, 7, 12, 16 if prog[bar] != 9 else 15)]; put(mus, bass(k - 12, .6), t, .28)
        if on8: put(mus, bell(k + 24 + (0, 7, 11 if prog[bar] in (0, 5) else 10, 14, 7, 12, 14, 7)[st], 1.1), t, .075)
    q += 1
for i, (a, b, c, d) in enumerate(CY):
    n = b - a; put(fx, filt(noise(n), [200, 1600], "band") * fade(n, .05, .05), a, .20); put(fx, slam(), b, .34); put(fx, pop(200), b, .2)
    h = c - .35 - b - .05
    if i != 4 and h > .1: put(fx, (np.sin(2 * np.pi * (85 + 40 * tt(h) / h) * tt(h)) + .3 * filt(noise(h), 500, "low")) * fade(h, .08, .08), b + .05, .12)
    put(fx, bell(88, 1.2), c - .32, .24); put(fx, bell(84, 1.2), c - .14, .22); n = d - c; put(fx, filt(noise(n + .1), [300, 2400], "band") * fade(n + .1, .05, .1), c, .20)
put(fx, whoosh(.6, 400, 5000), 3.4, .30); d = 3.0; t = tt(d); put(fx, filt(noise(d), [500, 1500], "band") * (.6 + .4 * np.sin(2 * np.pi * .8 * t)) * fade(d, .3, .4), 3.35, .10)
for x in (4.9, 5.35, 5.75): [put(fx, pop(1500), x + .045 * j, .05) for j in range(6)]            # teeth
put(fx, splash(), 7.7, .34); put(fx, whoosh(.5, 1500, 300), 7.7, .2)
for i in range(4): put(fx, boing(210 + 25 * i, .5), 11.95 + .75 * i, .26)
for i in range(12): put(fx, pop(500 + 55 * i), 16.22 + i * .062, .28); put(fx, bell(72 + i, .25), 16.22 + i * .062, .08)
put(fx, slam(), t0("no") - .08, .20); d = 1.35; t = tt(d); put(fx, (np.sin(2 * np.pi * (70 + 170 * t / d) * t) + .5 * filt(noise(d), 700, "low")) * (.7 + .3 * np.sin(2 * np.pi * 13 * t)) * fade(d, .05, .05), 18.15, .28); put(fx, sweep(300 * 5 ** (t / d)) * fade(d, .1, .05), 18.15, .06)
for i in range(5): put(fx, pop(900), 18.4 + .25 * i, .2)
put(fx, whoosh(1.0, 3000, 250), 19.6, .30); [put(fx, brass(53 + n, .8), 19.62, .07) for n in (0, 7, 12, 16)]; [put(fx, bell(77 + m, 1.0), 19.65 + .09 * j, .12) for j, m in enumerate((0, 4, 7, 12, 16))]
d = 3.0; put(fx, roar(d) * np.sin(np.pi * tt(d) / d), 20.4, .10); d = 1.0; put(fx, theremin(d, 420, 760), 21.0, .05)
mixdown(mus, fx)
