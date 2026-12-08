"""쇼츠 스튜디오: 주제 → 대본 검수 → 영상 제작 → 업로드 대시보드.

실행: python app.py  (브라우저에서 http://127.0.0.1:8765 열기)
"""
import os
import platform
import subprocess
import sys
import webbrowser
from datetime import datetime
from threading import Timer

from fastapi import FastAPI, Form, Request
from fastapi.responses import HTMLResponse, RedirectResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from studio import config, db, gemini, images, produce, render

HOST, PORT = os.getenv("STUDIO_HOST", "127.0.0.1"), int(os.getenv("STUDIO_PORT", "8765"))
IN_CLOUD = bool(os.getenv("CODESPACES"))

app = FastAPI(title="쇼츠 스튜디오")
app.mount("/static", StaticFiles(directory=config.ROOT / "static"), name="static")
app.mount("/files", StaticFiles(directory=config.OUTPUT_DIR), name="files")
tpl = Jinja2Templates(directory=config.ROOT / "templates")
db.init()


def back(url: str):
    return RedirectResponse(url, status_code=303)


def file_url(vid: int, name: str) -> str | None:
    p = produce.video_dir(vid) / name
    if not p.exists():
        return None
    return f"/files/{p.parent.name}/{name}?v={int(p.stat().st_mtime)}"


# ------------------------------------------------------------ 홈 / 주제 큐

@app.get("/", response_class=HTMLResponse)
def home(request: Request):
    vids = db.all_videos()
    stock = sum(1 for v in vids if v["status"] == "done")
    scheduled = [v for v in vids if v["status"] == "scheduled"]
    flash = getattr(app.state, "flash", "")
    app.state.flash = ""
    return tpl.TemplateResponse(request, "index.html", {"vids": vids, "stock": stock, "scheduled": scheduled, "flash": flash})


@app.post("/topics")
def add_topics(topics: str = Form(...), series: str = Form(""), auto_script: str = Form("")):
    ids = []
    for line in topics.splitlines():
        if line.strip():
            ids.append(db.add(line.strip(), series))
    if auto_script:
        for vid in ids:
            produce.make_script_async(vid)
    return back("/")


@app.post("/topics/suggest")
def suggest(count: int = Form(5), series: str = Form(""), hint: str = Form(""), auto_script: str = Form("")):
    existing = [v["topic"] for v in db.all_videos()]
    try:
        topics = gemini.suggest_topics(max(1, min(count, 20)), series, hint, existing)
    except Exception as e:
        app.state.flash = f"주제 추천 실패: {e}"
        return back("/")
    ids = [db.add(t, series) for t in topics]
    if auto_script:
        for vid in ids:
            produce.make_script_async(vid)
    app.state.flash = f"AI가 주제 {len(ids)}개를 추가했습니다." + (" 대본을 쓰는 중이에요." if auto_script else "")
    return back("/")


@app.post("/videos/{vid}/script")
def make_script(vid: int):
    produce.make_script_async(vid)
    return back(f"/videos/{vid}")


@app.post("/videos/{vid}/delete")
def delete_video(vid: int):
    db.delete(vid)
    return back("/")


# ------------------------------------------------------------ 영상 상세 / 검수

@app.get("/videos/{vid}", response_class=HTMLResponse)
def video_page(request: Request, vid: int):
    v = db.get(vid)
    if not v:
        return back("/")
    s = v["script_obj"]
    scene_imgs = []
    if s:
        scene_imgs = [file_url(vid, f"scene{i+1}.png") for i in range(len(s["scenes"]))]
    ctx = {
        "v": v,
        "s": s,
        "scene_imgs": scene_imgs,
        "video_url": file_url(vid, "final.mp4"),
        "thumb_url": file_url(vid, "thumbnail.jpg"),
        "up": produce.upload_text(vid) if s else None,
        "busy": v["status"] in ("scripting", "producing"),
        "in_cloud": IN_CLOUD,
    }
    return tpl.TemplateResponse(request, "video.html", ctx)


async def _script_from_form(request: Request, vid: int) -> dict:
    form = await request.form()
    old = db.get(vid)["script_obj"] or {}
    scenes = []
    i = 0
    while f"narration_{i}" in form:
        if not form.get(f"delete_{i}"):
            scenes.append(
                {
                    "narration": form[f"narration_{i}"].strip(),
                    "on_screen_text": form.get(f"on_screen_{i}", "").strip(),
                    "image_prompt": form.get(f"image_prompt_{i}", "").strip(),
                }
            )
        i += 1
    return {
        **old,
        "title": form.get("title", "").strip(),
        "hook_text": form.get("hook_text", "").strip(),
        "description": form.get("description", "").strip(),
        "hashtags": [t.strip().lstrip("#") for t in form.get("hashtags", "").replace("\n", ",").split(",") if t.strip()],
        "next_teaser": form.get("next_teaser", "").strip(),
        "scenes": scenes,
    }


@app.post("/videos/{vid}/save")
async def save_script(request: Request, vid: int):
    form = await request.form()
    script = await _script_from_form(request, vid)
    action = form.get("action", "save")
    if action == "add_scene":
        script["scenes"].append({"narration": "", "on_screen_text": "", "image_prompt": ""})
    db.update(vid, script=script)
    if action == "produce":
        produce.produce_async(vid)
    return back(f"/videos/{vid}")


@app.post("/videos/{vid}/produce")
def produce_video(vid: int, redo: str = Form("")):
    redo_set = {int(redo) - 1} if redo.isdigit() else set()
    produce.produce_async(vid, redo_set)
    return back(f"/videos/{vid}")


# ------------------------------------------------------------ 업로드

