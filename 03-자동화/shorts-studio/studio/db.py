"""영상 목록을 저장하는 작은 SQLite 데이터베이스."""
import json
import sqlite3
from datetime import datetime

from .config import DB_PATH

STATUS_LABELS = {
    "queued": "대기",
    "scripting": "대본 작성 중",
    "review": "대본 검수",
    "producing": "제작 중",
    "done": "완성",
    "scheduled": "예약됨",
    "published": "게시됨",
    "failed": "오류",
}


def connect():
    con = sqlite3.connect(DB_PATH, check_same_thread=False)
    con.row_factory = sqlite3.Row
    return con


def init():
    with connect() as con:
        con.execute(
            """CREATE TABLE IF NOT EXISTS videos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                topic TEXT NOT NULL,
                series TEXT DEFAULT '',
                status TEXT DEFAULT 'queued',
                script TEXT DEFAULT '',
                progress TEXT DEFAULT '',
                error TEXT DEFAULT '',
                scheduled_at TEXT DEFAULT '',
                youtube_url TEXT DEFAULT '',
                created_at TEXT,
                updated_at TEXT
            )"""
        )


def now():
    return datetime.now().isoformat(timespec="seconds")


def add(topic: str, series: str = "") -> int:
    with connect() as con:
        cur = con.execute(
            "INSERT INTO videos (topic, series, created_at, updated_at) VALUES (?,?,?,?)",
            (topic.strip(), series.strip(), now(), now()),
        )
        return cur.lastrowid


def get(vid: int):
    with connect() as con:
        row = con.execute("SELECT * FROM videos WHERE id=?", (vid,)).fetchone()
    if not row:
        return None
    d = dict(row)
    d["script_obj"] = json.loads(d["script"]) if d["script"] else None
    d["status_label"] = STATUS_LABELS.get(d["status"], d["status"])
    return d


def all_videos():
    with connect() as con:
        rows = con.execute("SELECT * FROM videos ORDER BY id DESC").fetchall()
    out = []
    for r in rows:
        d = dict(r)
        d["status_label"] = STATUS_LABELS.get(d["status"], d["status"])
        out.append(d)
    return out


def update(vid: int, **fields):
    if "script" in fields and not isinstance(fields["script"], str):
        fields["script"] = json.dumps(fields["script"], ensure_ascii=False)
    fields["updated_at"] = now()
    cols = ", ".join(f"{k}=?" for k in fields)
    with connect() as con:
        con.execute(f"UPDATE videos SET {cols} WHERE id=?", (*fields.values(), vid))


def delete(vid: int):
    with connect() as con:
        con.execute("DELETE FROM videos WHERE id=?", (vid,))
