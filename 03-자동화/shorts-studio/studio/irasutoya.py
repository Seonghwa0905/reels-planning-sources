"""いらすとや(irasutoya.com) 그림 찾기.

- 사이트의 공개 Blogger 피드(/feeds/posts/summary)로 검색 (robots.txt 제한 없음).
- 규칙: 상업용은 작품(영상) 하나에 20장까지 무료 → MAX_PER_VIDEO 로 지킴.
- 영상 설명에 출처 "いらすとや" 를 남김 (produce.upload_text).
- IRASUTOYA=off 로 끌 수 있음.
"""
import re
import time
from io import BytesIO
from pathlib import Path

import requests
from PIL import Image

from . import config

FEED = "https://www.irasutoya.com/feeds/posts/summary"
MAX_PER_VIDEO = 20
BG = (255, 255, 255)  # 흰 배경 (いらすとや 그림 배경과 같게, 모든 장면 통일)
UA = {"user-agent": "shorts-studio/1.0 (personal YouTube channel; few requests per day)"}


def enabled() -> bool:
    return config.env("IRASUTOYA", "on").lower() not in ("off", "0", "false")


def search(q: str, n: int = 8) -> list[dict]:
    """[{title, url}] — url 은 큰 그림 주소."""
    q = (q or "").strip()
    if not q:
        return []
    try:
        r = requests.get(FEED, params={"q": q, "alt": "json", "max-results": n}, headers=UA, timeout=30)
        r.raise_for_status()
        entries = r.json().get("feed", {}).get("entry", []) or []
    except Exception as e:
        print(f"[いらすとや] 검색 실패 '{q}': {e}")
        return []
    out = []
    for e in entries:
        thumb = (e.get("media$thumbnail") or {}).get("url", "")
        if not thumb:
            continue
        url = re.sub(r"/s\d+(-c)?/", "/s800/", thumb)
        title = e.get("title", {}).get("$t", "").replace("のイラスト", "").strip()
        out.append({"title": title, "url": url})
    time.sleep(0.5)
    return out


def search_many(queries: str, limit: int = 12) -> list[dict]:
    """쉼표로 나눈 검색어 여러 개(최대 3개)로 찾아 합침. 같은 그림은 한 번만."""
    out, seen = [], set()
    for q in [x.strip() for x in re.split(r"[,、，/]", queries or "") if x.strip()][:3]:
        for c in search(q, 6):
            if c["url"] not in seen:
                seen.add(c["url"])
                out.append(c)
    return out[:limit]


def save(url: str, out_png: Path) -> Path:
    r = requests.get(url, headers=UA, timeout=60)
    r.raise_for_status()
    im = Image.open(BytesIO(r.content)).convert("RGBA")
    side = 1024
    box = int(side * 0.78)
    im.thumbnail((box, box), Image.LANCZOS)
    if max(im.size) < box:  # 작은 그림은 키움
        k = box / max(im.size)
        im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS)
    bg = Image.new("RGBA", (side, side), BG + (255,))
    bg.alpha_composite(im, ((side - im.width) // 2, (side - im.height) // 2))
    out_png.parent.mkdir(parents=True, exist_ok=True)
    bg.convert("RGB").save(out_png)
    out_png.with_suffix(".src").write_text("irasutoya\n" + url, encoding="utf-8")
    return out_png
