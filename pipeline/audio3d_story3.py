"""Score for the Magic Door: a fast party groove that stops for every knock, a tense tick before every surprise, and each world's own noises."""
from synth3d import *
mus = np.zeros(N); fx = np.zeros(N); Q = 60 / 126; S = ep["scene"]; a = lambda k, o=0: B[k]["t0"] + o; z = lambda k, o=0: B[k]["t1"] + o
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
HOOK = [(79, 0, 79, 81, 79, 76, 72, 0), (76, 0, 76, 79, 76, 72, 69, 0), (77, 0, 77, 81, 84, 81, 77, 0), (79, 81, 79, 77, 74, 77, 79, 0)]
PR = {"wonder": ["F", "G", "Am", "F"], "tense": ["Am", "Am"], "chase": ["Am", "F", "G", "Em"]}
marks = [((a(k) if isinstance(k, str) else k), m) for k, m in ep["music"]] + [(T + 9, "none")]
def snare(): t = tt(.18); return filt(noise(.18), 1500, "high") * np.exp(-t * 26) * .5 + np.sin(2 * np.pi * 200 * t) * np.exp(-t * 30) * .4
for (p, m), (q, _) in zip(marks, marks[1:]):
    q = min(q, T); m = "none" if m == "whoosh" else m; ln = q - p
    if m == "none" or ln < .3: continue
    seg_ = np.zeros(int((ln + .6) * SR)); g = lambda x, t, v: (put_local(seg_, x, t, v) if t < ln - .02 else None); k = 0
    while k * Q / 2 < ln:
        t = k * Q / 2; pr = PR.get(m, ["C", "Am", "F", "G"]); br = k // 8; ch = C[pr[br % len(pr)]]; s = k % 8
        if m in ("fun", "party", "chase"):
            s % 2 == 0 and g(kick(), t, .50 if m != "fun" else .36); s in (2, 6) and g(clap(), t, .20); g(shaker(), t, .06); m == "party" and s in (2, 6) and g(snare(), t, .22)
            g(bass(ch[0] - 12 + (0, 0, 7, 0, 0, 12, 7, 5)[s], .2), t, .26 if s % 2 == 0 or m != "fun" else .14)
            s % 2 == 1 and [g(uke(n + 12), t + .010 * j, .10) for j, n in enumerate(ch)]
            n = HOOK[br % 4][s]; n and g(marimba(n, .4), t, .19); m == "party" and n and g(glock(n + 12, .7), t, .07); m == "party" and s == 0 and [g(brass(n + 12, .35), t, .045) for n in ch]
            m == "chase" and g(marimba(ch[k % 3] + 12, .2), t + Q / 4, .11)
        if m == "wonder": s == 0 and [g(pad(n, 4 * Q + .4), t, .09) for n in ch]; s % 2 == 0 and g(glock(ch[(s // 2) % 3] + 24, 1.2), t, .10)
        if m == "tense": s == 0 and [g(pad(n - 12, 4 * Q + .4), t, .10) for n in ch]; g(marimba(57 + (0, 3, 7, 3)[k % 4], .18), t, .13); s % 4 == 0 and g(kick(), t, .24)
        k += 1
    e = np.clip((ln - np.arange(len(seg_)) / SR) / .05 + 1, 0, 1); put(mus, seg_ * e, p, 1)
def purr(d): t = tt(d); return filt(noise(d), [60, 420], "band") * (.5 + .5 * np.sin(2 * np.pi * 24 * t)) * (.5 + .5 * np.sin(2 * np.pi * .55 * t)) * fade(d, .3, .4)
def door(g=1): return g * (np.sin(2 * np.pi * 150 * tt(.22)) * np.exp(-tt(.22) * 26) + .5 * filt(noise(.22), 900, "low") * np.exp(-tt(.22) * 40))
def giggle(p): t = tt(.10); return sweep(p * (1 + .3 * np.sin(np.pi * t / .1))) * np.sin(np.pi * t / .1)
def jelly(f=140): t = tt(.7); return sweep(f * (1 + .5 * np.sin(2 * np.pi * 7 * t) * np.exp(-t * 4)) + f * np.exp(-t * 9)) * np.exp(-t * 6)
for c in ep["caps"]:
    k = a(c["at"][0], c["at"][1]); x = c["text"]
    if x.isdigit(): put(fx, bell(72 + 2 * int(x), .8), k, .14)
    elif x == "?": [put(fx, pop(520 + 60 * i), k + .15 + .5 * i, .14) for i in range(4)]
    elif x in ("Red!", "Yellow!", "Blue!"): chime(k, (72, 76, 79, 84), .12)
    elif x == "The End": chime(k, (72, 76, 79, 84, 88, 91, 96), .12, .11)
    elif x == "Freeze!": put(fx, crackle(.5, 26, 2500, 7000), k, .16); chime(k, (96, 91, 88), .08, .05)
if S == "door":
    n = ep["opt"]["n"]; [put(fx, door(), a(q, -.02), .75) for q in ("k1", "k2", "k3")]; o = a("open")
    put(fx, filt(sweep(180 + 90 * np.sin(2 * np.pi * 3 * tt(.7)) + 120 * tt(.7)), [300, 1800], "band") * fade(.7, .1, .2), o + .25, .10); chime(o + .5, (72, 76, 79, 83, 86, 91), .11, .07); put(fx, whoosh(1.5, 200, 2600), o + 1.2, .26); put(fx, boing(260, .4), o + 1.45, .18); put(fx, inflate(), o + 2.2, .12)
    if "pop" in B: put(fx, whoosh(.5, 2600, 400), .15, .22); put(fx, boing(300, .4), .3, .16); put(fx, boing(380, .35), .62, .12); put(fx, slam(), 1.03, .34)
    if "spin" in B: put(fx, whoosh(1.4, 300, 2400), a("spin"), .22); chime(a("spin", .1), (72, 74, 76, 79, 81, 84, 86, 88, 91), .09, .13); put(fx, slam(), z("spin"), .16)
    if n == 1: steps(0, 2.6, 7); steps(a("peek"), a("peek", 1.6), 5); [put(fx, jelly(150 + 40 * i), a("clue", .1 + .42 * i), .34) for i in range(3)]; chime(a("n3"), (76, 80, 83, 88), .1)
    if n == 2: put(fx, purr(1.9), a("clue"), .75)
    if n == 3: put(fx, filt(noise(2.2), [300, 1500], "band") * (.5 + .5 * np.sin(2 * np.pi * .8 * tt(2.2))) * fade(2.2, .4, .6), a("clue"), .14); [put(fx, glock(m, 1), a("clue", .2 + .2 * i), .08) for i, m in enumerate((96, 93, 98, 91))]
    if n == 5: put(fx, shrink()[::-1], 1.0, .10); [put(fx, giggle(p), a("clue", .1 + .13 * i), .14) for i, p in enumerate((900, 1050, 950, 1150, 1000, 1250, 1100, 900))]; put(fx, shrink(), o + .9, .10)
if S == "teaser":
    put(fx, boing(330, .4), .02, .2); put(fx, slam(), a("b", -.1), .4); put(fx, whoosh(.9, 300, 2600), a("c", -.1), .22); put(fx, splash(), a("d", -.05), .5); chime(a("d", .1), (72, 76, 79, 84, 88), .1, .07); chime(a("e", -.05), (72, 79, 84, 88), .1); put(fx, whoosh(1.2, 200, 2600), a("e", .9), .2)
if S == "jelly":
    HH = (.7, 1.05, 1.4, 1.8, 2.5); put(fx, jelly(110), .6, .5); [(put(fx, boing(200 + 50 * i, .4), a(f"c{i+1}", -.02), .22), put(fx, jelly(150 - 8 * i), a(f"c{i+1}", .60 + .1 * i), .42)) for i in range(5)]
    put(fx, inflate(), a("launch", -.1), .14); put(fx, slam(), a("launch", .55), .3); put(fx, whoosh(1.0, 400, 3600), a("launch", .55), .3); put(fx, sweep(500 + 1500 * tt(.9)) * fade(.9, .02, .5), a("launch", .55), .05); put(fx, sweep(1900 - 1500 * tt(.75) / .75) * fade(.75, .1, .05), a("fall", .1), .07); [put(fx, jelly(f), a("fall", q), g) for f, q, g in ((95, .85, .6), (130, 1.42, .4), (150, 1.9, .25))]; [put(fx, jelly(150 + 12 * (i % 3)), a("w3", .81 + .62 * i), .26) for i in range(4)]
if S == "giant":
    put(fx, slam(), .5, .3); r = filt(noise(2.6), [1200, 5000], "band") * (.4 + .6 * np.abs(np.sin(2 * np.pi * 5 * tt(2.6)))) * fade(2.6, .3, .6); put(fx, r, a("n3", .3), .06); put(fx, r, a("n4", .1), .05); [put(fx, boom(), a("n7", .0 + .35 * i), .35) for i in range(2)]; chime(a("n7", .4), (60, 67, 72, 76, 79), .12)
    h = a("choo"); put(fx, whoosh(1.4, 200, 1400), a("k3"), .16); put(fx, slam(), h, .6); put(fx, whoosh(2.0, 3200, 300), h, .5); put(fx, filt(noise(.7), [800, 6000], "band") * np.exp(-tt(.7) * 7), h, .34); put(fx, sweep(600 + 900 * tt(1.6)) * fade(1.6, .1, .8), h + .3, .06)
if S == "snow":
    put(fx, slam(), .5, .25); v0 = a("n3", -.35); c = a("crash", .05); d = c - a("n1", .2); t = tt(d); u = t / d; put(fx, filt(noise(d), [50, 420], "band") * (.10 + .9 * u ** 1.4) * (.7 + .3 * np.sin(2 * np.pi * 3.2 * t)) * fade(d, .4, .05), a("n1", .2), .8)
    steps(v0, c, int((c - v0) * 4.2), .08); [(put(fx, boing(280 + 30 * i, .35), a(f"j{i+1}", .05), .2), put(fx, slam(), a(f"j{i+1}", 1.1), .3)) for i in range(3)]
    put(fx, slam(), c, .9); put(fx, boom(), c, .5); put(fx, filt(noise(1.3), [500, 5000], "band") * np.exp(-tt(1.3) * 4), c, .32); put(fx, pop(300), a("w3", -.12), .45); put(fx, boing(240, .4), a("w3", -.1), .18); put(fx, pop(480), a("w3", .25), .3); chime(a("n8", .6), (76, 79, 84), .1)
if S == "colour":
    [(put(fx, boing(260 + 30 * i, .35), a(f"s{i+1}", .05), .18), put(fx, splash(), a(f"s{i+1}", .60), .5), put(fx, inflate(), a(f"s{i+1}", .62), .08)) for i in range(3)]; h = a("boom", .05); put(fx, boing(200, .5), h, .2); put(fx, splash(), h + .25, .7); put(fx, slam(), h + .25, .5); put(fx, whoosh(1.4, 300, 4000), h + .2, .3); chime(h + .4, (60, 64, 67, 72, 76, 79, 84, 88, 91, 96), .13, .10)
if S == "party":
    k = a("s1"); put(fx, pop(260), k, .5); put(fx, slam(), k, .3); chime(k, (72, 76, 79, 84, 88), .13, .05); [put(fx, brass(m, .7), k + .02, .07) for m in (60, 64, 67, 72)]; t = tt(1.6); cr = filt(noise(1.6), [700, 3000], "band") * (.6 + .4 * np.abs(np.sin(2 * np.pi * 9 * t))) * fade(1.6, .05, 1.0); put(fx, cr, k, .13); [put(fx, theremin(.9, 420, 300), a("z3", .4), .05)]; put(fx, boing(200, .5), a("d1", .1), .15); put(fx, cr, a("n8"), .11)
mus *= np.clip((T - np.arange(N) / SR) / (2.4 if S == "party" else .35), 0, 1); mixdown(mus, fx)
