"""한글 폰트 준비. 처음 실행할 때 Pretendard(무료, 상업 이용 가능)를 내려받습니다."""
import io
import platform
import zipfile
from pathlib import Path

import requests

from .config import FONT_DIR

PRETENDARD_ZIP = "https://github.com/orioncactus/pretendard/releases/download/v1.3.9/Pretendard-1.3.9.zip"
WANTED = {"Pretendard-ExtraBold.otf", "Pretendard-Bold.otf"}

SYSTEM_FALLBACKS = [
    "C:/Windows/Fonts/malgunbd.ttf",
    "C:/Windows/Fonts/malgun.ttf",
    "/System/Library/Fonts/AppleSDGothicNeo.ttc",
    "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf",
    "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc",
]


def ensure_fonts() -> None:
    if all((FONT_DIR / n).exists() for n in WANTED):
        return
    try:
        r = requests.get(PRETENDARD_ZIP, timeout=120)
        r.raise_for_status()
        with zipfile.ZipFile(io.BytesIO(r.content)) as z:
            for name in z.namelist():
                base = name.rsplit("/", 1)[-1]
                if base in WANTED and "/static/" in name:
                    (FONT_DIR / base).write_bytes(z.read(name))
    except Exception as e:  # 인터넷이 안 되면 시스템 폰트 사용
        print(f"[폰트] Pretendard 내려받기 실패, 시스템 폰트를 씁니다: {e}")


def font_path(weight: str = "ExtraBold") -> str:
    p = FONT_DIR / f"Pretendard-{weight}.otf"
    if p.exists():
        return str(p)
    for f in SYSTEM_FALLBACKS:
        if Path(f).exists():
            return f
    raise FileNotFoundError(
        f"한글 폰트를 찾지 못했습니다. {FONT_DIR} 폴더에 Pretendard-ExtraBold.otf 를 넣어 주세요. ({platform.system()})"
    )
