"""Whose Egg Is This, scene 1: a gentle storybook tune that follows the feelings, soft steps, birds, and an egg that knocks."""
from synth3d import *
mus = np.zeros(N); fx = np.zeros(N); Q = 60 / 104
def pad(m, d): t = tt(d); f = hz(m); return sum(np.sin(2 * np.pi * f * k * (1 + .0015 * j) * t) / (k * k) for k in (1, 2, 3) for j in (-1, 1)) * np.clip(t / .5, 0, 1) * np.clip((d - t) / .7, 0, 1) * .3
def glock(m, d=1.2): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 12)) * np.exp(-t * 4) * np.clip(t / .003, 0, 1)
def tweet(f, n=3):
    o = np.zeros(int(.6 * SR))
    for k in range(n): d = .09; t = tt(d); put_local(o, sweep(f * (1 + .25 * np.sin(np.pi * t / d) + .05 * k)) * np.sin(np.pi * t / d), k * .14, .5)
    return o
def knock(): t = tt(.12); return np.sin(2 * np.pi * 420 * t) * np.exp(-t * 60) + .5 * np.sin(2 * np.pi * 910 * t) * np.exp(-t * 90)
C = {"C": (60, 64, 67), "Am": (57, 60, 64), "F": (53, 57, 60), "G": (55, 59, 62), "Em": (52, 55, 59), "Dm": (50, 53, 57)}
MEL = [(76, 79, 84, 79), (76, 72, 74, 76), (77, 81, 84, 81), (79, 77, 74, 71)]
# mood by time: walk (bouncy), wonder (sparse), sad (minor pad), warm (full)
def mood(t): return "title" if t < 3.6 else "walk" if t < 14.2 else "wonder" if t < 24.8 else "sad" if t < 31 else "warm" if t < 37.5 else "walk" if t < 51.1 else "wonder" if t < 53.8 else "warm"
bar = 4 * Q; b = 0
while b * bar < T - .5:
    t = b * bar; m = mood(t + .1); pr = {"sad": ["Am", "F", "Am", "Em"], "wonder": ["F", "G", "Am", "F"], "warm": ["F", "G", "C", "Am"]}.get(m, ["C", "Am", "F", "G"]); ch = C[pr[b % 4]]
    for n in ch: put(mus, pad(n, bar + .5), t, .13 if m in ("sad", "warm", "title") else .06)
    if m in ("walk", "title", "warm"):
        for k in range(4): put(mus, bass(ch[0] - 12 + (7 if k == 2 else 0), .3), t + k * Q, .22) if k % 2 == 0 else [put(mus, uke(n + 12), t + k * Q + .012 * j, .11) for j, n in enumerate(ch)]
        for k, n in enumerate(MEL[b % 4]): put(mus, marimba(n if n % 12 in [c % 12 for c in ch] or k % 2 else ch[k % 3] + 24, .5), t + k * Q, .17); put(mus, shaker(), t + (k + .5) * Q, .05)
    if m == "wonder": [put(mus, glock(ch[k % 3] + 24 + 12 * (k == 3), 1.4), t + k * Q, .10) for k in range(4)]
    if m == "sad": [put(mus, glock(ch[2 - k] + 24, 1.8), t + k * 1.33 * Q, .11) for k in range(3)]
    if m == "warm": [put(mus, glock(ch[k % 3] + 24, 1.0), t + (k + .5) * Q, .06) for k in range(4)]
    b += 1
for t, f in ((1.0, 3100), (3.9, 2700), (6.4, 3300), (10.9, 2900), (13.0, 3400), (26.2, 2600), (37.9, 3200), (39.5, 2800), (42.2, 3300), (52.9, 3000)): put(fx, tweet(f, 2 + int(f) % 3), t, .07)
def steps(a, z, n): [put(fx, filt(noise(.07), [500, 2200], "band") * np.exp(-tt(.07) * 45), a + (z - a) * (k + .5) / n, .10) for k in range(n)]
steps(3.6, 7.2, 9); steps(10.2, 13.5, 8); steps(19.4, 20.0, 2); steps(37.5, 40.2, 7); steps(40.2, 40.9, 2); steps(43.1, 44.5, 7)
[put(fx, glock(m, .8), .45 + .09 * i, .12) for i, m in enumerate((72, 76, 79, 84, 88))]; [put(fx, glock(m, .9), 8.0 + .16 * i, .09) for i, m in enumerate((79, 84, 88))]
[put(fx, bell(m, 1.4), 16.75 + .10 * i, .09) for i, m in enumerate((76, 80, 83, 88))]
for t in (21.65, 21.80, 22.15, 55.7, 55.85, 56.3): put(fx, knock(), t, .38)
put(fx, boing(260, .4), 22.45, .20); put(fx, pop(300), 22.87, .25); put(fx, crackle(3.6, 40, 900, 2000), 28.3, .035)
put(fx, whoosh(.6, 400, 1800), 31.95, .24); [put(fx, glock(m, 1.2), 32.6 + .08 * i, .11) for i, m in enumerate((77, 81, 84, 89))]
def quack(p=1.0): d = .16; t = tt(d); f = 330 * p * (1 - .25 * t / d); s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) ; return filt(s, [700, 1900], "band") * np.sin(np.pi * t / d) ** .5
for t, p in ((41.8, 1), (42.02, 1.08), (47.35, .95), (47.60, .85)): put(fx, quack(p), t, .20)
put(fx, boing(300, .4), 45.2, .16); put(fx, pop(420), 45.65, .28); put(fx, theremin(1.0, 300, 420), 45.75, .05); put(fx, shrink()[::-1], 46.7, .06); put(fx, boing(200, .5), 47.1, .24)
mus *= np.clip((T - np.arange(N) / SR) / 1.6, 0, 1); mixdown(mus, fx)
