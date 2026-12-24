"""Music and effects for "Colour Lab": curious plucks, gurgling pours, a tick while kids guess and a bright chord for every new colour."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; mus = np.zeros(N); fx = np.zeros(N); RD = ep["rounds"]; ALL, ER, CL = ep["all"], ep["erupt"], ep["clean"]
def pizz(m, d=.22): return uke(m, .42)[:int(d * SR)] * np.exp(-tt(d) * 9)
prog = [0, 5, 9, 7]; tune = [0, 7, 12, 16, 19, 16, 12, 7, 5, 12, 17, 21, 24, 21, 17, 12]; q = 0
def guess(t): return any(r["t"] + 1.75 <= t < r["t"] + 3.1 for r in RD)
while q * .125 < T:
    t = q * .125; e8 = q // 2; st = e8 % 8; bar = (e8 // 8) % 4; on8 = q % 2 == 0; on4 = q % 4 == 0; ri = sum(t >= r["t"] for r in RD); k = max(0, ri - 1); r = 48 + k + (prog[bar] if prog[bar] != 9 else -3)
    if guess(t) or 18.6 <= t < ER + 1.1: q += 1; continue
    joy = any(r2["t"] + 3.1 <= t < r2["t"] + 4.9 for r2 in RD) or t >= ER + 1.1
    if on8: put(mus, pizz(r + 12 + tune[e8 % 16] % 24), t, .26 if not joy else .16)
    if on8 and st in (0, 3, 6): put(mus, bass(r - 12, .2), t, .30)
    if on4: put(mus, kick(), t, .52 if joy else .34)
    if on8 and st % 4 == 2: put(mus, clap(), t, .28 if joy else .12)
    if joy and on8 and st % 2: [put(mus, uke(r + n), t + j * .006, .11) for j, n in enumerate((12, 16, 19, 24))]
    if joy and on8: put(mus, marimba(72 + k + (12, 7, 16, 12, 19, 16, 12, 7)[st], .4), t, .15)
    put(mus, shaker(), t, .05)
    q += 1
def pour(d, f0):   # gurgle: filtered noise plus lots of small rising bubbles, pitch climbs as the flask fills
    t = tt(d + .15); o = filt(noise(d + .15), [350, 2200], "band") * .28 * fade(d + .15, .05, .15)
    for i in range(int(d * 26)): x = rng.random() * d; e = .045 + .03 * rng.random(); z = tt(e); f = f0 * (1 + .7 * x / d) * (.8 + .5 * rng.random()); put_local(o, np.sin(2 * np.pi * (f * z + 2600 * z * z)) * np.sin(np.pi * z / e), x, .30)
    return o
def pump(f): t = tt(.05); return np.sin(2 * np.pi * f * t) * np.exp(-t * 90)
for i, r in enumerate(RD):
    s = r["t"]
    for j, x in enumerate((s - .33, s + .52)): put(fx, whoosh(.3, 600, 2600), x, .13); put(fx, pop(620 + 140 * j), x + .24, .14)
    put(fx, pour(.82, 340 + 20 * i), s + .06, .40); put(fx, pour(.82, 520 + 20 * i), s + .92, .42)
    d = 1.35; t = tt(d); put(fx, sweep(220 + 420 * (t / d) ** 1.4 + (30 + 40 * t / d) * np.sin(2 * np.pi * (5 + 5 * t / d) * t)) * fade(d, .15, .03), s + 1.75, .065)
    for n in range(6): put(fx, pump(1900 if n % 2 == 0 else 1350), s + 1.78 + n * .22, .26)
    for n in range(12): put(fx, pop(420 + 500 * rng.random()), s + 1.8 + rng.random() * 1.2, .09)
    v = s + 3.10; [put(fx, brass(60 + i + n, .55), v, .055) for n in (0, 4, 7, 12)]; [put(fx, bell(79 + i + n, .9), v + .02 + j * .05, .085) for j, n in enumerate((0, 4, 7, 12, 16, 19))]; put(fx, slam(), v, .16)
    t = tt(.7); put(fx, sweep(260 + 520 * t / .7 + 25 * np.sin(2 * np.pi * 9 * t)) * fade(.7, .05, .02), s + 3.24, .06)
    put(fx, pop(300), s + 3.95, .55); put(fx, splash(), s + 3.95, .55)
    t = tt(.5); put(fx, sweep(900 - 650 * t / .5) * (.6 + .4 * np.sin(2 * np.pi * 17 * t)) * fade(.5, .03, .1), s + 4.3, .05); put(fx, whoosh(.4, 700, 3600), s + 4.6, .13)
for i, x in enumerate((17.55, 17.70, 17.85)): put(fx, whoosh(.3, 600, 2800), x - .33, .16); put(fx, pour(1.1, 320 + 120 * i), x + .05, .34)
d = ER - 18.5; t = tt(d); u = t / d; put(fx, (filt(noise(d), [50, 260], "band") * 2 + .3 * np.sin(2 * np.pi * 45 * t)) * u ** 1.3 * fade(d, .1, .02), 18.5, .62); put(fx, sweep(180 + 900 * u ** 2 + 30 * np.sin(2 * np.pi * 11 * t)) * u * fade(d, .1, .02), 18.5, .10)
for n in range(26): x = 18.5 + d * (n / 26) ** .7; put(fx, pop(300 + 700 * rng.random()), x, .10 + .10 * n / 26)
put(fx, slam(), t0("no") - .06, .28)
put(fx, slam(), ER, 1.0); put(fx, splash(), ER, .8); put(fx, filt(noise(1.0), [120, 1800], "band") * np.exp(-tt(1.0) * 4), ER, .55); put(fx, splash(), ER + .17, .9); put(fx, slam(), ER + .17, .6)
d = 1.2; t = tt(d); put(fx, sweep(700 * (.35 ** (t / d)) + 20 * np.sin(2 * np.pi * 7 * t)) * fade(d, .1, .2), ER + .35, .06); [put(fx, pop(900 - 60 * i), ER + .45 + i * .09, .08) for i in range(9)]
v = t0("br") - .02; [put(fx, bell(72 + n, .9), v + j * .055, .09) for j, n in enumerate((0, 2, 4, 5, 7, 9, 11, 12, 16, 19))]; [put(fx, brass(60 + n, .6), v, .08) for n in (0, 4, 7, 12)]
put(fx, whoosh(.6, 500, 4200), CL, .30); put(fx, wub(.55, 260), CL, .08); put(fx, splash(), CL + .12, .25)
mixdown(mus, fx)
