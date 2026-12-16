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


def _post(model: str, body: dict, timeout=180) -> dict:
    key = config.gemini_key()
    if not key:
        raise GeminiError("GEMINI_API_KEY 가 .env 에 없습니다.")
    try:
        r = requests.post(
            f"{BASE}/{model}:generateContent",
            params={"key": key},
            json=body,
            timeout=timeout,
        )
    except requests.RequestException as e:  # 응답이 늦거나 연결이 끊김 → 다시 시도할 수 있는 오류로
        err = GeminiError(f"[{model}] 연결 문제: {type(e).__name__}")
        err.status = 599
        err.retry_after = 0
        raise err from e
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
                if status in (400, 403, 404):
                    break  # 이 모델은 못 씀(없음·무료 아님) → 다음 모델
                if status == 599 and attempt >= 1:
                    break  # 두 번 연속 응답이 없으면 → 다음 모델
                if status in (429, 500, 502, 503, 504, 599):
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
        "title_line1": {"type": "STRING"},
        "title_line2": {"type": "STRING"},
        "description": {"type": "STRING"},
        "hashtags": {"type": "ARRAY", "items": {"type": "STRING"}},
        "tags": {"type": "ARRAY", "items": {"type": "STRING"}},
        "scenes": {
            "type": "ARRAY",
            "items": {
                "type": "OBJECT",
                "properties": {
                    "narration": {"type": "STRING"},
                    "on_screen_text": {"type": "STRING"},
                    "image_prompt": {"type": "STRING"},
                    "irasutoya_query": {"type": "STRING"},
                    "keyword": {"type": "STRING"},
                    "big_number": {"type": "STRING"},
                    "twist": {"type": "BOOLEAN"},
                },
                "required": ["narration", "on_screen_text", "image_prompt", "irasutoya_query", "keyword", "big_number", "twist"],
            },
        },
        "next_teaser": {"type": "STRING"},
        "fact_check": {"type": "ARRAY", "items": {"type": "STRING"}},
    },
    "required": ["title", "hook_text", "title_line1", "title_line2", "description", "hashtags", "tags", "scenes", "next_teaser", "fact_check"],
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

def _tts_pcm(text: str, voice: str | None = None) -> tuple[bytes, int]:
    body = {
        "contents": [{"parts": [{"text": text}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice or config.tts_voice()}}},
        },
    }
    _, data = _call_with_retry(config.tts_models(), body, tries_per_model=3)
    part = data["candidates"][0]["content"]["parts"][0]["inlineData"]
    rate = 24000
    m = re.search(r"rate=(\d+)", part.get("mimeType", ""))
    if m:
        rate = int(m.group(1))
    return base64.b64decode(part["data"]), rate


def _write_wav(path: Path, pcm: bytes, rate: int) -> float:
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(pcm)
    return len(pcm) / 2 / rate


def speak(text: str, out_wav: Path, voice: str | None = None) -> float:
    """문장 하나를 읽은 WAV 파일을 만들고 길이(초)를 돌려줍니다."""
    pcm, rate = _tts_pcm(text, voice)
    return _write_wav(out_wav, pcm, rate)


def pick_cuts(sil: list[tuple[float, float]], narrations: list[str], total: float) -> list[float]:
    """쉬는 구간(길이, 가운데 시각) 중에서 문장 경계 n-1개를 고른다.
    글자 수 비율로 예상한 경계와 가깝고, 길게 쉰 곳일수록 좋다. 순서는 지킨다.
    (예전처럼 '가장 긴 쉼 n-1개'만 고르면 쉼표·문장 중간에서 잘려 말이 끊겼다.)
    쉬는 곳이 모자라면 남는 경계는 글자 수 비율 위치를 쓴다."""
    n = len(narrations)
    w = [max(len(x.replace(" ", "")), 1) for x in narrations]
    exp, acc = [], 0
    for x in w[:-1]:
        acc += x; exp.append(total * acc / sum(w))
    cand = sorted(sil, key=lambda t: t[1])
    m = len(cand)
    if m < n - 1:
        return exp
    INF = float("inf")
    def cost(j, k):  # 경계 j 에 후보 k
        d, mid = cand[k]
        return abs(mid - exp[j]) - 0.8 * min(d, 0.6)
    # dp[j][k]: 경계 j 를 후보 k 로 했을 때 최소 비용
    dp = [[INF] * m for _ in range(n - 1)]; back = [[-1] * m for _ in range(n - 1)]
    for k in range(m):
        dp[0][k] = cost(0, k)
    for j in range(1, n - 1):
        best, bk = INF, -1
        for k in range(m):
            if k - 1 >= 0 and dp[j - 1][k - 1] < best:
                best, bk = dp[j - 1][k - 1], k - 1
            if best < INF:
                dp[j][k] = best + cost(j, k); back[j][k] = bk
    k = min(range(m), key=lambda k: dp[n - 2][k])
    picks = []
    for j in range(n - 2, -1, -1):
        picks.append(cand[k][1]); k = back[j][k]
    return picks[::-1]


