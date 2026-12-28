"""Storybook score for the long episodes: the music follows each scene's moods, plus steps, weather, birds, knocks and big feet."""
from synth3d import *
mus = np.zeros(N); fx = np.zeros(N); Q = 60 / 104; S = ep["scene"]; a = lambda k, o=0: B[k]["t0"] + o; z = lambda k, o=0: B[k]["t1"] + o
def pad(m, d): t = tt(d); f = hz(m); return sum(np.sin(2 * np.pi * f * k * (1 + .0015 * j) * t) / (k * k) for k in (1, 2, 3) for j in (-1, 1)) * np.clip(t / .5, 0, 1) * np.clip((d - t) / .7, 0, 1) * .3
def glock(m, d=1.2): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 12)) * np.exp(-t * 4) * np.clip(t / .003, 0, 1)
def tweet(f, n=3):
    o = np.zeros(int(.7 * SR))
    for k in range(n): d = .09; t = tt(d); put_local(o, sweep(f * (1 + .25 * np.sin(np.pi * t / d) + .05 * k)) * np.sin(np.pi * t / d), k * .14, .5)
    return o
def knock(g=1): t = tt(.12); return g * (np.sin(2 * np.pi * 420 * t) * np.exp(-t * 60) + .5 * np.sin(2 * np.pi * 910 * t) * np.exp(-t * 90))
def quack(p=1.0): d = .16; t = tt(d); f = 330 * p * (1 - .25 * t / d); return filt(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), [700, 1900], "band") * np.sin(np.pi * t / d) ** .5
def boom(): t = tt(.9); return sweep(38 + 60 * np.exp(-t * 16)) * np.exp(-t * 5) + .35 * filt(noise(.9), 300, "low") * np.exp(-t * 9)
def chime(t, ms, g=.11, s=.09): [put(fx, glock(m, 1.2), t + s * i, g) for i, m in enumerate(ms)]
def steps(p, q, n, g=.10): [put(fx, filt(noise(.07), [500, 2200], "band") * np.exp(-tt(.07) * 45), p + (q - p) * (k + .5) / n, g) for k in range(n)]
C = {"C": (60, 64, 67), "Am": (57, 60, 64), "F": (53, 57, 60), "G": (55, 59, 62), "Em": (52, 55, 59), "Dm": (50, 53, 57)}
MEL = [(76, 79, 84, 79), (76, 72, 74, 76), (77, 81, 84, 81), (79, 77, 74, 71), (72, 76, 79, 76), (81, 79, 76, 72), (77, 76, 74, 77), (74, 79, 83, 79)]
PR = {"walk": ["C", "Am", "F", "G"], "game": ["C", "F", "C", "G"], "wonder": ["F", "G", "Am", "F"], "sad": ["Am", "F", "Am", "Em"], "warm": ["F", "G", "C", "Am"], "hush": ["Am", "F"], "lullaby": ["C", "F", "C", "G"], "big": ["C", "F", "G", "C"]}
marks = [((a(k) if isinstance(k, str) else k), m) for k, m in ep["music"]]
mood = lambda t: [m for q, m in marks if t >= q - .05][-1]
bar = 4 * Q; b = 0
while b * bar < T - .8:
    t = b * bar; m = mood(t + bar * .4); pr = PR[m]; ch = C[pr[b % len(pr)]]; on_ = lambda n, k: n if n % 12 in [c % 12 for c in ch] or k % 2 else ch[k % 3] + 24
    for n in ch: put(mus, pad(n, bar + .5), t, {"sad": .14, "warm": .13, "hush": .11, "lullaby": .13, "big": .14}.get(m, .06))
    if m in ("walk", "warm", "game"):
        for k in range(4):
            if k % 2 == 0: put(mus, bass(ch[0] - 12 + (7 if k == 2 else 0), .3), t + k * Q, .22)
            else: [put(mus, uke(n + 12), t + k * Q + .012 * j, .11) for j, n in enumerate(ch)]
            put(mus, shaker(), t + (k + .5) * Q, .05); m == "game" and put(mus, clap(), t + k * Q, .10 if k % 2 else 0)
        for k, n in enumerate(MEL[b % 8]): put(mus, marimba(on_(n, k), .5), t + k * Q, .16)
    if m == "warm": [put(mus, glock(ch[k % 3] + 24, 1.0), t + (k + .5) * Q, .055) for k in range(4)]
    if m == "wonder": [put(mus, glock(ch[k % 3] + 24 + 12 * (k == 3), 1.4), t + k * Q, .10) for k in range(4)]
    if m == "sad": [put(mus, glock(ch[2 - k] + 24, 1.8), t + k * 1.33 * Q, .11) for k in range(3)]
    if m == "lullaby": [put(mus, glock((ch[0], ch[1], ch[2], ch[1])[k] + 24, 1.8), t + k * Q, .11) for k in range(4)]; put(mus, marimba(ch[0], .9), t, .10)
    if m == "big": [put(mus, brass(n, bar * .9), t, .045) for n in ch]; put(mus, bass(ch[0] - 12, .5), t, .25); [put(mus, glock(on_(n, k), 1.2), t + k * Q, .09) for k, n in enumerate(MEL[b % 8])]
    b += 1
