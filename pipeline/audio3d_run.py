"""Music and effects for "Doughnut Run": fast chase music, footsteps, coins like a video game, and a doughnut that rumbles."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; mus = np.zeros(N); fx = np.zeros(N); MV = ep["moves"]; STOP, GO = ep["stop"], ep["go"]; plop = 19.35; ch = (20.55, 20.87, 21.19); burpT = 21.45
def pluck(m, d=.16):
    t = tt(d); f = hz(m); return filt(np.sign(np.sin(2 * np.pi * f * t)) * .5 + .5 * (2 * ((f * t) % 1) - 1), 3400, "low") * np.exp(-t * 13) * np.clip(t / .003, 0, 1)
def snare(): t = tt(.18); return filt(noise(.18), 1500, "high") * np.exp(-t * 26) * .5 + np.sin(2 * np.pi * 200 * t) * np.exp(-t * 32) * .5
def hat(): t = tt(.04); return filt(noise(.04), 7500, "high") * np.exp(-t * 85) * .5
prog = [0, 0, 8, 10, 0, 0, 5, 7]; mel = [12, 0, 15, 19, 0, 19, 20, 19, 17, 0, 15, 17, 0, 15, 14, 10, 12, 0, 15, 19, 0, 24, 22, 19, 20, 19, 17, 15, 14, 0, 14, 0]
sect = lambda t: 0 if t < 5.5 else 2 if t < 11.1 else 4 if t < STOP else 0
q = 0
while q * .125 < T:
    t = q * .125; e8 = q // 2; st = e8 % 8
    if STOP <= t < 23.5: q += 1; continue
    k = 45 + sect(t); r = k + prog[(e8 // 8) % 8]; on8 = q % 2 == 0
    if q % 4 == 0: put(mus, kick(), t, .72)
    if q % 8 == 4: put(mus, snare(), t, .46); put(mus, clap(), t, .24)
    put(mus, hat(), t, .20 if on8 else .11)
    put(mus, bass(r - (0 if q % 4 != 2 else -12), .11), t, .34)                # galloping bass
    if on8 and mel[e8 % 32]: put(mus, pluck(k + 12 + mel[e8 % 32], .2), t, .15); put(mus, marimba(k + 24 + mel[e8 % 32], .3), t, .08)
    if e8 % 4 == 0 and on8: [put(mus, brass(r + 12 + n, .2), t, .06) for n in (0, 7, 12)]
    if t > 11: put(mus, pluck(k + 24 + (0, 7, 12, 15)[q % 4], .09), t, .045)
    q += 1
# sneaky rest music while he puffs and eats
for i, n in enumerate((0, 7, 3, 7, 0, 7, 3, 2)): put(mus, pluck(57 + n, .2), 18.5 + i * .5, .09); put(mus, bass(33 + (0 if i % 2 == 0 else 7), .22), 18.5 + i * .5, .20)
# running
def step(): t = tt(.05); return filt(noise(.05), [500, 2600], "band") * np.exp(-t * 90)
for x in np.arange(0, T, .25):
    if x < STOP or x > GO: put(fx, step(), x, .22)
def rumble(d): t = tt(d); return (filt(noise(d), [40, 170], "band") * 2.2 + .35 * np.sin(2 * np.pi * 43 * t)) * (.75 + .25 * np.sin(2 * np.pi * 4 * t))
R1 = rumble(11.6); R1 *= np.interp(tt(11.6), [0, 10.8, 11.6], [1, 1, 0]); put(fx, R1, 0, .26)
R2 = rumble(1.3) * fade(1.3, .6, .1); put(fx, R2, 17.0, .24); R3 = rumble(T - 22.6); R3 *= np.interp(tt(T - 22.6), [0, 1.6, T - 22.6], [0, 1, 1]); put(fx, R3, 22.6, .34)
c = 0
for (k, m) in MV:
    for j, d in enumerate((-.22, 0, .22)): put(fx, bell(88 + j * 2 + (c // 6), .5), m + d, .11); put(fx, bell(95 + j * 2 + (c // 6), .4), m + d + .05, .08); c += 1
    if k == "jump": put(fx, boing(240, .42), m - .46, .20); put(fx, whoosh(.3, 500, 2400), m - .4, .12); put(fx, slam(), m + .42, .26)
    if k == "duck": d = .3; t = tt(d); put(fx, sweep(900 - 620 * (t / d)) * fade(d, .02, .08), m - .38, .12); put(fx, whoosh(.36, 2600, 600), m - .15, .22)
    if k in ("left", "right"): put(fx, whoosh(.36, 500, 3200), m - .62, .24); put(fx, wub(.35, 210), m - .05, .06)
for x in (5.45, 11.0, 17.1): put(fx, whoosh(.9, 400, 3000), x, .16)
d = .6; t = tt(d); put(fx, filt(noise(d), [1400, 4200], "band") * (.6 + .4 * np.sin(2 * np.pi * 34 * t)) * fade(d, .02, .3), STOP, .24); put(fx, sweep(1250 + 90 * np.sin(2 * np.pi * 30 * t) - 300 * t) * fade(d, .02, .3), STOP, .05)
d = plop - 18.2; t = tt(d); put(fx, sweep(1500 * (.24 ** (t / d))) * fade(d, .1, .04), 18.2, .10); put(fx, slam(), plop, .85); put(fx, boing(120, .8), plop + .04, .26); put(fx, splash(), plop, .16)
[put(fx, bell(79 + n, .8), t0("yum") - .1 + j * .05, .08) for j, n in enumerate((0, 4, 7, 12))]
def crunch(): d = .26; t = tt(d); return crackle(.16, 34, 700, 3600)[:len(t)] * .8 + filt(noise(d), [250, 2200], "band") * np.exp(-t * 18) * .8
for x in ch: put(fx, crunch(), x, .62); put(fx, pop(340), x, .25)
put(fx, gulp(), 21.27, .26); put(fx, burp(), burpT, .46)
put(fx, slam(), t0("no") - .06, .32); put(fx, brass(41, .3) * .8, t0("no") - .02, .13)
[put(fx, brass(50 + i, .16), 22.9 + i * .14, .09) for i in range(4)]
mixdown(mus, fx)
