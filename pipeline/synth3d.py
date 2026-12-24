"""Instruments, effects and mix shared by new 3D episode types. Everything is synthesised here (free to use); 120 bpm, matches his bounce."""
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
# ---------- sound effects ----------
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
def mixdown(mus, fx):
    v = np.load(W + "/voice.npz"); up = lambda x: np.pad(resample_poly(x, SR, 24000), (0, N))[:N]; vo = up(v["wibbo"]) + up(v["other"]) * 1.05
    env = np.convolve(np.abs(vo), np.ones(int(.12 * SR)) / int(.12 * SR), "same"); duck = 1 - .55 * np.clip(env / .05, 0, 1)
    ir = noise(.35) * np.exp(-tt(.35) * 16); ir /= np.sqrt((ir ** 2).sum()); wet = fftconvolve(mus * .5 + fx * .6, ir)[:N] * .10
    m = vo * 1.75 + mus * .52 * duck + fx * (1 - .25 * np.clip(env / .05, 0, 1)); d = int(.011 * SR); st = np.stack([m + wet, m + np.roll(wet, d)], 1)
    st[:, 0] += .05 * mus; st[:, 1] += .05 * np.roll(mus, d); st = np.tanh(st * 1.25); st *= .74 / np.abs(st).max(); sf.write(W + "/mix.wav", st, SR, subtype="PCM_24"); print("mix ok", T)
