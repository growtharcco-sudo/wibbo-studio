"""Music and effects for "Wibbo Race": every bump in the physics plays a note, so the race writes its own tune."""
from synth3d import *
D = json.load(open(f"{ROOT}/episodes3d/{ep['track']}")); t0 = lambda k: B[k]["t0"]; t1 = lambda k: B[k]["t1"]
GO = t0("go"); SLOW, SK, SD = 15.85, .42, 1.2; vt = lambda r: GO + (r if r < SLOW else SLOW + (r - SLOW) / SK if r < SLOW + SD * SK else r + SD * (1 - SK))
FIN = vt(min(D["fin"])); win = t0("win"); mus = np.zeros(N); fx = np.zeros(N); lp = T - .75; s0, s1 = vt(SLOW), FIN
prog = [0, 5, 7, 5]; tune = [[12, 0, 16, 19, 0, 16, 24, 19], [17, 0, 21, 24, 0, 21, 29, 24], [19, 0, 23, 26, 0, 23, 31, 26], [17, 21, 24, 21, 19, 16, 14, 11]]
q = 0
while q * .125 < T:
    t = q * .125; e8 = q // 2; bar = (e8 // 8) % 4; st = e8 % 8; on8 = q % 2 == 0; on4 = q % 4 == 0
    race = GO <= t < s0; after = win <= t; intro = t < t0("cd")
    k = 0 if t < GO + 5 else 2 if t < GO + 10.5 else 4 if t < s0 else 5; r = 48 + prog[bar] + k
    if race or after or intro:
        if on4: put(mus, kick(), t, .62 if not intro else .42)
        if on8: put(mus, bass(r - 12 if st % 2 == 0 else r - (12 if race else 5), .2), t, .32)
        if on8 and st % 2: [put(mus, uke(r + n), t + j * .006, .10) for j, n in enumerate((12, 16, 19, 24))]
        if on8 and st % 4 == 2: put(mus, clap(), t, .34 if not intro else .16)
        put(mus, shaker(), t, .07 if race else .05)
        if on8 and tune[bar][st] and (intro or after or (t - GO) > 2): put(mus, marimba(60 + tune[bar][st] + k - (12 if race else 0)), t, .13 if race else .17)
        if race and t > GO + 10.5 and q % 2: put(mus, marimba(84 + k + (0, 4, 7, 12)[q // 2 % 4], .25), t, .05)
        if after and on8 and st in (0, 3): put(mus, brass(r + 12 + (4 if st else 0)), t, .16)
    elif t0("cd") <= t < GO and on4: put(mus, kick(), t, .5)
    q += 1
# --- the race itself ---
def thud(): t = tt(.12); return np.sin(2 * np.pi * (130 - 300 * t) * t) * np.exp(-t * 34) + .25 * filt(noise(.12), [600, 3000], "band") * np.exp(-t * 60)
pen = (0, 2, 4, 7, 9); last = {}
for (r, i, kind, v, ref) in D["events"]:
    if r > min(D["fin"]) + 3.6: continue
    t = vt(r)
    if t - last.get((i, kind), -9) < .09 or t > win + .1: continue
    last[(i, kind)] = t; g = min(1, v / 6); key = 0 if t < GO + 5 else 2 if t < GO + 10.5 else 4
    if kind == "peg": n = 79 + key + pen[(ref + i) % 5] + 12 * ((ref // 5) % 2); put(fx, bell(n, .7), t, .07 + .11 * g); put(fx, marimba(n - 12, .4), t, .10 + .14 * g)
    elif kind == "bump": put(fx, boing(230 + 45 * (ref % 4), .42), t, .16 + .10 * g); put(fx, pop(640 + 80 * i), t, .22)
    elif kind == "spin": put(fx, marimba(67 + key + pen[(int(r * 7) + i) % 5], .35), t, .14 + .14 * g); put(fx, thud(), t, .16)
    elif kind == "ball": put(fx, pop(420 + 60 * i), t, .10 + .10 * g)
    else: put(fx, thud(), t, .10 + .22 * g)
for i, k in enumerate(("red", "yellow", "blue", "green")): put(fx, boing(210 + 45 * i, .38), t0(k) - .03, .15); put(fx, bell(76 + (0, 3, 7, 12)[i], .6), t0(k) - .02, .10)
def beep(f, d): t = tt(d); return (np.sin(2 * np.pi * f * t) + .3 * np.sin(4 * np.pi * f * t)) * fade(d, .006, .08)
cd = t1("cd") - t0("cd"); [put(fx, beep(523, .16), t0("cd") + cd * x, .13) for x in (0, .36, .70)]; put(fx, beep(1047, .5), GO - .02, .14); put(fx, whoosh(.5, 400, 4200), GO, .28); put(fx, slam(), GO, .3)
# slow motion: heartbeat and a falling whoosh, then the rocket
for t in np.arange(s0, s1, .42): put(fx, kick(), t, .55); put(fx, kick(), t + .13, .35)
d = 1.35; a = FIN - 1.2; put(fx, roar(d), a, .46); t = tt(d); put(fx, sweep(1900 - 1350 * (t / d) ** 1.2) * fade(d, .15, .05), a, .09); put(fx, slam(), FIN + .09, .8); put(fx, splash(), FIN + .1, .18); [put(fx, bell(84 + x), FIN + .1 + j * .05, .08) for j, x in enumerate((0, 4, 7, 12))]
put(fx, slam(), t0("no") - .02, .42); put(fx, brass(41, .3) * .8, t0("no") - .02, .13)
[put(fx, brass(65 + n, .7), win - .02, .10) for n in (0, 4, 7, 12)]; put(fx, slam(), win, .3); [put(fx, bell(77 + x), win + .05 + j * .05, .10) for j, x in enumerate((0, 4, 7, 12, 16, 19, 24))]; [put(fx, pop(600 + 900 * rng.random()), win + rng.random(), .10) for _ in range(18)]
u = tt(.72) / .72; put(fx, sweep(260 + 1500 * u ** 1.5) * fade(.72, .05, .06), lp, .08); put(fx, whoosh(.72, 400, 4200), lp, .26)
mixdown(mus, fx)
