"""검토 사이트의 [예약] 버튼이 실행하는 작업: 영상 하나를 유튜브에 예약 업로드하고 목록을 갱신.

python -m studio.upload_job <영상ID> <공개시각 ISO, 예: 2026-12-10T18:00+09:00 | now(바로 공개)> <영상파일>
"""
import json
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

from . import youtube
from .auto import HISTORY


RESULT = Path("/tmp/upload_result.json")  # 바뀐 내용만 따로 적어 둠 → 저장할 때 최신 목록에 다시 적용


def set_entry(vid: str, **fields) -> dict:
    done = json.loads(RESULT.read_text(encoding="utf-8")) if RESULT.exists() else {}
    done.setdefault(vid, {}).update(fields)
    RESULT.write_text(json.dumps(done, ensure_ascii=False), encoding="utf-8")
    items = json.loads(HISTORY.read_text(encoding="utf-8"))
    for it in items:
        if it["id"] == vid:
            it.update(fields)
            HISTORY.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")
            return it
    raise SystemExit(f"목록에 없는 영상: {vid}")


def apply_result() -> int:
    """최신 videos.json 에 이번 업로드 결과만 덮어씀 (여러 업로드가 동시에 끝나도 서로 안 지움)."""
    if not RESULT.exists():
        return 0
    items = json.loads(HISTORY.read_text(encoding="utf-8"))
    for vid, fields in json.loads(RESULT.read_text(encoding="utf-8")).items():
        for it in items:
            if it["id"] == vid:
                it.update(fields)
    HISTORY.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")
    return 0


def main() -> int:
    if sys.argv[1] == "apply":
        return apply_result()
    vid, when, path = sys.argv[1], sys.argv[2], Path(sys.argv[3])
    items = json.loads(HISTORY.read_text(encoding="utf-8"))
    it = next((x for x in items if x["id"] == vid), None)
    if not it:
        print("목록에 없는 영상:", vid)
        return 1
    if when == "thumb":  # 이미 올라간 영상에 썸네일만 다시 올리기
        if not it.get("youtube_id"):
            print("아직 유튜브에 안 올라간 영상이에요.")
            return 1
        err = youtube.set_thumbnail(it["youtube_id"], path.with_name("thumbnail.jpg"))
        print("썸네일:", err or "올림")
        return 1 if err else 0
    if not youtube.enabled():
        set_entry(vid, status="failed", error="유튜브 연결 전입니다. 설정 안내서의 '유튜브 연결' 단계를 마쳐 주세요.")
        return 0
    try:
        now = when in ("", "now")  # 바로 공개
        publish_at = None if now else datetime.fromisoformat(when)
        if publish_at and publish_at <= datetime.now(timezone.utc) + timedelta(minutes=10):
            raise ValueError("공개 시각이 너무 가깝거나 지났어요. 최소 15분 뒤로 다시 정해 주세요.")
        yt_id = youtube.upload(path, it["title"], it["description"], (it.get("tags") or []) + [h.lstrip("#") for h in it.get("hashtags", []) if h.lstrip("#") not in (it.get("tags") or [])], publish_at)
        try:  # 썸네일은 실패해도(채널 미인증 등) 업로드 결과에 영향 없음
            thumb_err = youtube.set_thumbnail(yt_id, path.with_name("thumbnail.jpg"))
        except Exception as te:
            thumb_err = str(te)
        if thumb_err:
            print("썸네일은 못 올렸어요(영상은 올라감):", thumb_err)
        if now:
            set_entry(vid, status="published", youtube_id=yt_id, publish_at=datetime.now(timezone.utc).isoformat(timespec="minutes"), error="")
            print("바로 공개 완료:", yt_id)
        else:
            set_entry(vid, status="scheduled", youtube_id=yt_id, publish_at=publish_at.isoformat(), error="")
            print("예약 완료:", yt_id)
    except Exception as e:
        set_entry(vid, status="failed", error=str(e)[:500])
        print("실패:", e)
    return 0


if __name__ == "__main__":
    sys.exit(main())
