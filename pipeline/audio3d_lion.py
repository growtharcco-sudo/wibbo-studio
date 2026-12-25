"""Shh! Don't wake the lion: soft tiptoe strings and a snore, sudden silence, then a huge crunch, a friendly roar and a cosy ending."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; mus = np.zeros(N); fx = np.zeros(N); SQK, ACH, CR, ROAR, GIVE, EAT = 4.5, 10.65, 16.55, 17.25, 20.15, 20.75
def pizz(m, d=.22): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 17)
def snore(d=1.0, f0=58): t = tt(d); x = 2 * ((f0 * t + 6 * t * t) % 1) - 1; return filt(x, [110, 560], "band") * (.6 + .4 * np.sin(2 * np.pi * 22 * t)) * np.sin(np.pi * t / d) ** 1.3
def blow(d=.8): t = tt(d); return (filt(noise(d), [500, 1500], "band") * .7 + .25 * np.sin(2 * np.pi * (520 - 160 * t / d) * t)) * np.sin(np.pi * t / d) ** 1.5
def growl(d, f0): t = tt(d); f = f0 * (1 + .45 * np.sin(np.pi * np.clip(t / d, 0, 1)) + .02 * np.sin(2 * np.pi * 31 * t)); ph = np.cumsum(f) / SR; x = 2 * (ph % 1) - 1; x = x * (.7 + .3 * np.sin(2 * np.pi * 27 * t)) + .35 * noise(d); return np.tanh(1.5 * (filt(x, [180, 900], "band") * 1.6 + .6 * filt(x, 260, "low") + .5 * filt(x, [1100, 2300], "band")))
tip = [0, 7, 3, 7, 8, 7, 3, 2]; warm = [12, 16, 19, 24, 21, 19, 16, 19]
still = lambda t: SQK - .05 <= t < 6.4 or ACH - .1 <= t < 12.5 or CR - .3 <= t < 18.75
q = 0
while q * .25 < T:
    t = q * .25; s = q % 8
    if not still(t) and t < CR:
        g = .75 if t < 2.2 else 1; put(mus, pizz(53 + tip[s]), t, .26 * g); s % 4 == 2 and put(mus, pizz(77 + tip[(q // 2) % 8], .14), t, .07)
        if 14.0 <= t < 15.4: put(mus, marimba(65 + warm[s], .35), t, .15)
        if t >= 15.4: put(mus, pizz(65 + (q % 2), .12), t + .125, .10)
        if 8.25 <= t < ACH: put(mus, pizz(60 + int((t - 8.25) * 4), .16), t, .16)
    elif 18.75 <= t < 24.2:
        k = 53 + (0, 9, 5, 7)[(q // 8) % 4]; ch = (0, 3, 7) if k == 62 else (0, 4, 7); up = t >= EAT and t < 22.7
        put(mus, marimba(65 + warm[s], .45), t, .16 if up else .11); q % 2 == 0 and put(mus, bass(k - 12, .3), t, .26); q % 2 and [put(mus, uke(k + 12 + n, .4), t, .09) for n in ch]; put(mus, shaker(), t, .05)
        if up: q % 4 == 0 and put(mus, kick(), t, .4); q % 4 == 2 and put(mus, clap(), t, .2)
    elif t >= 24.2: put(mus, pizz(53 + tip[s]), t, .20)
    q += 1
P = T / 10
for i in range(10):
    a = i * P + .35
    if a < SQK - 1 or 6.6 < a < ACH - 1.2 or 12.7 < a < CR - 1.2 or a > 24.2: put(fx, snore(), a, .15); put(fx, blow(), a + 1.15, .06)
for a, b in ((2.2, SQK - .2), (6.6, 8.2), (12.7, 13.9), (24.05, 25.5)):          # tiptoes
    for i, x in enumerate(np.arange(a, b, .2)): put(fx, pop(700 + 160 * (i % 2)), x, .11)
def squeak(): t = tt(.42); f = 1250 + 650 * np.sin(np.pi * t / .42) + 60 * np.sin(2 * np.pi * 34 * t); return sweep(f) * fade(.42, .01, .1) + .25 * sweep(2 * f) * fade(.42, .01, .1)
put(fx, squeak(), SQK, .24); put(fx, pop(500), SQK, .2)
for a, b in ((5.0, 6.2), (11.2, 12.4)):                                            # heartbeats while everyone freezes
    for x in np.arange(a + .3, b, .5): put(fx, slam(), x, .16); put(fx, slam(), x + .14, .10)
put(fx, bell(89, .4), 4.8, .05); put(fx, bell(91, .4), 11.0, .05)
put(fx, sweep(320 + 260 * tt(1.6)) * fade(1.6, .3, .1), 8.3, .035); put(fx, filt(noise(.5), [900, 4200], "band") * np.exp(-tt(.5) * 8), ACH + .16, .40); put(fx, slam(), ACH + .14, .30)
put(fx, blow(.7), 12.5, .16)
put(fx, bell(84, .7), 14.05, .14); put(fx, bell(91, .9), 14.15, .14); put(fx, pop(800), 14.0, .25)
put(fx, slam(), t0("no") - .08, .18); d = .75; put(fx, sweep(260 + 500 * tt(d)) * fade(d, .1, .05), CR - .8, .05)
put(fx, crackle(.6, 60, 900, 5200)[:int(.6 * SR)] * np.exp(-tt(.6) * 5), CR, .62); put(fx, filt(noise(.35), [600, 3500], "band") * np.exp(-tt(.35) * 13), CR, .75); put(fx, slam(), CR, .8); put(fx, crackle(.4, 30, 1200, 6000)[:int(.4 * SR)] * np.exp(-tt(.4) * 7), CR + .2, .30)
put(fx, growl(.5, 70) * fade(.5, .1, .15), 16.82, .14); d = 1.35; put(fx, growl(d, 105) * fade(d, .07, .35), ROAR - .05, .40); put(fx, slam(), ROAR, .4)
for i in range(12): put(fx, pop(1300), ROAR + .15 + i * .1, .04)
[put(mus, pizz(m), 18.72 + i * .1, .2) for i, m in enumerate((72, 67, 64, 60))]; put(fx, boing(300, .4), 18.7, .10)
put(fx, whoosh(.55, 500, 2800), GIVE, .24); put(fx, pop(420), EAT, .35)
for i in range(6): put(fx, crackle(.12, 10, 900, 4500)[:int(.12 * SR)] * np.exp(-tt(.12) * 18), EAT + .02 + i * .175, .22)
[put(fx, bell(77 + m, .8), EAT + .15 + i * .1, .13) for i, m in enumerate((0, 4, 7, 12))]
d = 1.0; t = tt(d); put(fx, growl(d, 62)[::1] * np.sin(np.pi * t / d) ** 2 * .6 + .25 * sweep(300 - 150 * t / d) * np.sin(np.pi * t / d) ** 2, 22.8, .14); put(fx, pop(900), 24.3, .25); put(fx, bell(88, .5), 24.32, .08)
mixdown(mus, fx)
