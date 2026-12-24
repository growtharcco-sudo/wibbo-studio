"""Music and effects for "Freeze Dance": a bouncy dance track that is chopped dead on every freeze (tape stop), icy silence, then the drop."""
from synth3d import *
PT = ep["parts"]; t0 = lambda k: B[k]["t0"]; choo = t0("choo") + .16; mus = np.zeros(N); fx = np.zeros(N)
def saw(m, d, br=2400): t = tt(d); f = hz(m); s = sum(((f * k * det * t) % 1 - .5) for k in (1,) for det in (1, 1.006, .994)); return filt(s, br, "low") * np.clip(t / .006, 0, 1) * np.clip((d - t) / .04, 0, 1)
def pluck(m, d=.24): t = tt(d); return saw(m, d, 3600) * np.exp(-t * 11)
def snare(): t = tt(.2); return filt(noise(.2), 1400, "high") * np.exp(-t * 24) * .5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .5
def hat(o=False): d = .16 if o else .045; t = tt(d); return filt(noise(d), 7500, "high") * np.exp(-t * (18 if o else 80)) * .5
ch = [(0, 4, 7), (9 - 12, 0, 4), (5, 9, 12), (7, 11, 14)]; root = [0, -3, 5, 7]
hook = [0, 7, 12, 7, 16, 14, 12, 7, 9, 12, 16, 12, 14, 12, 9, 7]
key = {"groove": 0, "jump": 2, "spin": 3, "wiggle": 5}
dance = [p for p in PT if p[0] != "freeze"]
for name, a, b in dance:
    k = 53 + key[name] + (2 if a > 20 else 0); q = 0
    while a + q * .125 < b - .001:
        t = a + q * .125; e8 = q // 2; st = q % 16; bar = int((t * 2) // 4) % 4; r = k + root[bar]; full = a > 0
        if q % 4 == 0: put(mus, kick(), t, .85); 
        if q % 8 == 4: put(mus, snare(), t, .50); put(mus, clap(), t, .36)
        put(mus, hat(q % 4 == 2), t, .30 if q % 4 == 2 else .14)
        if q % 4 != 0: put(mus, bass(r - 12 - (0 if q % 4 != 3 else 0), .13), t, .40)
        if q % 4 == 2: [put(mus, saw(k + n, .16), t, .10) for n in ch[bar]]
        if name == "groove" or name == "spin": put(mus, pluck(k + 12 + hook[st], .22), t, .13)
        if name == "jump" and q % 2 == 0: put(mus, marimba(k + 12 + hook[(st * 3) % 16], .4), t, .26)
        if name == "wiggle": put(mus, pluck(k + 12 + hook[(st * 5) % 16], .13), t, .13); q % 2 and put(mus, pop(700 + 120 * (st % 5)), t, .10)
        if full and st in (0, 6, 12): [put(mus, brass(k + 12 + n, .22), t, .07) for n in ch[bar]]
        q += 1
    if name == "jump":
        for i in range(7): put(fx, boing(230 + 25 * (i % 3), .34), a + i * .5 + .25, .15)
    if name == "spin":
        for i in range(4): put(fx, whoosh(.7, 400, 2600), a + i * .85, .13)
    if name == "wiggle": put(fx, wub(b - a, 170), a, .09)
# chop the music dead: tape stop into each freeze
m2 = mus.copy()
for name, a, b in PT:
    if name != "freeze": continue
    i, j = int(a * SR), int(b * SR); m2[i:j] = 0; L = int(.20 * SR); u = np.arange(L) / L; src = i - L + np.cumsum(1 - u ** .8 * .98); seg = np.interp(src, np.arange(N), mus); m2[i:i + L] = seg * (1 - u) ** .7 * .8
mus = m2
for name, a, b in PT:
    if name != "freeze": continue
    put(fx, crackle(.16, 30), a, .16); [put(fx, bell(98 - 2 * j, .5), a + .01 + j * .025, .045) for j in range(6)]; put(fx, slam(), a, .34)
    d = b - a - .3; t = tt(d); wind = filt(noise(d), [300, 900], "band") * (.6 + .4 * np.sin(2 * np.pi * .7 * t)) * fade(d, .4, .3); put(fx, wind, a + .25, .035)
    [put(fx, crackle(.12, 4), a + .5 + x, .10) for x in np.arange(0, d - .6, .45)]
    put(fx, whoosh(.32, 400, 4600), b - .32, .30); put(fx, shatter(), b, .30); put(fx, slam(), b, .34)
for x in np.arange(12.6, 13.6, .5): put(fx, pop(1500), x, .05)
s = np.arange(18.75, 19.9, .13)
for j, x in enumerate(s): put(fx, bell(91 + (0, 2, 4, 2)[j % 4], .16), x, .05); put(fx, shaker(), x, .05)
d = choo - t0("ah"); t = tt(d); put(fx, sweep(300 + 900 * (t / d) ** 2) * fade(d, .1, .02), t0("ah"), .045)
put(fx, filt(noise(.7), [350, 5200], "band") * np.exp(-tt(.7) * 6), choo, .62); put(fx, slam(), choo, .85); put(fx, splash(), choo, .2)
for i, x in enumerate((0, .03, .05, .07, .26, .32)): put(fx, slam(), choo + .46 + x, .26); put(fx, bell(88 - 3 * i, .5), choo + .46 + x, .09); put(fx, crackle(.15, 14), choo + .46 + x, .12)
put(fx, slam(), t0("no") - .02, .40); put(fx, brass(41, .3) * .8, t0("no") - .02, .13)
mixdown(mus * 1.05, fx)