CHOP_DB = -42.0  # 장면 경계 앞뒤 20ms 소리가 이보다 크면 말 중간에서 잘린 것으로 본다


def chopped_edges(pcm: bytes, rate: int, cuts: list[float]) -> list[tuple[int, float]]:
    """장면 경계(cuts)마다 앞뒤 20ms 소리 크기를 재서, 말소리가 남아 있는 경계를 돌려준다.
    돌려주는 값: (경계 번호 1부터, 더 큰 쪽 dB). 비어 있으면 끊김 없음."""
    import array, math
    x = array.array("h"); x.frombytes(pcm)
    n = int(rate * 0.02)
    def db(a, b):
        seg = x[max(a, 0):max(b, 0)]
        if not seg:
            return -120.0
        return 10 * math.log10(sum(v * v for v in seg) / len(seg) / 32768.0 ** 2 + 1e-12)
    bad = []
    for i, c in enumerate(cuts):
        k = int(c * rate)
        lv = max(db(k - n, k), db(k, k + n))
        if lv > CHOP_DB:
            bad.append((i + 1, round(lv, 1)))
    return bad


def speak_all(narrations: list[str], out_wavs: list[Path], voice: str | None = None) -> list[float]:
    """영상 한 편의 내레이션을 한 번의 요청으로 읽고 장면별로 나눕니다.
    (무료 등급은 음성 요청 횟수가 하루 몇 번으로 제한돼서, 장면마다 따로 요청하지 않습니다.)
    나눈 자리에 말소리가 남아 있으면(음성 끊김) 한 번 다시 읽히고, 그래도 끊기면 오류를 내서
    그 영상이 만들어지거나 업로드 대기열에 들어가지 않게 합니다."""
    for attempt in range(2):
        durs, bad = _speak_split(narrations, out_wavs, voice)
        if not bad:
            return durs
        print(f"[음성 끊김 의심] 경계 {bad} (시도 {attempt + 1}/2)")
    where = ", ".join(f"{i}↔{i + 1}번 장면({lv}dB)" for i, lv in bad)
    raise RuntimeError(f"음성 끊김 의심: {where} 경계에서 말이 잘립니다. 대본 문장을 다듬고 다시 만들어 주세요.")


def _speak_split(narrations: list[str], out_wavs: list[Path], voice: str | None = None):
    import subprocess

    prompt = "또렷하고 경쾌한 한국어 과학 해설자 톤으로, 조금 빠르게(초당 일곱 글자 정도) 읽어 주세요. 문단 사이에는 0.6초씩 쉬어 주세요.\n\n" + "\n\n".join(
        n.strip() for n in narrations
    )
    pcm, rate = _tts_pcm(prompt, voice)
    total = len(pcm) / 2 / rate
    n = len(narrations)
    cuts: list[float] = []
    if n > 1:
        full = out_wavs[0].parent / "narration_full.wav"
        _write_wav(full, pcm, rate)
        p = subprocess.run(
            ["ffmpeg", "-hide_banner", "-i", str(full), "-af", "silencedetect=noise=-35dB:d=0.1", "-f", "null", "-"],
            capture_output=True, text=True, encoding="utf-8", errors="replace",
        )
        sil, start = [], None
        for line in p.stderr.splitlines():
            m1 = re.search(r"silence_start: ([\d.]+)", line)
            m2 = re.search(r"silence_end: ([\d.]+) \| silence_duration: ([\d.]+)", line)
            if m1:
                start = float(m1.group(1))
            elif m2 and start is not None:
                end, dur = float(m2.group(1)), float(m2.group(2))
                if 0.3 < start and end < total - 0.3:
                    sil.append((dur, (start + end) / 2))
                start = None
        cuts = pick_cuts(sil, narrations, total)
    bounds = [0.0] + cuts + [total]
    durs = []
    for i, wav in enumerate(out_wavs):
        a = int(bounds[i] * rate) * 2
        b = int(bounds[i + 1] * rate) * 2
        durs.append(_write_wav(wav, pcm[a:b], rate))
    return durs, chopped_edges(pcm, rate, cuts)