@app.post("/videos/{vid}/open-folder")
def open_folder(vid: int):
    path = str(produce.video_dir(vid))
    try:
        if platform.system() == "Windows":
            os.startfile(path)  # type: ignore[attr-defined]
        elif platform.system() == "Darwin":
            subprocess.Popen(["open", path])
        else:
            subprocess.Popen(["xdg-open", path])
    except Exception as e:
        db.update(vid, error=f"폴더 열기 실패: {e} (경로: {path})")
    return back(f"/videos/{vid}#upload")


@app.post("/videos/{vid}/mark")
def mark_uploaded(vid: int, when: str = Form(""), url: str = Form("")):
    status = "published"
    if when:
        try:
            status = "scheduled" if datetime.fromisoformat(when) > datetime.now() else "published"
        except ValueError:
            pass
    db.update(vid, status=status, scheduled_at=when, youtube_url=url.strip())
    return back(f"/videos/{vid}#upload")


@app.post("/videos/{vid}/unmark")
def unmark(vid: int):
    db.update(vid, status="done", scheduled_at="", youtube_url="")
    return back(f"/videos/{vid}#upload")


# ------------------------------------------------------------ 캘린더 / 설정

@app.get("/calendar", response_class=HTMLResponse)
def calendar(request: Request):
    vids = [v for v in db.all_videos() if v["scheduled_at"]]
    vids.sort(key=lambda v: v["scheduled_at"])
    return tpl.TemplateResponse(request, "calendar.html", {"vids": vids})


@app.get("/settings", response_class=HTMLResponse)
def settings(request: Request, tested: str = ""):
    ctx = {
        "has_gemini": bool(config.gemini_key()),
        "has_cf": bool(config.env("CF_ACCOUNT_ID") and config.env("CF_API_TOKEN")),
        "provider": config.image_provider(),
        "voice": config.tts_voice(),
        "music": sorted(p.name for p in config.MUSIC_DIR.iterdir() if not p.name.startswith(".")),
        "sfx": sorted(p.name for p in config.SFX_DIR.iterdir() if not p.name.startswith(".")),
        "rules": config.SCRIPT_RULES_PATH.read_text(encoding="utf-8") if config.SCRIPT_RULES_PATH.exists() else "",
        "style": config.STYLE_PATH.read_text(encoding="utf-8") if config.STYLE_PATH.exists() else "",
        "results": getattr(request.app.state, "test_results", None) if tested else None,
        "root": str(config.ROOT),
        "gemini_mask": _mask(config.gemini_key()),
        "cf_acc_mask": _mask(config.env("CF_ACCOUNT_ID")),
        "cf_tok_mask": _mask(config.env("CF_API_TOKEN")),
    }
    return tpl.TemplateResponse(request, "settings.html", ctx)


def _mask(v: str) -> str:
    return f"{v[:6]}…{v[-4:]}" if len(v) > 12 else ("있음" if v else "")


@app.post("/settings/test")
def test_connections(request: Request):
    results = []
    for name, fn in [
        ("대본 (Gemini)", gemini.ping_text),
        ("이미지", images.ping),
        ("음성 (Gemini TTS)", _ping_tts),
        ("영상 조립 (FFmpeg)", lambda: render.ffmpeg_bin()),
    ]:
        try:
            results.append((name, True, str(fn())))
        except Exception as e:
            results.append((name, False, str(e)[:300]))
    request.app.state.test_results = results
    return back("/settings?tested=1")


def _ping_tts():
    import tempfile
    from pathlib import Path

    with tempfile.TemporaryDirectory() as t:
        dur = gemini.speak("연결 테스트입니다.", Path(t) / "t.wav")
    return f"{config.tts_voice()} 목소리, {dur:.1f}초 음성 생성 성공"


@app.post("/settings/keys")
def save_keys(gemini_key: str = Form(""), cf_account: str = Form(""), cf_token: str = Form(""), provider: str = Form("cloudflare")):
    import re

    def clean(v: str) -> str:
        return re.sub(r"[\s'\"<>]", "", v)

    updates = {"IMAGE_PROVIDER": provider if provider in ("cloudflare", "placeholder") else "cloudflare"}
    if clean(gemini_key):
        updates["GEMINI_API_KEY"] = clean(gemini_key)
    if clean(cf_account):
        updates["CF_ACCOUNT_ID"] = clean(cf_account)
    if clean(cf_token):
        updates["CF_API_TOKEN"] = clean(cf_token)
    env_path = config.ROOT / ".env"
    lines = env_path.read_text(encoding="utf-8-sig").splitlines() if env_path.exists() else []
    done = set()
    for i, ln in enumerate(lines):
        k = ln.split("=", 1)[0].strip()
        if k in updates:
            lines[i] = f"{k}={updates[k]}"
            done.add(k)
    lines += [f"{k}={v}" for k, v in updates.items() if k not in done]
    env_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    for k, v in updates.items():
        os.environ[k] = v
    app.state.test_results = [("키 저장", True, "저장했습니다. 아래 [연결 테스트]로 확인하세요.")]
    return back("/settings?tested=1")


@app.post("/settings/files")
def save_settings_files(rules: str = Form(""), style: str = Form("")):
    if rules.strip():
        config.SCRIPT_RULES_PATH.write_text(rules.replace("\r\n", "\n"), encoding="utf-8")
    if style.strip():
        config.STYLE_PATH.write_text(style.strip(), encoding="utf-8")
    return back("/settings")


if __name__ == "__main__":
    import uvicorn

    url = f"http://{HOST}:{PORT}"
    print(f"\n쇼츠 스튜디오 실행 중 → {url}\n(끄려면 이 창에서 Ctrl+C)\n")
    if "--no-browser" not in sys.argv:
        Timer(1.5, lambda: webbrowser.open(url)).start()
    uvicorn.run(app, host=HOST, port=PORT, log_level="warning")
