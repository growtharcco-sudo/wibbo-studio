"""To the Rescue: a bouncy walk, and each vehicle brings its own engine, tune and mistake. Nee-naw saves the day."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; mus = np.zeros(N); fx = np.zeros(N)
def snare(): t = tt(.2); return filt(noise(.2), 1400, "high") * np.exp(-t * 24) * .5 + np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * .5
def pizz(m, d=.22): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 17)
def meow(f=620, d=.5): t = tt(d); u = t / d; ff = f * (1 + .55 * np.sin(np.pi * u) - .25 * u); ph = np.cumsum(ff) / SR; x = np.sin(2 * np.pi * ph) + .5 * np.sin(4 * np.pi * ph) + .35 * np.sin(6 * np.pi * ph); return filt(x, [500, 2600], "band") * fade(d, .06, .2)
def engine(d, f, g=1.0): t = tt(d); x = 2 * ((f * t) % 1) - 1; return (filt(x, 420, "low") + .4 * filt(noise(d), [80, 500], "band")) * (.75 + .25 * np.sin(2 * np.pi * f / 4 * t)) * fade(d, .15, .25) * g
def beep(): return np.sign(np.sin(2 * np.pi * 990 * tt(.16))) * fade(.16, .01, .02)
def neenaw(d):
    t = tt(d); lo = ((t / .5).astype(int) % 2) == 1; f = np.where(lo, 440 * 2 ** (3 / 12), 440 * 2 ** (8 / 12)); ph = np.cumsum(f) / SR; return filt(np.sin(2 * np.pi * ph) + .5 * np.sin(4 * np.pi * ph) + .3 * np.sin(6 * np.pi * ph), 2600, "low")
A = [12, 16, 19, 16, 21, 19, 16, 14]; H = [19, 19, 24, 21, 19, 16, 19, 24]; q = 0
while q * .25 < T:
    t = q * .25; s = q % 8; k = 53 + (0, 5, 7, 0)[(q // 8) % 4]
    if 2.2 <= t < 6.75:                                          # digger stomp
        if q % 2 == 0: put(mus, bass(41 + (0, 3, 5, 3)[(q // 2) % 4], .22), t, .38); put(mus, kick(), t, .5)
        else: put(mus, snare(), t, .14)
        put(mus, pizz(65 + (0, 3, 5, 7, 5, 3, 0, 3)[s]), t, .15)
    elif 6.75 <= t < 11.4:                                       # helicopter whirl
        put(mus, marimba(65 + (0, 7, 12, 7, 14, 12, 7, 5)[s], .3), t, .17); put(mus, marimba(77 + (0, 7, 12, 7, 14, 12, 7, 5)[(s + 3) % 8], .2), t + .125, .08); q % 4 == 0 and put(mus, bass(k - 12, .4), t, .28); put(mus, shaker(), t, .06)
    elif 11.4 <= t < 18.4:                                       # rescue march
        if q % 2 == 0: put(mus, kick(), t, .62); put(mus, bass(k - 12 + (7 if s % 4 == 2 else 0), .2), t, .34)
        else: put(mus, snare(), t, .26); [put(mus, uke(k + 12 + n), t, .10) for n in (0, 4, 7)]
        put(mus, brass(53 + H[s] - 12, .22), t, .09); put(mus, marimba(65 + H[s], .3), t, .14); put(mus, shaker(), t + .125, .06)
    elif 18.4 <= t < 20.4: q % 2 == 0 and put(mus, pizz(60 - (q // 2) % 4), t, .22)
    else:
        if q % 2 == 0: put(mus, bass(k - 12, .2), t, .28); put(mus, kick(), t, .3)
        else: [put(mus, uke(k + 12 + n), t, .11) for n in (0, 4, 7)]
        put(mus, marimba(65 + A[s], .35), t, .17); put(mus, shaker(), t, .05)
    q += 1
for x in (.95, 1.55, 6.25, 14.45): put(fx, meow(600 + 40 * (x > 6)), x, .11)
put(fx, engine(1.4, 46), 2.1, .22); put(fx, engine(2.4, 34), 3.4, .10); put(fx, engine(1.2, 48), 5.75, .20); [put(fx, beep(), 5.85 + .3 * i, .045) for i in range(3)]
for a, b, f in ((3.4, 4.0, 150), (4.05, 4.7, 190), (5.05, 5.4, 170)): d = b - a; put(fx, sweep(f + 90 * tt(d) / d) * fade(d, .05, .05), a, .08)
put(fx, wub(.3, 110), 3.95, .25); put(fx, pop(260), 3.98, .35); put(fx, sweep(900 * .35 ** (tt(.45) / .45)) * fade(.45, .02, .05), 5.24, .10); put(fx, slam(), 5.7, .5); put(fx, boing(220, .5), 5.72, .24); [put(fx, bell(96 + 3 * (i % 2), .3), 5.95 + .13 * i, .05) for i in range(5)]
d = 4.8; t = tt(d); ch = (np.maximum(0, np.sin(2 * np.pi * 11 * t)) ** 3); en = np.interp(t, [0, 1.3, 3.6, d], [.15, 1, 1, .05]); put(fx, filt(noise(d), [70, 700], "band") * ch * en, 6.85, .42)
d = 3.4; t = tt(d); put(fx, filt(noise(d), [400, 1800], "band") * (.7 + .3 * np.sin(2 * np.pi * 1.4 * t)) * fade(d, .8, .8), 7.7, .15); put(fx, meow(760, .7), 8.5, .08)
nn = neenaw(3.0); env = np.interp(tt(3.0), [0, 1.2, 2.2, 3.0], [.25, 1, .6, 0]); put(fx, nn[:len(env)] * env, 11.5, .085); put(fx, engine(1.6, 60), 11.5, .16); put(fx, whoosh(.3, 1800, 600), 12.85, .16)
put(fx, whoosh(.5, 400, 2200), 13.1, .2); put(fx, pop(500), 13.6, .3)
for i in range(11): put(fx, pop(480 + 55 * i), 13.95 + .11 * i, .15); put(fx, filt(noise(.05), [1500, 5000], "band") * fade(.05, .01, .03), 13.95 + .11 * i, .12)
put(fx, whoosh(.4, 600, 2000), 15.78, .14); put(fx, meow(820, .35), 16.2, .10); [put(fx, brass(65 + n, .8), 16.4, .10) for n in (0, 4, 7, 12)]; put(fx, splash(), 16.4, .3); [put(fx, bell(77 + n, .8), 16.4 + .07 * i, .11) for i, n in enumerate((0, 4, 7, 12, 16, 19))]
d = .9; put(fx, sweep(1300 * .4 ** (tt(d) / d)) * fade(d, .05, .1), 17.02, .09); put(fx, pop(420), 18.0, .3); put(fx, boing(300, .4), 18.02, .14); put(fx, bell(91, .5), 18.32, .12)
nn = neenaw(1.6); put(fx, nn * np.interp(tt(1.6), [0, .5, 1.6], [.5, 1, 0]), 19.7, .06); put(fx, engine(1.4, 62), 19.75, .16)
put(fx, wub(.5, 80), 21.4, .08); put(fx, whoosh(.45, 2200, 300), 24.58, .22); put(fx, pop(300), SW := 25.03, .4); put(fx, whoosh(.5, 300, 2400), 25.08, .22)
mixdown(mus, fx)
