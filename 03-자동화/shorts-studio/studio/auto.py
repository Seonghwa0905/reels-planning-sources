"""사람 없이 한 편 만들기: 주제 선정 → 대본 → 자동 검토 → 그림 → 음성 → 영상 → (유튜브 업로드).

GitHub Actions 가 매일 실행합니다:  python -m studio.auto
결과는 auto_out/ 폴더에 (final.mp4, result.json, issue.md) 저장됩니다.
"""
import json
import os
import shutil
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

from . import config, db, gemini, produce, youtube

KST = timezone(timedelta(hours=9))
HISTORY = config.ROOT / "auto" / "videos.json"  # 영상 목록 (검토 사이트가 읽음)
OUT = config.ROOT / "auto_out"


def load_history() -> list[dict]:
    if HISTORY.exists():
        return json.loads(HISTORY.read_text(encoding="utf-8"))
    return []


def save_history(items: list[dict]) -> None:
    HISTORY.parent.mkdir(parents=True, exist_ok=True)
    HISTORY.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")


def friendly(err: str) -> str:
    """실패 이유를 검토 사이트에 보여줄 쉬운 말로."""
    e = err.lower()
    if "cloudflare" in e and ("429" in e or "neurons" in e):
        return "오늘 그림 만들기 무료 한도를 다 썼어요. 오전 9시(한국 시간) 이후에 다시 눌러 주세요."
    if "gemini" in e or "resource_exhausted" in e or "quota" in e:
        return "대본 AI(Gemini) 무료 한도나 서버 문제로 멈췄어요. 잠시 뒤에 다시 눌러 주세요."
    if "주제" in err:
        return "괜찮은 주제를 못 골랐어요. 다시 눌러 주세요."
    return "제작 중 오류가 났어요: " + err[:200]


def fail(err: str) -> int:
    print(err)
    # GitHub 작업 요약에 남김 → 검토 사이트가 읽어서 보여줌
    msg = friendly(err).replace("%", "%25").replace("\r", "").replace("\n", " ")
    print(f"::error title=제작 실패::{msg}")
    return 1


def main() -> int:
    series = os.getenv("AUTO_SERIES", "").strip()
    hint = os.getenv("AUTO_HINT", "").strip()
    publish_hour = int(os.getenv("YT_PUBLISH_HOUR", "18") or 18)

    OUT.mkdir(exist_ok=True)
    db.init()
    history = load_history()
    done_topics = [h["topic"] for h in history]

    # 1) 주제
    topic = ""
    for _ in range(2):  # 후보 6개 → 편집장 검사 → 통과한 것 중 1위. 다 탈락하면 한 번 더
        topics = gemini.suggest_topics(6, series, hint, done_topics)
        topic = gemini.pick_topic(topics)
        if topic:
            break
    if not topic:
        return fail("주제를 뽑지 못했습니다.")
    print("주제:", topic)
    vid = db.add(topic, series)

    # 2) 대본 + 자동 사실 검토
    produce.make_script(vid)
    v = db.get(vid)
    if v["status"] != "review":
        return fail("대본 실패: " + str(v["error"]))
    script = gemini.review_script(v["script_obj"])
    db.update(vid, script=script)
    print("대본 완료:", script.get("title"))

    # 3) 영상
    produce.produce(vid)
    v = db.get(vid)
    if v["status"] != "done":
        return fail("제작 실패: " + str(v["error"]))
    final = produce.final_path(vid)
    shutil.copy(final, OUT / "final.mp4")
    thumb = produce.video_dir(vid) / "thumbnail.jpg"
    if thumb.exists():
        shutil.copy(thumb, OUT / "thumbnail.jpg")
    # 장면 그림(소스)도 함께 보관 → 검토 사이트에서 확인
    from PIL import Image
    for i in range(len(script.get("scenes", []))):
        src = produce.video_dir(vid) / f"scene{i+1}.png"
        if src.exists():
            im = Image.open(src).convert("RGB")
            im.thumbnail((720, 720))
            im.save(OUT / f"scene{i+1}.jpg", quality=82)
    up = produce.upload_text(vid)
    print("영상 완료:", v["progress"])

    # 4) 유튜브 (검토 없이 바로 올리는 설정일 때만. 기본은 검토 사이트에서 예약)
    yt_id, publish_at, yt_error = "", None, ""
    if youtube.enabled() and os.getenv("AUTO_PUBLISH_WITHOUT_REVIEW", "").lower() in ("on", "true", "1"):
        try:
            publish_at = youtube.next_publish_time(publish_hour)
            yt_id = youtube.upload(final, up["title"], up["description"], yt_tags(script), publish_at)
            print("유튜브 업로드:", yt_id, "공개 예정", publish_at.isoformat())
        except Exception as e:
            yt_error = str(e)
            print("유튜브 업로드 실패:", yt_error)

    # 5) 영상 목록에 기록 + 알림 글
    now = datetime.now(KST)
    tag = "short-" + now.strftime("%Y%m%d-%H%M")
    entry = {
        "id": tag,
        "date": now.isoformat(timespec="minutes"),
        "topic": topic,
        "series": series,
        "title": up["title"],
        "description": up["description"],
        "hashtags": script.get("hashtags", []),
        "tags": yt_tags(script),
        "duration": round(sum(json.loads((produce.video_dir(vid) / "voice.json").read_text())["durs"]) + 0.3 * len(script["scenes"]), 1),
        "scenes": [
            {
                "narration": sc.get("narration", ""),
                "on_screen_text": sc.get("on_screen_text", ""),
                "image_prompt": sc.get("image_prompt", ""),
                "image": f"scene{i+1}.jpg" if (OUT / f"scene{i+1}.jpg").exists() else "",
            }
            for i, sc in enumerate(script.get("scenes", []))
        ],
        "hint": hint,
        "fact_check": script.get("fact_check", []),
        "status": "scheduled" if yt_id else "ready",
        "publish_at": publish_at.isoformat() if publish_at else "",
        "youtube_id": yt_id,
        "error": yt_error,
    }
    history.append(entry)
    save_history(history)
    (OUT / "tag.txt").write_text(tag, encoding="utf-8")
    (OUT / "result.json").write_text(json.dumps(entry, ensure_ascii=False, indent=1), encoding="utf-8")
    (OUT / "title.txt").write_text(up["title"], encoding="utf-8")
    (OUT / "issue.md").write_text(issue_body(up, script, yt_id, publish_at, yt_error), encoding="utf-8")
    return 0


