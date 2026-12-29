"""Coming-up opening for the Magic Door: five wild moments from the finished scenes with a voice over. Writes scene s00 (video.mp4 + mix.wav)."""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
os.makedirs("work/L02_magic_door_s00", exist_ok=True); N = "narrator"
b = lambda i, s, p: {"id": i, "by": N, "say": s, "pause": p, "speed": 1.0}
ep = {"id": "L02_magic_door_s00", "beats": [b("a", "Wobbly jelly!", .15), b("b", "A giant kitty!", .35), b("c", "Run, Wibbo, run!", .35), b("d", "And a rainbow explosion!", .35), b("e", "What's behind the magic door? Let's go!", .4)], "tail": .55, "music": [[0, "party"]], "caps": [], "scene": "teaser", "opt": {}}
json.dump(ep, open("episodes3d/L02_magic_door_s00.json", "w"), indent=1)
subprocess.run([sys.executable, "pipeline/voice3d.py", "episodes3d/L02_magic_door_s00.json"], check=True); T = json.load(open("work/L02_magic_door_s00/timing.json")); B = T["beats"]
tm = lambda s: json.load(open(f"work/L02_magic_door_s{s}/timing.json"))["beats"]
cuts = [0] + [round((B[k]["t0"] - .12) * 30) for k in "bcde"] + [round(T["total"] * 30)]
src = [("02", tm("02")["c5"]["t0"] - .15), ("04", tm("04")["n7"]["t0"] - .05), ("06", tm("06")["j2"]["t0"] - 1.0), ("08", tm("08")["boom"]["t0"] + .15), ("01", tm("01")["open"]["t0"] + .2)]
w = "work/L02_magic_door_s00"; L = []
F = []; I = []
for i, (s, t) in enumerate(src): I += ["-i", f"work/L02_magic_door_s{s}/video.mp4"]; f = round(t * 30); n = cuts[i + 1] - cuts[i]; F.append(f"[{i}:v]trim=start_frame={f}:end_frame={f + n},setpts=N/30/TB[v{i}]"); print(s, round(t, 2), n)
tot = cuts[-1]; fc = ";".join(F) + ";" + "".join(f"[v{i}]" for i in range(5)) + f"concat=n=5:v=1,fps=30,fade=t=out:st={tot / 30 - .3:.3f}:d=0.3:color=0xfff6e2,format=yuv420p[o]"
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *I, "-filter_complex", fc, "-map", "[o]", "-an", "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", "30", w + "/video.mp4"], check=True)
