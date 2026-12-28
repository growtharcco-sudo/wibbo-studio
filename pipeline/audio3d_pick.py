"""This or That: a quiz show bounce, a three second countdown, a cheer for every choice, and a very long stretch."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; mus = np.zeros(N); fx = np.zeros(N); RD = ep["rounds"]; SNAP, BACK = 21.25, 24.95
def snare(): t = tt(.2); return filt(noise(.2), 1400, "high") * np.exp(-t * 24) * .5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .5
def pizz(m, d=.22): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 17)
A = [12, 16, 19, 16, 21, 19, 16, 14]; q = 0
while q * .25 < T:
    t = q * .25; s = q % 8; k = 53 + (0, 5, 7, 0)[(q // 8) % 4]; cd = next((r for r in RD if r["pick"] - 3 <= t < r["pick"]), None)
    if cd:
        u = 3 - (cd["pick"] - t); q % 2 == 0 and put(mus, bass(41 + int(u * 2), .16), t, .30); put(mus, pizz(60 + (0, 3, 7, 3)[q % 4] + int(u * 2)), t, .20); put(mus, shaker(), t, .07); q % 2 == 0 and put(mus, kick(), t, .32)
    elif 18.9 <= t < SNAP + .3: pass
    else:
        if q % 2 == 0: put(mus, kick(), t, .52); put(mus, bass(k - 12 + (7 if s % 4 == 2 else 0), .2), t, .32)
        else: put(mus, clap(), t, .22); [put(mus, uke(k + 12 + n), t, .12) for n in (0, 4, 7)]
        put(mus, marimba(65 + A[s], .35), t, .18); put(mus, shaker(), t + .125, .06)
    q += 1
for i, r in enumerate(RD):
    p = r["pick"]
    for j in range(3): put(fx, bell(84 + 2 * j, .3), p - 3 + j, .13); put(fx, pop(900 + 120 * j), p - 3 + j, .22)
    if i: put(fx, whoosh(.42, 400, 2600), r["s"], .30); put(fx, pop(330), r["s"] + .66, .4); put(fx, boing(250, .35), r["s"] + .67, .16); put(fx, slam(), r["s"] + .42, .2)
    if i < 3: [put(fx, brass(60 + n + 2 * i, .55), p + .04, .09) for n in (0, 4, 7, 12)]; [put(fx, bell(77 + n + 2 * i, .7), p + .05 + .06 * j, .11) for j, n in enumerate((0, 4, 7, 12, 16))]; put(fx, splash(), p + .42, .15); put(fx, boing(300, .3), p, .12)
d = SNAP - 18.85; t = tt(d); put(fx, sweep(150 + 260 * (t / d) ** .5 + 14 * np.sin(2 * np.pi * 9 * t)) * fade(d, .1, .02), 18.85, .10); put(fx, filt(noise(d), [300, 900], "band") * (.4 + .6 * np.abs(np.sin(2 * np.pi * 5 * t))) * fade(d, .3, .05), 18.85, .05)
put(fx, boing(150, .9), SNAP, .42); put(fx, slam(), SNAP, .45); put(fx, whoosh(.5, 500, 3000), SNAP, .22); put(fx, pop(420), SNAP + .62, .35); put(fx, pop(520), SNAP + .66, .30)
put(fx, whoosh(.42, 400, 2600), BACK, .28); put(fx, pop(330), BACK + .66, .35)
mixdown(mus, fx)
