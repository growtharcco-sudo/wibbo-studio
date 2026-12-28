"""Upload queued long 16:9 videos to YouTube only. Runs in GitHub Actions ("Post long video"); Claude never posts directly.

queue_long/<id>/post.json   youtube_title, youtube_description, youtube_tags, post_at, sha256, bytes
queue_long/<id>/SKIP        cancels it
branch long-media           <id>/part_00, part_01 ... (the full video cut in 90 MB pieces) and <id>/cover.png, checked out in $LONG_DIR
Safe to run again: a video that has a yt_video_id in result.json is never uploaded twice.
"""
import datetime as dt, glob, hashlib, json, os, shutil, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); LONG = os.environ.get("LONG_DIR", "long-media"); DRY = "--dry-run" in sys.argv


def join(vid, post, out):
    h = hashlib.sha256(); n = 0
    with open(out, "wb") as f:
        for p in sorted(glob.glob(f"{LONG}/{vid}/part_*")):
            d = open(p, "rb").read(); f.write(d); h.update(d); n += len(d)
    if n != post["bytes"] or h.hexdigest() != post["sha256"]: raise RuntimeError(f"video pieces do not match: {n} bytes, expected {post['bytes']}")


def main():
    q = f"{ROOT}/queue_long"; bad = 0
    for vid in sorted(os.listdir(q)) if os.path.isdir(q) else []:
        d = f"{q}/{vid}"; pj = f"{d}/post.json"
        if not os.path.exists(pj): continue
        post = json.load(open(pj)); rp = f"{d}/result.json"; res = json.load(open(rp)) if os.path.exists(rp) else {}
        if os.path.exists(f"{d}/SKIP"): shutil.move(d, f"{ROOT}/posted/{vid}__skipped"); print(f"{vid}: skipped"); continue
        now = dt.datetime.now(dt.timezone.utc)
        if dt.datetime.fromisoformat(post["post_at"]) > now: print(f"{vid}: not due yet"); continue
        try:
            if not DRY: import youtube
            if "yt_video_id" not in res:
                join(vid, post, "/tmp/long.mp4"); print(f"{vid}: pieces joined and verified, {post['bytes']} bytes")
                if DRY: continue

                res.update(youtube.upload_short("/tmp/long.mp4", post["youtube_title"], post["youtube_description"], post.get("youtube_tags"), made_for_kids=True))
                res["yt_url"] = "https://www.youtube.com/watch?v=" + res["yt_video_id"]; json.dump(res, open(rp, "w"), indent=1); print("  YouTube:", res["yt_url"], res.get("yt_privacy"))
            cov = f"{LONG}/{vid}/cover.png"
            if os.path.exists(cov) and res.get("yt_thumbnail") != "set":
                try: res["yt_thumbnail"] = youtube.set_thumbnail(res["yt_video_id"], cov)
                except Exception as e: res["yt_thumbnail"] = f"failed ({type(e).__name__})"
            res["posted_at"] = now.isoformat(); json.dump(res, open(rp, "w"), indent=1); shutil.move(d, f"{ROOT}/posted/{vid}"); print("  thumbnail:", res.get("yt_thumbnail"))
        except Exception as e:
            bad += 1; res["last_error"] = f"{now.isoformat()} {e}"; json.dump(res, open(rp, "w"), indent=1); print("  FAILED:", e)
    sys.exit(1 if bad else 0)


if __name__ == "__main__": main()
