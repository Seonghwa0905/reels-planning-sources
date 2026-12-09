"""제작 흐름: 대본 → (검수) → 이미지 → 음성 → 영상 조립. 대시보드가 백그라운드로 실행합니다."""
import hashlib
import json
import re
import threading
import traceback
from pathlib import Path

from . import config, db, gemini, images, irasutoya, render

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

def band_lines(script: dict) -> tuple[str, str]:
    """상단 제목 띠 2줄. 대본에 없으면 제목을 둘로 나눔."""
    l1, l2 = script.get("title_line1", "").strip(), script.get("title_line2", "").strip()
    if l1 or l2:
        return l1, l2
    t = (script.get("hook_text") or script.get("title") or "").strip()
    words = t.split()
    if len(words) < 2:
        return "", t
    half = len(t) / 2
    acc, cut = 0, 1
    for i, w in enumerate(words[:-1], start=1):
        acc += len(w) + 1
        if acc >= half:
            cut = i
            break
    return " ".join(words[:cut]), " ".join(words[cut:])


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
            # 1) 이미지: いらすとや 에서 딱 맞는 그림이 있으면 그걸, 없으면 AI 그림
            ira_done: set[int] = set()
            if irasutoya.enabled():
                todo = [i for i, sc in enumerate(scenes)
                        if not ((d / f"scene{i+1}.png").exists() and (d / f"scene{i+1}.prompt").exists()
                                and (d / f"scene{i+1}.prompt").read_text(encoding="utf-8") == sc["image_prompt"]
                                and i not in redo_images)]
                if todo:
                    db.update(vid, progress="いらすとや 그림 찾는 중")
                    cands = [irasutoya.search_many(scenes[i].get("irasutoya_query", "")) if i in todo else [] for i in range(n)]
                    picks = gemini.pick_illustrations(scenes, cands)
                    print("いらすとや 후보 수:", [len(c) for c in cands], "고른 것:", picks)
                    used = sum(1 for i in range(n) if (d / f"scene{i+1}.src").exists() and i not in todo)
                    for i in todo:
                        (d / f"scene{i+1}.src").unlink(missing_ok=True)
                        if picks[i] < 0 or used >= irasutoya.MAX_PER_VIDEO:
                            continue
                        try:
                            irasutoya.save(cands[i][picks[i]]["url"], d / f"scene{i+1}.png")
                            (d / f"scene{i+1}.prompt").write_text(scenes[i]["image_prompt"], encoding="utf-8")
                            used += 1
                            ira_done.add(i)
                            print(f"장면 {i+1}: いらすとや '{cands[i][picks[i]]['title']}'")
                        except Exception as e:
                            print(f"장면 {i+1}: いらすとや 저장 실패 → AI 그림 ({e})")
            for i, sc in enumerate(scenes):
                if i in ira_done:
                    continue
                img = d / f"scene{i+1}.png"
                key = d / f"scene{i+1}.prompt"
                if img.exists() and key.exists() and key.read_text(encoding="utf-8") == sc["image_prompt"] and i not in redo_images:
                    continue
                db.update(vid, progress=f"이미지 생성 중 ({i+1}/{n})")
                images.generate(sc["image_prompt"], img, seed=None)
                (d / f"scene{i+1}.src").unlink(missing_ok=True)
                key.write_text(sc["image_prompt"], encoding="utf-8")

            # 2) 음성: 영상 한 편을 한 번에 읽고 장면별로 나눔 (무료 한도 절약)
            meta = d / "voice.json"
            sig = _h("|".join(sc["narration"] for sc in scenes) + config.tts_voice())
            wavs = [d / f"scene{i+1}.wav" for i in range(n)]
            durs = None
            if meta.exists() and all(w.exists() for w in wavs):
                m = json.loads(meta.read_text(encoding="utf-8"))
                if m.get("sig") == sig:
                    durs = m["durs"]
            if durs is None:
                db.update(vid, progress="음성 생성 중")
                durs = gemini.speak_all([sc["narration"] for sc in scenes], wavs)
                meta.write_text(json.dumps({"sig": sig, "durs": durs}), encoding="utf-8")

            # 3) 장면 영상
            from .fonts import ensure_fonts
            ensure_fonts()
            l1, l2 = band_lines(script)
            band = render.band_overlay(l1, l2, work / "band.png")
            render.compose_base(d / "scene1.png", work / "base1.png")

            # 3-a) 모션 편집 (Remotion). 안 되면 아래 기본 편집으로.
            from . import motion
            if motion.available():
                try:
                    db.update(vid, progress="모션 편집 렌더링 중 (몇 분 걸려요)")
                    motion.render_video(scenes, [d / f"scene{i+1}.png" for i in range(n)], wavs, durs,
                                        (l1, l2), final_path(vid))
                    render.thumbnail(work / "base1.png", band, d / "thumbnail.jpg")
                    write_upload_text(vid)
                    db.update(vid, status="done", progress=f"완성 ({sum(durs) + 0.3 * n:.0f}초, 모션 편집)")
                    return
                except Exception as e:
                    print(f"[모션 편집 실패 → 기본 편집으로] {e}")

            files, clip_durs = [], []
            for i, sc in enumerate(scenes):
                db.update(vid, progress=f"영상 조립 중 ({i+1}/{n})")
                base = render.compose_base(d / f"scene{i+1}.png", work / f"base{i+1}.png")
                label = ""  # 라벨 끔 (2026-12-08 피드백)
                files.append(render.render_scene(base, band, label, sc["narration"], d / f"scene{i+1}.wav", durs[i],
                                                 work, i + 1, keyword=sc.get("keyword", "")))
                clip_durs.append(durs[i] + 0.3)

            # 4) 합치기 + 배경음
            db.update(vid, progress="배경음 넣고 마무리 중")
            render.concat_and_mix(files, clip_durs, final_path(vid), work)
            render.thumbnail(work / "base1.png", band, d / "thumbnail.jpg")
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
    credit = "※ 일부 장면은 AI로 만든 시각화입니다."
    if any(video_dir(vid).glob("scene*.src")):
        credit += "\n그림 출처: いらすとや (irasutoya.com)"
    body = desc + (f"\n\n다음 편: {teaser}" if teaser else "") + "\n\n" + credit + "\n\n" + tags
    title = s.get("title", v["topic"]).strip()
    if v["series"] and v["series"] not in title:
        title = f"{title} | {v['series']}"
    return {"title": title[:100], "description": body.strip()}


def write_upload_text(vid: int) -> None:
    t = upload_text(vid)
    (video_dir(vid) / "upload.txt").write_text(f"[제목]\n{t['title']}\n\n[설명]\n{t['description']}\n", encoding="utf-8")