def yt_tags(script: dict) -> list[str]:
    """유튜브 태그: 대본의 tags + 해시태그, 중복 제거, 전체 480자 이내."""
    out, seen, total = [], set(), 0
    for t in list(script.get("tags", [])) + [h.lstrip("#") for h in script.get("hashtags", [])]:
        t = t.strip().lstrip("#").replace(",", " ").strip()
        if not t or t.lower() in seen:
            continue
        if total + len(t) + 2 > 480:
            break
        seen.add(t.lower())
        out.append(t)
        total += len(t) + 2
    return out


def issue_body(up: dict, script: dict, yt_id: str, publish_at, yt_error: str) -> str:
    lines = []
    if yt_id:
        lines += [
            f"✅ **유튜브에 예약 업로드했습니다.** 공개 예정: **{publish_at.strftime('%m월 %d일 %H:%M')}** (한국 시간)",
            f"- 미리 보기: https://studio.youtube.com/video/{yt_id}/edit",
            "- 마음에 안 들면 공개 전에 유튜브 스튜디오에서 삭제하거나 비공개로 바꾸세요. 아무것도 안 하면 그대로 공개됩니다.",
            "",
        ]
    else:
        if yt_error:
            lines += [f"⚠️ 유튜브 자동 업로드 실패: `{yt_error[:300]}`", ""]
        site = os.getenv("REVIEW_SITE_URL", "").strip()
        if site:
            lines += [f"👀 **검토 사이트에서 보고 예약하기:** {site}", ""]
        lines += [
            "또는 직접 올리기: 아래 영상 파일 저장 → 유튜브 앱 + → 동영상 업로드 → 제목·설명 붙여넣기",
            "",
        ]
    lines += ["### 제목", "```", up["title"], "```", "### 설명", "```", up["description"], "```"]
    if script.get("fact_check"):
        lines += ["", "<details><summary>자동 검토한 사실 목록</summary>", ""]
        lines += [f"- {f}" for f in script["fact_check"]]
        lines += ["", "</details>"]
    lines += ["", "<details><summary>대본</summary>", ""]
    lines += [f"{i+1}. {sc['narration']}" for i, sc in enumerate(script.get("scenes", []))]
    lines += ["", "</details>"]
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    try:
        code = main()
    except Exception as e:  # 예상 못 한 오류도 이유를 남김
        import traceback
        traceback.print_exc()
        code = fail(f"{type(e).__name__}: {e}")
    sys.exit(code)
