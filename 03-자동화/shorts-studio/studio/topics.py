"""주제 후보 관리: AI가 후보를 올리고, 검토 사이트에서 주인이 확정(approved)하거나 뺀다(rejected).

auto/topics.json 항목:
  {id, title, why, score, status: proposed|approved|rejected|made, created_at, decided_at, video_id}

사용:
  python -m studio.topics propose   # '후보' 상태가 TOPIC_TARGET개(기본 10)가 되도록 채움
"""
import json
import os
import sys
from datetime import datetime, timedelta, timezone

from . import config, gemini

PATH = config.ROOT / "auto" / "topics.json"
VIDEOS = config.ROOT / "auto" / "videos.json"
KST = timezone(timedelta(hours=9))


def load() -> list[dict]:
    if PATH.exists():
        return json.loads(PATH.read_text(encoding="utf-8") or "[]")
    return []


def save(items: list[dict]) -> None:
    PATH.parent.mkdir(parents=True, exist_ok=True)
    PATH.write_text(json.dumps(items, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def _video_titles() -> list[str]:
    if not VIDEOS.exists():
        return []
    vs = json.loads(VIDEOS.read_text(encoding="utf-8") or "[]")
    return [v.get("topic") or v.get("title") or "" for v in vs]


def propose(target: int, hint: str = "") -> int:
    items = load()
    waiting = [t for t in items if t["status"] == "proposed"]
    need = target - len(waiting)
    if need <= 0:
        print(f"후보가 이미 {len(waiting)}개 있어요. 건너뜀.")
        return 0
    existing = [t["title"] for t in items] + _video_titles()
    liked = [t["title"] for t in items if t["status"] in ("approved", "made")]
    disliked = [t["title"] for t in items if t["status"] == "rejected"]
    cands = gemini.suggest_topics(max(need * 2, 8), "", hint, existing)
    scored = [x for x in gemini.score_topics(cands, liked, disliked) if x["score"] >= 50]
    seen = set(existing)
    now = datetime.now(KST)
    stamp = now.strftime("%Y%m%d-%H%M%S")
    added = 0
    for k, x in enumerate(scored):
        if x["title"] in seen or added >= need:
            continue
        seen.add(x["title"])
        items.append({
            "id": f"t-{stamp}-{k}",
            "title": x["title"],
            "why": x["why"],
            "score": x["score"],
            "status": "proposed",
            "created_at": now.isoformat(timespec="minutes"),
        })
        added += 1
    save(items)
    print(f"새 후보 {added}개를 올렸어요.")
    return added


def next_approved() -> dict | None:
    """제작할 다음 주제 (확정된 것 중 가장 먼저 확정한 것)."""
    ok = [t for t in load() if t["status"] == "approved"]
    return sorted(ok, key=lambda t: t.get("decided_at") or "")[0] if ok else None


def mark_made(topic_id: str, video_id: str) -> None:
    items = load()
    for t in items:
        if t["id"] == topic_id:
            t["status"] = "made"
            t["video_id"] = video_id
    save(items)


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "propose"
    if cmd == "propose":
        propose(int(os.getenv("TOPIC_TARGET", "10") or 10), os.getenv("TOPIC_HINT", "").strip())
    else:
        print(__doc__)
