"""만든 영상을 텔레그램으로 폰에 보내기.

python -m studio.notify   (GitHub Actions 가 영상 제작 뒤 실행)

필요한 것: 저장소 Secret TELEGRAM_BOT_TOKEN 하나.
받을 사람(채팅 ID)은 봇에게 '시작'을 누른 사람을 자동으로 찾아 auto/telegram_chat.txt 에 기억합니다.
"""
import json
import os
import sys

import requests

from . import config

OUT = config.ROOT / "auto_out"
CHAT_FILE = config.ROOT / "auto" / "telegram_chat.txt"


def api(token: str, method: str, **kw) -> dict:
    r = requests.post(f"https://api.telegram.org/bot{token}/{method}", timeout=120, **kw)
    d = r.json() if r.headers.get("content-type", "").startswith("application/json") else {}
    if not d.get("ok"):
        raise RuntimeError(f"텔레그램 {method} 실패: {r.status_code} {str(d)[:300]}")
    return d["result"]


def find_chat(token: str) -> str:
    chat = os.getenv("TELEGRAM_CHAT_ID", "").strip()
    if chat:
        return chat
    if CHAT_FILE.exists() and CHAT_FILE.read_text().strip():
        return CHAT_FILE.read_text().strip()
    for u in reversed(api(token, "getUpdates")):
        msg = u.get("message") or u.get("my_chat_member") or {}
        c = msg.get("chat", {})
        if c.get("type") == "private":
            CHAT_FILE.parent.mkdir(parents=True, exist_ok=True)
            CHAT_FILE.write_text(str(c["id"]))
            return str(c["id"])
    raise RuntimeError("받을 사람을 못 찾았어요. 텔레그램에서 내 봇을 열고 '시작'을 눌러 주세요.")


def main() -> int:
    token = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
    if not token:
        print("TELEGRAM_BOT_TOKEN 이 없어 텔레그램 알림은 건너뜁니다.")
        return 0
    res = json.loads((OUT / "result.json").read_text(encoding="utf-8"))
    chat = find_chat(token)
    title = res.get("title", "")
    with open(OUT / "final.mp4", "rb") as f:
        api(
            token,
            "sendVideo",
            data={"chat_id": chat, "caption": f"🎬 오늘의 쇼츠\n\n{title}"[:1000], "supports_streaming": "true"},
            files={"video": ("short.mp4", f, "video/mp4")},
        )
    steps = (
        "📱 올리는 법 (1분)\n"
        "1. 위 영상 길게 누르기 → 저장\n"
        "2. 유튜브 앱 ＋ → 동영상 업로드 → 저장한 영상\n"
        "3. 아래 제목·설명 복사해서 붙여넣기\n"
        "4. 공개 설정 → '예약' → 시간 고르기 → 업로드\n\n"
        "마음에 안 들면 그냥 안 올리면 끝!"
    )
    api(token, "sendMessage", data={"chat_id": chat, "text": steps})
    api(token, "sendMessage", data={"chat_id": chat, "text": title})
    api(token, "sendMessage", data={"chat_id": chat, "text": res.get("description", "")[:4000] or "(설명 없음)"})
    print("텔레그램으로 보냈어요.")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception as e:  # 알림 실패가 영상 제작 전체를 실패로 만들지 않게
        print("알림 실패:", e)
        sys.exit(0)
