"""Join finished long-episode scenes: pictures copied untouched, sound joined as one track with every scene at the same loudness."""
import json, subprocess, sys, re, os
import numpy as np, soundfile as sf
ids, out = sys.argv[1].split(","), sys.argv[2]; T = []; A = []
for i in ids:
    w = f"work/{i}"; o = subprocess.run(["ffmpeg", "-hide_banner", "-i", w + "/mix.wav", "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr; I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", o)[-1])
    n = int(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", w + "/video.mp4"], capture_output=True, text=True).stdout.strip().strip(",")); x, sr = sf.read(w + "/mix.wav"); N = n * 1600
    x = np.pad(x, ((0, max(0, N - len(x))), (0, 0)))[:N] * 10 ** ((-15 - I) / 20); A.append(x); T.append(n / 30); print(i, n, "frames", I, "LUFS, peak after", round(float(np.abs(x).max()), 2))
a = np.concatenate(A); a = np.where(np.abs(a) > .8, np.sign(a) * (.8 + .17 * np.tanh((np.abs(a) - .8) / .17)), a); sf.write("/tmp/long.wav", a, 48000, subtype="PCM_24")
open("/tmp/long.txt", "w").write("".join(f"file '{os.path.abspath(f'work/{i}/video.mp4')}'\n" for i in ids))
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "/tmp/long.txt", "-i", "/tmp/long.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", out], check=True)
t = 0
for i, d in zip(ids, T): print(f"{int(t // 60)}:{int(t % 60):02d}", i); t += d
print("total", round(t, 2))
