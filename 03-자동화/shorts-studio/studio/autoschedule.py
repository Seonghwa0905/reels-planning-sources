"""매일 자동 예약: 검토 대기(ready) 영상 중 영상 파일이 있는 것을 오래된 순으로
낮 12시·저녁 7시(한국 시간) 빈 칸에 차례로 예약한다 (upload.yml 을 영상마다 실행).

유튜브 하루 업로드 한도(10,000 유닛, 업로드 1번 1,600) 때문에 하루 PER_DAY개(기본 5)까지.
한도는 매일 오후 5시(한국 시간, 미국 서부 자정)에 풀리므로 그 뒤에 돈다.

python -m studio.autoschedule          # 실제 예약
python -m studio.autoschedule --dry    # 무엇을 할지만 보여 줌
"""
import json
import os
import subprocess
import sys
from datetime import datetime, timedelta, timezone

from .auto import HISTORY

KST = timezone(timedelta(hours=9))
SLOT_HOURS = [12, 19]


def gh_json(*args):
    return json.loads(subprocess.run(["gh", "api", *args], check=True, capture_output=True, text=True).stdout)


def released() -> set[str]:
    repo = os.environ["GITHUB_REPOSITORY"]
    tags, page = set(), 1
    while True:
        rs = gh_json(f"repos/{repo}/releases?per_page=100&page={page}")
        for r in rs:
            if any(a["name"] == "final.mp4" for a in r.get("assets", [])):
                tags.add(r["tag_name"])
        if len(rs) < 100:
            return tags
        page += 1


def slots(taken: list[datetime]):
    now = datetime.now(KST)
    day = now.replace(hour=0, minute=0, second=0, microsecond=0)
    for d in range(200):
        for h in SLOT_HOURS:
            t = day + timedelta(days=d, hours=h)
            if t - now < timedelta(minutes=30):
                continue
            if any(abs((t - x).total_seconds()) < 1800 for x in taken):
                continue
            yield t


def main() -> int:
    dry = "--dry" in sys.argv
    per_day = int(os.getenv("PER_DAY", "5") or 5)
    if per_day <= 0:
        print("자동 예약이 꺼져 있어요 (AUTO_SCHEDULE_PER_DAY=0).")
        return 0
    items = json.loads(HISTORY.read_text(encoding="utf-8"))
    taken = []
    for x in items:
        if x.get("status") in ("scheduled", "uploading") and x.get("publish_at"):
            try:
                taken.append(datetime.fromisoformat(x["publish_at"]))
            except ValueError:
                pass
    have = released()
    ready = sorted((x for x in items if x.get("status") == "ready" and x["id"] in have), key=lambda x: x["id"])
    if not ready:
        print("예약할 영상이 없어요.")
        return 0
    repo = os.environ.get("GITHUB_REPOSITORY", "")
    for it, t in zip(ready[:per_day], slots(taken)):
        when = t.strftime("%Y-%m-%dT%H:%M+09:00")
        print(f"{when}  {it['id']}  {it.get('title', '')}")
        if not dry:
            subprocess.run(["gh", "api", "-X", "POST", f"repos/{repo}/actions/workflows/upload.yml/dispatches",
                            "-f", "ref=main", "-f", f"inputs[tag]={it['id']}", "-f", f"inputs[publish_at]={when}"], check=True)
        taken.append(t)
    return 0


if __name__ == "__main__":
    sys.exit(main())