# ---------------------------------------------------------------- 주제 추천

def suggest_topics(count: int, series: str, hint: str, existing: list[str]) -> list[str]:
    rules = config.SCRIPT_RULES_PATH.read_text(encoding="utf-8") if config.SCRIPT_RULES_PATH.exists() else ""
    from datetime import date

    prompt = (
        f"{rules}\n\n## 할 일\n"
        f"위 채널에 올릴 새 쇼츠 주제 {count}개를 추천하세요. 오늘 날짜는 {date.today().isoformat()} 입니다.\n"
        f"- 시리즈: {series or '(자유)'}\n"
        f"- 추가 요청: {hint or '(없음) 지금 계절과 시기에 사람들이 궁금해할 만한 것'}\n"
        "- 각 주제는 **누구나 아는 소재 + 큰 판돈(목숨·돈·충격·극한·반전)** 질문 한 문장. 실제 수백만 조회 예: 총보다 활이 무서운 진짜 이유 / 대기업이 억대 연봉 주는 진짜 이유 / 새 차를 물에 담그는 진짜 이유. 우리 예: 사람이 일주일 안 자면 생기는 일 / 1만원짜리 지폐 만드는 데 드는 돈 / 자유의 여신상이 원래 갈색이었던 이유 / 에펠탑이 여름마다 자라는 이유\n"
        "- 생존·위험, 돈, 유명한 장소·사건·물건의 숨은 이야기, 극한·만약에, 몸의 반전, 동물의 무서운 능력, 미스터리에서 골고루\n"
        "- 금지: 사소한 생활 공감(하품, 이불 밖 발, 샤워 아이디어처럼 '그래서 뭐?' 싶은 것), 낯선 시설·업계 속사정, '~하면 안 되는 이유' 잔소리형, 다 아는 얘기, 유치한 질문\n"
        "- 질문의 전제는 반드시 사실이어야 함. 이미 만든 주제를 비틀거나 말을 바꿔 억지로 새 질문을 만들지 말 것. 추가 요청(테마)에 맞는 좋은 질문이 부족하면 테마와 상관없는 좋은 질문을 섞어도 됨\n"
        "- 의학·투자·법률 조언, 실존 인물, 특정 브랜드·회사 이름이 들어간 주제 금지\n"
        "- 아래 이미 만든 주제와 겹치지 않게:\n" + "\n".join(f"  - {t}" for t in existing[-80:])
    )
    body = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseMimeType": "application/json",
            "responseSchema": {"type": "ARRAY", "items": {"type": "STRING"}},
            "temperature": 1.0,
        },
    }
    _, data = _call_with_retry(config.text_models(), body)
    text = "".join(p.get("text", "") for p in data["candidates"][0]["content"]["parts"])
    seen = {t.strip() for t in existing}
    out = []
    for t in json.loads(text):
        t = str(t).strip()
        if t and t not in seen and t not in out:
            out.append(t)
    return out[:count]


