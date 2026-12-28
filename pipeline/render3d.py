"""Render a 3D episode: stills (--at t1 t2 ... -> work/<id>/check.png) or the full video."""
import argparse, functools, http.server, json, math, os, subprocess, sys, threading, time
from multiprocessing import Process
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); FPS = 30

def serve():
    class H(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=ROOT + "/engine3d")); threading.Thread(target=s.serve_forever, daemon=True).start(); return s.server_address[1]

def page(p, ep, tm, port):
    b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport=dict(zip(("width", "height"), ep.get("size", [1080, 1920])))); errs = []
    pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
    pg.goto(f"http://127.0.0.1:{port}/{ep.get('page','index.html')}"); pg.wait_for_function("window.loaded===true", timeout=60000)
    pg.evaluate("([e,t])=>setData(e,t)", [ep, tm]); pg.set_default_timeout(120000); pg.evaluate("render(0)")
    if [e for e in errs if "favicon" not in e and "404" not in e]: raise SystemExit("ENGINE ERROR: " + "\n".join(errs)[:3000])
    return b, pg

def part(ep, tm, f0, f1, out):
    port = serve()
    with sync_playwright() as p:
        b, pg = page(p, ep, tm, port); tmp = out[:-4] + ".part.mp4"
        ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "14", "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", str(FPS), tmp], stdin=subprocess.PIPE)
        t0 = time.time()
        for f in range(f0, f1):
            pg.evaluate(f"render({f / FPS})"); ff.stdin.write(pg.screenshot(type="png"))
            if (f - f0) % 60 == 59: print(f"{os.path.basename(out)} {f - f0 + 1}/{f1 - f0} {(time.time() - t0) / (f - f0 + 1):.2f}s/frame", flush=True)
        ff.stdin.close(); ff.wait() == 0 and os.rename(tmp, out); b.close()

if __name__ == "__main__":
    a = argparse.ArgumentParser(); a.add_argument("episode"); a.add_argument("--at", nargs="*", type=float); a.add_argument("--cols", type=int, default=6); a.add_argument("--w", type=int, default=300); a.add_argument("--out", default="check.png"); a.add_argument("--only"); x = a.parse_args()
    ep = json.load(open(x.episode)); W = f"{ROOT}/work/{ep['id']}"; tm = json.load(open(W + "/timing.json"))
    if x.at is not None:
        from PIL import Image; import io
        ims = []; t0 = time.time()
        with sync_playwright() as p:
            b, pg = page(p, ep, tm, serve())
            for t in x.at: pg.evaluate(f"render({t})"); ims.append(Image.open(io.BytesIO(pg.screenshot(type="png"))).convert("RGB"))
            b.close()
        sw, sh = ep.get('size', [1080, 1920]); h = x.w * sh // sw; c = min(x.cols, len(ims)); s = Image.new("RGB", (c * x.w, math.ceil(len(ims) / c) * h))
        for i, im in enumerate(ims): s.paste(im.resize((x.w, h), Image.LANCZOS), (i % c * x.w, i // c * h))
        s.save(f"{W}/{x.out}"); print("ok", round((time.time() - t0) / len(ims), 2), "s each"); sys.exit()
    n = round(tm["total"] * FPS); k = max(4, 2 * math.ceil(n / 600)); cut = [round(n * i / k) for i in range(k + 1)]; os.makedirs(W + "/scenes", exist_ok=True); fs = [f"{W}/scenes/p{i}.mp4" for i in range(k)]
    todo = [i for i in range(k) if not os.path.exists(fs[i])]
    for j in range(0, len(todo), 2):
        ps = [Process(target=part, args=(ep, tm, cut[i], cut[i + 1], fs[i])) for i in todo[j:j + 2]]; [q.start() for q in ps]; [q.join() for q in ps]
    if not all(os.path.exists(f) for f in fs): sys.exit("render failed")
    open(W + "/list.txt", "w").write("".join(f"file '{f}'\n" for f in fs))
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", W + "/list.txt", "-i", W + "/mix.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-ar", "48000", "-movflags", "+faststart", W + "/video.mp4"], check=True); print("done")