if S not in ("rain",):
    for i, t in enumerate(np.arange(1.5, T - 1.5, 6.3)): put(fx, tweet(2600 + 260 * (i % 4), 2 + i % 3), t, .05)
for c in ep["caps"]:
    if c["text"] in ("Yes!",): chime(a(c["at"][0]), (72, 76, 79, 84, 88), .13)
    elif c["text"] == "No!": put(fx, boing(210, .45), a(c["at"][0]), .16)
    elif c["text"] == "?": [put(fx, pop(500 + 60 * k), a(c["at"][0], .15 + .55 * k), .13) for k in range(4)]
    elif c["text"] == "The End": chime(a(c["at"][0], .5), (72, 76, 79, 84, 88, 91, 96), .12, .12)
    else: put(fx, pop(620), a(c["at"][0], c["at"][1]), .26); c["text"].isdigit() and put(fx, bell(70 + 2 * int(c["text"]), .9), a(c["at"][0]), .13)
if S == "turtle":
    steps(0, z("n1"), 9); chime(a("w1", -.3), (79, 84)); [put(fx, pop(700 + 60 * i), a("tu2", .3 + .35 * i), .13) for i in range(5)]; put(fx, filt(noise(1.6), [900, 4000], "band") * fade(1.6, .3, .5) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 2.5 * tt(1.6)))), a("tu3", .2), .07); [put(fx, boing(330 + 40 * i, .3), a(k), .10) for i, k in enumerate(("a1", "a2", "a3"))]; put(fx, knock(), a("w3", .5), .2); [put(fx, quack(p), a("d1", -.28 + .2 * i), .12) for i, p in enumerate((1, 1.1))]
if S == "robin":
    for t, f, n in ((.3, 3000, 4), (1.1, 3400, 3), (1.8, 2900, 4), (a("b1", -.5), 3300, 2), (a("b2", -.5), 3100, 2), (z("b3"), 3200, 4)): put(fx, tweet(f, n), t, .15)
    L = a("lift"); steps(a("n1"), z("n1"), 9); put(fx, inflate(), L - .35, .10); put(fx, boing(240, .4), L + .5, .16); put(fx, theremin(1.6, 280, 430), L + 1.0, .045); [put(fx, whoosh(.16, 900, 2600), L + 1.0 + .17 * i, .08) for i in range(9)]; put(fx, boing(180, .5), a("d1", .5), .16); put(fx, whoosh(.5, 1500, 500), a("n3", .75), .18); put(fx, slam(), a("n3", 2.1), .10)
if S == "kitty":
    def purr(d): t = tt(d); return filt(noise(d), [60, 420], "band") * (.5 + .5 * np.sin(2 * np.pi * 24 * t)) * (.5 + .5 * np.sin(2 * np.pi * .55 * t)) * fade(d, .3, .4)
    def meow(p=1): d = .55; t = tt(d); f = p * (480 + 330 * np.sin(np.pi * np.clip(t / d * 1.15, 0, 1))); s = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k ** 1.3 for k in range(1, 7)); return filt(s, [500, 2600], "band") * np.sin(np.pi * t / d) ** .7
    steps(0, z("n1", .2), 9); put(fx, purr(a("wake")), 0.2, .22); put(fx, meow(), a("wake", .35), .13); put(fx, meow(1.5), a("k2", .8), .07); put(fx, meow(1.65), a("k2", 1.25), .07); [put(fx, quack(p), a("y1", .15 + .2 * i), .15) for i, p in enumerate((1, 1.1))]; put(fx, pop(480), a("y1", .1), .3); [put(fx, pop(560 + 80 * i), a("y2", .1 + .14 * i), .25) for i in range(3)]; put(fx, meow(1.5), a("y3", .5), .08); chime(a("n3"), (76, 79, 84, 88, 91), .13); steps(z("k3", .3), T, 8)