def pick_illustrations(scenes: list[dict], cands: list[list[dict]]) -> list[int]:
    """장면마다 いらすとや 후보 중 내용에 딱 맞는 그림 번호를 고름. 맞는 게 없으면 -1 (→ AI 그림)."""
    lines = []
    for i, (sc, cs) in enumerate(zip(scenes, cands)):
        opts = " / ".join(f"{j}:{c['title']}" for j, c in enumerate(cs)) or "(후보 없음)"
        lines.append(f"장면 {i}: \"{sc.get('narration', '')}\" 그림설명: {sc.get('image_prompt', '')}\n  후보: {opts}")
    prompt = (
        "유튜브 쇼츠 장면마다 일본 무료 일러스트 사이트 いらすとや 의 후보 그림 제목이 있습니다. "
        "이 채널은 いらすとや 의 귀여운 그림을 최대한 많이 쓰고 싶습니다. 각 장면의 말을 들으면서 봤을 때 "
        "어울리는 그림(그 물건·장소·사람·행동·기분을 보여 주는 그림)이면 그 번호를 고르세요. 꼭 똑같지 않아도 됩니다. "
        "내용과 엉뚱하게 어긋나 시청자가 헷갈릴 그림만 -1 로 두세요. 같은 그림을 두 장면에 쓰지 마세요. "
        "장면 수와 같은 길이의 정수 배열로 답하세요.\n\n" + "\n".join(lines)
    )
    body = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseMimeType": "application/json",
            "responseSchema": {"type": "ARRAY", "items": {"type": "INTEGER"}},
            "temperature": 0.1,
        },
    }
    try:
        _, data = _call_with_retry(config.text_models(), body)
        text = "".join(p.get("text", "") for p in data["candidates"][0]["content"]["parts"])
        picks = [int(x) for x in json.loads(text)]
    except Exception as e:
        print(f"[いらすとや 고르기] 실패, 전부 AI 그림: {e}")
        return [-1] * len(scenes)
    picks = (picks + [-1] * len(scenes))[: len(scenes)]
    return [p if 0 <= p < len(cands[i]) else -1 for i, p in enumerate(picks)]


def pick_topic(topics: list[str]) -> str:
    """후보 주제를 깐깐하게 골라 하나만 돌려줌. 전제가 틀렸거나 말이 이상한 주제는 버림."""
    if not topics:
        return ""
    prompt = (
        "당신은 유튜브 쇼츠 채널 '너무 궁금해'의 편집장입니다. 아래 후보 주제를 하나씩 검사하세요.\n"
        "버릴 주제:\n"
        "- 너무 사소한 것: 공감은 되지만 판돈이 없어 '그래서 뭐?' 싶은 것 (예: 하품은 왜 옮을까, 발을 이불 밖으로 빼는 이유)\n"
        "- 소재가 낯선 것: 대부분 본 적도 궁금한 적도 없는 시설·업계 속사정 (예: 기차 선로에 불 붙이는 이유)\n"
        "- '~하면 안 되는 이유', '~의 위험' 같은 잔소리형\n"
        "- 질문의 전제가 사실이 아닌 것, 확실한 답이 없는 것\n"
        "- 한국어로 어색하거나 억지스러운 것, 다 아는 얘기, 유치한 것, 전문 용어가 들어간 것\n"
        "남은 것 중 **누구나 아는 소재인데 답에 목숨·돈·충격·극한·반전이 걸려 있어 '헐' 하고 친구한테 말하고 싶은 것**을 1위로, 좋은 순서대로 돌려주세요. "
        "필요하면 문장을 자연스럽게 다듬어도 됩니다. 쓸 만한 게 하나도 없으면 빈 배열.\n\n"
        + "\n".join(f"- {t}" for t in topics)
    )
    body = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseMimeType": "application/json",
            "responseSchema": {"type": "ARRAY", "items": {"type": "STRING"}},
            "temperature": 0.2,
        },
    }
    try:
        _, data = _call_with_retry(config.text_models(), body)
        text = "".join(p.get("text", "") for p in data["candidates"][0]["content"]["parts"])
        ranked = [str(t).strip() for t in json.loads(text) if str(t).strip()]
        return ranked[0] if ranked else ""
    except Exception as e:
        print(f"[주제 검사] 실패, 첫 후보 사용: {e}")
        return topics[0]


# ---------------------------------------------------------------- 자동 사실 검토 (사람 대신)

