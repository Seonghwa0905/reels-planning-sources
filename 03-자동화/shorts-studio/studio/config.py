"""설정 값과 경로. .env 파일에서 읽습니다."""
import os
from pathlib import Path

from dotenv import load_dotenv

ROOT = Path(__file__).resolve().parent.parent
load_dotenv(ROOT / ".env")

DATA_DIR = ROOT / "data"
OUTPUT_DIR = DATA_DIR / "videos"
DB_PATH = DATA_DIR / "studio.db"
ASSETS_DIR = ROOT / "assets"
FONT_DIR = ASSETS_DIR / "fonts"
MUSIC_DIR = ASSETS_DIR / "music"
SFX_DIR = ASSETS_DIR / "sfx"
SCRIPT_RULES_PATH = ASSETS_DIR / "script_rules.md"
STYLE_PATH = ASSETS_DIR / "image_style.txt"

for d in (DATA_DIR, OUTPUT_DIR, FONT_DIR, MUSIC_DIR, SFX_DIR):
    d.mkdir(parents=True, exist_ok=True)


def env(name: str, default: str = "") -> str:
    return (os.getenv(name) or default).strip()


def gemini_key() -> str:
    return env("GEMINI_API_KEY")


def text_models() -> list[str]:
    raw = env("GEMINI_TEXT_MODELS", "gemini-3.8-flash,gemini-3.6-flash,gemini-3.5-flash-lite,gemini-flash-lite-latest,gemini-3.1-flash-lite")
    return [m.strip() for m in raw.split(",") if m.strip()]


def tts_models() -> list[str]:
    raw = env("GEMINI_TTS_MODELS", "gemini-3.1-flash-tts-preview,gemini-2.5-flash-preview-tts,gemini-2.5-pro-preview-tts")
    return [m.strip() for m in raw.split(",") if m.strip()]


def tts_model() -> str:
    return tts_models()[0]


def tts_voice() -> str:
    return env("TTS_VOICE", "Kore")


def image_provider() -> str:
    return env("IMAGE_PROVIDER", "cloudflare").lower()


def bgm_volume() -> float:
    try:
        return float(env("BGM_VOLUME", "0.12"))
    except ValueError:
        return 0.12


# 영상 규격
W, H = 1080, 1920
FPS = 30
