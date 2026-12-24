"""Music and effects for "Where's Wibbo?" (cup game): sneaky plucks, faster every level, a ticking clock while kids guess, silence for the duck."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; t1 = lambda k: B[k]["t1"]
bang = t0("fall") + .34; mus = np.zeros(N); fx = np.zeros(N)
def pizz(m, d=.22): return uke(m, .42)[:int(d * SR)] * np.exp(-tt(d) * 9)
prog = [0, 0, 5, 7]; tune = [[0, 7, 12, 7, 15, 12, 7, 3], [0, 7, 12, 15, 19, 15, 12, 7], [5, 12, 17, 12, 20, 17, 12, 8], [7, 14, 19, 14, 17, 14, 11, 7]]; happy = [[12, 16, 19, 16, 21, 19, 16, 12], [12, 16, 19, 24, 21, 19, 16, 19], [17, 21, 24, 21, 26, 24, 21, 17], [19, 23, 26, 23, 24, 23, 19, 14]]
q = 0
while q * .125 < T:
    t = q * .125; q8 = q // 2; bar = (q8 // 8) % 4; st = q8 % 8; on8 = q % 2 == 0; on4 = q % 4 == 0
    think = any(t0("k" + i) - .02 <= t < t1("k" + i) for i in "123"); quiet = t0("v3") - .02 <= t < bang
    lvl = 3 if t0("n3") <= t < t0("v3") else 2 if t0("n2") <= t < t0("n3") else 1; key = {1: 0, 2: 2, 3: 4}[lvl]; shuf = t0("s2") <= t < t1("s2") or t0("s3") <= t < t1("s3")
    if t >= bang or t < t1("d1") or t0("v1") <= t < t0("n2") or t0("v2") <= t < t0("n3"):   # bright, happy groove
        k = 7 if t >= bang else key; r = 48 + prog[bar] + k
        if on4: put(mus, kick(), t, .6); put(mus, bass(r - 12), t, .34)
        if on8 and st % 2: [put(mus, uke(r + n), t + j * .008, .11) for j, n in enumerate((12, 16, 19, 24))]
        if on8 and st % 4 == 2: put(mus, clap(), t, .32)
        if on8: put(mus, marimba(60 + happy[bar][st] + k), t, .17); put(mus, shaker(), t, .06)
        if t >= bang and on8 and st in (0, 3): put(mus, brass(r + 12 + (4 if st else 0)), t, .15)
    elif not think and not quiet:                                                       # sneaky shuffle music
        r = 45 + key
        if on8: put(mus, pizz(r + 12 + tune[bar][st]), t, .42); st in (0, 3, 6) and put(mus, bass(r + tune[bar][0] - 0, .2), t, .36)
        if lvl >= 2 and q % 2: put(mus, pizz(r + 24 + tune[bar][st]), t, .20)
        if on4: put(mus, kick(), t, .5 + .06 * lvl)
        if on8 and st % 4 == 2: put(mus, clap(), t, .18 + .05 * lvl)
        put(mus, shaker(), t, .05 + .02 * lvl)
        if lvl == 3 and shuf: u = seg = (t - t0("s3")) / (t1("s3") - t0("s3")); put(mus, bass(r + (0 if q % 2 else 12), .11), t, .24); put(mus, clap(), t, .05 + .16 * u)
    q += 1
# --- cups: slam, slide, clack, lift ---
def clack(f=900): t = tt(.07); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 70) + .5 * filt(noise(.07), [1200, 6000], "band") * np.exp(-t * 90))
def slide(d): t = tt(d); return filt(noise(d), [500, 2600], "band") * np.sin(np.pi * t / d) ** .8
def tick(hi): t = tt(.05); f = 1900 if hi else 1350; return np.sin(2 * np.pi * f * t) * np.exp(-t * 90)
def tada(k): [put(fx, brass(60 + k + n, .5), t, .10) for n in (0, 4, 7, 12) for t in [now]]
for k in ("d1", "d2", "d3"): put(fx, whoosh(.22, 2600, 500), t1(k) - .22, .22); put(fx, slam(), t1(k) - .03, .62); put(fx, clack(420), t1(k) - .03, .4)
n = {"s1": [1] * 3, "s2": [1] * 7, "s3": [1.3, 1.2, 1, 1, 1.2, 1, 1, .9, .9]}; hops = {("s2", 2), ("s2", 5), ("s3", 5), ("s3", 7)}
for s, L in n.items():
    a, d = t0(s), t1(s) - t0(s); t = a
    for i, x in enumerate(L):
        w = x / sum(L) * d; put(fx, slide(w), t, .30); put(fx, whoosh(max(.12, w * .9), 700, 2600), t, .15); put(fx, clack(760 + 90 * (i % 3)), t + w - .02, .30)
        if (s, i) in hops: put(fx, boing(260, .4), t, .13); put(fx, slam(), t + w - .02, .22)
        if s == "s3" and i == 3: e = t - .02; put(fx, theremin(.42, 700, 1900), e, .035); put(fx, pop(900), e, .10)      # a tiny, honest clue: he slips out here
        t += w
for i in range(2): put(fx, whoosh(.24, 2400, 500), t0("d3") - .03 + i * .12, .2); put(fx, slam(), t0("d3") + .20 + i * .12, .36)
for a in ("1", "2"): [put(fx, pop(480 + 130 * j), t0("a" + a) + (t1("a" + a) - t0("a" + a)) * x, .30) for j, x in enumerate((0, .30, .62))]
for k in "123":
    a, b = t0("k" + k), t1("k" + k); m = max(3, round((b - a) / .235)); [put(fx, tick(i % 2 == 0), a + i * (b - a) / m, .34) for i in range(m)]
    t = tt(b - a); put(fx, filt(noise(b - a), [120, 420], "band") * (t / t[-1]) ** 1.5 * (.6 + .4 * np.sign(np.sin(2 * np.pi * 16 * t))), a, .42)
for i, k in enumerate(("v1", "v2")): now = t0(k); put(fx, whoosh(.3, 500, 3600), now - .03, .26); put(fx, pop(420), now + .02, .4); tada(2 * i); [put(fx, bell(79 + 2 * i + x), now + .06 + j * .055, .09) for j, x in enumerate((0, 4, 7, 12, 16, 19))]; put(fx, boing(200), now + .06, .13)
put(fx, whoosh(.3, 500, 3600), t0("v3") - .06, .26); put(fx, pop(300), t0("v3") - .02, .4)
for i, f in enumerate((311, 293, 277, 246)): d = .24 if i < 3 else .5; t = tt(d); w = filt(sum(np.sin(2 * np.pi * f * k * t * (1 + .006 * np.sin(2 * np.pi * 5.5 * t))) / k for k in range(1, 9)), 1500, "low") * fade(d, .02, .06); put(fx, w, t0("n4") - .02 + i * .2, .045)   # sad little wah-wah under "That's not Wibbo!"
[put(fx, pop(500 + 110 * i), t0("n4") + .06 * i, .30) for i in range(5)]
d = .34; t = tt(d); put(fx, sweep(1500 - 1000 * t / d) * fade(d, .02, .08), t0("boo") - .32, .11); put(fx, boing(150, .8), t0("boo") - .02, .24)
put(fx, slam(), t0("no") - .02, .36); put(fx, brass(41, .3) * .8, t0("no") - .02, .12)
d = .36; t = tt(d); put(fx, sweep(1300 - 900 * (t / d) ** .7) * fade(d, .02, .05), t0("fall") - .02, .12)
put(fx, slam(), bang - .02, .9); put(fx, splash(), bang, .3); [put(fx, bell(79 + x), bang + .08 + j * .05, .10) for j, x in enumerate((0, 4, 7, 12, 16, 19, 24))]; [put(fx, clack(500 + 700 * rng.random()), bang + .05 + rng.random() * .8, .25) for _ in range(12)]
now = bang; tada(7); lp = T - .6; put(fx, whoosh(.5, 400, 3600), lp, .20); [put(fx, slam(), lp + .38 + i * .05, .22) for i in (0, 2)]
mixdown(mus, fx)
