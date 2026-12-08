"""제작 흐름: 대본 → (검수) → 이미지 → 음성 → 영상 조립. 대시보드가 백그라운드로 실행합니다."""
import hashlib
import json
import re
import threading
import traceback
from pathlib import Path

from . import config, db, gemini, images, render

_lock = threading.Lock()  # 한 번에 영상 하나씩 제작 (무료 한도 보호)


def video_dir(vid: int) -> Path:
    v = db.get(vid)
    slug = re.sub(r"[^0-9A-Za-z가-힣]+", "-", (v["topic"] if v else str(vid)))[:30].strip("-")
    d = config.OUTPUT_DIR / f"{vid:04d}-{slug}"
    d.mkdir(parents=True, exist_ok=True)
    return d


def final_path(vid: int) -> Path:
    return video_dir(vid) / "final.mp4"


def _h(text: str) -> str:
    return hashlib.md5(text.encode("utf-8")).hexdigest()[:10]


# ------------------------------------------------------------ 대본

def make_script(vid: int) -> None:
    v = db.get(vid)
    db.update(vid, status="scripting", progress="Gemini 가 대본을 쓰는 중…", error="")
    try:
        script = gemini.write_script(v["topic"], v["series"])
        db.update(vid, script=script, status="review", progress="대본이 준비됐습니다. 검수 후 승인하세요.")
    except Exception as e:
        db.update(vid, status="failed", error=f"대본 생성 실패: {e}", progress="")


def make_script_async(vid: int) -> None:
    threading.Thread(target=make_script, args=(vid,), daemon=True).start()


# ------------------------------------------------------------ 제작

def produce(vid: int, redo_images: set[int] | None = None) -> None:
    redo_images = redo_images or set()
    with _lock:
        v = db.get(vid)
        script = v["script_obj"]
        if not script:
            db.update(vid, status="failed", error="대본이 없습니다.")
            return
        d = video_dir(vid)
        work = d / "work"
        work.mkdir(exist_ok=True)
        scenes = script["scenes"]
        n = len(scenes)
        try:
            db.update(vid, status="producing", error="")
            # 1) 이미지
            for i, sc in enumerate(scenes):
                img = d / f"scene{i+1}.png"
                key = d / f"scene{i+1}.prompt"
                if img.exists() and key.exists() and key.read_text(encoding="utf-8") == sc["image_prompt"] and i not in redo_images:
                    continue
                db.update(vid, progress=f"이미지 생성 중 ({i+1}/{n})")
                images.generate(sc["image_prompt"], img, seed=None)
                key.write_text(sc["image_prompt"], encoding="utf-8")

            # 2) 음성
            durs = []
            for i, sc in enumerate(scenes):
                wav = d / f"scene{i+1}.wav"
                meta = d / f"scene{i+1}.voice.json"
                sig = _h(sc["narration"] + config.tts_voice() + config.tts_model())
                if wav.exists() and meta.exists():
                    m = json.loads(meta.read_text(encoding="utf-8"))
                    if m.get("sig") == sig:
                        durs.append(m["dur"])
                        continue
                db.update(vid, progress=f"음성 생성 중 ({i+1}/{n})")
                dur = gemini.speak(sc["narration"], wav)
                meta.write_text(json.dumps({"sig": sig, "dur": dur}), encoding="utf-8")
                durs.append(dur)

            # 3) 장면 영상
            from .fonts import ensure_fonts
            ensure_fonts()
            files, clip_durs = [], []
            for i, sc in enumerate(scenes):
                db.update(vid, progress=f"영상 조립 중 ({i+1}/{n})")
                base = render.compose_base(d / f"scene{i+1}.png", work / f"base{i+1}.png")
                top = script.get("hook_text") if i == 0 else sc.get("on_screen_text", "")
                files.append(render.render_scene(base, top, sc["narration"], d / f"scene{i+1}.wav", durs[i], work, i + 1))
                clip_durs.append(durs[i] + 0.3)

            # 4) 합치기 + 배경음
            db.update(vid, progress="배경음 넣고 마무리 중")
            render.concat_and_mix(files, clip_durs, final_path(vid), work)
            render.thumbnail(work / "base1.png", script.get("hook_text", ""), d / "thumbnail.jpg")
            write_upload_text(vid)
            db.update(vid, status="done", progress=f"완성 ({sum(clip_durs):.0f}초)")
        except Exception as e:
            traceback.print_exc()
            db.update(vid, status="failed", error=str(e), progress="")


def produce_async(vid: int, redo_images: set[int] | None = None) -> None:
    threading.Thread(target=produce, args=(vid, redo_images), daemon=True).start()


# ------------------------------------------------------------ 업로드용 글

def upload_text(vid: int) -> dict:
    v = db.get(vid)
    s = v["script_obj"] or {}
    tags = " ".join("#" + t.lstrip("#").replace(" ", "") for t in s.get("hashtags", [])[:5])
    desc = s.get("description", "").strip()
    teaser = s.get("next_teaser", "").strip()
    body = desc + (f"\n\n다음 편: {teaser}" if teaser else "") + "\n\n※ 일부 장면은 AI로 만든 시각화입니다.\n\n" + tags
    title = s.get("title", v["topic"]).strip()
    if v["series"] and v["series"] not in title:
        title = f"{title} | {v['series']}"
    return {"title": title[:100], "description": body.strip()}


def write_upload_text(vid: int) -> None:
    t = upload_text(vid)
    (video_dir(vid) / "upload.txt").write_text(f"[제목]\n{t['title']}\n\n[설명]\n{t['description']}\n", encoding="utf-8")
