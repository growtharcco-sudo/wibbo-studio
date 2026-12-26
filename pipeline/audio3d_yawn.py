"""Try not to yawn: a music box that slows as everyone gets sleepy, a different yawn for each friend, then the alarm."""
from synth3d import *
t0 = lambda k: B[k]["t0"]; mus = np.zeros(N); fx = np.zeros(N); Y = ep["yawns"]; DUR = [1.75, 1.85, 2.3, 1.75, 2.4]; RING = 24.55
def yawn(d, f, br=.5, q=1.0):                                     # breath in, open "aaah" that slides down, sigh
    t = tt(d); u = t / d; gl = f * np.interp(u, [0, .3, .5, 1], [.85, 1.35, 1.25, .62]) * (1 + .012 * np.sin(2 * np.pi * 5.2 * t)); ph = np.cumsum(gl) / SR
    x = 2 * (ph % 1) - 1; op = np.interp(u, [0, .35, .75, 1], [.55, 1.0, 1.0, .6]); lo = filt(x, [250 * q, 620 * q], "band"); mi = filt(x, [650 * q, 1300 * q], "band"); hi = filt(x, [2100, 3200], "band")
    v = (1.0 * lo + 1.1 * mi * op + .22 * hi * op) * np.interp(u, [0, .16, .34, .72, 1], [0, .12, 1, .85, 0])
    b = filt(noise(d), [500, 2600], "band") * np.interp(u, [0, .12, .32, .40, .75, .9, 1], [0, .8, .55, .1, .2, .55, 0]); return v + br * b
def snore(d=1.0, f0=58): t = tt(d); x = 2 * ((f0 * t + 6 * t * t) % 1) - 1; return filt(x, [110, 560], "band") * (.6 + .4 * np.sin(2 * np.pi * 22 * t)) * np.sin(np.pi * t / d) ** 1.3
def pizz(m, d=.22): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) + .15 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 17)
# an original lullaby in three; it slows a little after every yawn
MEL = [16, None, 19, 24, None, 19, 21, None, 19, 16, None, None, 14, None, 17, 21, None, 17, 19, 16, 14, 12, None, None]; CH = [0, 0, 5, 0, 7, 7, 0, 7]
t, i = 0.0, 0
while t < RING - .1:
    n = sum(t > y + .8 for y in Y); st = .25 * (1 + .07 * n); yn = any(y <= t < y + d for y, d in zip(Y, DUR)); jump = 7.7 <= t < 10.1; g = .45 if yn else 1; k = 53 + CH[(i // 3) % 8]
    if jump:                                                      # bed bouncing
        s = i % 4; put(mus, marimba(65 + (12, 16, 19, 16)[s], .25), t, .18); s % 2 == 0 and put(mus, bass(41, .15), t, .30); s % 2 and put(mus, clap(), t, .16); t += .25; i += 1; continue
    m = MEL[i % 24]
    if m is not None: put(mus, bell(65 + m, .9), t, .15 * g); put(mus, marimba(53 + m, .5), t, .08 * g)
    if i % 3 == 0: put(mus, bass(k - 12, .5), t, .20 * g)
    else: [put(mus, uke(k + 12 + c, .4), t, .055 * g) for c in (0, 4, 7)]
    t += st; i += 1
put(fx, yawn(DUR[0], 420, .35, 1.5), Y[0], .17); put(fx, yawn(DUR[1], 520, .4, 1.6), Y[1], .16); put(fx, yawn(DUR[2], 105, .8, .85), Y[2], .42); put(fx, yawn(DUR[3], 175, .6, 1.0), Y[3], .24); put(fx, yawn(DUR[4], 285, .6, 1.2), Y[4], .34)
for y, d in zip(Y, DUR): put(fx, bell(91, .6), y + d * .45, .10); put(fx, pop(900), y + d * .45, .14)
for j in range(5):
    x = 7.75 + .5 * j; put(fx, boing(230 + 25 * j, .4), x, .24); put(fx, wub(.2, 110), x, .14)
put(fx, whoosh(.8, 3000, 300), 11.5, .22); put(fx, filt(noise(.35), [900, 4500], "band") * np.exp(-tt(.35) * 9), 12.72, .20)
[put(fx, bell(89 + n, .8), 13.7 + .09 * j, .06) for j, n in enumerate((0, 4, 7))]
for x in (.6, 2.6, 14.8, 16.6, 20.9, 22.6): put(fx, snore(), x, .07)
for x in (21.6, 23.2): put(fx, snore(.8, 92), x, .06)
put(fx, sweep(900 * .4 ** (tt(.6) / .6)) * fade(.6, .05, .2), 20.8, .05)
d = .85; t_ = tt(d); ham = (np.sin(2 * np.pi * 14 * t_) > 0) * .8 + .2; put(fx, (np.sin(2 * np.pi * 2093 * t_) + .6 * np.sin(2 * np.pi * 2637 * t_) + .3 * np.sin(2 * np.pi * 4190 * t_)) * ham * fade(d, .005, .06), RING, .10)
put(fx, pop(500), RING, .3); put(fx, boing(380, .35), RING + .05, .18); [put(mus, pizz(m), RING + .9 + .1 * j, .2) for j, m in enumerate((65, 69, 72, 77))]
mixdown(mus, fx)
