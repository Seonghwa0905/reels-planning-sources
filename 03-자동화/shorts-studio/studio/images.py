"""이미지 생성: Cloudflare Workers AI (FLUX.1 schnell), 테스트용 placeholder."""
import base64
import hashlib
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
    if provider == "cloudflare":
        return _cloudflare(full, out_png, seed)
    raise ImageError(f"알 수 없는 IMAGE_PROVIDER: {provider}")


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
