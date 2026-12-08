"""Gemini API: 대본(텍스트)과 음성(TTS)."""
import base64
import json
import re
import time
import wave
from pathlib import Path

import requests

from . import config

BASE = "https://generativelanguage.googleapis.com/v1beta/models"


class GeminiError(RuntimeError):
    pass


def _post(model: str, body: dict, timeout=120) -> dict:
    key = config.gemini_key()
    if not key:
        raise GeminiError("GEMINI_API_KEY 가 .env 에 없습니다.")
    r = requests.post(
        f"{BASE}/{model}:generateContent",
        params={"key": key},
        json=body,
        timeout=timeout,
    )
    data = r.json() if r.content else {}
    if r.status_code != 200:
        msg = data.get("error", {}).get("message", r.text[:300])
        err = GeminiError(f"[{model}] {r.status_code}: {msg}")
        err.status = r.status_code
        err.retry_after = _retry_seconds(data)
        raise err
    return data


def _retry_seconds(data: dict) -> float:
    for d in data.get("error", {}).get("details", []) or []:
        delay = d.get("retryDelay")
        if delay:
            m = re.match(r"([\d.]+)s", delay)
            if m:
                return float(m.group(1))
    return 0


def _call_with_retry(models: list[str], body: dict, tries_per_model=3) -> tuple[str, dict]:
    last = None
    for model in models:
        for attempt in range(tries_per_model):
            try:
                return model, _post(model, body)
            except GeminiError as e:
                last = e
                status = getattr(e, "status", 0)
                if status == 404:
                    break  # 이 모델은 못 씀 → 다음 모델
                if status in (429, 500, 503):
                    wait = getattr(e, "retry_after", 0) or (5 * (attempt + 1))
                    if status == 429 and wait > 90:
                        break  # 하루 한도 등 → 다음 모델
                    time.sleep(min(wait, 60))
                    continue
                raise
    raise last or GeminiError("Gemini 호출 실패")


# ---------------------------------------------------------------- 대본

SCRIPT_SCHEMA = {
    "type": "OBJECT",
    "properties": {
        "title": {"type": "STRING"},
        "hook_text": {"type": "STRING"},
        "description": {"type": "STRING"},
        "hashtags": {"type": "ARRAY", "items": {"type": "STRING"}},
        "scenes": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "narration": {"type": "STRING"},
                    "on_screen_text": {"type": "STRING"},
                    "image_prompt": {"type": "STRING"},
                },
                "required": ["narration", "on_screen_text", "image_prompt"],
            },
        },
        "next_teaser": {"type": "STRING"},
        "fact_check": {"type": "ARRAY", "items": {"type": "STRING"}},
    },
    "required": ["title", "hook_text", "description", "hashtags", "scenes", "next_teaser", "fact_check"],
}


def write_script(topic: str, series: str = "") -> dict:
    rules = config.SCRIPT_RULES_PATH.read_text(encoding="utf-8") if config.SCRIPT_RULES_PATH.exists() else ""
    prompt = (
        f"{rules}\n\n"
        f"## 이번 영상\n- 주제: {topic}\n- 시리즈: {series or '(없음)'}\n\n"
        "위 규칙에 맞는 유튜브 쇼츠 대본을 JSON 으로만 답하세요."
    )
    body = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseMimeType": "application/json",
            "responseSchema": SCRIPT_SCHEMA,
            "temperature": 0.9,
        },
    }
    _, data = _call_with_retry(config.text_models(), body)
    text = "".join(p.get("text", "") for p in data["candidates"][0]["content"]["parts"])
    script = json.loads(text)
    if not script.get("scenes"):
        raise GeminiError("대본에 장면이 없습니다. 다시 시도해 주세요.")
    return script


def ping_text() -> str:
    body = {"contents": [{"parts": [{"text": "한 단어로 인사해 줘"}]}]}
    model, data = _call_with_retry(config.text_models(), body, tries_per_model=1)
    text = "".join(p.get("text", "") for p in data["candidates"][0]["content"]["parts"])
    return f"{model}: {text.strip()[:30]}"


# ---------------------------------------------------------------- 음성

def speak(text: str, out_wav: Path, voice: str | None = None) -> float:
    """문장을 읽은 WAV 파일을 만들고 길이(초)를 돌려줍니다."""
    body = {
        "contents": [{"parts": [{"text": text}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice or config.tts_voice()}}},
        },
    }
    _, data = _call_with_retry([config.tts_model()], body, tries_per_model=5)
    part = data["candidates"][0]["content"]["parts"][0]["inlineData"]
    pcm = base64.b64decode(part["data"])
    rate = 24000
    m = re.search(r"rate=(\d+)", part.get("mimeType", ""))
    if m:
        rate = int(m.group(1))
    out_wav.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_wav), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(pcm)
    return len(pcm) / 2 / rate
