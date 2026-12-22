"""Music, sound effects and mix for a "Wibbo Eats" episode. Everything is synthesised here (free to use); 120 bpm, matches his bounce."""
import json, os, sys
import numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfilt, fftconvolve
SR = 48000; ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ep = json.load(open(sys.argv[1])); W = f"{ROOT}/work/{ep['id']}"; tm = json.load(open(W + "/timing.json")); B = tm["beats"]; T = tm["total"]; N = int(T * SR); rng = np.random.default_rng(4)
tt = lambda d: np.arange(int(d * SR)) / SR
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def filt(x, f, k): return sosfilt(butter(2, f, k, fs=SR, output="sos"), x)
def put(b, s, t, g=1.0):
    i = int(t * SR)
    if i < 0: s = s[-i:]; i = 0
    j = min(N, i + len(s));
    if j > i: b[i:j] += g * s[:j - i]
def sweep(f): return np.sin(2 * np.pi * np.cumsum(f) / SR)
noise = lambda d: rng.standard_normal(int(d * SR))
# ---------- instruments ----------
def kick(): t = tt(.28); return sweep(48 + 120 * np.exp(-t * 38)) * np.exp(-t * 13)
def clap():
    t = tt(.22); n = filt(noise(.22), [900, 5200], "band"); e = sum(np.where(t >= d, np.exp(-(t - d) * 70), 0) for d in (0, .011, .022)) + .6 * np.where(t >= .03, np.exp(-(t - .03) * 24), 0); return n * e * .6
def shaker(): t = tt(.06); return filt(noise(.06), 6500, "high") * np.exp(-t * 60)
def bass(m, d=.22): t = tt(d); f = hz(m); return np.tanh(1.8 * (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t))) * np.exp(-t * 7) * np.clip(t / .004, 0, 1)
def marimba(m, d=.5): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 8) + .35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 26)) * np.clip(t / .002, 0, 1)
_uk = {}
def uke(m, d=.42):
    if m in _uk: return _uk[m]
    p = SR / hz(m); L = int(p); buf = filt(noise((L + 1) / SR), 5200, "low")[:L]; out = np.empty(int(d * SR)); n = len(out); i = 0; cur = buf.copy()
    while i < n: k = min(L, n - i); out[i:i + k] = cur[:k]; cur = .4985 * (cur + np.roll(cur, 1)); i += L
    out *= np.exp(-tt(d)[:n] * 5); _uk[m] = out / (np.abs(out).max() + 1e-9); return _uk[m]
