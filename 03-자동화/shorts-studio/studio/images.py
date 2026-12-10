"""이미지 생성: Cloudflare Workers AI (FLUX.1 schnell).

Cloudflare 하루 무료 한도가 다 떨어지면 Pollinations(무료, 가입 없음)로 자동 대체.
IMAGE_FALLBACK=off 로 끌 수 있음. 테스트용 placeholder.
"""
import base64
import hashlib
import time
import urllib.parse
from pathlib import Path

import requests
from PIL import Image, ImageDraw

from . import config

CF_MODEL = "@cf/black-forest-labs/flux-1-schnell"


class ImageError(RuntimeError):
    pass


def style_suffix() -> str:
    if config.STYLE_PATH.exists():
        return config.STYLE_PATH.read_text(encoding="utf-8").strip()
    return ""


def generate(prompt: str, out_png: Path, seed: int | None = None) -> Path:
    full = f"{prompt.strip()}, {style_suffix()}".strip(", ")
    provider = config.image_provider()
    out_png.parent.mkdir(parents=True, exist_ok=True)
    if provider == "placeholder":
        return _placeholder(full, out_png)
    if provider == "pollinations":
        return _pollinations(full, out_png, seed)
    if provider == "cloudflare":
        global _cf_quota_out
        if not _cf_quota_out:
            try:
                return _cloudflare(full, out_png, seed)
            except ImageError as e:
                if _is_nsfw(str(e)):
                    return _safe_retry(prompt, out_png, seed)
                if not _is_quota(str(e)) or config.env("IMAGE_FALLBACK", "on").lower() == "off":
                    raise
                print("Cloudflare 무료 한도 소진 → 남은 그림은 Pollinations로 그립니다.")
                _cf_quota_out = True
        return _pollinations(full, out_png, seed)
    raise ImageError(f"알 수 없는 IMAGE_PROVIDER: {provider}")


_cf_quota_out = False  # 한 번 한도가 떨어지면 이번 제작 동안은 바로 대체 사용
_last_poll = 0.0


def _is_nsfw(msg: str) -> bool:
    return "nsfw" in msg.lower()


# 그림 생성기가 막는 단어 → 순한 표현
_SOFTEN = {
    r"\b(taking|takes|take|took|removing|removes|remove|throwing|throws) off (his |her |their |the )?(clothes|clothing|shirts?|jackets?)\b": "shivering",
    r"\bgetting naked\b": "shivering",
    r"\b(naked|nude|nudity|undress(ed|ing)?|strip(ping|ped|s)?( off)?|topless|bare[- ]?(skin|body|chest)|unclothed|without clothes|no clothes)\b": "wrapped in a warm blanket",
    r"\b(blood(y)?|gore|corpses?|dead bod(y|ies)|bod(y|ies) of the dead|wounds?|injur(y|ies)|severed|guts)\b": "",
    r"\b(sexy|sexual|erotic|lingerie|underwear|bikini)\b": "",
    r"\b(kill(ing|ed)?|die|dying|death)\b": "danger",
}


def soften(prompt: str) -> str:
    import re

    s = prompt
    for pat, rep in _SOFTEN.items():
        s = re.sub(pat, rep, s, flags=re.I)
    s = re.sub(r"\s{2,}", " ", s).strip(" ,")
    return f"{s}, fully clothed, wholesome, family friendly, safe for kids"


def _safe_retry(prompt: str, out_png: Path, seed: int | None) -> Path:
    """그림 생성기가 '야한/잔인한 내용'으로 막으면 표현을 순하게 바꿔 다시 그린다."""
    soft = f"{soften(prompt)}, {style_suffix()}".strip(", ")
    print(f"그림 설명이 막혀서 순하게 바꿔 다시 그립니다: {soft[:120]}")
    try:
        return _cloudflare(soft, out_png, seed)
    except ImageError as e:
        if not (_is_nsfw(str(e)) or _is_quota(str(e))):
            raise
    # 그래도 막히면 아주 단순한 그림으로 대체 (제작이 멈추지 않게)
    plain = f"a cute simple illustration of a curious person thinking with a big question mark, fully clothed, {style_suffix()}"
    try:
        return _cloudflare(plain, out_png, seed)
    except ImageError:
        return _pollinations(soft, out_png, seed)


def _is_quota(msg: str) -> bool:
    m = msg.lower()
    return "429" in m or "neurons" in m or "daily free allocation" in m


