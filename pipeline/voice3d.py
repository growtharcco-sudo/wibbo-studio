"""Voices + timing for a 3D episode. Locked channel voices (kit.VOICES); a beat may set its own "pitch" for a gag."""
import json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit, voice
SR = 24000; FPS = 30

def make(ep, out):
    from kokoro_onnx import Kokoro
    k = Kokoro(*voice.ensure_model()); tmp = tempfile.mkdtemp(); t = 0; B = {}; clips = []
    for b in ep["beats"]:
        t = b["at"] if "at" in b else B[b["after"][0]]["t0"] + b["after"][1] if "after" in b else t + b.get("pause", 0.2); d = dict(t0=t)
        if "hold" in b: t += b["hold"]
        else:
            v = ep.get("cast", {}).get(b["by"]) or kit.VOICES[b["by"]]; a, sr = k.create(b["say"], voice=v["voice"], speed=b.get("speed", 1.05 if b["by"] == "narrator" else v["speed"]), lang="en-us")
            a = voice._trim(a)
            if v.get("fx"):
                p, q = tmp + "/a.wav", tmp + "/b.wav"; sf.write(p, a, sr); fx = v["fx"]
                if b.get("pitch"): fx = f"rubberband=pitch={b['pitch']}:formant=shifted:pitchq=quality"
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", p, "-af", fx + "," + voice.POLISH + f",aresample={SR}", q], check=True); a, _ = sf.read(q)
            a = a / (np.sqrt(np.mean(a[np.abs(a) > .02] ** 2)) + 1e-9) * 0.13
            clips.append((b["by"], t, a)); t += len(a) / SR
        d["t1"] = t; B[b["id"]] = d
    total = ep.get("end_at") or round((t + ep.get("tail", .8)) * FPS) / FPS; n = int(total * SR) + 1
    tr = {"wibbo": np.zeros(n), "other": np.zeros(n)}
    for by, s, a in clips:
        i = int(s * SR); x = tr["wibbo" if by == "wibbo" else "other"]; m = min(len(a), n - i); x[i:i + m] += a[:m]
    hop = SR // FPS
    def lips(w):
        e = np.array([np.sqrt(np.mean(w[i:i + hop] ** 2)) for i in range(0, n - hop, hop)]); q = e[e > .005]
        return np.convolve(np.clip(e / (np.percentile(q, 85) if len(q) else 1) - .1, 0, 1), [.2, .6, .2], "same")
    e = lips(tr["wibbo"]); e2 = lips(tr["other"])
    os.makedirs(out, exist_ok=True); np.savez(out + "/voice.npz", **tr)
    json.dump({"beats": B, "total": total, "lips": [round(float(x), 3) for x in e], "lips2": [round(float(x), 3) for x in e2]}, open(out + "/timing.json", "w"))
    return B, total

if __name__ == "__main__":
    ep = json.load(open(sys.argv[1])); B, T = make(ep, "work/" + ep["id"])
    for k, v in B.items(): print(k, round(v["t0"], 2), round(v["t1"], 2))
    print("total", T)