def bell(m, d=1.0): t = tt(d); f = hz(m); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 9)) * np.exp(-t * 5)
def brass(m, d=.4): t = tt(d); f = hz(m) * (1 + .004 * np.sin(2 * np.pi * 6 * t)); s = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k for k in range(1, 9)); return filt(s, 2600, "low") * np.clip(t / .02, 0, 1) * np.clip((d - t) / .06, 0, 1) * .5
# ---------- music: lifts a step on every new colour, stops dead on "No, Wibbo!", drops on the rainbow ----------
tr = [B[f"g{i}"]["t0"] + .36 for i in range(4)]; boom = B["boom"]["t0"]; stop = B["no"]["t0"]
def shift(t): return 0 if t < tr[0] else 2 if t < tr[1] else 4 if t < tr[2] else 5 if t < boom else 7
mus = np.zeros(N); prog = [0, 0, 5, 7]; mel = [[12, 16, 19, 16, 21, 19, 16, 12], [12, 16, 19, 24, 21, 19, 16, 19], [17, 21, 24, 21, 26, 24, 21, 17], [19, 23, 26, 23, 24, 23, 19, 14]]
q = 0
while q * .25 < T:
    t = q * .25; bar = (q // 8) % 4; s = shift(t + .02); r = 48 + prog[bar] + s; step = q % 8
    full = t >= tr[0] and t < stop or t >= boom; quiet = stop <= t < boom
    if not quiet:
        if q % 2 == 0: put(mus, kick(), t, .62 if full else .4); put(mus, bass(r - 12 if q % 4 == 0 else r - 5), t, .34)
        else: [put(mus, uke(r + k), t + j * .008, .11) for j, k in enumerate((12, 16, 19, 24))]
        if q % 4 == 2 and full: put(mus, clap(), t, .34)
        put(mus, shaker(), t, .07); put(mus, shaker(), t + .125, .04)
        if full or step in (0, 2, 3, 6): put(mus, marimba(48 + 12 + mel[bar][step] + s), t, .17)
        if t >= boom: put(mus, marimba(48 + 24 + mel[bar][step] + s), t, .09); q % 8 in (0, 3) and put(mus, brass(r + 12 + (4 if step else 0)), t, .16)
    q += 1
# ---------- sound effects ----------
fx = np.zeros(N)
def whoosh(d=.4, a=500, b=3200):
    n = noise(d); t = tt(d); o = np.zeros(len(n)); K = 8
    for k in range(K): f = a * (b / a) ** ((k + .5) / K); w = np.exp(-((t / d - (k + .5) / K) * K * .8) ** 2); o += filt(n, [f * .7, f * 1.4], "band") * w
    return o * np.sin(np.pi * t / d) * 1.6
def gulp(): t = tt(.17); a = sweep(300 - 1100 * t) * np.sin(np.pi * t / .17); t2 = tt(.13); b = sweep(140 + 1700 * t2) * np.sin(np.pi * t2 / .13); return np.concatenate([a, np.zeros(int(.02 * SR)), b * .8])
def pop(f=520): t = tt(.12); return sweep(f + f * 1.6 * np.exp(-t * 60)) * np.exp(-t * 34)
def splash(): t = tt(.5); s = filt(noise(.5), [700, 6000], "band") * np.exp(-t * 11) * .7; [put_local(s, pop(500 + 900 * rng.random()), rng.random() * .32, .5) for _ in range(9)]; return s
def put_local(b, s, t, g): i = int(t * SR); j = min(len(b), i + len(s)); b[i:j] += g * s[:j - i]
def boing(f=170, d=.6): t = tt(d); return sweep(f * (1 + .9 * np.exp(-t * 4)) + 60 * np.sin(2 * np.pi * 11 * t) * np.exp(-t * 4)) * np.exp(-t * 5)
def inflate(): t = tt(.75); u = t / .75; return (.5 * sweep(140 + 420 * u ** 1.5 + 16 * np.sin(2 * np.pi * 23 * t)) + .35 * filt(noise(.75), [400, 2400], "band")) * np.clip(t / .03, 0, 1) * np.clip((.75 - t) / .08, 0, 1)
def shrink(): t = tt(.5); return sweep(500 + 1900 * (t / .5) ** 1.3) * np.sin(np.pi * t / .5) ** .6
def slam(): t = tt(.4); return np.sin(2 * np.pi * 62 * t) * np.exp(-t * 11) + .5 * filt(noise(.4), 1200, "low") * np.exp(-t * 26)
def burp():
    d = .62; t = tt(d); f = 118 - 42 * t / d + 9 * np.sin(2 * np.pi * 17 * t) + 7 * np.interp(t, np.linspace(0, d, 30), rng.standard_normal(30)); ph = np.cumsum(f) / SR; s = 2 * (ph % 1) - 1
    s = filt(s, [240, 760], "band") * 1.5 + filt(s, [900, 1500], "band") * .7; return np.tanh(2.2 * s * (1 + .35 * np.sign(np.sin(2 * np.pi * 31 * t)))) * np.clip(t / .02, 0, 1) * np.clip((d - t) / .16, 0, 1)
for i in range(4):
    qs, g = B[f"q{i}"]["t0"], B[f"g{i}"]["t0"]
    if i: put(fx, whoosh(.45), qs - .15, .16)
    put(fx, whoosh(.24, 900, 4200), g - .02, .22); put(fx, gulp(), g + .19, .52); put(fx, splash(), tr[i], .30); put(fx, pop(330 + 60 * i), tr[i], .5)
    [put(fx, bell(72 + shift(tr[i] + .1) + k), tr[i] + .04 + j * .05, .06) for j, k in enumerate((0, 4, 7, 12))]
# effects that belong to a skin: they play wherever that food sits in the episode
def fade(d, a=.03, r=.12): t = tt(d); return np.clip(t / a, 0, 1) * np.clip((d - t) / r, 0, 1)
def roar(d):
    t = tt(d); w = 1 + .35 * np.interp(t, np.linspace(0, d, int(d * 26) + 2), rng.standard_normal(int(d * 26) + 2))
    return (filt(noise(d), [90, 700], "band") * 1.5 + filt(noise(d), [700, 3800], "band") * .55 + .25 * np.sin(2 * np.pi * 58 * t)) * w * fade(d, .07, .28)
def crackle(d, n, lo=1800, hi=6500):
    o = np.zeros(int(d * SR) + SR // 8)
    for k in range(n): m = int(.02 * SR); f = lo + (hi - lo) * rng.random(); c = np.sin(2 * np.pi * f * np.arange(m) / SR) * np.exp(-np.arange(m) / (m * .16)); put_local(o, c, rng.random() * d, .3 + .7 * rng.random())
    return o
def shatter():
    d = .9; o = filt(noise(d), 3200, "high") * np.exp(-tt(d) * 13) * .7
    for k in range(34): e = .28; q = tt(e); put_local(o, np.sin(2 * np.pi * (2200 + 5200 * rng.random()) * q) * np.exp(-q * 22), rng.random() ** 1.6 * .5, .16)
    return o
def theremin(d, a, b): t = tt(d); return sweep(a + (b - a) * np.clip(t / (d * .7), 0, 1) ** .8 + 14 * np.sin(2 * np.pi * 6 * t)) * fade(d, .08, .3)
def wub(d, f0=150): t = tt(d); return sweep(f0 * (1 + .55 * np.sin(2 * np.pi * 3 * t)) + 30 * np.sin(2 * np.pi * 9 * t)) * fade(d, .02, .2)
for i, f in enumerate(ep["foods"]):
    k, a = f["skin"], tr[i]; e = B[f"q{i + 1}"]["t0"] if i < 3 else B["all"]["t0"]; r = B[f"r{i}"]["t0"]; z = B.get(f"z{i}", {"t0": r, "t1": e})
    if k == "strawberry": put(fx, boing(), a + .1, .16)
    if k == "lemon": t = tt(.5); put(fx, sweep(620 + 260 * np.sin(2 * np.pi * 15 * t) + 300 * t) * np.exp(-t * 4) * np.clip(t / .02, 0, 1), r - .06, .07)
    if k == "watermelon": put(fx, inflate(), a + .06, .26); put(fx, slam(), a + .62, .5)
    if k == "blueberry": put(fx, shrink(), a + .08, .13); [put(fx, pop(1100 + 200 * (j % 2)), a + .8 + j * .25, .10) for j in range(5)]
    if k == "chilli": put(fx, roar(.55), a + .02, .20); put(fx, crackle(e - a, 60, 900, 3000), a, .07); put(fx, whoosh(.34, 300, 1800), z["t0"] - .34, .20); put(fx, roar(z["t1"] - z["t0"] + .3), z["t0"] - .04, .52)
    if k == "ice": put(fx, crackle(.5, 40), a, .14); [put(fx, bell(96 - 2 * j, .5), a + .1 + j * .07, .05) for j in range(6)]; put(fx, crackle(.32, 60), z["t0"] - .06, .20); put(fx, bell(91, 1.1), z["t0"] + .22, .13); put(fx, slam(), z["t0"] + .2, .34); put(fx, shatter(), e - .10, .46); put(fx, slam(), e - .10, .34)
    if k == "cloud": put(fx, whoosh(.8, 300, 1500), a, .22); put(fx, theremin(max(.8, e - a), 330, 700), a + .08, .055); [put(fx, bell(84 + (0, 4, 7, 11, 14)[j], .8), a + .25 + j * .16, .05) for j in range(5)]
    if k == "jelly": put(fx, wub(e - a), a + .04, .20); [put(fx, boing(150 + 40 * (j % 2), .34), a + .15 + j * 1 / 3, .13) for j in range(int((e - a) * 3) - 1)]
if ep.get("finale", {}).get("skin") == "galaxy":
    t = tt(2.2); put(fx, sum(np.sin(2 * np.pi * hz(67 + n) * t + 2.2 * np.sin(2 * np.pi * .7 * t + n)) for n in (0, 7, 12, 16)) / 4 * fade(2.2, .3, 1.2), boom + .1, .10); [put(fx, bell(86 + (0, 5, 7, 12, 14, 19)[j % 6], .9), boom + .7 + j * .15, .045) for j in range(12)]
put(fx, slam(), stop - .03, .42); s = tt(.35); put(fx, brass(41, .32) * .8, stop - .03, .13)
wh, we = B["whirl"]["t0"], B["whirl"]["t1"]; t = tt(we - wh + .8); u = t / t[-1]; put(fx, (filt(noise(len(t) / SR)[:len(t)], [500, 5000], "band") * .5 + .35 * sweep(180 + 900 * u ** 2)) * u ** 1.3, wh, .26)
[put(fx, pop(380 + 34 * k), wh + .34 + k * .036, .26) for k in range(22)]; k = 0; t0 = wh
while t0 < boom - .03: put(fx, clap(), t0, .10 + .22 * (t0 - wh) / (boom - wh)); t0 += .125 if t0 < we else .0625
t = tt(boom - we); u = t / t[-1]; put(fx, (np.sin(2 * np.pi * 46 * t) + .5 * np.sin(2 * np.pi * 69 * t)) * (.3 + .7 * u) * (1 + .4 * np.sin(2 * np.pi * 14 * t)), we, .30)
put(fx, burp(), boom - .02, .50); put(fx, slam(), boom, .8); put(fx, splash(), boom + .02, .4); [put(fx, bell(79 + k), boom + .10 + j * .055, .10) for j, k in enumerate((0, 4, 7, 12, 16, 19, 24))]; [put(fx, pop(600 + 900 * rng.random()), boom + .1 + rng.random() * 1.1, .12) for _ in range(26)]
for i in range(4): put(fx, pop(440 + 90 * i), B["ask"]["t0"] - .05 + i * .09, .30)
put(fx, whoosh(.5, 400, 3600), T - .56, .20)
# ---------- mix ----------
v = np.load(W + "/voice.npz"); up = lambda x: np.pad(resample_poly(x, SR, 24000), (0, N))[:N]; vo = up(v["wibbo"]) + up(v["other"]) * 1.05
env = np.convolve(np.abs(vo), np.ones(int(.12 * SR)) / int(.12 * SR), "same"); duck = 1 - .55 * np.clip(env / .05, 0, 1)
ir = noise(.35) * np.exp(-tt(.35) * 16); ir /= np.sqrt((ir ** 2).sum()); wet = fftconvolve(mus * .5 + fx * .6, ir)[:N] * .10
m = vo * 1.75 + mus * .52 * duck + fx * (1 - .25 * np.clip(env / .05, 0, 1)); d = int(.011 * SR); st = np.stack([m + wet, m + np.roll(wet, d)], 1)
st[:, 0] += .05 * mus; st[:, 1] += .05 * np.roll(mus, d); st = np.tanh(st * 1.25); st *= .74 / np.abs(st).max(); sf.write(W + "/mix.wav", st, SR, subtype="PCM_24"); print("mix ok", T)