if S == "rain":
    t = np.arange(N) / SR; r = np.interp(t, [0, a("pl"), a("w1", .6), a("n5", -1.6), a("n5", -.4), T], [0, .05, 1, 1, 0, 0]); w = filt(noise(T + .1)[:N], [1200, 7000], "band"); fx += w * r * .020; [put(fx, pop(700 + 900 * rng.random()), q, .05 * np.interp(q, t[::4800], r[::4800])) for q in np.arange(a("pl"), a("n5", -.5), .09) + .05 * rng.random(len(np.arange(a("pl"), a("n5", -.5), .09)))]
    [put(fx, pop(p), a("pl", .05 + .42 * i), .22) for i, p in enumerate((900, 600, 950, 620))]; put(fx, whoosh(.5, 400, 1800), a("n2", .6), .2); put(fx, whoosh(.5, 400, 1800), a("d1", -.5), .2); chime(a("n5", .2), (72, 79, 84, 88, 91), .10, .16); [put(fx, knock(), a("tap", q), .42) for q in (.2, .5, .8, 1.5, 1.8)]
    for q in np.arange(a("n5", .5), T - 1, .85): put(fx, np.sin(2 * np.pi * 4300 * tt(.18)) * (.5 + .5 * np.sin(2 * np.pi * 38 * tt(.18))) * fade(.18, .02, .06), q, .012)
if S == "prints":
    steps(0, z("n1"), 10); chime(a("w1", -.4), (76, 80, 83), .09); [(put(fx, boing(250 + 30 * i, .35), a(f"c{i+1}", -.32), .15), put(fx, slam(), a(f"c{i+1}", .05), .14)) for i in range(5)]
    [put(fx, boom(), q, .75) for q in (a("b1", .15), a("b1", .95), a("n4", .05), a("n4", .75), a("b2", .35))]; put(fx, whoosh(1.8, 200, 1800), a("rev", .1), .20); chime(a("rev", 1.6), (60, 67, 72, 76, 79, 84), .12, .10)
if S == "mama":
    [put(fx, knock(), a("tap", q), .45) for q in (.15, .40, .65, 1.2, 1.45)]; [put(fx, crackle(.45, 22, 900, 3200), a(k), .30) for k in ("c3", "c2", "c1")]; h = a("hatch", .12); put(fx, crackle(.5, 34, 900, 3600), h, .35); put(fx, pop(300), h, .4); put(fx, whoosh(.6, 400, 3000), h, .2); chime(h + .1, (72, 76, 79, 84, 88, 91, 96), .14, .07); put(fx, boing(320, .4), h + 1.0, .15); chime(a("w2", -.1), (79, 84, 88)); put(fx, boing(300, .4), a("ba2", -.45), .15); put(fx, pop(420), a("ba2", .1), .2); chime(a("m4", -.2), (77, 81, 84, 89), .09, .16); chime(a("m5", .2), (77, 81, 84, 89), .09, .16)
if S == "home":
    [put(fx, boom(), q, .16) for q in np.arange(.4, a("w1", -.7), .75)]; put(fx, boing(260, .35), a("w2"), .14); steps(a("w2", .3), a("hug"), 5); put(fx, knock(1.2), a("hug", .05), .3); [put(fx, quack(p), a("d1", -.3 + .2 * i), .14) for i, p in enumerate((1, 1.12))]; put(fx, boing(170, .5), a("d1", .9), .14); chime(a("n3", .4), (76, 79, 84, 88), .1)
mus *= np.clip((T - np.arange(N) / SR) / (2.6 if S == "home" else 1.2), 0, 1); mixdown(mus, fx)
