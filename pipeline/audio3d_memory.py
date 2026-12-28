"""Remember: every friend has a note and a voice. The band plays softly while you watch, then only a clock while you think."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; mus = np.zeros(N); fx = np.zeros(N); RD = ep["rounds"]; CZ = ep["crazy"]
NOTE = dict(duck=77, cat=74, lion=65, wibbo=70)
def snare(): t = tt(.2); return filt(noise(.2), 1400, "high") * np.exp(-t * 24) * .5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .5
def pizz(m, d=.22): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 17)
def quack(f0=430, d=.2): t = tt(d); return filt(np.sign(np.sin(2 * np.pi * (f0 - 600 * t) * t)), [500, 2600], "band") * fade(d, .01, .06)
def meow(f=620, d=.42): t = tt(d); u = t / d; ph = np.cumsum(f * (1 + .55 * np.sin(np.pi * u) - .25 * u)) / SR; x = np.sin(2 * np.pi * ph) + .5 * np.sin(4 * np.pi * ph) + .35 * np.sin(6 * np.pi * ph); return filt(x, [500, 2600], "band") * fade(d, .05, .16)
def growl(d=.48, f0=100): t = tt(d); f = f0 * (1 + .45 * np.sin(np.pi * t / d)); ph = np.cumsum(f) / SR; x = (2 * (ph % 1) - 1) * (.7 + .3 * np.sin(2 * np.pi * 27 * t)) + .3 * noise(d); return np.tanh(1.5 * (filt(x, [180, 900], "band") * 1.6 + .6 * filt(x, 260, "low"))) * fade(d, .04, .16)
def friend(k, x, g=1.0):
    put(fx, marimba(NOTE[k], .5), x, .42 * g); put(fx, bell(NOTE[k] + 12, .5), x, .10 * g); put(fx, pop(300 + 8 * NOTE[k]), x - .02, .34 * g)
    {"duck": lambda: put(fx, quack(), x + .06, .15 * g), "cat": lambda: put(fx, meow(), x + .06, .15 * g), "lion": lambda: put(fx, growl(), x + .06, .24 * g), "wibbo": lambda: None}[k]()
A = [12, 16, 19, 16, 21, 19, 16, 14]; q = 0
quiet = lambda t: any(r["show"][0] - .1 <= t < (r["end"] - 1.0 if r["ans"] else 19.4) for r in RD)
while q * .25 < T:
    t = q * .25; s = q % 8; k = 53 + (0, 5, 7, 0)[(q // 8) % 4]; ri = next((i for i, r in enumerate(RD) if r["show"][0] <= t < r["end"]), 0)
    if quiet(t):                                                  # leave room to remember
        q % 2 == 0 and put(mus, bass(41, .14), t, .18); put(mus, shaker(), t, .05); s in (3, 6) and put(mus, pizz(53, .15), t, .10)
    elif 21.0 <= t < 22.3: q % 2 == 0 and put(mus, pizz(60 - (q // 2) % 3), t, .18)
    else:
        if q % 2 == 0: put(mus, kick(), t, .52); put(mus, bass(k - 12 + (7 if s % 4 == 2 else 0), .2), t, .32)
        else: put(mus, clap(), t, .20); [put(mus, uke(k + 12 + n), t, .12) for n in (0, 4, 7)]
        put(mus, marimba(65 + A[s], .35), t, .17); put(mus, shaker(), t + .125, .06)
    q += 1
for r in RD:
    for k, x in zip(r["order"], r["show"]): friend(k, x)
    for x in r["ask"]: put(fx, pop(1050), x, .28); put(fx, bell(89, .25), x, .07)
    for k, x in zip(r["order"], r["ans"]): friend(k, x, .9)
    if r["ans"]:
        x = r["ans"][-1] + .45; [put(fx, brass(65 + n, .6), x, .09) for n in (0, 4, 7, 12)]; [put(fx, bell(77 + n, .7), x + .06 * j, .11) for j, n in enumerate((0, 4, 7, 12, 16))]; put(fx, splash(), x, .16)
        [put(fx, pop(420 - 40 * i), r["end"] - .25 + .05 * i, .16) for i in range(len(r["ans"]))]
for i, (k, x) in enumerate(CZ): put(fx, marimba(NOTE["wibbo"] + 3 * i, .4), x, .40); put(fx, pop(500 + 120 * i), x, .45); put(fx, boing(240 + 50 * i, .35), x, .18); put(fx, snare(), x, .18)
put(fx, slam(), t0("no") - .06, .22)
for i in range(4): put(fx, pop(560 - 60 * i), 24.35 + .05 * i, .22); put(fx, pop(380 + 70 * i), 25.15 + .09 * i, .20)
put(fx, whoosh(.5, 500, 2200), 24.6, .16); [put(fx, pop(420 - 40 * i), 1.2 + .07 * i, .14) for i in range(4)]
mixdown(mus, fx)
