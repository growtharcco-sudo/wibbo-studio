"""Music and effects for the New Year countdown: a drum hit on every number, tension that climbs, a rocket, and a party groove with far-away fireworks."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; mus = np.zeros(N); fx = np.zeros(N); NU = ep["nums"]; GO, WR, WD, HM = ep["go"], ep["write"], ep["written"], ep["home"]
def tim(m=38): t = tt(.7); f = hz(m); return np.sin(2 * np.pi * (f * t + 4 * np.exp(-t * 24) * t)) * np.exp(-t * 5.5) + .25 * filt(noise(.7), 900, "low") * np.exp(-t * 18)
def snare(): t = tt(.2); return filt(noise(.2), 1400, "high") * np.exp(-t * 24) * .5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .5
prog = [0, 5, 7, 5]; tune = [12, 16, 19, 24, 21, 19, 16, 19, 17, 21, 24, 29, 28, 24, 21, 19]; asleep = lambda t: 9.3 <= t < 11.95
q = 0
while q * .125 < T:
    t = q * .125; e8 = q // 2; st = e8 % 8; bar = (e8 // 8) % 4; on8 = q % 2 == 0; on4 = q % 4 == 0; ni = sum(t >= x[1] for x in NU)
    if t < 2:
        if on8: put(mus, marimba(60 + tune[e8 % 16], .4), t, .20); on4 and put(mus, kick(), t, .4); e8 % 2 and [put(mus, uke(60 + n), t, .09) for n in (0, 4, 7)]
    elif t < GO and not asleep(t):       # the ground note climbs a step with every number
        k = 41 + min(ni, 8)
        if on8: put(mus, bass(k, .18), t, .30); put(mus, uke(k + 12 + (0, 7, 12, 7)[e8 % 4], .3)[:int(.2 * SR)] * np.exp(-tt(.2) * 10), t, .22)
        put(mus, shaker(), t, .05 + .004 * ni)
        if ni >= 4 and q % 4 == 2: put(mus, clap(), t, .16 + .015 * ni)
        if t >= 12: put(mus, snare(), t, .06 + .20 * (t - 12) / 2)
    elif WD - .05 <= t < T - .6 or t >= T - .3:   # party
        r = 53 + prog[bar]
        if on4: put(mus, kick(), t, .74)
        if q % 8 == 4: put(mus, snare(), t, .40); put(mus, clap(), t, .32)
        if q % 4: put(mus, bass(r - 12, .13), t, .32)
        if q % 4 == 2: [put(mus, brass(r + 12 + n, .20), t, .075) for n in (0, 4, 7)]
        if on8: put(mus, marimba(65 + tune[e8 % 16], .4), t, .20); put(mus, bell(77 + tune[e8 % 16], .5), t, .035)
        put(mus, shaker(), t, .07)
    elif WR <= t < WD and on8:              # sparkling run while the rocket writes
        i = int((t - WR) / .25); put(mus, bell(72 + (0, 4, 7, 11, 12, 16, 19, 23)[i % 8] + 5 * (i // 8), .9), t, .12); i % 4 == 0 and [put(mus, uke(60 + n + 5 * (i // 8), 1.0), t, .12) for n in (0, 4, 7)]; put(mus, shaker(), t, .05)
    q += 1
for i, (n, x) in enumerate(NU):
    put(fx, tim(36 + min(i, 8)), x - .01, .62); put(fx, slam(), x, .20); [put(fx, brass(48 + i + m, .30), x, .045) for m in (0, 7, 12)]; put(fx, pop(500 + 70 * i), x + .02, .22); put(fx, bell(79 + i, .5), x + .03, .07); put(fx, whoosh(.2, 600, 3000), x - .2, .11)
    if 4 <= n <= 9: put(fx, boing(230 + 25 * i, .34), x - .26, .10)
d = .7; t = tt(d); put(fx, sweep(330 + 180 * np.sin(np.pi * t / d)) * fade(d, .15, .25), 7.35, .045)
put(fx, sweep(620 * (.36 ** (tt(1.0)))) * fade(1.0, .05, .3), 9.35, .06)
def snore(): t = tt(.62); return filt(2 * ((62 * t + 3 * t * t) % 1) - 1, [120, 620], "band") * (.55 + .45 * np.sin(2 * np.pi * 27 * t)) * np.sin(np.pi * t / .62) ** 1.2
put(fx, snore(), 9.62, .20); put(fx, snore(), 10.98 - .32, .10)
put(fx, slam(), t0("no") - .08, .24); put(fx, boing(330, .5), 11.15, .20); put(fx, pop(900), 11.14, .30)
# lift-off
d = 2.7; t = tt(d); R = roar(d) * np.interp(t, [0, .25, 1.4, d], [.5, 1, .8, 0]); put(fx, R, GO - .1, .62); put(fx, slam(), GO, .9); put(fx, filt(noise(d), [35, 150], "band") * np.interp(t, [0, .2, d], [0, 1, 0]) * 2.4, GO - .05, .5); put(fx, sweep(150 + 1500 * (t / d) ** 1.6) * fade(d, .1, .3), GO, .06)
for x in (15.05, 15.3, 15.5, 15.7, 15.9): put(fx, whoosh(.22, 700, 3400), x, .15)
d = WD - WR; t = tt(d); put(fx, sweep(620 + 260 * np.sin(2 * np.pi * .62 * t) + 90 * np.sin(2 * np.pi * 1.7 * t)) * fade(d, .15, .2), WR, .035); put(fx, filt(noise(d), 5200, "high") * (.5 + .5 * np.sin(2 * np.pi * 7 * t)) * fade(d, .2, .3), WR, .045)
[put(fx, brass(53 + n, .8), WD + .08, .10) for n in (0, 4, 7, 12, 16)]; put(fx, splash(), WD + .08, .3); put(fx, tim(41), WD + .08, .6)
for i, x in enumerate((20.0, 20.35, 20.8, 21.3, 21.6, 22.0, 22.35, 22.8, 23.2, 23.45)):   # soft, far away
    put(fx, filt(noise(.6), 700, "low") * np.exp(-tt(.6) * 9) * 1.6, x, .22); put(fx, crackle(.6, 26, 2200, 7000)[:int(.6 * SR)] * np.exp(-tt(.6) * 2.2), x + .12, .06)
d = T - .55 - HM; t = tt(d); put(fx, roar(d) * np.interp(t, [0, .4, d], [.3, .6, 1]), HM, .38); put(fx, sweep(1300 - 950 * t / d) * fade(d, .1, .05), HM, .06); put(fx, slam(), T - .55, .6); put(fx, filt(noise(.4), 1800, "high") * np.exp(-tt(.4) * 7), T - .5, .16)
mixdown(mus, fx)
