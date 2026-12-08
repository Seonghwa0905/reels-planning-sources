"""유튜브 자동 업로드 (YouTube Data API v3).

주의: 구글의 API 감사를 통과하지 않은 프로젝트로 올리면 영상이 '비공개'로 잠기고 다시 공개할 수 없습니다.
그래서 저장소 변수 YT_AUTO_UPLOAD=on 을 켜기 전까지는 업로드하지 않습니다.

처음 한 번 토큰 받기:  python -m studio.youtube  (폰으로 코드 입력)
"""
import json
import os
import sys
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

import requests

TOKEN_URL = "https://oauth2.googleapis.com/token"
DEVICE_URL = "https://oauth2.googleapis.com/device/code"
UPLOAD_URL = "https://www.googleapis.com/upload/youtube/v3/videos"
SCOPE = "https://www.googleapis.com/auth/youtube"
KST = timezone(timedelta(hours=9))


class YouTubeError(RuntimeError):
    pass


def _env(name: str) -> str:
    return (os.getenv(name) or "").strip()


def enabled() -> bool:
    return _env("YT_AUTO_UPLOAD").lower() in ("on", "true", "1", "yes") and all(
        _env(k) for k in ("YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN")
    )


def access_token() -> str:
    r = requests.post(
        TOKEN_URL,
        data={
            "client_id": _env("YT_CLIENT_ID"),
            "client_secret": _env("YT_CLIENT_SECRET"),
            "refresh_token": _env("YT_REFRESH_TOKEN"),
            "grant_type": "refresh_token",
        },
        timeout=30,
    )
    if r.status_code != 200:
        raise YouTubeError(f"유튜브 토큰 갱신 실패 {r.status_code}: {r.text[:300]}")
    return r.json()["access_token"]


def next_publish_time(hour_kst: int) -> datetime:
    """오늘(한국 시간) 지정 시각, 이미 지났거나 3시간 이내면 내일 같은 시각."""
    now = datetime.now(KST)
    t = now.replace(hour=hour_kst, minute=0, second=0, microsecond=0)
    if t - now < timedelta(hours=3):
        t += timedelta(days=1)
    return t


def upload(video: Path, title: str, description: str, tags: list[str], publish_at: datetime | None) -> str:
    tok = access_token()
    status = {"selfDeclaredMadeForKids": False, "containsSyntheticMedia": True}
    if publish_at:
        status.update({"privacyStatus": "private", "publishAt": publish_at.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")})
    else:
        status["privacyStatus"] = "public"
    meta = {
        "snippet": {
            "title": title[:100],
            "description": description[:4900],
            "tags": tags[:30],  # 유튜브 태그 전체 500자 제한 (auto.yt_tags 가 480자로 자름)
            "categoryId": "28",  # 과학기술
            "defaultLanguage": "ko",
            "defaultAudioLanguage": "ko",
        },
        "status": status,
    }
    size = video.stat().st_size
    r = requests.post(
        UPLOAD_URL,
        params={"uploadType": "resumable", "part": "snippet,status"},
        headers={
            "Authorization": f"Bearer {tok}",
            "Content-Type": "application/json; charset=UTF-8",
            "X-Upload-Content-Type": "video/mp4",
            "X-Upload-Content-Length": str(size),
        },
        data=json.dumps(meta),
        timeout=60,
    )
    if r.status_code != 200 or "Location" not in r.headers:
        raise YouTubeError(f"업로드 시작 실패 {r.status_code}: {r.text[:400]}")
    with open(video, "rb") as f:
        r2 = requests.put(r.headers["Location"], headers={"Content-Type": "video/mp4"}, data=f, timeout=600)
    if r2.status_code not in (200, 201):
        raise YouTubeError(f"업로드 실패 {r2.status_code}: {r2.text[:400]}")
    return r2.json()["id"]


# ------------------------------------------------------------ 처음 한 번: 토큰 받기

def device_login() -> None:
    cid, sec = _env("YT_CLIENT_ID"), _env("YT_CLIENT_SECRET")
    if not cid or not sec:
        cid = input("YT_CLIENT_ID: ").strip()
        sec = input("YT_CLIENT_SECRET: ").strip()
    r = requests.post(DEVICE_URL, data={"client_id": cid, "scope": SCOPE}, timeout=30)
    if r.status_code != 200:
        sys.exit(f"실패: {r.text}")
    d = r.json()
    print("\n1) 폰이나 컴퓨터에서 이 주소를 여세요:", d["verification_url"])
    print("2) 이 코드를 입력하세요:", d["user_code"])
    print("3) 유튜브 채널 계정으로 로그인 → 허용\n(기다리는 중…)")
    while True:
        time.sleep(d.get("interval", 5))
        t = requests.post(
            TOKEN_URL,
            data={
                "client_id": cid,
                "client_secret": sec,
                "device_code": d["device_code"],
                "grant_type": "urn:ietf:params:oauth:grant-type:device_code",
            },
            timeout=30,
        ).json()
        if "refresh_token" in t:
            print("\n성공! 아래 값을 GitHub 저장소 Secrets 에 YT_REFRESH_TOKEN 으로 저장하세요:\n")
            print(t["refresh_token"])
            return
        if t.get("error") not in ("authorization_pending", "slow_down"):
            sys.exit(f"실패: {t}")


if __name__ == "__main__":
    device_login()