def _pollinations(prompt: str, out_png: Path, seed: int | None) -> Path:
    """무료·무가입 이미지 API. 같은 IP는 45초에 1장, 최대 768x768, 구석에 작은 로고."""
    global _last_poll
    q = urllib.parse.quote(prompt[:900], safe="")
    params = {"width": 768, "height": 768, "seed": seed if seed is not None else int(time.time()) % 100000}
    url = f"https://image.pollinations.ai/prompt/{q}?" + urllib.parse.urlencode(params)
    last = ""
    for _ in range(6):
        wait = 47 - (time.time() - _last_poll)
        if wait > 0:
            time.sleep(wait)
        try:
            r = requests.get(url, timeout=180)
        except requests.RequestException as e:
            last = str(e)
            _last_poll = time.time()
            continue
        _last_poll = time.time()
        if r.status_code in (402, 429):
            ra = r.headers.get("retry-after", "")
            time.sleep(min(int(ra), 120) if ra.isdigit() else 30)
            last = f"{r.status_code}"
            continue
        if r.status_code != 200 or not r.headers.get("content-type", "").startswith("image"):
            last = f"{r.status_code}: {r.text[:150]}"
            continue
        tmp = out_png.with_suffix(".tmp")
        tmp.write_bytes(r.content)
        img = Image.open(tmp).convert("RGB")
        w, h = img.size
        c = int(min(w, h) * 0.07)  # 오른쪽 아래 로고가 안 보이게 가장자리를 살짝 잘라냄
        img = img.crop((0, 0, w - c, h - c)).resize((1024, 1024), Image.LANCZOS)
        img.save(out_png)
        tmp.unlink(missing_ok=True)
        return out_png
    raise ImageError(f"Pollinations 그림 실패 ({last}). Cloudflare 한도도 오늘 다 썼어요. 오전 9시 이후 다시 시도하세요.")


def _cloudflare(prompt: str, out_png: Path, seed: int | None) -> Path:
    acc, tok = config.env("CF_ACCOUNT_ID"), config.env("CF_API_TOKEN")
    if not acc or not tok:
        raise ImageError("CF_ACCOUNT_ID / CF_API_TOKEN 이 .env 에 없습니다.")
    body = {"prompt": prompt[:2000], "steps": 4}
    if seed is not None:
        body["seed"] = seed
    r = requests.post(
        f"https://api.cloudflare.com/client/v4/accounts/{acc}/ai/run/{CF_MODEL}",
        headers={"Authorization": f"Bearer {tok}"},
        json=body,
        timeout=120,
    )
    try:
        data = r.json()
    except ValueError:
        raise ImageError(f"Cloudflare 응답 오류 {r.status_code}: {r.text[:200]}")
    if r.status_code != 200 or not data.get("success", True):
        errs = data.get("errors") or [{"message": r.text[:200]}]
        msg = "; ".join(str(e.get("message", e)) for e in errs)
        if r.status_code == 429 or "neurons" in msg.lower():
            msg += " (오늘 무료 한도를 다 쓴 것 같습니다. 내일 다시 시도하세요.)"
        raise ImageError(f"Cloudflare {r.status_code}: {msg}")
    b64 = (data.get("result") or {}).get("image")
    if not b64:
        raise ImageError("Cloudflare 응답에 이미지가 없습니다.")
    raw = base64.b64decode(b64)
    tmp = out_png.with_suffix(".tmp")
    tmp.write_bytes(raw)
    Image.open(tmp).convert("RGB").save(out_png)
    tmp.unlink(missing_ok=True)
    return out_png


def _placeholder(prompt: str, out_png: Path) -> Path:
    h = hashlib.md5(prompt.encode()).digest()
    c1, c2 = (h[0], h[1], h[2]), (h[3], h[4], h[5])
    img = Image.new("RGB", (1024, 1024), c1)
    d = ImageDraw.Draw(img)
    for i in range(0, 512, 64):
        d.ellipse([i, i, 1024 - i, 1024 - i], outline=c2, width=6)
    img.save(out_png)
    return out_png


def ping() -> str:
    import tempfile

    with tempfile.TemporaryDirectory() as t:
        p = Path(t) / "test.png"
        generate("a simple red apple on white background", p)
        w, h = Image.open(p).size
    return f"{config.image_provider()}: {w}x{h} 이미지 생성 성공"
