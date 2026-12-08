"""잘 되는 한국 이야기형/잡학 쇼츠를 모아 대본(자막)과 컷 속도를 분석. GitHub Actions 에서 실행."""
import json, re, subprocess, sys, glob, os
from pathlib import Path

OUT = Path("research/out")
OUT.mkdir(parents=True, exist_ok=True)
QUERIES = ["왜 그럴까 쇼츠", "몰랐던 사실 shorts", "숨겨진 이유 쇼츠", "알고 나면 소름 shorts",
           "잡학 쇼츠", "이거 왜 이렇게 생겼을까 shorts", "아무도 모르는 이유 쇼츠", "반전 사실 쇼츠"]

def yt(args, timeout=300):
    return subprocess.run(["yt-dlp", "--no-warnings", *args], capture_output=True, text=True, timeout=timeout)

cands = {}
for q in QUERIES:
    p = yt(["-J", "--flat-playlist", f"ytsearch40:{q}"])
    if p.returncode != 0:
        print("search fail", q, p.stderr[-300:]); continue
    for e in json.loads(p.stdout).get("entries", []):
        if not e or not e.get("id"): continue
        d = e.get("duration") or 0
        if d and d > 75: continue
        cands[e["id"]] = {"id": e["id"], "title": e.get("title"), "channel": e.get("channel") or e.get("uploader"),
                          "views": e.get("view_count") or 0, "duration": d}
print("candidates", len(cands))
ranked = sorted(cands.values(), key=lambda x: -(x["views"] or 0))
picked, per_ch = [], {}
for c in ranked:
    if per_ch.get(c["channel"], 0) >= 2: continue
    picked.append(c); per_ch[c["channel"]] = per_ch.get(c["channel"], 0) + 1
    if len(picked) >= 15: break

def vtt_text(path):
    lines, out, last = Path(path).read_text(encoding="utf-8", errors="ignore").splitlines(), [], ""
    t = ""
    for ln in lines:
        m = re.match(r"(\d\d:\d\d:\d\d\.\d+) -->", ln)
        if m: t = m.group(1)[3:8]; continue
        ln = re.sub(r"<[^>]+>", "", ln).strip()
        if not ln or ln.startswith(("WEBVTT", "Kind:", "Language:")) or ln == last: continue
        out.append(f"[{t}] {ln}"); last = ln
    return "\n".join(out)

results = []
for c in picked:
    url = f"https://www.youtube.com/shorts/{c['id']}"
    d = OUT / c["id"]; d.mkdir(exist_ok=True)
    info = yt(["-J", "--skip-download", url])
    if info.returncode == 0:
        j = json.loads(info.stdout)
        c.update(views=j.get("view_count") or c["views"], duration=j.get("duration") or c["duration"],
                 upload_date=j.get("upload_date"), description=(j.get("description") or "")[:300],
                 tags=(j.get("tags") or [])[:15])
    yt(["--skip-download", "--write-auto-subs", "--write-subs", "--sub-langs", "ko.*,ko", "--sub-format", "vtt",
        "-o", str(d / "sub"), url])
    subs = glob.glob(str(d / "sub*.vtt"))
    c["script"] = vtt_text(subs[0]) if subs else ""
    v = yt(["-f", "worst[ext=mp4]/worst", "-o", str(d / "v.%(ext)s"), url], timeout=600)
    vids = glob.glob(str(d / "v.*"))
    if vids:
        p = subprocess.run(["ffmpeg", "-hide_banner", "-i", vids[0], "-vf", "select='gt(scene,0.3)',showinfo", "-f", "null", "-"],
                           capture_output=True, text=True)
        cuts = [float(x) for x in re.findall(r"pts_time:([\d.]+)", p.stderr)]
        dur = c.get("duration") or 1
        c["cuts"] = len(cuts); c["cut_times"] = [round(x, 1) for x in cuts[:40]]
        c["avg_shot"] = round(dur / (len(cuts) + 1), 2)
        for t in (0.2, 1.0, 3.0):
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(t), "-i", vids[0], "-frames:v", "1",
                            "-vf", "scale=240:-1", str(d / f"f{t}.jpg")])
        os.remove(vids[0])
    else:
        c["video_error"] = (v.stderr or "")[-200:]
    results.append(c)
    print(c["views"], c["channel"], c["title"], c.get("cuts"), bool(c["script"]))

(OUT / "results.json").write_text(json.dumps(results, ensure_ascii=False, indent=1), encoding="utf-8")