def review_script(script: dict) -> dict:
    """대본을 한 번 더 검토해 틀린 사실·과장·규칙 위반을 고친 대본을 돌려줍니다."""
    rules = config.SCRIPT_RULES_PATH.read_text(encoding="utf-8") if config.SCRIPT_RULES_PATH.exists() else ""
    prompt = (
        "당신은 잡학 쇼츠 채널의 깐깐한 감수자입니다. 아래 쇼츠 대본을 검토하세요.\n"
        "- 제목·첫 문장의 질문이 사실에 맞는 전제인지, 한국어로 자연스러운지 확인하고 이상하면 고칩니다.\n"
        "- 제목은 자극적으로: 극한 상황 + 말이 안 되는 행동/결과 (예: '얼어 죽기 직전의 사람들이 알몸이 되는 이유'). 눈이 멈추는 단어를 쓰되 내용은 사실이어야 하고 영상에 없는 낚시는 금지.\n"
        "- 제목이 시청자가 모르는 사실을 단정하며 시작하면(예: '루돌프가 사실 암컷인 진짜 이유') 아는 것 + 궁금증 빈칸으로 바꿉니다(예: '산타 썰매 끄는 루돌프의 반전 정체'). title_line1/2, hook_text 도 함께 맞춥니다.\n"
        "- 맞춤법·오타·같은 글자 반복(예: '먹어어요')을 모두 바로잡습니다.\n"
        "- 모든 문장을 소리 내어 읽는다고 생각하고, 번역투·교과서 말투·어색한 문장을 사람이 말하듯 자연스럽게 고칩니다.\n"
        "- 사실과 다르거나 과장된 문장, 확실하지 않은 숫자는 정확하고 안전한 표현으로 고칩니다.\n"
        "- 의학·투자·법률 조언, 브랜드·실존 인물 언급은 지웁니다.\n"
        "- 채널 규칙(아래)을 어긴 부분을 고칩니다. 문제가 없으면 그대로 둡니다.\n"
        "- fact_check 에는 확인한 핵심 사실을 '확인: ...' 형식으로 적습니다.\n"
        "같은 JSON 형식으로 고친 대본 전체를 돌려주세요.\n\n"
        f"## 채널 규칙\n{rules}\n\n## 대본\n{json.dumps(script, ensure_ascii=False)}"
    )
    body = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {"responseMimeType": "application/json", "responseSchema": SCRIPT_SCHEMA, "temperature": 0.3},
    }
    try:
        _, data = _call_with_retry(config.text_models(), body)
        text = "".join(p.get("text", "") for p in data["candidates"][0]["content"]["parts"])
        fixed = json.loads(text)
        if fixed.get("scenes"):
            return fixed
    except Exception as e:
        print(f"[검토] 실패, 원래 대본 사용: {e}")
    return script


def score_topics(topics: list[str], liked: list[str], disliked: list[str]) -> list[dict]:
    """후보 주제마다 점수(0~100)와 '왜 터질지' 한 줄을 붙여 좋은 순서로 돌려줌. 틀린 전제·사소한 건 빠짐."""
    if not topics:
        return []
    prompt = (
        "당신은 유튜브 쇼츠 채널 '너무 궁금해'의 편집장입니다. 아래 후보 주제를 하나씩 평가하세요.\n"
        "좋은 주제: 누구나 아는 소재인데 답에 목숨·돈·충격·극한·반전이 걸려 있어 '헐' 하고 친구한테 말하고 싶은 것. "
        "제목은 '극한 상황 + 말이 안 되는 행동'처럼 자극적이되 사실이어야 함.\n"
        "버릴 주제(결과에서 빼기): 사소한 생활 공감, 낯선 시설·업계 속사정, '~하면 안 되는 이유' 잔소리형, 전제가 사실이 아닌 것, 확실한 답이 없는 것, 다 아는 얘기.\n"
        + ("채널 주인이 좋다고 확정한 주제(이런 결을 높게):\n" + "\n".join(f"  - {t}" for t in liked[-20:]) + "\n" if liked else "")
        + ("채널 주인이 뺀 주제(이런 결은 낮게):\n" + "\n".join(f"  - {t}" for t in disliked[-20:]) + "\n" if disliked else "")
        + "각 주제에 대해 title(필요하면 자연스럽게 다듬은 제목), score(0~100, 조회수 터질 가능성), why(왜 터질지 쉬운 말 한 문장, 40자 안팎)를 주세요.\n\n"
        + "\n".join(f"- {t}" for t in topics)
    )
    body = {
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseMimeType": "application/json",
            "responseSchema": {
                "type": "ARRAY",
                "items": {
                    "type": "OBJECT",
                    "properties": {"title": {"type": "STRING"}, "score": {"type": "INTEGER"}, "why": {"type": "STRING"}},
                    "required": ["title", "score", "why"],
                },
            },
            "temperature": 0.3,
        },
    }
    _, data = _call_with_retry(config.text_models(), body)
    text = "".join(p.get("text", "") for p in data["candidates"][0]["content"]["parts"])
    out = []
    for x in json.loads(text):
        t = str(x.get("title", "")).strip()
        if t:
            out.append({"title": t, "score": max(0, min(100, int(x.get("score") or 0))), "why": str(x.get("why", "")).strip()})
    return sorted(out, key=lambda x: -x["score"])
